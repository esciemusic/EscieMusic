const fs = require("fs");
const assert = require("assert");

const html = fs.readFileSync("index.html", "utf8");
const css = fs.readFileSync("header.css", "utf8");
const app = fs.readFileSync("app.js", "utf8");

assert.ok(html.includes('<header class="site-header">'), "site header must remain the primary orientation layer");
assert.ok(html.includes('class="site-logo"'), "header must retain the ESCIE glyph doorway");
assert.ok(html.includes('class="site-preferences"'), "header must retain language/theme preferences");
assert.ok(html.includes('class="index-trigger"'), "header must retain the compact Index doorway");
assert.ok(html.includes('aria-controls="main-navigation"'), "Index trigger must control the public Index");
assert.ok(css.includes(".site-header--quiet"), "header must support an immersive quiet state");
assert.ok(css.includes("prefers-reduced-motion"), "header motion must respect reduced-motion preferences");
assert.ok(css.includes("min-height:44px"), "header controls must preserve reachable touch targets");
assert.ok(app.includes("setupHeaderOrientation"), "header orientation behavior must be initialized");
assert.ok(app.includes("site-header--quiet"), "header must support immersive quiet behavior at runtime");
assert.ok(css.includes("font-family:var(--escie-font-signal)"), "header utility typography must use authored ESCIE Signal");
assert.ok(!css.includes("hamburger"), "header must not introduce a generic hamburger navigation pattern");

console.log("ESCIE HEADER CONTRACT: PASS");

process.on("exit",code=>{if(code===0)console.log("::notice title=PASS header-contract::ok");});
