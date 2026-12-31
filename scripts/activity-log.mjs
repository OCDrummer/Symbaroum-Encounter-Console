// Metadata lives beside legacy string logs; old records are never assigned fictional timestamps.
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function logAction(run,text,day=run.activityDay??run.context?.day,at=Date.now()){
 const index=(run.log??=[]).length;run.log.push(String(text));
 (run.logMeta??={})[index]={day:Number.isInteger(day)?day:null,at};run.updatedAt=at;
}
export function activityRows(run,extra=[]){
 return [...(run.log??[]).map((text,i)=>({text,...run.logMeta?.[i],index:i})),...extra.filter(r=>r.at>(run.logClearedAt??0))].sort((a,b)=>(b.at??0)-(a.at??0)||(b.index??0)-(a.index??0));
}
export function activityHTML(rows){
 return '<div class="sec-activity-log">'+rows.map(r=>{
 const t=r.at?new Date(r.at):null;
 const label=t?(r.day==null?"—":"Day "+r.day)+" · "+t.toLocaleTimeString(undefined,{hour:"2-digit",minute:"2-digit",hour12:false}):"—";
 return '<div class="sec-activity-row"><time title="'+esc(t?t.toLocaleString():"Legacy entry — timestamp unavailable")+'">'+esc(label)+'</time><span>'+esc(r.text)+'</span></div>';
 }).join("")+'</div>';
}
export function recoveryActivity(run,journals,users){
 const scope="symbaroum-encounter-console";
 const j=Array.from(journals?.contents??journals??[]).find(x=>x.getFlag?.(scope,"symbaroumRecoveryV1")===true);
 if(!j||Object.entries(j.ownership??{}).some(([id,v])=>v>0&&(id==="default"||!users?.get?.(id)?.isGM)))return [];
 return Object.values(j.getFlag(scope,"recoveries")??{}).filter(r=>r.batchScope===run.id).flatMap(r=>Array.isArray(r.activity)?r.activity:[]);
}
