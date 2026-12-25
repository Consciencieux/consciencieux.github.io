# consciencieux.github.io

Personal homepage of Yi Zhou (周熠), a computer science undergraduate — [view the live site](https://consciencieux.github.io/).

The site is a single static page with selected work, research interests, notes, an about section, and contact links. It is bilingual (English / 中文), supports light and dark themes, and includes a small generative SVG plotter.

## Stack

Hand-written HTML, CSS, and vanilla JavaScript. No build step, no framework, and no runtime dependencies. Fonts are self-hosted, and GitHub Pages publishes the site directly from the repository root.

## Local preview

```bash
python3 -m http.server 8123
# then open http://localhost:8123
```

You can also open `index.html` directly in a browser.

## Repository layout

```text
index.html          Page content, bilingual copy, inline SVG, metadata
styles.css          Design tokens, layout, typography, and motion
script.js           Theme/language controls, navigation, accordions, plotter, SVG export
assets/             Self-hosted fonts, favicon, and social preview image
docs/               Visual design and development references
AGENTS.md           Documentation routing for coding agents
```

Project documentation: [design](docs/DESIGN.md) and [development](docs/DEVELOPMENT.md). Coding agents start at [AGENTS.md](AGENTS.md).

## Deploy

Push to `main`; GitHub Pages publishes the repository root. Keep `.nojekyll` present and empty.

## Copyright

Copyright © 2026 Yi Zhou. All rights reserved.

Bundled fonts in `assets/fonts/` remain under their respective licenses (Instrument Serif and Inter, SIL Open Font License 1.1).
