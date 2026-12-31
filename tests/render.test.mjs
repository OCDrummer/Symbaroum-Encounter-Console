import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";
globalThis.Hooks={once(){},on(){}};globalThis.game={user:{id:"GM",isGM:true,getFlag(){return null}},modules:new Map([["symbaroum-adventure-console",{active:true}]]),journal:[],users:[],actors:{contents:[]},combats:{contents:[]}};globalThis.fromUuidSync=()=>null;
const {renderConsoleHTML,viewState}=await import("../scripts/main.mjs");
const {defaults,start,closeRun}=await import("../scripts/engine.mjs");
test("render library, compact history, integration and valid editor preview",()=>{const d=JSON.parse(fs.readFileSync(new URL("../encounters/bridge.json",import.meta.url)));d.journals[0].uuid="JournalEntry.guide";const s=defaults();s.definitions[d.id]=d;start(s,d.id,"run");closeRun(s,"Suspended");Object.assign(viewState,{tab:"Library",selected:d.id});let h=renderConsoleHTML(s);assert.match(h,/GM Overview/);assert.doesNotMatch(h,/data-field="provenance"/);assert.match(h,/data-value="JournalEntry.guide"/);Object.assign(viewState,{tab:"History"});h=renderConsoleHTML(s);assert.match(h,/Resume Encounter/);assert.match(h,/Completed:/);s.preferences.integration=true;viewState.tab="GM Tools";h=renderConsoleHTML(s);assert.match(h,/Connected/);assert.doesNotMatch(h,/Advance Day/);assert.match(h,/Enable Integration/);Object.assign(viewState,{tab:"Encounter Editor",draft:JSON.stringify(d),report:{errors:[],warnings:[]}});h=renderConsoleHTML(s);assert.match(h,/Items and Rewards/);assert.doesNotMatch(h,/Copy Validation Report/);viewState.report.warnings.push("Test warning");assert.match(renderConsoleHTML(s),/Copy Validation Report/);});

test("history exposes compact controls and protects suspended runs",()=>{const d=JSON.parse(fs.readFileSync(new URL("../encounters/bridge.json",import.meta.url)));const s=defaults();s.definitions[d.id]=d;start(s,d.id,"done");closeRun(s,"Completed");Object.assign(viewState,{tab:"History",historyArchived:false,historyQuery:"",sections:{}});let h=renderConsoleHTML(s);assert.match(h,/1 current · 0 archived/);assert.match(h,/data-action="archiveRun" data-value="done"/);assert.match(h,/data-action="clearRunLog"/);assert.match(h,/Include Archived/);});

test("active banner appears only on other tabs and is absent when inactive",()=>{const d=JSON.parse(fs.readFileSync(new URL("../encounters/bridge.json",import.meta.url)));const s=defaults();s.definitions[d.id]=d;start(s,d.id,"active");viewState.tab="Active Encounter";assert.doesNotMatch(renderConsoleHTML(s),/class="banner"/);viewState.tab="Library";assert.match(renderConsoleHTML(s),/class="banner"/);closeRun(s,"Suspended");assert.doesNotMatch(renderConsoleHTML(s),/class="banner"/);});

test("standalone roster has search, drop, status and removal; connected roster is read only",()=>{
 const s=defaults();const party={id:"p",uuid:"Actor.p",name:"Party",hasPlayerOwner:false};game.actors.contents=[party];viewState.tab="GM Tools";viewState.rosterSearch="Party";let h=renderConsoleHTML(s);
 assert.match(h,/data-roster-search/);assert.match(h,/data-roster-drop/);assert.match(h,/data-action="rosterAdd" data-value="p"/);
 s.context.party=["p"];h=renderConsoleHTML(s);assert.match(h,/data-action="rosterRemove" data-value="p"/);assert.match(h,/data-roster-status="p"/);
 s.preferences.integration=true;h=renderConsoleHTML(s);assert.match(h,/Party/);assert.doesNotMatch(h,/data-roster-search|data-roster-drop|data-roster-status|data-action="rosterRemove"/);
 viewState.rosterSearch="";game.actors.contents=[];
});
test("separate editable exclusions in linked mode; header and context remain compact",()=>{
 const s=defaults();s.preferences.integration=true;s.context.autoExclusions=["Party","Camp Guard"];viewState.tab="GM Tools";
 const h=renderConsoleHTML(s);
 assert.match(h,/data-section="automatic-exclusions"/);assert.match(h,/data-exclusion-name/);assert.match(h,/Camp Guard/);assert.match(h,/data-action="exclusionRemove"/);
 assert.match(h,/data-action="integrationSettings"/);assert.match(h,/Expedition Context/);assert.match(h,/data-action="day"/);assert.match(h,/Advance to Downtime Day 1/);assert.match(h,/Travel Days: 0 · Search Days: 0 · Downtime Days: 0/);assert.match(h,/Update Adventure Console to enable shared advancement/);
 assert.equal((h.match(/data-section="maintenance"/g)||[]).length,1);
});

test("linked downtime button uses authoritative counts and displays busy state",()=>{const s=defaults();s.preferences.integration=true;s.context.day=12;const a=game.modules.get("symbaroum-adventure-console"),old=a.api;a.api={expeditionTimeStatus:()=>({day:13,dayCounts:{travel:5,exploration:5,downtime:2},busy:true}),advanceIntegratedDay:async()=>true};viewState.tab="GM Tools";const h=renderConsoleHTML(s);assert.match(h,/Expedition Day 13/);assert.match(h,/data-action="day" data-value="13" title="Day resolution in progress." disabled/);assert.match(h,/Advance to Downtime Day 3/);assert.match(h,/Travel Days: 5 · Search Days: 5 · Downtime Days: 2/);a.api=old;});
