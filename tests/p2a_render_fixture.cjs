'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..');
const [id,lang='fa']=process.argv.slice(2);
const row=JSON.parse(fs.readFileSync(path.join(root,'data/companies_ground_station.json'),'utf8')).find(r=>r.id===id);
if(!row)throw new Error('Unknown station id: '+id);
const core=fs.readFileSync(path.join(root,'assets/js/app.js'),'utf8');
const start=core.indexOf('  function renderVerifiedSpecialistProfile(p) {');
const end=core.indexOf('  function bindVerifiedSpecialistTabs() {',start);
const endTab=core.indexOf('  // Phase D:',end);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const env={LANG:lang,esc,record:row,console,layerName:()=>({fa:'ایستگاه‌های زمینی',en:'Ground stations',ar:'المحطات الأرضية'})[lang],
 verifiedText:o=>String(o?.[lang]||o?.en||o?.fa||''),name:o=>o[lang]||o.en,desc:o=>o[lang+'_d']||o.en_d,
 fallbackLogoDataUri:()=>'',logoZoomAttrs:()=>'',fallbackImageErrorAttribute:()=>'',t:()=>({fa:'کشور',en:'Country',ar:'الدولة'})[lang]};
vm.createContext(env);
const html=vm.runInContext(core.slice(start,end)+';renderVerifiedSpecialistProfile({o:record})',env);
const js=core.slice(end,endTab)+'; bindVerifiedSpecialistTabs();';
process.stdout.write(JSON.stringify({html,js,lang,id}));
