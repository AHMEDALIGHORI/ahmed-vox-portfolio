# Ahmed Ali Ghori — Explained

> A scroll-driven **Vox-style editorial explainer portfolio** built with React and plain CSS — zero animation libraries, zero canvas. Analog paper, highlighter, marker, torn edges, masking tape, push-pin, and map assets generated with **Google Flow AI**.

![Ahmed Ali Ghori — Explained](public/og.jpg)

<p align="center">
  <a href="https://ahmedalighori.github.io/ahmed-vox-portfolio/">
    <img src="https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-ffc81a?style=for-the-badge&logo=githubpages&logoColor=111111" alt="Live Demo" />
  </a>
  <a href="https://github.com/AHMEDALIGHORI/ahmed-vox-portfolio">
    <img src="https://img.shields.io/badge/Source-React%20%2B%20Plain%20CSS-2f55ff?style=for-the-badge&logo=react&logoColor=ffffff" alt="React + Plain CSS" />
  </a>
  <a href="https://github.com/AHMEDALIGHORI">
    <img src="https://img.shields.io/badge/Author-%40AHMEDALIGHORI-ef3b2d?style=for-the-badge&logo=github&logoColor=ffffff" alt="@AHMEDALIGHORI" />
  </a>
</p>

---

## What It Is

Inspired by Vox video explainers, the entire portfolio plays as you scroll — paper textures, chisel-tip yellow highlighter swipes, hand-drawn red marker circles, a camera that pushes in on each line, a 3-panel sideways-panning timeline, animated bar charts, a vintage map of Pakistan with a push-pin drop onto **Hyderabad, Sindh**, and three torn-paper doors at the end.

### Chapters

| # | Chapter | Mechanic |
| :-: | :--- | :--- |
| **00** | **Open** | Halftone head sticker cut-out taped over torn blue/red/yellow paper strips + highlighter swipe |
| **01** | **The numbers** | Scanned GitHub dossier (`130+` repos) with camera push-ins, highlighter swipes, and conic-masked red marker circle |
| **02** | **Build** | 3-panel sideways-panning timeline (`2022–2024`, `2024–2025`, `2025–now`) with clickable Exhibit screenshots and push-pin drops |
| **03** | **Brand** | Live GitHub language bar chart + 6 taped storefront clippings (`Cocoa Wonderland`, `BLOOM`, `Mithaas & Co.`, `Mr Biriyaniwala`, `SIP THEORY`, `MAISON VÉRA`) |
| **04** | **Roots** | Vintage South Asia / Pakistan map zooming into Hyderabad, Sindh + live AI & 3D project headlines |
| **05** | **Three worlds** | Torn-paper doors linking to **Build** (3D Night Rooftop), **Brand** (Google Flow AI storefronts), and **AI** (WattGuard) |

---

## Key Features

- **One CSS Variable Per Chapter (`--p` → `--t`):** A single `requestAnimationFrame` loop eases `--p` (`0..1`) per sticky chapter while pure CSS computes every element's local window `--t = clamp(0, (var(--p) - var(--a)) / (var(--b) - var(--a)), 1)`.
- **Smooth Motion, Stepped Texture:** Scroll easing and smoothstep `[data-cam]` camera moves run at display refresh rate, while paper grain jitter and SVG `feTurbulence` ink wobble step at 12 fps ("on twos").
- **Google Flow AI Analog Assets (`public/vox/`):** Ink-on-white scans converted to transparent CSS masks (`highlighter.webp`, `circle.webp`, `arrow.webp`, `torn.webp`) + chroma-keyed cutouts (`tape-h1..3.webp`, `pin.webp`, `avi.webp`) + tileable `paper.webp` & `map.webp`.
- **Auto-Play Film Mode + Broadcast HUD:** One-click **Play film / Pause** (~48s smooth auto-scroll that pauses automatically on manual scroll/touch/key input), live progress bar, and `00`–`05` chapter jump pips.
- **Web Audio API Analog Foley (`SFX ON / OFF`):** Synthesized paper rip, chisel highlighter swipe, push-pin drop, and paper slap — zero external audio files.
- **Interactive Exhibit Dossier Modal:** Click any pinned screenshot in Chapter 02 or taped clipping in Chapter 03 to inspect the full exhibit with Live Demo and GitHub links.
- **Live GitHub Stats Sync:** Pulls latest repository counts and language breakdown directly from the GitHub API (`npm run sync-github`).
- **Reduced Motion Support:** Respects `prefers-reduced-motion: reduce` with natural section heights, static layout, and stacked timeline panels.

---

## Project Structure

```text
ahmed-vox-portfolio/
├── public/
│   ├── og.jpg                    # 1200×630 custom Vox OpenGraph share card
│   ├── projects/                 # Flagship project screenshots
│   └── vox/                      # Processed Google Flow AI masks, tape, pin, map & halftone sticker
├── scripts/
│   ├── process-assets.mjs        # Ink-to-alpha masks & magenta chroma-key with despill
│   ├── sync-github.mjs           # Syncs live @AHMEDALIGHORI stats -> src/data/github-stats.json
│   ├── make-og.mjs               # Generates public/og.jpg with Sharp
│   └── deploy-github.mjs         # Pushes updates & enables GitHub Pages via GitHub API
├── src/
│   ├── App.jsx                   # All 6 Vox beats & Film Mode controller
│   ├── components/VoxOverlays.jsx# Broadcast HUD, Exhibit Modal & Copy Email toast
│   ├── data/
│   │   ├── github-stats.json     # Auto-synced GitHub metrics
│   │   └── portfolio.js          # Portfolio copy, panels, clippings & links
│   ├── hooks/useVoxClock.js      # Single rAF scroll clock, smoothstep camera & 12fps texture ticker
│   ├── styles/vox.css            # Pure CSS choreography, masks & responsive rules
│   └── utils/voxAudio.js         # Zero-dependency Web Audio API analog foley
└── .github/workflows/deploy.yml  # Automated GitHub Pages build & deploy
```

---

## Local Development

```bash
# Install dependencies
npm install

# Start local dev server
npm run dev

# Refresh live GitHub stats (optional)
npm run sync-github

# Regenerate 1200x630 OpenGraph preview card (optional)
npm run og

# Build for production
npm run build
```

---

## Contact

- **GitHub:** [github.com/AHMEDALIGHORI](https://github.com/AHMEDALIGHORI)
- **3D Portfolio:** [ahmedalighori.github.io/ahmed-ali-ghori-3d-portfolio](https://ahmedalighori.github.io/ahmed-ali-ghori-3d-portfolio/)
- **LinkedIn:** [linkedin.com/in/ahmed-ali-ghori-803a0916b](https://www.linkedin.com/in/ahmed-ali-ghori-803a0916b)
- **Email:** [ahmedalighori9@gmail.com](mailto:ahmedalighori9@gmail.com)
