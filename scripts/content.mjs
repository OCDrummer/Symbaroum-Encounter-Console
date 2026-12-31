import {resolveActorItems,matchesAbility} from './ability-items.mjs';
import {ensureConsoleFolder} from "./console-organization.mjs";
import {privateRecordsFolder} from "./private-records.mjs";
import {variableTemplate} from "./value-rolls.mjs";
import {ensureItemRoot,ensureItemParent} from "./item-hierarchy.mjs";
import {ensureEncounterIdentity} from "./encounter-identities.mjs";
import {ID,clone} from "./engine.mjs";
import {renderJournalPages,readJournalContext} from "./journal-format.mjs";
export const groups=["actors","items","journals","tables","scenes"];
// v13 systems can expose document type metadata as an object rather than an array.
// Support both forms, as well as Set/Map and legacy template types.
export function supportsDocumentType(system,kind,type){
 if(typeof type!=="string"||!type.trim())return false;
 const declared=system?.documentTypes?.[kind]??system?.template?.[kind]?.types;
 if(Array.isArray(declared))return declared.includes(type);
 if(declared instanceof Set||declared instanceof Map)return declared.has(type);
 if(declared&&typeof declared==="object")return Object.hasOwn(declared,type);
 const models=globalThis.CONFIG?.[kind]?.dataModels;
 if(models&&typeof models==="object"&&Object.keys(models).length)return Object.hasOwn(models,type);
 return false;
}
export const docType=k=>({actors:"Actor",items:"Item",journals:"JournalEntry",tables:"RollTable",scenes:"Scene"}[k]);
export const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const safePath=p=>typeof p==="string"&&/^(modules|worlds|systems|icons)\/[a-zA-Z0-9_./ -]+$/.test(p)&&!p.includes("..");
export const phaseRows=(d,k,p)=>(d[k]||[]).filter(x=>p==null?!x.phases?.length:x.phases?.includes(p));
export const elementNames=["Combat","Negotiation","Investigation","Exploration","Hazards","Survival","Moral Dilemma","Puzzles","Corruption","Mystical","Stealth","Pursuit","Social","Ecological Horror"];
const glyphs=["fa-swords","fa-handshake","fa-magnifying-glass","fa-compass","fa-triangle-exclamation","fa-campground","fa-scale-balanced","fa-puzzle-piece","fa-skull","fa-wand-sparkles","fa-shoe-prints","fa-person-running","fa-comments","fa-tree"];
const themeName=name=>elementNames.find(n=>n.toLowerCase()===String(name??"").trim().toLowerCase())??String(name??"");
export const elementLabel=e=>e.potential?"Potential "+themeName(e.name):themeName(e.name);
export function displayElements(d){const listed=d?.elements??[],out=listed.slice();for(const part of String(d?.type??"").split(/[,/·]/)){const name=themeName(part);if(elementNames.includes(name)&&!out.some(e=>themeName(e.name)===name))out.push({name});}return out;}
export function elementIcons(elements=[]){return elements.map(e=>{const i=elementNames.indexOf(themeName(e.name));return i<0?"":`<i class="fa-solid ${glyphs[i]}" title="${esc(elementLabel(e))}" data-tooltip="${esc(elementLabel(e))}" aria-label="${esc(elementLabel(e))}"></i>`;}).join(" ");}
export function elementLabels(elements=[]){return elements.map(e=>elementLabel(e)).join(" · ");}
export function triggerLabel(t,d){return ({manual:"Manual Trigger",phase:"On Phase Entry",objectives:"Objectives Completed",counter:((d?.counters??[]).find(c=>c.id===t.id)?.label??"Tracker")+" ≥ "+t.value,round:"Combat Round "+t.value,minutes:t.value+" Minutes Elapsed",day:t.value+" Day(s) · "+({active:"Active Only",suspended:"Suspended Only",always:"Active and Suspended"}[t.when]||"")})[t.kind]||"Custom Trigger";}
export const refs=d=>groups.flatMap(k=>(d[k]||[]).map(x=>({...x,k})));
export function linkedText(d,text){const names=refs(d).filter(x=>x.uuid).flatMap(x=>[x.name,...(x.aliases||[])].map(n=>[n,x])).sort((a,b)=>b[0].length-a[0].length);if(!names.length)return esc(text);const lookup=new Map(names.map(([n,x])=>[n.toLowerCase(),x]));const pattern=new RegExp("(?<![\\w])("+names.map(([n])=>n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")(?![\\w])","gi");return String(text??"").split(pattern).map((t,i)=>i%2&&lookup.has(t.toLowerCase())?`@UUID[${lookup.get(t.toLowerCase()).uuid}]{${esc(t)}}`:esc(t)).join("");}
function image(x,size=96){return safePath(x.image)?`<img src="${esc(x.image)}" alt="${esc(x.name||"Artwork")}" width="${size}" style="float:left;margin:0 10px 5px 0">`:"";}
function listDocs(d,p){return groups.filter(k=>k!=="journals").map(k=>{const xs=phaseRows(d,k,p);return xs.length?`<h3>${esc(({actors:"Actors and Creatures",items:"Items and Powers",tables:"Roll Tables",scenes:"Scenes"})[k])}</h3>`+xs.map(x=>`<div style="display:flow-root;margin:6px 0">${image(x)}<strong>${x.uuid?`@UUID[${x.uuid}]{${esc(x.name)}}`:esc(x.name)}</strong><p>${linkedText(d,k==="tables"?[x.description,x.rollWhen,x.frequency].filter(Boolean).join(" · "):x.text||x.description||"")}</p></div>`).join(""):"";}).join("");}
export function legacyJournalPages(d){return [{name:"Encounter Overview",type:"text",text:{format:1,content:`<h1>${esc(d.title)}</h1>${image(d,360)}<h2>GM Background</h2><p>${linkedText(d,d.background)}</p><p>${esc(d.synopsis)}</p><p>${esc(elementLabels(d.elements))}</p>${d.scaling?`<h2>Scaling</h2><p>${esc(d.scaling)}</p>`:""}`}},...d.phases.map((p,i)=>({name:`${i+1}. ${p.name}`,type:"text",text:{format:1,content:`<h1>${i+1}. ${esc(p.name)}</h1>${image(p,360)}<h2>Read Aloud</h2><blockquote><p>${esc(p.narration)}</p></blockquote><h2>GM Guidance</h2><p>${linkedText(d,p.guidance)}</p>${(p.elements||[]).map(e=>`<p><strong>${esc(e.name)}:</strong> ${esc(e.description)}</p>`).join("")}${phaseRows(d,"objectives",p.id).length?"<h2>Phase Objectives</h2><ul>"+phaseRows(d,"objectives",p.id).map(o=>"<li>"+esc(o.label)+"</li>").join("")+"</ul>":""}${phaseRows(d,"events",p.id).map(e=>`<h3>${esc(e.title)} · ${esc(triggerLabel(e.trigger,d))}</h3><p>${linkedText(d,e.text)}</p>`).join("")}${listDocs(d,p.id)}`}})),{name:"Outcomes and Rewards",type:"text",text:{format:1,content:"<h1>Outcomes and Rewards</h1><ul>"+d.resolutions.map(x=>"<li>"+linkedText(d,x)+"</li>").join("")+"</ul>"+listDocs(d,null)}}];}
export function journalPages(d,context={}){return renderJournalPages(d,{esc,linkedText,phaseRows,triggerLabel,elementLabels,safePath},context);}
export function sanitizeData(data){const d=clone(data);for(const k of ["_id","folder","flags","ownership","_stats","sort","pack"])delete d[k];const code=data.flags?.[ID]?.code;if(typeof code==="string")d.flags={[ID]:{code}};return d;}
async function rootFolder(type){if(type==="Item")return ensureItemRoot(ID);return ensureConsoleFolder(ID,type);}
export async function ensureStateFolder(doc){const root=await rootFolder("JournalEntry"),privateRoot=await privateRecordsFolder(ID);if(doc&&(doc.folder?.id||doc.folder)!==(privateRoot??root).id)await doc.update({folder:(privateRoot??root).id});return root;}
async function folderFor(d,k,scope=d.id,stagedFolders=null){const type=docType(k),root=await rootFolder(type);let child=game.folders.find(f=>f.type===type&&f.getFlag(ID,"encounterId")===scope&&(type==="Item"||f.folder?.id===root.id));if(!child){child=await Folder.create({type,name:scope===d.id?d.title:d.title+" — Staging",folder:root.id,flags:{[ID]:{encounterId:scope}}});stagedFolders?.push(child);}if(type==="Item")await ensureItemParent(child,root);return child;}
const collection=k=>game.collections.get(docType(k));
export async function importDocs(d,{repair=false,scope=d.id,fresh=false,stagedFolders=null,createdDocs=null,createdAux=null}={}){
 const created=createdDocs??[];const journalQueue=[];
 try{
 for(const k of groups){for(const x of d[k]||[]){
 let doc=!fresh&&x.uuid?await fromUuid(x.uuid):null;if(doc?.documentName!==docType(k))doc=null;
 const owned=!fresh&&collection(k)?.find(a=>a.getFlag(ID,"encounterId")===scope&&a.getFlag(ID,"documentId")===x.id);
 if(!doc&&owned)doc=owned;
 if(doc){x.uuid=doc.uuid;if(k==="items")await ensureEncounterIdentity(d,x,doc,{sourceOnly:fresh});
 if(repair&&x.generated&&k==="journals"&&!doc.getFlag(ID,"structuredV2")){const folder=await folderFor(d,k,scope,stagedFolders);await doc.update({folder:folder.id,flags:{[ID]:{encounterId:scope,documentId:x.id}}});journalQueue.push({doc,x,upgrade:true});}continue;}
 let data=x.data?sanitizeData(x.data):null;
 if(!data&&k==="journals")data={name:x.name,pages:[{name:x.name,type:"text",text:{content:"<p>"+esc(x.text||"").replace(/\n/g,"<br>")+"</p>",format:1}}]};
 if(!data&&k==="tables")data={name:x.name,description:[x.description,x.rollWhen,x.frequency].filter(Boolean).join(" · "),formula:"1d"+x.entries.length,replacement:true,results:x.entries.map((v,i)=>({type:"text",name:v,description:linkedText(d,v),weight:1,range:[i+1,i+1]}))};
 if(!data){if(fresh)throw Error("Missing document data: "+x.name);continue;}
 if(k==="actors"||k==="items"){if(!supportsDocumentType(game.system,docType(k),data.type))throw Error("Unsupported "+k+" type: "+data.type);if(k==="actors")for(const item of data.items||[])if(!supportsDocumentType(game.system,"Item",item.type))throw Error("Unsupported embedded item type: "+item.type+" in "+x.name);}
 if(k==="actors")data.items=await resolveActorItems(data.items,ID,{isolated:fresh});
 const folder=await folderFor(d,k,scope,stagedFolders);
 if(k==="items"&&data.system)data.system=variableTemplate(data.system);data.name=x.name;data.folder=folder.id;data.ownership={default:0};data.flags={[ID]:{encounterId:scope,documentId:x.id,code:x.code||`${d.id}-${k}-${x.id}`,structuredV2:!!x.generated}};
 doc=await CONFIG[docType(k)].documentClass.create(data);if(!doc)throw Error("Could not create "+x.name);created.push(doc);x.uuid=doc.uuid;if(k==="items")await ensureEncounterIdentity(d,x,doc,{sourceOnly:fresh});
 if(k==="journals"&&x.generated&&!x.data)journalQueue.push({doc,x,upgrade:false});
 }}
 for(const {doc,x,upgrade} of journalQueue){const pages=journalPages(d,await readJournalContext(d,{ensureLinks:true,created:createdAux}));const missing=pages.filter(p=>!doc.pages.some(q=>q.name===p.name));if(missing.length)await doc.createEmbeddedDocuments("JournalEntryPage",missing);if(!upgrade){const old=doc.pages.filter(p=>p.name===x.name&&!pages.some(n=>n.name===p.name));if(old.length)await doc.deleteEmbeddedDocuments("JournalEntryPage",old.map(p=>p.id));}await doc.setFlag(ID,"structuredV2",true);}
 return created;
 }catch(e){if(!createdDocs)for(const doc of created.reverse())try{await doc.delete();}catch{}throw e;}
}
export async function snapshot(d){const result=clone(d);for(const k of groups)for(const x of result[k]||[]){if(!x.uuid)continue;const doc=await fromUuid(x.uuid);if(!doc)continue;x.data=sanitizeData(doc.toObject());x.name=doc.name;if(doc.img)x.image=doc.img;}return result;}
export async function duplicateDefinition(d,id,title,suffix="original"){const copy=await snapshot(d);copy.id=id;copy.title=title;if(copy.code){const oldCode=copy.code;copy.code=id.toUpperCase();const changeCode=o=>{if(!o||typeof o!=="object")return;for(const [k,v] of Object.entries(o)){if(k==="code"&&typeof v==="string"&&v.startsWith(oldCode))o[k]=copy.code+v.slice(oldCode.length);else changeCode(v);}};changeCode(copy);}copy.provenance="GM Created";copy.modifiedFrom=d.id;for(const k of groups)for(const x of copy[k]||[]){if(x.uuid&&!x.data)throw Error("Cannot copy missing document "+x.name);delete x.uuid;if(suffix!=="original"){x.aliases=[...new Set([...(x.aliases||[]),x.name])];x.name+=suffix==="copy"?" (Copy)":" ("+title+")";}}return copy;}
export async function remapDocuments(copy,source,scope=copy.id){const old=refs(source),fresh=refs(copy);const pairs=old.map(x=>[x.uuid,fresh.find(y=>y.k===x.k&&y.id===x.id)?.uuid]).filter(([a,b])=>a&&b&&a!==b);if(!pairs.length)return;const replace=o=>{if(typeof o==="string"){for(const [a,b] of pairs)o=o.split(a).join(b);return o;}if(Array.isArray(o))return o.map(replace);if(o&&typeof o==="object")for(const k of Object.keys(o))o[k]=replace(o[k]);return o;};for(const k of groups)for(const x of copy[k]||[]){if(!x.uuid)continue;const doc=await fromUuid(x.uuid);if(!doc||doc.getFlag(ID,"encounterId")!==scope)continue;if(k==="journals"){for(const p of doc.pages){const c=p.text?.content;if(c&&replace(c)!==c)await p.update({"text.content":replace(c)});}}else if(k==="tables"){for(const r of doc.results){const patch={};for(const f of ["description","documentUuid"])if(r[f]&&replace(r[f])!==r[f])patch[f]=replace(r[f]);if(Object.keys(patch).length)await r.update(patch);}}else if(k==="actors"||k==="items"){const data=doc.toObject();const next=replace(clone(data.system));if(JSON.stringify(next)!==JSON.stringify(data.system))await doc.update({system:next});}}}

export async function repairSampleDocuments(d){for(const a of d.actors||[]){const doc=a.uuid&&await fromUuid(a.uuid);if(!doc||doc.getFlag(ID,"encounterId")!==d.id)continue;const existing=doc.items?.contents??doc.items??[];const expected=a.data?.items||[];const missing=expected.filter(i=>!Array.from(existing).some(x=>x.name===i.name&&x.type===i.type||matchesAbility(x,i,ID)));if(missing.length)await doc.createEmbeddedDocuments("Item",await resolveActorItems(missing,ID));for(const i of expected){const current=Array.from(existing).find(x=>x.name===i.name&&x.type===i.type);if(current?.name==="Echo of Debt"&&current.system?.description==="Resolute -5 or suffer 1D4 temporary Corruption.")await current.update({system:i.system});}}}
