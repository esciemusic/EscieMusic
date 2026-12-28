const fs = require("fs");
const assert = require("assert");
const primitives = fs.readFileSync("ui-primitives.css", "utf8");

const html = fs.readFileSync("index.html", "utf8");
const doors = [...html.matchAll(/class="hero-art-door hero-symbol-door"[\s\S]*?<span>([^<]+)<\/span>/g)].map(match => match[1]);

assert.deepStrictEqual(doors, ["SEE", "HEAR", "READ", "MEET", "GO", "CONNECT"], "hero must expose the canonical six experiential backdoors in order");
assert.match(html, /aria-label="World entry doors"/, "hero backdoors must remain an accessible navigation group");
assert.doesNotMatch(html, /<span>(VISUAL|AUDIO|WRITING|PEOPLE|PLACES|TRACES)<\/span>/, "legacy portfolio-style hero labels must not return");
assert.match(html, /hero-art-door hero-symbol-door[^>]*href="#art\/visual"/, "SEE must enter visual work");
assert.match(html, /hero-art-door hero-symbol-door[^>]*href="#art\/music"/, "HEAR must enter music");
assert.match(html, /hero-art-door hero-symbol-door[^>]*href="#art\/words"/, "READ must enter writing");
assert.match(html, /hero-art-door hero-symbol-door[^>]*href="#world"/, "MEET/GO must enter THE WORLD");
assert.match(html, /hero-art-door hero-symbol-door[^>]*href="#trace"/, "CONNECT must enter TRACE");
assert.match(primitives,/\.hero-symbol-door,[\s\S]*?min-width:44px;[\s\S]*?min-height:44px;/, "hero backdoors must retain reachable touch targets");
console.log("ESCIE HERO BACKDOORS CONTRACT: PASS");

process.on("exit",code=>{if(code===0)console.log("::notice title=PASS hero-contract::ok");});
