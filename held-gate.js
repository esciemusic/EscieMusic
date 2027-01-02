/* ESCIE held-section gate — fail-closed on the public host.
 *
 * Held sections ship as inert <template> markup and their data/engine
 * scripts are listed, not tagged, in index.html. On the public host the
 * templates are removed from the DOM and the held scripts are never
 * requested, so held content is not rendered behind a hidden attribute.
 *
 * The full build still reveals everything in local preview only:
 * localhost / 127.0.0.1 / [::1] / file: plus ?preview=full (the same
 * rule preview-mode.js enforces). There the templates mount in place
 * and the held scripts load in their original order.
 *
 * Infrastructure and data files are preserved untouched. Unlocking a
 * section later is a reviewed code change: move its markup out of the
 * template and its scripts into public tags.
 */
(function (root) {
  "use strict";

  var LOCAL_HOSTS = { "localhost": true, "127.0.0.1": true, "::1": true, "[::1]": true };
  /* Same-origin relative script paths only: no scheme, no protocol-
     relative or absolute path, no parent-directory segment, and the
     only query allowed is a simple ?v=<token> cache version. */
  var SAFE_SRC = /^[A-Za-z0-9][A-Za-z0-9._-]*(\/[A-Za-z0-9][A-Za-z0-9._-]*)*\.js(\?v=[A-Za-z0-9]+)?$/;

  function isSafeHeldSrc(src) {
    return typeof src === "string" && SAFE_SRC.test(src) &&
      src.indexOf("..") === -1;
  }

  function isLocalPreview(loc) {
    if (!loc) return false;
    var protocol = String(loc.protocol || "");
    var hostname = String(loc.hostname || "").toLowerCase();
    var search = String(loc.search || "");
    var local = protocol === "file:" || LOCAL_HOSTS[hostname] === true;
    if (!local) return false;
    try {
      return new URLSearchParams(search).get("preview") === "full";
    } catch (error) {
      return /(?:^|[?&])preview=full(?:&|$)/.test(search);
    }
  }

  var localPreview = !!(root && root.location && isLocalPreview(root.location));

  /* Mount held templates in local preview; remove them everywhere else.
     Runs inline during parsing, before any section renderer. */
  function mountHeldTemplates(doc) {
    doc = doc || (root && root.document);
    if (!doc || !doc.querySelectorAll) return 0;
    var templates = [].slice.call(doc.querySelectorAll("template[data-held-template]"));
    templates.forEach(function (template) {
      if (localPreview) {
        template.replaceWith(template.content.cloneNode(true));
      } else {
        template.remove();
      }
    });
    return templates.length;
  }

  /* Held scripts, in list order, local preview only. On the public
     host nothing is inserted and nothing is requested.
     DOM insertion with async=false keeps these scripts in the same
     in-order execution queue as the parser-inserted deferred scripts
     around the call site, so list order and position relative to the
     public deferred scripts are preserved without document.write
     (which blocks parsing and can be refused on slow connections).
     The function name is kept: index.html calls it. */
  function writeHeldScripts(list) {
    if (!localPreview || !root || !root.document) return false;
    var doc = root.document;
    var anchor = doc.currentScript || null;
    var parent = (anchor && anchor.parentNode) || doc.head || doc.documentElement;
    if (!parent || !doc.createElement) return false;
    (list || []).forEach(function (src) {
      if (!isSafeHeldSrc(src)) return;
      var script = doc.createElement("script");
      script.src = src;
      script.async = false;
      if (anchor && anchor.parentNode === parent && parent.insertBefore) {
        parent.insertBefore(script, anchor.nextSibling);
        anchor = script;
      } else if (parent.appendChild) {
        parent.appendChild(script);
      }
    });
    return true;
  }

  var api = {
    isLocalPreview: isLocalPreview,
    localPreview: localPreview,
    mountHeldTemplates: mountHeldTemplates,
    writeHeldScripts: writeHeldScripts,
    isSafeHeldSrc: isSafeHeldSrc
  };
  if (root) root.ESCIE_HELD_GATE = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : null);
