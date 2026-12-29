// Explicit GM review only. Preserve UUIDs, health, combat, ownership and manual edits.
import {resolveActorItems} from './ability-items.mjs';
import {journalPages,esc} from './content.mjs';
const ID='symbaroum-encounter-console';
const types=new Set(['ability','trait','mysticalPower','ritual','boon','burden']);
const array=x=>Array.from(x?.contents??x??[]);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const items=a=>a.data?.items??[];
const abilities=a=>items(a).filter(i=>types.has(i.type));
const identity=(x,y)=>x.name===y.name&&x.type===y.type;
const code=x=>x.getFlag?.(ID,'code')??x.flags?.[ID]?.code;
const systemMatch=(x,y)=>x.system?.description===y.system?.description&&x.system?.reference===y.system?.reference&&['novice','adept','master'].every(k=>!!x.system?.[k]?.isActive===!!y.system?.[k]?.isActive);
const liveRun=(s,id)=>Object.values(s.runs??{}).some(r=>r.encounterId===id&&['Active','Suspended'].includes(r.status));
export async function planActorRebuild(s,metadata){
 const plans=[],skipped=[];
 for(const [id,patch] of Object.entries(metadata)){
  const d=s.definitions[id];if(!d)continue;
  if(liveRun(s,id)){skipped.push(d.title+' — active or suspended run');continue;}
  // Skip partial changes / customized definitions as a whole to keep actor and GM guidance consistent.
  const list=[];let conflict='';
  for(const row of patch.actors){
   const a=d.actors.find(x=>x.id===row.id);
   if(!a){conflict='actor missing';break;}
   if(!equal(a.abilities,row.before.abilities)||!equal(a.data?.system?.bio,row.before.data.system.bio)){conflict=a.name+' — definition changed';break;}
   const actor=a.uuid?await fromUuid(a.uuid):null;
   if(actor&&actor.getFlag(ID,'encounterId')!==d.id){conflict=a.name+' — linked external actor';break;}
   const removals=[];
   if(actor){
    const live=array(actor.items);
    for(const old of abilities(row.before)){
     const match=live.find(i=>identity(i,old)&&code(i)===code(old));
     if(!match||!systemMatch(match,old)){conflict=a.name+' — '+old.name+' changed or replaced';break;}
     removals.push(match);
    }
    // Do not override user-made biographies; native schema defaults can be ignored.
    if(Object.entries(row.before.data.system.bio).some(([k,v])=>actor.system?.bio?.[k]!==v)){conflict=a.name+' — actor biography changed';}
    if(conflict)break;
   }
   list.push({a,actor,removals,row});
  }
  if(!conflict&&patch.phases.some(p=>d.phases.find(x=>x.id===p.id)?.guidance!==p.before))conflict='phase guidance changed';
  if(!conflict&&(d.background!==patch.background[0]||(d.scaling??'')!==patch.scaling[0]))conflict='background or scaling changed';
  if(conflict){skipped.push(d.title+' — '+conflict);continue;}
  plans.push({d,patch,list});
 }
 return {plans,skipped};
}
export async function applyActorRebuild(plan){
 const results={updated:0,failed:[]};
 for(const {d,patch,list} of plan.plans){
  const before=structuredClone(d),undo=[];
  try{
   for(const {a,actor,row,removals} of list){
    const next=structuredClone(row.after);
    if(actor){
     const live=array(actor.items);
     const retained=live.filter(i=>!removals.includes(i));
     const addition=(await resolveActorItems(abilities(next),ID)).filter(i=>!retained.some(j=>identity(j,i)||(j.type===i.type&&j.system?.reference&&j.system.reference===i.system?.reference)));
     const gear=items(next).filter(i=>!types.has(i.type)&&!live.some(x=>identity(x,i)));
     // Don't recreate ordinary gear removed by the GM; add only newly introduced gear.
     const trulyNew=gear.filter(i=>!items(row.before).some(x=>identity(x,i)));
     // Snapshot edits in this encounter so a failed document write can be reverted.
     const bio=Object.fromEntries(Object.keys(next.data.system.bio).map(k=>['system.bio.'+k,actor.system?.bio?.[k]??'']));
     const originals=removals.map(i=>i.toObject());
     let added=[];
     undo.push(async()=>{
      const current=array(actor.items);
      const restore=originals.filter(i=>!current.some(j=>j.id===i._id));
      if(restore.length)await actor.createEmbeddedDocuments('Item',restore,{keepId:true,renderSheet:false});
      await actor.update(bio);
      const ids=added.filter(i=>array(actor.items).some(j=>j.id===i.id)).map(i=>i.id);
      if(ids.length)await actor.deleteEmbeddedDocuments('Item',ids);
     });
     if(addition.length||trulyNew.length)added=await actor.createEmbeddedDocuments('Item',[...addition,...trulyNew],{renderSheet:false});
     await actor.update(Object.fromEntries(Object.entries(next.data.system.bio).map(([k,v])=>['system.bio.'+k,v])));
     if(removals.length)await actor.deleteEmbeddedDocuments('Item',removals.map(i=>i.id));
    }
    // Retain imported artwork paths and UUIDs; don't change live actor stats.
    for(const k of ['abilities','description','text'])a[k]=next[k];
    a.data.system.bio=next.data.system.bio;
    a.data.items=next.data.items.map(i=>({...i,img:i.img?.startsWith('assets/')?a.image:i.img}));
   }
   d.background=patch.background[1];d.scaling=patch.scaling[1];
   for(const p of patch.phases)d.phases.find(x=>x.id===p.id).guidance=p.after;
   for(const j of d.journals??[]){
    if(!j.generated||!j.uuid)continue;
    const journal=await fromUuid(j.uuid);
    if(!journal||journal.getFlag(ID,'encounterId')!==d.id)continue;
    const oldPages=journalPages(before),newPages=journalPages(d);
    for(const page of journal.pages??[]){
     const old=oldPages.find(p=>p.name===page.name),next=newPages.find(p=>p.name===page.name);
     if(old&&next&&page.text?.content===old.text.content&&next.text.content!==old.text.content){undo.push(()=>page.update({'text.content':old.text.content}));await page.update({'text.content':next.text.content});}
    }
   }
   results.updated++;
  }catch(e){
   const errors=[];for(const revert of undo.reverse())try{await revert();}catch(ex){errors.push(ex.message);}
   Object.assign(d,before);
   results.failed.push(d.title+' — '+e.message+(errors.length?' — rollback incomplete; restore backup or inspect documents: '+errors.join('; '):' — changes reverted'));
  }
 }
 return results;
}
export const rebuildPreview=plan=>'<p>'+plan.plans.length+' encounters eligible for actor and journal rebuild. '+plan.skipped.length+' will be left unchanged.</p><ul>'+plan.plans.map(p=>'<li>'+esc(p.d.title)+' — '+p.list.length+' actors</li>').join('')+'</ul>'+(plan.skipped.length?'<h4>Needs manual review</h4><ul>'+plan.skipped.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+'<p>Only unmodified managed actors and generated journal pages will be changed. Existing Actor IDs, health, ownership, removed gear, and active/suspended runs are retained. Back up the world first.</p>';
