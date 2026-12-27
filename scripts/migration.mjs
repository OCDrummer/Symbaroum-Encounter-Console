import {ID,clone} from "./engine.mjs";
import {journalPages,importDocs} from "./content.mjs";
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const actionCodes={Active:"A",Movement:"M","Full Turn":"T",Free:"F",Passive:"P",Reaction:"R",Special:"S",Manual:"A",None:"-"};
export function normalizeActionData(d){
 for(const a of d.actors||[])for(const it of a.data?.items||[])for(const level of ["novice","adept","master"]){const l=it.system?.[level];if(l?.isActive&&actionCodes[l.action])l.action=actionCodes[l.action];}
 return d;
}
// Only mutate definitions and native documents recognized as unchanged publisher-owned content.
export async function migrateDefinition(d,patch){
 let changed=0, conflicts=0;
 const previous=clone(d);
 for(const a of d.actors||[]){
 const doc=a.uuid&&await fromUuid(a.uuid);
 for(const it of a.data?.items||[])for(const level of ["novice","adept","master"]){
 const l=it.system?.[level],next=l?.isActive&&(l.action==="-"||l.action==="None"?({Charge:"A","Rootbound Regeneration":"P","Corrupting Presence":"S","Infectious Claws":"P"}[it.name]||actionCodes[l.action]):actionCodes[l.action]);if(!next)continue;
 const native=doc?.getFlag(ID,"encounterId")===d.id&&doc.items?.find(x=>x.name===it.name&&x.type===it.type);
 if(native){const cur=native.system?.[level];if(cur?.isActive&&(cur.action===l.action||cur.action===""||cur.action==="-"||cur.action==="none")&&cur.description===l.description)await native.update({["system."+level+".action"]:next});}
 l.action=next;changed++;
 }
 }
 if(!patch||d.version!==patch.from)return {changed,conflicts};
 for(const r of patch.items){
 const x=d.items?.find(i=>i.id===r.old.id);if(!x)continue;
 const oldSys=r.old.data.system,newSys=r.next.data.system, doc=x.uuid&&await fromUuid(x.uuid);
 if(!eq(x.data?.system,oldSys)||x.name!==r.old.name){conflicts++;continue;}
 if(doc){
 if(doc.getFlag(ID,"encounterId")!==d.id||doc.name!==r.old.name||doc.system?.description!==oldSys.description){conflicts++;continue;}
 const update={name:r.next.name,"system.description":newSys.description};
 if(doc.type==="artifact"){for(const [i,power] of Object.entries(newSys.power||{}))update["system.power"+(+i+1)]=power;}
 else {update["system.isArtifact"]=!!newSys.isArtifact;update["system.power"]=newSys.power||{};}
 await doc.update(update);
 }
 const img=x.image,dataImg=x.data.img,uuid=x.uuid;
 Object.assign(x,clone(r.next));x.image=img;x.data.img=dataImg;if(uuid)x.uuid=uuid;
 changed++;
 }
 if(!conflicts)for(const q of patch.phases){const p=d.phases.find(x=>x.id===q.id);if(p?.guidance===q.old)p.guidance=q.next;}
 if(!conflicts&&eq(d.resolutions,patch.oldResolutions))d.resolutions=clone(patch.nextResolutions);
 if(!conflicts&&patch.tables?.length){const added=patch.tables.filter(t=>!d.tables.some(x=>x.id===t.id));if(added.length){d.tables.push(...clone(added));await importDocs(d);changed+=added.length;}}
 if(!conflicts)d.version=patch.to;
 // Refresh only journal pages still exactly matching the former generated text.
 for(const j of d.journals||[]){if(!j.generated||!j.uuid)continue;const doc=await fromUuid(j.uuid);if(doc?.getFlag(ID,"encounterId")!==d.id)continue;const before=journalPages(previous),after=journalPages(d);for(const page of doc.pages||[]){const old=before.find(p=>p.name===page.name),next=after.find(p=>p.name===page.name);if(old&&next&&page.text?.content===old.text.content&&next.text.content!==old.text.content)await page.update({"text.content":next.text.content});}}
 return {changed,conflicts};
}
