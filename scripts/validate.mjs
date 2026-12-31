const str=x=>typeof x==="string"&&x.trim().length>0;
const arr=x=>Array.isArray(x);
const key=x=>str(x)&&/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$/.test(x)&&!["__proto__","constructor","prototype"].includes(x);
const plain=x=>x&&typeof x==="object"&&!Array.isArray(x);
export function validate(d){
 const errors=[],warnings=[];const err=(path,msg)=>errors.push(path+": "+msg);if(!plain(d))return {errors:["Expected encounter object"],warnings};
 const scan=(o,path="$")=>{if(!o||typeof o!=="object")return;for(const [k,v] of Object.entries(o)){if(["__proto__","prototype","constructor","script","macro","command","eval"].includes(k))err(path+"."+k,"forbidden executable or unsafe key");if(typeof v==="string"&&/<\s*(script|iframe|object|embed)|\bon\w+\s*=|javascript\s*:/i.test(v))err(path+"."+k,"unsafe markup");scan(v,path+"."+k);}};scan(d);
 if(!["1.0","1.1","1.2"].includes(d.schemaVersion))err("schemaVersion","Expected 1.0, 1.1 or 1.2");if(!key(d.id))err("id","Invalid stable ID");
 for(const k of ["title","version","author","provenance","synopsis","background","region","habitat","resistance","type","duration","party","preparation"])if(!str(d[k]))err(k,"Required nonempty text");
 if(!["GM Created","Community Created","AI-Assisted","Published Reference","Mixed"].includes(d.provenance))err("provenance","Unsupported origin");
 if(!arr(d.phases)||!d.phases.length)err("phases","At least one phase required");
 const elementNames=["Combat","Negotiation","Investigation","Exploration","Hazards","Survival","Moral Dilemma","Puzzles","Corruption","Mystical","Stealth","Pursuit","Social","Ecological Horror"];
 const elements=(o,path)=>{if(o.elements===undefined)return;if(!arr(o.elements))return err(path,"Expected element array");const seen=new Set();for(const x of o.elements){if(!plain(x)||!elementNames.includes(x.name)||!str(x.description)||(x.potential!==undefined&&typeof x.potential!=="boolean"))err(path,"Invalid element");else if(seen.has(x.name))err(path,"Duplicate element");else seen.add(x.name);}};elements(d,"elements");for(const p of arr(d.phases)?d.phases:[])if(plain(p))elements(p,"phase."+p.id+".elements");
 const groups={};
 for(const k of ["phases","objectives","counters","events","actors","items","journals","tables","scenes"]){
 if(d[k]!==undefined&&!arr(d[k]))err(k,"Expected array");const ids=new Set();groups[k]=ids;for(const [i,x] of (arr(d[k])?d[k]:[]).entries()){if(!plain(x)||!key(x.id)){err(k+"["+i+"]","Invalid ID");continue;}if(ids.has(x.id))err(k+"."+x.id,"Duplicate ID");ids.add(x.id);}
 }
 const ref=(k,id,p)=>{if(!groups[k].has(id))err(p,"Unknown "+k+" ID "+id);};
 for(const p of arr(d.phases)?d.phases:[]){if(!plain(p))continue;for(const k of ["name","summary","narration","guidance"])if(!str(p[k]))err("phase."+p.id+"."+k,"Required text");}
 for(const k of ["objectives","counters","events","actors","items","journals","tables","scenes"])for(const x of arr(d[k])?d[k]:[]){if(!plain(x))continue;if(x.phases!==undefined){if(!arr(x.phases))err(k+"."+x.id,"phases must be array");else x.phases.forEach(id=>ref("phases",id,k+"."+x.id));}}
 for(const o of arr(d.objectives)?d.objectives:[])if(!str(o?.label))err("objective","Missing label");
 for(const c of arr(d.counters)?d.counters:[]){if(!str(c?.label)||![c.min,c.max,c.initial].every(Number.isFinite)||c.min>c.initial||c.initial>c.max)err("counter."+c?.id,"Invalid bounds/label");if(c.levels!==undefined&&(!plain(c.levels)||Object.entries(c.levels).some(([n,v])=>!Number.isFinite(Number(n))||Number(n)<c.min||Number(n)>c.max||!str(v))))err("counter."+c.id,"Invalid level description");if(c.adjustment!==undefined&&!str(c.adjustment))err("counter."+c.id,"Invalid adjustment guidance");}
 for(const e of arr(d.events)?d.events:[]){if(!plain(e))continue;const t=e.trigger;if(!str(e.title)||!str(e.text)||!plain(t)){err("event."+e.id,"Missing title, text or trigger");continue;}if(!["manual","phase","objectives","counter","round","minutes","day"].includes(t.kind))err("event."+e.id,"Unknown trigger");
 if(t.kind==="phase")ref("phases",t.phase,e.id);
 if(t.kind==="objectives"){if(!arr(t.ids)||!t.ids.length)err(e.id,"Requires objectives");else t.ids.forEach(id=>ref("objectives",id,e.id));}
 if(t.kind==="counter")ref("counters",t.id,e.id);
 if(["round","minutes","day","counter"].includes(t.kind)&&(!Number.isFinite(t.value)||t.value<0))err(e.id,"Nonnegative threshold required");
 if(t.kind==="day"&&!["active","suspended","always"].includes(t.when))err(e.id,"Choose day behavior");
 if(e.actions!==undefined&&!arr(e.actions))err(e.id,"actions must be array");
 for(const a of arr(e.actions)?e.actions:[]){if(!plain(a)){err(e.id,"Invalid action");continue;}if(a.kind==="counter"){ref("counters",a.id,e.id);if(!Number.isFinite(a.delta))err(e.id,"Invalid delta");}else if(a.kind==="objective"){ref("objectives",a.id,e.id);if(typeof a.value!=="boolean")err(e.id,"Boolean required");}else err(e.id,"Unsupported action");}
 }
 for(const k of ["actors","items","journals","tables","scenes"])for(const x of arr(d[k])?d[k]:[]){if(!plain(x))continue;if(!str(x.name))err(k+"."+x.id,"Name required");if(x.uuid&&!str(x.uuid))err(k+"."+x.id,"Invalid UUID");if(x.data&&!plain(x.data))err(k+"."+x.id,"Invalid native data");if(!x.uuid&&!x.data&&k!=="journals"&&k!=="tables")warnings.push(k+"."+x.id+": reference-only; no native document data supplied");if(k==="tables"&&!x.uuid&&!x.data&&(!arr(x.entries)||!x.entries.length||x.entries.some(v=>!str(v))))err(k+"."+x.id,"Nonempty text entries required");}
 for(const t of arr(d.tables)?d.tables:[]){if(t?.findCategory){if(!["Curiosity","Mystical Treasure","Artifact","Greater Artifact"].includes(t.findCategory))err(t.id,"Invalid find category");ref("items",t.findItem,t.id);if(!t.phases?.length)err(t.id,"Contextual find must be phase-scoped");const item=(d.items||[]).find(i=>i.id===t.findItem);if(item&&!t.phases?.every(p=>item.phases?.includes(p)))err(t.id,"Find and reward must share a phase");}}
 if(d.schemaVersion==="1.2"){
 const seenCodes=new Set();const code=(v,path)=>{if(!str(v))err(path,"SEEF code required");else if(seenCodes.has(v))err(path,"Duplicate SEEF code");else seenCodes.add(v);};code(d.code,"code");if(!str(d.scaling))err("scaling","Scaling guidance required");
 for(const k of ["actors","items","journals","tables","scenes","phases","events","objectives","counters"])for(const x of arr(d[k])?d[k]:[])if(plain(x)){code(x.code,k+"."+x.id+".code");if(k==="actors"&&x.data){const a=x.data,ss=a.system,attrs=["accurate","cunning","discreet","persuasive","quick","resolute","strong","vigilant"];if(!attrs.every(k=>Number.isFinite(ss?.attributes?.[k]?.value)))err(x.id,"Eight native attributes required");if(!Number.isFinite(ss?.health?.toughness?.max)||!Number.isFinite(ss?.health?.corruption?.threshold))err(x.id,"Complete health and corruption required");if(!str(a.img)||!str(a.prototypeToken?.texture?.src))err(x.id,"Portrait and token paths required");if(!arr(a.items))err(x.id,"Embedded items array required (may be empty for a creature with no possessions)");else for(const i of a.items){if(!str(i.name)||!str(i.type)||!str(i.img)||!plain(i.system))err(x.id,"Incomplete embedded item");if(!str(i.system?.description)&&!["weapon","armor"].includes(i.type))err(x.id+"."+i.name,"Embedded item mechanics/description required");if(i.type==="weapon"&&!str(i.system?.baseDamage))err(x.id+"."+i.name,"Weapon damage required");if(i.type==="armor"&&!str(i.system?.baseProtection))err(x.id+"."+i.name,"Armor protection required");}}else if(k==="actors"&&!x.uuid)err(x.id,"Native actor data or authorized UUID required");}
 }
if(!arr(d.resolutions)||!d.resolutions.length||d.resolutions.some(x=>!str(x)))err("resolutions","At least one text resolution required");

 return {errors,warnings};
}
