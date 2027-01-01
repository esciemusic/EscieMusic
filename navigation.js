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
    description:"Montréal places in the music. Start in Parc-Extension.",
    entries:[
      {label:"MONTRÉAL",target:"#world-node=world-montreal",description:"Snow, métro stairs, French and English.",symbol:"montreal-mark"},
      {label:"PLACES",target:"#world-layer=places",description:"Neighbourhoods, corners, and rooms.",symbol:"place"}
    ]
  },
  {
    id:"art",
    label:"ART",
    description:"Songs, images and film.",
    entries:[
      {label:"ART",target:"#art",description:"Nothing out yet — still in the lab.",symbol:"art"},
      {label:"MUSIC",target:"#art/music",description:"Songs and recordings.",symbol:"music"},
      {label:"WORDS",target:"#art/words",description:"Writing and lyrics.",symbol:"words"},
      {label:"VISUAL",target:"#art/visual",description:"Images and film.",symbol:"visual"},
      {label:"PROJECTS",target:"#art/projects",description:"Projects and collaborations.",symbol:"project"}
    ]
  },
  {
    id:"trace",
    label:"TRACE",
    description:"See how a place, a person, or a song connects.",
    entries:[
      {label:"TRACE",target:"#trace",description:"Follow the connections.",symbol:"trace"},
      {label:"GLASS EYE",target:"#glass-eye",description:"Look closer. Tell ESCIE what you noticed.",symbol:"aperture"},
    ]
  },
  {
    id:"escie",
    label:"ESCIE",
    description:"ESCIE — Montréal rapper and artist.",
    entries:[
      {label:"ABOUT ESCIE",target:"#escie",description:"ESCIE — Montréal rapper and artist.",symbol:"escie"},
      {label:"BOOK / CONTACT",target:"mailto:escie.mgmt@gmail.com?subject=ESCIE%20booking%20%2F%20contact",description:"escie.mgmt@gmail.com",symbol:"connection"}
    ]
  }
];
if(typeof window!=="undefined") window.ESCIE_INDEX=ESCIE_INDEX;
