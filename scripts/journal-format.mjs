import {trackerLevel,trackerHint} from "./tracker-levels.mjs";
// Journal HTML is GM-only. All text comes from the SEEF definition, current
// native documents or their recorded identity metadata. No narrative is sent
// to players from these pages; Read Aloud remains a separate chat action.
import {ensureOrdinaryJournalSource} from "./encounter-identities.mjs";
import {priceFormula,diceValue} from "./value-rolls.mjs";
const ID="symbaroum-encounter-console";
const rules=new Set(["ability","trait","mysticalPower","ritual","boon","burden"]);
const all=c=>Array.from(c?.contents??c??[]);
const raw=o=>o?.toObject?.()??o;
const titleCase=s=>String(s??"").replace(/\b\w/g,c=>c.toUpperCase());
const plain=s=>String(s??"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
const unique=a=>[...new Set(a.filter(Boolean))];
const label=s=>String(s??"").replace(/\s*\(EC\)$/,"");
const currency=i=>/^Currency\s*-/i.test(i.name);
const rows=o=>Object.values(o??{}).filter(v=>v&&typeof v==="object");
const textValue=s=>String(s??"").trim();
const sentenceList=s=>String(s??"").trim().split(/\n+|(?<=[.!?])\s+(?=[A-Z“])/u).map(x=>x.trim()).filter(Boolean);
export async function readJournalContext(d,{ensureLinks=false,created=null}={}){
 const identities={},actors={},items={};
 if(typeof fromUuid!=="function")return {identities,actors,items};
 for(const a of d.actors??[]){const doc=a.uuid&&await fromUuid(a.uuid);if(doc)actors[a.id]=all(doc.items).map(i=>({name:i.name,type:i.type,uuid:i.uuid,img:i.img,system:raw(i.system)}));}
 for(const x of d.items??[]){const doc=x.uuid&&await fromUuid(x.uuid);if(!doc)continue;items[x.id]={system:raw(doc.system),img:doc.img};const meta=doc.getFlag?.(ID,"hiddenIdentity");if(meta){let publicDoc=all(globalThis.game?.items).find(i=>i.getFlag?.(ID,"identityTemplate")===meta.template&&i.getFlag?.(ID,"identityRole")==="ordinary");if(!publicDoc&&ensureLinks)publicDoc=await ensureOrdinaryJournalSource(doc,meta,created);identities[x.id]={...meta,publicUuid:publicDoc?.uuid};}}
 return {identities,actors,items};
}
export function renderJournalPages(d,h,ctx={}){
 const {esc,linkedText,phaseRows,triggerLabel,elementLabels,safePath}=h;
 const link=(x,n=x?.name)=>x?.uuid?`@UUID[${esc(x.uuid)}]{${esc(n)}}`:esc(n);
 // Paragraphs are plain text, not injected HTML. Break at source boundaries,
 // then sentence boundaries when dense. Never move conditional clauses.
 const para=(s,split=false)=>{const blocks=split?sentenceList(s):String(s??"").split(/\n+/).map(x=>x.trim()).filter(Boolean);return blocks.map(x=>"<p>"+linkedText(d,x)+"</p>").join("");};
 const heading=(n,c)=>c?`<h2>${esc(n)}</h2>${c}`:"";
 const sub=(n,c)=>c?`<h3>${esc(n)}</h3>${c}`:"";
 const img=(path,alt,size=88)=>safePath(path)||(/^icons\/[\w/.-]+\.svg$/.test(path??"")&&!path.includes(".."))?`<img src="${esc(path)}" alt="${esc(alt)}" width="${size}" style="max-width:100%;height:auto;float:left;margin:0 12px 8px 0">`:"";
 const card=(picture,name,content,size=88)=>`<div style="display:flow-root;margin:12px 0">${img(picture,name,size)}<p><strong>${name}</strong></p>${content}</div>`;
 const list=values=>values.length?"<ul>"+values.map(v=>"<li>"+v+"</li>").join("")+"</ul>":"";
 const parts=String(d.background??"").split(/\n\s*(CAST AND ROLEPLAY|SUPPORTING CAST)\s*\n/);
 const bg=parts[0],castSections={};for(let i=1;i<parts.length;i+=2)castSections[parts[i]]=parts[i+1];
 const native=(a)=>{const live=ctx.actors?.[a.id];const src=a.data?.items??[];return src.map(i=>{const m=live?.find(x=>x.type===i.type&&label(x.name).toLowerCase()===label(i.name).toLowerCase());return {...i,uuid:m?.uuid,img:m?.img??i.img};});};
 function gearText(i,a){
  const text=plain(i.system?.description);const before=text.split(/Encounter use:/i)[0].trim();
  // Avoid reproducing the entire actor biography on every gear row.
  const own=before.startsWith(i.name+".")?before.slice(i.name.length+1).trim():before;
  const bio=plain(a.data?.system?.bio?.background);
  if(own&&own!==bio&&!own.startsWith(bio)&&own.length<260)return own;
  const candidates=sentenceList([a.text,a.data?.system?.bio?.tactics].filter(Boolean).join("\n"));
  const term=i.name.toLowerCase().replace(/\b(?:a|the|of)\b/g,"").trim(),words=term.split(/\s+/).filter(x=>x.length>3);
  const match=candidates.find(t=>t.toLowerCase().includes(term))??candidates.find(t=>words.some(w=>t.toLowerCase().includes(w)));
  if(match&&match.length<250)return match;
  if(i.type==="weapon")return "Carried weapon"+(i.system?.baseDamage?" · Damage "+i.system.baseDamage:"")+".";
  if(i.type==="armor")return "Worn protection"+(i.system?.baseProtection?" · Protection "+i.system.baseProtection:"")+".";
  return "";
 }
 const relevant=(i,p,a)=>{
  if(!p)return true;
  const hay=[p.narration,p.guidance,...phaseRows(d,"events",p.id).map(e=>e.text)].join(" ").toLowerCase();
  const term=label(i.name).toLowerCase(),parts=term.split(/\s+/).filter(w=>w.length>=4&&!["weapon","armor","armour","ordinary"].includes(w));
  if(hay.includes(term)||parts.some(w=>hay.includes(w)))return true;
  const combat=(p.elements??[]).some(e=>e.name==="Combat")||/(?:combat|attack|attacks|fight|defend|ambush|retreat|strike|predator)/i.test(hay);
  return combat&&(["weapon","armor"].includes(i.type)||rules.has(i.type)&&String(a.data?.system?.bio?.tactics??"").toLowerCase().includes(term));
 };
 const ruleList=(a,p=null)=>list(native(a).filter(i=>rules.has(i.type)&&relevant(i,p,a)).map(i=>{
  const tiers=["novice","adept","master"].filter(t=>i.system?.[t]?.isActive).map(titleCase);
  return link(i)+(tiers.length?" — "+esc(tiers.join(", ")):i.system?.level?" — "+esc("Level "+i.system.level):"");
 }));
 const equipment=(a,p=null)=>list(native(a).filter(i=>!rules.has(i.type)&&!currency(i)&&relevant(i,p,a)).map(i=>link(i)+(gearText(i,a)?" — "+esc(gearText(i,a)):"")));
 const funds=a=>{const coins=native(a).filter(currency).map(i=>esc(i.name.replace(/^Currency\s*-\s*/i,""))+": "+esc(i.system?.number??0));return coins.length?"<p><strong>Personal Funds (not automatic rewards):</strong> "+coins.join(" · ")+"</p>":"";};
 const actorFull=a=>{const bio=a.data?.system?.bio??{};const facts=unique([bio.race,bio.age?(/^\d+$/.test(String(bio.age))?bio.age+" years":bio.age):null,bio.occupation,a.disposition]).map(esc).join(" · ");
  const text=castSections["CAST AND ROLEPLAY"]?.split(/\n+/).find(x=>x.startsWith(a.name+":"))?.slice(a.name.length+1).trim()??a.text??a.description;
  const role=para(text,true);
  return card(a.image,link(a), (facts?"<p>"+facts+"</p>":"")+(bio.appearance?"<p><strong>Appearance:</strong> "+esc(bio.appearance)+"</p>":"")+role+(a.data?.system?.bio?.personalGoal&&!String(text).includes(a.data.system.bio.personalGoal)?para(a.data.system.bio.personalGoal):"")+sub("Abilities, Traits and Mystical Powers",ruleList(a))+sub("Equipment",equipment(a))+funds(a));
 };
 const supporting=castSections["SUPPORTING CAST"]?castSections["SUPPORTING CAST"].split(/\n+/).filter(Boolean):[];
 const minor=(d.actors??[]).filter(a=>supporting.some(line=>line.startsWith(a.name+" —")||line.startsWith(a.name+":")));
 const major=(d.actors??[]).filter(a=>!minor.includes(a));
 function value(sys,fallback){
  const f=priceFormula(sys)??(diceValue.test(String(sys?.cost??""))?sys.cost:null)??(diceValue.test(String(fallback??""))?fallback:null);
  if(f)return `[[/roll ${esc(f)}]] [[${esc(f)}]] thaler`;
  const v=String(sys?.cost??fallback??"").trim();
  return v?esc(v)+( /thaler/i.test(v)?"":" thaler"):"Not specified";
 }
 function reward(x){
  const sys=ctx.items?.[x.id]?.system??x.data?.system??{},id=ctx.identities?.[x.id];
  const type=x.rewardClass??(sys.isArtifact?"Artifact":"Item");
  const power=rows(sys.power).map(p=>"<p><strong>"+esc(p.name??"Power")+"</strong>"+(p.action?" · "+esc(({A:"Active",P:"Passive",R:"Reaction",F:"Free",S:"Special",M:"Movement",T:"Full Turn"})[p.action]??p.action):"")+(p.corruption?" · Corruption: "+esc(p.corruption):"")+"</p>"+para(p.description,true)).join("");
  const body=para(x.description||x.text||plain(sys.description),true)+(power?sub("Powers and Use",power):"")+(x.phases?.length?"<p><strong>Available in:</strong> "+esc(x.phases.map(id=>d.phases.find(p=>p.id===id)?.name??id).join(", "))+"</p>":"");
  if(!id)return card(x.image,link(x),"<p><strong>"+esc(type)+" · Value:</strong> "+value(sys)+"</p>"+body);
  const p=id.publicItem,t=id.trueItem;
  return `<div style="margin:16px 0"><h3>${esc(x.name)}</h3>${card(p.img,id.publicUuid?link({uuid:id.publicUuid,name:p.name}):esc(p.name),"<p><strong>Apparent Identity — Curiosity · Value:</strong> "+value(p.system,p.value)+"</p>"+para(p.description),84)}${card(t.img??x.image,link(x,t.name??x.name),"<p><strong>True Identity (GM Only) — "+esc(t.classification??type)+" · Value:</strong> "+value(t.system??sys,t.value)+"</p>"+body,84)}</div>`;
 }
 const relevantItems=xs=>xs.map(reward).join("");
 const tables=xs=>xs.map(x=>card("",link(x),[["Purpose",x.description],["When to Roll",x.rollWhen],["Frequency",x.frequency]].filter(([,v])=>v).map(([n,v])=>"<p><strong>"+n+":</strong> "+linkedText(d,v)+"</p>").join("")+(x.entries?.length?sub("Possible Results",list(x.entries.map(v=>linkedText(d,v)))):""))).join("");
 const locations=unique([d.region,d.habitat]).join(" · ");
 // Explicit sort and stable semantic page key. Foundry renders its own page
 // name, so do not render a duplicate h1 within text.content.
 const page=(name,key,sort,content)=>({name,type:"text",sort:(sort+1)*100000,flags:{[ID]:{guidePage:key,guideLayout:3,guideBaseline:content}},text:{format:1,content}});
 const trackersHTML=cs=>list(cs.map(c=>"<strong>"+esc(c.label)+"</strong> · "+esc(c.initial)+" ("+esc(c.min)+"–"+esc(c.max)+")<br>"+esc(trackerHint(d,c))+"<br>"+Array.from({length:Math.min(50,Math.max(0,Math.floor(c.max-c.min)+1))},(_,i)=>esc(c.min+i+": "+trackerLevel(d,c,c.min+i))).join(" · ")));
 const overview=(d.image&&safePath(d.image)?`<div style="margin:0 0 12px">${img(d.image,d.title,240)}<p><strong>${esc(locations)}</strong></p>${para(d.synopsis)}</div><div style="clear:both"></div>`:para(d.synopsis))+heading("GM Background",para(bg,true))+heading("Principal Cast and Roleplaying",major.map(actorFull).join(""))+heading("Supporting Cast",minor.map(actorFull).join("")+supporting.filter(line=>!minor.some(a=>line.startsWith(a.name+" —")||line.startsWith(a.name+":"))).map(x=>para(x)).join(""))+heading("Preparation and Locations",para(d.preparation))+heading("Treasures and Artifacts",relevantItems(d.items??[]))+heading("Roll Tables",tables((d.tables??[]).filter(x=>!x.phases?.length)))+heading("Encounter-Specific Trackers",trackersHTML(phaseRows(d,"counters",null)))+heading("Scaling",para(d.scaling,true));
 const phases=d.phases.map((p,i)=>{
  const guidance=sentenceList(p.guidance),guide=guidance.map(t=>{const kind=/\b(?:Vigilant|Cunning|Resolute|Strong|Quick|Discreet|Accurate|Persuasive)\s*(?:[+−-]\s*\d|test|check|vs\b)/i.test(t)?"Test":/^(?:On failure|Failure|If (?:they|the PCs) fail|On success|Success|Partial success)\b/i.test(t)?"Consequence":/^(?:Essential clue|Clue|Evidence|Reveal)\b/i.test(t)?"Clue":"";return "<p>"+(kind?"<strong>"+kind+":</strong> ":"")+linkedText(d,t)+"</p>";}).join("");
  const actors=phaseRows(d,"actors",p.id).map(a=>{
   const specific=guidance.filter(t=>t.toLowerCase().includes(a.name.toLowerCase()));
   const tactical=/(?:combat|attack|attacks|fight|defend|ambush|retreat|strike|predator)/i.test(p.guidance??"")||(p.elements??[]).some(e=>e.name==="Combat");
   return card(a.image,link(a),para(a.description)+(specific.length?para(specific.join("\n"),true):"")+(tactical&&a.data?.system?.bio?.tactics?sub("Tactics",para(a.data.system.bio.tactics,true)):"")+sub("Relevant Equipment",equipment(a,p))+sub("Abilities and Powers",ruleList(a,p)));
  }).join("");
  const objectives=phaseRows(d,"objectives",p.id),events=phaseRows(d,"events",p.id),counters=phaseRows(d,"counters",p.id);
  const phaseArt=p.image&&p.image!==d.image&&safePath(p.image)?`<div style="display:flow-root;margin:0 0 10px">${img(p.image,p.name,180)}</div>`:"";
  return page((i+1)+". "+p.name,"phase:"+p.id,i+1,phaseArt+heading("Read Aloud","<blockquote>"+String(p.narration??"").split(/\n+/).filter(Boolean).map(t=>"<p>"+esc(t)+"</p>").join("")+"</blockquote>")+heading("GM Guidance",guide)+heading("Phase Objectives",list(objectives.map(o=>linkedText(d,o.label))))+heading("Phase Trackers",trackersHTML(counters))+heading("Events and Consequences",events.map(e=>sub(e.title,"<p><strong>Trigger:</strong> "+esc(triggerLabel(e.trigger,d))+"</p>"+para(e.text,true))).join(""))+heading("Actors and Creatures",actors)+heading("Relevant Items and Treasures",relevantItems(phaseRows(d,"items",p.id)))+heading("Roll Tables",tables(phaseRows(d,"tables",p.id)))+heading("Scenes",list(phaseRows(d,"scenes",p.id).map(x=>link(x))))+heading("Phase Progression","<p>"+(i+1<d.phases.length?"Next listed phase: "+esc(d.phases[i+1].name)+". Follow the players’ decisions; phases need not be linear.":"Resolve the encounter when the outcome is established.")+"</p>"));
 });
 return [page("Encounter Overview","overview",0,overview),...phases,page("Outcomes and Rewards","outcomes",phases.length+1,heading("Resolutions and Consequences",list((d.resolutions??[]).map(x=>linkedText(d,x))))+heading("Rewards and Treasures",relevantItems(d.items??[]))+heading("Other Actors and Creatures",phaseRows(d,"actors",null).map(actorFull).join(""))+heading("Roll Tables",tables(phaseRows(d,"tables",null)))+heading("Scenes",list(phaseRows(d,"scenes",null).map(x=>link(x)))))];
}
