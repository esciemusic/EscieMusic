/* ESCIE approved-drop projection (locked 2026-12-31).
 *
 * Central holds ONLY: title / cover / date / Audiomack ID / YouTube ID /
 * Spotify link / approval. This module is the single public consumer of
 * that schema: it rebuilds each drop from that allowlist, drops anything
 * unapproved, future-dated, or malformed, and never carries counts,
 * notes, lyrics, or personal fields through. Empty projection is the
 * honest public state: "Still in the lab."
 *
 * Audiomack embed = LISTEN. YouTube embed = WATCH. The skulls reveal
 * those platform players; counts come from the platforms themselves
 * (inside their embeds, or a platform endpoint returning a number) and
 * stay hidden on any failure. No count is ever invented here.
 */
(function (root) {
  "use strict";

  var AUDIOMACK_ID = /^[a-z0-9][a-z0-9_-]*\/[a-z0-9][a-z0-9_-]*$/i;
  var YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
  var DATE = /^\d{4}-\d{2}-\d{2}$/;

  function text(value) {
    return typeof value === "string" && value.trim() ? value.trim() : "";
  }

  function approved(value) {
    return value === true || value === "approved";
  }

  function safeCover(value) {
    var raw = text(value);
    if (!raw) return "";
    if (raw.charAt(0) === "/" && raw.charAt(1) !== "/") return raw;
    try {
      var parsed = new URL(raw);
      return parsed.protocol === "https:" ? parsed.href : "";
    } catch (error) { return ""; }
  }

  function safeSpotify(value) {
    var raw = text(value);
    if (!raw) return "";
    try {
      var parsed = new URL(raw);
      if (parsed.protocol !== "https:" || parsed.hostname !== "open.spotify.com") return "";
      if (!/^\/(track|album|playlist|artist)\/[A-Za-z0-9]+/.test(parsed.pathname)) return "";
      return parsed.href;
    } catch (error) { return ""; }
  }

  /* One Central record -> one public drop, or null. `today` is an ISO
     date string; a future release date is not public yet. */
  function normalizeDrop(record, today) {
    if (!record || typeof record !== "object") return null;
    if (!approved(record.approval)) return null;
    var title = text(record.title);
    var date = text(record.date || record.release_date);
    if (!title || !DATE.test(date)) return null;
    var day = DATE.test(text(today)) ? text(today) : new Date().toISOString().slice(0, 10);
    if (date > day) return null;
    var audiomackId = text(record.audiomack_id || record.audiomackId);
    var youtubeId = text(record.youtube_id || record.youtubeId);
    if (audiomackId && !AUDIOMACK_ID.test(audiomackId)) audiomackId = "";
    if (youtubeId && !YOUTUBE_ID.test(youtubeId)) youtubeId = "";
    if (!audiomackId && !youtubeId) return null;
    var drop = { title: title, date: date, approval: true };
    var cover = safeCover(record.cover || record.cover_url);
    if (cover) drop.cover = cover;
    if (audiomackId) drop.audiomack_id = audiomackId.toLowerCase();
    if (youtubeId) drop.youtube_id = youtubeId;
    var spotify = safeSpotify(record.spotify_url || record.spotify);
    if (spotify) drop.spotify_url = spotify;
    return drop;
  }

  function approvedDrops(records, today) {
    if (!Array.isArray(records)) return [];
    return records
      .map(function (record) { return normalizeDrop(record, today); })
      .filter(Boolean)
      .sort(function (a, b) { return b.date.localeCompare(a.date); });
  }

  /* The projection skulls consume: injector-emitted runtime drops first,
     raw runtime music records re-validated as a fallback. Either way the
     approval/allowlist gate above runs again in the browser. */
  function currentDrops(today) {
    var runtime = (root && root.ESCIE_RELEASE_RUNTIME) || {};
    if (Array.isArray(runtime.drops) && runtime.drops.length) {
      return approvedDrops(runtime.drops, today);
    }
    return approvedDrops(runtime.music, today);
  }

  function audiomackEmbedUrl(drop) {
    if (!drop || !AUDIOMACK_ID.test(text(drop.audiomack_id))) return "";
    return "https://audiomack.com/embed/song/" + drop.audiomack_id.toLowerCase();
  }

  function youtubeEmbedUrl(drop) {
    if (!drop || !YOUTUBE_ID.test(text(drop.youtube_id))) return "";
    return "https://www.youtube-nocookie.com/embed/" + drop.youtube_id +
      "?rel=0&modestbranding=1&playsinline=1";
  }

  /* Counts: only a number a platform endpoint actually returned.
     Anything else (error, auth wall, missing field, string) is null,
     and the caller hides the count instead of showing a placeholder. */
  function platformCount(payload, platform) {
    if (!payload || typeof payload !== "object") return null;
    var candidates = platform === "youtube"
      ? [payload.viewCount, payload.view_count,
         payload.statistics && payload.statistics.viewCount]
      : [payload.plays, payload.play_count, payload.playCount,
         payload.results && payload.results.plays,
         payload.results && payload.results.play_count];
    for (var i = 0; i < candidates.length; i++) {
      var value = candidates[i];
      if (typeof value === "number" && isFinite(value) && value >= 0) return Math.floor(value);
      if (typeof value === "string" && /^\d+$/.test(value)) return parseInt(value, 10);
    }
    return null;
  }

  function fetchCount(drop, platform, fetchFn) {
    var doFetch = fetchFn || (typeof fetch !== "undefined" ? fetch : null);
    if (!doFetch || !drop) return Promise.resolve(null);
    var url = "";
    if (platform === "audiomack" && AUDIOMACK_ID.test(text(drop.audiomack_id))) {
      var parts = drop.audiomack_id.toLowerCase().split("/");
      url = "https://api.audiomack.com/v1/music/song/" + parts[0] + "/" + parts[1];
    } else if (platform === "youtube" && YOUTUBE_ID.test(text(drop.youtube_id))) {
      /* oEmbed is the keyless platform endpoint; it carries no view
         count, so this resolves null and the count stays hidden. The
         YouTube embed itself shows the platform's own count. */
      url = "https://www.youtube.com/oembed?format=json&url=" +
        encodeURIComponent("https://www.youtube.com/watch?v=" + drop.youtube_id);
    }
    if (!url) return Promise.resolve(null);
    var timeout = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = timeout ? setTimeout(function () { timeout.abort(); }, 6000) : null;
    return doFetch(url, timeout ? { signal: timeout.signal } : undefined)
      .then(function (response) {
        if (!response || !response.ok) return null;
        return response.json();
      })
      .then(function (payload) { return platformCount(payload, platform); })
      .catch(function () { return null; })
      .then(function (count) { if (timer) clearTimeout(timer); return count; });
  }

  function formatCount(count) {
    if (typeof count !== "number" || !isFinite(count) || count < 0) return "";
    return count.toLocaleString("en-CA");
  }

  var api = {
    normalizeDrop: normalizeDrop,
    approvedDrops: approvedDrops,
    currentDrops: currentDrops,
    audiomackEmbedUrl: audiomackEmbedUrl,
    youtubeEmbedUrl: youtubeEmbedUrl,
    platformCount: platformCount,
    fetchCount: fetchCount,
    formatCount: formatCount
  };

  if (root) root.ESCIE_DROP_PROJECTION = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : null);
