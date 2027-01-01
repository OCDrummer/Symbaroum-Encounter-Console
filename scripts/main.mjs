import {phaseCardHTML,phaseTrackerAllowed,phaseProgressHTML} from "./phase-cards.mjs";
import {privateTableDrawOptions,legacyApplicationClass} from "./foundry-compat.mjs";
import {displaySettingsHTML,bindDisplaySettings,displayPreferences,DISPLAY_HELP} from "./unified-ui.mjs";
import {resetCardDisplay} from "./cards.mjs";
import {bindArtwork,standardizeActionIcons,registerArtworkSharing} from "./artwork-share.mjs";
import {encounterSoundTransitions} from "./sound-events.mjs";
import {logAction,activityRows,activityHTML,recoveryActivity} from "./activity-log.mjs";
import {setTracker,setObjective} from "./engine.mjs";
import {trackerLevel,trackerHint,trackerColor} from "./tracker-levels.mjs";
import {dayBusy,withDayLock,countsFor,dayText,rememberWindow,readUI,writeUI,installedVersion,unavailableReason} from "./unified-ui.mjs";
import {notesScope,notesMount,bindSessionNotes,archiveSessionNotes} from "./session-notes.mjs";
import {pendingMount,bindPendingActions,registerPendingSource,registerPendingProvider,guardDay,expandPending} from "./pending-actions.mjs";
import {resolveEventReview} from "./engine.mjs";
import {worldActors,sortRoster,rosterMatches,droppedWorldActor,editRoster,saveStandalone,restoreStandalone,exclusionEdit,rosterPreview,previewHTML} from "./roster.mjs";
import {planPackageUpdate,applyPackageUpdate,incomingCopy,definitionSignature,legacyBaselineMatches,packageMode,liveEncounter,importSummaryHTML} from "./content-updates.mjs";
import {planActorRebuild,applyActorRebuild,rebuildPreview} from './actor-rebuild.mjs';
import {soundSettingsHTML,bindSoundSettings,refreshSoundControls,playEvent as dispatchSound} from "./sound-events.mjs";
const playEvent=(key,options={})=>dispatchSound(key,{...options,source:"symbaroum-encounter-console"});
registerArtworkSharing("symbaroum-encounter-console");
import {initializeCurrency} from "./currency.mjs";
import {migratePrivateRecords,privateRecordsFolder} from "./private-records.mjs";
import {ensureLauncher,organizeJournals} from "./console-organization.mjs";
import {registerValuation} from "./value-rolls.mjs";
import {migrateItemHierarchy} from "./item-hierarchy.mjs";
import {registerCards,compactCard,cardSection,cardSettingsHTML,bindCardSettings,decorateCardHTML,consolePrivateRolls} from "./cards.mjs";
import {archiveStore,visibleArchive,matchHistory} from "./history.mjs";
import {registerRecovery,recovery,itemSettingsHTML,bindItemSettings,revealBatchHTML,currencySettingsHTML,bindCurrencySettings} from "./recovery.mjs";
import {ID,defaults,clone,start,closeRun,enter,setPhaseStatus,statuses,getStatus,dayEvent,evaluate,fire,clampCounter,reset,resetConsole,statusIndex,libraryMatches,statePatch,tickDays,sortLibrary,sortHistory,canFind,markFind,isResolved,removeResolvedRun,autoArchiveIds} from "./engine.mjs";
import {validate} from "./validate.mjs";
import {installPackageRevision,packageAlreadyCurrent} from "./package-revisions.mjs";
import {importChoiceHTML,importChoiceOptions} from "./import-dialog.mjs";
import {refreshEncounterJournals} from "./journal-refresh.mjs";
import {correctCollectionDefinition,applyInstalledErrata} from "./collection-corrections.mjs";
import {buildPackage,unpackPackage,uploadAssets,missingPackageAssets,crc32} from "./package.mjs";
import {ensureEncounterIdentity} from "./encounter-identities.mjs";
import {groups,docType,importDocs,phaseRows,elementIcons,elementLabels,displayElements,triggerLabel,snapshot,duplicateDefinition,remapDocuments,journalPages,ensureStateFolder,repairSampleDocuments,elementLabel} from "./content.mjs";
import {ADVENTURE_ID,EXPEDITION_KEY,PREFERENCES_KEY,adventureContext,applyAdventureContext,rostersEqual} from "./integration.mjs";
import {migrateDefinition,normalizeActionData} from "./migration.mjs";
const base="modules/"+ID+"/";
let app,stateDoc,queue=Promise.resolve(),uiState={tab:"Library",filter:"",search:"",region:"",habitat:"",resistance:"",selected:null,viewPhase:null,draft:"",report:null,sections:{},editId:null};
let stateCache=null, batchBusy=false,windowMemory=null;
const advActive=()=>!!game.modules.get(ADVENTURE_ID)?.active;
const timeConnected=(s=read())=>advActive()&&s.preferences.integration;
const authoritativeGM=()=>game.users.activeGM??game.users.filter(u=>u.active&&u.isGM).sort((a,b)=>a.id.localeCompare(b.id))[0]??game.user;
const assignedActors=()=>game.users.filter(u=>!u.isGM&&u.character).map(u=>u.character.id);
const refreshAutomatic=s=>{if(!timeConnected(s)&&s.context.partyMode==="automatic")editRoster(s.context,"auto",null,game.actors,assignedActors());};
const sourceContext=()=>adventureContext(authoritativeGM(),game.actors.contents,game.users.filter(u=>!u.isGM&&u.character).map(u=>u.character.id),(globalThis.canvas?.tokens?.controlled||[]).map(t=>t.actor).filter(Boolean));
const syncContext=async(s)=>{if(!timeConnected(s))return;const fired=applyAdventureContext(s,sourceContext(),tickDays);if(uiState.followContext){uiState.region=s.context.region;uiState.habitat=s.context.habitat;}if(fired.length)await whisper(fired.map(x=>x.event.title+": "+x.event.text).join("\n"));};
const dialog=()=>foundry.applications.api.DialogV2;
const confirm=content=>dialog().confirm({window:{title:"Encounter Console"},position:{width:365},content:"<p>"+esc(content)+"</p>",rejectClose:false});
const ask=async(label,value)=>dialog().wait({window:{title:label},content:'<label>'+esc(label)+' <input name="answer" type="text" value="'+esc(value)+'"></label>',buttons:[{action:"ok",label:"OK",default:true,callback:(_e,button)=>button.form.elements.answer.value.trim()},{action:"cancel",label:"Cancel",callback:()=>null}],rejectClose:false});
const read=()=>stateCache??=(function(){const old=stateDoc?.getFlag(ID,"state")||{};const initial=defaults();return {...initial,...old,preferences:{...initial.preferences,...old.preferences,integration:old.preferences?.integration??!!(old.preferences?.syncLocation&&old.preferences?.syncRoster&&old.preferences?.syncTime)}};})();
const invalidate=()=>{stateCache=null;};
const archives=()=>archiveStore({journals:game.journal,users:game.users,createJournal:async data=>JournalEntry.create({...data,folder:(await privateRecordsFolder(ID))?.id??null})});
let archiveWarning="";
async function autoArchive(s){
 let current=s,ids=autoArchiveIds(current);if(!ids.length)return;
 try{
  while(ids.length){
   const next=clone(current);await archives().archive(next,ids);
   const patch=statePatch(current,next);if(Object.keys(patch).length)await stateDoc.update(patch);
   current=next;ids=autoArchiveIds(current);
  }
  archiveWarning="";
 }catch(e){archiveWarning="Archive interrupted; uncommitted records retained. "+e.message;ui.notifications.warn(archiveWarning);}
}

const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const actionHelp={samples:"Restore missing managed content and supported legacy repairs; does not import or overwrite collection packages.",actorRebuild:"Review eligible actor and journal updates.",refreshJournals:"Sort and refresh managed GM Guides while retaining GM-edited pages and notes.",audit:"Validate encounter definitions and links.",resetConsole:"Reset all encounter progress, states, history and eligibility without deleting encounter content or changing module settings.",resetSelected:"Reset selected encounter eligibility.",manual:"Install or update and open the User Manual.",kit:"Open the encounter creation kit.",manageParty:"Open Adventure Console Party Roster.",duplicate:"Create an independent encounter copy.",start:"Activate or resume the encounter.",suspend:"Suspend current encounter.",complete:"Complete the encounter.",abandon:"Abandon the encounter.",narrate:"Send scene description to players."};
const btn=(a,t,v="",attr="")=>`<button type="button" data-action="${esc(a)}" data-value="${esc(v)}" title="${esc(actionHelp[a]??t)}" ${attr}>${esc(t)}</button>`;
const input=(k,v,p="")=>`<input data-field="${k}" value="${esc(v)}" placeholder="${esc(p)}">`;
const duplicateLabels={original:"Keep Original Names",encounter:"Append Encounter Title",copy:"Append (Copy)"};
const select=(k,values,v)=>`<select aria-label="${esc(k==="duplicateNaming"?"Duplicate Document Naming":k)}" title="${esc(k==="duplicateNaming"?"Choose names for duplicated documents.":"Select "+k.replace(/([A-Z])/g," $1").toLowerCase())}" data-field="${k}">${values.map(x=>`<option value="${esc(x)}" ${x===v?"selected":""}>${esc(k==="duplicateNaming"?duplicateLabels[x]:x||"All")}</option>`).join("")}</select>`;
const help={"display-settings":DISPLAY_HELP, "automatic-exclusions":"Exclude exact Actor names from automatic selection only.","sound-settings":"Choose audio, audience and volume for each event. No file means silent.",context:"Current expedition region and habitat.",integration:"Connect to Adventure Console expedition data.",party:"Manage roster and participation.", "items-admin":"Choose distribution and identification roll modes.","dup-options":"Choose names for duplicated documents.",maintenance:"Repair content or reset encounter eligibility.",docs:"Open the manual or creation kit."};
const manualSections={"display-settings":"GM-Tools","automatic-exclusions":"Party-Discovery-and-Ownership","sound-settings":"GM-Tools",context:"Integration",integration:"Integration",party:"Party-Discovery-and-Ownership","items-admin":"Item-Recovery-and-Distribution","dup-options":"Content-Maintenance",maintenance:"Content-Maintenance",docs:"User-Guide","notes":"Session-Notes"};
const helpIcon=id=>help[id]?'<button type="button" class="sec-help" data-action="manual" data-value="'+esc(manualSections[id]??"User-Guide")+'" title="'+esc(help[id])+' Open relevant User Manual section." aria-label="Help: '+esc(id)+'">?</button>':"";
const details=(id,title,content,open=false,status="",statusClass="")=>content?`<details data-section="${esc(id)}" ${(uiState.sections[id]??((id==="enc-art"||id.startsWith("art-"))?displayPreferences(ID).artwork:open))?"open":""}><summary><span>${esc(title)}</span>${status?`<span class="sym-section-status ${esc(statusClass)}">${esc(status)}</span>`:""}${helpIcon(id)}</summary><div class="sec-body">${content}</div></details>`:"";
const title=d=>`<span class="enc-title">${journalTitle(d)} <span class="elements">${elementIcons(displayElements(d))}</span></span>`;
const guidance=(d,text,elements)=>(text?`<p>${linkText(d,text)}</p>`:"")+(elements||[]).map(e=>`<p class="element-description"><b>${esc(elementLabel(e))}:</b> ${esc(e.description)}</p>`).join("");
const note=t=>`<p class="muted">${esc(t)}</p>`;
const whisper=async text=>ChatMessage.create({whisper:game.users.filter(u=>u.isGM).map(u=>u.id),content:"<p>"+esc(text).replace(/\n/g,"<br>")+"</p>"});
const primary=()=>authoritativeGM()?.id===game.user.id;
let renderQueued=false;function render(){if(batchBusy||!app?.rendered||renderQueued)return;renderQueued=true;requestAnimationFrame(()=>{renderQueued=false;if(app?.rendered)app.render(false);});}
function transaction(fn){const task=queue.then(async()=>{if(!game.user.isGM)throw Error("GM only");if(!stateDoc||Object.entries(stateDoc.ownership).some(([k,v])=>v>0&&(k==="default"||!game.users.get(k)?.isGM)))throw Error("Encounter state must remain GM-only. Check the private state journal permissions.");const before=read(),s=clone(before),rollback=[],commit=[];let result;try{result=await fn(s,undo=>rollback.push(undo),after=>commit.push(after));if(!stateDoc)throw Error("GM state journal not initialized");const patch=statePatch(before,s);if(Object.keys(patch).length)await stateDoc.update(patch);}catch(e){const errors=[];for(const undo of rollback.reverse())try{await undo();}catch(r){errors.push(r.message);}throw Error(e.message+(errors.length?" — "+errors.join("; "):""));}if(!timeConnected(s)&&s.context.day>before.context.day&&countsFor(s.context).downtime>countsFor(before.context).downtime)await playEvent("downtimeDayAdvanced",{source:ID});for(const cue of encounterSoundTransitions(before,s))void playEvent(cue,{source:ID});for(const after of commit)try{await after();}catch(e){ui.notifications.warn(e.message);console.warn(e);}if(primary())await autoArchive(s);invalidate();Hooks.callAll?.("symbaroumActiveEncounterChanged");if(before.preferences.integration!==s.preferences.integration){refreshSoundControls();Hooks.callAll?.("symbaroumIntegrationChanged");}render();return result;});queue=task.catch(()=>{});return task;}
async function mutate(fn){try{return await transaction(fn);}catch(e){ui.notifications.error(e.message);}}
function recordRoll(r,doc,drawn){r.phaseRolls??={};const result=Array.from(drawn?.results??[]).map(x=>x.name||x.text||"Result").join(" · ");(r.phaseRolls[r.phase]??=[]).push(doc.name+" — "+(drawn?.roll?.total??"")+" · "+result);logAction(r,"Roll Table — "+doc.name+" · "+result);}
async function lifecycle(r,label){const completed=["Encounter Completed","Encounter Abandoned"].includes(label),color=label==="Encounter Completed"?"#48513d":label==="Encounter Abandoned"?"#842e2e":label==="Encounter Suspended"?"#96703a":"#45596c";const count=Object.values(r.phaseStates??{}).filter(x=>x==="Completed").length;const body='<div>'+esc(label)+' · Day '+esc(r.context.day)+'</div>'+(completed?'<div>Phases marked completed: '+count+' / '+r.definition.phases.length+'</div><div>Active expedition days: '+Math.max(0,(r.days??0)-(r.suspendedDays??0))+'</div>': '<div>Phase: '+esc(r.definition.phases.find(p=>p.id===r.phase)?.name)+'</div>')+(r.outcome?cardSection(label,"Outcome","Outcome",esc(r.outcome)):"");await ChatMessage.create({whisper:game.users.filter(u=>u.isGM).map(u=>u.id),content:compactCard(label,r.definition.title,body,{color,titleHTML:esc(r.definition.title)+" "+journalIcon(r.definition),headerHTML:completed?phaseProgressHTML(r,r.phase):"",always:completed?revealBatchHTML(ID,r.id):""}),flags:{[ID]:{lifecycleRun:r.id}}});}
async function emit(r,events,phase=r.phase){
 const p=r.definition.phases.find(p=>p.id===phase);if(!p)return;
 const objectives=phaseRows(r.definition,"objectives",p.id).map(o=>(r.objectives[o.id]?"✓ ":"○ ")+o.label);
 r.chatEvents??={};for(const e of events)if(!Object.values(r.chatEvents).some(ids=>ids.includes(e.id)))(r.chatEvents[p.id]??=[]).push(e.id);
 const triggered=(r.definition.events||[]).filter(e=>r.events[e.id]==="Triggered"&&(r.chatEvents[p.id]||[]).includes(e.id));
 const rolled=(r.phaseRolls?.[p.id]||[]).map(x=>"<div>"+esc(x)+"</div>").join("");
 const type=r.initialCardPhase===p.id?"Encounter Started":"Encounter Phase";
 const listRows=k=>phaseRows(r.definition,k,p.id).map(x=>'<div>'+chatLinkText(r.definition,x.name)+'</div>').join("");
 const live=r.status==="Active"&&r.phase===p.id;
 const content=phaseCardHTML(r,p.id,{titleHTML:esc(r.definition.title)+" "+journalIcon(r.definition),overview:type==="Encounter Started"?chatLinkText(r.definition,r.definition.background??r.definition.synopsis??""):"",narration:esc(p.narration),guidance:chatLinkText(r.definition,p.guidance),objectives:objectives.map(x=>'<div>'+esc(x)+'</div>').join(""),events:triggered.map(e=>'<div><b>'+esc(e.title)+'</b>: '+esc(e.text)+'</div>').join(""),rolls:rolled,actors:listRows("actors"),items:listRows("items"),tests:listRows("tables"),art:safePath(p.image)?p.image:type==="Encounter Started"&&safePath(r.definition.image)?r.definition.image:"",live});
 const id=r.id+":"+p.id;
 const msg=Array.from(game.messages??[]).find(m=>m.getFlag(ID,"phaseCard")===id&&m.author?.isGM);
 if(msg){if(msg.content!==content)await msg.update({content});}
 else await ChatMessage.create({whisper:game.users.filter(u=>u.isGM).map(u=>u.id),content,flags:{[ID]:{phaseCard:id}}});
}
const previewUrls=new Map();
function artPath(p){if(safePath(p))return p;const data=uiState.pendingAssets?.get(p);if(!data||!/^assets\/[A-Za-z0-9_.-]+\.(webp|png|jpe?g)$/i.test(p))return "";if(!previewUrls.has(p))previewUrls.set(p,URL.createObjectURL(new Blob([data],{type:p.endsWith(".png")?"image/png":p.endsWith(".webp")?"image/webp":"image/jpeg"})));return previewUrls.get(p);}
function clearPreviewUrls(){for(const u of previewUrls.values())URL.revokeObjectURL(u);previewUrls.clear();}
function safePath(p){return typeof p==="string"&&/^(modules|worlds|systems|icons)\/[a-zA-Z0-9_./ -]+$/.test(p)&&!p.includes("..");}
const dragPayload=(uuid,type)=>{if(type!=="Item"||!uuid?.startsWith("Item."))return {type,uuid};const doc=globalThis.fromUuidSync?.(uuid),ns="symbaroum-adventure-console";if(doc?.getFlag?.(ns,"stigmaTemplate")||doc?.getFlag?.(ns,"conditionTemplate"))return {type,uuid};const st=read(),r=st.runs[st.active];return r?.status==="Active"&&r.definition.items?.some(x=>x.uuid===uuid&&(!x.phases?.length||x.phases.includes(r.phase)))?{type:"Item",symbaroumSourceReward:{source:ID,uuid}}:{type,uuid};};
const dragType=uuid=>uuid?.startsWith("Actor.")?"Actor":uuid?.startsWith("Item.")||uuid?.includes(".Item.")?"Item":uuid?.startsWith("JournalEntry.")?"JournalEntry":uuid?.startsWith("RollTable.")?"RollTable":uuid?.startsWith("Scene.")?"Scene":null;
const link=(x,label=x.name)=>x.uuid?`<a class="doclink" data-action="document" data-value="${esc(x.uuid)}" ${dragType(x.uuid)?`draggable="true" data-uuid="${esc(x.uuid)}" data-doc-type="${dragType(x.uuid)}"`:""} title="Open: ${esc(x.name)}">${esc(label)}</a>`:esc(label);
const linkCache=new WeakMap();
function linkText(d,text){let cached=linkCache.get(d);if(!cached){const names=groups.flatMap(k=>(d[k]||[]).filter(x=>x.uuid).flatMap(x=>[x.name,...(x.aliases||[])].map(n=>[n,x]))).sort((a,b)=>b[0].length-a[0].length);if(!names.length)return esc(text);const lookup=new Map(names.map(([n,x])=>[n.toLowerCase(),x]));const pattern=new RegExp("("+names.map(([n])=>n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")","gi");cached={pattern,lookup};linkCache.set(d,cached);}const {pattern,lookup}=cached;return String(text??"").split(pattern).map((t,i)=>i%2&&lookup.has(t.toLowerCase())?link(lookup.get(t.toLowerCase()),t):esc(t)).join("");}
const journalIcon=d=>{const j=(d.journals||[]).find(j=>j.generated&&j.uuid);return j?'<a class="doclink" data-sec-chat-link="true" data-value="'+esc(j.uuid)+'" title="Open Encounter Journal" data-tooltip="Open Encounter Journal" aria-label="Open Encounter Journal"><i class="fas fa-book-open"></i></a>':"";};
const chatLinkText=(d,value)=>linkText(d,value).replaceAll('class="doclink"','class="doclink" data-sec-chat-link="true"');
const journalTitle=d=>link((d.journals||[]).find(j=>j.generated)||{name:d.title},d.title);
const preview=(d,editorMode=false)=>`<div class="preview">${editorMode?`<h3>${journalTitle(d)} ${elementIcons(displayElements(d))}</h3>`:""}${artPath(d.image)?`<img class="cover" loading="lazy" src="${esc(artPath(d.image))}">`:""}<p>${esc(d.synopsis)}</p><div class="meta">${esc(d.duration)} · ${esc(d.party)}</div><div class="meta"><span class="sym-theme-text">${esc(elementLabels(displayElements(d))||d.type)} · </span> ${d.phases.length} Phases · ${(d.actors||[]).length} Actors · ${(d.items||[]).length} Items · ${(d.tables||[]).length} Tables</div>${details("overview-"+d.id,"GM Overview","<b>Background</b>"+guidance(d,d.background,[])+"<b>Guidance</b>"+guidance(d,"",d.elements))}${editorMode?details("review-phases-"+d.id,"Narrative Phases ("+d.phases.length+")",d.phases.map((p,i)=>`<p><b>${i+1}. ${esc(p.name)}</b> — ${esc(p.summary)}</p>`).join(""))+groups.map(k=>details("review-"+d.id+"-"+k,({actors:"Actors and Creatures",items:"Items and Rewards",journals:"Journals and Handouts",tables:"Roll Tables",scenes:"Scenes"})[k]+" ("+(d[k]||[]).length+")",documents(d,k,null,true))).join(""):""}</div>`;
function liveDoc(x){if(!x.uuid)return null;try{return fromUuidSync(x.uuid);}catch{return null;}}
function documents(d,k,p,all=false,run=null){return (all?d[k]||[]:phaseRows(d,k,p)).map(x=>{const doc=liveDoc(x),img=doc?.img||x.image,traits=k==="actors"?doc?.items?.filter(i=>["ability","trait","mysticalPower","ritual","boon","burden"].includes(i.type))||[]:[];const summary=k==="actors"?[esc(x.disposition),traits.length?traits.map(i=>link({name:i.name,uuid:i.uuid},i.name+ (i.system?.master?.isActive?" (Master)":i.system?.adept?.isActive?" (Adept)":i.system?.novice?.isActive?" (Novice)":""))).join(" · "):esc((x.abilities||[]).join(" · "))].filter(Boolean).join(" · "):esc(k==="items"?[x.rewardClass,x.description,...Object.values(x.data?.system?.power||{}).map(p=>p.name+" ("+p.corruption+" Corruption)")].filter(Boolean).join(" · "):x.description||"");return `<div class="docrow" ${x.uuid?`draggable="true" data-uuid="${esc(x.uuid)}" data-doc-type="${docType(k)}"`:""}>${artPath(img)?`<img class="thumb" loading="lazy" src="${esc(artPath(img))}" title="Open: ${esc(x.name)}" ${x.uuid?`data-action="document" data-value="${esc(x.uuid)}"`:""}>`:""}<div class="docinfo">${link(x)}${summary?`<small>${summary}</small>`:""}${k==="tables"?`<small>${esc([x.rollWhen,x.frequency].filter(Boolean).join(" · "))}</small>`:""}${!x.uuid?note("Reference Only — Use Repair Content"):""}</div>${k==="tables"&&x.uuid?(x.findCategory?(run?btn("find",run.findDraws?.[x.id]?"Find Resolved":"Find "+x.findCategory,x.id,canFind(run,x)?"":"disabled"):""):btn("rollTable","Roll",x.uuid)):""}${k==="items"&&run&&x.uuid?btn("revealItem",recovery.findRecord(ID,run.id+":"+x.id)?"Review Recovery":"Reveal Item",x.id):""}${k==="journals"?"<i class='fa-solid fa-lock' title='GM Only'></i>":""}</div>`;}).join("");}
function activeView(s){
 const r=s.runs[s.active];if(!r)return `<div class="sec-empty">No active encounter. ${btn("tab","Open Library","Library")}</div>`;
 const d=r.definition,p=d.phases.find(x=>x.id===r.phase),i=d.phases.indexOf(p);
 const phaseList=d.phases.map((p,i)=>{const st=r.phaseStates[p.id];return `<div class="phase ${st==="Current"?"current":""}"><div class="phase-head"><button type="button" class="phase-title" data-action="enter" data-value="${esc(p.id)}"><span>${i+1}. ${esc(p.name)} ${elementIcons(p.elements)} <span class="sym-theme-text">${esc(elementLabels(p.elements))}</span></span><small>${esc(p.summary)}</small></button>${st==="Current"?'<span class="current-label">Current</span>':`<select aria-label="Phase Status" data-phase="${esc(p.id)}">${statuses.map(t=>`<option ${st===t?"selected":""}>${t}</option>`).join("")}</select>`}</div></div>`;}).join("");
 const ev=(phase)=>phaseRows(d,"events",phase).map(e=>`<div class="event"><div><b>${esc(e.title)}</b> <span class="muted">· ${esc(triggerLabel(e.trigger,d))}</span><small>${linkText(d,e.text)}</small></div><select aria-label="Event Status" data-event="${esc(e.id)}">${["Pending","Triggered","Postponed","Prevented"].map(t=>`<option ${r.events[e.id]===t?"selected":""}>${t}</option>`).join("")}</select></div>`).join("");
 const counters=phase=>phaseRows(d,"counters",phase).map(c=>{const n=r.counters[c.id],hint=trackerHint(d,c);return `<div class="sym-tracker" title="${esc(hint)}"><b>${esc(c.label)}</b>${btn("counterMinus","−",c.id,n<=c.min?'disabled aria-label="Minimum reached"':'aria-label="Decrease Tracker"')}<span>${n} / ${c.max}</span>${btn("counterPlus","+",c.id,n>=c.max?'disabled aria-label="Maximum reached"':'aria-label="Increase Tracker"')}<span class="sym-tracker-status" style="color:${trackerColor(c,n)}">${esc(trackerLevel(d,c,n))}</span></div>`;}).join("");
 const docSections=(phase,all=false)=>groups.map(k=>details("docs-"+k+"-"+(phase??"overall")+(all?"-all":""),({actors:"Actors and Creatures",items:"Items and Treasure",journals:"Journal Entries and Handouts",tables:"Roll Tables",scenes:"Scenes"})[k],documents(k==="journals"?{...d,journals:(d.journals||[]).filter(j=>!j.generated)}:d,k,phase,all,r))).join("");
 const hasRounds=d.events?.some(e=>e.trigger.kind==="round"),hasMinutes=d.events?.some(e=>e.trigger.kind==="minutes"),hasDays=d.events?.some(e=>e.trigger.kind==="day");
 const combat=hasRounds?`<div class="line">Combat: <select data-field="combat"><option value="">Not Linked</option>${game.combats.contents.map(c=>`<option value="${c.id}" ${r.combatId===c.id?"selected":""}>${esc(c.name||c.scene?.name||c.id)} · Round ${c.round}</option>`).join("")}</select></div>`:"";
 const clocks=combat+(hasMinutes?`<div class="line">Elapsed: ${r.minutes} min ${[5,15,30,60].map(m=>btn("minutes","+"+m+" min",m)).join("")}</div>`:"")+(hasDays?note(r.days+" Elapsed Days · "+r.suspendedDays+" Suspended"):"");
 const current=details("art-"+p.id,"Phase Artwork",p.image&&p.image!==d.image&&safePath(p.image)?`<img class="cover" loading="lazy" src="${esc(p.image)}">`:"")+details("narr-"+p.id,"Read Aloud",`<p class="narration">${esc(p.narration)}</p>${btn("narrate","Send to Chat",p.id)}`,true)+details("guide-"+p.id,"GM Guidance",guidance(d,p.guidance,p.elements),true)+details("obj-"+p.id,"Phase Objectives",phaseRows(d,"objectives",p.id).map(o=>objective(r,o,true)).join(""),true)+details("counter-"+p.id,"Phase-Specific Trackers",counters(p.id),true)+details("events-"+p.id,"Phase Events",ev(p.id),true)+docSections(p.id)+details("phase-notes-"+p.id,"Phase Notes",`<textarea data-field="phaseNotes">${esc(r.phaseNotes?.[p.id]||"")}</textarea>`);
 const liveSections=details("global-counters","Encounter-Specific Trackers",counters(null),true)+details("global-events","Encounter-Wide Events",ev(null),true)+details("global-obj","Encounter-Wide Objectives",phaseRows(d,"objectives",null).map(o=>objective(r,o,true)).join(""),true)+details("clock","Encounter Time and Timers",clocks);
 const overall=docSections(null)+details("scaling","Scaling Guidance",d.scaling?guidance(d,d.scaling,[]):"")+details("resolution","Rewards and Final Consequences",(d.resolutions||[]).map(x=>`<p>${linkText(d,x)}</p>`).join(""))+details("notes","GM Notes",`<textarea data-field="notes">${esc(r.notes)}</textarea>`);
 return `<details class="sec-encounter-master" data-section="active-master" ${(uiState.sections["active-master"]??true)?"open":""}><summary><span>${title(d)}</span><span class="section-controls"><button type="button" data-action="expandEncounter" title="Expand All Encounter Sections" aria-label="Expand All Encounter Sections"><i class="fas fa-angles-down"></i></button><button type="button" data-action="collapseEncounter" title="Collapse All Encounter Sections" aria-label="Collapse All Encounter Sections"><i class="fas fa-angles-up"></i></button></span><div style="flex:1 0 100%;min-width:0">${phaseProgressHTML(r,p.id)}</div></summary><div class="sec-body sec-active-content"><div class="sec-active-scroll"><div class="meta sym-theme-text">${esc(elementLabels(displayElements(d))||d.type)}</div><p class="muted">${esc(r.context.region||d.region)} · ${esc(r.context.habitat||d.habitat)} · ${esc(d.resistance)} · Started Day ${r.context.day}</p>${r.context.region!==s.context.region||r.context.habitat!==s.context.habitat?note("Expedition location has changed; original encounter context is preserved."):""}${details("enc-art","Encounter Artwork",artPath(d.image)?`<img class="cover" loading="lazy" src="${esc(artPath(d.image))}">`:"")}${details("enc-bg","GM Background",guidance(d,d.background,[]))}${details("enc-guide","GM Guidance",guidance(d,"",d.elements))}${liveSections}${details("phases","Narrative Phases",phaseList+`<div class="line centered">${btn("previous","Previous Phase","",i===0?"disabled":"")}${btn("next","Next Phase","",i===d.phases.length-1?'disabled class="primary"':'class="primary"')}</div>`,true)}${details("current-phase","Current Phase — "+p.name,current,true)}${details("overall","Overall Encounter",overall)}</div><div class="line centered sec-active-footer">${btn("suspend","Suspend Encounter")}${btn("complete","Complete Encounter","","class=primary")}${btn("abandon","Abandon Encounter")}</div></div></details>`;
}
function objective(r,o,enabled){return `<label class="objective"><input type="checkbox" data-objective="${esc(o.id)}" ${r.objectives[o.id]?"checked":""} ${enabled?"":"disabled"}> ${esc(o.label)}</label>`;}
function library(s){
 const ids=Object.keys(s.definitions), all=ids.map(id=>s.definitions[id]);
 const statusById=statusIndex(s);const filtered=sortLibrary(all.filter(d=>libraryMatches(d,statusById[d.id],uiState)),statusById);
 return `<div class="counts">${["Available","Suspended","Completed",...(Object.values(statusById).includes("Abandoned")?["Abandoned"]:[])].map(t=>`<button type="button" class="${uiState.filter===t?"selected":""}" data-action="filter" data-value="${t}" aria-pressed="${uiState.filter===t}">${t} <b>${Object.values(statusById).filter(x=>x===t).length}</b></button>`).join("")}</div><div class="line library-tools">${input("search",uiState.search,"Search Encounters…")}${btn("random","Roll Encounter")}<details class="import-menu"><summary>Import</summary><div class="sec-body">${btn("importView","Import Encounter")}<button type="button" data-action="importPackages">Import Packages</button><input hidden type="file" data-field="batch" accept=".zip,application/zip" multiple></div></details></div><div class="line library-filters">${select("region",["",...new Set([...all.map(d=>d.region),...(uiState.region?[uiState.region]:[])])],uiState.region)}${select("habitat",["",...new Set([...all.map(d=>d.habitat),...(uiState.habitat?[uiState.habitat]:[])])],uiState.habitat)}${select("resistance",["",...new Set(all.map(d=>d.resistance))],uiState.resistance)}${btn("context","Use Current Context")}</div>${filtered.map(d=>{const status=statusById[d.id];return `<div class="enc" data-encounter-id="${esc(d.id)}"><div class="enc-head"><span><button class="chevron" type="button" data-action="preview" data-value="${esc(d.id)}" aria-label="Expand Encounter">${uiState.selected===d.id?"▾":"▸"}</button> ${journalTitle(d)} <span class="elements">${elementIcons(displayElements(d))}</span><small class="sym-theme-text">${esc(elementLabels(displayElements(d))||d.type)}</small><small>${esc(d.region)} · ${esc(d.habitat)} · ${esc(d.resistance)}</small></span>${status!=="Available"?`<span class="enc-status ${status.toLowerCase()}">${status}</span>`:""}${status==="Available"||status==="Suspended"?btn("start",status==="Suspended"?"Resume":"Activate",d.id):status==="Active"?btn("tab","Open","Active Encounter"):btn("replay","Replay",d.id)}</div>${uiState.selected===d.id?preview(d):""}</div>`;}).join("")||note("No matching encounters.")}`;
}
function editor(s){return `<div class="line">${btn("kit","Encounter Creation Guide")}${btn("brief","Copy Creation Template")}${btn("new","New Encounter")}<button type="button" data-action="clearEditor" title="Clear Editor" aria-label="Clear Editor"><i class="fas fa-eraser"></i></button></div><label>Editing <select data-field="editId"><option value="">New Encounter</option>${Object.values(s.definitions).map(d=>`<option value="${esc(d.id)}" ${uiState.editId===d.id?"selected":""}>${esc(d.title)}</option>`).join("")}</select></label><textarea rows="12" wrap="soft" data-field="draft" placeholder="Paste SEEF JSON Here">${esc(uiState.draft)}</textarea><div class="line centered"><input type="file" data-field="file" accept=".json,.zip,application/json,application/zip">${btn("validate","Validate & Preview")}${btn("duplicate","Duplicate")}${btn("export","Export JSON")}${btn("package","Export Package")}</div>${uiState.report?`<div class="report">${uiState.report.errors.map(x=>`<p class="error">${esc(x)}</p>`).join("")}${uiState.report.warnings.map(x=>`<p class="warn">${esc(x)}</p>`).join("")}${!uiState.report.errors.length?note("Structure Valid — Review Before Saving")+preview(JSON.parse(uiState.draft),true)+btn("accept",uiState.editId?"Save Changes":"Accept & Add to Library"): ""}${uiState.report.errors.length||uiState.report.warnings.length?btn("copyErrors","Copy Validation Report"):""}</div>`:""}`;}
async function loadEditor(s,id){if(uiState.dirty&&!await confirm("Discard Unsaved Encounter Changes?"))return false;clearPreviewUrls();uiState.pendingAssets=null;uiState.editId=id||null;uiState.draft=id?JSON.stringify(s.definitions[id],null,2):"";uiState.report=null;uiState.dirty=false;return true;}
const historyIcon=(action,icon,label,value="",disabled=false)=>`<button type="button" class="history-icon" data-action="${esc(action)}" data-value="${esc(value)}" title="${esc(label)}" aria-label="${esc(label)}" ${disabled?"disabled":""}><i class="fa-solid fa-${icon}"></i></button>`;
function history(s){
 let archived=[],error=archiveWarning;
 try{archived=visibleArchive(s,archives().list());}catch(e){error=e.message;}
 const current=Object.values(s.runs),resolved=current.filter(isResolved);
 const all=[...current,...(uiState.historyArchived?archived:[])],filtered=sortHistory(all.filter(r=>matchHistory(r,uiState.historyQuery||"")));
 const count=25,last=Math.max(0,Math.ceil(filtered.length/count)-1),page=Math.min(uiState.historyPage||0,last);
 uiState.historyPage=page;
 const archiveIds=new Set(archived.map(r=>r.id));
 const controls=`<div class="history-toolbar"><b>${current.length} current · ${archived.length} archived</b><span class="history-actions">${historyIcon("archiveAll","box-archive","Archive all completed and abandoned encounters","",!resolved.length)}${historyIcon("exportHistory","file-export","Export all current and archived history")}${historyIcon("clearHistory","trash","Delete all current completed and abandoned history","",!resolved.length)}${historyIcon("clearArchives","trash-can","Delete archived history","",!archived.length)}</span><input type="search" data-field="historyQuery" placeholder="Search History…" title="Search encounter history" value="${esc(uiState.historyQuery||"")}"><label class="objective"><input type="checkbox" data-field="historyArchived" ${uiState.historyArchived?"checked":""}> Include Archived</label></div>`;
 return controls+(error?`<p class="warn">${esc(error)}</p>`:"")+filtered.slice(page*count,(page+1)*count).map(r=>{
 const d=r.definition,phase=d.phases.find(p=>p.id===r.phase),completed=Object.values(r.phaseStates).filter(x=>x==="Completed").length,archivedRun=archiveIds.has(r.id),safe=isResolved(r);
 const buttons=r.status==="Active"?historyIcon("tab","arrow-up-right-from-square","View Active Encounter","Active Encounter"):r.status==="Suspended"?historyIcon("start","play","Resume Encounter",r.encounterId):safe?(archivedRun?historyIcon("deleteArchived","trash","Permanently delete archived record",r.id):historyIcon("archiveRun","box-archive","Archive resolved encounter",r.id)+historyIcon("deleteRun","trash","Permanently delete history record",r.id)):"";
 const rows=activityRows(r,recoveryActivity(r,game.journal,game.users));const log=rows.length?activityHTML(rows):"";
 return `<div class="enc"><details data-section="hist-${esc(r.id)}" ${uiState.sections["hist-"+r.id]?"open":""}><summary><span class="history-title">${journalTitle(d)}</span><span class="history-actions"><span class="enc-status ${r.status.toLowerCase()}">${esc(r.status)}${archivedRun?" · Archived":""}</span>${buttons}</span></summary><div class="sec-body"><div class="sec-inline sec-between meta"><span>Started: <b>Day ${r.context.day}</b></span><span>Elapsed: <b>${r.days} Days</b></span><span>Phase: <b>${esc(phase?.name||"—")}</b></span><span>Completed: <b>${completed}/${d.phases.length}</b></span></div>${details("notes-"+r.id,"GM Notes",r.notes?esc(r.notes):"")}${details("outcome-"+r.id,"Outcome",r.outcome?esc(r.outcome):"")}${details("log-"+r.id,"Activity Log",log?((safe&&!archivedRun?'<div class="history-toolbar">'+historyIcon("clearRunLog","trash","Clear this activity log",r.id)+'</div>':"")+log):"",false,rows.length+" Entries")}</div></details></div>`;
 }).join("")+(filtered.length?"":note("No matching encounter history."))+(last?`<div class="history-toolbar">${historyIcon("historyPrev","chevron-left","Previous page","",page===0)}<span>${page+1} / ${last+1}</span>${historyIcon("historyNext","chevron-right","Next page","",page===last)}</div>`:"")+note("When resolved encounter history exceeds 100 records, the oldest 50 are automatically archived.");
}

const REGIONS=["Ambria","Bright Davokar","Wild Davokar","Dark Davokar","Underworld"],HABITATS=["Forest","Water","Wetland","Road","Mountain","Underworld","Mine","Settlement","Ruins","Plains","River","Lake"];
const contextSelect=(k,values,v,locked)=>select(k,["",...new Set([...values,...(v?[v]:[])])],v).replace(">All<",">Not Selected<").replace("<select ",locked?'<select disabled title="Controlled by the Adventure Console" ':"<select ");
function rosterSync(s){
 const live=sourceContext();return !!live&&rostersEqual(live,s.context);
}
function rosterSearchHTML(s,q){
 if(!String(q??"").trim())return "";
 return rosterMatches(game.actors,q,s.context.party,globalThis.canvas?.scene?.tokens?.contents??[]).map(a=>`<div class="sec-roster-row"><a data-action="document" data-value="${esc(a.uuid)}" title="Open Character Sheet: ${esc(a.name)}"><img class="thumb" src="${esc(a.img??"icons/svg/mystery-man.svg")}" alt=""></a><b class="sec-grow" title="${esc(a.name)} · ${esc(a.uuid)}">${esc(a.name)}</b>${btn("rosterAdd","Add",a.id)}</div>`).join("")||note("No matching Actors.");
}
function gmTools(s){
 const locked=timeConnected(s),all=Object.values(s.definitions),adv=game.modules.get(ADVENTURE_ID);
 const status=locked?(rosterSync(s)?"Synchronized":"Out of Sync"):s.preferences.integration&&adv?.active?"Out of Sync":"Standalone";
 const rows=sortRoster(worldActors(game.actors).filter(a=>s.context.party.includes(a.id))).map(a=>{
 const state=s.context.partyStatus?.[a.id]??"Active";
 return `<div class="sec-roster-row"><a data-action="document" data-value="${esc(a.uuid)}" title="Open Character Sheet: ${esc(a.name)}"><img class="thumb" src="${esc(a.img??"icons/svg/mystery-man.svg")}" alt=""></a><b class="sec-grow" title="${esc(a.name)}">${esc(a.name)}</b>${locked?`<span class="sec-roster-status">${esc(state)}</span>`:`<select data-roster-status="${esc(a.id)}" aria-label="Participation status: ${esc(a.name)}">${["Active","Recovering","Absent","Incapacitated","Abomination","Dead"].map(v=>`<option ${v===state?"selected":""}>${v}</option>`).join("")}</select>${btn("rosterRemove","Remove",a.id)}`}</div>`;
 }).join("")||note("No Party Members");
 const exclusions=s.context.autoExclusions??[];const exclusionControls=details("automatic-exclusions","Automatic Party Exclusions",`<div class="sec-inline"><input class="sec-grow" data-exclusion-name placeholder="Actor name or drag &amp; drop token" title="Type an exact Actor name or drop an Actor or scene Token here">${btn("exclusionAdd","+")}</div><div>${exclusions.map(n=>`<div class="sec-roster-row"><span class="sec-grow">${esc(n)}</span>${btn("exclusionRemove","×",n,'aria-label="Remove '+esc(n)+'"')}</div>`).join("")}</div><small>Exclusions apply only to automatic party selection. Saved party rosters are unaffected.</small>`,false,exclusions.length+" Excluded");
 const rosterControls=locked?"":`<div class="sec-roster-editor"><label>Find and Add Character<input type="search" data-roster-search data-roster-drop placeholder="Actor name or drag &amp; drop token" title="Type a name or UUID, or drop an Actor or scene Token here." value="${esc(uiState.rosterSearch??"")}"></label><div data-roster-results>${rosterSearchHTML(s,uiState.rosterSearch)}</div></div>`;
 const roster=details("party","Party Roster",rosterControls+rows+(locked?btn("manageParty","Manage Party in Adventure Console"):btn("rosterAuto","Use Automatic Party")),false,s.context.party.length+" PCs"+(locked?" · "+status:""),status==="Synchronized"?"positive":status==="Out of Sync"?"warning":"");

 return roster+exclusionControls
 +details("items-admin","Item Recovery & Distribution",itemSettingsHTML()+currencySettingsHTML())
  +(adv?.active?details("integration","Adventure Console Integration",`<div class="sec-inline sec-between"><label class="objective" title="Connect to Adventure Console expedition data"><input type="checkbox" data-pref="integration" ${s.preferences.integration?"checked":""}> Enable Integration</label><b class="${locked?"connected":""}">${locked?"Connected":"Standalone"}</b></div>`,false,locked?"Integrated":"Standalone",locked?"positive":""):"")
 +details("display-settings","Display Settings",displaySettingsHTML(ID))
 +details("sound-settings","Sound Settings",soundSettingsHTML(ID))
 +details("maintenance","Reset and Maintenance",`<label class="sec-inline">Duplicate Document Naming ${select("duplicateNaming",["original","encounter","copy"],s.preferences.duplicateNaming||"original")}</label><div class="sec-inline sec-equal">${btn("samples","Repair Content")}${btn("audit","Validate Library")}${btn("actorRebuild","Content Updates")}</div>${btn("refreshJournals","Refresh GM Guides")}<div class="sec-inline"><select class="sec-grow" data-field="resetId" title="${esc(all.find(d=>d.id===uiState.resetId)?.title??"Select Encounter")}"><option value="">Select Encounter</option>${all.map(d=>`<option value="${esc(d.id)}" ${uiState.resetId===d.id?"selected":""}>${esc(d.title)}</option>`).join("")}</select>${btn("resetSelected","Reset Eligibility","",uiState.resetId?"":"disabled")}</div>${btn("resetConsole","Reset Encounter Console","","class='sec-reset-console'")}`)
 +details("docs","Help and Documentation",`<div class="sec-inline sec-equal">${btn("manual","User Manual")}${btn("kit","Encounter Creation Guide")}</div>`,false,installedVersion(ID));
}
function dayControl(s){const linked=timeConnected(s),api=game.modules.get(ADVENTURE_ID)?.api,st=linked?api?.expeditionTimeStatus?.():null,c=countsFor(st??s.context);const blocked=dayBusy()||st?.busy||st?.blocked||linked&&!api?.advanceIntegratedDay;const why=dayBusy()||st?.busy?"Day resolution in progress.":st?.blocked?"Complete pending day or interrupted operation in Adventure Console first.":linked&&!api?.advanceIntegratedDay?"Update Adventure Console to enable shared advancement.":"Advance one Downtime Day"+(linked?" through Adventure Console; resolve applicable daily effects.":".");return '<button type="button" data-action="day" data-value="'+esc(st?.day??s.context.day)+'" title="'+esc(why)+'" '+(blocked?"disabled":"")+'>Advance to Downtime Day '+(c.downtime+1)+'</button>';}
function html(s){const tabs=["Active Encounter","Library","History","Encounter Editor","GM Tools"];const adv=game.modules.get("symbaroum-adventure-console");return `<div class="sec-root ${displayPreferences(ID).themeText?"":"sym-icons-only"} ${uiState.tab==="Active Encounter"?"sec-active-tab":""}"><div class="line"><h2 style="margin-right:auto">Expedition Day ${timeConnected(s)?adv?.api?.expeditionTimeStatus?.()?.day??s.context.day:s.context.day}</h2>${adv?.active?`<button type="button" data-action="integrationSettings" class="sec-integration-icon" title="${timeConnected(s)?"Integrated":"Standalone"} — Adventure Console Integration" aria-label="Integration settings"><i class="fas ${timeConnected(s)?"fa-link connected":"fa-unlink"}"></i></button>`:""}${dayControl(s)}<span class="section-controls"><button type="button" data-action="expandSections" title="Expand All" aria-label="Expand All"><i class="fas fa-angles-down"></i></button><button type="button" data-action="collapseSections" title="Collapse All" aria-label="Collapse All"><i class="fas fa-angles-up"></i></button></span></div><div class="sym-day-counts">${esc(dayText(timeConnected(s)?adv?.api?.expeditionTimeStatus?.()??s.context:s.context))}</div><details data-section="expedition" ${uiState.sections.expedition?"open":""}><summary>Expedition Context<span class="context-summary">${esc(s.context.region||"Unspecified")} · ${esc(s.context.habitat||"Unspecified")} · ${s.context.party.length} PCs</span>${helpIcon("context")}</summary><div class="sec-body"><div class="sym-context-fields">${contextSelect("ctxRegion",[...REGIONS,...Object.values(s.definitions).map(d=>d.region)],s.context.region,timeConnected(s))}${contextSelect("ctxHabitat",s.context.region?[...new Set(Object.values(s.definitions).filter(d=>d.region===s.context.region).map(d=>d.habitat)),...HABITATS]:HABITATS,s.context.habitat,timeConnected(s))}</div></div></details>${pendingMount()}<nav>${tabs.map(t=>(t==="GM Tools"&&s.preferences.reverseLauncher&&(typeof adv?.api?.open==="function"||typeof adv?.api?.launch==="function")?btn("adventure","Adventure Console"):"")+btn("tab",t,t,uiState.tab===t?'class="selected"':"")).join("")}</nav>${s.active&&uiState.tab!=="Active Encounter"?btn("tab","Active: "+s.runs[s.active].definition.title,"Active Encounter",'class="banner"'):""}${({Library:library,"Active Encounter":activeView,"Encounter Editor":editor,History:st=>notesMount()+history(st),"GM Tools":gmTools})[uiState.tab](s)}</div>`;}
async function upgradeOwned(s){
 const res=await fetch(base+"encounters/upgrade-1.1.json");if(!res.ok)throw Error("Missing upgrade metadata");const upgrades=await res.json();const extra=await fetch(base+"encounters/upgrade-1.1.1.json");if(!extra.ok)throw Error("Missing find upgrade metadata");const additions=await extra.json();let changes=0,conflicts=0;for(const d of Object.values(s.definitions)){if(liveEncounter(s,d.id)){conflicts++;continue;}try{const r=await migrateDefinition(d,upgrades[d.id]);changes+=r.changed;conflicts+=r.conflicts;const second=await migrateDefinition(d,additions[d.id]);changes+=second.changed;conflicts+=second.conflicts;}catch(e){conflicts++;ui.notifications.warn(d.title+": "+e.message);}}s.contentRevision="1.1.1";if(conflicts)ui.notifications.warn(conflicts+" encounter content conflicts or errors retained for GM review.");if(changes)ui.notifications.info("Encounter content updated: "+changes+" changes.");
}
async function loadSamples(s){
 let ok=true;const defs=await Promise.all(["bridge","stillroot","caravan"].map(async f=>{const res=await fetch(base+"encounters/"+f+".json");if(!res.ok)throw Error("Missing sample "+f);return res.json();}));
 for(const d of defs){if(validate(d).errors.length)throw Error("Invalid sample "+d.id);const old=s.definitions[d.id];let target=old||d;
 if(old&&["1.0.0","1.1.0"].includes(old.version)){target=clone(old);target.schemaVersion=d.schemaVersion;target.version=d.version;target.code=d.code;target.scaling??=d.scaling;target.image??=d.image;target.elements??=d.elements;for(const k of [...groups,"phases","objectives","events","counters"])for(const x of target[k]||[]){const v=d[k]?.find(y=>y.id===x.id);x.code??=v?.code||`${d.code}-${k.toUpperCase()}-${x.id.toUpperCase()}`;if(v){for(const [key,value] of Object.entries(v))if(x[key]===undefined)x[key]=value;if(k==="actors"&&v.data){x.data??=clone(v.data);x.data.items??=[];for(const item of v.data.items||[])if(!x.data.items.some(i=>i.name===item.name&&i.type===item.type))x.data.items.push(clone(item));const power=x.data.items.find(i=>i.name==="Echo of Debt"&&i.system?.description==="Resolute -5 or suffer 1D4 temporary Corruption.");if(power)power.system=clone(v.data.items.find(i=>i.name==="Echo of Debt").system);x.abilities??=[];for(const name of v.abilities||[])if(!x.abilities.includes(name))x.abilities.push(name);}}}}
 try{await importDocs(target,{repair:true});if(target.version===d.version)await repairSampleDocuments(target);s.definitions[d.id]=target;if(!old)(s.contentSignatures??={})[d.id]=definitionSignature(target);}catch(e){ok=false;s.definitions[d.id]=target;ui.notifications.warn(target.title+": "+e.message);}
 for(const run of Object.values(s.runs).filter(r=>r.encounterId===d.id&&["Active","Suspended"].includes(r.status))){run.definition.elements??=target.elements;for(const k of groups)for(const x of run.definition[k]||[]){const v=target[k]?.find(y=>y.id===x.id);if(v){if(v.uuid)x.uuid=v.uuid;for(const [key,value] of Object.entries(v))if(x[key]===undefined)x[key]=value;}}for(const p of run.definition.phases){p.elements??=target.phases.find(x=>x.id===p.id)?.elements;}}
 }if(ok)s.sampleRevision="0.2.4";
}
async function action(a,v){
 if(a==="day"){
  if(!primary()||dayBusy())return;const snap=read(),linked=timeConnected(snap);
  if(linked){const api=game.modules.get(ADVENTURE_ID)?.api,status=api?.expeditionTimeStatus?.();if(!status||!api.advanceIntegratedDay){ui.notifications.warn("Update Adventure Console to enable shared day advancement.");return;}if(status.busy||status.blocked||status.day!==Number(v))return;await api.advanceIntegratedDay({day:status.day,elapsed:status.elapsed});return;}
  const expected=snap.context.day;if(Number(v)!==expected)return;
  return withDayLock(ID,{day:expected},async()=>{if(!await guardDay(ID))return;await transaction(async (st,_undo,after)=>{if(timeConnected(st)||st.context.day!==expected)return;const c=countsFor(st.context);st.context.dayCounts={...c,downtime:c.downtime+1};const f=dayEvent(st,{id:foundry.utils.randomID(),day:expected+1});if(f.length)await whisper(f.map(x=>x.event.title+": "+x.event.text).join("\n"));});});
 }
 if(a==="integrationSettings"){uiState.tab="GM Tools";uiState.sections.integration=true;render();return;}
 if(a==="clearEditor"){if(!await confirm("Clear the editor? Saved encounters are not changed."))return;clearPreviewUrls();uiState.pendingAssets=null;uiState.editId=null;uiState.draft="";uiState.report=null;uiState.dirty=false;render();return;}

 const s=read(),r=s.runs[s.active];
 if(a==="importPackages"){const root=app?.element?.[0]??app?.element;root?.querySelector?.('[data-field="batch"]')?.click();return;}
 if(a==="expandEncounter"||a==="collapseEncounter"){const master=app?.element?.[0]?.querySelector(".sec-encounter-master");if(master){master.open=true;uiState.sections["active-master"]=true;for(const d of master.querySelectorAll("details[data-section]")){d.open=a==="expandEncounter";uiState.sections[d.dataset.section]=d.open;}}return;}
 if(a==="expandSections"||a==="collapseSections"){const open=a==="expandSections";expandPending(ID,open);for(const d of app?.element?.[0]?.querySelectorAll("details[data-section]")??[]){d.open=open;uiState.sections[d.dataset.section]=open;}return;}
 if(a==="historyPrev"||a==="historyNext"){uiState.historyPage=Math.max(0,(uiState.historyPage||0)+(a==="historyNext"?1:-1));render();return;}
 if(a==="exportHistory"){const current=Object.values(s.runs),archived=visibleArchive(s,archives().list());foundry.utils.saveDataToFile(JSON.stringify({version:1,exportedAt:new Date().toISOString(),current,archived},null,2),"application/json","encounter-history.json");return;}
 if(["archiveRun","archiveAll","clearRunLog","deleteRun","clearHistory","deleteArchived","clearArchives"].includes(a)){
  const resolved=Object.values(s.runs).filter(isResolved).map(x=>x.id);
  const archived=(a==="deleteArchived"||a==="clearArchives")?visibleArchive(s,archives().list()).map(x=>x.id):[];
  const ids=a==="archiveAll"||a==="clearHistory"?resolved:a==="clearArchives"?archived:[v];
  if(!ids.length)return;
  const archive=a==="archiveRun"||a==="archiveAll",log=a==="clearRunLog",deleteArchive=a==="deleteArchived"||a==="clearArchives";
  const warning=archive?"Move "+ids.length+" resolved encounter record(s) to GM-only history archives?":log?"Permanently clear the activity log? The encounter outcome and notes are retained.":"Permanently delete "+ids.length+" "+(deleteArchive?"archived":"current")+" encounter record(s)? Export first if you want a copy. This cannot be undone.";
  if(!await confirm(warning+" Encounter eligibility, active/suspended encounters, awarded items, recovery records and installed content are unchanged."))return;
  await transaction(async st=>{
   if(archive)await archives().archive(st,ids);
   else if(deleteArchive)await archives().deleteArchived(st,ids);
   else{
    if(ids.some(id=>!isResolved(st.runs[id])||st.active===id))throw Error("Only completed or abandoned records may be changed.");
    archives().assertNoPending(ids);
    if(log){st.runs[v].log=[];st.runs[v].logMeta={};st.runs[v].logClearedAt=Date.now();}else for(const id of ids)removeResolvedRun(st,id);
   }
  });
  uiState.historyPage=0;render();return;
 }

 if(a==="resetConsole"){
  if(!primary())throw Error("Only the active GM may reset the console.");
  const archived=archives().list(),count=Object.keys(s.runs).length;
  const yes=await dialog().confirm({window:{title:"Reset Encounter Console"},content:"<p>Reset "+count+" encounter runs and "+archived.length+" archived records? All encounters become Available. Progress, history and repeat restrictions are cleared.</p><p>Installed encounters, party, settings, chat and awarded items remain. "+(timeConnected(s)?"Adventure Console time is unchanged.":"Standalone day resets to 1.")+"</p><p>Export history first if needed. This cannot be undone.</p>",rejectClose:false});
  if(!yes)return;
  await transaction(async st=>{const ids=archives().list().map(x=>x.id);const linked=timeConnected(st);resetConsole(st,linked);await archives().deleteArchived(st,ids);if(!linked)await archiveSessionNotes(ID);});
  uiState.historyPage=0;uiState.viewPhase=null;uiState.selected=null;uiState.resetId="";render();return;
 }
 if(a==="resetSelected"){if(uiState.resetId)return action("reset",uiState.resetId);return;}
 if(["tab","filter","preview","viewPhase","context","importView","random","validate","brief","kit","copyErrors","export","duplicate","new","package"].includes(a)){
 if(a==="tab"){if(v==="Encounter Editor"){const id=uiState.tab==="Active Encounter"?r?.encounterId:uiState.selected||r?.encounterId;if(id&&id!==uiState.editId&&!await loadEditor(s,id))return;}uiState.tab=v;}
 if(a==="filter"){uiState.filter=uiState.tab==="Library"&&uiState.filter===v?"":v;uiState.tab="Library";uiState.selected=null;}
 if(a==="preview")uiState.selected=uiState.selected===v?null:v;
 if(a==="viewPhase")uiState.viewPhase=uiState.viewPhase===v?"__closed":v;
 if(a==="context"){uiState.followContext=true;uiState.region=s.context.region;uiState.habitat=s.context.habitat;}
 if(a==="importView"||a==="new"){if(!await loadEditor(s,null))return;uiState.tab="Encounter Editor";}
 if(a==="random"){const index=statusIndex(s);const pool=Object.values(s.definitions).filter(d=>libraryMatches(d,index[d.id],{...uiState,filter:"Available"}));if(pool.length){uiState.selected=pool[Math.floor(Math.random()*pool.length)].id;uiState.filter="";uiState.scrollTo=uiState.selected;}else ui.notifications.warn("No eligible encounters.");}
 if(a==="validate"){try{const draft=JSON.parse(uiState.draft);uiState.report=validate(draft);const missing=missingPackageAssets(draft,uiState.pendingAssets||new Map());if(missing.length)uiState.report.warnings.push("Relative artwork requires the matching ZIP: "+missing.join(", "));}catch(e){uiState.report={errors:[e.message],warnings:[]};}}
 if(a==="brief"){await navigator.clipboard.writeText(await (await fetch(base+"docs/CREATION-BRIEF.md")).text());ui.notifications.info("Creation brief copied.");}
 if(a==="kit")window.open(base+"docs/creation-kit.html","_blank","noopener");
 if(a==="copyErrors")await navigator.clipboard.writeText(JSON.stringify(uiState.report,null,2));
 if(a==="export"){const d=await snapshot(JSON.parse(uiState.draft));const result=validate(d);if(result.errors.length)throw Error("Validate before export.");foundry.utils.saveDataToFile(JSON.stringify(d,null,2),"application/json",d.id+".json");}
 if(a==="package"){const d=await snapshot(JSON.parse(uiState.draft));const zip=await buildPackage(d);const url=URL.createObjectURL(new Blob([zip],{type:"application/zip"}));const a=document.createElement("a");a.href=url;a.download=d.id+".zip";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 if(a==="duplicate"){const d=JSON.parse(uiState.draft),choice=await dialog().wait({window:{title:"Duplicate Encounter"},content:`<label>Encounter Title <input name="title" value="${esc(d.title+" (Copy)")}"></label><label>Document Naming <select name="naming" title="Name duplicated documents">${Object.entries(duplicateLabels).map(([v,l])=>`<option value="${v}" ${v===(s.preferences.duplicateNaming??"original")?"selected":""}>${l}</option>`).join("")}</select></label>`,buttons:[{action:"ok",label:"Duplicate",default:true,callback:(_e,b)=>({title:b.form.elements.title.value.trim(),naming:b.form.elements.naming.value})},{action:"cancel",label:"Cancel",callback:()=>null}],rejectClose:false});if(!choice?.title)return;const copy=await duplicateDefinition(d,"custom-"+foundry.utils.randomID(),choice.title,choice.naming);let created=[];try{await transaction(async st=>{created=await importDocs(copy);await remapDocuments(copy,d);st.definitions[copy.id]=copy;});}catch(e){for(const doc of created.reverse())try{await doc.delete();}catch{}throw e;}uiState.dirty=false;await loadEditor(read(),copy.id);}
 render();return;
 }
 if(a==="rosterAuto"){if(timeConnected(s))return;if(!await dialog().confirm({window:{title:"Use Automatic Party?"},content:previewHTML(rosterPreview(game.actors,assignedActors(),s.context.autoExclusions??[],s.context.party),esc),rejectClose:false}))return;}
 if(["exclusionAdd","exclusionRemove"].includes(a)){const value=a==="exclusionAdd"?(v||app?.element?.[0]?.querySelector("[data-exclusion-name]")?.value):v;if(!String(value??"").trim())return;if(timeConnected(s)){const api=game.modules.get(ADVENTURE_ID)?.api;if(!api?.editAutomaticExclusion)throw Error("Update Adventure Console to edit linked exclusions here.");await api.editAutomaticExclusion(value,a==="exclusionRemove");return transaction(syncContext);}return transaction(st=>{st.context.autoExclusions=exclusionEdit(st.context.autoExclusions,value,a==="exclusionRemove");refreshAutomatic(st);});}
 if(["rosterAdd","rosterRemove","rosterAuto"].includes(a)){return transaction(st=>{if(timeConnected(st))throw Error("Manage the synchronized roster in Adventure Console.");editRoster(st.context,({rosterAdd:"add",rosterRemove:"remove",rosterAuto:"auto"})[a],v,game.actors,assignedActors());});}
 if(a==="manageParty"){const api=game.modules.get(ADVENTURE_ID)?.api;if(api?.openPartyRoster)await api.openPartyRoster();else if(api?.launch)await api.launch();return;}
 if(a==="adventure"){const api=game.modules.get("symbaroum-adventure-console")?.api;if(typeof api?.open==="function")api.open();else if(typeof api?.launch==="function")api.launch();return;}
 if(a==="document"||a==="rollTable"){const doc=await fromUuid(v);if(!doc)throw Error("Document unavailable");if(a==="document"){if(doc.documentName==="JournalEntryPage")doc.parent.sheet.render(true,{pageId:doc.id});else doc.sheet.render(true);}else if(r)await transaction(async st=>{const run=st.runs[st.active];run.activityDay=st.context.day;const drawn=await doc.draw(privateTableDrawOptions());recordRoll(run,doc,drawn);await emit(run,[]);});else {const drawn=await doc.draw(privateTableDrawOptions());const result=Array.from(drawn?.results??[]).map(x=>x.name||x.text||"Result").join(" · ");await ChatMessage.create({whisper:game.users.filter(u=>u.isGM).map(u=>u.id),...consolePrivateRolls(compactCard("Result",doc.name,esc(result),{color:"#45596c"}),drawn?.roll)});}return;}
 if(a==="find"){await transaction(async st=>{const run=st.runs[st.active],t=run?.definition.tables?.find(x=>x.id===v);if(!t||!canFind(run,t))throw Error("That find is not available.");const doc=await fromUuid(t.uuid);if(!doc)throw Error("Roll table unavailable");const drawn=await doc.draw(privateTableDrawOptions());run.activityDay=st.context.day;markFind(run,t);recordRoll(run,doc,drawn);await emit(run,[]);});return;}
 if(a==="awardCurrency"||a==="removeCurrency")return recovery.awardCurrency(ID,a==="removeCurrency"?"remove":"award");
 if(a==="itemDistribution")return recovery.chooseMode();
 
 if(a==="revealItem"){const x=r?.definition.items?.find(i=>i.id===v);
   if(!x?.uuid||r.status!=="Active"||(x.phases?.length&&!x.phases.includes(r.phase)))throw Error("Item is not available in the current phase.");
   const old=recovery.findRecord(ID,r.id+":"+x.id);if(old)return recovery.review(ID,old.id);
   const quantity=Number(await ask("Reveal "+x.name+" — quantity","1"));if(!quantity)return;
   if(!Number.isSafeInteger(quantity)||quantity<1||quantity>100)throw Error("Quantity must be 1–100.");
   await recovery.reveal(ID,{key:r.id+":"+x.id,uuid:x.uuid,quantity,privateFind:true,batchScope:r.id,category:x.rewardClass??"Item",description:x.description??"",context:r.definition.title+" · "+r.definition.phases.find(p=>p.id===r.phase)?.name});
   ui.notifications.info("Recovery card available in chat; source Item stays hidden.");render();return;
 }
 if(a==="narrate"){const p=r.definition.phases.find(p=>p.id===v);if(p)await ChatMessage.create({content:compactCard("Read Aloud","Scene Description",'<i>'+esc(p.narration)+"</i>",{art:safePath(p.image)?p.image:"",color:"#45596c"})});return;}
 if(a==="accept"){const d=correctCollectionDefinition(JSON.parse(uiState.draft));const report=validate(d);if(report.errors.length)throw Error("Resolve Validation Errors First");const missing=missingPackageAssets(d,uiState.pendingAssets||new Map());if(missing.length)throw Error("Import the self-contained ZIP to install artwork: "+missing.join(", "));if(s.definitions[d.id]&&uiState.editId!==d.id)throw Error("ID Exists — Duplicate to Create a New Encounter");await transaction(async st=>{if(uiState.pendingAssets){await uploadAssets(d,uiState.pendingAssets);clearPreviewUrls();uiState.pendingAssets=null;}const source=clone(d);for(const k of groups)for(const x of source[k]||[])if(x.sourceUuid)x.uuid=x.sourceUuid;normalizeActionData(d);const created=await importDocs(d);try{await remapDocuments(d,source);for(const k of groups)for(const x of d[k]||[])delete x.sourceUuid;if(!st.definitions[d.id])(st.contentSignatures??={})[d.id]=definitionSignature(d);st.definitions[d.id]=d;st.history.push("Saved "+d.title);}catch(e){for(const doc of created.reverse())await doc.delete();throw e;}});uiState.report=null;uiState.dirty=false;uiState.editId=d.id;uiState.draft=JSON.stringify(read().definitions[d.id],null,2);render();return;}
 if(a==="refreshJournals"){
  if(!await dialog().confirm({window:{title:"Refresh GM Guides"},position:{width:440},content:"<p>Sort and improve managed GM Guides for installed encounters. Appended notes are preserved; edited or ambiguous pages are retained. Active and suspended encounters are skipped.</p>",rejectClose:false}))return;
  const results=[];const progress=document.createElement("dialog");progress.className="sec-import-progress";progress.innerHTML="<h3>Refreshing GM Guides</h3><progress></progress><p></p>";document.body.append(progress);progress.showModal();
  try{await transaction(async st=>{const defs=Object.values(st.definitions);progress.querySelector("progress").max=defs.length;for(const d of defs){progress.querySelector("p").textContent=d.title;await new Promise(requestAnimationFrame);try{const old=await applyInstalledErrata(st,d);results.push(await refreshEncounterJournals(st,st.definitions[d.id],{previous:old}));}catch(e){results.push({status:"Failed",name:d.title,reason:e.message});}progress.querySelector("progress").value=results.length;}});}finally{progress.close();progress.remove();}
  await ChatMessage.create({whisper:game.users.filter(u=>u.isGM).map(u=>u.id),content:importSummaryHTML(results,results.length).replace("Import Summary","GM Guide Refresh").replace("Packages Selected","Encounters Reviewed")});return;
 }
 if(a==="audit"){const issues=Object.values(s.definitions).flatMap(d=>validate(d).errors.map(e=>d.title+": "+e));for(const d of Object.values(s.definitions))for(const k of ["actors","items","journals","tables","scenes"])for(const x of d[k]||[])if(x.uuid&&!await fromUuid(x.uuid))issues.push(d.title+": missing "+x.name);await whisper(issues.join("\n")||"Library validation passed.");return;}
 if(a==="manual"){const root=await ensureStateFolder(stateDoc);const res=await fetch(base+"docs/user-manual.html");if(!res.ok)throw Error("Manual file unavailable");const content=await res.text();let doc=game.journal.find(j=>j.getFlag(ID,"manual")===true);if(!doc)doc=await JournalEntry.create({name:"Encounter Console User Manual",folder:root.id,ownership:{default:0},flags:{[ID]:{manual:true}},pages:[{name:"GM Handbook",type:"text",text:{format:1,content}}]});else if(doc.pages?.contents?.[0]?.text?.content!==content)await doc.pages.contents[0].update({"text.content":content});if(v&&/^[A-Za-z-]+$/.test(v)){const chapter=v==="pending"?"Pending-Actions":v;const res=await fetch(base+"docs/help/"+chapter+".html");if(res.ok){const content=await res.text(),name=chapter.replaceAll("-"," ");let page=doc.pages.find(p=>p.name===name);if(!page)[page]=await doc.createEmbeddedDocuments("JournalEntryPage",[{name,type:"text",text:{format:1,content},sort:100000}]);else if(page.text.content!==content)await page.update({"text.content":content});doc.sheet.render(true,{pageId:page.id});return;}}doc.sheet.render(true);return;}
 if(["complete","abandon","reset"].includes(a)&&!await confirm(a==="reset"?"Reset eligibility? History and character sheets are unchanged.": "Resolve this encounter?"))return;
 const soundEvent=await mutate(async st=>{const run=st.runs[st.active];if(run)run.activityDay=st.context.day;
 if(a==="start"||a==="replay"){const d=st.definitions[v];if(a==="replay"){if(!await confirm("Start a New Run? Previous History Is Preserved."))return;reset(st,v);}if(st.active){if(!await confirm("Suspend the current encounter?"))return;const old=closeRun(st,"Suspended");await lifecycle(old,"Encounter Suspended");}if(!Object.values(st.runs).some(r=>r.encounterId===v&&r.status==="Suspended"))await importDocs(d);const wasSuspended=Object.values(st.runs).some(r=>r.encounterId===v&&r.status==="Suspended");const nr=start(st,v);if(wasSuspended)await lifecycle(nr,"Encounter Resumed");else nr.initialCardPhase=nr.phase;uiState.tab="Active Encounter";uiState.viewPhase=null;await emit(nr,evaluate(nr));return wasSuspended?null:"encounterStarted";}
 if(a==="actorRebuild"){
  const res=await fetch(base+"encounters/actor-rebuild-v1.json");if(!res.ok)throw Error("Missing actor rebuild metadata");
  const plan=await planActorRebuild(st,await res.json());
  const accepted=await dialog().confirm({window:{title:"Content Updates — Actors & Journals"},content:rebuildPreview(plan),rejectClose:false});
  if(accepted&&plan.plans.length){const result=await applyActorRebuild(plan);ui.notifications.info(result.updated+" encounters rebuilt; "+plan.skipped.length+" skipped.");if(result.failed.length)ui.notifications.warn(result.failed.join("; "));}
  return;
 }
 if(a==="samples"){const progress=document.createElement("dialog");progress.className="sec-import-progress";progress.innerHTML='<h3>Repair Content</h3><progress max="'+(2+Object.values(st.definitions).filter(x=>!["ee-001-bridge","ee-002-stillroot","ee-003-caravan"].includes(x.id)).length)+'" value="0"></progress><p>Checking managed content…</p>';document.body.append(progress);progress.showModal();progress.addEventListener("cancel",e=>e.preventDefault());let done=0;const step=name=>{progress.querySelector("progress").value=++done;progress.querySelector("p").textContent=name;};try{await migrateItemHierarchy(ID);await organizeJournals(ID);await migratePrivateRecords(ID);await ensureLauncher(ID);await upgradeOwned(st);step("Repairing bundled encounters");await ensureStateFolder(stateDoc);await loadSamples(st);await initializeCurrency();step("Checking imported encounters");for(const d of Object.values(st.definitions).filter(x=>!["ee-001-bridge","ee-002-stillroot","ee-003-caravan"].includes(x.id)))try{await importDocs(d,{repair:true});step(d.title);}catch(e){step(d.title+" — Error");ui.notifications.warn(d.title+": "+e.message);}}finally{progress.close();progress.remove();}return;}
 if(a==="reset"){reset(st,v);return;}

 if(!run)return;
 if(a==="suspend"||a==="complete"||a==="abandon"){const outcome=a==="complete"?await ask("Outcome and Consequences","Successful"):a==="abandon"?"Abandoned":"";if(outcome===null)return;closeRun(st,a==="suspend"?"Suspended":a==="complete"?"Completed":"Abandoned",outcome);await lifecycle(run,a==="suspend"?"Encounter Suspended":a==="complete"?"Encounter Completed":"Encounter Abandoned");uiState.tab=a==="suspend"?"Library":"History";return a==="complete"?"encounterCompleted":null;}
 if(["previous","next","enter"].includes(a)){const i=run.definition.phases.findIndex(p=>p.id===run.phase);const target=a==="enter"?v:run.definition.phases[i+(a==="next"?1:-1)]?.id;if(target){const previous=run.phase;enter(run,target,{complete:a==="next"});if(previous!==target)await emit(run,[],previous);uiState.viewPhase=target;uiState.sections["current-phase"]=true;}}
 if(a==="minutes")run.minutes+=Number(v);
 if(a==="chatTracker"){const [runId,phase,counter,delta]=JSON.parse(v);if(!phaseTrackerAllowed(run,runId,phase,counter)||![-1,1].includes(delta))throw Error("This tracker is no longer part of the active phase.");setTracker(run,counter,run.counters[counter]+delta);}
 if(a==="counterMinus"||a==="counterPlus")setTracker(run,v,run.counters[v]+(a==="counterPlus"?1:-1));
 await emit(run,evaluate(run));
 });
 // Lifecycle cues are emitted from the committed state diff.
}
async function change(el){const k=el.dataset.field,v=el.value;
 if(k==="historyQuery"||k==="historyArchived"){uiState[k]=k==="historyArchived"?el.checked:v;uiState.historyPage=0;render();return;}
 if(k==="batch"){
 const files=Array.from(el.files||[]);el.value="";if(!files.length||batchBusy)return;if(!primary())throw Error("Import packages from the primary connected GM session.");if(files.length>43)throw Error("Select up to 43 packages at once.");
 batchBusy=true;const results=[];let progress=null;
 try{
  const selection=await dialog().wait(importChoiceOptions("Import Encounter Packages",importChoiceHTML(files.length)));if(!selection)return;let mode=selection.mode;
  progress=document.createElement("dialog");progress.className="sec-import-progress";progress.innerHTML='<h3>Importing Encounter Packages</h3><progress max="'+files.length+'" value="0"></progress><p class="import-count"></p><p class="import-current"></p>';document.body.append(progress);progress.showModal();progress.addEventListener("cancel",e=>e.preventDefault());
  const count=t=>results.filter(x=>x.status===t).length;
  const update=name=>{progress.querySelector("progress").value=results.length;progress.querySelector(".import-count").textContent=results.length+" of "+files.length+" · "+["Imported","Updated","Skipped","Conflict","Failed"].map(t=>count(t)+" "+t).join(" · ");progress.querySelector(".import-current").textContent=name;};
  let cancelled=false;
  for(const f of files){update(f.name);await new Promise(requestAnimationFrame);let name=f.name,created=[];
   try{
    if(f.size>40*1024*1024)throw Error("Package Too Large");
    const bytes=new Uint8Array(await f.arrayBuffer()),fingerprint=crc32(bytes).toString(16)+":"+bytes.length;const {d:raw,entries}=await unpackPackage(bytes);let d=correctCollectionDefinition(raw);name=d.title;
    const report=validate(d);if(report.errors.length)throw Error(report.errors.join("; "));
    const existing=read().definitions[d.id];let choice=mode;
    if(existing&&choice!=="copy"&&choice!=="skip"&&packageAlreadyCurrent(read(),d,fingerprint)){results.push({status:"Skipped",name,reason:"Already current"});continue;}
    if(existing&&choice==="ask"){
     progress.close();const pick=await dialog().wait(importChoiceOptions("Encounter Already Exists",importChoiceHTML(files.length,{existing,incoming:d,index:results.length+1}),true));progress.showModal();
     if(!pick){cancelled=true;break;}choice=pick.mode;if(pick.remaining)mode=choice;

    }
    if(existing&&choice==="skip"){results.push({status:"Skipped",name,reason:"GM Selected — existing ID"});continue;}
    if(existing&&choice==="copy"){d=incomingCopy(d,"custom-"+foundry.utils.randomID());name=d.title;}
    if(existing&&["overwrite","revision","replace"].includes(choice)){
     if(liveEncounter(read(),d.id)){const active=Object.values(read().runs).some(r=>r.encounterId===d.id&&r.status==="Active");results.push({status:"Skipped",name,reason:active?"Active":"Suspended"});continue;}
     if(choice==="revision"||choice==="replace"){
      normalizeActionData(d);
      await transaction(async(st,registerRollback,registerCommit)=>{await installPackageRevision(st,d,{revision:foundry.utils.randomID(),fingerprint,archivePrevious:choice==="revision",registerRollback,registerCommit,upload:next=>uploadAssets(next,entries,{revision:"update-"+foundry.utils.randomID()})});});
      results.push({status:"Updated",name,reason:choice==="revision"?"Previous revision archived":"Replaced without archive"});continue;
     }
     let allowLegacy=false;
     if(!read().contentSignatures?.[d.id]){
      const known=await fetch(base+"encounters/previous-content-signatures.json").then(r=>r.ok?r.json():{}).catch(()=>({}));
      const sampleBaselines=await fetch(base+"encounters/sample-content-signatures.json").then(r=>r.ok?r.json():{}).catch(()=>({}));
      allowLegacy=known[d.id]===definitionSignature(read().definitions[d.id])||legacyBaselineMatches(read().definitions[d.id],sampleBaselines);
      if(!allowLegacy&&mode!=="ask"){results.push({status:"Skipped",name,reason:"Review Required — legacy definition"});continue;}
      if(!allowLegacy){progress.close();allowLegacy=await dialog().confirm({window:{title:"Review Legacy Encounter"},content:"<p>"+esc(name)+" predates managed import baselines. Changed live documents are protected, but prior definition-only edits cannot be automatically distinguished. Confirm only if you have reviewed the existing definition.</p>",rejectClose:false});progress.showModal();}
      if(!allowLegacy){results.push({status:"Skipped",name,reason:"GM Selected — legacy review declined"});continue;}
     }
     normalizeActionData(d);
     let conflict;
     await transaction(async st=>{const plan=await planPackageUpdate(st,d,{allowLegacy});if(plan.conflicts.length){conflict=plan.conflicts.join("; ");return;}await applyPackageUpdate(st,plan);(st.importFingerprints??={})[d.id]=fingerprint;});
     results.push(conflict?{status:conflict==="Active or suspended encounter"?"Skipped":"Conflict",name,reason:conflict}:{status:"Updated",name});continue;
    }
    normalizeActionData(d);
    await transaction(async(st,registerRollback)=>{if(st.definitions[d.id])throw Error("ID Already Exists");await installPackageRevision(st,d,{revision:foundry.utils.randomID(),fingerprint,registerRollback,upload:next=>uploadAssets(next,entries,{revision:"update-"+foundry.utils.randomID()})});});results.push({status:"Imported",name});
   }catch(e){for(const doc of created.reverse())try{await doc.delete()}catch{}results.push({status:"Failed",name,reason:e.message});}
  }update(cancelled?"Cancelled":"Complete");
  await ChatMessage.create({whisper:game.users.filter(u=>u.isGM).map(u=>u.id),content:importSummaryHTML(results,files.length)});
 }finally{progress?.close();progress?.remove();batchBusy=false;render();}
 return;
 }


 if(k==="file"){const f=el.files[0];if(f){if(uiState.dirty&&!await confirm("Discard Unsaved Encounter Changes?"))return;clearPreviewUrls();uiState.pendingAssets=null;if(f.name.toLowerCase().endsWith(".zip")){if(f.size>40*1024*1024)throw Error("Package Too Large");const {d,entries}=await unpackPackage(new Uint8Array(await f.arrayBuffer()));const report=validate(d);if(report.errors.length)throw Error(report.errors.join("; "));uiState.pendingAssets=entries;uiState.draft=JSON.stringify(d,null,2);}else{if(f.size>2e6)throw Error("JSON Exceeds 2 MB");uiState.draft=await f.text();}uiState.editId=null;uiState.dirty=true;uiState.report=null;render();}return;}
 if(k==="resetId"){uiState.resetId=v;render();return;}
 if(k==="editId"){await loadEditor(read(),v);render();return;}
 if(k==="draft"){uiState.draft=v;uiState.dirty=true;uiState.report=null;return;}
 if(["search","region","habitat","resistance"].includes(k)){if(k==="region"||k==="habitat")uiState.followContext=false;uiState[k]=v;render();return;}
 await mutate(async s=>{const r=s.runs[s.active];if(timeConnected(s)&&(k==="ctxRegion"||k==="ctxHabitat"||el.dataset.party||el.dataset.rosterStatus))return;if(k==="duplicateNaming")s.preferences.duplicateNaming=v;if(k==="ctxRegion"){s.context.region=v;if(s.context.habitat&&!Object.values(s.definitions).some(d=>d.region===v&&d.habitat===s.context.habitat))s.context.habitat="";}if(k==="ctxHabitat")s.context.habitat=v;
 if(el.dataset.pref==="integration"){if(el.checked&&!timeConnected(s))saveStandalone(s);s.preferences.integration=el.checked;s.adventureClock=null;if(el.checked)await syncContext(s);else{s.context.partyMode="saved";saveStandalone(s);}return;}
 if(el.dataset.rosterStatus){editRoster(s.context,"status",el.dataset.rosterStatus,game.actors,assignedActors(),v);return;}
 if(!r)return;
 if(k==="notes")r.notes=v;if(k==="phaseNotes"){r.phaseNotes??={};r.phaseNotes[r.phase]=v;}
 if(k==="combat"){r.combatId=v||null;r.round=game.combats.get(v)?.round||0;}
 r.activityDay=s.context.day;if(el.dataset.objective)setObjective(r,el.dataset.objective,el.checked);
 if(el.dataset.phase){setPhaseStatus(r,el.dataset.phase,v);if(v==="Current"){uiState.viewPhase=el.dataset.phase;uiState.sections["current-phase"]=true;}}
 if(el.dataset.event){const id=el.dataset.event;if(v==="Triggered"){const e=fire(r,id,true);if(e)await emit(r,[e]);}else if(r.events[id]==="Triggered")throw Error("Triggered events cannot be rearmed.");else if(r.events[id]!==v){r.events[id]=v;logAction(r,"Event "+v+" — "+(r.definition.events.find(x=>x.id===id)?.title??id));}}
 await emit(r,evaluate(r));
 });}
function saveView(){writeUI(ID,"view",{tab:uiState.tab,sections:uiState.sections,filter:uiState.filter,region:uiState.region,habitat:uiState.habitat,resistance:uiState.resistance,historyArchived:!!uiState.historyArchived});}
function bind(root){bindSessionNotes(root,ID,{scope:()=>notesScope(ID,timeConnected()),day:()=>read().context.day,help:()=>action("manual","Session-Notes")});for(const b of root.querySelectorAll("button:disabled"))unavailableReason(b,b.title?"Unavailable — "+b.title:"Unavailable in the current state.");bindPendingActions(root,ID,{help:()=>action("manual","pending")});bindCardSettings(root);bindItemSettings(root,ID);bindCurrencySettings(root,ID);bindSoundSettings(root);bindArtwork(root);standardizeActionIcons(root);bindDisplaySettings(root,ID,{change:()=>render(),reset:()=>{uiState.sections={};uiState.tab=read().active?"Active Encounter":"Library";resetCardDisplay(ID);saveView();windowMemory?.reset();render();}});root.addEventListener("click",e=>{const b=e.target.closest("[data-action]");if(b&&!b.disabled){e.preventDefault();e.stopPropagation();action(b.dataset.action,b.dataset.value).catch(e=>ui.notifications.error(e.message)).finally(saveView);}});root.addEventListener("input",e=>{if(e.target.matches("[data-roster-search]")){uiState.rosterSearch=e.target.value;root.querySelector("[data-roster-results]").innerHTML=rosterSearchHTML(read(),e.target.value);return;}if(e.target.dataset.field==="draft"){uiState.draft=e.target.value;uiState.dirty=true;uiState.report=null;root.querySelector(".report")?.remove();}});root.addEventListener("change",e=>{if(!e.target.matches("[data-roster-search]"))change(e.target).catch(e=>ui.notifications.error(e.message));});for(const [selector,exclusion] of [["[data-roster-search]",false],["[data-exclusion-name]",true]]){const drop=root.querySelector(selector);if(!drop)continue;drop.addEventListener("dragover",e=>e.preventDefault());drop.addEventListener("drop",async e=>{e.preventDefault();e.stopPropagation();try{const actor=await droppedWorldActor(JSON.parse(e.dataTransfer.getData("text/plain")),game.actors,fromUuid);await action(exclusion?"exclusionAdd":"rosterAdd",exclusion?actor.name:actor.id);drop.value="";if(!exclusion)uiState.rosterSearch="";}catch(err){ui.notifications.error(err.message);}});drop.addEventListener("keydown",async e=>{if(e.key!=="Enter")return;e.preventDefault();try{if(exclusion){await action("exclusionAdd",drop.value);drop.value="";return;}const matches=rosterMatches(game.actors,drop.value,read().context.party,globalThis.canvas?.scene?.tokens?.contents??[]),q=drop.value.trim().toLowerCase(),exact=matches.filter(a=>[a.name.toLowerCase(),a.uuid.toLowerCase()].includes(q)),choices=exact.length?exact:matches;if(choices.length===1){uiState.rosterSearch="";await action("rosterAdd",choices[0].id);}}catch(err){ui.notifications.error(err.message);}});}root.querySelectorAll("details[data-section]").forEach(d=>d.addEventListener("toggle",()=>{uiState.sections[d.dataset.section]=d.open;saveView();}));root.addEventListener("dragstart",e=>{const row=e.target.closest("[data-uuid]");if(row){e.stopPropagation();const uuid=row.dataset.uuid,type=row.dataset.docType;const payload=dragPayload(uuid,type);e.dataTransfer.setData("text/plain",JSON.stringify(payload));e.dataTransfer.effectAllowed="copy";}},true);}
registerPendingSource(ID);
registerPendingProvider("encounter-events",()=>{
 if(!stateDoc||!game.user?.isGM)return [];
 const s=read(),r=s.runs[s.active];if(r?.status!=="Active")return [];
 return Object.entries(r.eventReview??{}).filter(([id,v])=>v.status==="Pending").flatMap(([id,v])=>{
  const e=r.definition.events.find(x=>x.id===id);if(!e)return [];
  const phase=r.definition.phases.find(p=>p.id===v.phase);
  const settle=decision=>transaction(st=>{const live=st.runs[r.id];live.activityDay=st.context.day;resolveEventReview(live,id,decision);});
  return [{id:ID+":event:"+r.id+":"+id,source:ID,wait:"gm",category:"Encounter Events",label:"Party — "+e.title,
   detail:r.definition.title+" · "+(phase?.name??"Encounter-wide"),
   review:{context:r.definition.title+" · "+(phase?.name??"Encounter-wide"),trigger:triggerLabel(e.trigger,r.definition),text:e.text},
   actions:{review:()=>{},resolve:()=>settle("Resolved"),defer:()=>{},dismiss:()=>settle("Dismissed"),open:async()=>{uiState.tab="Active Encounter";uiState.viewPhase=v.phase;await game.modules.get(ID)?.api?.open?.();render();}}
  }];
 });
});
registerCards();registerValuation();
Hooks.on("renderChatMessageHTML",(msg,html)=>{if(!game.user.isGM||!msg.author?.isGM)return;const root=html?.[0]??html;for(const b of root.querySelectorAll?.("[data-sec-phase-tracker]")??[]){const st=read(),run=st.runs[st.active];if(!phaseTrackerAllowed(run,b.dataset.run,b.dataset.phase,b.dataset.secPhaseTracker))b.disabled=true;b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();action("chatTracker",JSON.stringify([b.dataset.run,b.dataset.phase,b.dataset.secPhaseTracker,Number(b.dataset.delta)])).catch(err=>ui.notifications.error(err.message));});}if(!root.querySelector?.('[data-sec-chat-link][title="Open Encounter Journal"]')){const phase=msg.getFlag(ID,"phaseCard");const run=phase&&Object.values(read().runs??{}).find(r=>phase.startsWith(r.id+":"));const header=root.querySelector?.('[data-sym-root] summary');if(run&&header)header.insertAdjacentHTML("beforeend",journalIcon(run.definition));}for(const a of root.querySelectorAll?.("[data-sec-chat-link]")||[]){a.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();action("document",a.dataset.value).catch(err=>ui.notifications.error(err.message));});a.addEventListener("dragstart",e=>{e.stopPropagation();const uuid=a.dataset.uuid,type=a.dataset.docType;e.dataTransfer.setData("text/plain",JSON.stringify(dragPayload(uuid,type)));});}});
registerRecovery(ID,{activityDay:()=>read().context.day,recoveryScope:()=>read().active??null,roster:()=>read().context.party.map(id=>game.actors.get(id)).filter(Boolean),sourceReward:uuid=>{const s=read(),r=s.runs[s.active],x=r?.definition.items?.find(x=>x.uuid===uuid&&(!x.phases?.length||x.phases.includes(r.phase)));return r?.status==="Active"&&x?{key:r.id+":"+x.id,uuid,quantity:1,privateFind:true,batchScope:r.id,category:x.rewardClass??"Item",description:x.description??"",context:r.definition.title+" · "+r.definition.phases.find(p=>p.id===r.phase)?.name}:null;}});
Hooks.once("init",()=>{game.settings.register(ID,"view",{scope:"client",config:false,type:Object,default:{}});});
Hooks.on("updateJournalEntry",(doc)=>{if(doc.id===stateDoc?.id){stateDoc=doc;invalidate();render();Hooks.callAll?.("symbaroumActiveEncounterChanged");}});
Hooks.on("symbaroumDayBusyChanged",()=>{const root=app?.element?.[0];const b=root?.querySelector?.('[data-action="day"]');if(b){const s=read(),tmp=document.createElement("div");tmp.innerHTML=dayControl(s);const n=tmp.firstElementChild;b.disabled=n.disabled;b.title=n.title;b.textContent=n.textContent;}});
Hooks.on("createJournalEntry",(doc)=>{if(game.user?.isGM&&doc.getFlag(ID,"store")===true){stateDoc=doc;invalidate();}});
Hooks.once("ready",async()=>{if(!game.user.isGM)return;
 stateDoc=game.journal.find(j=>j.getFlag(ID,"store")===true);
 if(!stateDoc&&primary())stateDoc=await JournalEntry.create({name:"Encounter Console — Private State (do not share)",ownership:{default:0},flags:{[ID]:{store:true,state:defaults()}}});
 if(!stateDoc){ui.notifications.warn("Waiting for primary GM to initialize Encounter Console.");}
 if(stateDoc&&stateDoc.ownership.default!==0){ui.notifications.error("Encounter Console storage journal has player permissions. Restrict it before use.");return;}

 Object.assign(uiState, game.settings.get(ID,"view"),readUI(ID,"view")??{});
 if(uiState.viewVersion!==3){uiState.filter="";if(uiState.width===780)delete uiState.width;uiState.viewVersion=3;}
 if(!game.settings.get(ID,"view").tab&&!readUI(ID,"view")?.tab)uiState.tab=stateDoc&&read().active?"Active Encounter":"Library";
 if(!["Active Encounter","Library","History","Encounter Editor","GM Tools"].includes(uiState.tab))uiState.tab="Library";
 if(stateDoc&&primary()){
  await ensureStateFolder(stateDoc);
  await migrateItemHierarchy(ID);
  try{await recovery.repairInheritedIdentityValuations(ID);}catch(e){ui.notifications.warn("Item valuation repair requires GM review: "+e.message);}
  if(stateDoc.getFlag(ID,"identityVersion")!=="binary-v2-valuation"){
   try{for(const d of Object.values(read().definitions))for(const x of d.items??[]){const doc=x.uuid&&await fromUuid(x.uuid);if(doc)await ensureEncounterIdentity(d,x,doc);}
      await recovery.migrateIdentities();await stateDoc.setFlag(ID,"identityVersion","binary-v2-valuation");}
   catch(e){ui.notifications.warn("Item identity import requires GM review: "+e.message);}
  }
 }
 class ConsoleWindow extends legacyApplicationClass() {
 static get defaultOptions(){return foundry.utils.mergeObject(super.defaultOptions,{id:ID,title:"Symbaroum Encounter Console",width:Math.min(uiState.width||620,Math.max(320,(globalThis.innerWidth||1280)-32)),height:Math.min(uiState.height||740,Math.max(280,(globalThis.innerHeight||900)-64)),resizable:true,classes:[ID]});}
 async _renderInner(){return $(html(read()));}
 async _render(force,options){const scroll=this.element?.find?.(".window-content")?.[0]?.scrollTop||0;const activeScroll=this.element?.find?.(".sec-active-scroll")?.[0]?.scrollTop||0;await super._render(force,options);if(this.raiseOnRender&&this.element?.[0] instanceof HTMLElement){this.raiseOnRender=false;this.bringToTop();}const el=this.element?.find?.(".window-content")?.[0];if(el){el.scrollTop=scroll;const body=el.querySelector(".sec-active-scroll");if(body)body.scrollTop=activeScroll;if(uiState.scrollTo){const target=[...el.querySelectorAll("[data-encounter-id]")].find(x=>x.dataset.encounterId===uiState.scrollTo);if(target){target.scrollIntoView({block:"start"});target.classList.add("rolled-encounter");}uiState.scrollTo=null;}}}
 async close(options){windowMemory?.dispose();windowMemory=null;saveView();await game.settings.set(ID,"view",{tab:uiState.tab,sections:uiState.sections,viewVersion:3,width:this.position.width,height:this.position.height,filter:uiState.filter,region:uiState.region,habitat:uiState.habitat,resistance:uiState.resistance,historyArchived:!!uiState.historyArchived});return super.close(options);}
 activateListeners(jq){super.activateListeners(jq);if(!windowMemory)windowMemory=rememberWindow(jq[0],ID,this);bind(jq[0]);windowMemory?.onTab(uiState.tab);}
 }
 const open=async()=>{if(primary()&&timeConnected())await mutate(syncContext);else if(primary()&&read().context.partyMode==="automatic")await mutate(refreshAutomatic);if(!app)app=new ConsoleWindow();const el=app.element?.[0];if(app.rendered&&el instanceof HTMLElement){app.bringToTop();return;}app.raiseOnRender=true;app.render(true);};
 game.modules.get(ID).api={open,openActiveEncounter:async()=>{if(!read().active)return;uiState.tab="Active Encounter";uiState.viewPhase=null;saveView();await open();render();},getActiveEncounter:()=>{const st=read(),r=st.runs[st.active];if(!timeConnected(st)||r?.status!=="Active")return null;const i=r.definition.phases.findIndex(p=>p.id===r.phase);return {title:r.definition.title,phase:i+1,total:r.definition.phases.length,phaseName:r.definition.phases[i]?.name};},toggle:()=>app?.rendered?app.close():open(),getContext:()=>clone(read().context),integrationStatus:()=>timeConnected()?"Integrated":read().preferences.integration?"Not Connected":"Standalone"};
 if(primary()&&timeConnected())await mutate(syncContext);

 if(primary()){if(read().contentRevision!=="1.1.1")await mutate(upgradeOwned);if(read().sampleRevision!=="0.2.4")await mutate(loadSamples);await organizeJournals(ID);await migratePrivateRecords(ID);await ensureLauncher(ID);await initializeCurrency();}
});
Hooks.on("updateCombat",(combat,changes)=>{if(!game.user?.isGM||!primary()||!("round" in changes)||read().runs[read().active]?.combatId!==combat.id)return;mutate(async s=>{const r=s.runs[s.active];if(r?.combatId===combat.id){r.round=combat.round;await emit(r,evaluate(r));}});});
// React to persisted flag changes, not either console's UI lifecycle.
Hooks.on("updateUser",(user,changes)=>{if(!stateDoc||!game.user?.isGM||!primary()||user.id!==authoritativeGM().id||!timeConnected())return;const f=changes.flags?.[ADVENTURE_ID];if(f&&(EXPEDITION_KEY in f||PREFERENCES_KEY in f)||Object.keys(changes).some(k=>k.startsWith("flags."+ADVENTURE_ID+".")))mutate(syncContext);});
for(const event of ["createActor","deleteActor","updateActor","controlToken"])Hooks.on(event,()=>{if(stateDoc&&game.user?.isGM&&primary()){if(timeConnected())mutate(syncContext);else if(read().context.partyMode==="automatic"&&event!=="controlToken")mutate(refreshAutomatic);else render();}});

export {html as renderConsoleHTML,uiState as viewState};



Hooks.on("createActor",a=>initializeCurrency(a));
