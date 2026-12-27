/* KEYBAN Package D — evidence-aware relationship explorer. */
(function (global) {
  'use strict';
  if (global.RASPEHR_PROFILE_EMBEDDED) return;
  const doc = global.document;
  const el = id => doc.getElementById(id);
  const dialog = el('raspehrRelationsDialog');
  const trigger = el('raspehrRelationsBtn');
  if (!dialog || !trigger) return;
  const state = { graph:null, promise:null, selected:'', query:'', kind:'', relation:'', lastFocus:null, nodeById:new Map(), edgesByNode:new Map(),history:[],zoom:1 };
  const T = {
    fa:{explore:'کاوش روابط',back:'بازگشت',noDossier:'این موجودیت شناسنامه مستقل ثبت‌شده ندارد.',zoom:'بزرگ‌نمایی نمودار',title:'شبکه ارتباطی صنعت فضایی',subtitle:'کاوش ارتباطات مستند میان سازمان‌ها، شرکت‌ها، مأموریت‌ها و پایگاه‌ها',search:'جستجوی شرکت، سازمان، مأموریت یا پایگاه…',
      allKinds:'همه انواع',allRelations:'همه ارتباط‌ها',kind:'نوع موجودیت',relation:'نوع ارتباط',list:'موجودیت‌های شبکه',entities:'موجودیت',links:'رابطه',external:'رابطه دارای منبع بیرونی',
      map_entity:'بازیگر یا مرکز',mission:'مأموریت',launch_site:'پایگاه پرتاب',product:'محصول',facility:'تأسیسات',service:'خدمت',vehicle:'وسیله فضایی',
      select:'یک موجودیت را انتخاب کنید',selectHint:'ارتباطات مستقیم و منشأ هر پیوند در این بخش نمایش داده می‌شود.',visual:'نمای شبکه',visualNote:'نمایش ارتباطات مستقیم موجودیت انتخاب‌شده',edges:'جزئیات ارتباط‌ها',externalLine:'رابطه با منبع بیرونی',catalogueLine:'پیوند ثبت‌شده در بانک مأموریت‌ها',
      externalSource:'منبع رسمی یا سازمانی',catalogueSource:'ثبت‌شده در بانک مأموریت‌های کی‌بان',catalogueWarning:'این پیوند از فیلد بانک مأموریت‌ها استخراج شده و به‌تنهایی تأیید مستقل بیرونی، همکاری یا مالکیت را ثابت نمی‌کند.',
      source:'منبع رابطه',sourceRecord:'بازکردن رکورد مبنا',scope:'دامنه رابطه',checked:'تاریخ بررسی',openDossier:'بازکردن شناسنامه',openMission:'بازکردن رکورد مأموریت',openSite:'بازکردن شناسنامه پایگاه',openNetwork:'کاوش این موجودیت',
      noResults:'موجودیتی با این معیارها پیدا نشد.',noEdges:'برای این موجودیت هنوز رابطه‌ای ثبت نشده است.',loading:'در حال بارگذاری شبکه ارتباطات…',error:'بارگذاری شبکه ممکن نشد.',retry:'تلاش دوباره',
      coverage:'این شبکه گزیده است و پوشش کامل روابط صنعت فضایی جهان را ادعا نمی‌کند.',showing:'نمایش',of:'از',inGraph:'در نمودار؛ همه روابط در فهرست زیر آمده‌اند.',
      relationLabels:{manufactures:'تولید می‌کند',installed_on:'روی آن نصب شده',built_satellite:'سازنده ماهواره',operates_service:'بهره‌بردار خدمت',manufactures_operates:'تولید و بهره‌برداری',gnc_development:'توسعه هدایت، ناوبری و کنترل',spacecraft_bus_supplier:'تأمین‌کننده باس فضاپیما',experiment_contributor:'مشارکت در آزمایش',mission_collaborator:'همکار مأموریت',research_mission:'مأموریت پژوهشی',institutional_facility:'تأسیسات وابسته به سازمان',ground_network_member:'عضو شبکه زمینی',remote_station_control:'کنترل ایستگاه از راه دور',mission_tested:'آزمون مأموریت در تأسیسات',ground_support:'پشتیبانی زمینی',mission_control:'کنترل مأموریت',documented_launch_service:'خدمت پرتاب مستند',operated_by_or_related_to:'مرتبط با بهره‌بردار',hosts_operational_facility:'میزبانی تأسیسات عملیاتی',associated_subfacility:'زیرتأسیسات مرتبط',operator_listed_in_record:'اپراتور درج‌شده در رکورد',site_listed_in_record:'پایگاه درج‌شده در رکورد'},
      scopeLabels:{documented:'رابطه مستند',flight_documented:'مستند به سابقه پرواز',mission_role:'نقش در مأموریت',historical_project:'پروژه تاریخی',historical_test:'آزمون تاریخی',operational_vehicle:'وسیله عملیاتی',operational_role_public:'نقش عملیاتی اعلام‌شده',documented_association_not_ownership_claim:'ارتباط مستند؛ نه ادعای مالکیت',single_launch_2026:'یک خدمت پرتاب ثبت‌شده در ۲۰۲۶',same_headquarters_campus_no_separate_map_marker:'هم‌مکانی در پردیس؛ بدون نشانگر مستقل',operational_subfacility_not_independent_site:'زیرتأسیسات عملیاتی؛ نه پایگاه مستقل',documented_parent_organization:'سازمان مادر ثبت‌شده',catalogue_operator_field_not_independent_external_verification:'فیلد اپراتور در بانک کی‌بان؛ بدون تأیید مستقل بیرونی',catalogue_site_field_not_pad_level_verification:'پایگاه درج‌شده در رکورد؛ نه تأیید سکوی دقیق'}},
    en:{explore:'Explore links',back:'Back',noDossier:'No separate dossier is registered for this entity.',zoom:'Zoom network',title:'Space Industry Relationship Network',subtitle:'Explore documented links between organizations, companies, missions and launch sites',search:'Search company, agency, mission or launch site…',
      allKinds:'All entity types',allRelations:'All relationships',kind:'Entity type',relation:'Relationship type',list:'Network entities',entities:'entities',links:'relationships',external:'externally sourced links',
      map_entity:'Actor or facility',mission:'Mission',launch_site:'Launch site',product:'Product',facility:'Facility',service:'Service',vehicle:'Space vehicle',
      select:'Select an entity',selectHint:'Direct connections and the provenance of each link will appear here.',visual:'Network view',visualNote:'Direct connections of the selected entity',edges:'Relationship details',externalLine:'Externally sourced relationship',catalogueLine:'Mission-catalogue association',
      externalSource:'Official or institutional source',catalogueSource:'Recorded in the KEYBAN mission catalogue',catalogueWarning:'This link is derived from a mission-catalogue field and does not independently prove an external fact, collaboration or ownership.',
      source:'Relationship source',sourceRecord:'Open source record',scope:'Relationship scope',checked:'Checked',openDossier:'Open dossier',openMission:'Open mission record',openSite:'Open launch-site dossier',openNetwork:'Explore this entity',
      noResults:'No entity matches these filters.',noEdges:'No relationships are currently recorded for this entity.',loading:'Loading relationship network…',error:'Unable to load the relationship network.',retry:'Retry',
      coverage:'This is a selected network, not a complete map of global space-industry relationships.',showing:'Showing',of:'of',inGraph:'in the diagram; all links are listed below.',
      relationLabels:{manufactures:'Manufactures',installed_on:'Installed on',built_satellite:'Built satellite',operates_service:'Operates service',manufactures_operates:'Manufactures and operates',gnc_development:'GNC development',spacecraft_bus_supplier:'Spacecraft bus supplier',experiment_contributor:'Experiment contributor',mission_collaborator:'Mission collaborator',research_mission:'Research mission',institutional_facility:'Institutional facility',ground_network_member:'Ground network member',remote_station_control:'Remote station control',mission_tested:'Mission tested at facility',ground_support:'Ground support',mission_control:'Mission control',documented_launch_service:'Documented launch service',operated_by_or_related_to:'Associated with operator',hosts_operational_facility:'Hosts operational facility',associated_subfacility:'Associated subfacility',operator_listed_in_record:'Operator listed in record',site_listed_in_record:'Site listed in record'},
      scopeLabels:{documented:'Documented link',flight_documented:'Flight-documented',mission_role:'Mission role',historical_project:'Historical project',historical_test:'Historical test',operational_vehicle:'Operational vehicle',operational_role_public:'Publicly documented operational role',documented_association_not_ownership_claim:'Documented association; not an ownership claim',single_launch_2026:'One recorded launch service in 2026',same_headquarters_campus_no_separate_map_marker:'Same headquarters campus; no separate marker',operational_subfacility_not_independent_site:'Operational subfacility; not an independent site',documented_parent_organization:'Documented parent organization',catalogue_operator_field_not_independent_external_verification:'KEYBAN catalogue operator field; not independently verified externally',catalogue_site_field_not_pad_level_verification:'Site listed in record; not exact-pad verification'}},
    ar:{explore:'استكشاف الروابط',back:'رجوع',noDossier:'لا يوجد ملف مستقل لهذا الكيان.',zoom:'تكبير الشبكة',title:'شبكة علاقات صناعة الفضاء',subtitle:'استكشاف الروابط الموثقة بين المؤسسات والشركات والمهام ومواقع الإطلاق',search:'ابحث عن شركة أو وكالة أو مهمة أو موقع إطلاق…',
      allKinds:'جميع أنواع الكيانات',allRelations:'جميع العلاقات',kind:'نوع الكيان',relation:'نوع العلاقة',list:'كيانات الشبكة',entities:'كيان',links:'علاقة',external:'روابط بمصادر خارجية',
      map_entity:'جهة أو منشأة',mission:'مهمة',launch_site:'موقع إطلاق',product:'منتج',facility:'منشأة',service:'خدمة',vehicle:'مركبة فضائية',
      select:'اختر كياناً',selectHint:'ستظهر هنا الروابط المباشرة ومصدر كل ارتباط.',visual:'عرض الشبكة',visualNote:'الروابط المباشرة للكيان المحدد',edges:'تفاصيل العلاقات',externalLine:'علاقة بمصدر خارجي',catalogueLine:'ارتباط مسجل في فهرس المهام',
      externalSource:'مصدر رسمي أو مؤسسي',catalogueSource:'مسجل في فهرس کی‌بان للمهام',catalogueWarning:'هذا الرابط مستمد من حقل في فهرس المهام ولا يثبت وحده حقيقة خارجية أو تعاوناً أو ملكية بشكل مستقل.',
      source:'مصدر العلاقة',sourceRecord:'فتح سجل المصدر',scope:'نطاق العلاقة',checked:'تاريخ المراجعة',openDossier:'فتح الملف',openMission:'فتح سجل المهمة',openSite:'فتح ملف موقع الإطلاق',openNetwork:'استكشاف هذا الكيان',
      noResults:'لا توجد كيانات تطابق هذه المرشحات.',noEdges:'لا توجد علاقات مسجلة لهذا الكيان حالياً.',loading:'جار تحميل شبكة العلاقات…',error:'تعذر تحميل شبكة العلاقات.',retry:'إعادة المحاولة',
      coverage:'هذه شبكة مختارة وليست خريطة كاملة لعلاقات صناعة الفضاء العالمية.',showing:'عرض',of:'من',inGraph:'في الرسم؛ وتظهر جميع الروابط في القائمة أدناه.',
      relationLabels:{manufactures:'يصنّع',installed_on:'مثبّت على',built_satellite:'صنع القمر الصناعي',operates_service:'يشغّل الخدمة',manufactures_operates:'يصنّع ويشغّل',gnc_development:'تطوير التوجيه والملاحة والتحكم',spacecraft_bus_supplier:'مورّد هيكل المركبة',experiment_contributor:'مساهم في التجربة',mission_collaborator:'متعاون في المهمة',research_mission:'مهمة بحثية',institutional_facility:'منشأة مؤسسية',ground_network_member:'عضو في الشبكة الأرضية',remote_station_control:'التحكم بالمحطة عن بُعد',mission_tested:'اختبار المهمة في المنشأة',ground_support:'دعم أرضي',mission_control:'مركز التحكم بالمهمة',documented_launch_service:'خدمة إطلاق موثقة',operated_by_or_related_to:'مرتبط بالمشغّل',hosts_operational_facility:'يستضيف منشأة تشغيلية',associated_subfacility:'منشأة فرعية مرتبطة',operator_listed_in_record:'المشغّل المذكور في السجل',site_listed_in_record:'الموقع المذكور في السجل'},
      scopeLabels:{documented:'رابط موثق',flight_documented:'موثق بسجل رحلة',mission_role:'دور في المهمة',historical_project:'مشروع تاريخي',historical_test:'اختبار تاريخي',operational_vehicle:'مركبة تشغيلية',operational_role_public:'دور تشغيلي معلن',documented_association_not_ownership_claim:'ارتباط موثق وليس ادعاء ملكية',single_launch_2026:'خدمة إطلاق مسجلة واحدة في 2026',same_headquarters_campus_no_separate_map_marker:'في الحرم نفسه دون علامة مستقلة',operational_subfacility_not_independent_site:'منشأة فرعية تشغيلية وليست موقعاً مستقلاً',documented_parent_organization:'جهة أم موثقة',catalogue_operator_field_not_independent_external_verification:'حقل المشغّل في فهرس کی‌بان دون تحقق خارجي مستقل',catalogue_site_field_not_pad_level_verification:'الموقع المذكور في السجل وليس تحققاً من المنصة الدقيقة'}}
  };
  function lang(){const v=(doc.documentElement.lang||'fa').toLowerCase();return T[v]?v:'fa';}
  function t(key){return T[lang()][key]||T.en[key]||key;}
  function clean(v){return v==null?'':String(v).trim();}
  function norm(v){return clean(v).toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\u064b-\u065f\u0670]/g,'').replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[\s\u200c_-]+/g,' ').trim();}
  function nodeName(n){return clean(n?.[lang()]||n?.en||n?.fa||n?.id);}
  function nodeKind(n){return t(n?.kind||'');}
  function categoryName(category){
    const names={fa:{launch:'شرکت پرتاب',propulsion:'پیشرانش',agency:'سازمان فضایی',satmaker:'سازنده ماهواره',components:'قطعات و زیرسامانه‌ها',payloads:'محموله‌ها',ground_services:'خدمات زمینی',inspace_services:'خدمات مداری',university_space:'دانشگاه و آزمایشگاه',test_facility:'تأسیسات آزمون',ground_station:'ایستگاه زمینی',mission_control:'کنترل مأموریت'},
      en:{launch:'Launch provider',propulsion:'Propulsion',agency:'Space agency',satmaker:'Satellite manufacturer',components:'Components',payloads:'Payloads',ground_services:'Ground services',inspace_services:'In-space services',university_space:'University / lab',test_facility:'Test facility',ground_station:'Ground station',mission_control:'Mission control'},
      ar:{launch:'مزود إطلاق',propulsion:'الدفع',agency:'وكالة فضاء',satmaker:'مصنّع أقمار صناعية',components:'المكونات',payloads:'الحمولات',ground_services:'الخدمات الأرضية',inspace_services:'الخدمات المدارية',university_space:'جامعة / مختبر',test_facility:'منشأة اختبار',ground_station:'محطة أرضية',mission_control:'مركز تحكم المهمة'}};
    return (names[lang()]||names.en)[category]||category||'';
  }
  function relationName(type){return T[lang()].relationLabels?.[type]||T.en.relationLabels[type]||type;}
  function scopeName(scope){return T[lang()].scopeLabels?.[scope]||T.en.scopeLabels[scope]||scope||'';}
  function sourceLabel(edge){return edge.source_kind==='catalogue_record'?t('catalogueSource'):t('externalSource');}
  function nodeDegree(id){return (state.edgesByNode.get(id)||[]).length;}
  function validateGraph(graph){
    if(!graph||(graph.schema_version!==2)||!Array.isArray(graph.nodes)||!Array.isArray(graph.edges))throw new Error('Invalid relation graph schema');
    const ids=new Set(), edgeIds=new Set();
    graph.nodes.forEach(n=>{if(!n?.id||ids.has(n.id))throw new Error('Duplicate node ID');ids.add(n.id);});
    graph.edges.forEach(e=>{if(!e?.id||edgeIds.has(e.id)||!ids.has(e.from_id)||!ids.has(e.to_id))throw new Error('Invalid edge endpoints');edgeIds.add(e.id);
      if(e.source_kind==='catalogue_record'){if(!e.source_ref||!e.source_mission_id)throw new Error('Catalogue source missing');}
      else if(!/^https:\/\//.test(e.source_url||''))throw new Error('External source missing');});
    return graph;
  }
  async function loadGraph(){
    if(state.graph)return state.graph;
    if(state.promise)return state.promise;
    if(global.RASPEHR_RELATIONS_GRAPH){try{state.graph=validateGraph(global.RASPEHR_RELATIONS_GRAPH);indexGraph();return state.graph;}catch(e){console.warn('[KEYBAN D] shared graph invalid',e);}}
    state.promise=global.fetch('data/verified_relations.json?v='+encodeURIComponent(global.ORBITA_APP_V||'d-v190'),{cache:'no-store'})
      .then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
      .then(g=>{state.graph=validateGraph(g);global.RASPEHR_RELATIONS_GRAPH=state.graph;indexGraph();return state.graph;})
      .finally(()=>{state.promise=null;});
    return state.promise;
  }
  function indexGraph(){
    state.nodeById=new Map();state.edgesByNode=new Map();
    state.graph.nodes.forEach(n=>state.nodeById.set(n.id,n));
    state.graph.edges.forEach(e=>{[e.from_id,e.to_id].forEach(id=>{if(!state.edgesByNode.has(id))state.edgesByNode.set(id,[]);state.edgesByNode.get(id).push(e);});});
  }
  function setText(id,value){const e=el(id);if(e)e.textContent=value==null?'':String(value);}
  function make(tag,cls,text){const e=doc.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function clear(node){while(node.firstChild)node.removeChild(node.firstChild);}
  function currentEdges(nodeId){let edges=(state.edgesByNode.get(nodeId)||[]).slice();if(state.relation)edges=edges.filter(e=>e.relation_type===state.relation);return edges;}
  function filteredNodes(){
    const q=norm(state.query), out=[];
    state.graph.nodes.forEach(n=>{
      if(state.kind&&n.kind!==state.kind)return;
      const edges=state.edgesByNode.get(n.id)||[];
      if(state.relation&&!edges.some(e=>e.relation_type===state.relation))return;
      if(q&&!norm([n.id,n.fa,n.en,n.ar,n.category,n.country,n.catalogue_operator,n.catalogue_rocket].join(' ')).includes(q))return;
      out.push(n);
    });
    out.sort((a,b)=>nodeDegree(b.id)-nodeDegree(a.id)||nodeName(a).localeCompare(nodeName(b),lang()));
    return out;
  }
  function renderSummary(){
    const g=state.graph, external=g.edges.filter(e=>e.source_kind!=='catalogue_record').length;
    setText('rsrel-node-count',g.nodes.length.toLocaleString(lang()));setText('rsrel-edge-count',g.edges.length.toLocaleString(lang()));setText('rsrel-source-count',external.toLocaleString(lang()));
    setText('rsrel-node-label',t('entities'));setText('rsrel-edge-label',t('links'));setText('rsrel-source-label',t('external'));
    const notice=g.coverage_notice?.[lang()]||g.coverage_notice?.fa||t('coverage');setText('rsrel-coverage',notice);setText('rsrel-footer-note',notice);
  }
  function renderKindOptions(){
    const select=el('rsrel-kind'), selected=state.kind;clear(select);
    const opts=[['',t('allKinds')],['map_entity',t('map_entity')],['mission',t('mission')],['launch_site',t('launch_site')],['product',t('product')],['facility',t('facility')],['service',t('service')],['vehicle',t('vehicle')]];
    opts.forEach(([v,label])=>{const o=make('option','',label);o.value=v;select.appendChild(o);});select.value=selected;
    setText('rsrel-kind-label',t('kind'));
  }
  function renderRelationOptions(){
    const select=el('rsrel-relation'), selected=state.relation;clear(select);
    const first=make('option','',t('allRelations'));first.value='';select.appendChild(first);
    const types=[...new Set(state.graph.edges.map(e=>e.relation_type))].sort((a,b)=>relationName(a).localeCompare(relationName(b),lang()));
    types.forEach(type=>{const o=make('option','',relationName(type));o.value=type;select.appendChild(o);});select.value=selected;
    setText('rsrel-relation-label',t('relation'));
  }
  function renderNodeList(){
    const list=el('rsrel-node-list');clear(list);const rows=filteredNodes();
    setText('rsrel-list-title',t('list'));setText('rsrel-list-count',rows.length.toLocaleString(lang()));
    if(!rows.length){list.appendChild(make('p','rsrel-error',t('noResults')));return;}
    rows.forEach(n=>{
      const b=make('button','rsrel-node');b.type='button';b.dataset.nodeId=n.id;b.setAttribute('aria-pressed',String(n.id===state.selected));
      const name=make('strong','',nodeName(n));const count=make('span','rsrel-node-count',nodeDegree(n.id).toLocaleString(lang()));
      const meta=make('small','',nodeKind(n)+(n.category?' · '+categoryName(n.category):''));b.append(name,count,meta);b.addEventListener('click',()=>selectNode(n.id));list.appendChild(b);
    });
  }
  function addAction(container,label,cls,handler){const b=make('button','rsrel-action'+(cls?' '+cls:''),label);b.type='button';b.addEventListener('click',handler);container.appendChild(b);return b;}
  function openDossier(n){
    close();
    if(n.kind==='map_entity'&&typeof global.openDetailById==='function')global.openDetailById(n.id,n.category);
    else if(n.kind==='launch_site'&&typeof global.openDetailById==='function')global.openDetailById(n.site_id||n.id.replace(/^site:/,''),'site');
  }
  function openMission(id){
    close();
    global.setTimeout(()=>global.postMessage({channel:'RASPEHR_MISSION_BANK_C',action:'open',id:id},global.location.origin),30);
  }
  function renderSelected(){
    const box=el('rsrel-selected');clear(box);const n=state.nodeById.get(state.selected);
    if(!n){const empty=make('div','rsrel-empty');empty.append(make('span','','⌘'),make('strong','',t('select')),make('p','',t('selectHint')));box.appendChild(empty);return;}
    const head=make('div','rsrel-selected-head');const copy=make('div','');copy.appendChild(make('h3','',nodeName(n)));
    if(n.en&&n.en!==nodeName(n))copy.appendChild(make('p','rsrel-selected-en',n.en));head.appendChild(copy);box.appendChild(head);
    const badges=make('div','rsrel-badges');badges.appendChild(make('span','rsrel-badge',nodeKind(n)));
    if(n.category)badges.appendChild(make('span','rsrel-badge',n.category));
    if(n.catalogue_record)badges.appendChild(make('span','rsrel-badge catalogue',t('catalogueSource')));
    badges.appendChild(make('span','rsrel-badge',nodeDegree(n.id).toLocaleString(lang())+' '+t('links')));box.appendChild(badges);
    const actions=make('div','rsrel-actions');
    if(n.kind==='map_entity'||n.kind==='launch_site')addAction(actions,n.kind==='launch_site'?t('openSite'):t('openDossier'),'primary',()=>openDossier(n));
    if(n.kind==='mission'&&n.catalogue_id)addAction(actions,t('openMission'),'primary',()=>openMission(n.catalogue_id));
    if(!actions.children.length)actions.appendChild(make('span','rsrel-no-dossier',t('noDossier')));
    box.appendChild(actions);
    const recordedOperators=currentEdges(n.id).filter(e=>e.relation_type==='operator_listed_in_record').map(e=>state.nodeById.get(e.from_id===n.id?e.to_id:e.from_id)).filter(Boolean);
    if(recordedOperators.length){
      const otherCount=Math.max(0,recordedOperators.length-3);
      const rest=otherCount?(lang()==='fa'?' و '+otherCount.toLocaleString(lang())+' ارتباط دیگر':lang()==='ar'?' و '+otherCount.toLocaleString(lang())+' روابط أخرى':' and '+otherCount+' more') : '';
      box.appendChild(make('p','rsrel-visual-caption',(lang()==='fa'?'اپراتورهای درج‌شده: ':lang()==='ar'?'المشغّلون المذكورون: ':'Operators listed: ')+recordedOperators.slice(0,3).map(nodeName).join('، ')+rest));
    }
    if(n.catalogue_site_id){const siteNode=state.nodeById.get('site:'+n.catalogue_site_id);if(siteNode)box.appendChild(make('p','rsrel-visual-caption',(lang()==='fa'?'پایگاه درج‌شده: ':lang()==='ar'?'موقع الإطلاق المذكور: ':'Site listed: ')+nodeName(siteNode)));}

  }
  function svgEl(tag,attrs,text){const e=doc.createElementNS('http://www.w3.org/2000/svg',tag);Object.keys(attrs||{}).forEach(k=>e.setAttribute(k,attrs[k]));if(text!=null)e.textContent=text;return e;}
  function colorFor(n){if(n.kind==='map_entity')return '#28a7b7';if(n.kind==='mission')return '#d9a94f';if(n.kind==='launch_site')return '#57a889';if(n.kind==='product')return '#8d83c8';if(n.kind==='facility')return '#c48b56';if(n.kind==='vehicle')return '#8798a5';return '#4c9cc0';}
  function shortLabel(s,max){s=clean(s);return s.length>max?s.slice(0,max-1)+'…':s;}
  function labelLines(value, maxChars=19){
    const txt=clean(value).replace(/\s+/g,' '),words=txt.split(' '),lines=[''];
    for(const w of words){const current=lines[lines.length-1];
      if(current && (current+' '+w).length>maxChars && lines.length<2)lines.push(w);
      else lines[lines.length-1]=current?current+' '+w:w;
    }
    return lines.map(line=>shortLabel(line,maxChars+3));
  }
  function svgLabel(group,x,y,text,cls,max=18){
    const label=svgEl('text',{x,y,class:cls,'text-anchor':'middle'});
    labelLines(text,max).forEach((line,i)=>label.appendChild(svgEl('tspan',{x,dy:i?19:0},line)));
    group.appendChild(label);
  }
  const REL_PAL=['#1aa3b5','#e0a91b','#7c6fd6','#3fae7a','#d9644f','#4a86d8','#c06bb0','#8a9a3a','#c8875a','#5fb5c9'];
  function relColor(type){const keys=state.relKeys||(state.relKeys=[...new Set(state.graph.edges.map(e=>e.relation_type))]);const i=keys.indexOf(type);return REL_PAL[(i<0?0:i)%REL_PAL.length];}
  function txtW(s){return Math.min(190,Math.max(64,clean(s).length*6.6+26));}
  function renderGraph(){
    const svg=el('rsrel-graph-svg');clear(svg);const n=state.nodeById.get(state.selected);if(!n)return;
    const W=960,H=520,cx=W/2,cy=H/2;
    const edges=currentEdges(n.id),all=edges.map(e=>({edge:e,id:e.from_id===n.id?e.to_id:e.from_id,node:state.nodeById.get(e.from_id===n.id?e.to_id:e.from_id),out:e.from_id===n.id})).filter(x=>x.node);
    const MAX=24,shown=all.slice(0,MAX);
    const groups=new Map();shown.forEach(x=>{const k=x.edge.relation_type;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x);});
    const defs=svgEl('defs',{});
    const flt=svgEl('filter',{id:'rsrelShadow',x:'-20%',y:'-30%',width:'140%',height:'160%'});flt.appendChild(svgEl('feDropShadow',{dx:'0',dy:'2',stdDeviation:'3','flood-opacity':'.22'}));defs.appendChild(flt);
    const grad=svgEl('radialGradient',{id:'rsrelHalo'});grad.appendChild(svgEl('stop',{offset:'0','stop-color':'#007d91','stop-opacity':'.20'}));grad.appendChild(svgEl('stop',{offset:'1','stop-color':'#007d91','stop-opacity':'0'}));defs.appendChild(grad);
    svg.appendChild(defs);
    const vp=svgEl('g',{class:'rsrel-svg-viewport',transform:'translate('+(((1-state.zoom)*cx)+(state.panX||0))+' '+(((1-state.zoom)*cy)+(state.panY||0))+') scale('+state.zoom+')'});svg.appendChild(vp);
    vp.appendChild(svgEl('circle',{cx,cy,r:230,fill:'url(#rsrelHalo)'}));
    [120,205].forEach(r=>vp.appendChild(svgEl('ellipse',{cx,cy,rx:r*1.75,ry:r,class:'rsrel-ring'})));
    const total=shown.length||1;let start=-Math.PI/2;const placed=[];
    const gap=groups.size>1?0.10:0;
    groups.forEach((items,type)=>{
      const span=(2*Math.PI-gap*groups.size)*items.length/total;const col=relColor(type);
      const a0=start,a1=start+span;start=a1+gap;
      const mid=(a0+a1)/2,lr=245,lx=cx+Math.cos(mid)*lr*1.78,ly=cy+Math.sin(mid)*lr;
      // sector arc
      const R=222,arc=svgEl('path',{d:'M'+(cx+Math.cos(a0)*R*1.75)+' '+(cy+Math.sin(a0)*R)+' A'+(R*1.75)+' '+R+' 0 '+(span>Math.PI?1:0)+' 1 '+(cx+Math.cos(a1)*R*1.75)+' '+(cy+Math.sin(a1)*R),class:'rsrel-sector',stroke:col});vp.appendChild(arc);
      const tag=svgEl('text',{x:Math.max(70,Math.min(W-70,lx)),y:Math.max(16,Math.min(H-6,ly)),class:'rsrel-sector-label','text-anchor':'middle',fill:col},relationName(type)+' · '+items.length);vp.appendChild(tag);
      items.forEach((x,i)=>{const a=items.length===1?mid:a0+span*(i+.5)/items.length;const r=(items.length>5&&i%2)?205:150;placed.push({x,a,r,col,px:cx+Math.cos(a)*r*1.75,py:cy+Math.sin(a)*r});});
    });
    placed.forEach(p=>{const mx=cx+(p.px-cx)*.5+Math.sin(p.a)*18,my=cy+(p.py-cy)*.5-Math.cos(p.a)*18;
      const ln=svgEl('path',{d:'M'+cx+' '+cy+' Q'+mx+' '+my+' '+p.px+' '+p.py,class:'rsrel-svg-edge2'+(p.x.edge.source_kind==='catalogue_record'?' catalogue':''),stroke:p.col});
      ln.appendChild(svgEl('title',{},nodeName(n)+(p.x.out?' → ':' ← ')+nodeName(p.x.node)+' : '+relationName(p.x.edge.relation_type)));vp.appendChild(ln);
      if(p.x.out)vp.appendChild(svgEl('circle',{cx:cx+(p.px-cx)*.78,cy:cy+(p.py-cy)*.78,r:3.2,fill:p.col}));});
    // center card
    const cw=Math.max(170,txtW(nodeName(n))+30),ch=64,cg=svgEl('g',{class:'rsrel-center2',filter:'url(#rsrelShadow)'});
    cg.appendChild(svgEl('rect',{x:cx-cw/2,y:cy-ch/2,width:cw,height:ch,rx:16}));
    cg.appendChild(svgEl('text',{x:cx,y:cy-4,class:'rsrel-c-name','text-anchor':'middle'},shortLabel(nodeName(n),28)));
    cg.appendChild(svgEl('text',{x:cx,y:cy+18,class:'rsrel-c-meta','text-anchor':'middle'},(categoryName(n.category)||nodeKind(n))+' · '+all.length+' '+t('inGraph')));
    vp.appendChild(cg);
    placed.forEach(p=>{const nm=shortLabel(nodeName(p.x.node),24),w=txtW(nm),h=30,deg=nodeDegree(p.x.id)-1;
      const g=svgEl('g',{class:'rsrel-svg-node2',tabindex:'0',role:'button',filter:'url(#rsrelShadow)','aria-label':nodeName(p.x.node)+' — '+relationName(p.x.edge.relation_type)});
      g.appendChild(svgEl('rect',{x:p.px-w/2,y:p.py-h/2,width:w,height:h,rx:15,stroke:p.col}));
      g.appendChild(svgEl('rect',{x:p.px-w/2,y:p.py-h/2,width:7,height:h,rx:3.5,fill:colorFor(p.x.node)}));
      g.appendChild(svgEl('text',{x:p.px+3,y:p.py+4.5,class:'rsrel-n-name','text-anchor':'middle'},nm));
      if(deg>0){g.appendChild(svgEl('circle',{cx:p.px+w/2-2,cy:p.py-h/2+2,r:10,class:'rsrel-deg'}));g.appendChild(svgEl('text',{x:p.px+w/2-2,y:p.py-h/2+5.5,class:'rsrel-deg-t','text-anchor':'middle'},'+'+deg));}
      g.appendChild(svgEl('title',{},nodeName(p.x.node)+' — '+relationName(p.x.edge.relation_type)+(deg>0?' (+'+deg+')':'')));
      g.addEventListener('click',()=>selectNode(p.x.id));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectNode(p.x.id);}});
      vp.appendChild(g);});
    if(!placed.length)vp.appendChild(svgEl('text',{x:cx,y:cy+70,'text-anchor':'middle',class:'rsrel-c-meta'},t('noEdges')));
    setText('rsrel-graph-title',t('visual'));setText('rsrel-graph-note',t('visualNote'));setText('rsrel-legend-external',t('externalLine'));setText('rsrel-legend-catalogue',t('catalogueLine'));
    setText('rsrel-visual-caption',t('showing')+' '+shown.length+' '+t('of')+' '+all.length+' '+t('inGraph'));
    el('rsrel-back').disabled=!state.history.length;
  }
  function relExport(kind){
    const n=state.nodeById.get(state.selected);if(!n)return;const base='keyban-relations-'+(n.id||'graph').replace(/[^a-z0-9-]+/gi,'-');
    const dl=(blob,name)=>{const a=doc.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;doc.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},800);};
    if(kind==='csv'){const rows=[['from','relation','to','scope','source','checked_on']];currentEdges(n.id).forEach(e=>{const o=state.nodeById.get(e.from_id),d2=state.nodeById.get(e.to_id);rows.push([nodeName(o),relationName(e.relation_type),nodeName(d2),scopeName(e.scope),e.source_url||e.source_ref||'',e.checked_on||'']);});
      dl(new Blob(['\ufeff'+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n')],{type:'text/csv'}),base+'.csv');return;}
    const svg=el('rsrel-graph-svg').cloneNode(true);svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('width','1920');svg.setAttribute('height','1040');
    const dark=doc.documentElement.getAttribute('data-theme')!=='light';
    const st=doc.createElementNS('http://www.w3.org/2000/svg','style');st.textContent='text{font-family:Vazirmatn,Tahoma,sans-serif}.rsrel-ring{fill:none;stroke:'+(dark?'#2a3b4d':'#d5e2e6')+';stroke-dasharray:3 6}.rsrel-sector{fill:none;stroke-width:3;stroke-linecap:round;opacity:.8}.rsrel-sector-label{font-size:13px;font-weight:700}.rsrel-svg-edge2{fill:none;stroke-width:2;opacity:.7}.rsrel-svg-edge2.catalogue{stroke-dasharray:6 5}.rsrel-center2 rect{fill:#007d91}.rsrel-c-name{fill:#fff;font-size:16px;font-weight:800}.rsrel-c-meta{fill:'+(dark?'#d6eef2':'#e9f6f8')+';font-size:11px}.rsrel-svg-node2 rect:first-child{fill:'+(dark?'#13202d':'#ffffff')+';stroke-width:1.6}.rsrel-n-name{fill:'+(dark?'#e8f1f5':'#14232e')+';font-size:12px;font-weight:600}.rsrel-deg{fill:#ebb40f}.rsrel-deg-t{fill:#1b1b1b;font-size:9.5px;font-weight:800}';
    svg.insertBefore(st,svg.firstChild);const bg=doc.createElementNS('http://www.w3.org/2000/svg','rect');bg.setAttribute('width','100%');bg.setAttribute('height','100%');bg.setAttribute('fill',dark?'#0b1520':'#f6fafb');svg.insertBefore(bg,st.nextSibling);
    const cap=doc.createElementNS('http://www.w3.org/2000/svg','text');cap.setAttribute('x','16');cap.setAttribute('y','510');cap.setAttribute('font-size','11');cap.setAttribute('fill',dark?'#7f97a8':'#5b7180');cap.textContent='KEYBAN · '+nodeName(n)+' · '+new Date().toISOString().slice(0,10);svg.appendChild(cap);
    const xml=new XMLSerializer().serializeToString(svg);
    if(kind==='svg'){dl(new Blob([xml],{type:'image/svg+xml'}),base+'.svg');return;}
    const img=new Image();img.onload=()=>{const c=doc.createElement('canvas');c.width=1920;c.height=1040;c.getContext('2d').drawImage(img,0,0,1920,1040);c.toBlob(b=>dl(b,base+'.png'),'image/png');};
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml);
  }
  function renderEdges(){
    const list=el('rsrel-edge-list');clear(list);const n=state.nodeById.get(state.selected);if(!n){setText('rsrel-edge-list-count','—');return;}
    const edges=currentEdges(n.id);setText('rsrel-edge-list-count',edges.length.toLocaleString(lang()));
    if(!edges.length){list.appendChild(make('p','rsrel-error',t('noEdges')));return;}
    edges.forEach(edge=>{
      const otherId=edge.from_id===n.id?edge.to_id:edge.from_id,other=state.nodeById.get(otherId);if(!other)return;
      const card=make('article','rsrel-edge-card');card.appendChild(make('h4','',nodeName(other)));
      card.appendChild(make('p','rsrel-edge-relation',relationName(edge.relation_type)));
      if(edge[lang()]||edge.fa||edge.en)card.appendChild(make('p','rsrel-edge-description',edge[lang()]||edge.fa||edge.en));
      const meta=make('div','rsrel-edge-meta');meta.appendChild(make('span','rsrel-edge-source'+(edge.source_kind==='catalogue_record'?' catalogue':''),sourceLabel(edge)));
      if(edge.checked_on)meta.appendChild(make('span','',t('checked')+': '+edge.checked_on));
      meta.appendChild(make('span','',scopeName(edge.scope)));card.appendChild(meta);
      const actions=make('div','rsrel-edge-actions');
      if(edge.source_kind==='catalogue_record'&&edge.source_mission_id){const b=make('button','',t('sourceRecord'));b.type='button';b.addEventListener('click',()=>openMission(edge.source_mission_id));actions.appendChild(b);}
      else if(edge.source_url){const a=make('a','',t('source')+' ↗');a.href=edge.source_url;a.target='_blank';a.rel='noopener noreferrer';actions.appendChild(a);}
      const open=make('button','rsrel-edge-explore',t('explore'));open.type='button';open.addEventListener('click',()=>selectNode(otherId));actions.appendChild(open);
      if(other.kind==='map_entity'||other.kind==='launch_site')addAction(actions,t('openDossier'),'primary',()=>openDossier(other));
      if(other.kind==='mission'&&other.catalogue_id)addAction(actions,t('openMission'),'primary',()=>openMission(other.catalogue_id));
      card.appendChild(actions);list.appendChild(card);
    });
  }
  function ping(){try{doc.dispatchEvent(new Event('kbrel:update'));}catch(e){}}
  function selectNode(id,restore=false){if(!state.nodeById.has(id))return;if(!restore&&state.selected&&state.selected!==id)state.history.push(state.selected);state.selected=id;renderNodeList();renderSelected();renderGraph();renderEdges();ping();}
  function renderFilteredState(){renderNodeList();renderSelected();renderGraph();renderEdges();}
  function applyNavLabel(){
    const label=trigger.querySelector('.rsrel-entry-label');
    if(label)label.textContent=lang()==='fa'?'شبکه ارتباطات':lang()==='ar'?'شبكة العلاقات':'Relationship network';
    trigger.setAttribute('aria-label',label?label.textContent:'Relationship network');
    trigger.setAttribute('title',label?label.textContent:'Relationship network');
  }
  function render(){
    applyNavLabel();
    if(!state.graph)return;
    setText('rsrel-title',t('title'));setText('rsrel-subtitle',t('subtitle'));setText('rsrel-search-placeholder',t('search'));
    const search=el('rsrel-search');if(search)search.placeholder=t('search');
    setText('rsrel-footer-note',t('coverage'));renderSummary();renderKindOptions();renderRelationOptions();renderNodeList();renderSelected();renderGraph();renderEdges();ping();
  }
  async function open(id){
    state.lastFocus=doc.activeElement;
    if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');}
    trigger.setAttribute('aria-expanded','true');el('rsrel-loading').hidden=false;setText('rsrel-loading',t('loading'));
    try{await loadGraph();el('rsrel-loading').hidden=true;
      state.query='';state.kind='';state.relation='';state.history=[];state.zoom=1;state.panX=0;state.panY=0;el('rsrel-search').value='';
      if(id&&state.nodeById.has(id))state.selected=id;
      else if(!state.selected||!state.nodeById.has(state.selected)){
        const top=state.graph.nodes.slice().sort((a,b)=>nodeDegree(b.id)-nodeDegree(a.id))[0];state.selected=top?top.id:'';
      }
      render();
    }catch(e){console.warn('[KEYBAN D] load graph failed',e);el('rsrel-loading').hidden=true;const box=el('rsrel-selected');clear(box);const error=make('div','rsrel-error',t('error'));const retry=make('button','',t('retry'));retry.type='button';retry.addEventListener('click',()=>{state.promise=null;state.graph=null;open(id);});error.appendChild(retry);box.appendChild(error);}
  }
  function close(){if(dialog.open)dialog.close();else dialog.removeAttribute('open');}
  el('rsrel-back').addEventListener('click',()=>{const id=state.history.pop();if(id)selectNode(id,true);});
  const changeZoom=amount=>{state.zoom=Math.min(1.65,Math.max(.78,Math.round((state.zoom+amount)*100)/100));renderGraph();};
  el('rsrel-zoom-in').addEventListener('click',()=>changeZoom(.15));
  el('rsrel-zoom-out').addEventListener('click',()=>changeZoom(-.15));
  el('rsrel-zoom-reset').addEventListener('click',()=>{state.zoom=1;state.panX=0;state.panY=0;renderGraph();});
  (function(){const tools=el('rsrel-zoom-reset').parentElement;['png','svg','csv'].forEach(k=>{const b=doc.createElement('button');b.type='button';b.className='rsrel-export-btn';b.textContent=k.toUpperCase();b.title=(lang()==='fa'?'دانلود ':'Download ')+k.toUpperCase();b.addEventListener('click',()=>relExport(k));tools.appendChild(b);});
    const svg=el('rsrel-graph-svg');let drag=null;svg.addEventListener('pointerdown',e=>{if(e.target.closest('.rsrel-svg-node2'))return;drag={x:e.clientX,y:e.clientY,px:state.panX||0,py:state.panY||0};svg.setPointerCapture(e.pointerId);});
    svg.addEventListener('pointermove',e=>{if(!drag)return;const k=960/svg.getBoundingClientRect().width;state.panX=drag.px+(e.clientX-drag.x)*k;state.panY=drag.py+(e.clientY-drag.y)*k;const v=svg.querySelector('.rsrel-svg-viewport');if(v)v.setAttribute('transform','translate('+(((1-state.zoom)*480)+state.panX)+' '+(((1-state.zoom)*260)+state.panY)+') scale('+state.zoom+')');});
    ['pointerup','pointercancel'].forEach(t2=>svg.addEventListener(t2,()=>{drag=null;}));})();
  global.KEYBAN_REL={state,selectNode,nodeName,nodeKind,categoryName,relationName,scopeName,currentEdges,nodeDegree,openDossier,openMission,lang,t,norm,clean,open,close};
  applyNavLabel();
  trigger.addEventListener('click',()=>open(''));
  el('rsrel-close').addEventListener('click',close);
  dialog.addEventListener('click',e=>{if(e.target===dialog)close();});
  dialog.addEventListener('close',()=>{trigger.setAttribute('aria-expanded','false');if(state.lastFocus&&state.lastFocus.isConnected)state.lastFocus.focus();});
  let searchTimer=0;
  el('rsrel-search').addEventListener('input',e=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>{state.query=e.target.value;renderFilteredState();},100);});
  el('rsrel-kind').addEventListener('change',e=>{state.kind=e.target.value;renderFilteredState();});
  el('rsrel-relation').addEventListener('change',e=>{state.relation=e.target.value;renderFilteredState();});
  el('langBtn')?.addEventListener('click',()=>global.setTimeout(()=>{applyNavLabel();render();},0));
  doc.addEventListener('click',e=>{
    const b=e.target.closest('[data-rsrel-open-node]');if(!b)return;
    const id=b.getAttribute('data-rsrel-open-node');if(id)open(id);
  });
  global.RASPEHR_RELATIONS_OPEN_NODE=function(id){return open(clean(id));};
  global.RASPEHR_RELATIONS_OPEN_MISSION=function(id){return open(String(id).indexOf('mission:')===0?id:'mission:'+id);};
  global.RASPEHR_RELATIONS_GRAPH_API={openNode:global.RASPEHR_RELATIONS_OPEN_NODE,openMission:global.RASPEHR_RELATIONS_OPEN_MISSION};
})(window);
