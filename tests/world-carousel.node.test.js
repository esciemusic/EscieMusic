const test=require('node:test'),assert=require('node:assert'),fs=require('fs');
const html=fs.readFileSync('index.html','utf8'),nav=fs.readFileSync('navigation.js','utf8');
test('world carousel unlock exact lines, others hidden',()=>{
 assert.match(html,/It birthed me\. I spent my childhood there/);
 assert.match(html,/The gritty streets of PX raised me\. I spent most of my teen years there\./);
 assert.equal((html.match(/class="world-slide"/g)||[]).length,2);
 assert.doesNotMatch(html,/data-place="mile-end"|data-place="rosemont"/);
 assert.match(nav,/id:"world"[^}]*public:true/);
 assert.doesNotMatch(html,/<section id="world"[^>]*hidden/);
});
