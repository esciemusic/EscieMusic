/* ESCIE SYMBOL REGISTRY
 * Symbols are recurring signs inside the World.
 * They are portals: meaning stays stable; destination is contextual.
 *
 * Visual-language rule:
 * - public portal marks are grounded in things that can exist inside ESCIE's world.
 * - no borrowed cultural glyph, source artwork, constellation, or science-fiction threshold is required for navigation.
 * - historical references may exist as content, but navigation symbols remain authored ESCIE marks.
 *
 * Source accuracy rule: a cultural or historical reference may inform content, but it is never presented as an ESCIE navigation glyph.
 */
const ESCIE_SYMBOLS=[
{id:"symbol-see",name:"SEE",motif:"observation / image / looking",placements:["entry","art","visual"],status:"portal",glyph:"see-door",channel:"visual",verb:"SEE",destination:"visual",source:"ESCIE original mark",sourceNote:"camera as a physical record of looking",fallbackGlyph:"see-door",glyphClass:"original",codepoint:null,sourceStatus:"escie-original",sourceRule:"original-escie-interpretation"},
{id:"symbol-hear",name:"HEAR",motif:"sound / music / listening",placements:["entry","art","audio"],status:"portal",glyph:"hear-door",channel:"audio",verb:"HEAR",destination:"audio",source:"ESCIE original mark",sourceNote:"music mark as a physical sign of sound",fallbackGlyph:"hear-door",glyphClass:"original",codepoint:null,sourceStatus:"escie-original",sourceRule:"original-escie-interpretation"},
{id:"symbol-read",name:"READ",motif:"words / writing / language",placements:["entry","art","writing"],status:"portal",glyph:"read-door",channel:"writing",verb:"READ",destination:"writing",source:"ESCIE original mark",sourceNote:"written marks as the record of language",fallbackGlyph:"read-door",glyphClass:"original",codepoint:null,sourceStatus:"escie-original",sourceRule:"original-escie-interpretation"},
{id:"symbol-meet",name:"MEET",motif:"people / human presence / relationship",placements:["entry","people"],status:"portal",glyph:"meet",channel:"people",verb:"MEET",destination:"people",source:"ESCIE original mark",sourceNote:"two or more people as the sign of encounter",fallbackGlyph:"meet",glyphClass:"original",codepoint:null,sourceStatus:"escie-original",sourceRule:"original-escie-interpretation"},
{id:"symbol-go",name:"GO",motif:"path / movement / place",placements:["entry","places"],status:"portal",glyph:"go-door",channel:"places",verb:"GO",destination:"places",source:"ESCIE original mark",sourceNote:"a path between known places",fallbackGlyph:"go-door",glyphClass:"original",codepoint:null,sourceStatus:"escie-original",sourceRule:"original-escie-interpretation"},
{id:"symbol-connect",name:"CONNECT",motif:"relationship / link / trace",placements:["entry","traces","trace"],status:"portal",glyph:"connect-door",channel:"traces",verb:"CONNECT",destination:"traces",source:"ESCIE original mark",sourceNote:"points joined by a relationship",fallbackGlyph:"connect-door",glyphClass:"original",codepoint:null,sourceStatus:"escie-original",sourceRule:"original-escie-interpretation"},
{id:"symbol-home",name:"HOME",motif:"origin / center / return",placements:["world","entry"],status:"portal",glyph:"home",role:"structural",destination:"world",verb:"RETURN"},
{id:"symbol-now",name:"NOW",motif:"the living present",placements:["now","entry"],status:"portal",glyph:"now",role:"structural",destination:"now",verb:"PRESENT"},
{id:"symbol-path",name:"PATH",motif:"movement through connected things",placements:["world","trace"],status:"portal",glyph:"path",role:"structural",destination:"path",verb:"FOLLOW"},
{id:"symbol-gravity",name:"GRAVITY",motif:"what pulls things together",placements:["world","trace"],status:"portal",glyph:"gravity",role:"structural",destination:"trace",verb:"FOLLOW THE PULL"},
{id:"symbol-unknown",name:"UNKNOWN",motif:"what remains unresolved",placements:["world","archives","investigation"],status:"portal",glyph:"unknown",role:"structural",destination:"unknown",verb:"GO DEEPER"},

/* Canonical type marks — used whenever a record needs a stable semantic identity. */
{id:"symbol-art",name:"ART",motif:"creative work / making",placements:["art"],status:"structural",glyph:"art",role:"type"},
{id:"symbol-music",name:"MUSIC",motif:"sound / musical work",placements:["art","now"],status:"structural",glyph:"music",role:"type"},
{id:"symbol-words",name:"WORDS",motif:"writing / language",placements:["art"],status:"structural",glyph:"words",role:"type"},
{id:"symbol-visual",name:"VISUAL",motif:"image / drawing / painting / film",placements:["art"],status:"structural",glyph:"visual",role:"type"},
{id:"symbol-project",name:"PROJECT",motif:"body of work / larger making",placements:["art"],status:"structural",glyph:"project",role:"type"},
{id:"symbol-people",name:"PEOPLE",motif:"human presence / relationship",placements:["world"],status:"structural",glyph:"people",role:"type"},
{id:"symbol-place",name:"PLACE",motif:"location / physical setting",placements:["world"],status:"structural",glyph:"place",role:"type"},
{id:"symbol-moment",name:"MOMENT",motif:"time / occurrence / lived instant",placements:["world","now"],status:"structural",glyph:"moment",role:"type"},
{id:"symbol-object",name:"OBJECT",motif:"physical thing / carried meaning",placements:["world"],status:"structural",glyph:"object",role:"type"},
{id:"symbol-fragment",name:"FRAGMENT",motif:"partial record / incomplete piece",placements:["world","archives"],status:"structural",glyph:"fragment",role:"type"},
{id:"symbol-proof",name:"PROOF",motif:"evidence / source / support",placements:["world","investigation"],status:"structural",glyph:"proof",role:"type"},
{id:"symbol-body",name:"BODY",motif:"physical / human record",placements:["world"],status:"structural",glyph:"body",role:"type"},
{id:"symbol-archives",name:"ARCHIVES",motif:"preserved record / memory",placements:["archives"],status:"structural",glyph:"archives",role:"type"},
{id:"symbol-case-files",name:"CASE FILES",motif:"examination / investigation",placements:["investigation"],status:"structural",glyph:"case-files",role:"type"},
{id:"symbol-connection",name:"CONNECTION",motif:"relationship / link between records",placements:["trace","world"],status:"structural",glyph:"connection",role:"type"},
{id:"symbol-trace",name:"TRACE",motif:"thread / path left by movement",placements:["trace"],status:"structural",glyph:"trace",role:"type"},
{id:"symbol-web",name:"WEB",motif:"network / connected field",placements:["trace"],status:"structural",glyph:"web",role:"type"},
{id:"symbol-aperture",name:"APERTURE",motif:"looking through / point of contact",placements:["glass-eye","entry"],status:"structural",glyph:"aperture",role:"type"},
{id:"symbol-escie",name:"ESCIE",motif:"artist / identity / source",placements:["escie","entry"],status:"structural",glyph:"escie",role:"identity"},
{id:"symbol-camera",name:"CAMERA",motif:"observation / recording",placements:["glass-eye","investigation"],status:"recurring",glyph:"camera",role:"motif"},
{id:"symbol-daisy",name:"DAISY",motif:"beauty / persistence / what survives",placements:["art"],status:"recurring",glyph:"daisy",role:"motif"},
{id:"symbol-child-shoe",name:"CHILD'S SHOE",motif:"childhood / absence / memory",placements:["archives","investigation"],status:"recurring",glyph:"child-shoe",role:"motif"},
{id:"symbol-nightlight",name:"NIGHTLIGHT",motif:"small illumination / fear / childhood",placements:["now","archives"],status:"recurring",glyph:"nightlight",role:"motif"},
{id:"symbol-key",name:"KEY",motif:"access / threshold / what is hidden",placements:["trace"],status:"recurring",glyph:"key",role:"motif"},
{id:"symbol-empty-chair",name:"EMPTY CHAIR",motif:"absence / witness / aftermath",placements:["investigation","archives"],status:"recurring",glyph:"empty-chair",role:"motif"},
{id:"symbol-vhs",name:"VHS",motif:"distortion / missing time / recorded memory",placements:["archives","glass-eye","art"],status:"recurring",glyph:"vhs",role:"motif"},
];
if(typeof window!=="undefined") window.ESCIE_SYMBOLS=ESCIE_SYMBOLS;
if(typeof module!=="undefined"&&module.exports) module.exports=ESCIE_SYMBOLS;
