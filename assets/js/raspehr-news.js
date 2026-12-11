/* RASPEHR F — related news by stable entity IDs; lazy and provenance-labelled. */
(function(global){
  'use strict';
  const doc=global.document;
  const URL_FILE='data/news_links_v1.json?v=20261211-f210';
  const KEY='raspehr_news_f_last_valid';
  const AGE=20*60*1000;
  const t={
    fa:{title:'اخبار مرتبط',suggested:'پیشنهاد خودکار بر اساس تطبیق نام؛ ارتباط خبر با این شناسنامه هنوز تأیید نشده است.',reviewed:'ارتباط تأییدشده',
      source:'منبع',date:'انتشار',open:'مطالعه خبر',expand:'نمایش خبرهای بیشتر',stale:'آخرین اطلاعات ذخیره‌شده؛ اتصال به‌روزرسانی در دسترس نیست.',
      empty:'فعلاً خبر مرتبطی در بانک ثبت نشده است.',coverage:'فقط خبرهای منابع متصل‌شده نمایش داده می‌شوند؛ این فهرست جامع نیست.'},
    en:{title:'Related news',suggested:'Automatically suggested by name matching; relevance to this dossier is not editorially confirmed.',reviewed:'Editorially reviewed link',
      source:'Source',date:'Published',open:'Read article',expand:'Show more',stale:'Cached news; unable to refresh.',empty:'No linked news in this catalogue.',coverage:'Only articles from configured publishers; not an exhaustive news archive.'},
    ar:{title:'أخبار ذات صلة',suggested:'اقتراح تلقائي بناءً على تطابق الاسم؛ لم تُراجع صلة الخبر بهذا الملف بعد.',reviewed:'رابط مُراجع',
      source:'المصدر',date:'النشر',open:'قراءة الخبر',expand:'المزيد من الأخبار',stale:'أخبار مخزنة؛ تعذر التحديث.',empty:'لا توجد أخبار مرتبطة.',coverage:'أخبار المصادر المتصلة فقط، وليست أرشيفاً شاملاً.'}
  };
  const state={data:null,promise:null,fetchedAt:0,stale:false,profile:null,profileToken:0};
  function lang(){let value=doc.documentElement.lang||'fa';try{value=global.localStorage?.getItem('orbita_lang')||value;}catch(e){}return t[value]?value:'fa';}
  function msg(k){return t[lang()][k]||t.fa[k]||k;}
  function make(tag,cls,value){const n=doc.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=String(value);return n;}
  function safeLink(value){try{const u=new URL(value,global.location.href);return u.protocol==='https:'&&(u.port===''||u.port==='443')&&['espash.ir','www.espash.ir'].includes(u.hostname)?u.href:null;}catch(e){return null;}}
  function validate(d){
    if(!d||d.schema_version!==1||!Array.isArray(d.articles)||!Array.isArray(d.links))throw Error('Invalid related news schema');
    if(d.articles.length>300||d.links.length>2500)throw Error('News snapshot exceeds limits');
    const ids=new Set();d.articles.forEach(a=>{if(!/^news:[0-9a-f]{20}$/.test(a.id)||ids.has(a.id)||!safeLink(a.url)||!a.published_utc||!a.title)throw Error('Invalid article');ids.add(a.id);});
    d.links.forEach(link=>{if(!ids.has(link.article_id)||!(/^(mission|site|map_entity|recovery):[\w.:-]{1,128}$/.test(link.entity_key))||!['reviewed','suggested'].includes(link.status))throw Error('Invalid news link');});
    return d;
  }
  function cached(){try{return validate(JSON.parse(global.localStorage?.getItem(KEY)||'null'));}catch(e){return null;}}
  async function load(force){
    if(state.data&&!force&&Date.now()-state.fetchedAt<AGE)return state.data;
    if(state.promise)return state.promise;
    state.promise=global.fetch(URL_FILE,{cache:'no-store'})
      .then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();})
      .then(validate).then(d=>{state.data=d;state.fetchedAt=Date.now();state.stale=false;
        try{global.localStorage?.setItem(KEY,JSON.stringify(d));}catch(e){}return d;})
      .catch(e=>{const old=state.data||cached();if(old){state.data=old;state.stale=true;state.fetchedAt=Date.now();return old;}
        return null;}).finally(()=>{state.promise=null;});
    return state.promise;
  }
  function items(key){if(!state.data)return [];
    const articles=new Map(state.data.articles.map(a=>[a.id,a]));
    return state.data.links.filter(l=>l.entity_key===key).map(l=>({link:l,article:articles.get(l.article_id)}))
      .filter(o=>o.article&&safeLink(o.article.url))
      .sort((a,b)=>b.article.published_utc.localeCompare(a.article.published_utc));
  }
  function render(node,key){
    if(!node?.isConnected)return;
    const list=items(key);node.replaceChildren();node.hidden=!list.length;
    if(!list.length)return;
    const head=make('div','rsnews-head');head.appendChild(make('h4','',msg('title')));
    head.appendChild(make('small','',list.length.toLocaleString(lang())));node.appendChild(head);
    const rows=make('div','rsnews-list');node.appendChild(rows);
    function card(o){
      const e=make('article','rsnews-card');
      const a=make('a','rsnews-article',o.article.title);a.href=safeLink(o.article.url);a.target='_blank';a.rel='noopener noreferrer';e.appendChild(a);
      const meta=make('div','rsnews-meta');
      meta.appendChild(make('span','',o.article.source_name||msg('source')));
      const date=new Date(o.article.published_utc);
      if(!isNaN(date.getTime()))meta.appendChild(make('time','',date.toLocaleDateString(lang())));
      if(o.link.status==='reviewed')meta.appendChild(make('span','rsnews-reviewed',msg('reviewed')));
      else meta.appendChild(make('span','rsnews-suggested','◌ '+(lang()==='fa'?'تطبیق نام':lang()==='ar'?'تطابق الاسم':'Name match')));
      e.appendChild(meta);return e;
    }
    list.slice(0,3).forEach(o=>rows.appendChild(card(o)));
    if(list.length>3){const more=make('button','rsnews-more',msg('expand')+' ('+(list.length-3)+')');more.type='button';more.addEventListener('click',()=>{
      list.slice(3).forEach(o=>rows.appendChild(card(o)));more.remove();});node.appendChild(more);}
    if(list.some(x=>x.link.status!=='reviewed'))node.appendChild(make('p','rsnews-note',msg('suggested')));
    node.appendChild(make('p','rsnews-coverage',msg('coverage')));
    const last=Date.parse(state.data?.last_successful_fetch_utc||'');
    if(state.stale || (Number.isFinite(last)&&Date.now()-last>48*3600*1000))node.appendChild(make('p','rsnews-stale',msg('stale')));
  }
  function insert(target,key){
    if(!target||!key)return;
    let node=target.querySelector(':scope > .rsnews-section');
    if(!node){node=make('section','rsnews-section');node.dataset.rsnewsEntity=key;node.hidden=true;target.appendChild(node);}
    else if(node.dataset.rsnewsEntity!==key){node.dataset.rsnewsEntity=key;node.replaceChildren();}
    render(node,key);
    return node;
  }
  function keyForProfile(p){const o=p?.o||p;if(!o||!o.id)return null;
    const kind=p.kind||p.cat||o.cat;
    if(kind==='site')return 'site:'+o.id;
    if(kind==='recovery')return 'recovery:'+o.id;
    if(kind==='country')return null;
    return 'map_entity:'+o.id;
  }
  function mountProfile(p,token){
    const key=keyForProfile(p);if(!key)return;
    state.profile={key,token};
    const body=doc.getElementById('detailBody');const panel=doc.getElementById('detail');
    if(!body||!panel)return;
    if(!body.querySelector(':scope > .rsnews-section')){
      // The current profile should remain usable even when the news feed is slow.
      insert(body,key);
    }else insert(body,key);
    load().then(()=>{if(state.profile?.key===key&&state.profile.token===token&&panel.classList.contains('open'))insert(body,key);});
  }
  function mountMission(record,container){if(!record||!container)return;
    const key='mission:'+record.id;
    const n=insert(container,key);
    load().then(()=>{if(n?.isConnected&&n.dataset.rsnewsEntity===key)render(n,key);});
  }
  function watch(){
    const target=doc.getElementById('detailBody');if(!target||!global.MutationObserver)return;
    const ob=new MutationObserver(()=>{
      const item=state.profile;if(!item)return;
      const panel=doc.getElementById('detail');if(!panel?.classList.contains('open'))return;
      // Rerendering a company tab may replace the news card. Avoid a mutation loop.
      if(!target.querySelector(':scope > .rsnews-section'))insert(target,item.key);
    });
    ob.observe(target,{childList:true});
  }
  doc.addEventListener('DOMContentLoaded',watch,{once:true});
  global.RaspehrNews={mountProfile,mountMission,refresh:()=>load(true),getRelated:key=>items(key),validate};
})(window);
