import test from 'node:test';
import assert from 'node:assert/strict';
import {validateCurrencyPlan,splitCurrency} from '../scripts/party-currency.mjs';
import {supportedSoundEvents} from '../scripts/sound-events.mjs';
import {reconcileCurrencyEntries} from '../scripts/currency.mjs';
const money=(n=0)=>({Thaler:n,Shilling:0,Orteg:0});
test('integer equal splits retain remainder',()=>{assert.equal(splitCurrency(11,3),3);assert.equal(splitCurrency(3.5,2),0);assert.equal(splitCurrency(11,0),0);});
test('award plans allow an unallocated remainder, reject overallocation, fractions and unselected allocations',()=>{
 const p={mode:'award',totals:money(11),rows:[{uuid:'a',name:'A',selected:true,amounts:money(3)}]};
 assert.equal(validateCurrencyPlan(p,{}),p);
 for(const [amount,selected] of [[12,true],[1.5,true],[3,false]])assert.throws(()=>validateCurrencyPlan({...p,rows:[{...p.rows[0],selected,amounts:money(amount)}]},{}));
});
test('removal plans cannot overdraw or leave an unallocated remainder',()=>{
 const p={mode:'remove',totals:money(3),rows:[{uuid:'a',name:'A',selected:true,amounts:money(3)}]};
 assert.equal(validateCurrencyPlan(p,{a:money(4)}),p);
 assert.throws(()=>validateCurrencyPlan(p,{a:money(2)}),/Insufficient/);
 assert.throws(()=>validateCurrencyPlan({...p,totals:money(4)},{a:money(4)}),/full removal/);
});
test('duplicate currency merge deletion retry preserves balance and receipts',async()=>{
 const ID='symbaroum-adventure-console';const a={id:'a',system:{number:7},flags:{},getFlag(_,k){return this.flags[k]},async update(p){this.system.number=p['system.number'];this.flags.currencyReceipts=p['flags.'+ID+'.currencyReceipts'];this.flags.currencyMerged=p['flags.'+ID+'.currencyMerged'];}};
 const b={id:'b',system:{number:5},getFlag(_,k){return k==='currencyReceipts'?{tx:5}:undefined;}};
 const actor={async deleteEmbeddedDocuments(){throw Error('offline');}};
 await assert.rejects(reconcileCurrencyEntries(actor,[a,b]),/offline/);assert.equal(a.system.number,12);
 actor.deleteEmbeddedDocuments=async()=>{};await reconcileCurrencyEntries(actor,[a,b]);assert.equal(a.system.number,12);assert.equal(a.flags.currencyReceipts.tx,5);
});
test('sound settings show only supported events',()=>{
 const ac=supportedSoundEvents('symbaroum-adventure-console'),ec=supportedSoundEvents('symbaroum-encounter-console');
 assert.ok(ac.includes('deathFatal'));assert.ok(!ec.includes('deathFatal'));assert.ok(ec.includes('encounterCompleted'));assert.ok(!ac.includes('encounterCompleted'));assert.ok(ec.includes('itemReceived')&&ac.includes('itemReceived'));
});
import {definitionSignature,planPackageUpdate,preserveInstalledAssets,packageMode,incomingCopy} from '../scripts/content-updates.mjs';
const base=()=>({id:'test',code:'TEST',title:'Old',version:'1',image:'worlds/myworld/encounter-console/test/a.webp',actors:[],items:[],journals:[],tables:[],scenes:[]});
test('duplicate defaults and independent copy',()=>{
 assert.equal(packageMode('invalid'),'ask');assert.equal(packageMode('overwrite'),'overwrite');
 const d=base();d.actors=[{id:'actor',code:'TEST-ACTOR',uuid:'Actor.1'}];const c=incomingCopy(d,'custom-test');assert.equal(c.actors[0].uuid,undefined);assert.equal(c.actors[0].code,'CUSTOM-TEST-ACTOR');assert.equal(d.actors[0].uuid,'Actor.1');
});
test('asset paths remain stable between original pack and installed copy',()=>{
 const old=base(),next={...base(),image:'assets/a.webp'};
 assert.equal(definitionSignature(old),definitionSignature(next));assert.equal(preserveInstalledAssets(old,next).definition.image,old.image);
 assert.deepEqual(preserveInstalledAssets(old,{...next,image:'assets/new.webp'}).missing,['new.webp']);
});
test('overwrite never changes active or customized definitions and rejects unverified legacy',async()=>{
 const old=base(),incoming={...old,version:'2'};let s={definitions:{test:old},runs:{a:{encounterId:'test',status:'Active'}},contentSignatures:{test:definitionSignature(old)}};
 assert.ok((await planPackageUpdate(s,incoming)).conflicts.some(x=>x.includes('Active')));
 s.runs={};assert.equal((await planPackageUpdate(s,incoming)).conflicts.length,0);
 old.title='GM edit';assert.ok((await planPackageUpdate(s,incoming)).conflicts.some(x=>x.includes('GM edits')));
 s.contentSignatures={};assert.ok((await planPackageUpdate(s,incoming)).conflicts.some(x=>x.includes('Legacy')));
});
