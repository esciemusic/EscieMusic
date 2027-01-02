"use strict";
/* Keep share/search description in the visitor's chosen language.
   Strings are the site's existing public translations. */
(function () {
  var descriptions = {
    en: "ESCIE — rapper and artist from Montréal, Québec, Canada. A good person. I'm just not nice. The art speaks for itself.",
    fr: "ESCIE — rappeur et artiste de Montréal, Québec, Canada. Une bonne personne. Je ne suis simplement pas gentil. L’art parle de lui-même. Toujours dans le labo.",
    es: "ESCIE — rapero y artista de Montréal, Québec, Canadá. Una buena persona. Simplemente no soy amable. El arte habla por sí mismo. Sigue en el laboratorio."
  };
  var locales = { en: "en_CA", fr: "fr_CA", es: "es" };

  function setMeta(selector, value) {
    var el = document.querySelector(selector);
    if (!el && value && document.head) {
      /* Recreate a missing tag from the selector itself so a head
         edit cannot silently drop the localized description. */
      var match = selector.match(/^meta\[(name|property)="([^"]+)"\]$/);
      if (match) {
        el = document.createElement("meta");
        el.setAttribute(match[1], match[2]);
        document.head.appendChild(el);
      }
    }
    if (el && value) el.setAttribute("content", value);
  }

  /* Large-card previews need a raster image. While og:image is the
     SVG emblem the card stays "summary"; it upgrades only when the
     page actually references a PNG/JPG share image (manual upload,
     see docs/manual-hardening-packet.md). Never point the card at
     an image that is not referenced and present. */
  function syncTwitterCard() {
    var image = document.querySelector('meta[property="og:image"]');
    var url = image ? String(image.getAttribute("content") || "") : "";
    var raster = /\.(png|jpe?g)(\?[^#]*)?(#.*)?$/i.test(url);
    setMeta('meta[name="twitter:card"]', raster ? "summary_large_image" : "summary");
    if (raster) setMeta('meta[name="twitter:image"]', url);
  }

  function apply(lang) {
    if (!descriptions[lang]) lang = "en";
    setMeta('meta[name="description"]', descriptions[lang]);
    setMeta('meta[property="og:description"]', descriptions[lang]);
    setMeta('meta[name="twitter:description"]', descriptions[lang]);
    setMeta('meta[property="og:locale"]', locales[lang]);
    syncTwitterCard();
  }

  function stored() {
    try { return localStorage.getItem("escie-language") || "en"; }
    catch (e) { return "en"; }
  }

  apply(stored());
  document.addEventListener("click", function (event) {
    var option = event.target.closest && event.target.closest(".language-option[data-language]");
    if (option) apply(option.getAttribute("data-language"));
  });
  window.addEventListener("storage", function (event) {
    if (event.key === "escie-language") apply(event.newValue || "en");
  });
})();
