import test from "node:test";
import assert from "node:assert/strict";
import {trackerLevel,trackerHint} from "../scripts/tracker-levels.mjs";
import {logAction,activityRows,activityHTML,recoveryActivity} from "../scripts/activity-log.mjs";
test("tracker describes the current level and custom author guidance",()=>{
 const def={id:"ee-032-the-barge-of-reed-names",events:[{title:"Visibility Peaks",text:"Trader spots cargo.",trigger:{kind:"counter",id:"visibility",value:3}}]};
 const c={label:"Visibility",id:"visibility",min:0,max:3};
 assert.equal(trackerLevel(def,c,1),"Risk of Discovery");
 assert.equal(trackerLevel(def,c,3),"Trader Spots Cargo");
 assert.match(trackerHint(def,c),/Visibility ≥ 3: Visibility Peaks/);
 assert.equal(trackerLevel(def,{...c,levels:{"1":"Hidden by reeds"}},1),"Hidden by reeds");
});
test("activity logs actual timestamps and leaves legacy dates unknown",()=>{
 const run={id:"r",log:["Legacy entry"]};
 logAction(run,"Entered Phase Two",7,1700000000000);
 const rows=activityRows(run);
 assert.equal(rows[0].day,7);
 assert.equal(rows[1].at,undefined);
 assert.match(activityHTML(rows),/Day 7/);
 assert.match(activityHTML(rows),/Legacy entry — timestamp unavailable/);
});
test("private scoped recovery activity ignores public journals and other runs",()=>{
 const data={a:{batchScope:"r",activity:[{text:"Awarded item",at:10}]},b:{batchScope:"other",activity:[{text:"Other",at:11}]}};
 const j={ownership:{default:0},getFlag(_s,k){return k==="symbaroumRecoveryV1"?true:data;}};
 assert.deepEqual(recoveryActivity({id:"r"},[j],new Map()),[{text:"Awarded item",at:10}]);
 j.ownership.default=2;
 assert.deepEqual(recoveryActivity({id:"r"},[j],new Map()),[]);
});
