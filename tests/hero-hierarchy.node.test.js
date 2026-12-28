const fs = require("fs");
const path = require("path");
const assert = require("assert");

const root = path.resolve(__dirname, "..");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "hero-polish.css"), "utf8");

assert(index.includes('href="hero-polish.css"'), "index must load the hero polish layer");
assert(css.includes(".entry-section .entry-inner h1"), "hero identity must have an explicit hierarchy rule");
assert(css.includes(".entry-section .hero-tagline"), "hero tagline must have an explicit hierarchy rule");
assert(css.includes(".entry-section .hero-location"), "hero location must have an explicit hierarchy rule");
assert(css.includes(".entry-section .entry-world-globe"), "globe must remain the primary spatial visual");
assert(css.includes(".entry-section .hero-symbol-doors"), "hero doors must remain a field of verbs");
assert(css.includes("min-height:44px"), "hero doors must preserve reachable touch targets");
assert(css.includes("prefers-reduced-motion"), "hero polish must respect reduced motion");
assert(css.includes("var(--escie-font-escie)"), "hero display must use authored ESCIE typography");
assert(css.includes("var(--escie-font-signal)"), "hero signal text must use authored ESCIE typography");

console.log("Hero hierarchy contract: PASS");

process.on("exit",code=>{if(code===0)console.log("::notice title=PASS hero-hierarchy::ok");});
