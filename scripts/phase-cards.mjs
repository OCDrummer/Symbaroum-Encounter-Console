import {compactCard,cardSection,escapeHTML as esc} from "./cards.mjs";
import {trackerHint,trackerLevel} from "./tracker-levels.mjs";
const palette={Completed:"#819970",Current:"#d2b373",Pending:"#716c60",Incomplete:"#716c60",Skipped:"#716c60",Abandoned:"#716c60"};
export const progressLegend="Green — Completed\nGold — Current phase\nGray — Upcoming or not completed";
const legendHTML='<div style="min-width:205px;padding:5px;white-space:nowrap;text-align:left">'+[["#819970","Completed"],["#d2b373","Current phase"],["#716c60","Upcoming / not completed"]].map(([color,label])=>'<div style="display:flex;align-items:center;gap:7px"><span style="display:inline-block;width:20px;height:5px;border-radius:3px;background:'+color+'"></span>'+label+'</div>').join("")+'</div>';
export function phaseProgressHTML(run,phase=run.phase,{historical=false}={}){
 const phases=run.definition.phases, index=phases.findIndex(p=>p.id===phase);
 const status=run.phaseStates??{};
 const pieces=phases.map(p=>{const state=historical?(p.id===phase?"Current":status[p.id]==="Current"?"Pending":status[p.id]??"Pending"):status[p.id]??"Pending";return '<span style="flex:1 1 0;min-width:0;height:5px;border-radius:3px;background:'+palette[state]+'" title="'+esc(p.name+" — "+state)+'"></span>';}).join("");
 return '<div data-sec-phase-progress style="padding:3px 0;font-size:11px;font-weight:400"><div style="display:flex;justify-content:space-between;gap:5px;align-items:baseline"><span style="min-width:0;overflow-wrap:anywhere">'+esc(phases[index]?.name??"")+'</span><span style="white-space:nowrap">Phase '+(index+1)+' of '+phases.length+'</span></div><div tabindex="0" aria-label="'+esc(progressLegend)+'" data-tooltip-html="'+esc(legendHTML)+'" data-tooltip-direction="UP" style="display:flex;gap:4px;padding:5px 0 2px;cursor:help">'+pieces+'</div></div>';
}
export function trackerControlsHTML(run,phase,live){
 const d=run.definition, rows=(d.counters??[]).filter(c=>!c.phases?.length||c.phases.includes(phase));
 return rows.map(c=>{const n=run.counters[c.id]??c.initial;const button=(delta,disabled)=>live?'<button type="button" data-sec-phase-tracker="'+esc(c.id)+'" data-delta="'+delta+'" data-run="'+esc(run.id)+'" data-phase="'+esc(phase)+'" '+(disabled?"disabled":"")+' title="'+(delta>0?"Increase":"Decrease")+' '+esc(c.label)+'" style="width:24px;height:23px;padding:0">'+(delta>0?"+":"−")+'</button>':"";return '<div style="padding:3px 0" title="'+esc(trackerHint(d,c))+'"><div style="display:flex;gap:4px;align-items:center"><b style="flex:1;overflow-wrap:anywhere">'+esc(c.label)+'</b>'+button(-1,n<=c.min)+'<span style="white-space:nowrap">'+esc(n)+' / '+esc(c.max)+'</span>'+button(1,n>=c.max)+'</div><small>'+esc(trackerLevel(d,c,n))+'</small></div>';}).join("");
}
export function phaseTrackerAllowed(run,runId,phase,counter){return !!run&&run.status==="Active"&&run.id===runId&&run.phase===phase&&(run.definition.counters??[]).some(c=>c.id===counter&&(!c.phases?.length||c.phases.includes(phase)));}
export function phaseCardHTML(run,phase,{titleHTML="",overview="",narration="",guidance="",objectives="",events="",rolls="",actors="",items="",tests="",art="",live=false}={}){
 const type=run.initialCardPhase===phase?"Encounter Started":"Encounter Phase";
 const section=(id,title,body)=>cardSection(type,id,title,body).replace(' open style=', ' data-sym-default="closed" style=');
 return compactCard(type,run.definition.title,section("Overview","Encounter Overview",overview)+section("Narration","Read Aloud",narration)+section("Guidance","GM Guidance",guidance)+section("Actors","NPCs & Creatures",actors)+section("Tests","Tests & Challenges",tests)+section("Objectives","Objectives",objectives)+section("Trackers","Encounter-Specific Trackers",trackerControlsHTML(run,phase,live))+section("Rewards","Rewards & Discoveries",items)+section("Events","Consequences & Progression",events)+cardSection(type,"Roll details","Roll Details",rolls),{color:"#423b30",titleHTML,art,headerHTML:phaseProgressHTML(run,phase,{historical:!live})});
}
