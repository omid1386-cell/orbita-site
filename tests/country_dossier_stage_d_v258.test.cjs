const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const mod=require('../assets/js/raspehr-country-report-v258.js');
const countries=[{en:'France',fa:'فرانسه',code:'fr'},{en:'Iran',fa:'ایران',code:'ir'},{en:'Israel',fa:'فلسطین اشغالی',displayEn:'Occupied Palestine',code:'il'}];
test('country lookup resolves only known countries, by ISO code or name',()=>{
 assert.equal(mod.resolve(countries,'FR').en,'France');
 assert.equal(mod.resolve(countries,'france').code,'fr');
 assert.equal(mod.resolve(countries,'XX'),null);
 assert.equal(mod.resolve(countries,'<script>'),null);
});
test('share URL contains country selector only and discards map state',()=>{
 const url=mod.urlFor({origin:'https://orbita-site.onrender.com',pathname:'/index.html',search:'?lat=1&zoom=4'},countries[0]);
 assert.equal(url,'https://orbita-site.onrender.com/index.html?country=fr');
 assert(!url.includes('zoom'));
});
test('report includes 14 categories, item names, clear qualification',()=>{
 const adapter={
  stats:()=>({total:2,companies:2,sites:0,recoveries:0}),
  records:(c,fa,k)=> k==='launch'?[{id:'one',name:'Arianespace',city:'Évry-Courcouronnes',hasCoords:true},{id:'two',name:'ArianeGroup',city:'Les Mureaux',hasCoords:true}]:[]
 };
 const obj=mod.collect(adapter,countries[0],'fa',false,new Date('2026-12-12T12:00:00Z'));
 const html=mod.htmlFor(obj,'https://orbita-site.onrender.com/?country=fr','https://orbita-site.onrender.com/assets/fonts/Vazirmatn-Regular.woff2');
 assert.equal(obj.categories.length,14);
 assert.equal(obj.categories[0].records.length,2);
 assert(html.includes('آریان')===false); // names are passed through without guessed translations
 assert(html.includes('Arianespace'));
 assert(html.includes('ArianeGroup'));
 assert(html.includes('فرانسه'));
 assert(html.includes('زمان تهیه گزارش'));
 assert(html.includes('آخرین اعتبارسنجی مستقل'));
 assert(html.includes('در داده مبنا ثبت نشده'));
 assert(html.includes('window.print()'));
 assert(!html.includes('window.location.search'));
});
test('text is escaped and partial data is disclosed',()=>{
 const adapter={stats:()=>({total:1,companies:1,sites:0,recoveries:0}),records:(c,fa,k)=>k==='launch'?[{name:'<img src=x onerror=alert(1)>',city:'<script>x</script>'}]:[]};
 const doc=mod.htmlFor(mod.collect(adapter,countries[0],'fa',true,new Date('2026-12-12T12:00:00Z')),'https://example.com/?country=fr','https://example.com/font.woff2');
 assert(!doc.includes('<img src=x'));
 assert(!doc.includes('<script>x'));
 assert(doc.includes('&lt;script&gt;'));
 assert(doc.includes('گزارش ممکن است ناقص باشد'));
});
test('index embeds new assets in both standalone and 3D dossier variants',()=>{
 const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
 assert.equal((html.match(/raspehr-country-report-v258\.js/g)||[]).length,2);
 assert.equal((html.match(/raspehr-country-report-v258\.css/g)||[]).length,2);
 assert(/data-rcd-export-pdf/.test(fs.readFileSync(path.join(__dirname,'../assets/js/raspehr-country-dashboard.js'),'utf8')));
});

test('direct country link opens only an allowlisted country dossier',async()=>{
 const vm=require('node:vm'), js=fs.readFileSync(path.join(__dirname,'../assets/js/raspehr-country-report-v258.js'),'utf8');
 let opened=null;
 const context={
   URL,URLSearchParams,Promise,console,setTimeout,
   window:{document:{readyState:'complete',addEventListener:function(){}},location:{origin:'https://orbita-site.onrender.com',pathname:'/index.html',search:'?country=fr'},RASPEHR_PROFILE_EMBEDDED:false,
   RaspehrCountryInsightsAdapter:{load:async()=>true,countries:()=>[{code:'fr',en:'France',fa:'فرانسه'}]},openDetail:function(p){opened=p;}}
 };
 vm.runInNewContext(js,context); await new Promise(resolve=>setImmediate(resolve));
 assert.equal(opened.country_en,'France');
 assert.equal(opened.country_fa,'فرانسه');
 assert.equal(opened.cat,'country');
});
