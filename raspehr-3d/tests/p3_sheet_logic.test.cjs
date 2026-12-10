'use strict';
/* Pure behavioral regression: executes the real mobile-bottom-sheet.js in a
   minimal deterministic DOM. No WebGL, network, browser or external packages. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../assets/js/mobile-bottom-sheet.js'),'utf8');
const checks=[];
function expect(name, condition){checks.push(name);assert.ok(condition,name);}
function environment(mobile){
  const ids=new Map(), listeners=new Map(), docEvents=new Map();
  const mkClass=()=>{const s=new Set();return {toggle:(c,add)=>{const set=add===undefined?!s.has(c):add;set?s.add(c):s.delete(c);return set;},add:c=>s.add(c),remove:c=>s.delete(c),contains:c=>s.has(c)}};
  class El{
    constructor(id){this.id=id;this.dataset={};this.hidden=false;this.disabled=false;this.attributes={};this.handlers={};this.classList=mkClass();this.style={values:{},setProperty(k,v){this.values[k]=v},removeProperty(k){delete this.values[k]}};this.scrollTop=0;this.textContent='';this.children=[];this.parentNode=null;this.parentElement=null;}
    addEventListener(name,fn){(this.handlers[name]??=[]).push(fn)}
    dispatch(name,ev={}){ev.target??=this;ev.pointerId??=1;ev.isPrimary??=true;ev.pointerType??='touch';ev.button??=0;ev.preventDefault??=()=>{};ev.key??='';ev.clientY??=0;ev.currentTarget=this;for(const fn of this.handlers[name]||[])fn(ev)}
    click(){this.dispatch('click')}
    setAttribute(k,v){this.attributes[k]=String(v)}
    getAttribute(k){return this.attributes[k]||null}
    removeAttribute(k){delete this.attributes[k]}
    appendChild(node){node.parentNode=this;node.parentElement=this;this.children.push(node)}
    insertBefore(node){node.parentNode=this;node.parentElement=this;this.children.push(node)}
    getBoundingClientRect(){return {height:this.dataset.mobileSnap==='full'?795:this.dataset.mobileSnap==='half'?415:90}}
    setPointerCapture(){}
    contains(node){return this===node||(this.id==='mobileMainSheet'&&node.id==='entitySearch')||this.children.includes(node)}
    closest(q){return q==='button'&&this.id?.startsWith('mobileSheet')?this:null}
    focus(){document.activeElement=this;document.dispatch('focusin',{target:this})}
    blur(){document.activeElement=null;document.dispatch('focusout',{target:this})}
    matches(q){return this.id==='entitySearch'&&(q.startsWith('textarea,input'))}
  }
  function get(id){if(!ids.has(id))ids.set(id,new El(id));return ids.get(id)}
  const docBody=get('body');
  const document={body:docBody,documentElement:get('html'),activeElement:null,getElementById:get,addEventListener:(n,f)=>{(docEvents.get(n)||docEvents.set(n,[]).get(n)).push(f)},dispatch:(n,event)=>{for(const f of docEvents.get(n)||[])f(event)},querySelectorAll(q){return queries[q]||[]}};
  const mobileTabs=['filters','search','layers','place','controls'].map(x=>{const e=get('tab:'+x);e.dataset.mobileTab=x;e.attributes['data-mobile-tab']=x;return e});
  const desktopTabs=['explore','search','layers','settings'].map(x=>{const e=get('desktop:'+x);e.dataset.atlasTab=x;e.attributes['data-atlas-tab']=x;return e});
  const quick=['search','place','controls'].map(x=>{const e=get('quick:'+x);e.dataset.mobileQuick=x;return e});
  const snaps=['collapsed','half','full'].map(x=>{const e=get('snap:'+x);e.dataset.mobileSnap=x;e.attributes['data-mobile-snap']=x;return e});
  const dossierSnaps=['collapsed','half','full'].map(x=>{const e=get('dossier:'+x);e.dataset.dossierSnap=x;e.attributes['data-dossier-snap']=x;return e});
  const queries={'button[data-mobile-snap]':snaps,'button[data-mobile-tab]':mobileTabs,'[data-dossier-snap]':dossierSnaps,'[data-mobile-quick]':quick,'button[data-atlas-tab]':desktopTabs};
  const sel=get('selectedLocationCard');sel.hidden=true;get('clusterCard').hidden=true;get('dossierOverlay').hidden=true;get('origin').appendChild(sel);sel.nextSibling=null;
  get('mobileMainSheet').dataset={mobileSnap:'collapsed',mobileTab:'filters',atlasSection:'explore'};
  get('mobileSheetHeader').hidden=true;get('mobileMapShortcuts').hidden=true;get('mobileDossierBar').hidden=true;
  get('mobileLocationTab').disabled=true;
  const vv={height:800,offsetTop:0,handlers:{},addEventListener(n,f){this.handlers[n]=f}};
  const win={document,innerHeight:800,visualViewport:vv,Event:class{constructor(n){this.type=n}},CustomEvent:class{constructor(n,options){this.type=n;this.detail=options.detail}},MutationObserver:class{observe(){}},matchMedia:()=>({matches:mobile,addEventListener(){}}),requestAnimationFrame:cb=>cb(),setTimeout:cb=>cb(),addEventListener(n,f){(listeners.get(n)||listeners.set(n,[]).get(n)).push(f)},dispatchEvent(ev){for(const f of listeners.get(ev.type)||[])f(ev)}};
  win.window=win;
  vm.runInNewContext(source,{window:win,document,MutationObserver:win.MutationObserver,CustomEvent:win.CustomEvent,Event:win.Event});
  return {win,document,get,mobileTabs,dispatch:(name,detail)=>win.dispatchEvent({type:name,detail})};
}
const e=environment(true), {win,get,document}=e, sheet=win.RaspehrMobileSheet;
expect('controller exported',!!sheet);
expect('collapsed by default',get('mobileMainSheet').dataset.mobileSnap==='collapsed');
expect('mobile activated',document.body.classList.contains('mobile-sheet-ready'));
get('mobileSheetMaximize').click();
expect('primary action opens half from collapsed',get('mobileMainSheet').dataset.mobileSnap==='half');
get('mobileSheetMaximize').click();
expect('primary action expands half to full',get('mobileMainSheet').dataset.mobileSnap==='full');
get('mobileSheetMaximize').click();
expect('primary action returns full to half',get('mobileMainSheet').dataset.mobileSnap==='half');
e.mobileTabs[1].click();
expect('search tab works',sheet.getState().tab==='search'&&get('mobileMainSheet').dataset.atlasSection==='search');
expect('pressed state updates',e.mobileTabs[1].getAttribute('aria-pressed')==='true'&&e.mobileTabs[0].getAttribute('aria-pressed')==='false');
get('mobileSheetMinimize').click();
expect('minimize collapses',sheet.getState().snap==='collapsed');
get('selectedLocationCard').hidden=false;
e.dispatch('raspehr:place-selected');
expect('selected marker opens place tab and half sheet',sheet.getState().tab==='place'&&sheet.getState().snap==='half');
expect('card moved once to sheet',get('selectedLocationCard').parentNode===get('mobileSelectedSlot'));
sheet.setSnap('full');e.dispatch('raspehr:place-selected');
expect('new marker keeps intentional full panel',sheet.getState().snap==='full');
sheet.setSnap('half');
const handle=get('mobileSheetHandle');
handle.dispatch('pointerdown',{clientY:600,pointerId:3});
handle.dispatch('pointermove',{clientY:530,pointerId:3,preventDefault(){}});
expect('drag supplies live height',get('mobileMainSheet').attributes['data-sheet-dragging']==='true');
handle.dispatch('pointerup',{clientY:530,pointerId:3});
expect('swipe up expands half to full',sheet.getState().snap==='full'&&!get('mobileMainSheet').attributes['data-sheet-dragging']);
handle.dispatch('keydown',{key:'ArrowDown',preventDefault(){}});
expect('keyboard down moves full to half',sheet.getState().snap==='half');
handle.dispatch('keydown',{key:'ArrowDown',preventDefault(){}});
expect('keyboard down moves half to collapsed',sheet.getState().snap==='collapsed');
sheet.setTab('search',{snap:'half'});
get('entitySearch').focus();
expect('search input focus expands to full',sheet.getState().snap==='full');
get('entitySearch').blur();
expect('search input blur restores half',sheet.getState().snap==='half');
get('mobileSheetMaximize').click();
expect('state labels describe full/half',get('mobileSheetMaximize').getAttribute('aria-label').includes('نیمه'));
const desk=environment(false);
expect('desktop stays desktop',!desk.document.body.classList.contains('mobile-sheet-ready'));
expect('desktop controller retained',!!desk.win.RaspehrMobileSheet);
console.log(`P3 sheet controller logic: ${checks.length}/${checks.length} passed`);
