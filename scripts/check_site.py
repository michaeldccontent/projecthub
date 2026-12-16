#!/usr/bin/env python3
"""Check local HTML references and keep the sitemap aligned with canonicals."""

from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import sys
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
SITE_ORIGIN = "https://hobbyhub.dev"
VOID_ELEMENTS = {
    "area",
    "base",
    "br",
    "col",
    "embed",
    "hr",
    "img",
    "input",
    "link",
    "meta",
    "param",
    "source",
    "track",
    "wbr",
}
OPTIONAL_END_TAGS = {
    "dd",
    "dt",
    "li",
    "option",
    "p",
    "rp",
    "rt",
    "tbody",
    "td",
    "tfoot",
    "th",
    "thead",
    "tr",
}
SKIP_CANONICAL = {"404.html", "neuro-box/app/index.html"}


class PageParser(HTMLParser):
    def __init__(self, path: Path) -> None:
        super().__init__(convert_charrefs=True)
        self.path = path
        self.ids: set[str] = set()
        self.references: list[str] = []
        self.canonicals: list[str] = []
        self.stack: list[str] = []
        self.errors: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attributes = dict(attrs)
        element_id = attributes.get("id")
        if element_id:
            if element_id in self.ids:
                self.errors.append(f"duplicate id {element_id!r}")
            self.ids.add(element_id)

        for attribute in ("href", "src", "poster", "action"):
            value = attributes.get(attribute)
            if value:
                self.references.append(value)

        if tag == "link" and "canonical" in (attributes.get("rel") or "").split():
            canonical = attributes.get("href")
            if canonical:
                self.canonicals.append(canonical)

        if tag in OPTIONAL_END_TAGS and self.stack and self.stack[-1] == tag:
            self.stack.pop()
        if tag not in VOID_ELEMENTS:
            self.stack.append(tag)

    def handle_startendtag(
        self, tag: str, attrs: list[tuple[str, str | None]]
    ) -> None:
        self.handle_starttag(tag, attrs)
        if tag not in VOID_ELEMENTS and self.stack and self.stack[-1] == tag:
            self.stack.pop()

    def handle_endtag(self, tag: str) -> None:
        if tag in OPTIONAL_END_TAGS and tag not in self.stack:
            return
        if not self.stack or self.stack[-1] != tag:
            actual = self.stack[-1] if self.stack else "no open element"
            self.errors.append(f"unexpected </{tag}> while {actual!r} is open")
            return
        self.stack.pop()

    def finish(self) -> None:
        self.close()
        unclosed = [tag for tag in self.stack if tag not in {"html", "head", "body"}]
        if unclosed:
            self.errors.append(f"unclosed elements: {', '.join(unclosed)}")


def local_target(page: Path, url: str) -> tuple[Path | None, str]:
    parts = urlsplit(url.strip())
    if parts.scheme or parts.netloc:
        return None, ""

    decoded_path = unquote(parts.path)
    if decoded_path.startswith("/"):
        target = ROOT / decoded_path.lstrip("/")
    elif decoded_path:
        target = page.parent / decoded_path
    else:
        target = page

    target = target.resolve()
    if ROOT not in target.parents and target != ROOT:
        raise ValueError(f"path escapes site root: {url}")
    if target.is_dir():
        target /= "index.html"
    return target, unquote(parts.fragment)


def main() -> int:
    errors: list[str] = []
    pages = sorted(ROOT.rglob("*.html"))
    parsed: dict[Path, PageParser] = {}

    for page in pages:
        parser = PageParser(page)
        try:
            parser.feed(page.read_text(encoding="utf-8"))
            parser.finish()
        except Exception as error:
            parser.errors.append(f"could not parse HTML: {error}")
        parsed[page.resolve()] = parser
        errors.extend(
            f"{page.relative_to(ROOT)}: {error}" for error in parser.errors
        )

    references_checked = 0
    for page, parser in parsed.items():
        for reference in parser.references:
            try:
                target, fragment = local_target(page, reference)
            except ValueError as error:
                errors.append(f"{page.relative_to(ROOT)}: {error}")
                continue
            if target is None:
                continue
            references_checked += 1
            if not target.is_file():
                errors.append(
                    f"{page.relative_to(ROOT)}: {reference!r} does not resolve"
                )
            elif fragment and target in parsed and fragment not in parsed[target].ids:
                errors.append(
                    f"{page.relative_to(ROOT)}: {reference!r} has no matching id"
                )

    canonical_urls: set[str] = set()
    for page, parser in parsed.items():
        relative = page.relative_to(ROOT).as_posix()
        if relative in SKIP_CANONICAL:
            continue
        if len(parser.canonicals) != 1:
            errors.append(
                f"{relative}: expected one canonical URL, found {len(parser.canonicals)}"
            )
        for canonical in parser.canonicals:
            if not canonical.startswith(SITE_ORIGIN + "/"):
                errors.append(f"{relative}: invalid canonical URL {canonical!r}")
            canonical_urls.add(canonical.rstrip("/") or SITE_ORIGIN)

    sitemap_path = ROOT / "sitemap.xml"
    sitemap_urls: set[str] = set()
    try:
        sitemap = ET.parse(sitemap_path)
        namespace = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        sitemap_urls = {
            (element.text or "").strip().rstrip("/")
            for element in sitemap.findall(".//s:loc", namespace)
        }
    except (OSError, ET.ParseError) as error:
        errors.append(f"sitemap.xml: could not parse sitemap: {error}")

    for canonical in sorted(canonical_urls - sitemap_urls):
        errors.append(f"sitemap.xml: missing canonical page {canonical}")
    for url in sorted(sitemap_urls - canonical_urls):
        errors.append(f"sitemap.xml: URL has no canonical page {url}")

    if errors:
        print("\n".join(f"ERROR: {error}" for error in errors), file=sys.stderr)
        return 1

    print(
        f"Checked {len(pages)} HTML pages, {references_checked} local references, "
        f"and {len(sitemap_urls)} canonical sitemap URLs."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
