'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const code = fs.readFileSync(path.join(__dirname, '..', 'assets/js/launch-feed.js'), 'utf8');
const global = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/upcoming_global.json'), 'utf8'));
const nearPlaceholder = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/upcoming_live.json'), 'utf8'));
assert.equal(nearPlaceholder.horizon_hours, 72);
assert(['awaiting_first_successful_sync','complete_from_source_at_fetch_time'].includes(nearPlaceholder.coverage_status));
const now = new Date();
const iso = t => new Date(t).toISOString();
const near = {
 schema_version:1, source:'LL2', count:1, horizon_hours:72,
 updated_utc:iso(now), coverage_status:'complete_from_source_at_fetch_time',
 window_start_utc:iso(now), window_end_utc_exclusive:iso(+now + 72*3600000),
 launches:[{ll2_id:'live-123',net:iso(+now+3600000),net_precision:'Minute',status:'TBC', launch_name:'New upcoming launch'}]
};
const local = {...global, updated_utc:iso(+now - 5*3600000), launches:[
 {ll2_id:'older-launch',net:iso(+now+2*3600000),net_precision:'Day',status:'TBC'},
 {ll2_id:'overdue',net:iso(+now-5*3600000),net_precision:'Minute',status:'TBC'},
 {ll2_id:'cancelled',net:iso(+now+3600000),net_precision:'Minute',status:'Cancelled'},
], count:3};
const saved = new Map();
let failing = false;
const w = {localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},
 fetch:async url=>{ if(failing)throw new Error('network down');
  return {ok:true,json:async()=>url.includes('upcoming_live.json')?near:local}; }};
const ctx={window:w, Promise, Map, Set, Date, Number, String};
vm.createContext(ctx);vm.runInContext(code,ctx);
(async()=>{
 const feed=w.RASPEHRLaunchFeed;
 const doc=await feed.load(true);
 assert.equal(doc.launches.length,1); // Verified near-term feed supersedes missing/stale nearby global rows.
 assert.equal(doc.near_updated_utc,near.updated_utc);
 assert.equal(feed.next(doc).ll2_id,'live-123');
 failing=true;
 const offline=await feed.load(true);
 assert.equal(feed.next(offline).ll2_id,'live-123');
 assert.equal(offline.fallback,true);
 const w2={localStorage:w.localStorage, fetch:async()=>{throw new Error('offline')}};
 const ctx2={window:w2, Promise, Map, Set, Date, Number, String};
 vm.createContext(ctx2);vm.runInContext(code,ctx2);
 const old=await w2.RASPEHRLaunchFeed.load(true);
 assert.equal(w2.RASPEHRLaunchFeed.next(old).ll2_id,'live-123');
 assert.equal(w2.RASPEHRLaunchFeed.next({launches:[{ll2_id:'a',net:iso(+now-30*60000),net_precision:'Minute',status:'TBC'}]}),null);
 assert.equal(w2.RASPEHRLaunchFeed.next({launches:[{ll2_id:'a',net:iso(+now+3600000),net_precision:'Minute',status:'Cancelled'}]}),null);
 assert.equal(w2.RASPEHRLaunchFeed.next({launches:[{ll2_id:'a',net:iso(+now-2*3600000),net_precision:'Day',status:'TBC'}]}).ll2_id,'a');
 console.log('PASS: merged live feed, chronological next launch, offline cache, dismissed terminal statuses, day precision');
})().catch(e=>{console.error(e);process.exitCode=1});
