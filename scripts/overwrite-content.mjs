// Destructive overwrite is an explicit GM choice. Stage complete documents,
// then update positively owned compatible documents in place. Preserve world
// and matched embedded UUIDs, player-owned/external sheets and run snapshots.
import {ID,clone} from "./engine.mjs";
import {groups,docType,journalPages,remapDocuments} from "./content.mjs";
import {readJournalContext} from "./journal-format.mjs";
const all=c=>Array.from(c?.contents??c??[]);
const flag=(d,k)=>d.getFlag?.(ID,k)??d.flags?.[ID]?.[k];
const fkey="flags."+ID+".";
const obj=d=>clone(d.toObject?.()??Object.fromEntries(Object.entries(d).filter(([,v])=>typeof v!=="function")));
const parent=d=>d.folder?.id??d.folder??null;
const isPrivate=d=>!Object.entries(d.ownership??{}).some(([u,v])=>v>0&&(u==="default"||!game.users.get(u)?.isGM));
const emb={Actor:{field:"items",type:"Item"},JournalEntry:{field:"pages",type:"JournalEntryPage"},RollTable:{field:"results",type:"TableResult"}};
const topKeys={Actor:["name","img","system"],Item:["name","img","system"],JournalEntry:["name"],RollTable:["name","img","description","formula","replacement","displayRoll"],Scene:["name","img","background","width","height","grid","padding","initial","tokenVision","fog"]};
function replaceLinks(v,pairs){if(typeof v==="string"){for(const [a,b] of pairs)v=v.split(a).join(b);return v;}if(Array.isArray(v))return v.map(x=>replaceLinks(x,pairs));if(v&&typeof v==="object")return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,replaceLinks(x,pairs)]));return v;}
function embeddedKey(type,x,i,old,d){
 if(type==="JournalEntryPage"){
  const key=flag(x,"guidePage");if(key)return key;
  if(x.name==="Encounter Overview")return "overview";if(x.name==="Outcomes and Rewards")return "outcomes";
  const match=d?.phases?.find((p,n)=>x.name===(n+1)+". "+p.name);return match?"phase:"+match.id:"custom:"+x.name;
 }
 if(type==="Item")return (flag(x,"code")?"code:"+flag(x,"code"):"name:"+x.type+":"+x.name.replace(/\s*\(EC\)$/i,"").toLowerCase());
 return "row:"+i;
}
function strip(data){const o=clone(data);for(const k of ["_id","id","uuid","documentName","folder","sort","_stats","pack","ownership"])delete o[k];return o;}
async function syncEmbedded(doc,type,field,wanted,previousDef,nextDef,undo,makePairs){
 const previous=all(doc[field]),used=new Set(),updates=[],adds=[];
 for(let i=0;i<wanted.length;i++){
  const w=wanted[i],key=embeddedKey(type,w,i,false,nextDef);
  const match=previous.find((p,j)=>!used.has(p.id)&&embeddedKey(type,p,j,true,previousDef)===key&&(!p.type||p.type===w.type))??(type==="Item"?previous.find(p=>!used.has(p.id)&&p.type===w.type&&p.name===w.name):null);
  const data=strip(w);if(w.sort!=null)data.sort=w.sort;
  if(match){used.add(match.id);updates.push({match,data});if(w._id&&makePairs)makePairs.push([w._id,match.id]);}
  else adds.push(data);
 }
 // Restore the exact embedded IDs/content on failure, including custom
 // embedded items or pages that the GM chose to overwrite.
 const snapshots=previous.map(p=>({...obj(p),_id:p.id}));
 undo.push(async()=>{
  const now=all(doc[field]),byId=new Map(now.map(p=>[p.id,p]));const oldIds=new Set(snapshots.map(p=>p._id));
  const unwanted=now.filter(p=>!oldIds.has(p.id)).map(p=>p.id);if(unwanted.length)await doc.deleteEmbeddedDocuments(type,unwanted);
  for(const snap of snapshots){const p=byId.get(snap._id);if(p)await p.update({...strip(snap),...(snap.sort!=null?{sort:snap.sort}:{})},{diff:false,recursive:false});else await doc.createEmbeddedDocuments(type,[snap],{keepId:true,keepEmbeddedIds:true});}
 });
 for(const {match,data} of updates)await match.update(data,{diff:false,recursive:false});
 if(adds.length)await doc.createEmbeddedDocuments(type,adds);
 const remove=previous.filter(p=>!used.has(p.id)).map(p=>p.id);if(remove.length)await doc.deleteEmbeddedDocuments(type,remove);
}
export async function applyOverwrite({s,old,next,scope,revision,previous,previousFolders,created,stagedFolders,undo,afterCommit}){
 const id=next.id,pairs=[],matches=[],retired=[],stageDef=clone(next);
 for(const k of groups)for(const x of next[k]??[]){
  const staged=created.find(p=>p.uuid===x.uuid);const compatible=previous.filter(p=>p.documentName===docType(k)&&flag(p,"documentId")===x.id&&p.type===staged?.type&&isPrivate(p));
  // Prefer exact installed link. A duplicated legacy flag is not a safe target.
  const p=compatible.find(p=>p.uuid===(old[k]??[]).find(y=>y.id===x.id)?.uuid)??(compatible.length===1?compatible[0]:null);
  if(staged&&p){pairs.push([staged.uuid,p.uuid]);matches.push({k,x,staged,p});x.uuid=p.uuid;}
 }
 // Every linked source is identified before changing any existing world doc.
 for(const {k,x,staged,p} of matches.filter(w=>w.k!=="journals")){
  const source=replaceLinks(obj(staged),pairs),original=obj(p),keys=topKeys[p.documentName]??[];
  const patch={},prior={};
  for(const key of keys)if(source[key]!==undefined){patch[key]=source[key];prior[key]=original[key]??null;}
  // Preserve existing ownership, folder, other module flags and token settings.
  // A source's EC identity metadata must follow the incoming reward, not the
  // old template; only the EC namespace is replaced.
  if(k==="actors"&&patch.system){
   const hp=original.system?.health,ns=patch.system.health;
   if(hp&&ns){if(hp.toughness&&ns.toughness&&hp.toughness.value!==hp.toughness.max)ns.toughness.value=Math.min(ns.toughness.max??hp.toughness.value,hp.toughness.value);
    if(hp.corruption&&ns.corruption)for(const k of ["temporary","permanent"])if(hp.corruption[k]!=null)ns.corruption[k]=hp.corruption[k];}
   if(source.prototypeToken?.texture?.src&&original.prototypeToken?.texture?.src){patch.prototypeToken={...original.prototypeToken,texture:{...original.prototypeToken.texture,src:source.prototypeToken.texture.src}};prior.prototypeToken=original.prototypeToken;}
  }
  const nextFlags={...(source.flags?.[ID]??{}),encounterId:id,documentId:x.id};
  patch.flags={...(original.flags??{}),[ID]:nextFlags};prior.flags=original.flags??{};
  undo.push(()=>p.update(prior,{diff:false,recursive:false}));
  await p.update(patch,{diff:false,recursive:false});
  if(emb[p.documentName]){
   const {field,type}=emb[p.documentName],wanted=all(staged[field]).map(q=>replaceLinks(obj(q),pairs));await syncEmbedded(p,type,field,wanted,old,next,undo);
  }
 }
 // Newly introduced documents remain staged until the matching data and
 // references have been applied. They take the current encounter folder.
 const reused=new Set(matches.map(w=>w.staged.uuid));
 for(const doc of created.filter(p=>!reused.has(p.uuid))){
  const folder=previousFolders.find(f=>f.type===doc.documentName);
  const prior={[fkey+"encounterId"]:scope,folder:parent(doc)};
  undo.push(()=>doc.update(prior));await doc.update({[fkey+"encounterId"]:id,...(folder?{folder:folder.id}:{})});
 }
 // Rebuild native links against final actor/item/roll table UUIDs, including
 // page ordering and per-actor embedded item links.
 const context=await readJournalContext(next);
 for(const x of next.journals??[]){
  const found=matches.find(w=>w.k==="journals"&&w.x.id===x.id),doc=found?.p??created.find(p=>p.uuid===x.uuid);
  if(!doc)continue;
  if(found){const prior={name:doc.name};undo.push(()=>doc.update(prior));await doc.update({name:x.name});}
  const desired=x.generated&&!x.data?journalPages(next,context):all(found?.staged?.pages??doc.pages).map(p=>replaceLinks(obj(p),pairs));
  await syncEmbedded(doc,"JournalEntryPage","pages",desired,old,next,undo);
 }
 // Remap source references on newly introduced documents (including tables).
 await remapDocuments(next,stageDef,id);
 const retained=new Set(matches.map(w=>w.p.uuid));
 for(const doc of previous.filter(p=>!retained.has(p.uuid))){
  const oldScope=flag(doc,"encounterId"),patch={[fkey+"encounterId"]:id+"-retired-"+revision,[fkey+"retiredFrom"]:id};
  undo.push(()=>doc.update({[fkey+"encounterId"]:oldScope,[fkey+"retiredFrom"]:null}));await doc.update(patch);retired.push(doc);
 }
 // Promote only stage folders that actually contain NEW documents. Remove
 // emptied staging duplicates after state commit; no permanent revision copy.
 for(const f of stagedFolders){const current=previousFolders.find(q=>q.type===f.type);
  if(!current){const name=f.name;undo.push(()=>f.update({[fkey+"encounterId"]:scope,name}));await f.update({[fkey+"encounterId"]:id,name:next.title});}
 }
 // Obsolete documents with campaign references are never silently deleted.
 // A clean world has none; where references exist retain only those individual
 // documents, not copies of the whole adventure. Cleanup is post-commit so a
 // rejected state write can roll back without re-creating a deleted UUID.
 const cleanup=async()=>{
  const errors=[];
  for(const {staged} of matches)try{await staged.delete();}catch(e){errors.push(staged.name+": "+e.message);}
  for(const f of stagedFolders.filter(f=>previousFolders.some(q=>q.type===f.type)))try{if(!groups.some(k=>all(game.collections.get(docType(k))).some(p=>parent(p)===f.id)))await f.delete({deleteContents:false,deleteSubfolders:false});}catch(e){errors.push(f.name+": "+e.message);}
  // Scan state/history, native documents and token actor ids before retiring a
  // source. Exclude its own document and already replaced current definition.
  for(const doc of retired){
   const others=[s.runs,s.importArchives,Object.fromEntries(Object.entries(s.definitions).filter(([k])=>k!==id)),...["actors","items","journal","tables","scenes","messages","macros"].flatMap(k=>all(game[k]).filter(q=>q.uuid!==doc.uuid).map(q=>{try{return obj(q);}catch{return null;}}))];
   const saved=JSON.stringify(others);
   if(!isPrivate(doc)||saved.includes(doc.uuid)||saved.includes('"'+doc.id+'"'))continue;
   try{await doc.delete();}catch(e){errors.push(doc.name+": "+e.message);}
  }
  if(errors.length)throw Error("Import saved; cleanup needs review: "+errors.join("; "));
 };
 afterCommit(cleanup);
 return {retired:retired.length};
}
