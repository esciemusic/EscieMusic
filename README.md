# ESCIE — EscieMusic

The public doorway for **ESCIE**, rapper and artist from Montréal, Québec, Canada.

> A good person. I'm just not nice. The art speaks for itself.

**Live site:** https://esciemusic.github.io/EscieMusic/

Still in the lab.

## What this repository is

EscieMusic is the public exposure layer of the ESCIE ecosystem: a static site
(no build step for the public doorway) served by GitHub Pages from `main`.
Everything in this repository is public — see [`AGENTS.md`](AGENTS.md) for the
standing rules that govern public copy, sealed unreleased material, and
identity before making changes.

The public doorway is one page (`index.html`) with hash-routed sections:
NOW, ART, THE WORLD, TRACE, THE ARCHIVES, THE CASE FILES, and GLASS EYE.
Optional or not-ready functions stay hidden from public presentation while
their infrastructure remains in place.

## Layout

- `index.html` — public doorway, metadata, and section shells
- `app.js`, `section-*.js`, `navigation.js`, `language.js` — public rendering,
  routing, and EN/FR/ES language layer
- `data/` — public registries (site, social, music, art, people, places, …)
- `assets/` — emblem, symbols, skyline, and section visuals
- `world/` — THE WORLD playable layer (not a competing top-level doorway)
- `tests/` — contract tests that lock public-surface behaviour
- `robots.txt`, `sitemap.xml` — search surface; the sitemap lists only the
  public doorway

## Running the contract tests

Requires Node.js 20 or newer. There are no dependencies to install.

```sh
npm test
```

`npm test` runs every `tests/*.node.test.js` contract. Continuous integration
runs a curated subset of those contracts on each pull request, and the Pages
workflow re-runs the release-facing contracts before deploying `main`.

## Contact and signal

- Booking / contact: escie.mgmt@gmail.com
- Instagram: https://www.instagram.com/officialescie
- YouTube: https://www.youtube.com/@esciemusic
- TikTok: https://www.tiktok.com/@esciemusic
- Audiomack: https://audiomack.com/esciemgmt
- SoundCloud: https://soundcloud.com/escie-232784638
