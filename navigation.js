const ESCIE_NAVIGATION=[
{id:"home",label:"HOME",target:"#entry",primary:true,order:1,symbol:"escie",symbolMeaning:"Home",symbolPurpose:"Return to the surface"},
{id:"world",label:"THE WORLD",target:"#world",primary:true,order:2,symbol:"world",symbolMeaning:"The shared world",symbolPurpose:"Enter the World"},
{id:"trace",label:"TRACE",target:"#trace",primary:true,order:3,symbol:"web",symbolMeaning:"Connections",symbolPurpose:"Follow the thread"}
];

const ESCIE_NAVIGATION_CONTRACT={
  order:["home","world","trace"],
  validate:function(items){
    const list=Array.isArray(items)?items:[];
    const errors=[];
    const ids=list.map(item=>item&&item.id).filter(Boolean);
    const targets=list.map(item=>item&&item.target).filter(Boolean);
    const sorted=list.slice().sort((a,b)=>(Number(a&&a.order)||999)-(Number(b&&b.order)||999));
    const expected=this.order;
    if(list.filter(item=>item&&item.primary===true).length!==expected.length) errors.push("primary navigation count");
    if(new Set(ids).size!==ids.length) errors.push("duplicate navigation ids");
    if(new Set(targets).size!==targets.length) errors.push("duplicate navigation targets");
    if(JSON.stringify(sorted.map(item=>item&&item.id))!==JSON.stringify(expected)) errors.push("navigation order");
    return {ok:errors.length===0,errors};
  }
};
if(typeof window!=="undefined"){
  window.ESCIE_NAVIGATION=ESCIE_NAVIGATION;
  window.ESCIE_NAVIGATION_CONTRACT=ESCIE_NAVIGATION_CONTRACT;
}
if(typeof module!=="undefined"&&module.exports){
  module.exports=ESCIE_NAVIGATION;
  module.exports.contract=ESCIE_NAVIGATION_CONTRACT;
}


/*
 * Detailed Index: the World map behind the simple public doorway.
 * Primary navigation remains HOME / THE WORLD / TRACE.
 * The Index exposes the deeper structure without turning the World itself
 * into a conventional menu.
 */
const ESCIE_INDEX=[
  {
    id:"world",
    label:"THE WORLD",
    description:"The shared place where people, places, moments, objects, and art meet.",
    entries:[
      {label:"MONTRÉAL",target:"#world-node=world-montreal",description:"HOME / THE PLACE WHERE THE WORLD IS HERE.",symbol:"montreal-mark"},
      {label:"PLACES",target:"#world-layer=places",description:"Places with memory, presence, and connection.",symbol:"place"}
    ]
  },
  {
    id:"art",
    label:"ART",
    description:"Different forms of the same life.",
    entries:[
      {label:"ART",target:"#art",description:"Where life becomes the medium.",symbol:"art"},
      {label:"MUSIC",target:"#art/music",description:"Sound, tracks, and musical work.",symbol:"music"},
      {label:"WORDS",target:"#art/words",description:"Writing, poetry, and language.",symbol:"words"},
      {label:"VISUAL",target:"#art/visual",description:"Drawings, painting, photography, and film.",symbol:"visual"},
      {label:"PROJECTS",target:"#art/projects",description:"Larger bodies of work.",symbol:"project"}
    ]
  },
  {
    id:"trace",
    label:"TRACE",
    description:"The thread you build by moving through what you find.",
    entries:[
      {label:"TRACE",target:"#trace",description:"Your path through the World.",symbol:"trace"},
      {label:"GLASS EYE",target:"#glass-eye",description:"The screen as an active point of contact.",symbol:"aperture"},
      {label:"ARCHIVES",target:"#archives",description:"What has been preserved.",symbol:"archives"},
      {label:"CASE FILES",target:"#investigation",description:"Questions, evidence, and records that may not resolve cleanly.",symbol:"case-files"}
    ]
  },
  {
    id:"escie",
    label:"ESCIE",
    description:"ESCIE THE ARTIST. THE ART SPEAKS FOR ITSELF.",
    entries:[
      {label:"ABOUT ESCIE",target:"#escie",description:"ESCIE THE ARTIST. THE ART SPEAKS FOR ITSELF.",symbol:"escie"},
      {label:"BOOK / CONTACT",target:"mailto:escie.mgmt@gmail.com?subject=ESCIE%20booking%20%2F%20contact",description:"escie.mgmt@gmail.com",symbol:"connection"}
    ]
  }
];
if(typeof window!=="undefined") window.ESCIE_INDEX=ESCIE_INDEX;
