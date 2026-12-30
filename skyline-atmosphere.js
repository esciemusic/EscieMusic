/* ESCIE living skyline: Montréal time of day, season and weather.
   No sparkle effects. Real light only: sky colour, window/bridge lights
   in the night layer, falling snow or rain when it is actually falling.
   Falls back to time + season if the weather feed is unreachable. */
(function () {
  "use strict";
  var root = document.querySelector(".hero-skyline");
  if (!root) return;
  var layers = {};
  root.querySelectorAll("[data-skyline-layer]").forEach(function (el) {
    layers[el.getAttribute("data-skyline-layer")] = el;
  });
  var tint = root.querySelector(".hero-skyline-tint");
  var canvas = root.querySelector(".hero-skyline-weather");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var loaded = {};

  function loadLayer(name) {
    if (loaded[name]) return loaded[name];
    loaded[name] = new Promise(function (resolve) {
      if (window.ESCIE_SKYLINE && window.ESCIE_SKYLINE[name]) return resolve();
      var attempt = 0;
      (function tryLoad() {
        var s = document.createElement("script");
        s.src = "assets/skyline/skyline-" + name + ".js" + (attempt ? "?r=1" : "");
        s.onload = resolve;
        s.onerror = function () {
          s.remove();
          // One retry: a transient failure used to leave the hero
          // skyline layer blank for the whole visit.
          if (++attempt < 2) setTimeout(tryLoad, 1200);
          else resolve();
        };
        document.head.appendChild(s);
      })();
    }).then(function () {
      if (window.ESCIE_SKYLINE && window.ESCIE_SKYLINE[name] && layers[name]) {
        layers[name].src = window.ESCIE_SKYLINE[name];
      }
    });
    return loaded[name];
  }

  /* Montréal clock, wherever the visitor is. */
  function montrealNow() {
    var parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Toronto", hour12: false,
      year: "numeric", month: "numeric", day: "numeric",
      hour: "numeric", minute: "numeric"
    }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = parseInt(p.value, 10); });
    o.hour = o.hour % 24;
    return o;
  }

  /* Approximate sunrise/sunset for Montréal (45.50, -73.57), in minutes. */
  function sunTimes(month, day) {
    var start = Date.UTC(2024, 0, 0);
    var doy = Math.floor((Date.UTC(2024, month - 1, day) - start) / 86400000);
    var decl = -23.44 * Math.cos((2 * Math.PI / 365) * (doy + 10)) * Math.PI / 180;
    var lat = 45.5 * Math.PI / 180;
    var cosH = -Math.tan(lat) * Math.tan(decl);
    cosH = Math.max(-1, Math.min(1, cosH));
    var halfDay = Math.acos(cosH) * 12 / Math.PI * 60;
    var solarNoon = 12 * 60 + 22; /* Montréal sits west of its meridian */
    return { sunrise: solarNoon - halfDay, sunset: solarNoon + halfDay };
  }

  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

  /* Weights for day/dusk/night from minutes-from-sunrise/sunset. */
  function phaseWeights(mins, sun) {
    var dawn = (mins - (sun.sunrise - 45)) / 90;   /* -45m..+45m around sunrise */
    var dusk = (mins - (sun.sunset - 45)) / 90;
    if (mins < sun.sunrise - 45 || mins > sun.sunset + 45) return { day: 0, dusk: 0, night: 1 };
    if (mins >= sun.sunrise + 45 && mins <= sun.sunset - 45) return { day: 1, dusk: 0, night: 0 };
    if (mins < sun.sunrise + 45) {
      var a = smooth(dawn);
      return a < 0.5
        ? { day: 0, dusk: a * 2, night: 1 - a * 2 }
        : { day: (a - 0.5) * 2, dusk: 1 - (a - 0.5) * 2, night: 0 };
    }
    var b = smooth(dusk);
    return b < 0.5
      ? { day: 1 - b * 2, dusk: b * 2, night: 0 }
      : { day: 0, dusk: 1 - (b - 0.5) * 2, night: (b - 0.5) * 2 };
  }

  function seasonFilter(month) {
    if (month === 12 || month <= 2) return "brightness(.92) saturate(.88)"; /* winter: blend tone */
    if (month >= 3 && month <= 5) return "brightness(.92) saturate(.95) hue-rotate(-6deg)";
    if (month >= 6 && month <= 8) return "brightness(.97) saturate(1.01) hue-rotate(-10deg)";
    return "brightness(.92) saturate(.97) sepia(.18) hue-rotate(-8deg)"; /* fall */
  }

  var weather = { precip: null, cloud: 0, fog: false };

  function apply() {
    var now = montrealNow();
    var mins = now.hour * 60 + now.minute;
    var w = phaseWeights(mins, sunTimes(now.month, now.day));
    Object.keys(w).forEach(function (name) {
      if (w[name] > 0.01) loadLayer(name);
      if (layers[name]) {
        layers[name].style.opacity = w[name].toFixed(3);
        layers[name].style.filter = seasonFilter(now.month);
      }
    });
    if (tint) {
      var dim = weather.cloud * 0.25 + (weather.fog ? 0.2 : 0);
      tint.style.opacity = dim.toFixed(3);
    }
    root.setAttribute("data-skyline-phase",
      w.night > 0.5 ? "night" : w.day > 0.5 ? "day" : "dusk");
  }

  /* Live Montréal weather. Failure is silent: time + season still apply. */
  function fetchWeather() {
    fetch("https://wttr.in/Montreal?format=j1")
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var c = j && j.current_condition && j.current_condition[0];
        if (!c) return;
        var code = parseInt(c.weatherCode, 10);
        weather.cloud = Math.min(1, (parseInt(c.cloudcover, 10) || 0) / 100);
        weather.fog = [143, 248, 260].indexOf(code) !== -1;
        var snow = [179, 182, 185, 227, 230, 323, 326, 329, 332, 335, 338, 350, 368, 371, 374, 377];
        var rain = [176, 263, 266, 281, 284, 293, 296, 299, 302, 305, 308, 311, 314, 317, 320, 353, 356, 359, 362, 365, 386, 389, 392, 395];
        weather.precip = snow.indexOf(code) !== -1 ? "snow"
          : rain.indexOf(code) !== -1 ? "rain" : null;
        apply();
        runPrecip();
      })
      .catch(function () { /* keep time + season */ });
  }

  var raf = null;
  function runPrecip() {
    if (!canvas || reduced || !weather.precip) {
      if (raf) cancelAnimationFrame(raf);
      raf = null;
      if (canvas) canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    var ctx = canvas.getContext("2d");
    var W = canvas.width = canvas.offsetWidth * 2;
    var H = canvas.height = canvas.offsetHeight * 2;
    var snow = weather.precip === "snow";
    var drops = [];
    for (var i = 0; i < (snow ? 90 : 130); i++) {
      drops.push({ x: Math.random() * W, y: Math.random() * H,
        s: 0.6 + Math.random() * 1.4, drift: Math.random() * 0.6 - 0.3 });
    }
    if (raf) cancelAnimationFrame(raf);
    (function frame() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = snow ? "rgba(240,244,255,.85)" : "rgba(180,200,230,.5)";
      ctx.strokeStyle = "rgba(180,200,230,.45)";
      drops.forEach(function (d) {
        if (snow) {
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.s * 1.6, 0, 6.283);
          ctx.fill();
          d.y += d.s * 1.1; d.x += d.drift;
        } else {
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - 2, d.y + 14 * d.s);
          ctx.stroke();
          d.y += d.s * 9; d.x -= 1.2;
        }
        if (d.y > H) { d.y = -8; d.x = Math.random() * W; }
        if (d.x < 0) d.x = W;
      });
      raf = requestAnimationFrame(frame);
    })();
  }

  apply();
  fetchWeather();
  setInterval(apply, 5 * 60 * 1000);
  setInterval(fetchWeather, 30 * 60 * 1000);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = null; }
    else { apply(); runPrecip(); }
  });
})();
