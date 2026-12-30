import {ID} from "./engine.mjs";
import {journalPages,legacyJournalPages} from "./content.mjs";
import {readJournalContext} from "./journal-format.mjs";
import {managedHtmlEqual} from "./managed-html.mjs";
import {liveEncounter} from "./content-updates.mjs";
const list=c=>Array.from(c?.contents??c??[]);
const flag=(d,k)=>d.getFlag?.(ID,k)??d.flags?.[ID]?.[k];
const pflags="flags."+ID+".";
function suffix(actual,baseline){
 if(managedHtmlEqual(actual,baseline))return "";
 if(typeof actual!=="string"||typeof baseline!=="string")return null;
 if(actual.startsWith(baseline))return actual.slice(baseline.length);
 // Native editors normalize whitespace and HTML serialization. Match the
 // entire old sequence of top-level nodes, never only the visible text.
 if(typeof DOMParser!=="undefined")try{
  const parse=s=>[...new DOMParser().parseFromString(s,"text/html").body.childNodes].filter(n=>n.nodeType!==3||n.textContent.trim()).map(n=>n.outerHTML??n.textContent);
  const a=parse(actual),b=parse(baseline);
  if(a.length>=b.length&&b.every((x,i)=>managedHtmlEqual(a[i],x)))return a.slice(b.length).join("");
 }catch{}
 return null;
}
export function refreshPagePlan(actual,formerly,desired){
 const content=actual.text?.content??"",saved=flag(actual,"guideBaseline");
 if(managedHtmlEqual(content,desired.text.content))return {content,edited:false};
 for(const baseline of [saved,formerly?.text?.content,desired.text.content].filter(Boolean)){
  const extra=suffix(content,baseline);if(extra!==null)return {content:desired.text.content+extra,edited:false};
 }
 return {content,edited:true};
}
export async function refreshEncounterJournals(s,d,{previous=d}={}){
 if(liveEncounter(s,d.id))return {status:"Skipped",name:d.title,reason:"Active or suspended"};
 let updated=0,retained=0,found=0;
 const desired=journalPages(d,await readJournalContext(d,{ensureLinks:true})),legacy=legacyJournalPages(previous);
 for(const x of d.journals??[]){
  if(!x.generated)continue;
  const doc=x.uuid&&await fromUuid(x.uuid);
  if(!doc||flag(doc,"encounterId")!==d.id||flag(doc,"documentId")!==x.id)continue;
  // These pages include true item identities and hidden story facts.
  if(Object.entries(doc.ownership??{}).some(([u,v])=>v>0&&(u==="default"||!game.users.get(u)?.isGM)))throw Error("GM-only journal required: "+x.name);
  found++;
  const pages=list(doc.pages),used=new Set(),undo=[];
  try{
   for(const want of desired){
    const candidates=pages.filter(p=>flag(p,"guidePage")===flag(want,"guidePage")||p.name===want.name);
    if(candidates.length>1){retained++;continue;}
    const old=candidates[0];
    if(!old){const made=await doc.createEmbeddedDocuments("JournalEntryPage",[{...want,flags:{[ID]:{...want.flags[ID],guideBaseline:want.text.content}}}]);undo.push(()=>doc.deleteEmbeddedDocuments("JournalEntryPage",made.map(p=>p.id)));updated++;continue;}
    used.add(old.id);const prev=legacy.find(p=>p.name===old.name),review=refreshPagePlan(old,prev,want);
    const before={name:old.name,sort:old.sort,"text.content":old.text?.content,[pflags+"guidePage"]:flag(old,"guidePage")??null,[pflags+"guideLayout"]:flag(old,"guideLayout")??null,[pflags+"guideBaseline"]:flag(old,"guideBaseline")??null};
    const patch={sort:want.sort,[pflags+"guidePage"]:flag(want,"guidePage")};
    if(!review.edited){Object.assign(patch,{name:want.name,"text.content":review.content,[pflags+"guideLayout"]:3,[pflags+"guideBaseline"]:want.text.content});}
    else retained++;
    if(Object.keys(patch).some(k=>patch[k]!==before[k])){undo.push(()=>old.update(before));await old.update(patch);updated++;}
   }
   // Leave GM-created and obsolete pages intact; place them after the
   // generated sequence rather than deleting notes or breaking page links.
   let n=desired.length+1;
   for(const old of pages.filter(p=>!used.has(p.id)&&!desired.some(q=>q.name===p.name)).sort((a,b)=>(a.sort??0)-(b.sort??0))){const sort=n++*100000;if(old.sort!==sort){const prior=old.sort;undo.push(()=>old.update({sort:prior}));await old.update({sort});updated++;}}
  }catch(e){for(const revert of undo.reverse())try{await revert();}catch(r){console.error("Guide rollback",r);}throw e;}
 }
 return {status:found?(updated?"Updated":"Skipped"):"Skipped",name:d.title,reason:found?(retained?retained+" edited or ambiguous page(s) kept; ":"")+(updated?updated+" page(s) refreshed or sorted":"Already current"):"No managed generated journal"};
}
