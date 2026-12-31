import {worldActors,automaticActors,normalizeName} from "./roster.mjs";
// Read-only compatibility adapter for Adventure Console 1.1.27's persisted GM state.
export const ADVENTURE_ID="symbaroum-adventure-console";
export const EXPEDITION_KEY="symbaroumAdventureExpeditionV1", PREFERENCES_KEY="symbaroumAdventurePreferencesV1";
const parse=v=>typeof v==="string"?JSON.parse(v):v;
const regions={Bright:"Bright Davokar",Wild:"Wild Davokar",Dark:"Dark Davokar"};
const habitats={forest:"Forest",water:"Water",Mountain:"Mountain",Underworld:"Underworld"};
export function adventureContext(user,actors=[],assigned=[],controlled=[]){
 try{
 const e=parse(user.getFlag(ADVENTURE_ID,EXPEDITION_KEY))||{},p=parse(user.getFlag(ADVENTURE_ID,PREFERENCES_KEY))||{};
 const day=Number.isSafeInteger(e.day)&&e.day>=0?e.day:0;
 const elapsed=Number.isSafeInteger(e.elapsedDays)&&e.elapsedDays>=0?e.elapsedDays:day;
 const all=worldActors(actors);const lookup=new Map(all.map(a=>[a.uuid,a]));
 const party=Array.isArray(e.roster)?e.roster.filter(u=>lookup.has(u)):automaticActors(all,assigned,e.autoExclusions??[]).map(a=>a.uuid);
 const ids=[...new Set(party.map(u=>u.startsWith("Actor.")?u.slice(6):u))];
 const partyStatus=Object.fromEntries(ids.map(i=>[i,e.health?.["Actor."+i]?.transformed?"Abomination":e.deathTests?.["Actor."+i]?.dead?"Dead":e.partyStatus?.["Actor."+i]==="Absent"?"Absent":(e.health?.["Actor."+i]?.mode==="console"?e.health?.["Actor."+i]?.tough:all.find(a=>a.id===i)?.system?.health?.toughness?.value)===0?"Incapacitated":e.partyStatus?.["Actor."+i]??"Active"]));
 return {dayCounts:e.dayCounts??{travel:day,exploration:0,downtime:0},autoExclusions:e.autoExclusions??[],partyStatus,day:day+1,elapsed,source:user.id,region:regions[p.reg??"Bright"]||p.reg,habitat:habitats[p.hab??"forest"]||p.hab,party:[...new Set(party.map(u=>u.startsWith("Actor.")?u.slice(6):u))]};
 }catch{return null;}
}
export function applyAdventureContext(s,ctx,tick){
 if(!ctx)return [];
 const prev=s.adventureClock;let fired=[];
 // Only durable elapsed-day increments tick encounter timers. A display counter correction is not elapsed time.
 if(prev?.source===ctx.source&&ctx.elapsed>prev.elapsed){
 const delta=ctx.elapsed-prev.elapsed;
 fired=tick(s,delta);
 }
 s.context={...s.context,region:ctx.region,habitat:ctx.habitat,day:ctx.day,dayCounts:ctx.dayCounts??{travel:Math.max(0,ctx.day-1),exploration:0,downtime:0},party:ctx.party,partyStatus:ctx.partyStatus??{},autoExclusions:ctx.autoExclusions??[]};
 s.adventureClock={source:ctx.source,elapsed:ctx.elapsed};return fired;
}

export function rostersEqual(a,b){const norm=x=>JSON.stringify({party:[...new Set(x.party??[])].sort().map(id=>[id,x.partyStatus?.[id]??"Active"]),exclusions:[...new Set((x.autoExclusions??[]).map(normalizeName))].sort()});return norm(a)===norm(b);}
