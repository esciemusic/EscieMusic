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
    if (el && value) el.setAttribute("content", value);
  }

  function apply(lang) {
    if (!descriptions[lang]) lang = "en";
    setMeta('meta[name="description"]', descriptions[lang]);
    setMeta('meta[property="og:description"]', descriptions[lang]);
    setMeta('meta[name="twitter:description"]', descriptions[lang]);
    setMeta('meta[property="og:locale"]', locales[lang]);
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
