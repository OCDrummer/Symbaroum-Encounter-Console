import {ID,clone,isResolved,removeResolvedRun} from "./engine.mjs";

const flag="encounterHistoryArchive",recordFlag="encounterHistoryRun";
const privateDoc=(doc,users)=>!Object.entries(doc.ownership||{}).some(([k,v])=>v>0&&(k==="default"||!users.get(k)?.isGM));
const checkPrivate=(doc,users)=>{if(!privateDoc(doc,users))throw Error("History archive permissions must be GM-only.");};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const summary=r=>'<h2>'+esc(r.definition.title)+'</h2><p>'+esc(r.status)+' · Expedition Day '+esc(r.context.day)+' · '+esc(r.days)+' elapsed days</p><p>Outcome: '+esc(r.outcome)+'</p><p>GM Notes: '+esc(r.notes)+'</p><h3>Activity Log</h3>'+(r.log??[]).map((x,i)=>'<p>'+(r.logMeta?.[i]?esc("Day "+r.logMeta[i].day+" · "+new Date(r.logMeta[i].at).toLocaleString()+" — "):"")+esc(x)+'</p>').join("");

export function archiveStore({journals,users,createJournal}){
 const all=()=>Array.from(journals).filter(j=>j.getFlag(ID,flag)===true);
 function pages(){
  const found=new Map();
  for(const j of all()){checkPrivate(j,users);for(const p of Array.from(j.pages)){checkPrivate(p,users);const r=p.getFlag(ID,recordFlag);if(isResolved(r)){if(found.has(r.id))throw Error("Duplicate archived run: "+r.id);found.set(r.id,{page:p,run:r});}}}
  return found;
 }
 async function put(run){
  if(!isResolved(run))throw Error("Only resolved encounters can be archived.");
  let existing=pages().get(run.id),page=existing?.page;
  const data={name:run.definition.title+" — "+run.status+" — Day "+run.context.day,type:"text",text:{format:1,content:summary(run)},ownership:{default:0},flags:{[ID]:{[recordFlag]:clone(run)}}};
  if(page){if(JSON.stringify(existing.run)!==JSON.stringify(run))await page.update(data);}
  else {
   let journal=all().at(-1);
   // Bound archive journal size; each page is an independently searchable full snapshot.
   if(!journal||Array.from(journal.pages).length>=50)journal=await createJournal({name:"Encounter History Archive "+(all().length+1),ownership:{default:0},flags:{[ID]:{[flag]:true}}});
   checkPrivate(journal,users);
   [page]=await journal.createEmbeddedDocuments("JournalEntryPage",[data]);
  }
  checkPrivate(page,users);
  if(JSON.stringify(page.getFlag(ID,recordFlag))!==JSON.stringify(run))throw Error("Archive verification failed; original history retained.");
 }
 return {
  list:()=>Array.from(pages().values(),x=>x.run),
  async archive(s,ids){
   for(const id of ids)if(!isResolved(s.runs[id])||s.active===id)throw Error("Active or suspended encounters cannot be archived.");
   // Write and verify every snapshot before removing anything from the state.
   for(const id of ids)await put(s.runs[id]);
   for(const id of ids)removeResolvedRun(s,id);
  },
  async deleteArchived(s,ids){
   const found=pages();
   for(const id of ids)if(s.runs[id]||!found.has(id))throw Error("Archive record unavailable or still in current history.");
   for(const id of ids)await found.get(id).page.delete();
  },
  assertNoPending(ids){const found=pages();if(ids.some(id=>found.has(id)))throw Error("A verified archive copy already exists. Archive the record first, then delete it from the archive if desired.");}
 };
}
export const visibleArchive=(s,records)=>records.filter(r=>!s.runs[r.id]);
export const matchHistory=(r,query)=>!query||[r.definition.title,r.status,r.outcome,r.notes,...(r.log||[])].join(" ").toLowerCase().includes(query.trim().toLowerCase());
