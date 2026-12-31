import test from "node:test";
import assert from "node:assert/strict";
import {AC,EC,COOLDOWN,scopedRows,dayPolicy,pendingRows,registerPendingProvider,pendingHTML,reminderState,privateJournal,guardDay} from "../scripts/pending-actions.mjs";
const gm={id:"GM",isGM:true,active:true},player={id:"P",isGM:false,active:true};
let linked=false,stamp={};globalThis.game={user:gm,users:new Map([[gm.id,gm],[player.id,player]]),modules:new Map([[AC,{active:true}],[EC,{active:true,api:{integrationStatus:()=>linked?"Integrated":"Standalone"}}]]),settings:{get:()=>stamp},world:{id:"test"}};
game.users.contents=[gm,player];
const a={id:"A",source:AC,wait:"gm",category:"Item Claims",label:"Brackish — Claim Silver Brooch",actions:{approve(){},deny(){}}};
const e={id:"E",source:EC,wait:"gm",category:"Encounter Events",label:"Party — Air Supply Running Low",actions:{review(){}}};
const p={id:"P",source:AC,wait:"player",blocking:true,category:"Death Tests",label:"Idogai — Death Test",users:["P"],actions:{roll(){},cancel(){}},remind(){}};
test("shared projection deduplicates exact IDs, preserves distinct sources and standalone isolation",()=>{
 assert.deepEqual(scopedRows([a,e,a],AC).map(x=>x.id),["A"]);
 assert.equal(scopedRows([a,e,a],AC,true).length,2);
 registerPendingProvider("test",()=>[a,e,a,p]);linked=false;assert.equal(pendingRows(AC).length,2);assert.equal(pendingRows(EC).length,1);
 linked=true;assert.equal(pendingRows(EC).length,3);assert.equal(pendingRows(AC).length,3);
 game.user=player;assert.deepEqual(pendingRows(AC),[]);game.user=gm;
});
test("compact nested groups and tooltips; zero rows show no empty groups; escaping",()=>{
 const html=pendingHTML(AC,[a,e,p],{root:true,gm:true,player:false});
 assert.match(html,/3 Pending/);assert.match(html,/Awaiting GM/);assert.match(html,/Awaiting Players/);assert.match(html,/Approve Item Claim/);assert.match(html,/Remind Player/);assert.match(html,/ac-help/);
 assert.match(pendingHTML(EC,[],{}),/0 Pending/);assert.doesNotMatch(pendingHTML(EC,[],{}),/Awaiting GM/);assert.match(pendingHTML(EC,[{...e,label:"<script>"}],{}),/&lt;script&gt;/);
});
test("only blocking actions stop day; own manual completion can be exempted",async()=>{
 assert.deepEqual(dayPolicy([a,p]).blocking,[p]);assert.deepEqual(dayPolicy([a,p],["P"]).other,[a]);
 let prompts=0;globalThis.foundry={applications:{api:{DialogV2:{wait:async c=>{prompts++;assert.equal(c.buttons.length,1);return false;}}}}};
 assert.equal(await guardDay(AC),false);assert.equal(prompts,1);
});
test("reminder cooldown per record, offline and shared private records",()=>{
 stamp={P:1000};assert.equal(reminderState(p,1000+COOLDOWN-1).reason,"Reminder Recently Sent");assert.equal(reminderState(p,1000+COOLDOWN).disabled,false);
 player.active=false;assert.equal(reminderState(p,1000+COOLDOWN).reason,"Player Offline");player.active=true;stamp={};
 assert.equal(privateJournal({ownership:{default:0,GM:3}}),true);assert.equal(privateJournal({ownership:{default:2}}),false);
});
import {newRun,fire,resolveEventReview} from "../scripts/engine.mjs";
test("narrative trigger pending once, automatic action not queued, suspend protected, resolve/dismiss never repeat effects",()=>{
 const d={id:"e",phases:[{id:"p",name:"Phase"}],events:[{id:"a",title:"Narrative",trigger:{kind:"manual"}},{id:"b",title:"Automated",trigger:{kind:"manual"},actions:[{kind:"counter",id:"c",delta:1}]}],counters:[{id:"c",initial:0,min:0,max:3}]};
 const r=newRun(d,{},"R");fire(r,"a",true);fire(r,"b",true);assert.equal(r.eventReview.a.status,"Pending");assert.equal(r.eventReview.b,undefined);assert.equal(r.counters.c,1);r.status="Suspended";assert.throws(()=>resolveEventReview(r,"a","Resolved"));r.status="Active";resolveEventReview(r,"a","Dismissed");assert.equal(r.eventReview.a.status,"Dismissed");assert.equal(fire(r,"a",true),null);assert.throws(()=>resolveEventReview(r,"a","Resolved"));assert.equal(r.counters.c,1);
});
