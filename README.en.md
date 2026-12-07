<div align="center">

# shalr's little laboratory · Opus (shalrworks)

**Static art & video portfolio with build-time page generation and local media intake tools**

Powered by `project.json` as a single source of truth, Vite multi-page builds automatically generate the homepage, masonry catalogs, and work detail pages with media duration probing and category filtering.

<p>
  <a href="./LICENSE"><img src="https://assets.shalr.asia/badges/mit.svg" alt="License: MIT" height="44"></a>
  <img src="https://assets.shalr.asia/badges/badge.svg?label=STATUS&value=Live&color=mint" alt="Status: Live" height="44">
  <img src="https://assets.shalr.asia/badges/react.svg" alt="Framework: React" height="44">
  <img src="https://assets.shalr.asia/badges/badge.svg?label=VERSION&value=v1.0.1&color=lavender" alt="Version: v1.0.1" height="44">
</p>

<p>
  <a href="./README.md">简体中文</a> · English
</p>

<p>
  <a href="#preview">Preview</a> ·
  <a href="#features">Features</a> ·
  <a href="#routes">Routes</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#compatibility--known-limitations">Compatibility &amp; Limitations</a> ·
  <a href="#license">License</a>
</p>

<p>
  Live Site: <a href="https://opus.shalr.asia">https://opus.shalr.asia</a>
</p>

</div>

---

## Preview

<p align="center">
  <img src="./design-previews/shalrworks-main-demo.png" alt="Opus portfolio homepage UI preview" width="100%">
</p>

> UI design preview of the homepage's video and artwork sections. Additional catalog and detail mockups are available in [`design-previews/`](./design-previews/).

---

## Features

- **Single Source of Truth**: Artwork and video entries are driven by `Material/*/project.json` alongside a persistent media library, compiled via Vite virtual modules and shared HTML templates.
- **Dedicated Art & Video Detail Views**:
  - Artwork pages display the hero piece, concept notes, auxiliary graphics, color palette, metadata, and previous/next navigation.
  - Video pages feature a native player with poster cover and enhanced controls, three exported key frames, build-time probed duration, and adjacent work links.
- **Focused Interactive Islands**: React 19, GSAP, and React Bits enhancements mount cleanly onto interactive regions while keeping the static multi-page baseline fast; catalogs include category filtering, counts, and a 72-hour "New" badge.
- **Local Video Intake CLI**: Includes a Python 3 + `ffprobe` intake workflow for registering new video works into the persistent media library and `project.json`.

---

## Routes

| Route | Description |
| --- | --- |
| `/` | Homepage with hero video, video cover carousel, artwork cards, and contact section |
| `/images/` | Artwork masonry catalog with category filtering and item counts |
| `/videos/` | Video masonry catalog with probed durations, filtering, and recent badges |
| `/images/<id>/` | Artwork detail page (hero image, palette, auxiliary graphics, metadata, next/prev) |
| `/videos/<id>/` | Video detail page (video player, enhanced controls, 3 exported frames, next/prev) |

---

## Quick Start

### Prerequisites

- **Node.js**: `^20.19.0 || >=22.12.0` (required by Vite 7)
- **Python 3**: Required for running the full test suite and video DOCX intake tooling

### Install, Develop & Build (from repository root)

```bash
# Install locked dependencies
npm --prefix main ci

# Start local dev server (defaults to http://127.0.0.1:4173/)
npm --prefix main run dev

# Build static production output into main/dist/
npm --prefix main run build

# Preview production build
npm --prefix main run preview -- --port 4176 --strictPort

# Run automated tests (includes Python DOCX intake tests)
node --test main/tests/*.test.js
```

### Video Intake Command (Content Maintenance)

```bash
npm --prefix main run import:videos -- "<upload-source-dir>"
```

> **Important**: `main/dist/assets/generated-images/` and `main/dist/assets/generated-videos/` are Git-tracked **persistent media libraries**. The build script preserves them (`emptyOutDir: false`) while regenerating other outputs—**never delete the entire `main/dist/` directory manually**.

### Static Deployment (Cloudflare Pages)

| Setting | Value |
| --- | --- |
| **Production branch** | `main` |
| **Build command** | `npm --prefix main ci && node --test main/tests/*.test.js && npm --prefix main run build` |
| **Build output directory** | `main/dist` |
| **Custom domain** | `opus.shalr.asia` |

> The `main` branch continues on package version `1.0.1` and includes documentation, licensing, and homepage media updates made after the `v1.0.1` tag.

---

## Directory Structure

```text
shalrworks/
├── main/
│   ├── vite.config.js          # Multi-page build & virtual module data generator
│   ├── package.json            # Build, preview, and video intake scripts
│   ├── scripts/                # Asset cleanup and build helpers
│   ├── tests/                  # Node & Python automated tests
│   └── dist/                   # Build output (including persistent media libraries)
├── Material/                   # Source project.json records and text assets
├── src/                        # Locally maintained animation & UI library sources
├── design-previews/            # Homepage, catalog, and detail UI mockups
└── LICENSE
```

---

## Compatibility & Known Limitations

- **OS & Filesystem Notes**: Build generation creates symlinks, and some tracked work folder names contain `|`, which may restrict standard Windows checkouts. On Apple Silicon macOS, the bundled `ffprobe-static` binary under the `arm64` path is x86_64 and requires compatibility support (or a native `ffprobe` in `PATH`).
- **Browser Fallbacks**: Work cards, regular links, and native video controls degrade gracefully without JavaScript. Category filtering and "New" badges require JavaScript; the contact ripple requires WebGL 2; cross-page transitions depend on browser support.
- **Root Path & Asset Size**: Vite `base` is fixed to `/` (root domain deployment only). All tracked public assets and persistent media stay within Cloudflare Pages' 25 MiB per-file limit.

---

## License

- **Original Code & Design Assets**: Licensed under the [MIT License](./LICENSE) (`Copyright (c) 2026 shalr_jrsh`).
- **Third-Party Libraries, Fonts & Media**:
  - React Bits components are licensed under **MIT + Commons Clause** (see [`src/react-bits/LICENSE.md`](./src/react-bits/LICENSE.md)).
  - GSAP follows the **GSAP Standard License**; morphicons and retained Three.js source follow **MIT**.
  - Source Han Sans follows **SIL OFL 1.1** (see [`main/public/assets/fonts/README.md`](./main/public/assets/fonts/README.md)).
  - Featured artwork, videos, and embedded third-party assets remain governed by each work's individual license.

---

## About shalr's little laboratory

Official works gallery of **shalr's little laboratory**:

- Lab Home: [https://www.shalr.asia](https://www.shalr.asia)
- Works (opus): [https://opus.shalr.asia](https://opus.shalr.asia)
- Error Archive (error): [https://error.shalr.asia](https://error.shalr.asia)
- Cat Badges Service: [https://assets.shalr.asia](https://assets.shalr.asia)
