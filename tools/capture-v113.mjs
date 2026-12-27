import fs from "node:fs";
import {defaults,start,closeRun,reset} from "../scripts/engine.mjs";
globalThis.Hooks={once(){},on(){}};
const user={id:"GM",isGM:true,active:true,getFlag(){return null;}};
const users=new Map([["GM",user]]);
globalThis.game={user,users,world:{id:"guide"},journal:[],settings:{get:()=>"gm"},modules:new Map([["symbaroum-adventure-console",{active:false}]]),actors:{contents:[]},combats:{contents:[]}};
globalThis.fromUuidSync=()=>null;
const {renderConsoleHTML,viewState}=await import("../scripts/main.mjs");
const s=defaults();
for(const f of ["bridge","stillroot","caravan"]){const d=JSON.parse(fs.readFileSync(new URL("../encounters/"+f+".json",import.meta.url)));s.definitions[d.id]=d;}
const ids=Object.keys(s.definitions);
start(s,ids[0],"old");closeRun(s,"Completed","Party crossed safely");reset(s,ids[0]);start(s,ids[1],"active");s.context.day=5;
for(const [name,tab,settings] of [["library","Library",{selected:ids[0]}],["active","Active Encounter",{}],["history","History",{sections:{"hist-old":true,"log-old":true}}],["gm-tools","GM Tools",{sections:{"card-management":true,"items-admin":true,"history-management":true}}]]){
 Object.assign(viewState,{tab,sections:{},...settings});const html=renderConsoleHTML(s);fs.writeFileSync(process.argv[2]+"/"+name+".html",html);
}
