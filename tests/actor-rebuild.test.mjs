import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {planActorRebuild,applyActorRebuild} from '../scripts/actor-rebuild.mjs';
const patches=JSON.parse(fs.readFileSync(new URL('../encounters/actor-rebuild-v1.json',import.meta.url)));
const id=Object.keys(patches)[0],patch=patches[id];
function state(){
 const d={id,title:'Encounter',actors:patch.actors.map(r=>structuredClone(r.before)),phases:patch.phases.map(p=>({id:p.id,guidance:p.before})),background:patch.background[0],scaling:patch.scaling[0],journals:[]};
 return {definitions:{[id]:d},runs:{}};
}
test('only unchanged inactive definitions are eligible and build updates their data',async()=>{
 const s=state();const p=await planActorRebuild(s,{[id]:patch});
 assert.equal(p.plans.length,1);const r=await applyActorRebuild(p);assert.equal(r.updated,1);assert.equal(r.failed.length,0);
 assert.deepEqual(s.definitions[id].actors[0].abilities,patch.actors[0].after.abilities);
 assert.equal(s.definitions[id].scaling,patch.scaling[1]);
 assert.equal((await planActorRebuild(s,{[id]:patch})).plans.length,0);
});
test('skip live, suspended, and customized definitions before document writes',async()=>{
 for(const status of ['Active','Suspended']){
  const s=state();s.runs.run={encounterId:id,status};const p=await planActorRebuild(s,{[id]:patch});assert.equal(p.plans.length,0);assert.equal(p.skipped.length,1);
 }
 const s=state();s.definitions[id].actors[0].data.system.bio.tactics='GM edited';
 const p=await planActorRebuild(s,{[id]:patch});assert.equal(p.plans.length,0);assert.equal(p.skipped.length,1);
});
