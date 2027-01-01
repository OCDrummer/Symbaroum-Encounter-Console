import {phaseCardHTML,phaseProgressHTML} from "../scripts/phase-cards.mjs";
import {compactCard,cardSection} from "../scripts/cards.mjs";
const d={id:"documentation-example",title:"The Bells Without Tongues",phases:["The Forgotten Road","The Silent Chapel","The Winding Stairs","Beneath the Altar","The Last Bell"].map((name,i)=>({id:String(i+1),name})),counters:[{id:"disturbance",label:"Chapel Disturbance",min:0,max:5,initial:2,adjustment:"Increase when the GM guidance calls for it.",phases:["2"]}]};
const r={id:"example-run",definition:d,status:"Active",phase:"2",initialCardPhase:"1",phaseStates:{"1":"Completed","2":"Current","3":"Pending","4":"Pending","5":"Pending"},counters:{disturbance:2}};
const phase=phaseCardHTML(r,"2",{live:true,narration:"Roots curl around the silent bells.",guidance:"Investigate the vibrations before disturbing the bells.",actors:"<div>Chapel Guardian</div>",tests:"<div>Vigilant — Investigate</div>",items:"<div>Bronze Fragment</div>",events:"<div>Threshold: Guardian awakened</div>"});
const finished={...r,phase:"5",phaseStates:Object.fromEntries(d.phases.map(x=>[x.id,"Completed"]))};
const fixtures={"v126-phase-expanded":phase,"v126-phase-collapsed":phase,"v126-phase-tooltip":phase,"v126-phase-tracker":phase,"v126-encounter-completed":compactCard("Encounter Completed",d.title,"<div>Encounter Completed · Day 14</div><div>Phases marked completed: 5 / 5</div>"+cardSection("Encounter Completed","Outcome","Outcome","Successful"),{color:"#48513d",headerHTML:phaseProgressHTML(finished)})};
console.log(JSON.stringify(fixtures));
