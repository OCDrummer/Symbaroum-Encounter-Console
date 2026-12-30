import {variableTemplate,priceFormula} from "./value-rolls.mjs";
import {ensureItemRoot,ensureItemParent} from "./item-hierarchy.mjs";
const ID="symbaroum-encounter-console";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let reading;
const associations=()=>reading??=fetch("modules/"+ID+"/encounters/identity-associations.json").then(r=>r.ok?r.json():{entries:[]});
export async function ensureEncounterIdentity(d,x,doc,{sourceOnly=false}={}){
 if(!game.user?.isGM||!doc?.system?.isArtifact)return;
 const rows=(await associations()).entries,idx=rows.findIndex(r=>r.encounter_id===d.id&&r.item_id===x.id);
 if(idx<0)return;const row=rows[idx];
 if(Object.entries(doc.ownership??{}).some(([u,v])=>v>0&&(u==="default"||!game.users.get(u)?.isGM)))throw Error("Restrict the reward source to GM only before reimporting.");
 let sys=structuredClone(doc.system?.toObject?.()??doc.system);
 if(row.true_value&&!String(sys.cost??"").trim()&&!priceFormula(sys)&&!/(?:estimated value|appraised value|value \(thaler\)|appraisal)/i.test(sys.description??"")){
  const next=variableTemplate(sys,row.true_value);await doc.update({"system.cost":next.cost,"system.description":next.description});sys=next;
 }
 const img=doc.img,mundaneImg="modules/"+ID+"/assets/identity-mundane/"+String(idx+1).padStart(4,"0")+".webp";
 const plain={state:"other",number:1,cost:row.apparent_value,isArtifact:false,power:{},description:"<p>"+esc(row.ordinary_description)+"</p><p>Estimated value: "+esc(row.apparent_value)+" thaler</p>"};
 if(doc.type==="weapon")Object.assign(plain,{reference:sys.reference,baseDamage:({"short":"1d6","1handed":"1d8","long":"1d8","heavy":"1d10","thrown":"1d6","shield":"1d4","ranged":"1d8","unarmed":"1d4"})[sys.reference]??"1d6",bonusDamage:"",attribute:"accurate",qualities:{}});
 if(doc.type==="armor")Object.assign(plain,{reference:sys.reference,baseProtection:sys.baseProtection==="0"?"0":sys.baseProtection==="1d8"||sys.baseProtection==="1d10"?"1d8":sys.baseProtection==="1d6"?"1d6":"1d4",bonusProtection:"",impeding:sys.impeding,qualities:{}});
 const identity={template:row.association_id,type:doc.type,publicItem:{name:row.ordinary_name,img:mundaneImg,description:row.ordinary_description,value:row.apparent_value,system:variableTemplate(plain)},trueItem:{name:doc.name,img,classification:row.category,value:row.true_value||sys.cost||"",isArtifact:true,system:variableTemplate(sys),nativePowers:sys.power}};
 if(JSON.stringify(doc.getFlag(ID,"hiddenIdentity"))!==JSON.stringify(identity))await doc.update({["flags."+ID+".hiddenIdentity"]:identity,["flags."+ID+".identityTemplate"]:row.association_id,["flags."+ID+".identityRole"]:"revealed"});
 if(sourceOnly)return;
 const root=await ensureItemRoot(ID);
 for(const role of ["ordinary","concealed"]){
  let folder=game.folders.find(f=>f.type==="Item"&&f.getFlag(ID,"identityRole")===role&&(role==="ordinary"||f.getFlag(ID,"category")===row.category));
  if(!folder)folder=await Folder.create({name:role==="ordinary"?"Ordinary Encounter Curiosities":"Unidentified Encounter "+(row.category==="Artifact"?"Artifacts":"Treasures"),type:"Item",folder:root.id,flags:{[ID]:{identityRole:role,category:row.category}}});
  await ensureItemParent(folder,root);
  const existing=game.items.find(i=>i.getFlag(ID,"identityTemplate")===row.association_id&&i.getFlag(ID,"identityRole")===role);
  const data={name:row.ordinary_name,img:mundaneImg,type:doc.type,system:variableTemplate(plain),folder:folder.id,ownership:{default:0},flags:{[ID]:{identityRole:role,identityTemplate:row.association_id,...(role==="concealed"?{hiddenIdentity:identity}:{})}}};
  if(!existing)await Item.create(data);else if(existing.name!==data.name||existing.img!==mundaneImg||existing.system.cost!==plain.cost)await existing.update(data);
 }
}


// A real, private ordinary-identity source for the GM Guide. Do not replace an
// existing template or expose the true item. Old installations may lack this
// source because earlier staged imports created only a hidden-identity flag.
export async function ensureOrdinaryJournalSource(doc,identity,created=null){
 if(!game.user?.isGM||!identity?.publicItem||!identity.template)return null;
 if(Object.entries(doc.ownership??{}).some(([u,v])=>v>0&&(u==="default"||!game.users.get(u)?.isGM)))return null;
 const existing=Array.from(game.items??[]).find(i=>i.getFlag?.(ID,"identityTemplate")===identity.template&&i.getFlag?.(ID,"identityRole")==="ordinary");
 if(existing)return existing;
 const root=await ensureItemRoot(ID);
 let folder=game.folders.find(f=>f.type==="Item"&&f.getFlag(ID,"identityRole")==="ordinary");
 if(!folder)folder=await Folder.create({name:"Ordinary Encounter Curiosities",type:"Item",folder:root.id,flags:{[ID]:{identityRole:"ordinary"}}});
 await ensureItemParent(folder,root);
 const p=identity.publicItem;const item=await CONFIG.Item.documentClass.create({name:p.name,type:identity.type??doc.type,img:p.img,system:variableTemplate(p.system??{}),folder:folder.id,ownership:{default:0},flags:{[ID]:{identityRole:"ordinary",identityTemplate:identity.template}}});
 if(!item)throw Error("Could not create ordinary identity source: "+p.name);
 created?.push(item);return item;
}
