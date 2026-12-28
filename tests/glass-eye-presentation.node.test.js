const fs = require("fs");
const path = require("path");
const assert = require("assert");

const root = path.resolve(__dirname, "..");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const css = fs.readFileSync(path.join(root, "glass-eye-polish.css"), "utf8");

assert(index.includes('href="glass-eye-polish.css"'), "Glass Eye polish must load as the final presentation layer");
assert(app.includes('class="glass-aperture"'), "Glass Eye must use the authored aperture symbol as its primary visual");
assert(app.includes('escie-symbols.svg#aperture'), "Glass Eye primary visual must use the aperture glyph");
assert(css.includes(".glass-eye-section .glass-aperture"), "Glass Eye aperture must have a dedicated visual treatment");
assert(css.includes(".glass-eye-section .glass-eye-sequence span{"), "Glass Eye sequence must have a dedicated field treatment");
assert(css.includes("border-radius:0"), "Glass Eye sequence must not use pill/card treatment");
assert(!css.includes("backdrop-filter"), "Glass Eye polish must not introduce generic glassmorphism");
assert(css.includes("min-height:44px"), "Glass Eye actions must preserve reachable touch targets");
assert(css.includes("prefers-reduced-motion"), "Glass Eye polish must respect reduced motion");
assert(css.includes("var(--escie-font-tiny)"), "Glass Eye micro interface text sits below the Pirata signal floor and must use the tiny face");

console.log("Glass Eye presentation contract: PASS");

process.on("exit",code=>{if(code===0)console.log("::notice title=PASS glass-eye-presentation::ok");});
