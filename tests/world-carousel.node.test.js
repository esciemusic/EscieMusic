const test=require('node:test'),assert=require('node:assert'),fs=require('fs');
const html=fs.readFileSync('index.html','utf8'),nav=fs.readFileSync('navigation.js','utf8');
test('world carousel infra built but held hidden until unlock',()=>{
 assert.equal((html.match(/class="world-slide"/g)||[]).length,2);
 assert.match(html,/<section id="world"[^>]*door-held" hidden/);
 assert.match(nav,/id:"world"[^}]*public:false/);
 assert.doesNotMatch(html,/data-place="mile-end"|data-place="rosemont"/);
});
