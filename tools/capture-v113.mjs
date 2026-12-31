import fs from "node:fs";
import {defaults,start,closeRun,reset} from "../scripts/engine.mjs";
globalThis.Hooks={once(){},on(){}};
const user={id:"GM",isGM:true,active:true,getFlag(){return null;}};
const users=[user];
globalThis.game={user,users,world:{id:"guide"},journal:[],settings:{get:(_ns,key)=>key==="soundEvents"?{}:"gm"},modules:new Map([["symbaroum-adventure-console",{active:false}]]),actors:{contents:["Arastor","Boru","Brackish","Fenya","Hugly"].map((name,i)=>({id:"P"+i,uuid:"Actor.P"+i,name,hasPlayerOwner:true,img:"modules/symbaroum-encounter-console/assets/"+["hadrik-actor.webp","rhen.webp","varda.webp","edrena-token.webp","creditor-token.webp"][i]}))},combats:{contents:[]}};
game.modules.set("symbaroum-encounter-console",{active:true,version:JSON.parse(fs.readFileSync(new URL("../module.json",import.meta.url))).version});
game.modules.get("symbaroum-adventure-console").api={expeditionTimeStatus:()=>({day:5,elapsed:4,dayCounts:{travel:2,exploration:1,downtime:1},busy:false,blocked:false}),advanceIntegratedDay:async()=>true};
globalThis.fromUuidSync=()=>null;
const {renderConsoleHTML,viewState}=await import("../scripts/main.mjs");
const s=defaults();
for(const f of ["bridge","stillroot","caravan"]){const d=JSON.parse(fs.readFileSync(new URL("../encounters/"+f+".json",import.meta.url)));s.definitions[d.id]=d;}
const ids=Object.keys(s.definitions);
start(s,ids[0],"old");closeRun(s,"Completed","Party crossed safely");reset(s,ids[0]);start(s,ids[1],"active");s.context.day=5;s.context.dayCounts={travel:2,exploration:1,downtime:1};s.context.party=["P0","P1","P2","P3"];s.context.partyStatus={P0:"Active",P1:"Active",P2:"Active",P3:"Absent"};s.context.autoExclusions=["Party","Pack Mule","Camp Guard"];s.context.region="Bright Davokar";s.context.habitat="Forest";
for(const [name,tab,settings] of [["library","Library",{selected:ids[0]}],["active","Active Encounter",{}],["history","History",{sections:{"hist-old":true,"log-old":true}}],["gm-tools","GM Tools",{sections:{context:true,integration:true,party:true,"automatic-exclusions":true,"items-admin":true,"dup-options":true,maintenance:true,docs:true}}]]){
 Object.assign(viewState,{tab,sections:{},...settings});const html=renderConsoleHTML(s);fs.writeFileSync(process.argv[2]+"/"+name+".html",html);
}

game.modules.get("symbaroum-adventure-console").active=true;s.preferences.integration=true;user.getFlag=(_n,k)=>k==="symbaroumAdventureExpeditionV1"?{day:4,elapsedDays:4,roster:s.context.party.map(x=>"Actor."+x),partyStatus:Object.fromEntries(Object.entries(s.context.partyStatus).map(([k,v])=>["Actor."+k,v]))}:{reg:"Bright",hab:"forest"};Object.assign(viewState,{tab:"GM Tools",sections:{context:true,integration:true,party:true,"automatic-exclusions":true,"items-admin":true,"dup-options":true,maintenance:true,docs:true}});fs.writeFileSync(process.argv[2]+"/gm-connected.html",renderConsoleHTML(s));
fs.writeFileSync(process.argv[2]+"/import.html",'<dialog open class="sec-import-progress"><h3>Importing Encounter Packages</h3><progress max="40" value="10"></progress><p class="import-count">10 of 40 Processed · 10 Imported · 0 Skipped · 0 Failed</p><p class="import-current">ee-014-the-watch-that-was-never-relieved.zip</p></dialog>');

game.modules.get("symbaroum-adventure-console").active=false;closeRun(s,"Suspended");Object.assign(viewState,{tab:"Active Encounter",sections:{}});fs.writeFileSync(process.argv[2]+"/inactive.html",renderConsoleHTML(s));

Object.assign(viewState,{tab:"Encounter Editor",sections:{},editId:ids[0],draft:JSON.stringify(s.definitions[ids[0]],null,2),report:null});fs.writeFileSync(process.argv[2]+"/editor.html",renderConsoleHTML(s));
