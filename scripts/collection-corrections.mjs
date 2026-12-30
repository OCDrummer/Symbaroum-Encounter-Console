// Narrow, source-specific edition-2 errata. Do not replace arbitrary GM
// authored prose, swap native rule copies or change live actor health.
import {ID,clone} from "./engine.mjs";
import {definitionSignature,liveEncounter} from "./content-updates.mjs";
const target="ee-009-the-bells-without-tongues";
const stale="Sixth Sense is not magical sight and is only used with compatible gear; do not use it to diagnose the lock.";
const corrected="His practiced navigation is narrative expertise, not magical sight.";
const replace=s=>typeof s==="string"?s.replaceAll(stale,corrected):s;
const exactGear={
 "Wool Robes":"Warm unarmored clothing; protects Ulmo from cold, not weapon damage.",
 "Airflow Thread":"Light thread held at each vent to compare currents. The middle current is weakest, the left intermediate, the right strongest.",
 "Clay Bell":"Small ordinary teaching bell; demonstrates that pitch is irrelevant to the ancient pressure mechanism."
};
export function correctCollectionDefinition(d){
 if(d.id===target&&d.version==="2.0.0"){
  const a=d.actors?.find(x=>x.id==="featured"&&x.name==="Ulmo");
  if(a){
   a.text=replace(a.text);
   for(const k of ["background","personalGoal","tactics"])if(a.data?.system?.bio?.[k])a.data.system.bio[k]=replace(a.data.system.bio[k]);
   for(const i of a.data?.items??[]){
    const desc=i.system?.description;if(typeof desc!=="string")continue;
    i.system.description=replace(desc);
    if(exactGear[i.name]&&desc.startsWith(i.name+". Ulmo is 67,"))i.system.description=exactGear[i.name];
   }
  }
 }
 // The leaf is explicitly a clue: remove the contradictory sale price,
 // without changing the zero-price field or its story function.
 if(d.id==="ee-002-stillroot"&&d.version==="2.0.0"){
  const i=d.items?.find(x=>x.name==="An Unfallen Leaf");
  if(i?.data?.system?.description==="Curiosity, no mechanical effect, 2 thaler.<p>No sale value; encounter clue.</p>")i.data.system.description="Curiosity and encounter clue; no mechanical effect or sale value.";
 }
 return d;
}
export async function applyInstalledErrata(s,d){
 if(liveEncounter(s,d.id)||d.version!=="2.0.0")return d;
 const before=clone(d),next=correctCollectionDefinition(clone(d));if(JSON.stringify(next)===JSON.stringify(before))return before;
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const undo=[];
 try{
 for(const a of next.actors??[]){
  const b=before.actors?.find(x=>x.id===a.id),doc=a.uuid&&await fromUuid(a.uuid);
  if(!b||!doc||doc.getFlag?.(ID,"encounterId")!==d.id||doc.getFlag?.(ID,"documentId")!==a.id)continue;
  for(const k of ["background","personalGoal","tactics"]){const old=b.data?.system?.bio?.[k],value=a.data?.system?.bio?.[k];if(old!==value&&doc.system?.bio?.[k]===old){undo.push(()=>doc.update({["system.bio."+k]:old}));await doc.update({["system.bio."+k]:value});}}
  for(const i of a.data?.items??[]){const old=b.data.items.find(x=>x.name===i.name&&x.type===i.type),live=Array.from(doc.items??[]).find(x=>x.name===i.name&&x.type===i.type);if(old&&live&&old.system?.description!==i.system?.description&&live.system?.description===old.system.description){undo.push(()=>live.update({"system.description":old.system.description}));await live.update({"system.description":i.system.description});}}
 }
 for(const i of next.items??[]){const b=before.items?.find(x=>x.id===i.id),doc=i.uuid&&await fromUuid(i.uuid);if(b&&doc?.getFlag?.(ID,"encounterId")===d.id&&doc.getFlag?.(ID,"documentId")===i.id&&b.data?.system?.description!==i.data?.system?.description&&doc.system?.description===b.data.system.description){undo.push(()=>doc.update({"system.description":b.data.system.description}));await doc.update({"system.description":i.data.system.description});}}
 s.definitions[d.id]=next;if(s.contentSignatures?.[d.id]===definitionSignature(before))s.contentSignatures[d.id]=definitionSignature(next);
 return before;
 }catch(e){for(const revert of undo.reverse())try{await revert();}catch{}throw e;}
}
