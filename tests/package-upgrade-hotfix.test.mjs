import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {groups,docType,legacyJournalPages as journalPages} from "../scripts/content.mjs";
import {planPackageUpdate,applyPackageUpdate,definitionSignature,importSummaryHTML} from "../scripts/content-updates.mjs";
import {managedHtmlEqual,patchGeneratedParagraphs} from "../scripts/managed-html.mjs";
import {variableTemplate} from "../scripts/value-rolls.mjs";
const fixture=JSON.parse(fs.readFileSync(new URL("fixtures/pre-valuation-v1.1.12.json",import.meta.url)));
const incoming=id=>JSON.parse(fs.readFileSync(new URL("../collection/encounters/"+id+".json",import.meta.url)));
function patch(doc,fields){for(const [path,value] of Object.entries(fields)){const parts=path.split(".");let o=doc;for(const key of parts.slice(0,-1))o=o[key]??={};o[parts.at(-1)]=structuredClone(value);}}
function install(id,{alreadyAppraised=true,olderLayout=true}={}){
 const next=incoming(id),old=structuredClone(next),prior=fixture[id],docs=new Map();
 old.version=prior.version;
 for(const x of old.items){Object.assign(x,{text:prior.items[x.id].text,description:prior.items[x.id].description});x.data.system=structuredClone(prior.items[x.id].system);}
 for(const x of old.actors)if(prior.actors?.[x.id])x.data.items=structuredClone(prior.actors[x.id]);
 for(const k of groups)for(const x of old[k]){
  x.uuid=docType(k)+"."+x.id;
  const doc={uuid:x.uuid,name:x.name,documentName:docType(k),type:x.data?.type,system:structuredClone(x.data?.system??{}),getFlag(_ns,key){return {encounterId:old.id,documentId:x.id,structuredV2:true}[key];},async update(fields){patch(this,fields);}};
  if(k==="items"){
   doc.system=variableTemplate(doc.system);doc.system.cost??="";
   if(alreadyAppraised){const y=next.items.find(i=>i.id===x.id);doc.system=variableTemplate(structuredClone(y.data.system));doc.system.cost??="";}
  }
  if(k==="actors")doc.items=(x.data.items??[]).map((i,n)=>({...structuredClone(i),id:"gear"+n,async update(fields){patch(this,fields);}}));
  docs.set(x.uuid,doc);
 }
 for(const x of old.journals){
  const pages=journalPages(old).map(p=>({...p,async update(fields){patch(this,fields);}}));
  if(olderLayout){for(const p of pages){p.text.content=p.text.content.replaceAll('style="display:flow-root;margin:6px 0"','style="margin: 6px 0;"').replaceAll("&#39;","&#x27;");}}
  docs.get(x.uuid).pages=pages;
 }
 globalThis.fromUuid=async uuid=>docs.get(uuid);
 globalThis.game={user:{isGM:false},collections:{get:type=>[...docs.values()].filter(d=>d.documentName===type)}};
 const state={definitions:{[old.id]:old},runs:{},contentSignatures:{[old.id]:definitionSignature(old)}};
 return {old,next,docs,state};
}
test("actual 1.1.12→1.4.0 package upgrade: 42 eligible, Barge active protected; preserve existing UUIDs, GM notes and appraisals",async()=>{
 let updated=0,protectedCount=0;
 for(const id of Object.keys(fixture)){
  const {old,next,docs,state}=install(id),journal=docs.get(old.journals[0].uuid);
  const phase=journal.pages.find(p=>p.name.includes("Aftermath"))??journal.pages.at(-1);
  phase.text.content+="<p>GM's own campaign note — leave intact.</p>";
  if(id.includes("barge-of-reed-names")){state.runs.r={encounterId:id,status:"Active"};}
  const plan=await planPackageUpdate(state,next);
  if(id.includes("barge-of-reed-names")){assert.deepEqual(plan.conflicts,["Active or suspended encounter"],id);protectedCount++;continue;}
  assert.deepEqual(plan.conflicts,[],id);
  await applyPackageUpdate(state,plan);
  assert.ok(phase.text.content.endsWith("<p>GM's own campaign note — leave intact.</p>"),id);
  for(const p of journal.pages){assert.ok(p.text.content.includes("Estimated value")||!journalPages(next).find(n=>n.name===p.name)?.text.content.includes("Estimated value"),id);}
  for(const x of old.items){const target=docs.get(x.uuid);assert.deepEqual(target.system,variableTemplate(next.items.find(i=>i.id===x.id).data.system),id);}
  for(const k of groups)for(const x of old[k])assert.equal(state.definitions[id][k].find(y=>y.id===x.id).uuid,x.uuid);
  if(id.includes("rail-that-groans")){const pick=docs.get(old.actors[0].uuid).items.find(i=>i.name==="Mining Pick");assert.equal(pick.system.reference,"heavy");assert.equal(pick.system.baseDamage,"1d10");}
  assert.deepEqual((await planPackageUpdate(state,next)).conflicts,[],id);
  updated++;
 }
 assert.equal(updated,42);assert.equal(protectedCount,1);
});
test("older item with native blank Cost receives independent price instead of false conflict",async()=>{
 const id=Object.keys(fixture).find(x=>x.includes("barge-of-reed-names")), {old,next,docs,state}=install(id,{alreadyAppraised:false,olderLayout:false});
 assert.equal(docs.get(old.items[0].uuid).system.cost,"");
 const plan=await planPackageUpdate(state,next);assert.deepEqual(plan.conflicts,[]);
 await applyPackageUpdate(state,plan);const item=docs.get(old.items[0].uuid);
 assert.equal(item.system.cost,"");assert.match(item.system.description,/\[\[\/roll 1d100\+100\]\] \[\[1d100\+100\]\]/);
});
test("genuine edited reward paragraph, custom item cost or description, external documents and suspended runs are protected",async()=>{
 const id=Object.keys(fixture).find(x=>x.includes("barge-of-reed-names"));
 for(const kind of ["description","cost","paragraph","external","Suspended"]){
  const {old,next,docs,state}=install(id),item=docs.get(old.items[0].uuid),journal=docs.get(old.journals[0].uuid);
  if(kind==="description")item.system.description+="<p>My customized powers</p>";
  if(kind==="cost")item.system.cost="900 each";
  if(kind==="paragraph"){const p=journal.pages.find(p=>p.text.content.includes(old.items[0].text));assert.ok(p);p.text.content=p.text.content.replace(old.items[0].text,"My edited reward note");}
  if(kind==="external")item.getFlag=()=>null;
  if(kind==="Suspended")state.runs.r={encounterId:id,status:kind};
  const plan=await planPackageUpdate(state,next);assert.ok(plan.conflicts.length,kind);
  await assert.rejects(applyPackageUpdate(state,plan));
 }
});
test("localized paragraph change retains formatting/notes but refuses missing and duplicate matches",()=>{
 const before="<h1>Aftermath</h1><p>Reward &#39;x&#39;.</p>",after="<h1>Aftermath</h1><p>Reward &#39;x&#39;. Value 100.</p>";
 const live="<h1>My heading</h1><p class=\"note\">Reward &#x27;x&#x27;.</p><p>GM note</p>";
 assert.equal(patchGeneratedParagraphs(live,before,after),'<h1>My heading</h1><p class="note">Reward &#39;x&#39;. Value 100.</p><p>GM note</p>');
 assert.equal(patchGeneratedParagraphs("<p>Customized reward</p>",before,after),null);
 assert.equal(patchGeneratedParagraphs(before+"<p>Reward &#39;x&#39;.</p>",before,after),null);
 assert.equal(patchGeneratedParagraphs(after,before,after),after);
 assert.equal(managedHtmlEqual("My note","Other note"),false);
});
test("import summary shows counts first with collapsed details and escapes campaign text",()=>{
 const html=importSummaryHTML([{name:"<Encounter>",status:"Conflict",reason:"Active"},{name:"Safe",status:"Updated"}],3);
 assert.ok(html.indexOf("Packages Selected")<html.indexOf("<details"));
 assert.match(html,/<summary[^>]*>Conflict \(1\)/);assert.match(html,/&lt;Encounter&gt;/);assert.doesNotMatch(html,/<details open/);
});
