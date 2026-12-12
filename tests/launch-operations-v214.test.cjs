/* RASPEHR V2.1.4: isolated operations panel and 79-site compatibility checks */
'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const mod=require('../assets/js/raspehr-launch-operations-v214.js');
const sites=JSON.parse(fs.readFileSync(path.join(root,'data/sites.json'),'utf8'));
test('canonical 79-site dataset is available in checkout',()=>{
 assert.equal(sites.length,79);assert.equal(new Set(sites.map(s=>s.id)).size,79);
});
test('every existing site renders in all three languages, without omitted profiles',()=>{
 for(const s of sites){
  for(const lang of ['fa','en','ar']){
   const h=mod.render(s,lang);
   assert.match(h,/class="rlo"/);assert.ok(h.includes('data-rlo-site="'+s.id+'"'));
   assert.ok(h.length>800,`${s.id}: short ${lang}`);
  }
 }
});
test('official-source pilot coverage refers to real site identifiers',()=>{
 const ids=new Set(sites.map(s=>s.id));
 const keys=Object.keys(mod.evidence);
 assert.ok(keys.length>=7);
 keys.forEach(k=>{assert.ok(ids.has(k),'unknown curated '+k);assert.ok(mod.evidence[k].length>=1);});
});
test('every verified facility has a secure primary-source link and complete translations',()=>{
 let n=0;
 for(const [id,facts] of Object.entries(mod.evidence))for(const f of facts){
  n++;
  assert.ok(['launch','payload','control','support'].includes(f.category),id);
  assert.ok(['site','pad'].includes(f.scope),id);
  for(const lang of ['fa','en','ar'])assert.ok(f.title[lang]&&f.title[lang].length>12,id+' '+lang);
  assert.match(f.source.url,/^https:\/\//);assert.match(f.source.url,/^https:\/\/(?:www\.)?(?:nasa\.gov|esa\.int|isro\.gov\.in|rocketlabcorp\.com|faa\.gov|vandenberg\.spaceforce\.mil)\//i);
 }
 assert.ok(n>=15,'expected >= 15 sourced facilities');
});
test('unreviewed sites never show sourced claim or falsely imply absent facilities',()=>{
 const s=sites.find(x=>x.id==='baikonur');const h=mod.render(s,'fa');
 assert.ok(h.includes('نیازمند بررسی منابع مستقل'));
 assert.ok(!h.includes('منبع رسمی</span> <a'));
 assert.ok(h.includes('معنی نبود تأسیسات نیست') || h.includes('معنی تأیید مستقل'));
});
test('legacy no/false value not treated as proof of physical nonexistence',()=>{
 const fake={id:'unknown',pads:'A',infra:[{name:'Example',active:false},{name:'Evidence pending (Pending)',active:true}]};
 const h=mod.render(fake,'en');
 assert.ok(!h.includes('Example'));
 assert.ok(h.includes('Pending'));assert.ok(h.includes('not independent confirmation'));
});
test('HTML content is escaped; malicious catalogue strings cannot insert scripts',()=>{
 const h=mod.render({id:'unknown',op:'<script>alert(1)</script>',pads:'"><img src=x onerror=alert(1)>',infra:[{name:'<svg onload=alert(1)>',active:true}]},'fa');
 assert.ok(!h.includes('<script>'));assert.ok(!h.includes('<svg onload='));assert.ok(!h.includes('<img src=x'));
 assert.ok(h.includes('&lt;script&gt;'));
});
test('main application exposes an operational tab and loads module in both contexts',()=>{
 const app=fs.readFileSync(path.join(root,'assets/js/app.js'),'utf8');
 const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert.ok(app.includes("switchSiteTab(\\'operations\\', this)"));
 assert.ok(app.includes('id="siteTabOperations"'));
 // Stage F unifies the site tabs, including operations, through one selection map.
 assert.ok(app.includes("operations:'siteTabOperations'"));
 assert.ok(app.includes("target.classList.add('active')"));
 assert.ok(app.includes("target.style.removeProperty('display')"));
 assert.equal((index.match(/raspehr-launch-operations-v214\.js/g)||[]).length,2);
 assert.equal((index.match(/raspehr-launch-operations-v214\.css/g)||[]).length,2);
});
