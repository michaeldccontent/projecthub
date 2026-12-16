# HobbyHub

Source for **[hobbyhub.dev](https://hobbyhub.dev)**, where I share the apps, gadgets and experiments I build.

## What's here

| Path                                  | What it is                                                   |
| ------------------------------------- | ------------------------------------------------------------ |
| `/`                                   | Home page and project list                                   |
| `/neuro-box/`                         | Neuro-Box project page                                       |
| `/neuro-box/app/`                     | The Neuro-Box web app (mobile and desktop)                   |
| `/assets/`                            | Shared styles, font, favicon and Pip                         |
| `/assets/site.css`                    | Shared website styling                                       |
| `/assets/pip.js`                      | Website Pip companion                                        |
| `/assets/s3-preview.js`               | S3 concept animation                                         |
| `/neuro-box/app/index.html`           | App shell, desktop navigation and asset links                |
| `/neuro-box/app/app.js`               | Canvas rendering, activities, input and settings             |
| `/neuro-box/app/app.css`              | Mobile and desktop app layout                                |
| `/neuro-box/app/startup.js`           | Saved-data import, wake lock and service worker registration |
| `/neuro-box/app/sw.js`                | Offline cache and network-first updates                      |
| `/neuro-box/app/manifest.webmanifest` | Installable app metadata                                     |
| `/neuro-box/whats-new/`               | App update information                                       |
| `/neuro-box-s3/`                      | Hardware concept page                                        |
| `/s3-glucose-display/`                | Glucose display project                                      |
| `/nb-wallpapers/`                     | Interactive Neuro-Box wallpapers                             |
| `/weather-desk/`                      | Weather Desk                                                 |
| `/about/`                             | About HobbyHub                                               |
| `/3d-printing/`                       | Printer setup and STL catalog                                |

## Development workflow

- Edit `neuro-box/app/app.js` for app behavior or `neuro-box/app/app.css` for layout. The project landing page is `neuro-box/index.html`.
- Run `python3 -m http.server 8000` at the repository root and open `http://localhost:8000/neuro-box/app/` for local testing.
- Run `python3 scripts/check_site.py` to check HTML tag structure, local links and assets, fragment targets, canonical URLs, and the sitemap. GitHub Actions runs this check on pull requests and pushes to `main`.
- The canvas uses a 600-unit logical width. Update rendering, input coordinates and activity geometry together when changing proportions.
- Preserve saved-data keys, asset paths and offline support.
- Check JavaScript syntax and test startup, navigation, activities, saved settings, offline operation, window resizing and mouse/keyboard input.
- Review changes on a separate branch before merging into main.

## Adding a project

1. Make a folder, e.g. `/my-project/`, with an `index.html` that uses `/assets/site.css`.
2. Add a card for it in the **Projects** grid on `/index.html`.
3. Add a canonical URL to the page and include it in `sitemap.xml`.
4. Run `python3 scripts/check_site.py` to verify local links and sitemap entries.

Hosted free on GitHub Pages. No ads, no tracking.

Font: Bebas Neue (SIL Open Font License, see `assets/BebasNeue-OFL.txt`).
