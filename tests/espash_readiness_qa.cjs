const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const app=fs.readFileSync(path.join(process.argv[2]||'site-overlay','assets/js/app.js'),'utf8');
const section=app.slice(app.indexOf('  function isEspashDeployment()'),app.indexOf('  // A2 temporary country lens'));
let n=0;
function test(host, opts={}) {
 let ready=false, calls=0, now=1000;
 const c={window:{location:{hostname:host}},Date:{now:()=>now},mapStyleTransitionPending:!!opts.pending,splashMapStyleReady:false,mapStyleVeilTimer:1,activeMapStyleMode:'online',BASEMODE:'online',activeOnlineStyleUrl:'dark',onlineStyleUrl:()=>opts.wrong?'light':'dark',basemapSourceIds:['native'],lastOnlineTileAt:opts.noTile?0:1,
 map:{areTilesLoaded:()=>false,isSourceLoaded:()=>{calls++;return !opts.nativePending},getStyle:()=>({layers:[{id:'roads',source:'native'}]}),queryRenderedFeatures:()=>opts.rendered?[{}]:[]},
 hideMapStyleVeil(){ready=true},mapStyleWatchdogTimer:0,$:()=>null,maybeReleaseSplash(){},onBasemapRendered(){}};
 vm.createContext(c);vm.runInContext(section,c);
 c.checkEspashRenderedBasemap(); return {ready,calls,c,advance(ms){now+=ms;}};
}
function ok(condition,label){assert.ok(condition,label);n++;console.log('PASS '+label)}
for(const host of ['espash.ir','www.espash.ir','new.espash.ir','www.new.espash.ir'])ok(test(host).ready,host+' eligible native frame');
ok(!test('orbita-site.onrender.com').ready,'Render unaffected');
ok(!test('espash.ir.evil.test').ready,'unrelated hostname unchanged');
ok(!test('espash.ir',{pending:true}).ready,'transition guard');
ok(!test('espash.ir',{wrong:true}).ready,'wrong style never revealed');
ok(!test('espash.ir',{nativePending:true}).ready,'pending native tiles never revealed');
ok(!test('espash.ir',{noTile:true}).ready,'no tile or native feature never revealed');
ok(test('espash.ir',{noTile:true,rendered:true}).ready,'cached feature evidence accepted');
let q=test('espash.ir',{nativePending:true});q.c.checkEspashRenderedBasemap();ok(q.calls===1,'check throttle');
console.log('TOTAL '+n+' PASS');
