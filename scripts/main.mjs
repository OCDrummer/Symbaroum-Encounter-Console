import {ID,defaults,clone,start,closeRun,enter,setPhaseStatus,statuses,getStatus,dayEvent,evaluate,fire,clampCounter,reset} from "./engine.mjs";
import {validate} from "./validate.mjs";
const base="modules/"+ID+"/";
let app,stateDoc,queue=Promise.resolve(),uiState={tab:"Library",filter:"Available",search:"",region:"",habitat:"",resistance:"",selected:null,viewPhase:null,draft:"",report:null,sections:{},editId:null};
const read=()=>({...defaults(),...clone(stateDoc?.getFlag(ID,"state")||{})});
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const btn=(a,t,v="",attr="")=>`<button type="button" data-action="${esc(a)}" data-value="${esc(v)}" ${attr}>${esc(t)}</button>`;
const input=(k,v,p="")=>`<input data-field="${k}" value="${esc(v)}" placeholder="${esc(p)}">`;
const select=(k,values,v)=>`<select data-field="${k}">${values.map(x=>`<option value="${esc(x)}" ${x===v?"selected":""}>${esc(x||"All")}</option>`).join("")}</select>`;
const details=(id,title,content,open=false)=>content?`<details data-section="${esc(id)}" ${(uiState.sections[id]??open)?"open":""}><summary>${esc(title)}</summary><div class="sec-body">${content}</div></details>`:"";
const note=t=>`<p class="muted">${esc(t)}</p>`;
const whisper=async text=>ChatMessage.create({whisper:game.users.filter(u=>u.isGM).map(u=>u.id),content:"<p>"+esc(text)+"</p>"});
const primary=()=>game.users.filter(u=>u.active&&u.isGM).sort((a,b)=>a.id.localeCompare(b.id))[0]?.id===game.user.id;
function render(){if(app?.rendered)app.render(false);}
function transaction(fn){const task=queue.then(async()=>{if(!game.user.isGM)throw Error("GM only");if(!stateDoc||Object.entries(stateDoc.ownership).some(([k,v])=>v>0&&(k==="default"||!game.users.get(k)?.isGM)))throw Error("Encounter state must remain GM-only. Check the private state journal permissions.");const s=read(),result=await fn(s);if(!stateDoc)throw Error("GM state journal not initialized");await stateDoc.setFlag(ID,"state",s);render();return result;});queue=task.catch(()=>{});return task;}
async function mutate(fn){try{return await transaction(fn);}catch(e){ui.notifications.error(e.message);}}
async function emit(r,events){if(events.length)await whisper(r.definition.title+" — "+events.map(e=>e.title+": "+e.text).join("\n"));}
function docType(k){return {actors:"Actor",items:"Item",journals:"JournalEntry",tables:"RollTable",scenes:"Scene"}[k];}
const folderName="Encounter Console";
async function importDocs(d){
 const created=[];
 try{
 for(const k of ["actors","items","journals","tables","scenes"]){for(const x of d[k]||[]){
 if(x.uuid){const existing=await fromUuid(x.uuid);if(!existing||existing.documentName!==docType(k))throw Error("Missing or wrong document: "+x.uuid);continue;}
 let data=x.data?clone(x.data):null;if(!data&&k==="journals")data={name:x.name,pages:[{name:x.name,type:"text",text:{content:"<p>"+esc(x.text||"").replace(/\n/g,"<br>")+"</p>",format:1}}]};
 if(!data&&k==="tables")data={name:x.name,formula:"1d"+x.entries.length,replacement:true,results:x.entries.map((v,i)=>({type:CONST.TABLE_RESULT_TYPES.TEXT,name:v,description:v,weight:1,range:[i+1,i+1]}))};
 if(!data)continue;
 if(k==="actors"||k==="items"){if(!game.system.documentTypes?.[docType(k)]?.includes(data.type))throw Error("Invalid "+k+" type: "+data.type);}
 delete data._id;delete data.folder;delete data.flags; if(data.type==="script")throw Error("Executable document prohibited");data.name=x.name;data.ownership={default:0};
 const cls=CONFIG[docType(k)].documentClass;const doc=await cls.create(data);if(!doc)throw Error("Could not create "+x.name);created.push(doc);x.uuid=doc.uuid;
 }}return created;
 }catch(e){for(const doc of created.reverse())try{await doc.delete();}catch{}throw e;}
}
const preview=d=>`<div class="preview">${d.image&&safePath(d.image)?`<img class="cover" src="${esc(d.image)}">`:""}<p>${esc(d.synopsis)}</p><div class="meta">${esc(d.duration)} · ${esc(d.party)} · ${esc(d.preparation)} · ${esc(d.provenance)}</div><p>${esc(d.type)} · ${d.phases.length} phases · ${(d.actors||[]).length} actors · ${(d.items||[]).length} items · ${(d.tables||[]).length} tables</p>${details("overview-"+d.id,"GM Background",`<p>${esc(d.background)}</p>`)}${(d.journals||[]).filter(x=>x.uuid).map(x=>btn("document","Open "+x.name,x.uuid)).join("")}</div>`;
function safePath(p){return typeof p==="string"&&/^(modules|worlds|systems|icons)\/[a-zA-Z0-9_./ -]+$/.test(p)&&!p.includes("..");}
function rows(d,k,phase,all=false){return (d[k]||[]).filter(x=>all||!x.phases?.length||x.phases.includes(phase));}
function documents(d,k,p){return rows(d,k,p).map(x=>`<div class="docrow" ${x.uuid?`draggable="true" data-uuid="${esc(x.uuid)}" data-doc-type="${docType(k)}"`:""}>${x.image&&safePath(x.image)?`<img class="thumb" src="${esc(x.image)}">`:""}<span>${esc(x.name)}${x.text?`<small>${esc(x.text)}</small>`:""}</span>${x.uuid?btn("document","Open",x.uuid):""}${k==="tables"&&x.uuid?btn("rollTable","Roll",x.uuid):""}</div>`).join("");}
function activeView(s){
 const r=s.runs[s.active];if(!r)return note("No active encounter. Select or resume one in the Library.");
 const d=r.definition;const phase=uiState.viewPhase||r.phase;
 const phaseList=d.phases.map((p,i)=>{const st=r.phaseStates[p.id];const objectives=rows(d,"objectives",p.id).filter(o=>o.phases?.length).map(o=>objective(r,o,p.id===r.phase)).join("");
 const content=phase===p.id?`<div class="sec-body">${p.id!==r.phase?note("Preview only. Enter this phase to run its mechanics.")+btn("enter","Enter Phase",p.id):""}${p.image&&safePath(p.image)?details("art-"+p.id,"Phase Artwork",`<img class="cover" src="${esc(p.image)}">`):""}${details("narr-"+p.id,"Player Narration",`<p class="narration">${esc(p.narration)}</p>`+btn("narrate","Send to Chat",p.id),true)}${details("guide-"+p.id,"GM Guidance",`<p>${esc(p.guidance)}</p>`,true)}${details("obj-"+p.id,"Objectives",objectives,true)}${details("act-"+p.id,"Actors and Creatures",documents(d,"actors",p.id))}${details("items-"+p.id,"Items and Discoveries",documents(d,"items",p.id))}${details("tables-"+p.id,"Roll Tables",documents(d,"tables",p.id))}${details("journals-"+p.id,"Journals",documents(d,"journals",p.id))}${details("scenes-"+p.id,"Scenes",documents(d,"scenes",p.id))}</div>`:"";
 return `<div class="phase ${st==="Current"?"current":""}"><div class="phase-head"><button type="button" class="phase-title" data-action="viewPhase" data-value="${esc(p.id)}"><span>${phase===p.id?"▾":"▸"} ${i+1}. ${esc(p.name)}</span><small>${esc(p.summary)}</small></button><select aria-label="Phase status" data-phase="${esc(p.id)}">${statuses.map(t=>`<option ${st===t?"selected":""}>${t}</option>`).join("")}</select></div>${content}</div>`;}).join("");
 const i=d.phases.findIndex(p=>p.id===r.phase);
 const events=(d.events||[]).map(e=>`<div class="event"><div><b>${esc(e.title)}</b><small>${esc(JSON.stringify(e.trigger))}</small><small>${esc(e.text)}</small></div><select aria-label="Event status" data-event="${esc(e.id)}">${["Pending","Triggered","Postponed","Prevented"].map(t=>`<option ${r.events[e.id]===t?"selected":""}>${t}</option>`).join("")}</select></div>`).join("");
 const counters=(d.counters||[]).filter(c=>!c.phases?.length||c.phases.includes(r.phase)).map(c=>`<div class="line"><b>${esc(c.label)}</b>${btn("counterMinus","−",c.id)}<span>${r.counters[c.id]} / ${c.max}</span>${btn("counterPlus","+",c.id)}</div>`).join("");
 const hasRounds=d.events?.some(e=>e.trigger.kind==="round"),hasMinutes=d.events?.some(e=>e.trigger.kind==="minutes");
 const combat=hasRounds?`<div class="line">Combat: <select data-field="combat"><option value="">Not linked</option>${game.combats.contents.map(c=>`<option value="${c.id}" ${r.combatId===c.id?"selected":""}>${esc(c.name||c.scene?.name||c.id)} · Round ${c.round}</option>`).join("")}</select></div>`:"";
 return `<h2>${esc(d.title)}</h2><p class="muted">${esc(r.context.region)} · ${esc(r.context.habitat)} · ${esc(d.resistance)} · Started day ${r.context.day}</p>${r.context.region!==s.context.region||r.context.habitat!==s.context.habitat?note("Expedition location has changed; original encounter context is preserved."):""}${details("phases","Narrative Phases",phaseList+`<div class="line">${btn("previous","Previous Phase","",i===0?"disabled":"")}${btn("next","Next Phase","",i===d.phases.length-1?"disabled":"")}</div>`,true)}${details("events","Encounter Events",combat+events+(hasMinutes?`<div class="line">Elapsed: ${r.minutes} min ${[5,15,30,60].map(m=>btn("minutes","+"+m+" min",m)).join("")}</div>`:""),true)}${details("trackers","Encounter Trackers",counters,true)}${details("global-obj","Encounter-wide Objectives",(d.objectives||[]).filter(o=>!o.phases?.length).map(o=>objective(r,o,true)).join(""),true)}${details("notes","GM Notes",`<textarea data-field="notes">${esc(r.notes)}</textarea>`)}<div class="line">${btn("suspend","Suspend Encounter")}${btn("complete","Complete Encounter")}${btn("abandon","Abandon Encounter")}</div>`;
}
function objective(r,o,enabled){return `<label class="objective"><input type="checkbox" data-objective="${esc(o.id)}" ${r.objectives[o.id]?"checked":""} ${enabled?"":"disabled"}> ${esc(o.label)}</label>`;}
function library(s){
 const ids=Object.keys(s.definitions), all=ids.map(id=>s.definitions[id]);
 const filtered=all.filter(d=>(!uiState.filter||getStatus(s,d.id)===uiState.filter)&&(!uiState.search||JSON.stringify([d.title,d.type,d.synopsis]).toLowerCase().includes(uiState.search.toLowerCase()))&&(!uiState.region||d.region===uiState.region)&&(!uiState.habitat||d.habitat===uiState.habitat)&&(!uiState.resistance||d.resistance===uiState.resistance));
 return `<div class="line">${btn("random","Roll Encounter")}${btn("importView","Import Encounter")}</div>${input("search",uiState.search,"Search encounters…")}<div class="line">${select("region",["",...new Set(all.map(d=>d.region))],uiState.region)}${select("habitat",["",...new Set(all.map(d=>d.habitat))],uiState.habitat)}${select("resistance",["",...new Set(all.map(d=>d.resistance))],uiState.resistance)}${btn("context","Use Current Context")}</div>${filtered.map(d=>{const status=getStatus(s,d.id);return `<div class="enc"><button type="button" class="enc-head" data-action="preview" data-value="${esc(d.id)}"><span>${uiState.selected===d.id?"▾":"▸"} ${esc(d.title)}<small>${esc(d.region)} · ${esc(d.habitat)} · ${esc(d.resistance)}</small></span><span>${status}</span></button>${uiState.selected===d.id?preview(d)+(status==="Available"||status==="Suspended"?btn("start",status==="Suspended"?"Resume Encounter":"Start Encounter",d.id):status==="Active"?btn("tab","Open Encounter","Active Encounter"):btn("tab","View History","History")):""}</div>`;}).join("")||note("No matching encounters.")}`;
}
function editor(s){return `<h2>Encounter Editor</h2><div class="line">${btn("brief","Copy Creation Template")}${btn("kit","Open Creation Kit")}</div><label>Load existing encounter ${select("editId",["",...Object.keys(s.definitions)],uiState.editId||"")}</label><textarea rows="12" data-field="draft" placeholder="Paste SEEF JSON here">${esc(uiState.draft)}</textarea><div class="line"><input type="file" data-field="file" accept=".json,application/json">${btn("validate","Validate & Preview")}${btn("duplicate","Duplicate")}${btn("export","Export JSON")}</div>${uiState.report?`<div class="report">${uiState.report.errors.map(x=>`<p class="error">${esc(x)}</p>`).join("")}${uiState.report.warnings.map(x=>`<p class="warn">${esc(x)}</p>`).join("")}${!uiState.report.errors.length?note("Structure valid. Review before accepting.")+preview(JSON.parse(uiState.draft))+btn("accept","Accept & Add to Library"):""}${btn("copyErrors","Copy Validation Report")}</div>`:""}`;}
function history(s){return Object.values(s.runs).reverse().map(r=>details("hist-"+r.id,r.definition.title+" — "+r.status,`<p>${esc(r.outcome||"")} · Day ${r.context.day} · ${r.days} elapsed days</p><p>${esc(r.notes)}</p>${r.log.map(x=>`<p>${esc(x)}</p>`).join("")}`)).join("")||note("No encounter history.");}
function gmTools(s){return details("context","Expedition Context",`<label>Region ${input("ctxRegion",s.context.region)}</label><label>Habitat ${input("ctxHabitat",s.context.habitat)}</label>`)+details("integration","Adventure Console Integration",["syncLocation","syncRoster","syncTime","reverseLauncher"].map((k,i)=>`<label class="objective"><input type="checkbox" data-pref="${k}" ${s.preferences[k]?"checked":""}> ${["Synchronize region and habitat","Synchronize party roster","Synchronize expedition time","Show Adventure Console launch button"][i]}</label>`).join("")+note("Requires compatible Adventure Console API; current module does not modify Adventure Console."))+details("party","Party Management",game.actors.contents.filter(a=>a.hasPlayerOwner).map(a=>`<label class="objective"><input type="checkbox" data-party="${a.id}" ${s.context.party.includes(a.id)?"checked":""}> ${esc(a.name)}</label>`).join(""))+details("maintenance","Reset and Maintenance",btn("samples","Install / Repair Samples")+btn("audit","Validate Library")+Object.keys(s.definitions).map(id=>btn("reset","Reset "+s.definitions[id].title,id)).join(""))+details("docs","Help and Documentation",btn("kit","Creation Kit")+btn("manual","Install User Manual"));}
function html(s){const tabs=["Library","Active Encounter","Encounter Editor","History","GM Tools"];return `<div class="sec-root"><div class="line"><h2>Expedition Day ${s.context.day}</h2>${s.preferences.syncTime&&game.modules.get("symbaroum-adventure-console")?.active?note("Sync requested"):btn("day","Advance Day")}</div><div class="counts">${["Available","Active","Suspended","Completed"].map(t=>`<button type="button" class="${uiState.filter===t&&uiState.tab==="Library"?"selected":""}" data-action="filter" data-value="${t}">${t}<b>${Object.keys(s.definitions).filter(id=>getStatus(s,id)===t).length}</b></button>`).join("")}</div>${details("expedition","Region, Habitat and Party",note((s.context.region||"Unspecified")+" · "+(s.context.habitat||"Unspecified")+" · "+s.context.party.length+" PCs"))}<nav>${tabs.map(t=>btn("tab",t,t,uiState.tab===t?'class="selected"':"")).join("")}</nav>${s.active?btn("tab","Active: "+s.runs[s.active].definition.title,"Active Encounter",'class="banner"'):""}${({Library:library,"Active Encounter":activeView,"Encounter Editor":editor,History:history,"GM Tools":gmTools})[uiState.tab](s)}</div>`;}
async function loadSamples(s){for(const f of ["bridge","stillroot","caravan"]){const d=await (await fetch(base+"encounters/"+f+".json")).json();if(validate(d).errors.length)throw Error("Invalid sample "+f);if(!s.definitions[d.id])s.definitions[d.id]=d;}}
async function action(a,v){
 const s=read(),r=s.runs[s.active];
 if(["tab","filter","preview","viewPhase","context","importView","random","validate","brief","kit","copyErrors","export","duplicate"].includes(a)){
 if(a==="tab")uiState.tab=v;
 if(a==="filter"){uiState.filter=uiState.tab==="Library"&&uiState.filter===v?"":v;uiState.tab="Library";uiState.selected=null;}
 if(a==="preview")uiState.selected=uiState.selected===v?null:v;
 if(a==="viewPhase")uiState.viewPhase=uiState.viewPhase===v?"__closed":v;
 if(a==="context"){uiState.region=s.context.region;uiState.habitat=s.context.habitat;}
 if(a==="importView")uiState.tab="Encounter Editor";
 if(a==="random"){const pool=Object.values(s.definitions).filter(d=>getStatus(s,d.id)==="Available"&&(!uiState.region||d.region===uiState.region)&&(!uiState.habitat||d.habitat===uiState.habitat)&&(!uiState.resistance||d.resistance===uiState.resistance)&&(!uiState.search||[d.title,d.synopsis,d.type].join(" ").toLowerCase().includes(uiState.search.toLowerCase())));if(pool.length){uiState.selected=pool[Math.floor(Math.random()*pool.length)].id;uiState.filter="Available";}else ui.notifications.warn("No eligible encounters.");}
 if(a==="validate"){try{uiState.report=validate(JSON.parse(uiState.draft));}catch(e){uiState.report={errors:[e.message],warnings:[]};}}
 if(a==="brief"){await navigator.clipboard.writeText(await (await fetch(base+"docs/CREATION-BRIEF.md")).text());ui.notifications.info("Creation brief copied.");}
 if(a==="kit")window.open(base+"docs/creation-kit.html","_blank","noopener");
 if(a==="copyErrors")await navigator.clipboard.writeText(JSON.stringify(uiState.report,null,2));
 if(a==="export"){const d=JSON.parse(uiState.draft);const result=validate(d);if(result.errors.length)throw Error("Validate before export.");foundry.utils.saveDataToFile(JSON.stringify(d,null,2),"application/json",d.id+".json");}
 if(a==="duplicate"){const d=JSON.parse(uiState.draft);d.id="custom-"+foundry.utils.randomID();d.title+=" (Copy)";uiState.draft=JSON.stringify(d,null,2);uiState.report=null;}
 render();return;
 }
 if(a==="document"||a==="rollTable"){const doc=await fromUuid(v);if(!doc)throw Error("Document unavailable");if(a==="document")doc.sheet.render(true);else await doc.draw();return;}
 if(a==="narrate"){const p=r.definition.phases.find(p=>p.id===v);if(p)await ChatMessage.create({content:"<p>"+esc(p.narration)+"</p>"});return;}
 if(a==="accept"){const d=JSON.parse(uiState.draft);const report=validate(d);if(report.errors.length)throw Error("Resolve validation errors first.");if(s.definitions[d.id])throw Error("ID exists; duplicate to create a new encounter.");await mutate(async st=>{if(st.definitions[d.id])throw Error("ID already exists");const created=await importDocs(d);try{st.definitions[d.id]=d;st.history.push("Imported "+d.title);}catch(e){for(const doc of created.reverse())await doc.delete();throw e;}});uiState.report=null;render();return;}
 if(a==="audit"){const issues=Object.values(s.definitions).flatMap(d=>validate(d).errors.map(e=>d.title+": "+e));for(const d of Object.values(s.definitions))for(const k of ["actors","items","journals","tables","scenes"])for(const x of d[k]||[])if(x.uuid&&!await fromUuid(x.uuid))issues.push(d.title+": missing "+x.name);await whisper(issues.join("\n")||"Library validation passed.");return;}
 if(a==="manual"){const doc=game.journal.getName("Encounter Console User Manual");if(doc)doc.sheet.render(true);else await JournalEntry.create({name:"Encounter Console User Manual",ownership:{default:0},pages:[{name:"Getting Started",type:"text",text:{format:1,content:"<p>Use Library to preview, start or resume. Active Encounter shows phases, objectives and events. Import SEEF JSON from Encounter Editor. GM Tools controls synchronization and resets. See the packaged docs/wiki for the full guide.</p>"}}]});return;}
 if(["complete","abandon","reset"].includes(a)&&!window.confirm(a==="reset"?"Reset eligibility? History and character sheets are unchanged.": "Resolve this encounter?"))return;
 await mutate(async st=>{const run=st.runs[st.active];
 if(a==="start"){const d=st.definitions[v];if(st.active){if(!window.confirm("Suspend the current encounter?"))return;closeRun(st,"Suspended");}if(!Object.values(st.runs).some(r=>r.encounterId===v&&r.status==="Suspended"))await importDocs(d);const nr=start(st,v);uiState.tab="Active Encounter";uiState.viewPhase=null;await emit(nr,evaluate(nr));return;}
 if(a==="samples"){await loadSamples(st);return;}
 if(a==="reset"){reset(st,v);return;}
 if(a==="day"){const f=dayEvent(st,{id:foundry.utils.randomID(),day:st.context.day+1});if(f.length)await whisper(f.map(x=>x.event.title+": "+x.event.text).join("\n"));return;}
 if(!run)return;
 if(a==="suspend"||a==="complete"||a==="abandon"){const outcome=a==="complete"?window.prompt("Outcome and consequences","Successful"):a==="abandon"?"Abandoned":"";if(outcome===null)return;closeRun(st,a==="suspend"?"Suspended":a==="complete"?"Completed":"Abandoned",outcome);uiState.tab=a==="suspend"?"Library":"History";return;}
 if(["previous","next","enter"].includes(a)){const i=run.definition.phases.findIndex(p=>p.id===run.phase);const target=a==="enter"?v:run.definition.phases[i+(a==="next"?1:-1)]?.id;if(target){enter(run,target,{complete:a==="next"});uiState.viewPhase=target;}}
 if(a==="minutes")run.minutes+=Number(v);
 if(a==="counterMinus"||a==="counterPlus")run.counters[v]=clampCounter(run,v,run.counters[v]+(a==="counterPlus"?1:-1));
 await emit(run,evaluate(run));
 });
}
async function change(el){const k=el.dataset.field,v=el.value;
 if(k==="file"){const f=el.files[0];if(f){if(f.size>2e6)throw Error("JSON exceeds 2 MB");uiState.draft=await f.text();uiState.report=null;render();}return;}
 if(k==="editId"){uiState.editId=v;uiState.draft=v?JSON.stringify(read().definitions[v],null,2):"";uiState.report=null;render();return;}
 if(k==="draft"){uiState.draft=v;uiState.report=null;return;}
 if(["search","region","habitat","resistance"].includes(k)){uiState[k]=v;render();return;}
 await mutate(async s=>{const r=s.runs[s.active];if(k==="ctxRegion")s.context.region=v;if(k==="ctxHabitat")s.context.habitat=v;
 if(el.dataset.pref)s.preferences[el.dataset.pref]=el.checked;
 if(el.dataset.party)s.context.party=el.checked?[...new Set([...s.context.party,el.dataset.party])]:s.context.party.filter(id=>id!==el.dataset.party);
 if(!r)return;
 if(k==="notes")r.notes=v;
 if(k==="combat"){r.combatId=v||null;r.round=game.combats.get(v)?.round||0;}
 if(el.dataset.objective)r.objectives[el.dataset.objective]=el.checked;
 if(el.dataset.phase){setPhaseStatus(r,el.dataset.phase,v);if(v==="Current")uiState.viewPhase=el.dataset.phase;}
 if(el.dataset.event){const id=el.dataset.event;if(v==="Triggered"){const e=fire(r,id,true);if(e)await emit(r,[e]);}else if(r.events[id]==="Triggered")throw Error("Triggered events cannot be rearmed.");else r.events[id]=v;}
 await emit(r,evaluate(r));
 });}
function bind(root){root.addEventListener("click",e=>{const b=e.target.closest("[data-action]");if(b){e.preventDefault();action(b.dataset.action,b.dataset.value).catch(e=>ui.notifications.error(e.message));}});root.addEventListener("change",e=>change(e.target).catch(e=>ui.notifications.error(e.message)));root.querySelectorAll("details").forEach(d=>d.addEventListener("toggle",()=>uiState.sections[d.dataset.section]=d.open));root.addEventListener("dragstart",e=>{const row=e.target.closest("[data-uuid]");if(row)e.dataTransfer.setData("text/plain",JSON.stringify({type:row.dataset.docType,uuid:row.dataset.uuid}));});}
Hooks.once("init",()=>{game.settings.register(ID,"view",{scope:"client",config:false,type:Object,default:{}});});
Hooks.on("updateJournalEntry",(doc)=>{if(doc.id===stateDoc?.id){stateDoc=doc;render();}});
Hooks.on("createJournalEntry",(doc)=>{if(game.user?.isGM&&doc.getFlag(ID,"store")===true)stateDoc=doc;});
Hooks.once("ready",async()=>{if(!game.user.isGM)return;
 stateDoc=game.journal.find(j=>j.getFlag(ID,"store")===true);
 if(!stateDoc&&primary())stateDoc=await JournalEntry.create({name:"Encounter Console — Private State (do not share)",ownership:{default:0},flags:{[ID]:{store:true,state:defaults()}}});
 if(!stateDoc){ui.notifications.warn("Waiting for primary GM to initialize Encounter Console.");}
 if(stateDoc&&stateDoc.ownership.default!==0){ui.notifications.error("Encounter Console storage journal has player permissions. Restrict it before use.");return;}

 Object.assign(uiState, game.settings.get(ID,"view"));
 class ConsoleWindow extends Application {
 static get defaultOptions(){return foundry.utils.mergeObject(super.defaultOptions,{id:ID,title:"Symbaroum — Encounter Console",width:780,height:740,resizable:true,classes:[ID]});}
 async _renderInner(){return $(html(read()));}
 async close(options){await game.settings.set(ID,"view",{tab:uiState.tab,sections:uiState.sections,filter:uiState.filter,region:uiState.region,habitat:uiState.habitat,resistance:uiState.resistance});return super.close(options);}
 activateListeners(jq){super.activateListeners(jq);bind(jq[0]);}
 }
 const open=()=>{if(!app)app=new ConsoleWindow();app.render(true);app.bringToTop();};
 game.modules.get(ID).api={open,toggle:()=>app?.rendered?app.close():open(),getContext:()=>clone(read().context),receiveContext:ctx=>primary()&&mutate(s=>{if(s.preferences.syncLocation){s.context.region=ctx.region??s.context.region;s.context.habitat=ctx.habitat??s.context.habitat;}if(s.preferences.syncRoster&&Array.isArray(ctx.party))s.context.party=ctx.party;if(s.preferences.syncTime&&Number.isInteger(ctx.day))s.context.day=ctx.day;}),receiveDay:event=>primary()&&mutate(async s=>{if(!s.preferences.syncTime)return;const fired=dayEvent(s,event);if(fired.length)await whisper(fired.map(x=>x.event.title+": "+x.event.text).join("\n"));})};

 if(primary()){await mutate(loadSamples);if(!game.macros.getName("Toggle Encounter Console"))await Macro.create({name:"Toggle Encounter Console",type:"script",command:`game.modules.get("${ID}").api.toggle();`,img:"icons/svg/book.svg",ownership:{default:0}});}
});
Hooks.on("updateCombat",(combat,changes)=>{if(!game.user?.isGM||!primary()||!("round" in changes))return;mutate(async s=>{const r=s.runs[s.active];if(r?.combatId===combat.id){r.round=combat.round;await emit(r,evaluate(r));}});});
Hooks.on("symbaroumAdventureConsoleContext",ctx=>game.modules.get(ID)?.api?.receiveContext(ctx));
Hooks.on("symbaroumAdventureConsoleDay",event=>game.modules.get(ID)?.api?.receiveDay(event));
