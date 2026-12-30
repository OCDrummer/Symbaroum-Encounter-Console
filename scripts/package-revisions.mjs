// Transactional revision installation. Existing documents remain intact, including
// their UUIDs, ownership, embedded Items and notes. Only importer ownership flags
// and folder labels change after every new document has been created and linked.
import {ID,clone} from "./engine.mjs";
import {groups,docType,importDocs,remapDocuments} from "./content.mjs";
import {definitionSignature,liveEncounter} from "./content-updates.mjs";
import {applyOverwrite} from "./overwrite-content.mjs";
const all=c=>Array.from(c?.contents??c??[]);
const owned=(scope)=>groups.flatMap(k=>all(game.collections.get(docType(k))).filter(d=>d.getFlag(ID,"encounterId")===scope));
const folders=scope=>all(game.folders).filter(f=>f.getFlag(ID,"encounterId")===scope);
const flag="flags."+ID+".encounterId";
export function packageAlreadyCurrent(s,d,fingerprint){
 const old=s.definitions[d.id];if(!old)return false;
 // Same exact portable package, or same canonical content when no package
 // fingerprint was recorded on older releases. Do not erase later GM edits.
 return !!fingerprint&&s.importFingerprints?.[d.id]===fingerprint ||
  (!s.importFingerprints?.[d.id]&&definitionSignature(old)===definitionSignature(d));
}
export async function installPackageRevision(s,incoming,{revision,fingerprint,upload,archivePrevious=true,registerRollback=()=>{},registerCommit=null}){
 const next=clone(incoming),old=s.definitions[next.id],id=next.id;
 if(!/^[A-Za-z0-9_-]+$/.test(revision))throw Error("Invalid revision identifier");
 if(liveEncounter(s,id))throw Error("Active or suspended encounter");
 const scope=id+"-staging-"+revision,archive=id+"-archive-"+revision;
 if(owned(scope).length||folders(scope).length||owned(archive).length||folders(archive).length)throw Error("Revision identifier already exists");
 const source=clone(next),previous=old?owned(id):[],previousFolders=old?folders(id):[];
 const created=[],createdAux=[],stagedFolders=[],undo=[];let rolledBack=false;
 const rollback=async()=>{
  if(rolledBack)return;rolledBack=true;const errors=[];
  for(const revert of undo.reverse())try{await revert();}catch(e){errors.push(e.message);}
  // Delete only documents created during this operation, not prior revisions.
  for(const doc of [...created,...createdAux].reverse())try{await doc.delete();}catch(e){errors.push(e.message);}
  for(const folder of stagedFolders.reverse())try{await folder.delete({deleteContents:false,deleteSubfolders:false});}catch(e){errors.push(e.message);}
  if(errors.length)throw Error("Rollback incomplete: "+errors.join("; "));
 };
 registerRollback(rollback);
 try{
  await upload(next);
  for(const k of groups)for(const x of next[k]??[]){delete x.uuid;delete x.sourceUuid;}
  for(const k of groups)for(const x of source[k]??[])if(x.sourceUuid)x.uuid=x.sourceUuid;
  await importDocs(next,{fresh:true,scope,stagedFolders,createdDocs:created,createdAux});
  await remapDocuments(next,source,scope);
  // An encounter must never be replaced while it is being run.
  if(liveEncounter(s,id))throw Error("Active or suspended encounter");
  if(old&&!archivePrevious){
   if(!registerCommit)throw Error("Overwrite requires state commit lifecycle");
   await applyOverwrite({s,old,next,scope,revision,previous,previousFolders,created,stagedFolders,undo,afterCommit:registerCommit});
  }else{
  for(const doc of previous){undo.push(()=>doc.update({[flag]:id}));await doc.update({[flag]:archive});}
  for(const f of previousFolders){const name=f.name;undo.push(()=>f.update({[flag]:id,name}));await f.update({[flag]:archive,name:name+" — Archived "+String(old.version??"revision")+" ("+revision+")"});}
  for(const doc of created){undo.push(()=>doc.update({[flag]:scope}));await doc.update({[flag]:id});}
  for(const f of stagedFolders){const name=f.name;undo.push(()=>f.update({[flag]:scope,name}));await f.update({[flag]:id,name:next.title});}
  // Preserve the previous definition, including links to external documents,
  // without exposing it as another eligible encounter in the Library.
  if(old)(s.importArchives??={})[archive]={definition:clone(old),archivedAt:new Date().toISOString(),replacementVersion:next.version};
  }
  s.definitions[id]=next;(s.contentSignatures??={})[id]=definitionSignature(next);
  if(fingerprint)(s.importFingerprints??={})[id]=fingerprint;
  return next;
 }catch(e){try{await rollback();}catch(r){throw Error(e.message+" — "+r.message);}throw Error(e.message+" — prior revision preserved");}
}
