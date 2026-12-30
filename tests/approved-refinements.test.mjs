import test from 'node:test';
import assert from 'node:assert/strict';
import {claimName,claimHTML,receiptValue} from '../scripts/recovery.mjs';
import {equalCurrency,remainderOf,validateCurrencyPlan} from '../scripts/party-currency.mjs';
import {DISCLOSURES} from '../scripts/identity-model.mjs';
test('claim identity follows disclosure, rejects private leakage, and receipt grammar is compact',()=>{
 const q={status:'pending'},r={name:'Weathered Decorative Object',privateFind:true,shared:true,identity:{publicItem:{name:'Weathered Decorative Object'},trueItem:{name:'Minor Hymnal to Prios'}},disclosed:[]};
 assert.equal(claimName(r,q),r.name);r.disclosed=[...DISCLOSURES];assert.equal(claimName(r,q),'Minor Hymnal to Prios');r.shared=false;assert.equal(claimName(r,q),'Item');
 assert.equal(receiptValue('181 each',1),'181 Thaler');assert.equal(receiptValue('181 each',2),'181 Thaler each');assert.doesNotMatch(claimHTML('Item','PC',1,'approved'),/Actions|data-claim-controls/);
});
test('equal splits preserve integer remainders and custom percentages require 100',()=>{
 const make=(n,total)=>({mode:'award',totals:{Thaler:total,Shilling:0,Orteg:0},rows:Array.from({length:n},(_,i)=>({uuid:'Actor.'+i,selected:true,amounts:{Thaler:0,Shilling:0,Orteg:0}}))});
 let p=equalCurrency(make(10,9));assert.equal(remainderOf(p).Thaler,9);p=equalCurrency(make(9,10));assert.equal(remainderOf(p).Thaler,1);p.rows[0].amounts.Thaler++;assert.equal(remainderOf(p).Thaler,0);validateCurrencyPlan(p,{});
 p=equalCurrency(make(1,20));assert.equal(p.rows[0].percent,100);assert.equal(p.rows[0].amounts.Thaler,20);p.percentMode=true;p.rows[0].percent=99;assert.throws(()=>validateCurrencyPlan(p,{}),/100%/);
});
import fs from 'node:fs';
import {defaults,resetConsole,statusIndex} from '../scripts/engine.mjs';
import {legacyBaselineMatches} from '../scripts/content-updates.mjs';
test('reset preserves content/settings/party, linked clock and makes all encounters available',()=>{
 const s=defaults();s.definitions.a={id:'a'};s.active='run';s.runs.run={encounterId:'a',status:'Active'};s.resolvedStatus.a='Completed';s.context={day:8,party:['pc'],autoExclusions:['Test']};s.preferences.integration=true;
 resetConsole(s,true);assert.deepEqual(s.context,{day:8,party:['pc'],autoExclusions:['Test']});assert.equal(s.active,null);assert.equal(statusIndex(s).a,'Available');assert.equal(s.preferences.integration,true);
 resetConsole(s,false);assert.equal(s.context.day,1);assert.equal(s.definitions.a.id,'a');
});
test('verified sample fingerprints ignore runtime UUID and refuse substantive GM edits',()=>{
 const known=JSON.parse(fs.readFileSync(new URL('../encounters/sample-content-signatures.json',import.meta.url)));
 const d=JSON.parse(fs.readFileSync(new URL('../encounters/bridge.json',import.meta.url)));
 assert.ok(legacyBaselineMatches(d,known));d.actors[0].uuid='Actor.Test';assert.ok(legacyBaselineMatches(d,known));d.title+=' GM edit';assert.equal(legacyBaselineMatches(d,known),false);
});
