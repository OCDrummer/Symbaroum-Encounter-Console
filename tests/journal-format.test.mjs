import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {journalPages,legacyJournalPages} from "../scripts/content.mjs";
import {refreshPagePlan,refreshEncounterJournals} from "../scripts/journal-refresh.mjs";
import {correctCollectionDefinition} from "../scripts/collection-corrections.mjs";
import {importChoiceHTML,importChoiceOptions} from "../scripts/import-dialog.mjs";
import {validate} from "../scripts/validate.mjs";
import {ID} from "../scripts/engine.mjs";
const read=p=>JSON.parse(fs.readFileSync(p));
const sample=()=>read(new URL("fixtures/collection-v2-bells.json",import.meta.url));
test("Bells journal: stable phase sort, no duplicate title, cast headings, exact artifact identities and scoped read aloud",()=>{
 const d=correctCollectionDefinition(sample()),item=d.items[0];d.actors[0].uuid="Actor.ulmo";item.uuid="Item.true";
 const publicItem={name:"Weathered Clay Bell",img:"modules/symbaroum-encounter-console/assets/identity-mundane/0009.webp",description:"A clay bell.",value:"1d10"};
 const trueItem={name:item.name,img:"modules/symbaroum-encounter-console/assets/bell.webp",classification:"Artifact",value:"1d1000+1000",system:item.data.system};
 const pages=journalPages(d,{identities:{[item.id]:{publicItem,trueItem,publicUuid:"Item.apparent"}}});
 assert.deepEqual(pages.map(p=>p.name),["Encounter Overview",...d.phases.map((p,i)=>(i+1)+". "+p.name),"Outcomes and Rewards"]);
 assert.ok(pages.every((p,i)=>p.sort===(i+1)*100000&&!p.text.content.includes("<h1>")));
 const overview=pages[0].text.content;assert.match(overview,/<h2>Principal Cast and Roleplaying<\/h2>/);assert.match(overview,/<h2>Supporting Cast<\/h2>/);
 assert.match(overview,/@UUID\[Item.apparent\]/);assert.match(overview,/@UUID\[Item.true\]/);assert.match(overview,/True Identity \(GM Only\)/);
 assert.match(overview,/\[\[\/roll 1d1000\+1000\]\]/);assert.doesNotMatch(JSON.stringify(d),/Sixth Sense is not magical sight/);
 assert.match(pages[2].text.content,/<strong>Clue:/);assert.match(pages[2].text.content,/<strong>Test:|Vigilant \+0/);
 const narration=pages[2].text.content.match(/<blockquote>[\s\S]*?<\/blockquote>/)[0];assert.doesNotMatch(narration,/weakest|GM Only|Hollow Bell of Recall/);
});
test("legacy guide refresh preserves appended campaign notes, keeps edited pages and changes sort only",async()=>{
 const d=sample();d.journals[0].uuid="JournalEntry.guide";
 const old=legacyJournalPages(d),wanted=journalPages(d),note="<p>GM campaign note.</p>";
 assert.equal(refreshPagePlan({text:{content:old[0].text.content+note}},old[0],wanted[0]).content,wanted[0].text.content+note);
 assert.equal(refreshPagePlan({text:{content:"<p>My rewritten notes.</p>"}},old[0],wanted[0]).edited,true);
 const patch=(p,fields)=>{for(const [k,v] of Object.entries(fields)){let o=p;const ks=k.split(".");for(const k of ks.slice(0,-1))o=o[k]??={};o[ks.at(-1)]=v;}};
 const pages=old.map((p,i)=>({...p,id:"page"+i,sort:(old.length-i)*10,async update(fields){patch(this,fields);}}));
 pages[0].text.content+=note;pages[1].text.content="<p>My rewritten notes.</p>";
 const doc={pages,ownership:{default:0},getFlag(_ns,k){return {encounterId:d.id,documentId:d.journals[0].id}[k];}};
 globalThis.fromUuid=async u=>u===d.journals[0].uuid?doc:null;globalThis.game={users:{get:()=>null},items:[]};
 const s={runs:{},definitions:{[d.id]:d}};const result=await refreshEncounterJournals(s,d);
 assert.equal(result.status,"Updated");assert.match(result.reason,/1 edited/);
 assert.equal(pages[0].text.content,wanted[0].text.content+note);assert.equal(pages[1].text.content,"<p>My rewritten notes.</p>");
 assert.deepEqual(pages.map(p=>p.sort),wanted.map(p=>p.sort));assert.equal((await refreshEncounterJournals(s,d)).status,"Skipped");
 s.runs.r={encounterId:d.id,status:"Suspended"};assert.equal((await refreshEncounterJournals(s,d)).status,"Skipped");
});
test("compact decision and warning options are scoped to radio choice",()=>{
 const html=importChoiceHTML(43);assert.match(html,/Overwrite All \(Recommended\)/);assert.match(html,/Overwrite All and Archive/);assert.match(html,/Archive Warning/);assert.match(html,/clutter Foundry directories/);assert.match(html,/value="replace" checked/);assert.equal(importChoiceOptions("Import",html).position.width,460);
});
test("all 43 edition-2 definitions audit: valid native gear, values and powers; ordered guides with separate narrations",{skip:!process.env.EC_COLLECTION_V2_DIR},()=>{
 const files=fs.readdirSync(process.env.EC_COLLECTION_V2_DIR).filter(x=>x.endsWith(".json"));assert.equal(files.length,43);
 let actors=0,items=0,phases=0;
 for(const f of files){const d=correctCollectionDefinition(read(path.join(process.env.EC_COLLECTION_V2_DIR,f)));assert.deepEqual(validate(d).errors,[],f);
  const pages=journalPages(d);assert.equal(pages.length,d.phases.length+2,f);assert.ok(pages.every((p,i)=>p.sort===(i+1)*100000),f);
  for(const a of d.actors){actors++;const actual=a.data.items.filter(i=>["ability","trait","mysticalPower","ritual","boon","burden"].includes(i.type)).map(i=>i.name);assert.deepEqual(new Set(actual),new Set(a.abilities??[]),a.name);for(const i of a.data.items){assert.ok(i.name&&i.type&&i.system,a.name);}}
  for(const i of d.items){items++;const sys=i.data.system;assert.ok(sys.cost===0||String(sys.cost??"").trim()||/estimated value|apprais|no sale value/i.test(sys.description),i.name);if(sys.isArtifact)assert.ok(Object.keys(sys.power??{}).length,i.name);}
  phases+=d.phases.length;for(const p of pages.slice(1,-1))assert.match(p.text.content,/<h2>Read Aloud<\/h2><blockquote>/);
 }
 assert.equal(actors,66);assert.equal(items,44);assert.equal(phases,175);
});
