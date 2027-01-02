/*
 * ESCIE SECURITY — SANITIZE
 *
 * Sanitization protects the interface from unsafe text or markup.
 * It must never silently alter the meaning of canonical material.
 */

function escapeHTML(value = "") {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeText(value = "") {
  return escapeHTML(value);
}

function sanitizeAttribute(value = "") {
  return escapeHTML(value).replace(/\`/g, "&#96;");
}

/*
 * URL guard for href/src sinks: allow https, http, mailto, tel and
 * same-origin relative references; reject script/data schemes and
 * protocol-relative URLs. Returns "" for anything unsafe so callers
 * can omit the link instead of rendering it.
 */
function safeUrl(value = "") {
  const url = String(value == null ? "" : value).trim();
  if (!url) return "";
  if (/^(https?:|mailto:|tel:)/i.test(url)) {
    try {
      const parsed = new URL(url);
      if ((parsed.protocol === "http:" || parsed.protocol === "https:") && !parsed.hostname) return "";
      return parsed.href;
    } catch (error) {
      return "";
    }
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return ""; // javascript:, data:, etc.
  if (/^[/\\]{2}/.test(url)) return ""; // protocol-relative, either slash
  return url;
}

const ESCIE_SECURITY_SANITIZE = { escapeHTML, sanitizeText, sanitizeAttribute, safeUrl };

if (typeof window !== "undefined") window.ESCIE_SECURITY_SANITIZE = ESCIE_SECURITY_SANITIZE;
if (typeof module !== "undefined" && module.exports) module.exports = ESCIE_SECURITY_SANITIZE;
