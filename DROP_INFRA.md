# Drop infrastructure — locked 2026-12-31

How a finished track reaches the public site. One schema, one gate,
no invented numbers, nothing sealed or personal on a public surface.

## The Central record (only these fields)

Central holds **only** the following for a drop. Anything else on a
Central/queue record (notes, lyrics, internal ids, personal data) is
stripped by the injector allowlist and never reaches the public site.

| Field | Meaning | Format |
| --- | --- | --- |
| `title` | Public track title | Non-empty string |
| `cover` | Cover art | `https://…` URL or site-relative `/…` path |
| `date` | Release date | `YYYY-MM-DD`; future dates stay unpublished |
| `audiomack_id` | Audiomack song id | `artist/slug` (the part after `audiomack.com/embed/song/`) |
| `youtube_id` | YouTube video id | 11 characters, `[A-Za-z0-9_-]` |
| `spotify_url` | Spotify link | `https://open.spotify.com/track/…` (or album/playlist/artist) |
| `approval` | cuhz's explicit approval | `true` (or `"approved"`); anything else = not public |

Aliases accepted at the gate and normalised away: `release_date`,
`cover_url`, `audiomackId`, `youtubeId`, `spotify`.

A drop is public only when **all** of these hold: approval is explicit,
title and a valid non-future date exist, and at least one platform ID
is well-formed. Malformed IDs, non-Spotify links, and non-https covers
are dropped field-by-field, never emitted.

## Flow

1. **Central** approves a drop with the fields above.
2. **Injector** (`publishing/inject-release.js`, deploy time only)
   rebuilds released records from its allowlist and emits
   `ESCIE_RELEASE_RUNTIME.drops` — the approved projection — into the
   Pages artifact. The queue itself never enters this repo.
3. **Browser gate** (`drop-projection.js`) re-validates the projection
   with the same rules before anything renders. Defence in depth: even
   a hand-edited runtime cannot surface an unapproved drop.
4. **Skulls reveal the platform players:**
   - **LISTEN** = Audiomack embed (`audiomack.com/embed/song/<id>`),
     revealed by the audio (hear) skull.
   - **WATCH** = YouTube embed (`youtube-nocookie.com/embed/<id>`),
     revealed by the video (see) skull.
   - Cover, title, date, and the Spotify link render beside the embed.
   - Music cards carry the same LISTEN / WATCH / SPOTIFY doors, which
     hand the approved drop to the matching skull.

## Counts

Counts come from the platforms, never from Central and never invented:

- The Audiomack and YouTube embeds show each platform's own count.
- The site's own count line renders only when a platform endpoint
  returns an actual number (`drop-projection.js` `fetchCount`).
  Auth walls, network failure, a missing field, or a non-numeric
  payload all resolve to *hidden* — no placeholder, no estimate, no
  stored number. There is no keyless YouTube view-count endpoint, so
  the external YouTube count stays hidden and the embed's own count
  is the source.

## Empty state

No approved drops = **"Still in the lab."** in both skulls and the
music section, with the follow/notify door. No fake releases, no
sealed titles, no countdowns.

## Release-day checklist (per drop)

Master + backup first; metadata/splits/cover settled; distributor
submitted with 3–4 weeks lead for ISRC/UPC (RouteNote Free is the
standing proposal, not yet chosen); Audiomack + YouTube go live the
same date as streaming; Central records the seven fields above and
flips `approval`; EscieMusic embeds appear on the next deploy;
verify LISTEN, WATCH, and the Spotify link on a phone the same day.
