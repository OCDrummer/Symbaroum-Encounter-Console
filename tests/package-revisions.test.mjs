import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {ID} from "../scripts/engine.mjs";
import {groups,docType,journalPages} from "../scripts/content.mjs";
import {installPackageRevision,packageAlreadyCurrent} from "../scripts/package-revisions.mjs";
const base=new URL("../collection/encounters/",import.meta.url);
const read=p=>JSON.parse(fs.readFileSync(p));
function world({fail,failPromote}={}){
 const docs=new Map(),folders=[],native=[],history=[];let id=0;
 const patch=(o,p)=>{for(const [k,v] of Object.entries(p)){let target=o;const parts=k.split(".");for(const key of parts.slice(0,-1))target=target[key]??={};target[parts.at(-1)]=structuredClone(v);}};
 function doc(type,d){const obj={...structuredClone(d),id:String(++id),documentName:type};obj.uuid=type+"."+obj.id;
  obj.getFlag=(ns,k)=>obj.flags?.[ns]?.[k];
  obj.update=async p=>{if(failPromote&&obj.getFlag(ID,"encounterId")?.includes("-staging-")&&Object.values(p).includes(failPromote))throw Error("promotion failure");patch(obj,p);};
  obj.setFlag=async(ns,k,v)=>patch(obj,{["flags."+ns+"."+k]:v});
  obj.delete=async()=>{docs.delete(obj.uuid);if(type==="Folder")folders.splice(folders.indexOf(obj),1);};
  obj.toObject=()=>structuredClone(Object.fromEntries(Object.entries(obj).filter(([_,v])=>typeof v!=="function"&&!["pages","results"].includes(_))));
  obj.pages=(obj.pages??[]).map(p=>embedded(p));obj.results=(obj.results??[]).map(p=>embedded(p));
  obj.createEmbeddedDocuments=async(_type,rows)=>{const added=rows.map(embedded);obj.pages.push(...added);return added;};
  obj.deleteEmbeddedDocuments=async(_type,ids)=>{obj.pages=obj.pages.filter(p=>!ids.includes(p.id));};
  if(type==="Folder")folders.push(obj);else docs.set(obj.uuid,obj);return obj;
 }
 function embedded(d){const p={...structuredClone(d),id:String(++id)};p.update=async v=>patch(p,v);return p;}
 globalThis.Folder={create:async d=>doc("Folder",d)};
 globalThis.CONFIG=Object.fromEntries(groups.map(k=>[docType(k),{documentClass:{create:async d=>{if(fail===docType(k))throw Error("injected creation failure");return doc(docType(k),d);}}}]));
 globalThis.game={user:{isGM:true},users:{get:()=>null},folders,collections:{get:type=>[...docs.values()].filter(d=>d.documentName===type)},get items(){return this.collections.get("Item");},packs:[],system:{documentTypes:{Actor:["character","monster","npc"],Item:["ability","trait","mysticalPower","ritual","boon","burden","weapon","armor","equipment","artifact","gear","item","treasure"]}}};
 globalThis.fromUuid=async uuid=>docs.get(uuid);
 globalThis.fetch=async()=>({ok:true,json:async()=>({entries:[]})});
 return {docs,folders,doc,history};
}
function installed(d,w){
 const old=structuredClone(d);
 for(const k of groups)for(const x of old[k]??[]){const a=w.doc(docType(k),{...x.data,name:x.name,flags:{[ID]:{encounterId:old.id,documentId:x.id}},ownership:{default:0}});x.uuid=a.uuid;}
 for(const j of old.journals??[]){const doc=w.docs.get(j.uuid);doc.pages=journalPages(old);doc.pages[0].text.content+="<p>Campaign notes</p>";}
 return {definitions:{[old.id]:old},runs:{past:{status:"Completed",encounterId:old.id,definition:structuredClone(old)}}};
}
const bells="ee-009-the-bells-without-tongues.json",before=()=>read(new URL(bells,base)),after=()=>read(new URL("fixtures/collection-v2-bells.json",import.meta.url));
const opts=(revision,extra={})=>({revision,fingerprint:"2.0.0:"+revision,upload:async()=>{},...extra});
test("archive and replace 2.0.0 Bells: changed phases, actor, journal, table, previous UUIDs and GM notes retained",async()=>{
 const w=world(),s=installed(before(),w),old=s.definitions[before().id],d=after(),original=[...w.docs.values()];
 const next=await installPackageRevision(s,d,opts("test"));
 assert.equal(next.version,d.version);assert.equal(next.phases.length,d.phases.length);
 assert.equal(Object.keys(s.importArchives).length,1);
 for(const doc of original){assert.equal(w.docs.get(doc.uuid),doc);assert.match(doc.getFlag(ID,"encounterId"),/-archive-test$/);}
 for(const k of groups)for(const x of next[k]){assert.ok(w.docs.has(x.uuid));assert.equal(w.docs.get(x.uuid).getFlag(ID,"encounterId"),d.id);}
 assert.match(w.docs.get(old.journals[0].uuid).pages[0].text.content,/Campaign notes/);
 assert.equal(s.runs.past.definition.journals[0].uuid,old.journals[0].uuid);
 assert.deepEqual(w.docs.get(next.journals[0].uuid).pages.map(p=>p.name),journalPages(next).map(p=>p.name));
 assert.ok(packageAlreadyCurrent(s,d,"2.0.0:test"));
});
test("active/suspended skipped before any upload; failed staging/promotion and state write rollback preserve originals",async()=>{
 for(const status of ["Active","Suspended"]){const w=world(),s=installed(before(),w),d=after();s.runs.run={encounterId:d.id,status};await assert.rejects(installPackageRevision(s,d,opts("blocked",{upload:async()=>assert.fail("uploaded")})),/Active or suspended/);}
 for(const failure of [{fail:"RollTable"},{failPromote:after().id},{}]){
  const w=world(failure),s=installed(before(),w),d=after(),ids=[...w.docs.keys()],original=structuredClone(s);let rollback;
  const attempt=installPackageRevision(s,d,opts("fail",{registerRollback:fn=>rollback=fn}));
  if(Object.keys(failure).length){await assert.rejects(attempt,/failure/);assert.deepEqual(s,original);}else{await attempt;await rollback();}
  assert.deepEqual([...w.docs.keys()],ids);for(const doc of w.docs.values())assert.equal(doc.getFlag(ID,"encounterId"),d.id);
  assert.equal(w.folders.filter(f=>f.getFlag(ID,"encounterId")).length,0);
 }
});
test("all 43 edition-2 packages install and replace structurally using the same revision path",{skip:!process.env.EC_COLLECTION_V2_DIR},async()=>{
 for(const name of fs.readdirSync(new URL(".",base)).filter(n=>n.endsWith(".json"))){
  const d=read(path.join(process.env.EC_COLLECTION_V2_DIR,name)),w=world(),s=installed(read(new URL(name,base)),w);
  const out=await installPackageRevision(s,d,opts("full"));
  assert.equal(out.version,d.version,name);for(const k of groups)for(const x of out[k]??[])assert.equal(w.docs.get(x.uuid)?.getFlag(ID,"encounterId"),d.id,name);
 }
});
