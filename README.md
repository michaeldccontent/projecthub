# HobbyHub

Source for **[hobbyhub.dev](https://hobbyhub.dev)**, where I share the apps, gadgets and experiments I build.

## What's here
| Path | What it is |
|---|---|
| `/` | Home page and project list |
| `/neuro-box/` | Neuro-Box project page |
| `/neuro-box/app/` | The Neuro-Box phone app (installable on iPhone and Android) |
| `/assets/` | Shared styles, font, favicon and Pip |
| `/assets/site.css` | Shared website styling |
| `/assets/pip.js` | Website Pip companion |
| `/assets/s3-preview.js` | S3 concept animation |
| `/neuro-box/app/index.html` | Actual app: rendering, activities, input and settings |
| `/neuro-box/app/sw.js` | Offline cache and network-first updates |
| `/neuro-box/app/manifest.webmanifest` | Installable app metadata |
| `/neuro-box/whats-new/` | App update information |
| `/neuro-box-s3/` | Hardware concept page |
| `/s3-glucose-display/` | Glucose display project |
| `/devlog/` | Development articles |

## Development workflow

- Edit the app index, not the project landing page, for Neuro-Box behavior.
- Keep formatting commits separate from functional changes.
- The canvas uses a 600-unit logical width. Update rendering, input coordinates and activity geometry together when changing proportions.
- Preserve saved-data keys, asset paths and offline support.
- Check JavaScript syntax and test startup, navigation, activities, saved settings, offline operation, window resizing and mouse/keyboard input.
- Review changes on a separate branch before merging into main.

## Adding a project
1. Make a folder, e.g. `/my-project/`, with an `index.html` that uses `/assets/site.css`.
2. Add a card for it in the **Projects** grid on `/index.html`.

Hosted free on GitHub Pages. No ads, no tracking.

Font: Bebas Neue (SIL Open Font License, see `assets/BebasNeue-OFL.txt`).
