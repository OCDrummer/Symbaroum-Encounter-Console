// Collection-specific GM-facing meanings; existing and custom packages retain their own mechanics.
// Authors may define levels and adjustment text directly in their SEEF counter.
const reviewed={
"stillroot activity":["Dormant Network","Threads Stirring","Network Reacting","Palehart Approaches","Husks Emerge"],
"deadline":["Time Available","Time Tightening","Decision Imminent","Deadline Reached"],
"exposure":["Concealed","Suspicion Growing","Search Intensifies","Lerna Moved"],
"load":["Stable Cage","Load Building","Cage Straining","Cage Slips"],
"water level":["Crossing Clear","Water Rising","Crossing Threatened","Low Crossing Flooded"],
"delay":["Time Available","Delay Noticed","Supervisor Approaches","Supervisor Arrives"],
"air":["Ventilation Stable","Dust Building","Air Compromised","Dust Vents"],
"spoilage":["Nursery Stable","Wash Spreading","Adjacent Row at Risk","Storm Spreads Wash"],
"smoke":["Air Clear","Smoke Building","Smoke Dense","Dangerous Exposure"],
"drift":["Boat Secured","Current Pulling","Mooring Strained","Boat Slips"],
"heat":["Beam Controlled","Heat Building","Records Threatened","Heat Peaks"],
"fatigue":["Watchman Alert","Watchman Weary","Exhaustion Imminent","Eraldo Collapses"],
"petals":["Petals Undisturbed","Petals Stirring","Exposure Imminent","Corrupting Exposure"],
"fractures":["Platform Stable","Cracks Spreading","Platform Unstable","Platform Slides"],
"audit":["Catalogue Secure","Scrutiny Increasing","Deputy Approaches","Deputy Demands Removal"],
"list":["Ferry Level","Ferry Tilting","Passengers Unsteady","Passenger Slips"],
"panic":["Flock Calm","Flock Restless","Flock Agitated","Sheep Bolts"],
"resonance":["Roof Quiet","Vibration Building","Roof Resonant","Resonance Peaks"],
"care":["Patients Supported","Care Strained","Support Urgent","Care Crisis"],
"tension":["Dialogue Open","Tension Rising","Gate Threatened","Gate Closes"],
"flood":["Access Clear","Water Rising","Access Threatened","Flood Peaks"],
"alarm":["Undetected","Creature Alert","Attack Imminent","Swoop"],
"echoes":["Well Quiet","Echoes Growing","Pelario Drawn In","Pelario Attempts Climb"],
"sequence errors":["Mechanism Stable","Error Recorded","Guardian Alert","Warning Strike"],
"thaw":["Ice Stable","Ice Softening","Crossing Precarious","Thaw Peaks"],
"market tension":["Market Calm","Rumor Spreading","Rivals Gathering","Rivals Approach"],
"spore density":["Air Clear","Spores Increasing","Dense Spores","Dangerous Exposure"],
"pressure":["Pipe Stable","Pressure Building","Pipe Straining","Pipe Bursts"],
"disagreement":["Parties Talking","Disagreement Growing","Dialogue Fragile","Parties Separate"],
"visibility":["Undetected","Risk of Discovery","Discovery Imminent","Trader Spots Cargo"],
"queue":["Orderly Queue","Crowd Restless","Tempers Rising","Distribution at Risk"],
"cracking":["Platform Stable","Cracks Forming","Platform Failing","Platform Drops"],
"misalignment":["Statues Aligned","Alignment Slips","Sentinel Alert","Sentinel Strikes"],
"wind":["Bridge Stable","Wind Rising","Planks Straining","Plank Breaks"],
"rumors":["Discretion Maintained","Rumors Starting","Rumors Spreading","Public Scrutiny"],
"drain":["Drain Dormant","Drain Increasing","Sleeping Target at Risk","Dangerous Drain"],
"jam":["Mechanism Clear","Mechanism Sticking","Jam Imminent","Mechanism Locks"],
"disturbance":["Nest Quiet","Signs of Disturbance","Crawler Alert","Disturbance Peaks"],
"fuel loss":["Fuel Adequate","Fuel Diminishing","Warmth at Risk","Dangerous Cold"],
"claims":["Claims Unresolved","Dispute Growing","Work at Risk","Work Halts"],
"depth":["Safe Foothold","Water Deepening","Route Precarious","Depth Peaks"]
};
export function trackerLevel(def,c,value){
 const custom=c.levels?.[String(value)];
 if(typeof custom==="string"&&custom.trim())return custom;
 const known=/^ee-0\d\d-/.test(def?.id??"")&&value>=0&&Number.isInteger(value)?reviewed[c.label.toLowerCase()]?.[value]:null;
 if(known)return known;
 const hit=(def.events??[]).find(e=>e.trigger?.kind==="counter"&&e.trigger.id===c.id&&e.trigger.value===value);
 if(hit)return hit.title;
 return value===c.min?"Minimum":value===c.max?"Maximum":"In Progress";
}
export function trackerHint(def,c){
 const thresholds=(def.events??[]).filter(e=>e.trigger?.kind==="counter"&&e.trigger.id===c.id).map(e=>c.label+" ≥ "+e.trigger.value+": "+e.title+" — "+e.text);
 return [c.adjustment||"Increase only when the GM guidance calls for it or the described pressure worsens. Decrease only when a player action actually reduces that pressure; fired events stay fired.",...thresholds].join(" ");
}
export function trackerColor(c,value){return value>=c.max?"#96392f":value>c.min?"#8b662b":"#31583e";}
