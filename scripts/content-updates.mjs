// Conservative review of package revisions. Existing world-document IDs are retained.
// Never rewrite live encounter snapshots, custom linked documents or unverified edits.
import {ID,clone} from "./engine.mjs";
import {groups,docType,importDocs,journalPages,legacyJournalPages,linkedText,esc} from "./content.mjs";
import {resolveActorItems,matchesAbility} from "./ability-items.mjs";
import {variableTemplate} from "./value-rolls.mjs";
import {readJournalContext} from "./journal-format.mjs";
import {managedHtmlEqual,patchGeneratedParagraphs} from "./managed-html.mjs";
const list=c=>Array.from(c?.contents??c??[]);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const rules=new Set(["ability","trait","mysticalPower","ritual","boon","burden"]);
const get=(d,k)=>d?.getFlag?.(ID,k);
const subset=(a,b)=>b&&typeof b==="object"&&!Array.isArray(b)?Object.entries(b).every(([k,v])=>subset(a?.[k],v)):eq(a,b);
const code=i=>i.flags?.[ID]?.code??get(i,"code");
const docData=d=>d.toObject?.()??d;
const itemMatch=(a,b)=>a.name===b.name&&a.type===b.type&&(!code(b)||code(a)===code(b));
export function liveEncounter(s,id){return Object.values(s.runs??{}).some(r=>r.encounterId===id&&["Active","Suspended"].includes(r.status));}
export function incomingCopy(d,id){const copy=clone(d),old=copy.code;copy.id=id;copy.title+=" (Copy)";copy.provenance="GM Created";copy.modifiedFrom=d.id;const next=id.toUpperCase();const fix=o=>{if(!o||typeof o!=="object")return;for(const [k,v] of Object.entries(o)){if(k==="code"&&typeof v==="string"&&old&&v.startsWith(old))o[k]=next+v.slice(old.length);else fix(v);}};fix(copy);for(const k of groups)for(const x of copy[k]??[])delete x.uuid;return copy;}
const assetPattern=/(?:worlds\/[^/]+\/encounter-console\/[^/]+\/(?:update-[^/]+\/)?|modules\/symbaroum-encounter-console\/assets\/|assets\/)([^/\s"'<>]+)/g;
const stable=o=>JSON.stringify(o,(k,v)=>k==="uuid"||k==="sourceUuid"?undefined:typeof v==="string"?v.replace(assetPattern,"asset:$1"):v);
export function preserveInstalledAssets(old,next){
 const paths=new Map();const collect=o=>{if(typeof o==="string"){for(const m of o.matchAll(assetPattern))paths.set(m[1],m[0]);}else if(o&&typeof o==="object")Object.values(o).forEach(collect);};collect(old);
 const missing=new Set();const walk=o=>{if(Array.isArray(o))return o.map(walk);if(o&&typeof o==="object")return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,walk(v)]));if(typeof o==="string")return o.replace(assetPattern,(full,name)=>{if(paths.has(name))return paths.get(name);missing.add(name);return full;});return o;};
 return {definition:walk(next),missing:[...missing]};
}
export const definitionSignature=d=>{const text=stable(d);let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);return (h>>>0).toString(16)+":"+text.length;};
export function packageMode(value){return ["ask","overwrite","revision","replace","skip","copy"].includes(value)?value:"ask";}
function diffFields(old,next,keys){return keys.filter(k=>!eq(old?.[k],next?.[k]));}
function itemFieldMatches(key,actual,expected){
 if(key==="cost")return String(actual??"")===String(expected??"");
 if(key==="description")return managedHtmlEqual(actual,expected);
 return subset(actual,expected);
}
export async function planPackageUpdate(s,incoming,{allowLegacy=false}={}){
 const old=s.definitions[incoming.id],conflicts=[],work=[];let next=clone(incoming);
 if(!old)return {next,old,work,conflicts};
 const assets=preserveInstalledAssets(old,next);next=assets.definition;if(assets.missing.length)conflicts.push("New artwork requires individual review: "+assets.missing.join(", "));
 if(liveEncounter(s,old.id))return {old,next,work,conflicts:["Active or suspended encounter"]};
 const saved=s.contentSignatures?.[old.id];
 if(saved&&saved!==definitionSignature(old))conflicts.push("Encounter definition has GM edits");
 if(!saved&&!allowLegacy)conflicts.push("Legacy encounter definition has no recorded import baseline; review individually");
 for(const k of groups){
  const map=new Map((next[k]??[]).map(x=>[x.id,x]));
  for(const x of old[k]??[]){
   const y=map.get(x.id);
   if(!y){conflicts.push(k+": removed document "+x.name+" needs manual review");continue;}
   if(x.uuid)y.uuid=x.uuid;
   if(x.name!==y.name||x.data?.name!==y.data?.name||x.data?.img!==y.data?.img)conflicts.push(x.name+": name or artwork changed; needs review");
   const doc=x.uuid?await fromUuid(x.uuid):null;
   if(!doc){continue;}
   if(doc.documentName!==docType(k)||get(doc,"encounterId")!==old.id||get(doc,"documentId")!==x.id){conflicts.push(x.name+": external or unrecognized document");continue;}
   if(k==="actors"){
    if(x.data?.type!==y.data?.type||doc.type!==y.data?.type){conflicts.push(x.name+": actor type changed");continue;}
    // Health, live corruption, equipment state, token configuration and ownership are never replaced.
    const before=x.data?.system?.bio??{},after=y.data?.system?.bio??{};
    const bioKeys=diffFields(before,after,Object.keys(after));
    if(bioKeys.some(p=>!eq(doc.system?.bio?.[p],before[p])))conflicts.push(x.name+": biography customized");
    const oldItems=(x.data?.items??[]).filter(i=>rules.has(i.type)),newItems=(y.data?.items??[]).filter(i=>rules.has(i.type));
    const removed=oldItems.filter(i=>!newItems.some(j=>eq(i,j))),added=newItems.filter(i=>!oldItems.some(j=>eq(i,j)));
    const remove=[],actions=[],preserve=new Set();
    for(const i of removed){
     const replacement=added.find(j=>itemMatch(j,i));const target=list(doc.items).find(j=>itemMatch(j,i));
     const native=list(doc.items).find(j=>matchesAbility(j,i,ID));
     // Preserve native compendium/world copies. Only modify a managed fallback
     // in place when its sole rule change is a tier action metadata correction.
     const stripAction=obj=>{const t=clone(obj);for(const l of ["novice","adept","master"])if(t.system?.[l])delete t.system[l].action;return t;};
     if(replacement&&eq(stripAction(i),stripAction(replacement))){
      if(native){preserve.add(replacement);continue;}
      if(target&&subset(docData(target).system,i.system)){
       const before={},after={};for(const l of ["novice","adept","master"])if(i.system?.[l]?.action!==replacement.system?.[l]?.action){before["system."+l+".action"]=i.system[l].action;after["system."+l+".action"]=replacement.system[l].action;}
       actions.push({doc:target,before,after});preserve.add(replacement);continue;
      }
     }
     if(!target||!subset(docData(target).system,i.system)){conflicts.push(x.name+": "+i.name+" changed, missing or replaced");continue;}remove.push(target);
    }
    const oldGear=(x.data?.items??[]).filter(i=>!rules.has(i.type)),newGear=(y.data?.items??[]).filter(i=>!rules.has(i.type));
    const gearUpdates=[];
    for(const i of oldGear){
     if(newGear.some(j=>itemMatch(j,i)&&eq(i.system,j.system)))continue;
     // The 1.4.0 collection's exact Drimak mining-pick correction is a
     // known managed gear revision. Preserve state, other fields and UUID.
     const j=newGear.find(g=>itemMatch(g,i)),targets=list(doc.items).filter(g=>itemMatch(g,i));
     if(old.id==="ee-006-the-rail-that-groans"&&x.name==="Drimak"&&i.name==="Mining Pick"&&j?.system?.reference==="heavy"&&i.system?.baseDamage==="1d8"&&j.system?.baseDamage==="1d10"&&targets.length===1){
      const target=targets[0],live=docData(target).system??{},keys=diffFields(i.system,j.system,Object.keys(j.system));
      const pending=keys.filter(key=>!itemFieldMatches(key,live[key],j.system[key]));
      if(keys.every(key=>["baseDamage","reference","description"].includes(key))&&pending.every(key=>itemFieldMatches(key,live[key],i.system[key])||(key==="reference"&&!String(live[key]??"").trim()&&String(i.system.reference??"").startsWith("Original Homebrew")))){
       if(pending.length)gearUpdates.push({doc:target,before:Object.fromEntries(pending.map(key=>["system."+key,live[key]])),after:Object.fromEntries(pending.map(key=>["system."+key,j.system[key]]))});continue;
      }
     }
     if(j&&targets.length===1){
      const target=targets[0],live=docData(target).system??{},keys=diffFields(i.system,j.system,Object.keys(j.system??{}));
      const pending=keys.filter(key=>!itemFieldMatches(key,live[key],j.system[key]));
      if(keys.every(key=>!["number","state","quantity","equipped"].includes(key))&&pending.every(key=>itemFieldMatches(key,live[key],i.system[key]))){
       if(pending.length)gearUpdates.push({doc:target,before:Object.fromEntries(pending.map(key=>["system."+key,live[key]])),after:Object.fromEntries(pending.map(key=>["system."+key,j.system[key]]))});continue;
      }
     }
     conflicts.push(x.name+": existing gear revision requires review");
    }
    const additions=newGear.filter(i=>!oldGear.some(j=>itemMatch(j,i))&&!list(doc.items).some(j=>j.name===i.name&&j.type===i.type));
    const retained=list(doc.items).filter(i=>!remove.includes(i));
    const actualAdded=added.filter(i=>!preserve.has(i));
    if(actualAdded.some(i=>retained.some(j=>j.name===i.name&&j.type===i.type)))conflicts.push(x.name+": replacement ability already present");
    const otherSystem=o=>Object.fromEntries(Object.entries(o??{}).filter(([k])=>!["bio","attributes"].includes(k)));
    if(!eq(otherSystem(x.data?.system),otherSystem(y.data?.system)))conflicts.push(x.name+": other base statistics changed; needs review");
    const attrs=diffFields(x.data?.system?.attributes,y.data?.system?.attributes,Object.keys(y.data?.system?.attributes??{}));
    if(attrs.length)conflicts.push(x.name+": base attributes changed; needs actor review");
    if(bioKeys.length||remove.length||actualAdded.length||additions.length||actions.length||gearUpdates.length)work.push({k,doc,before,after,bioKeys,remove,added:actualAdded,additions,actions,gearUpdates});
   }else if(k==="items"){
    if(doc.type!==y.data?.type){if(!eq(x.data,y.data))conflicts.push(x.name+": item type changed");continue;}
    const before=variableTemplate(clone(x.data?.system??{})),after=variableTemplate(clone(y.data?.system??{}));
    const live=docData(doc).system??{};
    const keys=diffFields(before,after,Object.keys(after));
    // Startup/repair may already have applied the exact incoming appraisal;
    // native systems also materialize a missing Cost as the empty string.
    const pending=keys.filter(p=>!itemFieldMatches(p,live[p],after[p]));
    const custom=pending.filter(p=>!itemFieldMatches(p,live[p],before[p]));
    if(custom.length)conflicts.push(x.name+": item fields customized ("+custom.join(", ")+")");
    if(pending.length)work.push({k,doc,before,after,keys:pending});
   }else if(k==="tables"){
    if(["description","rollWhen","frequency"].some(k=>x[k]!==y[k]))conflicts.push(x.name+": table context changed; needs review");
    if(!eq(x.entries,y.entries)){
     const rows=list(doc.results);
     if(rows.length!==x.entries.length||rows.some((r,i)=>r.name!==x.entries[i]||r.range?.[0]!==i+1||r.range?.[1]!==i+1))conflicts.push(x.name+": table modified");
     else if(x.entries.length!==y.entries.length)conflicts.push(x.name+": result count changed; needs review");
     else work.push({k,doc,x,y,rows});
    }
   }else if(k==="journals"){
    if(x.generated&&y.generated)work.push({k,doc,generated:true});
    else if(!eq(x.data,y.data)||x.text!==y.text)conflicts.push(x.name+": custom journal revision requires review");
   }else if(!eq(x.data,y.data))conflicts.push(x.name+": scene revision requires review");
  }
 }
 // Generated pages: preserve exact installed HTML for undo. Accept known
 // before/after content or narrowly patch unchanged generated paragraphs,
 // preserving surrounding GM notes and older layout. Never replace edits to
 // the paragraph being revised or silently accept missing/ambiguous pages.
 for(const w of work.filter(w=>w.generated)){
  const pages=list(w.doc.pages),modern=pages.some(p=>get(p,"guideLayout")===3||p.flags?.[ID]?.guideLayout===3);const render=modern?journalPages:legacyJournalPages;const ctx=modern?await readJournalContext(old):{};const before=render(old,ctx),after=render(next,ctx),changes=[];
  for(const b of before){
   const a=after.find(p=>p.name===b.name);
   if(!a||eq(b.text.content,a.text.content))continue;
   const matches=pages.filter(p=>p.name===b.name);
   if(matches.length!==1){conflicts.push(w.doc.name+": "+b.name+" missing or ambiguous");continue;}
   const page=matches[0],actual=page.text?.content;
   if(managedHtmlEqual(actual,a.text.content))continue;
   // Prefer surgical paragraph updates even for clean pages: no incidental
   // formatting rewrite. Fall back to whole-page only for a verified clean baseline.
   const baseline=get(page,"guideBaseline")??page.flags?.[ID]?.guideBaseline??b.text.content;
   if(modern&&typeof actual==="string"&&actual.startsWith(baseline)){changes.push({page,b:a.text.content+actual.slice(baseline.length),old:actual,baseline:a.text.content});continue;}
   const patched=patchGeneratedParagraphs(actual,b.text.content,a.text.content);
   if(patched!==null){if(patched!==actual)changes.push({page,b:patched,old:actual});continue;}
   if(managedHtmlEqual(actual,b.text.content))changes.push({page,b:a.text.content,old:actual});
   else conflicts.push(w.doc.name+": "+page.name+" was edited in updated content");
  }
  if(before.length!==after.length||before.some(p=>!after.some(q=>q.name===p.name)))conflicts.push(w.doc.name+": phase structure changed");
  w.changes=changes;
 }
 return {old,next,work,conflicts};
}
export async function applyPackageUpdate(s,plan){
 if(plan.conflicts.length)throw Error(plan.conflicts.join("; "));
 if(liveEncounter(s,plan.next.id))throw Error("Encounter became active or suspended.");
 const {next,work}=plan,undo=[];let created=[];
 try{
  for(const w of work){
   if(w.k==="actors"){
    const bio=Object.fromEntries(w.bioKeys.map(k=>["system.bio."+k,w.before[k]])),patch=Object.fromEntries(w.bioKeys.map(k=>["system.bio."+k,w.after[k]]));
    const originals=w.remove.map(docData),added=[];
    undo.push(async()=>{const live=list(w.doc.items),restore=originals.filter(i=>!live.some(j=>j.id===i._id));if(restore.length)await w.doc.createEmbeddedDocuments("Item",restore,{keepId:true});if(added.length)await w.doc.deleteEmbeddedDocuments("Item",added.map(i=>i.id));if(Object.keys(bio).length)await w.doc.update(bio);});
    for(const a of [...(w.actions??[]),...(w.gearUpdates??[])]){undo.push(()=>a.doc.update(a.before));await a.doc.update(a.after);}
    if(w.added.length||w.additions.length)added.push(...await w.doc.createEmbeddedDocuments("Item",[...await resolveActorItems(w.added,ID),...w.additions]));
    if(Object.keys(patch).length)await w.doc.update(patch);
    if(w.remove.length)await w.doc.deleteEmbeddedDocuments("Item",w.remove.map(i=>i.id));
   }else if(w.k==="items"){
    const before=Object.fromEntries(w.keys.map(k=>["system."+k,docData(w.doc).system[k]]));
    undo.push(()=>w.doc.update(before));await w.doc.update(Object.fromEntries(w.keys.map(k=>["system."+k,w.after[k]])));
   }else if(w.k==="tables"){
    for(let i=0;i<w.rows.length;i++){const row=w.rows[i];if(w.x.entries[i]===w.y.entries[i])continue;const previous={name:row.name,description:row.description};undo.push(()=>row.update(previous));await row.update({name:w.y.entries[i],description:linkedText(next,w.y.entries[i])});}
   }else if(w.generated){for(const c of w.changes){if(c.page.text?.content!==c.old)throw Error(c.page.name+": changed during update");undo.push(()=>c.page.update({"text.content":c.old}));await c.page.update({"text.content":c.b,...(c.baseline?{["flags."+ID+".guideBaseline"]:c.baseline}:{})});}}
  }
  created=await importDocs(next,{repair:true});
  s.definitions[next.id]=next;(s.contentSignatures??={})[next.id]=definitionSignature(next);
 }catch(e){
  const failed=[];for(const doc of created.reverse())try{await doc.delete();}catch(ex){failed.push(ex.message);}
  for(const revert of undo.reverse())try{await revert();}catch(ex){failed.push(ex.message);}
  throw Error(e.message+(failed.length?" — rollback incomplete: "+failed.join("; "):" — changes reverted"));
 }
 return next;
}
export const conflictsHTML=rows=>rows.map(s=>"<div>"+esc(s)+"</div>").join("");

// Counts first: successful packages do not monopolize the GM chat pane.
export function importSummaryHTML(results,total){
 const statuses=["Imported","Updated","Skipped","Conflict","Failed"],count=t=>results.filter(x=>x.status===t).length;
 const line=(label,n)=>'<div style="display:flex;justify-content:space-between;gap:10px"><span>'+esc(label)+'</span><b>'+n+'</b></div>';
 const group=t=>{const rows=results.filter(x=>x.status===t);return rows.length?'<details data-sym-card="Import Summary — '+esc(t)+'" data-sym-section="Roll details" style="margin-top:3px"><summary style="cursor:pointer;font-weight:bold">'+esc(t)+' ('+rows.length+')</summary>'+rows.map(x=>'<div style="padding:3px 0;border-top:1px solid #8884"><strong>'+esc(x.name)+'</strong>'+(x.reason?'<div>'+esc(x.reason)+'</div>':'')+'</div>').join("")+'</details>':"";};
 return '<h3 style="margin:0 0 5px">Import Summary</h3>'+line("Packages Selected",total)+statuses.map(t=>line(t,count(t))).join("")+line("Unprocessed",total-results.length)+statuses.map(group).join("");
}

// Canonical sample fingerprint ignores only runtime document UUIDs, property order
// and module/world asset locations; actual narrative and mechanical edits remain protected.
export function sampleSignature(d){
 const sort=o=>Array.isArray(o)?o.map(sort):o&&typeof o==="object"?Object.fromEntries(Object.keys(o).sort().map(k=>[k,sort(o[k])])):o;
 return definitionSignature(sort(d));
}
export const legacyBaselineMatches=(d,known)=>!!d&&(known[d.id]??[]).includes(sampleSignature(d));
