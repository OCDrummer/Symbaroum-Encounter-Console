import {logAction} from "./activity-log.mjs";
import {trackerLevel} from "./tracker-levels.mjs";
export const ID="symbaroum-encounter-console";
export const clone=x=>JSON.parse(JSON.stringify(x));
export const statuses=["Pending","Current","Completed","Incomplete","Skipped","Abandoned"];
export const defaults=()=>({definitions:{},runs:{},active:null,available:{},resolvedStatus:{},history:[],context:{region:"",habitat:"",day:1,party:[],partyMode:"automatic"},seenDays:[],preferences:{integration:false,duplicateNaming:"original"}});
export function newRun(d,ctx,id=globalThis.crypto.randomUUID()){
 return {id,updatedAt:Date.now(),encounterId:d.id,definition:clone(d),status:"Active",phase:d.phases[0].id,phaseStates:Object.fromEntries(d.phases.map((p,i)=>[p.id,i?"Pending":"Current"])),objectives:Object.fromEntries((d.objectives||[]).map(o=>[o.id,false])),counters:Object.fromEntries((d.counters||[]).map(c=>[c.id,c.initial])),events:Object.fromEntries((d.events||[]).map(e=>[e.id,"Pending"])),eventFires:{},findDraws:{},combatId:null,round:0,minutes:0,days:0,suspendedDays:0,context:clone(ctx),notes:"",phaseNotes:{},log:[],outcome:null};
}
export function enter(run,id,{complete=false}={}){
 const phases=run.definition.phases, from=phases.findIndex(p=>p.id===run.phase), to=phases.findIndex(p=>p.id===id);
 if(to<0)throw Error("Unknown phase");
 if(from===to)return;
 if(from>=0 && run.phaseStates[run.phase]==="Current")run.phaseStates[run.phase]=complete?"Completed":"Incomplete";
 if(to>from)for(let i=from+1;i<to;i++)if(run.phaseStates[phases[i].id]==="Pending")run.phaseStates[phases[i].id]="Skipped";
 const revisited=run.phaseStates[id]!=="Pending"&&run.phaseStates[id]!=="Skipped";if(complete&&from>=0)logAction(run,"Completed Phase — "+phases[from].name);run.phase=id;run.phaseStates[id]="Current";logAction(run,(revisited?"Revisited Phase ":"Entered Phase ")+(to+1)+" — "+phases[to].name);
}
export function setPhaseStatus(run,id,status){
 if(!statuses.includes(status)||!(id in run.phaseStates))throw Error("Invalid phase status");
 if(status==="Current")return enter(run,id);
 if(id===run.phase)throw Error("Enter another phase before changing the current phase status.");
 if(run.phaseStates[id]!==status)logAction(run,"Phase "+(run.definition.phases.find(p=>p.id===id)?.name??id)+" — "+status);run.phaseStates[id]=status;
}
export function eligible(e,r){
 if(r.status!=="Active"&&!(r.status==="Suspended"&&e.trigger.kind==="day"&&["always","suspended"].includes(e.trigger.when)))return false;
 if(r.events[e.id]!=="Pending")return false;
 const t=e.trigger;
 switch(t.kind){
 case "manual":return false;
 case "phase":return r.phase===t.phase;
 case "objectives":return t.ids.every(id=>r.objectives[id]===true);
 case "counter":return r.counters[t.id]>=t.value;
 case "round":return !!r.combatId&&r.round>=t.value;
 case "minutes":return r.minutes>=t.value;
 case "day":return (t.when==="suspended"?r.suspendedDays:t.when==="active"?r.days-r.suspendedDays:r.days)>=t.value;
 default:return false;
 }
}
export function fire(r,id,force=false){
 const e=r.definition.events.find(x=>x.id===id);
 if(!e||(!force&&!eligible(e,r))||r.events[id]==="Triggered")return null;
 r.events[id]="Triggered";if(!(e.actions??[]).length){(r.eventReview??={})[id]={status:"Pending",phase:e.phase??e.phases?.[0]??r.phase};}r.eventFires[id]=(r.eventFires[id]||0)+1;logAction(r,"Event Triggered — "+e.title);
 for(const a of e.actions||[]){
 if(a.kind==="counter")setTracker(r,a.id,r.counters[a.id]+a.delta);
 if(a.kind==="objective")setObjective(r,a.id,a.value);
 }
 return e;
}
export function evaluate(r){
 const fired=[];
 for(let i=0;i<(r.definition.events||[]).length;i++){
 let change=false;for(const e of r.definition.events||[])if(eligible(e,r)){const x=fire(r,e.id);if(x){fired.push(x);change=true;}}
 if(!change)break;
 }return fired;
}
export function clampCounter(r,id,v){const c=r.definition.counters.find(x=>x.id===id);if(!c||!Number.isFinite(v))throw Error("Invalid counter");return Math.max(c.min,Math.min(c.max,v));}
export function dayEvent(state,event){
 if(!event||typeof event.id!=="string"||!event.id||state.seenDays.includes(event.id))return [];
 state.seenDays.push(event.id);state.seenDays=state.seenDays.slice(-256);if(Number.isInteger(event.day))state.context.day=event.day;
 return tickDays(state,1);
}
export function tickDays(state,delta){
 if(!Number.isSafeInteger(delta)||delta<=0)return [];
 const fired=[];
 for(const r of Object.values(state.runs))if(["Active","Suspended"].includes(r.status)){r.activityDay=state.context.day;r.days+=delta;if(r.status==="Suspended")r.suspendedDays+=delta;fired.push(...evaluate(r).map(e=>({run:r,event:e})));}return fired;
}
export function getStatus(s,id){const runs=Object.values(s.runs).filter(r=>r.encounterId===id);return runs.find(r=>r.status==="Active")?.status||runs.find(r=>r.status==="Suspended")?.status||(s.available[id]?"Available":s.resolvedStatus?.[id]||runs.at(-1)?.status||"Available");}
export function start(s,id,runId,context){
 if(s.active)throw Error("Suspend or resolve the active encounter first.");
 const old=Object.values(s.runs).find(r=>r.encounterId===id&&r.status==="Suspended");
 if(old){old.status="Active";s.active=old.id;old.activityDay=s.context.day;logAction(old,"Encounter Resumed");return old;}
 if(!s.definitions[id]||getStatus(s,id)!=="Available")throw Error("Encounter is not available.");
 const r=newRun(s.definitions[id],context||s.context,runId);r.activityDay=(context||s.context).day;logAction(r,"Encounter Started");s.runs[r.id]=r;s.active=r.id;delete s.available[id];return r;
}
export function closeRun(s,status,outcome=""){const r=s.runs[s.active];if(!r)throw Error("No active encounter");if(!["Suspended","Completed","Abandoned"].includes(status))throw Error("Invalid status");r.status=status;r.updatedAt=Date.now();r.outcome=outcome;r.activityDay=s.context.day;logAction(r,"Encounter "+status+(outcome?" — "+outcome:""));s.active=null;if(status==="Completed"||status==="Abandoned")(s.resolvedStatus??={})[r.encounterId]=status;return r;}
export function reset(s,id){if(Object.values(s.runs).some(r=>r.encounterId===id&&["Active","Suspended"].includes(r.status)))throw Error("Resolve or abandon active/suspended runs first.");s.available[id]=true;}

// One pass through history; no repeated run-array scans per library row.
export function statusIndex(s){const result=Object.fromEntries(Object.keys(s.definitions).map(id=>[id,"Available"])), latest={}, live={};for(const r of Object.values(s.runs)){latest[r.encounterId]=r.status;if(r.status==="Active"||r.status==="Suspended"){if(live[r.encounterId]!=="Active")live[r.encounterId]=r.status;}}for(const id of Object.keys(result))result[id]=live[id]||(s.available[id]?"Available":s.resolvedStatus?.[id]||latest[id]||"Available");return result;}
export function libraryMatches(d,status,f={}){return (!f.filter||status===f.filter)&&(!f.region||d.region===f.region)&&(!f.habitat||d.habitat===f.habitat||f.habitat==="Water"&&["River","Lake","Wetland","Flooded Ruin"].includes(d.habitat)||f.habitat==="Underworld"&&["Mine","Cavern","Ruin","Flooded Ruin"].includes(d.habitat)||f.habitat==="Forest"&&d.habitat==="Forest Edge")&&(!f.resistance||d.resistance===f.resistance)&&(!f.search||[d.title,d.type,d.synopsis].join(" ").toLowerCase().includes(f.search.trim().toLowerCase()));}
// Send changed state records only. Foundry deletes keys using -= syntax.
// Reject dotted record keys for granular updates and fall back to replacing that map.
export function statePatch(before,after,prefix=`flags.${ID}.state`){const out={};const equal=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);for(const k of new Set([...Object.keys(before),...Object.keys(after)])){const parent=prefix+"."+k;const a=before[k],b=after[k];if(k==='runs'||k==='importArchives'||k==='importFingerprints'||k==='definitions'||k==='available'||k==='resolvedStatus'){if(!a||!b||Object.keys(a).concat(Object.keys(b)).some(x=>x.includes('.'))){if(!equal(a,b))out[parent]=b;continue;}for(const id of new Set([...Object.keys(a),...Object.keys(b)])){if(!(id in b))out[parent+'.-='+id]=null;else if(!equal(a[id],b[id]))out[parent+'.'+id]=b[id];}}else if(!equal(a,b))out[parent]=b;}return out;}

export const stateOrder=["Active","Suspended","Available","Completed","Abandoned"];
export const sortLibrary=(all,index)=>[...all].sort((a,b)=>stateOrder.indexOf(index[a.id])-stateOrder.indexOf(index[b.id])||a.title.localeCompare(b.title));
export const sortHistory=all=>[...all].reverse().sort((a,b)=>stateOrder.indexOf(a.status)-stateOrder.indexOf(b.status)||(b.updatedAt||0)-(a.updatedAt||0));

export function canFind(r,t){return !!(r&&r.status==="Active"&&t.findCategory&&t.phases?.includes(r.phase)&&!r.findDraws?.[t.id]);}
export function markFind(r,t){if(!canFind(r,t))throw Error("Find already used or not available in this phase.");(r.findDraws??={})[t.id]=true;logAction(r,"Find Rolled — "+t.name);}


// Preserve the latest resolved eligibility independently of retained history.
export const isResolved=r=>!!r&&["Completed","Abandoned"].includes(r.status);
export function migrateResolvedStatus(s){
 const previous=s.resolvedStatus||{}, inferred={};
 for(const r of Object.values(s.runs))if(isResolved(r))inferred[r.encounterId]=r.status;
 s.resolvedStatus={...inferred,...previous};return s;
}
export function removeResolvedRun(s,id){
 const r=s.runs[id];
 if(!isResolved(r)||s.active===id)throw Error("Only completed or abandoned encounters may be removed.");
 migrateResolvedStatus(s);delete s.runs[id];return r;
}
export const HISTORY_LIMIT=100,HISTORY_BATCH=50;
export function autoArchiveIds(s){
 const resolved=Object.values(s.runs).filter(r=>isResolved(r)&&r.id!==s.active).sort((a,b)=>(a.updatedAt||0)-(b.updatedAt||0));
 return resolved.length>HISTORY_LIMIT?resolved.slice(0,HISTORY_BATCH).map(r=>r.id):[];
}

// Reset run state only; installed content and integration authority survive.
export function resetConsole(s,linked=false){
 s.runs={};s.active=null;s.available={};s.resolvedStatus={};s.history=[];s.seenDays=[];
 if(!linked){s.context.day=1;s.context.dayCounts={travel:0,exploration:0,downtime:0};delete s.adventureClock;}
 return s;
}

// Narrative consequences are adjudicated by the GM; trigger actions have already run.
export function resolveEventReview(run,id,decision){
 const review=run?.eventReview?.[id];if(run?.status!=="Active"||review?.status!=="Pending"||!["Resolved","Dismissed"].includes(decision))throw Error("Event is no longer awaiting review.");
 review.status=decision;review.at=Date.now();const e=run.definition.events.find(x=>x.id===id);logAction(run,"Event "+decision+" — "+(e?.title??id));return review;
}

export function setTracker(r,id,value){const c=r.definition.counters.find(x=>x.id===id),old=r.counters[id],n=clampCounter(r,id,value);if(n!==old){r.counters[id]=n;logAction(r,c.label+": "+old+" → "+n+" · "+trackerLevel(r.definition,c,n));}return n;}
export function setObjective(r,id,value){const o=r.definition.objectives.find(x=>x.id===id);if(!o)throw Error("Unknown objective");if(r.objectives[id]!==value){r.objectives[id]=value;logAction(r,"Objective "+(value?"Completed":"Reopened")+" — "+o.label);}}
