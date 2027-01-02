# Manual hardening packet — NOT FIXED until pasted by hand

Status checked against `main` (`6e68e6f`) on 2027-01-02. The installed GitHub App
has no Workflows permission, so `.github/workflows/` edits cannot be
pushed by an agent; they need a manual paste in the GitHub web editor.
Nothing in this packet is live until that paste happens and the run
after it is verified. This file itself is internal: the allowlist in
section 1 keeps `docs/` off the published site.

## 1. Pages publish allowlist (whole-repo publish is still open)

Today `.github/workflows/pages.yml` uploads `path: .`, so every repo
file — docs, tests, internal markdown, held data/engine scripts and
the preview fixtures — is served by the public site at its direct
URL. The held gate only stops the page from requesting/rendering
them; it is not access control. Note also that the repository itself
is public on GitHub, so this allowlist stops the *site* from serving
these files; anything that must be truly private still needs a
private home outside this repo.

Edit `.github/workflows/pages.yml` on `main`. Replace the final
upload step of the `build` job:

```yaml
      - name: Upload site artifact
        uses: actions/upload-pages-artifact@v4
        with:
          name: escie-pages
          path: .
```

with a staging step plus an upload of the staged folder only:

```yaml
      - name: Stage publish allowlist
        run: |
          set -e
          mkdir -p _site
          # Public entry points and root assets the live page loads.
          cp index.html 404.html robots.txt sitemap.xml manifest.webmanifest .nojekyll _site/
          cp ./*.css _site/
          cp ./*.js _site/
          # Public subtrees the page loads at runtime.
          cp -R assets core data fonts publishing search security signal ui _site/
          # Held / not-ready material stays in the repo, off the site.
          rm -f _site/data/clothing.js _site/data/merch.js _site/data/games.js
          rm -f _site/data/animated-series.js _site/data/world-city.js
          rm -f _site/data/world-content.js _site/data/world-items.js
          rm -f _site/data/world-quests.js _site/data/present-state.js
          rm -f _site/data/global-compatibility-matrix.js
          rm -f _site/data/service-contract.js _site/data/version-contract.js
          rm -rf _site/assets/merch _site/assets/field _site/assets/media
          # Held-section scripts (loaded only in local preview) and
          # their lazy image/card/street payloads.
          rm -f _site/section-world.js _site/section-trace.js
          rm -f _site/section-archives.js _site/section-casefiles.js
          rm -f _site/section-glasseye.js _site/art-words.js
          rm -f _site/art-projects.js _site/identity-escie.js
          rm -f _site/card-*.js _site/street-*.js _site/room-*.js
          rm -f _site/place-*.js _site/world-engine.js
          rm -f _site/entry-globe.js _site/globe-medallions.js
          # Held data named in the index.html held-script lists. The
          # public page never requests these; local preview serves
          # them from the checkout, not from Pages, so removing them
          # from the artifact does not break preview.
          rm -f _site/data/people.js _site/data/locations.js
          rm -f _site/data/moments.js _site/data/objects.js
          rm -f _site/data/fragments.js _site/data/bodies.js
          rm -f _site/data/paths.js _site/data/proof.js
          rm -f _site/data/relationships.js _site/data/investigation.js
          rm -f _site/data/archive.js _site/data/signals.js
          rm -f _site/data/glass-eye-memory.js _site/data/glass-eye-video.js
          rm -f _site/data/glass-eye-journey.js
          rm -f _site/data/glass-eye-participation.js
          rm -f _site/data/nodes.js _site/data/unified-entities.js
          rm -f _site/data/trace-contract.js _site/data/world-live.js
          # Deploy-time injector and font build tooling never publish.
          rm -f _site/publishing/inject-release.js
          find _site/fonts -type f ! -path '_site/fonts/release/*' -delete
          find _site/fonts -type d -empty -delete
          # Safety net: no docs, tests, or internal trees in the artifact.
          rm -rf _site/tests _site/docs _site/brain _site/world
          rm -rf _site/design _site/ingestion _site/control
          rm -rf _site/content _site/glass-eye
          find _site -name '*.md' -delete
          find _site -name '*.py' -delete
          # Public essentials must survive staging.
          test -f _site/index.html
          test -f _site/held-gate.js
          test -f _site/app.js
          test -f _site/data/release-runtime.js
          test -f _site/data/social.js
          test -f _site/assets/escie-emblem.svg
          test -f _site/assets/fates/hero-fates.js
          test -f _site/assets/skyline/skyline-night.js

      - name: Upload site artifact
        uses: actions/upload-pages-artifact@v4
        with:
          name: escie-pages
          path: _site
```

Deliberately still published, because `index.html` tags them on the
public page today: `preview-mode.js` / `preview-mode.css` (the script
fail-closed strips the preview parameter on the public host; its
fixtures stay in the public source until that tag is removed in an
`index.html` change), plus `core/`, `ui/`, `search/`, `signal/`,
`security/`, and `publishing/build.js` + `validate.js`, which the
public page loads. Held templates still ship inside `index.html`
itself and are removed by the gate at runtime — the allowlist does
not change that; only an `index.html` change can.

After committing the paste:

1. Watch the Pages run finish green:
   https://github.com/esciemusic/EscieMusic/actions
2. Verify the homepage, ART, ESCIE bio and chess still load, then
   confirm a docs path, a tests path and `data/clothing.js` return
   404 on the public site while `app.js` still serves.
3. If the homepage breaks, revert that one workflow commit — the
   previous whole-repo publish returns exactly as before.

## 2. CI: wire the 39 unwired contract tests

`.github/workflows/contracts.yml` runs 45 of the 84
`tests/*.node.test.js` files. The other 39 — including the newest
held-gate, hidden-lane, preview-mode and share guards — never run in
CI. Verified against the repo on 2027-01-02; a guard test
(`tests/code-hardening.node.test.js`) now fails if this list drifts
from the workflow.

Edit `.github/workflows/contracts.yml` on `main` and add these lines
inside the existing `tests=( ... )` array, before its closing `)`:

```yaml
            "browser-fixes.node.test.js"
            "central-agent-orchestration.node.test.js"
            "central-world-engine-syntax.node.test.js"
            "central.node.test.js"
            "chess.node.test.js"
            "command-desk.node.test.js"
            "comprehensive-consistency.node.test.js"
            "conversion-doors.node.test.js"
            "doubled-doors.node.test.js"
            "drop-infra.node.test.js"
            "escie-pass-1.node.test.js"
            "fail-closed-visibility.node.test.js"
            "fix6.node.test.js"
            "game-desktop-build.node.test.js"
            "game-desktop-package.node.test.js"
            "game-mobile-first.node.test.js"
            "glass-eye-video.node.test.js"
            "global-compatibility-matrix.node.test.js"
            "global-identity.node.test.js"
            "globe-points.node.test.js"
            "glyph-system.node.test.js"
            "held-gate.node.test.js"
            "hidden-lane.node.test.js"
            "language-fr-es.node.test.js"
            "links-deeplink.node.test.js"
            "preview-mode.node.test.js"
            "public-experience-pass-8.node.test.js"
            "public-surface-hardening.node.test.js"
            "relationship.node.test.js"
            "retest-fixes.node.test.js"
            "routing-doors.node.test.js"
            "share-seo-pwa.node.test.js"
            "skull-player.node.test.js"
            "skull-players.node.test.js"
            "symbol-portals.node.test.js"
            "third-party-broker.node.test.js"
            "version-contract.node.test.js"
            "world-carousel.node.test.js"
            "world-field-contract.node.test.js"
            "code-hardening.node.test.js"
```

That is 39 previously unwired files plus the new hardening guard.
Some may fail on first run — contracts CI has been red before for
pre-existing reasons. A newly wired red test is information, not a
reason to unwire it; report which ones fail instead of deleting
lines. Separately, 13 older `tests/*.test.js` files (not
`.node.test.js`) are outside both the workflow and the
`package.json` test glob; wiring those needs a decision on how they
are meant to run (`tests/runner.js`) and is not part of this paste.

## 3. Share-card PNG (manual upload, draft PR #83)

`og:image` / `twitter:image` still point at the SVG emblem and
`twitter:card` is `summary`, because most share scrapers ignore SVG.
Draft PR #83 already contains the metadata switch to a 1200×630 PNG
at `assets/escie-share-card.png` with `summary_large_image`, but that
PNG does not exist in the repo yet — merging #83 before the upload
would point previews at a missing image. `share-meta.js` now also
refuses to claim a large card while the referenced image is SVG, and
upgrades only when a raster image is actually referenced.

Manual order:

1. Upload the PNG to `assets/escie-share-card.png` on `main`.
2. Verify the public URL for that path returns 200 after deploy.
3. Rebase/refresh draft PR #83 onto current `main`, mark it ready,
   and merge it. Its test updates must be reconciled with the share
   guards that landed after it was opened.
