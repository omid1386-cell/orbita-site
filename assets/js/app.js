/* ORBITA — Aerospace intelligence app (v2)
   • professional SVG map markers   • horizontal layer bar
   • world map, company/site/recovery profiles, and next-launch ticker */
(function () {
  "use strict";

  var LANG = localStorage.getItem("orbita_lang") || "fa";
  if (["fa", "en", "ar"].indexOf(LANG) < 0) LANG = "fa";
  var KB_EMBEDDED_DOSSIER = new URLSearchParams(location.search).get("raspehr_profile_embedded") === "1" && window.parent !== window;
  var THEME = KB_EMBEDDED_DOSSIER ? "navy" : (localStorage.getItem("orbita_theme") || "navy");
  document.documentElement.setAttribute("data-theme", THEME);

  /* ================= i18n ================= */
  var I18N = {
    fa: {
      brand_name: "کی‌بان", tagline: "دیده‌بان کیهان", change_language: "تغییر زبان", search: "جستجو", refresh: "به‌روزرسانی", tab_map: "نقشهٔ جهانی",
      cat_launch: "شرکت‌های پرتاب", cat_propulsion: "شرکت‌های پیشران", cat_agency: "سازمان‌های فضایی",
      cat_satmaker: "سازندگان ماهواره و قطعات",
      cat_site: "پایگاه‌های پرتاب", cat_recovery: "فرود و بازیابی", results: "نتایج",
      ph_search_map: "جستجوی شرکت، پایگاه یا کشور...",
      up_loading: "در حال دریافت از سرویس زندهٔ The Space Devs…",
      loading_map: "در حال بارگذاری نقشه…", country: "کشور", city: "شهر", founded: "سال تأسیس",
      website: "وب‌سایت", products: "محصولات و برنامه‌ها", operator: "بهره‌بردار", first_launch: "نخستین پرتاب",
      pads: "سکوها", rockets: "پرتابگرها", status: "وضعیت", coords: "مختصات", provider: "ارائه‌دهنده",
      rocket: "پرتابگر", orbit: "مدار", mtype: "نوع مأموریت", site: "پایگاه", pad: "سکو",
      location: "مکان", date: "تاریخ", cost: "هزینهٔ برآوردی", en_desc: "شرح رسمی انگلیسی", all: "همه",
      no_res: "موردی یافت نشد",
      credit: "تصویر", show_map: "نمایش پایگاه روی نقشه", base_offline: "نقشهٔ آفلاین", base_online: "نقشهٔ آنلاین",
      toggle_theme: "تغییر پوسته نقشه", style_dark: "پوسته ۱", style_sunny: "پوسته ۲",
      tab_orbit: "مدار زمین", orbit_loading: "در حال آماده‌سازی کرهٔ زمین و محاسبهٔ مدارها…",
      ph_search_sat: "جستجوی ماهواره یا شناسهٔ رصدی...", mega: "منظومه‌های انبوه",
      featured_only: "فقط ماهواره‌های شاخص", objects: "جسم در مدار",
      dens_1: "شاخص", dens_2: "گسترده", dens_3: "کامل",
      dens_1_t: "شاخص‌ترین ماهواره‌های هر مدار با تنوع کاربردی — نمای تمیز",
      dens_2_t: "همهٔ اجسام به‌جز منظومه‌های انبوه استارلینک و وان‌وب",
      dens_3_t: "تمام اجسام فعال در مدار زمین — نمای شلوغ",
      pass_btn: "عبور از فراز شما", pass_title: "عبور از فراز شما",
      ph_city: "نام شهر را بنویسید…", use_gps: "گرفتن موقعیت از مرورگر",
      only_visible: "فقط قابل رؤیت با چشم", h24: "۲۴ ساعت", h48: "۴۸ ساعت", h72: "۷۲ ساعت",
      pass_hint: "شهر خود را انتخاب کنید تا عبور ماهواره‌های شاخص محاسبه شود.",
      pass_calc: "در حال محاسبهٔ عبورها…", pass_none: "در این بازه عبوری یافت نشد.",
      pass_none_vis: "در این بازه عبور قابل رؤیت با چشم یافت نشد. تیک را بردارید تا همهٔ عبورها را ببینید.",
      pass_found: "عبور یافت شد", pass_of: "از", pass_sats: "ماهوارهٔ شاخص",
      p_dur: "مدت", p_max: "بیشترین ارتفاع", p_dir: "جهت", p_rng: "فاصله",
      p_min: "دقیقه", p_sec: "ثانیه", eye: "قابل رؤیت",
      next_launch: "پرتاب بعدی", watch_live: "پخش زنده", close: "بستن",
      mega_list: "فهرست پرتاب‌های این منظومه",
      pass_note: "محاسبه به‌صورت محلی و بدون اینترنت انجام می‌شود. دقت برای دو روز نخست بالاست.",
      today: "امروز", tomorrow: "فردا", geo_err: "دریافت موقعیت ممکن نشد؛ شهر را دستی انتخاب کنید.",
      my_loc: "موقعیت شما",
      n_n: "شمال", n_ne: "شمال شرقی", n_e: "شرق", n_se: "جنوب شرقی",
      n_s: "جنوب", n_sw: "جنوب غربی", n_w: "غرب", n_nw: "شمال غربی",
      guide_button: "راهنما", guide_title: "راهنمای استفاده از کی‌بان", guide_kicker: "راهنمای سریع",
      guide_intro: "هر بخش را با آیکون آشنایش پیدا کن؛ یا در عنوان‌ها، توضیح‌ها و واژه‌های هم‌معنی جست‌وجو کن.",
      guide_catalog_title: "راهنمای کامل ۱۵ دسته نقشه",
      guide_catalog_body: "کی‌بان دارای ۱۵ دسته قابل انتخاب است؛ این عدد تعداد نوع‌های اطلاعاتی است، نه تعداد شرکت‌ها. هر دسته را باز کن تا بدانی چه موجودیت‌هایی در آن ثبت می‌شوند، چه اطلاعاتی در شناسنامه می‌بینی و کدام پنج زبانه برای هشت حوزه تخصصی جدید وجود دارد. برخی نهادها در چند حوزه نقش دارند، اما این نقش‌ها لزوماً شرکت‌های مستقل یا رکوردهای تکراری نیستند.",
      guide_catalog_look_for: "در شناسنامه چه ببینم؟",
      guide_catalog_tabs: "پنج زبانه تخصصی این حوزه:",
      guide_catalog_shortcut: "شناخت ۱۵ دسته نقشه",
      guide_catalog_shortcut_body: "کاربرد هر دسته و زبانه‌های شناسنامه",

      guide_close: "بستن راهنما", guide_quick_title: "شروع در چند گام",
      guide_quick_body: "کی‌بان نقشه‌ای با ۱۵ دسته تخصصی دارد. از پنل «مدیریت لایه‌ها» دسته‌های موردنظر را روشن کن، با جست‌وجوی نقشه یک شرکت، سازمان، ایستگاه یا تأسیسات را پیدا کن و شناسنامه آن را باز کن. «راهنمای کامل ۱۵ دسته نقشه» تفاوت هر حوزه و زبانه‌های هشت حوزه جدید را توضیح می‌دهد. اطلاعات پرتاب‌های پیش‌رو در شناسنامه پایگاه‌ها و نوار «پرتاب بعدی» در صورت دسترسی به داده نمایش داده می‌شود.",
      guide_map_title: "نقشه، دسته‌ها و نشانگرها",
      guide_map_body: "نقشه جای تقریبی رکوردهایی را نشان می‌دهد که دستهٔ مربوط به آن‌ها روشن است. این نسخه ۱۵ دسته قابل انتخاب دارد: شش دسته پیشین، هشت حوزه جدید در بخش شرکت‌ها، دانشگاه‌ها و زیرساخت‌های فضایی، و لایهٔ سازمان‌های نظامی فضایی. حوزه‌های جدید فعلاً با پرونده‌های نمونه آغاز شده‌اند و ادعای پوشش کامل جهانی ندارند. خاموش‌کردن یک دسته، نمایش آن را از نقشه و فهرست نتایج پنهان می‌کند؛ رکورد را حذف نمی‌کند.\n\nعدد کنار هر دسته شمار رکوردهای فهرست آن دسته است، نه تعداد مواردی که در محدودهٔ دید یا نتیجهٔ جست‌وجوی فعلی مانده‌اند و نه سرشماری کل جهان. هنگام بارگذاری، علامت انتظار دیده می‌شود؛ علامت خطا یعنی دادهٔ آن دسته بارگذاری نشده است.\n\nنشانگر منفرد یک رکورد را باز می‌کند؛ خوشه فقط چند رکورد نزدیک را برای خوانایی نقشه کنار هم نشان می‌دهد. برای دیدن محتویات خوشه آن را باز کنید. انتخاب کشور شناسنامهٔ همان کشور را می‌آورد؛ کلیک روی فضای خالی انتخاب کشور را پاک می‌کند.\n\nدکمهٔ پوسته ظاهر نقشه را عوض می‌کند؛ در UI فعلی دکمهٔ جداگانه‌ای برای جابه‌جایی دستی بین نقشهٔ آنلاین و آفلاین دیده نمی‌شود. اگر نقشهٔ برخط در دسترس نباشد، برنامه می‌تواند به نقشهٔ محلی برگردد.",
      guide_search_title: "جست‌وجوی نقشه و فهرست نتایج",
      guide_search_body: "جست‌وجوی نقشه برای پیدا کردن شرکت، پایگاه یا کشور است و نتیجه‌ها با دسته‌های روشن‌شده هماهنگ‌اند. میانبر Ctrl/⌘ + K جست‌وجوی نقشه را باز می‌کند. اگر موردی را نمی‌بینی، دسته‌های فعال و عبارت جست‌وجو را بررسی کن. پیدا نشدن نتیجه به‌تنهایی ثابت نمی‌کند که آن مورد در جهان وجود ندارد؛ ممکن است در دادهٔ فعلی ثبت نشده یا با فیلترها پنهان باشد.\n\nانتخاب مورد از نقشه یا فهرست، پروندهٔ آن را باز می‌کند. زوم و جابه‌جایی فقط محدودهٔ دید را تغییر می‌دهند؛ شمار کنار دسته، شمار نتیجه‌های قابل‌دیدن نیست.",
      guide_country_title: "شناسنامهٔ کشور",
      guide_country_body: "شناسنامهٔ کشور اکنون هر ۱۵ دستهٔ نقشه را پوشش می‌دهد: ۱۳ حوزهٔ شرکت‌ها، سازمان‌ها و نظامی فضایی، به‌علاوهٔ پایگاه‌های پرتاب و محل‌های فرود/بازیابی. برای هر دسته یک زبانه و شمار رکوردهای منتسب به کشور نمایش داده می‌شود. عدد کل، موجودیت‌های یکتا را می‌شمارد؛ بنابراین یک شرکت چندنقشی ممکن است در چند دسته دیده شود اما در مجموع فقط یک‌بار حساب می‌شود.\n\nاین اعداد خلاصهٔ داده‌های فعلی کی‌بان هستند، نه سرشماری کامل صنعت فضایی کشور و نه تعداد قطعی تأسیسات فعال؛ وضعیت‌های در حال ساخت، غیرفعال یا راکد نیز ممکن است در داده‌ها وجود داشته باشند. صفر یا خالی یعنی در مجموعهٔ فعلی رکوردی به این کشور نسبت داده نشده است و نبودن آن مورد در دنیای واقعی را ثابت نمی‌کند.",
      guide_companies_title: "پروندهٔ شرکت‌ها و سازمان‌ها",
      guide_companies_body: "پرونده‌ها بسته به نقش موجودیت متفاوت‌اند: شرکت‌های پرتاب، ناوگان و کارنامه پرتاب؛ شرکت‌های پیشرانش، موتورها و آزمون‌ها؛ سازمان‌های فضایی، برنامه‌ها و سیر تاریخی؛ و سازندگان ماهواره، محصولات و مشتریان را نمایش می‌دهند.\n\nهشت حوزه جدید برای قطعات، ابزارها و محموله‌ها، خدمات زمینی، خدمات مداری، دانشگاه‌ها، تأسیسات آزمون، ایستگاه‌های زمینی و مراکز کنترل مأموریت، پنج زبانه تخصصی متناسب با همان حوزه دارند. برای عنوان دقیق همه زبانه‌ها و تفاوت حوزه‌ها، بخش «راهنمای کامل ۱۵ دسته نقشه» را باز کنید.\n\nموجودیت‌های چندنقشی لزوماً رکوردهای جدا نیستند. فیلد خالی به معنای ثبت‌نشدن داده در شناسنامه فعلی است؛ وب‌سایت رسمی یا اعتبار تصویر نیز به‌تنهایی منبع همه مشخصات نیست.",
      guide_site_title: "پروندهٔ پایگاه پرتاب",
      guide_site_body: "در زبانهٔ «شناسنامه و آمار»، کشور، بهره‌بردار، وضعیت پایگاه، نخستین پرتاب، سکوها، راکت‌ها، مختصات و شاخص‌های جغرافیایی نمایش داده می‌شوند. ارتفاع، فاصله از استوا و ازیموت ویژگی‌های مکانی/جهت پرتاب‌اند؛ «مدار هدف» به مدارهای موردنظر یا معرفی‌شده برای پایگاه اشاره دارد و تضمین نمی‌کند هر مأموریت به همان مدار برسد.\n\nآمار کل پرتاب، موفقیت/شکست و نمودار سالانه خلاصهٔ دادهٔ ثبت‌شدهٔ پایگاه‌اند. شمار آمار تجمیعی ممکن است با تعداد ردیف‌هایی که در تاریخچهٔ همین صفحه دیده می‌شود یکسان نباشد. در زبانهٔ «تاریخچه»، هر ردیف یک پرتاب ثبت‌شده است؛ بازکردن ردیف جزئیات فنی و تحلیل همان رویداد را نشان می‌دهد. وضعیت «موفق/ناموفق» نتیجهٔ پرتاب است، نه وضعیت کنونی پایگاه.\n\nزبانهٔ «پرتاب‌های پیشِ رو» از فهرست محلی The Space Devs استفاده می‌کند و برخی تاریخ‌ها/وضعیت‌ها را با Launch Library 2 همگام می‌کند. تاریخ‌ها ممکن است جابه‌جا شوند؛ تاریخ دادهٔ محلی و وضعیت همگام‌سازی را در همان پنل بخوانید. اگر پنل بگوید داده برای این پایگاه پوشش ندارد، آن را با «در حال حاضر پرتابی اعلام نشده» یکی نگیرید.\n\nزبانهٔ «تحلیل جغرافیا و زیرساخت» توضیح مکانی و چک‌لیست ثبت‌شدهٔ زیرساخت را می‌دهد؛ چک‌لیست به‌تنهایی پایش زنده یا تضمین آمادگی عملیاتی امروز نیست.",
      guide_recovery_title: "پروندهٔ فرود و بازیابی",
      guide_recovery_body: "در «معرفی محل»، کشور، نوع محل، بهره‌بردار، روش فرود/بازیابی، وضعیت دامنهٔ اطلاعات و یادداشت مختصات را می‌بینید. مختصات ممکن است نقطهٔ مرجع یا نماینده باشد؛ آن را محل دقیق تماس، محدودهٔ ایمنی یا اجازهٔ دسترسی تلقی نکنید. سکوی دریایی متحرک را نیز با یک تأسیسات ثابت اشتباه نگیرید.\n\nدر «تاریخچهٔ فرود و بازیابی»، نتیجهٔ فرود و نتیجهٔ بازیابی دو چیز جدا هستند. نشان دامنهٔ پوشش مشخص می‌کند فهرست کاملِ مستند اعلام شده یا فهرست منتخب/در حال تکمیل است. هر رویداد می‌تواند پیوند منبع و تاریخ بررسی داشته باشد؛ «بازیابی تأییدنشده» به‌تنهایی به معنی شکست بازیابی نیست. اگر یک محل فقط هدف برنامه‌ریزی‌شده بوده و تماس جای دیگری رخ داده، توضیح همان رویداد را ملاک بگیرید.\n\n«فرودهای پیشِ رو» snapshot دستی Launch Library 2 است، نه موقعیت زندهٔ شناورها یا feed زنده. تاریخ snapshot و تاریخ به‌روزرسانی را در همان زبانه ببینید. ردیفِ بدون تاریخ یعنی مأموریت در صف است اما زمان‌بندی معتبر ندارد.",
      guide_next_title: "مرکز رویدادها: پرتاب و فرود بعدی",
      guide_next_body: "کارت شناور روی نقشه پرتاب و فرود بعدی را به نوبت با شمارش معکوس نشان می‌دهد. با زدن آن، مرکز رویدادها باز می‌شود: تقویم ادغام‌شدهٔ پرتاب و فرود با فیلتر کشور، ارائه‌دهنده و جست‌وجو، فهرست پیگیری، افزودن به تقویم، هوای پایگاه، خلاصهٔ امروز و آمار. شمارش ثانیه‌ای فقط وقتی نمایش داده می‌شود که زمان منبع در حد دقیقه دقیق باشد؛ زمان فرود بوسترها برآوردی است. پایگاه‌هایی که تا ۷۲ ساعت آینده پرتاب دارند روی نقشه حلقهٔ متحرک می‌گیرند و مسیر پرتاب تا فرود به‌صورت نمادین کشیده می‌شود. داده از Launch Library 2 و کیبان است و زمان‌بندی تضمین انجام رویداد نیست.",
      guide_data_title: "اتصال و داده‌ها",
      guide_data_body: "اگر نقشهٔ برخط در دسترس نباشد، سایت از نقشهٔ محلی استفاده می‌کند. دریافت اطلاعات زندهٔ پرتاب‌های پیش‌رو به اینترنت نیاز دارد؛ پوشش و زمان به‌روزرسانی داده‌ها ممکن است میان پرونده‌ها متفاوت باشد.",
      guide_scope_title: "دامنهٔ پوشش",
      guide_scope_body: "فهرست شرکت‌ها، سازمان‌ها و زیرساخت‌ها روی نقشه، فقط رکوردهای ثبت‌شدهٔ فعلی کی‌بان را نشان می‌دهد و سرشماری کامل جهانی نیست. مجموعهٔ فرود و بازیابی ۲۰ محل نماینده در چهار کشور و آب‌های بین‌المللی را با تاریخچهٔ منتخب پوشش می‌دهد، نه همهٔ محل‌ها و فرودها. نبودن یک رکورد به‌تنهایی نشان‌دهنده نبود آن در جهان واقعی نیست.",
      guide_sources_title: "منابع و تازگی داده‌ها",
      guide_sources_body: "فهرست پرتاب‌های پیش‌رو بر پایهٔ دادهٔ The Space Devs است؛ برنامه برخی تاریخ‌ها و وضعیت‌ها را با Launch Library 2 هم‌زمان می‌کند. پنل همان فهرست، تاریخ به‌روزرسانی دادهٔ محلی و وضعیت هم‌زمان‌سازی را نشان می‌دهد. «فرودهای پیش‌رو» برداشت دستی از Launch Library 2 است، نه جریان زنده؛ تاریخ برداشت، یادداشت منبع و تاریخ به‌روزرسانی در همان زبانه دیده می‌شود. ردیف بی‌تاریخ یعنی مأموریت در صف است اما زمان‌نمای معتبر ندارد. پرونده‌های بازیابی پیوند منبع رویداد و تاریخ بررسی را نشان می‌دهند. برای شرکت‌ها، پایگاه‌ها و مأموریت‌های تاریخی، منبع و تاریخ بازبینیِ هر فیلد به‌صورت یکسان ثبت نشده؛ پیوند وب‌سایت یا اعتبار عکس الزاماً استناد به همهٔ مشخصات نیست.",
      guide_metrics_title: "وضعیت‌ها و تفسیر شمارش‌ها",
      guide_metrics_body: "وضعیت پایگاه (فعال، غیرفعال، راکد یا در دست ساخت) شرایط همان زیرساخت را توصیف می‌کند و با نتیجهٔ پرتاب متفاوت است. در فهرست پرتاب‌های پیش‌رو در شناسنامه پایگاه‌ها، Go/TBC/TBD وضعیت برنامه مطابق منبع است و برچسب روز/ماه/فصل/TBA دقت زمان را مشخص می‌کند؛ هیچ‌یک انجام پرتاب را تضمین نمی‌کند. عدد شناسنامه کشور، جمع رکوردهای ثبت‌شده و منتسب به آن کشور در دسته‌های فعلی است، نه شمار قطعی همه تأسیسات عملیاتی. صفر یا خالی نیز فقط به دادهٔ فعلی اشاره دارد.",
      guide_limits_title: "دقت مکان، مرزها و عدم‌قطعیت",
      guide_limits_body: "مختصات پرونده‌های بازیابی نقطهٔ مرجع/نماینده‌اند و لزوماً محل دقیق تماس یا عملیات نیستند؛ هدف اعلام‌شدهٔ فرود، محل واقعی تماس را ثابت نمی‌کند. این پرونده‌ها موقعیت زندهٔ شناورها یا محدودهٔ ایمنی را ارائه نمی‌کنند؛ یادداشت دقت و منبع مختصات را در هر پرونده ببینید. مرزهای کشور از Terrae 2026.10 بر پایهٔ نسخهٔ برداشت‌شدهٔ OpenStreetMap در ۲۸ سپتامبر ۲۰۲۶ گرفته شده‌اند. این مرزها مرجع جغرافیایی‌اند، نه مرز حقوقی قطعی؛ نواحی مورد اختلاف و نسخه‌های نقشه ممکن است تفاوت داشته باشند.",
      guide_glossary_title: "واژه‌نامهٔ مشترک برای این بخش‌ها",
      guide_glossary_body: "• وضعیت پایگاه مانند فعال، غیرفعال، راکد یا در دست ساخت، شرایط ثبت‌شدهٔ خود پایگاه را توصیف می‌کند.\n• نتیجهٔ پرتاب مانند موفق یا ناموفق، نتیجهٔ یک رویداد مشخص است؛ از آن وضعیت کنونی پایگاه را نتیجه نگیرید.\n• نتیجهٔ فرود و نتیجهٔ بازیابی دو مرحله/نتیجهٔ جدا هستند؛ ثبت‌نشدن تأیید بازیابی مساوی شکست نیست.\n• زمان دقیق را فقط وقتی دقیق بخوانید که خود پنل آن را با UTC و دقت مربوط مشخص کرده باشد. تاریخ تقریبی یا شمارش‌گر تقریبی، لحظهٔ قطعی پرتاب نیست.\n• صفر یا خالی در شمارش‌ها و فیلدها به دادهٔ فعلی مربوط است؛ به‌تنهایی نبودن موجودیت یا رویداد در واقعیت را اثبات نمی‌کند.",
      guide_controls_title: "دکمه‌ها و تنظیمات بالای صفحه",
      guide_controls_body: "دکمهٔ زبان، رابط را میان فارسی، انگلیسی و عربی می‌چرخاند. دکمهٔ پوسته ظاهر نقشه را عوض می‌کند؛ انتخاب پوسته با انتخاب نقشهٔ برخط یا محلی یکی نیست. آیکون راهنما همین پنل را باز می‌کند و دکمهٔ گزارش، فرم بازخورد را. در نمای نقشه می‌توانی با Ctrl/⌘ + K جست‌وجوی نقشه را سریع باز کنی.",
      guide_report_title: "گزارش ایراد یا اختلاف داده",
      guide_report_body: "از دکمهٔ گزارش می‌توانی ایراد فنی یا اختلاف علمی/داده‌ای را جداگانه بفرستی. برای پیشنهاد داده‌ای، نام رکورد، فیلد مورد اختلاف، مقدار فعلی و پیشنهادی و پیوند منبع مستقیم را وارد کن؛ ایمیل تماس اختیاری است. گزارش پیش از هر اصلاحی به‌دست انسان بررسی می‌شود و ارسال آن داده‌های سایت را خودکار تغییر نمی‌دهد. اطلاعات محرمانه ننویس.",
      guide_search_label: "جست‌وجو در راهنما",
      guide_search_placeholder: "مثلاً: جست‌وجو، شمارش‌ها یا پرتاب‌های پیش‌رو",
      guide_search_hint: "عنوان‌ها، توضیح‌ها و واژه‌های هم‌معنی جست‌وجو می‌شوند؛ این جست‌وجو در همین صفحه انجام می‌شود و اینترنت نمی‌خواهد.",
      guide_search_clear: "پاک‌کردن جست‌وجو",
      guide_tasks_title: "از اینجا شروع کن",
      guide_tasks_intro: "یک کار را انتخاب کن تا راهنمای همان قسمت باز شود.",
      guide_task_find_title: "پیدا کردن شرکت، پایگاه یا کشور",
      guide_task_find_body: "راهنمای نقشه و جست‌وجوی فهرست",
      guide_task_counts_title: "فهمیدن شمارش‌ها و وضعیت‌ها",
      guide_task_counts_body: "معنی نشان‌ها، آمار و خانه‌های خالی",
      guide_results_heading: "نتیجه‌های جست‌وجو",
      guide_results_count: "{count} نتیجه پیدا شد",
      guide_no_results_title: "چیزی پیدا نشد",
      guide_no_results_body: "عبارت کوتاه‌تر یا یکی از پیشنهادهای زیر را امتحان کن.",
      guide_suggestions_label: "پیشنهادهای راهنما",
      guide_suggest_map: "نقشه و دسته‌ها",
      guide_suggest_metrics: "شمارش‌ها و وضعیت‌ها",
      guide_topics_title: "آشنایی با بخش‌های نرم‌افزار",
      guide_topics_intro: "آیکون‌ها و پیش‌نمایش‌ها کمک می‌کنند بخش درست را بشناسی؛ تصویرها شماتیک‌اند و دادهٔ زنده نشان نمی‌دهند.",
      guide_open_map: "رفتن به نقشه و بازکردن جست‌وجو",
      guide_open_report: "بازکردن فرم گزارش",
      guide_site_tab_overview: "شناسنامه و آمار",
      guide_site_tab_history: "تاریخچهٔ پرتاب‌ها",
      guide_site_tab_upcoming: "پرتاب‌های پیش‌رو",
      guide_site_tab_analysis: "تحلیل و زیرساخت",
      guide_recovery_tab_overview: "معرفی محل",
      guide_recovery_tab_history: "تاریخچهٔ فرود و بازیابی",
      guide_recovery_tab_upcoming: "فرودهای پیش‌رو",
      guide_note: "این راهنما با زبان فعلی سایت نمایش داده می‌شود. جست‌وجوی آن به اینترنت نیاز ندارد؛ با × یا کلید Escape ببندش.",
      report_button: "گزارش", report_title: "گزارش ایراد یا اختلاف داده", report_kicker: "بازخورد برای بهبود سایت",
      report_intro: "ایراد فنی و اختلاف علمی/داده‌ای مسیر جدا دارند. هر گزارش پیش از هر اصلاحی به‌دست انسان بررسی می‌شود؛ ارسال فرم داده‌های سایت را تغییر نمی‌دهد.",
      report_close: "بستن فرم گزارش", report_type_label: "نوع گزارش", report_type_bug: "ایراد فنی", report_type_data: "اختلاف علمی یا داده‌ای",
      report_summary: "خلاصهٔ گزارش", report_summary_ph: "مثلاً فیلتر نقشه کار نمی‌کند", report_page: "مسیر صفحه",
      report_page_hint: "فقط مسیر صفحه فرستاده می‌شود؛ نشانی نقشه یا بخش پس از # ارسال نمی‌شود.",
      report_bug_legend: "جزئیات ایراد فنی", report_expected: "رفتار مورد انتظار", report_expected_ph: "چه چیزی باید رخ می‌داد؟",
      report_actual: "رفتار مشاهده‌شده", report_actual_ph: "چه اتفاقی افتاد؟", report_steps: "گام‌های بازتولید",
      report_steps_ph: "مراحل را به‌ترتیب بنویسید.", report_data_legend: "جزئیات اختلاف علمی یا داده‌ای",
      report_record: "نام یا شناسهٔ رکورد", report_record_ph: "نام شرکت، سازمان، پایگاه یا شناسه",
      report_field: "فیلد یا ادعای مورد اختلاف", report_field_ph: "مثلاً مدار، تاریخ یا وضعیت",
      report_current: "مقدار فعلی سایت", report_current_ph: "مقداری که اکنون در سایت دیده می‌شود",
      report_suggested: "مقدار پیشنهادی", report_suggested_ph: "مقدار درست یا پیشنهادی شما",
      report_source: "پیوند منبع", report_source_ph: "https://…",
      report_source_hint: "برای بررسی پیشنهاد علمی یا داده‌ای، منبع مستقیم و معتبر لازم است.",
      report_notes: "توضیحات تکمیلی (اختیاری)", report_notes_ph: "زمینه یا نکتهٔ دیگری که به بررسی کمک می‌کند",
      report_contact: "ایمیل تماس (اختیاری)", report_contact_ph: "name@example.com",
      report_privacy: "با ارسال فرم، متن گزارش، مسیر صفحه و زبان رابط از راه Resend به صندوق مدیر سایت می‌رود. ایمیل تماس اختیاری است؛ موقعیت جغرافیایی و تصویر صفحه خودکار فرستاده نمی‌شوند. رمز عبور یا اطلاعات محرمانه ننویسید؛ گزارش‌ها هیچ داده‌ای را خودکار تغییر نمی‌دهند.",
      report_send: "ارسال گزارش", report_cancel: "انصراف", report_sending: "در حال ارسال…",
      report_success: "گزارش برای بررسی انسانی فرستاده شد. شناسهٔ پیگیری: {id}",
      report_unconfigured: "ارسال گزارش هنوز پیکربندی نشده است؛ چیزی ارسال نشد.",
      report_rate_limited: "تعداد گزارش‌ها در مدت کوتاه زیاد است. کمی بعد دوباره تلاش کنید.",
      report_unavailable: "سرویس ایمیل موقتاً در دسترس نیست. بعداً دوباره تلاش کنید.",
      report_error: "ارسال انجام نشد؛ اتصال را بررسی کنید و دوباره تلاش کنید.",
      report_invalid: "لطفاً فیلدهای مشخص‌شده را کامل و بررسی کنید.",
      orbit_hint: "کشیدن = چرخش کره · چرخ موشی = بزرگ‌نمایی · کلیک روی هر نقطه = اطلاعات ماهواره"
    },
    en: {
      brand_name: "KEYBAN", tagline: "Cosmos Observatory", change_language: "Change language", search: "Search", refresh: "Refresh", tab_map: "World Map",
      cat_launch: "Launch companies", cat_propulsion: "Propulsion companies", cat_agency: "Space organizations",
      cat_satmaker: "Satellite & component makers",
      cat_site: "Launch sites", cat_recovery: "Landing & recovery", results: "Results",
      ph_search_map: "Search company, site or country...",
      up_loading: "Fetching from The Space Devs…",
      loading_map: "Loading map…", country: "Country", city: "City", founded: "Founded",
      website: "Website", products: "Products & programmes", operator: "Operator", first_launch: "First launch",
      pads: "Pads", rockets: "Rockets", status: "Status", coords: "Coordinates", provider: "Provider",
      rocket: "Launch vehicle", orbit: "Orbit", mtype: "Mission type", site: "Launch site", pad: "Pad",
      location: "Location", date: "Date", cost: "Estimated cost", en_desc: "Full English description", all: "All",
      no_res: "No results",
      credit: "Image", show_map: "Show launch site on map", base_offline: "Offline map", base_online: "Online map",
      toggle_theme: "Toggle Map Style", style_dark: "Style 1", style_sunny: "Style 2",
      tab_orbit: "Earth Orbit", orbit_loading: "Preparing the globe and propagating orbits…",
      ph_search_sat: "Search satellite or NORAD ID...", mega: "Mega-constellations",
      featured_only: "Featured satellites only", objects: "objects in orbit",
      dens_1: "Featured", dens_2: "Extended", dens_3: "Full",
      dens_1_t: "Most notable satellites of each orbit, across mission types — clean view",
      dens_2_t: "Everything except the Starlink and OneWeb mega-constellations",
      dens_3_t: "Every active object in Earth orbit — dense view",
      pass_btn: "Passes overhead", pass_title: "Passes overhead",
      ph_city: "Type a city name…", use_gps: "Use browser location",
      only_visible: "Naked-eye visible only", h24: "24 hours", h48: "48 hours", h72: "72 hours",
      pass_hint: "Pick your city to compute passes of the featured satellites.",
      pass_calc: "Computing passes…", pass_none: "No passes found in this window.",
      pass_none_vis: "No naked-eye passes in this window. Untick the box to see all passes.",
      pass_found: "passes found", pass_of: "of", pass_sats: "featured satellites",
      p_dur: "Duration", p_max: "Max elevation", p_dir: "Direction", p_rng: "Range",
      p_min: "min", p_sec: "s", eye: "visible",
      next_launch: "Next launch", watch_live: "Watch live", close: "Dismiss",
      mega_list: "Launches in this constellation",
      pass_note: "Computed locally, no internet needed. Accuracy is best for the first two days.",
      today: "Today", tomorrow: "Tomorrow", geo_err: "Location unavailable; pick a city manually.",
      my_loc: "Your location",
      n_n: "N", n_ne: "NE", n_e: "E", n_se: "SE", n_s: "S", n_sw: "SW", n_w: "W", n_nw: "NW",
      guide_button: "Guide", guide_title: "Using KEYBAN", guide_kicker: "Quick guide",
      guide_intro: "Find a part of the app by its familiar icon, or search titles, explanations, and related terms.",
      guide_catalog_title: "Guide to all 15 map categories",
      guide_catalog_body: "KEYBAN has 15 selectable categories; this is a count of information types, not of companies. Expand a category to learn what it includes, how to read its profiles, and the five specialist tabs used in each of the eight new areas. An organization may have multiple roles without being a duplicate company or record.",
      guide_catalog_look_for: "What should I look for in a profile?",
      guide_catalog_tabs: "Five specialist tabs in this category:",
      guide_catalog_shortcut: "Explore all 15 categories",
      guide_catalog_shortcut_body: "What each layer means and where to look",

      guide_close: "Close guide", guide_quick_title: "Get started in a few steps",
      guide_quick_body: "KEYBAN maps 15 specialist categories. Open Map layers, enable the groups you need, search for a company, agency, station or facility, and open its profile. “Guide to all 15 map categories” explains each layer and the tabs in the eight new specialist areas. Upcoming launches can appear in launch-site profiles and the Next Launch banner when data is available.",
      guide_map_title: "Map, categories and markers",
      guide_map_body: "The map shows approximate record locations for enabled categories. This release offers 15 selectable categories: the six original groups, eight new industry, university and infrastructure areas, and the military-space layer. New categories currently contain verified pilot profiles rather than exhaustive worldwide coverage. Turning a category off hides its records from the map and results list; it does not delete them.\n\nThe number beside each category is the number of records in that category's list—not the number currently in view or matching the search, and not a worldwide census. An ellipsis appears while the data is loading; an exclamation mark means that category's data did not load.\n\nA single marker opens one record; a cluster groups nearby records to keep the map readable. Open a cluster to see its contents. Selecting a country opens its profile; clicking empty map space clears the country selection.\n\nThe map-style button changes the map's appearance. The current UI does not show a separate manual online/offline map switch. If the online basemap is unavailable, the app may fall back to the local map.",
      guide_search_title: "Map search and results list",
      guide_search_body: "Map search finds a company, launch site, or country, and follows the categories that are switched on. Press Ctrl/⌘ + K to open map search. If something is missing, check the active categories and search text. A missing result alone does not prove that the real-world item does not exist; it may not be recorded in the current data or may be hidden by filters.\n\nSelecting an item on the map or in the list opens its profile. Zooming and panning change only the view; the number beside a category is not the number of visible results.",
      guide_country_title: "Country profile",
      guide_country_body: "The country profile now covers all 15 map categories: 13 company, organization and military-space fields, plus launch sites and landing/recovery locations. Each category has its own tab and country-assigned record count. The headline total counts unique entities, so a multi-role company may appear in several category tabs but is counted once in the total.\n\nThese figures summarize current KEYBAN records; they are not a complete census of a country's space sector or a definitive count of operating facilities. Records marked under construction, inactive, or dormant may also be included. Zero or blank means no record is currently assigned to that country in this dataset; it does not prove real-world absence.",
      guide_companies_title: "Company and organization profiles",
      guide_companies_body: "Profiles vary by role: launch providers cover fleets and flight record, propulsion firms cover engines and tests, agencies cover programmes and history, and satellite makers cover products and customers.\n\nThe eight new categories—components, payloads, ground services, in-space services, universities, test facilities, ground stations and mission control—have five specialized tabs for each field. Open “Guide to all 15 map categories” for every category’s purpose and exact tab titles.\n\nMultiple roles do not necessarily mean duplicate records. An empty field means data is not recorded in the current profile; a home page or photo credit is not a citation for every claim.",
      guide_site_title: "Launch-site profile",
      guide_site_body: "The Overview & Stats tab shows the country, operator, site status, first launch, pads, rockets, coordinates, and geographic indicators. Altitude, distance from the equator, and launch azimuth describe location or launch direction. Target orbit refers to an orbit listed or intended for the site; it does not guarantee that every mission reaches that orbit.\n\nTotal launches, success/failure figures, and the annual chart summarize recorded data. An aggregate total may differ from the number of rows shown in the history on the same page. In History, each row is a recorded launch; opening it shows technical details and analysis for that event. Success/Failed is the launch outcome, not the site's current status.\n\nThe Upcoming tab uses a local list from The Space Devs and synchronizes some dates and statuses with Launch Library 2. Dates may move; check the local-data update date and synchronization status in that panel. If the panel says the site is not covered by the data, do not interpret that as “no launches have been announced.”\n\nThe Analysis & Infrastructure tab provides geographic context and a recorded infrastructure checklist. The checklist is not live monitoring and does not guarantee the site's operational readiness today.",
      guide_recovery_title: "Landing and recovery profile",
      guide_recovery_body: "In Overview, the profile shows the country, site type, operator, landing/recovery method, information-scope status, and coordinate note. Coordinates may be reference or representative points; do not treat them as an exact touchdown location, a safety boundary, or permission to enter. A mobile sea platform is not a fixed facility.\n\nIn Landing & Recovery History, landing outcome and recovery outcome are separate. The coverage badge indicates whether a complete documented list is claimed or the list is selected/in progress. An event may show its source link and review date. Unverified recovery does not by itself mean recovery failed. If a location was only the planned target and touchdown occurred elsewhere, use that event's note.\n\nUpcoming Landings is a manual Launch Library 2 snapshot, not live vessel positions or a live feed. The snapshot note/date and local update date appear in the same tab. An undated row means the mission is queued but has no credible timeline.",
      guide_next_title: "Events centre: next launch and landing",
      guide_next_body: "A floating card on the map rotates the next launch and landing with a countdown. Selecting it opens the events centre: a merged launch and landing calendar with country, provider and text filters, a watchlist, calendar export, site weather, a daily summary and statistics. A to-the-second countdown appears only when the source time is minute-precise; booster landing times are estimates. Sites with a launch in the next 72 hours get an animated ring on the map, and a symbolic launch-to-landing arc is drawn. Data comes from Launch Library 2 and KEYBAN; schedules are not guarantees.",
      guide_data_title: "Connectivity and data",
      guide_data_body: "If the online basemap is unavailable, the site uses its local map. Live upcoming-launch information requires internet access; data coverage and update timing can vary between records.",
      guide_scope_title: "Coverage and scope",
      guide_scope_body: "The companies, organizations, and infrastructure shown on the map are records currently included in KEYBAN, not a complete global census. Landing and recovery data covers 20 representative locations across four countries and international waters, with selected history—not every site or landing. An absent record does not prove the real-world entity or event does not exist.",
      guide_sources_title: "Sources and data freshness",
      guide_sources_body: "Upcoming-launch records are based on The Space Devs; the app synchronizes some dates and statuses with Launch Library 2. That panel shows the local-data update date and live-sync status. The Upcoming Landings list is a manual Launch Library 2 snapshot, not a live feed; its snapshot/source note and local update date appear in the tab. An undated row is queued but has no credible timeline. Recovery dossiers show event-source links and review dates. Company, site and historical-mission records do not consistently store a source and review date for every field; a website link or photo credit is not necessarily a citation for every profile detail.",
      guide_metrics_title: "Statuses and interpreting counts",
      guide_metrics_body: "Active, Inactive, Dormant, and Under construction describe a site, not the outcome of a launch. In launch-site profiles, Go/TBC/TBD are scheduling labels from the source, while day/month/quarter/TBA indicates date precision; none guarantees a launch. A country-profile total counts currently assigned KEYBAN records across categories, not all operating facilities. Zero or blank indicates that no matching value is shown in current data, not proof of real-world absence.",
      guide_limits_title: "Location accuracy, boundaries and uncertainty",
      guide_limits_body: "Recovery coordinates are reference/representative points, not necessarily the exact touchdown or operation location. An intended landing target does not prove where a vehicle actually touched down. These dossiers do not provide live vessel positions or safety zones; check each record’s coordinate note and source. Country outlines use Terrae 2026.10 based on the 28 September 2026 OpenStreetMap snapshot. They are geographic reference data, not legally authoritative boundaries; disputed areas and map releases can differ.",
      guide_glossary_title: "Shared glossary for these areas",
      guide_glossary_body: "• Site status—such as Active, Inactive, Dormant, or Under construction—describes the recorded condition of the site.\n• Launch outcome—such as Success or Failed—is the result of a specific event; do not infer the site's present status from it.\n• Landing outcome and recovery outcome are separate results/stages. A missing recovery confirmation is not the same as a failed recovery.\n• Read a time as exact only when the panel identifies it as UTC and gives the relevant precision. An approximate date or countdown is not an exact launch moment.\n• Zero or blank refers to the current data; by itself it does not prove that an entity or event does not exist in reality.",
      guide_controls_title: "Header buttons and settings",
      guide_controls_body: "The language button cycles the interface through Persian, English, and Arabic. The map-style button changes the map appearance; it is not a switch between online and local maps. The guide icon opens this panel, and Report opens the feedback form. In the map view, Ctrl/⌘ + K quickly opens map search.",
      guide_report_title: "Report a bug or data issue",
      guide_report_body: "Use Report to submit a technical bug or a scientific/data issue through separate forms. For a data suggestion, include the record name, disputed field, current and proposed values, and a direct source link; contact email is optional. A person reviews every report before any correction, and submitting one never changes site data automatically. Do not include confidential information.",
      guide_search_label: "Search this guide",
      guide_search_placeholder: "For example: filters, counts, upcoming launches",
      guide_search_hint: "Searches titles, explanations, and related terms locally; no internet connection is needed.",
      guide_search_clear: "Clear guide search",
      guide_tasks_title: "Start with a task",
      guide_tasks_intro: "Choose a task to open the guide for that part of KEYBAN.",
      guide_task_find_title: "Find a company, site, or country",
      guide_task_find_body: "Map categories and the results list",
      guide_task_counts_title: "Understand counts and statuses",
      guide_task_counts_body: "Badges, statistics, and blank values",
      guide_results_heading: "Search results",
      guide_results_count: "{count} results found",
      guide_no_results_title: "No matching guide topic",
      guide_no_results_body: "Try a shorter phrase or open one of these suggestions.",
      guide_suggestions_label: "Guide suggestions",
      guide_suggest_map: "Map and categories",
      guide_suggest_metrics: "Counts and statuses",
      guide_topics_title: "Explore the parts of KEYBAN",
      guide_topics_intro: "Icons and previews help identify each area; the small illustrations are schematic, not live data.",
      guide_open_map: "Open map search",
      guide_open_report: "Open the report form",
      guide_site_tab_overview: "Overview & Stats",
      guide_site_tab_history: "Launch History",
      guide_site_tab_upcoming: "Upcoming",
      guide_site_tab_analysis: "Analysis & Infrastructure",
      guide_recovery_tab_overview: "Facility Overview",
      guide_recovery_tab_history: "Landing & Recovery History",
      guide_recovery_tab_upcoming: "Upcoming Landings",
      guide_note: "The guide follows the current site language. Search works locally; close with × or Escape.",
      report_button: "Report", report_title: "Report a problem or data issue", report_kicker: "Help improve the site",
      report_intro: "Technical bugs and scientific/data issues use separate forms. A person reviews every report before any correction; submitting a report never changes site data.",
      report_close: "Close report form", report_type_label: "Report type", report_type_bug: "Technical bug", report_type_data: "Scientific or data issue",
      report_summary: "Short summary", report_summary_ph: "For example, a map filter does not work", report_page: "Page path",
      report_page_hint: "Only the page path is included; map coordinates and anything after # are not sent.",
      report_bug_legend: "Technical bug details", report_expected: "Expected behavior", report_expected_ph: "What should have happened?",
      report_actual: "Observed behavior", report_actual_ph: "What happened instead?", report_steps: "Steps to reproduce",
      report_steps_ph: "List the steps in order.", report_data_legend: "Scientific or data issue details",
      report_record: "Record name or ID", report_record_ph: "Company, organization, launch site, or record ID",
      report_field: "Disputed field or claim", report_field_ph: "For example, orbit, date, or status",
      report_current: "Current site value", report_current_ph: "The value currently shown on the site",
      report_suggested: "Suggested value", report_suggested_ph: "The correct or proposed value",
      report_source: "Source link", report_source_ph: "https://…",
      report_source_hint: "A direct, credible source is required to review a scientific or data correction.",
      report_notes: "Additional notes (optional)", report_notes_ph: "Any context that may help the review",
      report_contact: "Contact email (optional)", report_contact_ph: "name@example.com",
      report_privacy: "When you submit, the report text, page path, and interface language are sent through Resend to the site maintainer’s inbox. Contact email is optional; location and screenshots are not collected automatically. Do not include passwords or confidential information. Reports never change site data on their own.",
      report_send: "Send report", report_cancel: "Cancel", report_sending: "Sending…",
      report_success: "Your report was sent for human review. Reference: {id}",
      report_unconfigured: "Report delivery is not configured yet; nothing was sent.",
      report_rate_limited: "Too many reports in a short time. Please try again later.",
      report_unavailable: "The email service is temporarily unavailable. Please try again later.",
      report_error: "The report could not be sent. Check your connection and try again.",
      report_invalid: "Please complete and check the highlighted fields.",
      orbit_hint: "Drag = rotate · Scroll = zoom · Click any dot = satellite info"
    },
    ar: {
      brand_name: "كيبان", tagline: "مرصد الكون", change_language: "تغيير اللغة", search: "بحث", refresh: "تحديث",
      tab_map: "الخريطة العالمية",
      cat_launch: "شركات الإطلاق", cat_propulsion: "شركات أنظمة الدفع", cat_agency: "الجهات الفضائية",
      cat_satmaker: "مصنّعو الأقمار الصناعية ومكوّناتها",
      cat_site: "مواقع الإطلاق", cat_recovery: "الهبوط والاستعادة", results: "النتائج",
      ph_search_map: "ابحث عن شركة أو موقع إطلاق أو دولة…",
      up_loading: "جارٍ جلب البيانات من خدمة The Space Devs المباشرة…",
      loading_map: "جارٍ تحميل الخريطة…", country: "الدولة", city: "المدينة", founded: "سنة التأسيس",
      website: "الموقع الإلكتروني", products: "المنتجات والبرامج", operator: "المشغّل", first_launch: "أول عملية إطلاق",
      pads: "منصات الإطلاق", rockets: "صواريخ الإطلاق", status: "الحالة", coords: "الإحداثيات", provider: "الجهة المنفذة",
      rocket: "مركبة الإطلاق", orbit: "المدار", mtype: "نوع المهمة", site: "موقع الإطلاق", pad: "منصة الإطلاق",
      location: "الموقع", date: "التاريخ", cost: "التكلفة التقديرية", en_desc: "الوصف الرسمي باللغة الإنجليزية", all: "الكل",
      no_res: "لا توجد نتائج",
      credit: "الصورة", show_map: "إظهار موقع الإطلاق على الخريطة", base_offline: "خريطة دون اتصال", base_online: "خريطة متصلة بالإنترنت",
      toggle_theme: "تغيير نمط الخريطة", style_dark: "النمط 1", style_sunny: "النمط 2",
      tab_orbit: "مدار الأرض", orbit_loading: "جارٍ تجهيز الكرة الأرضية وحساب المدارات…",
      ph_search_sat: "ابحث عن قمر صناعي أو رقم NORAD…", mega: "الكوكبات الضخمة للأقمار الصناعية",
      featured_only: "الأقمار الصناعية البارزة فقط", objects: "أجسام في المدار",
      dens_1: "بارزة", dens_2: "موسّعة", dens_3: "كاملة",
      dens_1_t: "أبرز الأقمار الصناعية في كل مدار مع تنوّع في المهام — عرض مبسّط",
      dens_2_t: "جميع الأجسام باستثناء كوكبتي Starlink وOneWeb الضخمتين",
      dens_3_t: "جميع الأجسام النشطة في مدار الأرض — عرض كثيف",
      pass_btn: "مرور الأقمار فوق موقعك", pass_title: "مرور الأقمار فوق موقعك",
      ph_city: "اكتب اسم المدينة…", use_gps: "استخدام موقع المتصفح",
      only_visible: "المرئية بالعين المجردة فقط", h24: "24 ساعة", h48: "48 ساعة", h72: "72 ساعة",
      pass_hint: "اختر مدينتك لحساب مرور الأقمار البارزة فوقها.",
      pass_calc: "جارٍ حساب مرات المرور…", pass_none: "لم يُعثر على مرور خلال هذه الفترة.",
      pass_none_vis: "لم يُعثر على مرور مرئي بالعين المجردة خلال هذه الفترة. ألغِ تحديد الخيار لعرض جميع مرات المرور.",
      pass_found: "مرور", pass_of: "من أصل", pass_sats: "قمرًا صناعيًا بارزًا",
      p_dur: "المدة", p_max: "أقصى ارتفاع", p_dir: "الاتجاه", p_rng: "المسافة",
      p_min: "د", p_sec: "ث", eye: "مرئي",
      next_launch: "الإطلاق القادم", watch_live: "مشاهدة البث المباشر", close: "إغلاق",
      mega_list: "الإطلاقات ضمن هذه الكوكبة",
      pass_note: "يُحسب ذلك محليًا دون الحاجة إلى الإنترنت. تكون الدقة أفضل خلال اليومين الأولين.",
      today: "اليوم", tomorrow: "غدًا", geo_err: "تعذّر تحديد الموقع؛ اختر مدينة يدويًا.",
      my_loc: "موقعك",
      n_n: "شمال", n_ne: "شمال شرقي", n_e: "شرق", n_se: "جنوب شرقي",
      n_s: "جنوب", n_sw: "جنوب غربي", n_w: "غرب", n_nw: "شمال غربي",
      guide_button: "الدليل", guide_title: "دليل استخدام KEYBAN", guide_kicker: "دليل سريع",
      guide_intro: "اعثر على القسم من أيقونته المألوفة، أو ابحث في العناوين والشروح والكلمات ذات الصلة.",
      guide_catalog_title: "دليل فئات الخريطة الخمس عشرة",
      guide_catalog_body: "تضم KEYBAN خمس عشرة فئة قابلة للاختيار؛ وهذا عدد أنواع المعلومات وليس عدد الشركات. افتح أي فئة لمعرفة ما تشمله وكيفية قراءة ملفاتها والتبويبات الخمسة لكل مجال من المجالات التخصصية الثمانية الجديدة. وقد تؤدي المؤسسة أكثر من دور دون أن تكون سجلاً مكرراً.",
      guide_catalog_look_for: "ما الذي أبحث عنه في الملف؟",
      guide_catalog_tabs: "التبويبات التخصصية الخمسة:",
      guide_catalog_shortcut: "تعرّف إلى الفئات الخمس عشرة",
      guide_catalog_shortcut_body: "وظيفة كل فئة وكيفية قراءة ملفاتها",

      guide_close: "إغلاق الدليل", guide_quick_title: "ابدأ في خطوات قليلة",
      guide_quick_body: "تعرض KEYBAN خمس عشرة فئة متخصصة على الخريطة. افتح إدارة الطبقات وحدّد الفئات المطلوبة، ثم ابحث عن شركة أو وكالة أو محطة أو منشأة وافتح ملفها. يوضح «دليل فئات الخريطة الخمس عشرة» وظيفة كل فئة وتبويبات المجالات الثمانية الجديدة. وقد تظهر عمليات الإطلاق المقبلة في ملفات مواقع الإطلاق وشريط الإطلاق القادم عند توافر البيانات.",
      guide_map_title: "الخريطة والفئات والعلامات",
      guide_map_body: "تعرض الخريطة المواقع التقريبية للسجلات ضمن الفئات المفعّلة. يتضمن هذا الإصدار 15 فئة قابلة للاختيار: الفئات الست الأصلية وثمانية مجالات جديدة للصناعة والجامعات والبنية التحتية الفضائية. تحتوي الفئات الجديدة حالياً على ملفات تجريبية موثقة، وليست حصراً عالمياً شاملاً. يؤدي إيقاف فئة إلى إخفاء سجلاتها عن الخريطة وقائمة النتائج؛ ولا يحذفها.\n\nالعدد بجوار كل فئة هو عدد السجلات في قائمتها، وليس عدد العناصر الظاهرة حالياً أو المطابقة للبحث، ولا إحصاءً عالمياً. تظهر علامة الحذف أثناء تحميل البيانات؛ وتعني علامة التعجب أن بيانات تلك الفئة لم تُحمّل.\n\nتفتح العلامة المنفردة سجلاً واحداً؛ وتجمع المجموعة سجلات متقاربة لتسهيل قراءة الخريطة. افتح المجموعة لعرض محتوياتها. يؤدي اختيار دولة إلى فتح ملفها؛ والنقر على مساحة فارغة من الخريطة يلغي اختيار الدولة.\n\nيغيّر زر نمط الخريطة مظهرها. لا تعرض الواجهة الحالية مفتاحاً منفصلاً للتبديل اليدوي بين الخريطة المتصلة وغير المتصلة. وإذا تعذّر تحميل خريطة الإنترنت، فقد يعود التطبيق إلى الخريطة المحلية.",
      guide_search_title: "بحث الخريطة وقائمة النتائج",
      guide_search_body: "يبحث بحث الخريطة عن شركة أو موقع إطلاق أو دولة، ويتبع الفئات المفعّلة. اضغط Ctrl/⌘ + K لفتح بحث الخريطة. إذا غاب عنصر، فتحقق من الفئات النشطة وعبارة البحث. عدم ظهور نتيجة لا يثبت وحده أن العنصر غير موجود في الواقع؛ فقد لا يكون مسجلاً في البيانات الحالية أو قد تخفيه المرشحات.\n\nيؤدي اختيار عنصر على الخريطة أو في القائمة إلى فتح ملفه. يغيّر التكبير والتحريك نطاق العرض فقط؛ والعدد بجوار الفئة ليس عدد النتائج الظاهرة.",
      guide_country_title: "ملف الدولة",
      guide_country_body: "يغطي ملف الدولة الآن فئات الخريطة الخمس عشرة كلها: 13 مجالاً للشركات والجهات، إضافة إلى مواقع الإطلاق ومواقع الهبوط والاستعادة. لكل فئة تبويب مستقل وعدد السجلات المنسوبة إلى الدولة. ويحسب الإجمالي الكيانات الفريدة؛ لذلك قد تظهر الشركة متعددة الأدوار في عدة تبويبات، لكنها تُحسب مرة واحدة في الإجمالي.\n\nتلخص هذه الأرقام سجلات KEYBAN الحالية، ولا تمثل تعداداً كاملاً لقطاع الفضاء في الدولة ولا حصراً نهائياً للمنشآت العاملة. وقد تشمل سجلات قيد الإنشاء أو غير نشطة أو خاملة. ويعني الصفر أو الحقل الفارغ عدم وجود سجل منسوب حالياً إلى الدولة في مجموعة البيانات، ولا يثبت غيابه في الواقع.",
      guide_companies_title: "ملفات الشركات والمؤسسات",
      guide_companies_body: "تختلف الملفات بحسب الدور: تعرض شركات الإطلاق الأسطول والسجل، وشركات الدفع المحركات والاختبارات، والوكالات البرامج والتاريخ، ومصنّعو الأقمار المنتجات والعملاء.\n\nتضم الفئات الثماني الجديدة المكوّنات والحمولات والخدمات الأرضية والخدمات المدارية والجامعات ومنشآت الاختبار والمحطات الأرضية ومراكز التحكم؛ ولكل مجال خمسة تبويبات متخصصة. راجع «دليل فئات الخريطة الخمس عشرة» لمعرفة وظيفة كل فئة وعناوين تبويباتها.\n\nتعدّد الأدوار لا يعني بالضرورة تكرار السجلات. والحقل الفارغ لا يعني عدم وجود المعلومة في الواقع؛ كما أن رابط الموقع أو مصدر الصورة لا يوثق كل ادعاء.",
      guide_site_title: "ملف موقع الإطلاق",
      guide_site_body: "يعرض تبويب نظرة عامة وإحصاءات الدولة والمشغّل وحالة الموقع وأول إطلاق ومنصات الإطلاق والصواريخ والإحداثيات والمؤشرات الجغرافية. يصف الارتفاع والمسافة عن خط الاستواء وسمت الإطلاق الموقع أو اتجاه الإطلاق. ويشير المدار المستهدف إلى مدار مدرج أو مقصود للموقع؛ ولا يضمن وصول كل مهمة إليه.\n\nيلخص إجمالي الإطلاقات وأعداد النجاح والإخفاق والرسم السنوي البيانات المسجلة. وقد يختلف الإجمالي المجمّع عن عدد الصفوف الظاهرة في سجل التاريخ في الصفحة نفسها. في تبويب سجل الإطلاقات يمثل كل صف إطلاقاً مسجلاً؛ ويعرض فتحه التفاصيل الفنية وتحليل ذلك الحدث. وتشير Success/Failed إلى نتيجة الإطلاق، لا إلى الحالة الحالية للموقع.\n\nيستخدم تبويب الإطلاقات القادمة قائمة محلية من The Space Devs، وتتم مزامنة بعض التواريخ والحالات مع Launch Library 2. وقد تتغير المواعيد؛ راجع تاريخ تحديث البيانات المحلية وحالة المزامنة في اللوحة نفسها. وإذا أفادت اللوحة بأن الموقع غير مشمول بالبيانات، فلا تفسر ذلك على أنه «لم يُعلن عن أي إطلاق».\n\nيعرض تبويب التحليل والبنية التحتية سياقاً جغرافياً وقائمة تحقق مسجلة للبنية التحتية. وهذه القائمة ليست رصداً مباشراً ولا تضمن الجاهزية التشغيلية للموقع اليوم.",
      guide_recovery_title: "ملف الهبوط والاستعادة",
      guide_recovery_body: "يعرض تبويب نظرة عامة الدولة ونوع الموقع والمشغّل وطريقة الهبوط والاستعادة ونطاق المعلومات وملاحظة الإحداثيات. وقد تكون الإحداثيات نقاطاً مرجعية أو تمثيلية؛ فلا تعتبرها موضع تماس دقيقاً أو حدوداً للسلامة أو إذناً بالدخول. والمنصة البحرية المتحركة ليست منشأة ثابتة.\n\nفي سجل الهبوط والاستعادة تكون نتيجة الهبوط ونتيجة الاستعادة منفصلتين. وتوضح شارة التغطية ما إذا كانت القائمة تدّعي اكتمال السجل الموثق أو أنها قائمة مختارة/قيد الاستكمال. وقد يعرض الحدث رابط مصدره وتاريخ مراجعته. وعبارة الاستعادة غير المتحقق منها لا تعني وحدها فشل الاستعادة. وإذا كان الموقع هدفاً مخططاً فقط وحدث التماس في مكان آخر، فاعتمد ملاحظة ذلك الحدث.\n\nإن حالات الهبوط القادمة لقطة يدوية من Launch Library 2، وليست مواقع مباشرة للسفن ولا تدفقاً حياً. وتظهر ملاحظة اللقطة/تاريخها وتاريخ التحديث المحلي في التبويب نفسه. والصف الخالي من التاريخ يعني أن المهمة مدرجة في قائمة الانتظار من دون جدول زمني موثوق.",
      guide_next_title: "مركز الأحداث: الإطلاق والهبوط القادمان",
      guide_next_body: "تعرض بطاقة عائمة على الخريطة الإطلاق والهبوط القادمين بالتناوب مع عدّ تنازلي. ويفتح اختيارها مركز الأحداث: تقويم مدمج للإطلاق والهبوط مع مرشحات الدولة والمزود والبحث، وقائمة متابعة، وتصدير إلى التقويم، وطقس الموقع، وملخص اليوم، والإحصاءات. لا يظهر العد بالثواني إلا إذا كان وقت المصدر دقيقًا حتى الدقيقة؛ وأوقات هبوط المعززات تقديرية. وتحصل المواقع التي لديها إطلاق خلال 72 ساعة على حلقة متحركة، ويُرسم مسار رمزي من الإطلاق إلى الهبوط. البيانات من Launch Library 2 وكيبان، والجدول ليس ضمانًا.",
      guide_data_title: "الاتصال والبيانات",
      guide_data_body: "إذا تعذّر تحميل الخريطة المتصلة، يستخدم الموقع الخريطة المحلية. تتطلب معلومات الإطلاقات القادمة المباشرة اتصالاً بالإنترنت؛ وقد يختلف نطاق البيانات وموعد تحديثها بين السجلات.",
      guide_scope_title: "نطاق التغطية",
      guide_scope_body: "تعرض الخريطة سجلات الشركات والمؤسسات والبنية التحتية الموجودة حالياً في KEYBAN، ولا تمثل إحصاءً عالمياً كاملاً. تغطي بيانات الهبوط والاستعادة 20 موقعاً ممثلاً في أربع دول والمياه الدولية، مع سجل تاريخي مختار، وليس جميع المواقع أو عمليات الهبوط. وغياب سجل لا يثبت عدم وجود الجهة أو الحدث في الواقع.",
      guide_sources_title: "المصادر وحداثة البيانات",
      guide_sources_body: "تعتمد سجلات الإطلاقات القادمة على بيانات The Space Devs؛ ويزامن التطبيق بعض التواريخ والحالات مع Launch Library 2. تعرض لوحة الإطلاقات تاريخ تحديث البيانات المحلية وحالة المزامنة المباشرة. قائمة حالات الهبوط القادمة لقطة يدوية من Launch Library 2 وليست تدفقاً مباشراً؛ ويظهر في علامة التبويب مصدر اللقطة وتاريخها وتاريخ التحديث المحلي. الصف بلا تاريخ يعني أن المهمة في قائمة الانتظار دون جدول زمني موثوق. تعرض ملفات الاستعادة روابط مصادر الأحداث وتواريخ المراجعة. أما سجلات الشركات والمواقع والمهمات التاريخية فلا تحفظ مصدراً وتاريخ مراجعة لكل حقل بصورة متسقة؛ ورابط الموقع الإلكتروني أو اعتماد الصورة ليس بالضرورة مصدراً لكل تفاصيل الملف.",
      guide_metrics_title: "الحالات وتفسير الأعداد",
      guide_metrics_body: "تصف حالات نشط/غير نشط/خامل/قيد الإنشاء حالة موقع الإطلاق وليس نتيجة إطلاق محدد. في ملفات مواقع الإطلاق، تشير Go/TBC/TBD إلى حالة الجدول من المصدر، وتوضح علامة اليوم/الشهر/الربع/TBA دقة الموعد؛ ولا يضمن أي منها حدوث الإطلاق. ويجمع ملف الدولة السجلات المسندة إليها في KEYBAN، لا جميع المنشآت التشغيلية. أما الصفر أو الحقل الفارغ فيشير إلى البيانات الحالية، ولا يثبت عدم وجود الجهة في الواقع.",
      guide_limits_title: "دقة المواقع والحدود وعدم اليقين",
      guide_limits_body: "إحداثيات ملفات الهبوط والاستعادة نقاط مرجعية/تمثيلية، وليست بالضرورة موضع التماس أو التشغيل الدقيق. والهدف المعلن للهبوط لا يثبت أين هبطت المركبة فعلياً. لا تعرض هذه الملفات مواقع السفن مباشرة ولا مناطق السلامة؛ راجع ملاحظة الإحداثيات ومصدرها في كل سجل. تستخدم حدود الدول Terrae 2026.10 المبنية على لقطة OpenStreetMap بتاريخ 28 سبتمبر 2026. وهي بيانات مرجعية جغرافية وليست حدوداً قانونية معتمدة؛ وقد تختلف المناطق المتنازع عليها أو إصدارات الخرائط.",
      guide_glossary_title: "مصطلحات مشتركة لهذه الأقسام",
      guide_glossary_body: "• حالة الموقع—مثل نشط أو غير نشط أو خامل أو قيد الإنشاء—تصف الحالة المسجلة للموقع.\n• نتيجة الإطلاق—مثل النجاح أو الإخفاق—هي نتيجة حدث محدد؛ فلا تستنتج منها الحالة الحالية للموقع.\n• نتيجة الهبوط ونتيجة الاستعادة نتيجتان/مرحلتان منفصلتان. وغياب تأكيد الاستعادة لا يعني فشلها.\n• لا تقرأ الوقت على أنه دقيق إلا إذا حددت اللوحة أنه بتوقيت UTC وبيّنت درجة دقته. فالتاريخ أو العدّ التنازلي التقريبي ليس لحظة إطلاق مؤكدة.\n• يشير الصفر أو الحقل الفارغ إلى البيانات الحالية؛ ولا يثبت وحده أن الجهة أو الحدث غير موجود في الواقع.",
      guide_controls_title: "أزرار وإعدادات أعلى الصفحة",
      guide_controls_body: "يبدّل زر اللغة الواجهة بين الفارسية والإنجليزية والعربية. يغيّر زر نمط الخريطة مظهرها؛ وليس مفتاحاً للتبديل بين الخرائط المتصلة والمحلية. تفتح أيقونة الدليل هذه اللوحة، ويفتح زر الإبلاغ نموذج الملاحظات. في عرض الخريطة، اضغط Ctrl/⌘ + K لفتح البحث سريعاً.",
      guide_report_title: "الإبلاغ عن خلل أو مشكلة في البيانات",
      guide_report_body: "استخدم زر الإبلاغ لإرسال خلل تقني أو مشكلة علمية/بيانية عبر نموذج منفصل لكل نوع. لاقتراح تصحيح بيانات، اذكر اسم السجل والحقل المختلف والقيمة الحالية والمقترحة ورابطاً مباشراً للمصدر؛ وبريد التواصل اختياري. يراجع شخص كل بلاغ قبل التصحيح، ولا يغيّر الإرسال بيانات الموقع تلقائياً. لا تكتب معلومات سرية.",
      guide_search_label: "ابحث في الدليل",
      guide_search_placeholder: "مثال: المرشحات، الأعداد، الإطلاقات القادمة",
      guide_search_hint: "يبحث محلياً في العناوين والشروح والكلمات المرتبطة؛ لا حاجة إلى الإنترنت.",
      guide_search_clear: "مسح بحث الدليل",
      guide_tasks_title: "ابدأ من هنا",
      guide_tasks_intro: "اختر مهمة لفتح شرح القسم المناسب في KEYBAN.",
      guide_task_find_title: "العثور على شركة أو موقع أو دولة",
      guide_task_find_body: "شرح الخريطة والفئات وقائمة النتائج",
      guide_task_counts_title: "فهم الأعداد والحالات",
      guide_task_counts_body: "الشارات والإحصاءات والقيم الفارغة",
      guide_results_heading: "نتائج البحث",
      guide_results_count: "عُثر على {count} نتيجة",
      guide_no_results_title: "لا توجد نتيجة مطابقة",
      guide_no_results_body: "جرّب عبارة أقصر أو افتح أحد الاقتراحات التالية.",
      guide_suggestions_label: "اقتراحات الدليل",
      guide_suggest_map: "الخريطة والفئات",
      guide_suggest_metrics: "الأعداد والحالات",
      guide_topics_title: "استكشف أقسام KEYBAN",
      guide_topics_intro: "تساعد الأيقونات والمعاينات على تمييز القسم؛ والرسوم التوضيحية تخطيطية ولا تعرض بيانات حية.",
      guide_open_map: "فتح بحث الخريطة",
      guide_open_report: "فتح نموذج الإبلاغ",
      guide_site_tab_overview: "نظرة عامة وإحصاءات",
      guide_site_tab_history: "سجل الإطلاقات",
      guide_site_tab_upcoming: "الإطلاقات القادمة",
      guide_site_tab_analysis: "التحليل والبنية التحتية",
      guide_recovery_tab_overview: "ملف الموقع",
      guide_recovery_tab_history: "سجل الهبوط والاستعادة",
      guide_recovery_tab_upcoming: "حالات الهبوط القادمة",
      guide_note: "يُعرض الدليل بلغة الموقع الحالية. يعمل البحث محلياً؛ أغلقه بزر × أو بمفتاح Escape.",
      report_button: "إبلاغ", report_title: "الإبلاغ عن خلل أو مشكلة في البيانات", report_kicker: "ساعد في تحسين الموقع",
      report_intro: "للأعطال التقنية والمشكلات العلمية/البيانات نماذج منفصلة. يراجع شخص كل بلاغ قبل إجراء أي تصحيح؛ ولا يغيّر إرسال البلاغ بيانات الموقع.",
      report_close: "إغلاق نموذج البلاغ", report_type_label: "نوع البلاغ", report_type_bug: "خلل تقني", report_type_data: "مشكلة علمية أو في البيانات",
      report_summary: "ملخص قصير", report_summary_ph: "مثال: مرشح الخريطة لا يعمل", report_page: "مسار الصفحة",
      report_page_hint: "يُرسل مسار الصفحة فقط؛ ولا تُرسل إحداثيات الخريطة أو أي بيانات بعد #.",
      report_bug_legend: "تفاصيل الخلل التقني", report_expected: "السلوك المتوقع", report_expected_ph: "ما الذي كان ينبغي أن يحدث؟",
      report_actual: "السلوك الملحوظ", report_actual_ph: "ما الذي حدث فعلياً؟", report_steps: "خطوات إعادة المشكلة",
      report_steps_ph: "اكتب الخطوات بالترتيب.", report_data_legend: "تفاصيل المشكلة العلمية أو مشكلة البيانات",
      report_record: "اسم السجل أو معرّفه", report_record_ph: "اسم شركة أو مؤسسة أو موقع إطلاق أو معرّف سجل",
      report_field: "الحقل أو الادعاء محل الاختلاف", report_field_ph: "مثال: المدار أو التاريخ أو الحالة",
      report_current: "القيمة الحالية في الموقع", report_current_ph: "القيمة المعروضة حالياً في الموقع",
      report_suggested: "القيمة المقترحة", report_suggested_ph: "القيمة الصحيحة أو المقترحة",
      report_source: "رابط المصدر", report_source_ph: "https://…",
      report_source_hint: "يلزم مصدر مباشر وموثوق لمراجعة التصحيح العلمي أو تصحيح البيانات.",
      report_notes: "ملاحظات إضافية (اختياري)", report_notes_ph: "أي سياق قد يساعد في المراجعة",
      report_contact: "بريد للتواصل (اختياري)", report_contact_ph: "name@example.com",
      report_privacy: "عند الإرسال، يُرسل نص البلاغ ومسار الصفحة ولغة الواجهة عبر Resend إلى صندوق مدير الموقع. بريد التواصل اختياري؛ ولا تُجمع بيانات الموقع الجغرافي أو لقطات الشاشة تلقائياً. لا تكتب كلمات المرور أو المعلومات السرية؛ ولا تغيّر البلاغات بيانات الموقع تلقائياً.",
      report_send: "إرسال البلاغ", report_cancel: "إلغاء", report_sending: "جارٍ الإرسال…",
      report_success: "أُرسل البلاغ للمراجعة البشرية. رقم المتابعة: {id}",
      report_unconfigured: "لم يُجهّز إرسال البلاغات بعد؛ لم يُرسل شيء.",
      report_rate_limited: "أُرسلت بلاغات كثيرة خلال وقت قصير. حاول لاحقاً.",
      report_unavailable: "خدمة البريد غير متاحة مؤقتاً. حاول لاحقاً.",
      report_error: "تعذّر إرسال البلاغ. تحقق من الاتصال ثم حاول مرة أخرى.",
      report_invalid: "أكمل الحقول المحددة وتحقق منها من فضلك.",
      orbit_hint: "اسحب لتدوير الكرة · مرّر للتكبير · انقر على أي نقطة لعرض معلومات القمر الصناعي"
    }
  };
  function t(k) { return (I18N[LANG] && I18N[LANG][k]) || (I18N.en && I18N.en[k]) || k; }

  var STATUS_FA = { success: "موفق", operational: "فعال / در بهره‌برداری", development: "در دست توسعه",
    cruise: "در مسیر", partial: "موفقیت نسبی", failure: "ناموفق", deployment: "در حال استقرار",
    active: "فعال", inactive: "غیرفعال", dormant: "راکد", planned: "برنامه‌ریزی‌شده", unknown: "نامشخص", under_construction: "در دست ساخت" };
  var STATUS_EN = { success: "Success", operational: "Operational", development: "In development",
    cruise: "In cruise", partial: "Partial", failure: "Failure", deployment: "Deploying",
    active: "Active", inactive: "Inactive", dormant: "Dormant", planned: "Planned", unknown: "Unknown", under_construction: "Under construction" };
  var STATUS_AR = { success: "نجاح", operational: "قيد التشغيل", development: "قيد التطوير",
    cruise: "في طريقه", partial: "نجاح جزئي", failure: "فشل", deployment: "قيد النشر",
    active: "نشط", inactive: "غير نشط", dormant: "خامل", planned: "مخطط له", unknown: "غير محدد", under_construction: "قيد الإنشاء" };
  function statusLabel(s) {
    return LANG === "fa" ? (STATUS_FA[s] || s) : LANG === "ar" ? (STATUS_AR[s] || STATUS_EN[s] || s) : (STATUS_EN[s] || s);
  }

  /* ================= professional SVG markers ================= */
  /* ================= map marker badges =================
     One family for all 14 layers: a small round badge (deep category colour, gold ring), a solid white
     pictogram and a gold detail. Artwork is a 32x40 teardrop anchored at its point. */
  var C = { launch: "#007d91", propulsion: "#b4461b", satmaker: "#1556b0", components: "#34495f", payloads: "#6a2fa0", ground_services: "#006e5a", inspace_services: "#0b6c94", agency: "#8a5a00", university_space: "#2b3688", site: "#b3243b", recovery: "#2e6b2a", test_facility: "#8a3a1c", ground_station: "#9c2560", mission_control: "#12633f", military: "#4a5a2a", siteOff: "#566173", siteWip: "#0b6c94", sitePlanned: "#8a5a00" };
  var BADGE_GOLD = "#ffc93c";
  // Teardrop: round head (glyph area) with a short point that sits exactly on the coordinates.
  var BADGE_DROP = "M16 39C13.6 35.6 1.6 26.4 1.6 15.5A14.4 14.4 0 1 1 30.4 15.5C30.4 26.4 18.4 35.6 16 39Z";
  // [pictogram, gold detail]; class "k" = cut-out in the badge colour, "s"/"sw"/"kw" = stroked parts
  var BADGE_ART = {
    launch: ['<g transform="scale(1.32 1)"><path d="M-3.400-5C-3.400-10.500-1.800-13.500 0-15.500C1.800-13.500 3.400-10.500 3.400-5V-3.500L2.700-2.500V8H-2.700V-2.500L-3.400-3.500Z"/><path class="k" d="M-2.700 0H2.700V1.400H-2.700Z"/><path d="M-2.700-1H-5.400V1H-2.700ZM2.700-1H5.400V1H2.700ZM-2.700 4L-5.400 9H-2.700ZM2.700 4L5.400 9H2.700ZM-2 8.500H2L2.500 10.500H-2.500Z"/><path d="M-1.600 11.500H1.600L0 16Z"/></g>',
      '<path d="M-2.200 11.500H2.200L0 16.500Z"/>'],
    propulsion: ['<path d="M-2.200-14.500H2.200V-11.500H-2.200ZM-5-11H5V-7L2.600-4.800H-2.600L-5-7ZM-2.600-4H2.600C3.400 1.500 6.500 7 10.500 13.500H-10.500C-6.500 7-3.400 1.500-2.600-4Z"/><path class="k" d="M-4.300 2H4.300V3.200H-4.300ZM-6.500 7H6.500V8.200H-6.500Z"/><path d="M-5-10C-10.500-10-10.500-.500-3.800-.500V-2.500C-8-2.500-8-8-5-8ZM5-10H9V-5H7V-8H5Z"/><circle cx="8" cy="-3" r="2.500"/>',
      '<path d="M-6 13.500C-4 15 -2 14 0 17C2 14 4 15 6 13.500Z"/>'],
    satmaker: ['<path d="M-4.500-5H4.500V7H-4.500ZM-15.500-4H-7V6H-15.500ZM7-4H15.500V6H7ZM-7 0H-4.500V2H-7ZM4.500 0H7V2H4.500Z"/><path class="k" d="M-13-4H-12.100V6H-13ZM-10.200-4H-9.300V6H-10.200ZM9.300-4H10.200V6H9.300ZM12.100-4H13V6H12.100ZM-15.500 .600H-7V1.500H-15.500ZM7 .600H15.500V1.500H7Z"/><circle class="k" cx="0" cy="1" r="2.200"/><path d="M-6-13C-4.500-5.500 4.500-5.500 6-13ZM-.700-15H.700V-11H-.700ZM-3.500 7H-2L-3 11H-4.500ZM2 7H3.500L4.500 11H3Z"/>',
      '<path d="M-15.500-4H-7V6H-15.500ZM7-4H15.500V6H7Z" fill-opacity=".92"/>'],
    components: ['<path d="M-8-8H8V8H-8Z"/><path class="k" d="M-4.500-4.500H4.500V4.500H-4.500Z"/><path d="M-2.200-2.200H2.200V2.200H-2.200ZM-5.800-13.500H-3.800V-8H-5.800ZM-1-13.500H1V-8H-1ZM3.800-13.500H5.800V-8H3.800ZM-5.800 8H-3.800V13.500H-5.800ZM-1 8H1V13.500H-1ZM3.800 8H5.800V13.500H3.800ZM-13.500-5.800H-8V-3.800H-13.500ZM-13.500-1H-8V1H-13.500ZM-13.500 3.800H-8V5.800H-13.500ZM8-5.800H13.500V-3.800H8ZM8-1H13.500V1H8ZM8 3.800H13.500V5.800H8Z"/>',
      '<path d="M-2.400-2.400H2.400V2.400H-2.400Z"/>'],
    payloads: ['<circle r="12.500"/><circle class="k" r="9.500"/><circle r="7.500"/><circle class="k" r="4"/><circle cx="1.500" cy="-1.500" r="1.600"/><path d="M-3-15.500H3V-12H-3ZM-3 12H3V15.500H-3ZM-15.500-3H-12V3H-15.500ZM12-3H15.500V3H12Z"/>',
      '<circle r="4"/>'],
    ground_services: ['<rect x="-11" y="-3.500" width="22" height="7" rx="1.500"/><rect x="-11" y="5" width="22" height="7" rx="1.500"/><path d="M-9 12H-6V14H-9ZM6 12H9V14H6Z"/><path class="k" d="M-8-1H-1V1H-8ZM-8 7.500H-1V9.500H-8Z"/><circle class="k" cx="6.500" cy="0" r="1.500"/><circle class="k" cx="6.500" cy="8.500" r="1.500"/><path class="s" d="M-3.500-7.500A5 5 0 0 1 3.500-7.500M-7-10.500A9.500 9.500 0 0 1 7-10.500"/><circle cx="0" cy="-6" r="1.600"/>',
      '<circle cx="6.500" cy="0" r="1.700"/><circle cx="6.500" cy="8.500" r="1.700"/><circle cx="0" cy="-6" r="2"/>'],
    inspace_services: ['<path d="M-15 12H-4V15H-15ZM-11.500 8H-7.500V12H-11.500Z"/><path class="sw" d="M-9.500 7L-4.500-5L7-9"/><circle cx="-9.500" cy="7" r="2.800"/><circle cx="-4.500" cy="-5.500" r="3"/><circle cx="7" cy="-9" r="2.400"/><path class="s" d="M8-7.500L10.500-3.500M9-10.500L13.500-11.500"/><path d="M5 1H13V10H5ZM1 3.500H5V7.500H1ZM13 3.500H16.500V7.500H13ZM8.200-1.500H9.800V1H8.200Z"/><circle class="k" cx="9" cy="5.500" r="2"/>',
      '<path d="M5 1H13V10H5Z"/>'],
    agency: ['<circle cx="0" cy="0" r="9.500"/><path class="kw" d="M-9.500 0H9.500M0-9.500C-5.500-5-5.500 5 0 9.500C5.500 5 5.500-5 0-9.500"/><path class="s" d="M-8.500-4.500C-14-3-16.500-.500-15 2C-12.500 6.500 1 5.500 9 1C14-2 15.500-5 13-6.500"/><circle cx="11.500" cy="-9" r="2.800"/>',
      '<circle cx="11.500" cy="-9" r="3.200"/>'],
    university_space: ['<path d="M-12 13V1C-12-6-7-11 0-11C7-11 12-6 12 1V13Z"/><path d="M-14.500 12H14.500V14.500H-14.500Z"/><path class="k" d="M-1-11H4V2H-1ZM-3 13V7H3V13ZM-12 2H12V3.500H-12Z"/><path d="M0-3.500L9.500-14.500L14-10.500L4 0Z"/>',
      '<path d="M0-3.500L9.500-14.500L14-10.500L4 0Z"/>'],
    site: ['<path d="M-13 13V-12H-11.500V-15.500H-10V-12H-7.500V-8H-2V-6H-7.500V13Z"/><path class="k" d="M-11.500-9L-9-6.500L-11.500-4ZM-11.500-1L-9 1.500L-11.500 4ZM-11.500 7L-9 9.500L-11.500 12Z"/><path d="M1.500-7C1.500-11.500 3-14 4.500-15.500C6-14 7.500-11.500 7.500-7V9H1.500ZM1.500 4L-1.500 9H1.500ZM7.500 4L10.500 9H7.500ZM-15 12H15V15H-15ZM-1 9.500H10L12 12H-3Z"/><path class="k" d="M1.500-3H7.500V-1.800H1.500Z"/>',
      '<path d="M1.500-7C1.500-11.500 3-14 4.500-15.500C6-14 7.500-11.500 7.500-7Z"/>'],
    recovery: ['<path d="M-3.200-15H3.200V5H-3.200ZM-7-12H-3.200V-8.500H-7ZM3.200-12H7V-8.500H3.200ZM-3.200-1L-11.500 9.500H-8.500L-3.200 4.500ZM3.200-1L11.500 9.500H8.500L3.200 4.500ZM-2 5.500H2L2.500 7.500H-2.500Z"/><path class="k" d="M-3.200-6H3.200V-4.500H-3.200Z"/><path d="M-1.300 8.500H1.300L0 11.500Z"/><ellipse class="s" cx="0" cy="12" rx="13.500" ry="3.200"/>',
      '<path d="M-2 8H2L0 12.500Z"/>'],
    military: ['<path d="M0-14.500L11.500-10V-.500C11.500 7.500 6.500 12 0 15C-6.500 12-11.500 7.500-11.500-.500V-10Z"/><path class="k" d="M0-9L1.800-2.500L8.500 0L1.800 2.500L0 9L-1.800 2.500L-8.500 0L-1.800-2.500Z"/>',
      '<circle cx="0" cy="0" r="2.300"/>'],
    test_facility: ['<path d="M-15 12H16V14.500H-15ZM-14-10H-6V12H-14ZM-6-5H-2V4H-6ZM-2-3H0V2H-2ZM0-3C2-3.500 4.500-5.500 6.500-6.500V5.500C4.500 4.500 2 2.500 0 2Z"/><path class="k" d="M-12-8L-8-4V-8ZM-12 1L-8-3V5ZM-12 10L-8 6V10Z"/><path d="M8-4.500C11-6 12.500-1.500 16.500-.500C12.500 .500 11 5 8 3.500L10-.500Z"/>',
      '<path d="M8-4.500C11-6 12.500-1.500 16.500-.500C12.500 .500 11 5 8 3.500L10-.500Z"/>'],
    ground_station: ['<path d="M-13.500-9C-14 5-3 14 10 8.500Z"/><path class="s" d="M-2.500 0L5-7.500M-12-7L5-7.500L8 8"/><circle cx="5.500" cy="-8" r="2.200"/><path d="M-5 8L1 10L4 14.500H-11L-8.500 12.500H-7Z"/><path class="s" d="M9.500-8A4.500 4.500 0 0 0 5.500-12.500M13.500-8A8.500 8.500 0 0 0 5.500-16"/>',
      '<circle cx="5.500" cy="-8" r="2.700"/>'],
    mission_control: ['<rect x="-14.500" y="-13" width="29" height="16.500" rx="1.500"/><path class="kw" d="M-11-3C-8-12-4-11-1-5S6 2 11-8"/><circle class="k" cx="4" cy="-3.200" r="1.800"/><path d="M-13 6H-4V11.500H-13ZM4 6H13V11.500H4ZM-15.500 12.500H15.500V15H-15.500Z"/><circle cx="0" cy="7.500" r="2.400"/><path d="M-3.500 12.500C-3.500 9.500 3.500 9.500 3.500 12.500Z"/>',
      '<circle cx="4" cy="-3.200" r="2.300"/>']
  };
  function svgBadge(key, color, dashed) {
    var art = BADGE_ART[key];
    if (!art || !color) return "";
    var glyph = art[0]
      .replace(/class="kw"/g, 'style="fill:none;stroke:' + color + ';stroke-width:1.6;stroke-linecap:round"')
      .replace(/class="sw"/g, 'style="fill:none;stroke:#fff;stroke-width:3;stroke-linejoin:round"')
      .replace(/class="s"/g, 'style="fill:none;stroke:#fff;stroke-width:1.9;stroke-linecap:round"')
      .replace(/class="k"/g, 'style="fill:' + color + '"');
    return '<svg width="32" height="40" viewBox="0 0 32 40" aria-hidden="true">' +
      '<path d="' + BADGE_DROP + '" fill="' + color + '" stroke="' + BADGE_GOLD + '" stroke-width="1.9" stroke-linejoin="round"' + (dashed ? ' stroke-dasharray="4.2 2.8"' : '') + '/>' +
      '<path d="M16 3.6A11.9 11.9 0 0 1 27.4 12" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.3" stroke-linecap="round"/>' +
      '<g transform="translate(16 15.4) scale(.66)"><g fill="#fff">' + glyph + '</g><g fill="' + BADGE_GOLD + '">' + art[1] + '</g></g></svg>';
  }
  function siteBadge(status) {
    var off = status === "inactive" || status === "dormant" || status === "unknown";
    return svgBadge("site", off ? C.siteOff : status === "planned" ? C.sitePlanned : status === "under_construction" ? C.siteWip : C.site, status === "planned");
  }
  function svgRecovery() { return svgBadge("recovery", C.recovery); }
  function iconFor(cat, status) {
    return cat !== "site" && BADGE_ART[cat] ? svgBadge(cat, C[cat]) : siteBadge(status);
  }

  /* ================= state ================= */
  var DATA = { companies: [], sites: [], recoveries: [] };
  window.DATA = DATA;

  var lastMarkerSig = "", map = null, mapResizeObserver = null;
  var markerFeatureCollection = { type: "FeatureCollection", features: [] };
  var publishedMarkerSnapshots = new WeakMap();
  function publishMarkerSnapshot(source) {
    if (!source || typeof source.setData !== "function" || publishedMarkerSnapshots.get(source) === markerFeatureCollection) return;
    source.setData(markerFeatureCollection);
    publishedMarkerSnapshots.set(source, markerFeatureCollection);
  }
  var markerPointsByKey = Object.create(null), markerClustersByKey = Object.create(null);
  var recoveryMarkersByKey = Object.create(null), markerImagePromises = Object.create(null), markerLayerEnsurePromise = null;
  // Keep the most recent complete snapshot during camera motion.
  var markerZoomRefreshTimer = 0, lastMarkerZoom = -1;
  var markerHoverKey = "", markerHoverKind = "", pendingMarkerHoverKey = "", pendingMarkerHoverKind = "", markerHoverFrame = 0;
  var markerHoverEventsBound = false;
  var mapHoverTooltip = null;
  // Retain the v1 legacy key so existing users and the rollback package retain their six filters.
  var MAP_FILTERS_STORAGE_KEY = "orbita_map_filters_v1";
  var MAP_FILTERS_V2_STORAGE_KEY = "orbita_map_filters_v2";
  // Exactly three layers ship enabled for a first-time visitor: launch companies, space
  // agencies and satellite/component makers. Every other layer starts off and is the
  // visitor's own choice to turn on.
  var DEFAULT_MAP_FILTERS = {
    launch: true, propulsion: false, agency: true, satmaker: true, site: false, recovery: false,
    components: false, payloads: false, ground_services: false, inspace_services: false,
    test_facility: false, ground_station: false, mission_control: false, university_space: false, military: false
  };
  var LEGACY_FILTER_KEYS = ["launch", "propulsion", "agency", "satmaker", "site", "recovery"];
  function readMapFilters() {
    var result = {};
    Object.keys(DEFAULT_MAP_FILTERS).forEach(function (key) { result[key] = DEFAULT_MAP_FILTERS[key]; });
    try {
      var modern = localStorage.getItem(MAP_FILTERS_V2_STORAGE_KEY);
      var saved = JSON.parse(modern != null ? modern : (localStorage.getItem(MAP_FILTERS_STORAGE_KEY) || "null"));
      if (saved && typeof saved === "object" && !Array.isArray(saved)) Object.keys(result).forEach(function (key) {
        if (typeof saved[key] === "boolean") result[key] = saved[key];
      });
    } catch (e) {}
    return result;
  }
  var filters = readMapFilters();
  window.KEYBAN_MAP_FILTERS = filters;   // v51: read-only view for the events hub (base rings follow the site layer)
  // The map becomes usable independently of the optional data requests.
  var splashMapStyleReady = false, splashInitialLayersReady = false, splashReleased = false, splashDataGraceTimer=0, splashDataGraceExpired=false;
  function maybeReleaseSplash() {
    if (splashReleased || !splashMapStyleReady) return;
    var ready=window.RASPEHR_READY;
    if(!ready)return;
    // Give initial enabled layers a small grace window, not a long second loading screen.
    if(!splashInitialLayersReady && !splashDataGraceExpired){
      if(!splashDataGraceTimer)splashDataGraceTimer=setTimeout(function(){splashDataGraceTimer=0;splashDataGraceExpired=true;maybeReleaseSplash();},350);
      return;
    }
    if(splashDataGraceTimer){clearTimeout(splashDataGraceTimer);splashDataGraceTimer=0;}
    splashReleased=true;
    if(window.performance&&performance.mark)performance.mark("keyban-map-usable");
    ready("map-usable");
    prewarmAlternateMapStyle();
  }
  // Espash is a distinct deployment. Keep the Render runtime unchanged.
  function isEspashDeployment(){
    return /^(?:www\.)?(?:new\.)?espash\.ir$/i.test(window.location && window.location.hostname || "");
  }
  var espashDeployment=isEspashDeployment(), lastEspashNativeReadinessCheck=0;
  function checkEspashRenderedBasemap(){
    // The existing watchdog already accepts a genuinely rendered native frame.
    // On Espash, use that gate earlier when optional overlay sources are still busy.
    if(!espashDeployment || !map || mapStyleTransitionPending || splashMapStyleReady || activeMapStyleMode!=="online")return;
    if(Date.now()-lastEspashNativeReadinessCheck<150)return;
    lastEspashNativeReadinessCheck=Date.now();
    checkRenderedBasemap(true);
  }
  function checkRenderedBasemap(nativeOnly){
    if(!map || mapStyleTransitionPending || (splashMapStyleReady && !mapStyleVeilTimer))return;
    if(!map.areTilesLoaded || !map.areTilesLoaded()){
      // Online basemaps are revealed progressively: once the provider has delivered at least one
      // tile (or a native feature is already drawn) the veil is lifted and the remaining tiles
      // fill in like on any normal map. Waiting for EVERY tile of the viewport made each style
      // switch as slow as the slowest tile request and pushed slow networks into the local-map
      // fallback. The offline style still waits for full readiness (needs its country layer).
      if(activeMapStyleMode!=="online" || !basemapSourceIds.length)return;
      if(!lastOnlineTileAt){
        if(nativeOnly !== true || !map.isSourceLoaded ||
            !basemapSourceIds.every(function(id){try{return map.isSourceLoaded(id);}catch(e){return false;}}))return;
      }
    }
    if(activeMapStyleMode==="online"){
      if(BASEMODE!=="online" || activeOnlineStyleUrl!==onlineStyleUrl())return;
      // Some MapLibre builds omit e.tile on cached source events. A genuinely
      // rendered native feature is an alternative signal, never the placeholder.
      if(!lastOnlineTileAt){
        var native=((map.getStyle()||{}).layers||[]).filter(function(l){return basemapSourceIds.indexOf(l.source)!==-1;}).map(function(l){return l.id;});
        try{if(!native.length || !map.queryRenderedFeatures({layers:native}).length)return;}catch(e){return;}
      }
    }else{
      if(BASEMODE!=="offline" || suppressCountryInteractionBootstrap || !countryGeoJsonData || !map.getSource(COUNTRY_OVERLAY_SOURCE) || !map.isSourceLoaded(COUNTRY_OVERLAY_SOURCE))return;
    }
    // Require a render after genuine tile data, including the offline country layer.
    splashMapStyleReady=true;
    setTimeout(function(){ try { scheduleAncestorWarm(0); } catch (e) {} }, 2500);
    switchRevertTarget="";
    window.RASPEHR_BASEMAP_STATE={mode:activeMapStyleMode,transitioning:false};
    hideMapStyleVeil();
    if(mapStyleWatchdogTimer){clearTimeout(mapStyleWatchdogTimer);mapStyleWatchdogTimer=0;}
    var status=$("#mapStatus");if(status)status.style.display="none";
    maybeReleaseSplash();
    onBasemapRendered(activeMapStyleMode);
  }
  // A2 temporary country lens. This never overwrites saved user layer settings.
  var countryMapLens = null, countryMapLensSeq = 0, countryMapPriorSearch = null, countryMapPriorCamera = null;
  function saveMapFilters() {
    try {
      localStorage.setItem(MAP_FILTERS_V2_STORAGE_KEY, JSON.stringify(filters));
      var legacy = {};
      LEGACY_FILTER_KEYS.forEach(function (key) { legacy[key] = !!filters[key]; });
      localStorage.setItem(MAP_FILTERS_STORAGE_KEY, JSON.stringify(legacy));
    } catch (e) {}
  }
  function announceMapFilters() {
    window.KEYBAN_MAP_FILTERS = filters;
    try { window.dispatchEvent(new CustomEvent("keyban:filters")); } catch (e) {}
  }
  var COMPANY_CATEGORY_KEYS = ["launch", "propulsion", "agency", "satmaker", "components", "payloads", "ground_services", "inspace_services", "university_space", "test_facility", "ground_station", "mission_control", "military"];
  var COMPANY_CATEGORY_FILES = {
    launch: "data/companies_launch.json",
    propulsion: "data/companies_propulsion.json",
    agency: "data/companies_agency.json",
    satmaker: "data/companies_satmaker.json",
    components: "data/companies_components.json",
    payloads: "data/companies_payloads.json",
    ground_services: "data/companies_ground_services.json",
    inspace_services: "data/companies_inspace_services.json",
    university_space: "data/companies_university_space.json",
    test_facility: "data/companies_test_facility.json",
    ground_station: "data/companies_ground_station.json",
    mission_control: "data/companies_mission_control.json",
    military: "data/companies_military.json"
  };
  // Category-slice rows; propulsion includes three explicit secondary memberships and one linked alias.
  // Counts represent reviewed records in ORBITA, not a worldwide census.
  var COMPANY_CATEGORY_COUNTS = { launch: 68, propulsion: 68, agency: 105, satmaker: 37,
    components: 17, payloads: 2, ground_services: 12, inspace_services: 4,
    university_space: 5, test_facility: 4, ground_station: 39, mission_control: 15, military: 57 };
  var COMPANY_CATEGORY_STATE = { launch: "idle", propulsion: "idle", agency: "idle", satmaker: "idle",
    components: "idle", payloads: "idle", ground_services: "idle", inspace_services: "idle",
    university_space: "idle", test_facility: "idle", ground_station: "idle", mission_control: "idle", military: "idle" };
  var COMPANY_CATEGORY_PROMISES = Object.create(null);
  // Fast-start map summaries: full dossiers are fetched only when a visitor opens
  // a company/country profile. Keep original JSON files and category slices intact.
  var COMPANY_MAP_SUMMARY_FILES = {
    launch: "data/companies_launch_map.json",
    agency: "data/companies_agency_map.json"
  };
  var COMPANY_MAP_SUMMARY_PROMISES = Object.create(null);
  var COMPANY_CATEGORY_FULL_READY = Object.create(null);


  // Phase-3: all eight opt-in categories have sourced pilots, not exhaustive coverage.
  // Keep the six existing keys/colours/markers intact. Category membership is a role,
  // not a duplicate legal entity (see companyCategories / canonicalCompanyRecords).
  var LAYER_CATEGORIES = [
    { k: "launch", family: "companies", legacy: true },
    { k: "propulsion", family: "companies", legacy: true },
    { k: "satmaker", family: "companies", legacy: true },
    { k: "components", family: "companies", short: { fa: "قطعات و زیرسامانه‌ها", en: "Components", ar: "المكوّنات والأنظمة الفرعية" }, full: { fa: "سازندگان قطعات و زیرسامانه‌های فضایی", en: "Space component and subsystem manufacturers", ar: "مصنّعو المكوّنات والأنظمة الفرعية الفضائية" } },
    { k: "payloads", family: "companies", short: { fa: "محموله‌ها و ابزارها", en: "Payloads & instruments", ar: "الحمولات والأجهزة" }, full: { fa: "سازندگان محموله‌ها و ابزارهای فضایی", en: "Space payload and instrument manufacturers", ar: "مصنّعو الحمولات والأجهزة الفضائية" } },
    { k: "ground_services", family: "companies", short: { fa: "خدمات زمینی و داده", en: "Ground & data services", ar: "الخدمات الأرضية والبيانات" }, full: { fa: "تجهیزات زمینی و خدمات ارتباط و داده", en: "Ground equipment, communications and data services", ar: "المعدات الأرضية وخدمات الاتصالات والبيانات" } },
    { k: "inspace_services", family: "companies", short: { fa: "خدمات مداری", en: "In-space services", ar: "الخدمات المدارية" }, full: { fa: "حمل‌ونقل فضایی و خدمات مداری", en: "Space transportation and in-orbit services", ar: "النقل الفضائي والخدمات المدارية" } },
    { k: "agency", family: "organizations", legacy: true },
    { k: "university_space", family: "research", short: { fa: "دانشگاه‌ها و آزمایشگاه‌ها", en: "Universities & labs", ar: "الجامعات والمختبرات" }, full: { fa: "دانشگاه‌ها و آزمایشگاه‌های دانشگاهی فضایی", en: "Space-active universities and academic laboratories", ar: "الجامعات والمختبرات الجامعية العاملة في مجال الفضاء" } },
    { k: "site", family: "infrastructure", legacy: true },
    { k: "recovery", family: "infrastructure", legacy: true },
    { k: "test_facility", family: "infrastructure", short: { fa: "تأسیسات آزمون فضایی", en: "Space test facilities", ar: "منشآت الاختبار الفضائي" }, full: { fa: "مراکز و تأسیسات آزمون فضایی", en: "Space testing and qualification facilities", ar: "مراكز ومنشآت الاختبار والتأهيل الفضائي" } },
    { k: "ground_station", family: "infrastructure", short: { fa: "ایستگاه‌های زمینی", en: "Ground stations", ar: "المحطات الأرضية" }, full: { fa: "ایستگاه‌های زمینی ارتباط و ردیابی ماهواره", en: "Satellite communication and tracking ground stations", ar: "المحطات الأرضية لاتصالات الأقمار الصناعية وتتبعها" } },
    { k: "mission_control", family: "infrastructure", short: { fa: "کنترل مأموریت", en: "Mission control", ar: "التحكم بالمهمات" }, full: { fa: "مراکز کنترل مأموریت و بهره‌برداری ماهواره", en: "Mission control and satellite operations centers", ar: "مراكز التحكم بالمهمات وتشغيل الأقمار الصناعية" } },
    { k: "military", family: "military", short: { fa: "سازمان‌های نظامی فضایی", en: "Military space", ar: "الفضاء العسكري" }, full: { fa: "نیروها، فرماندهی‌ها و یگان‌های نظامی فعال در فضا", en: "Space forces, commands and military space units", ar: "القوات والقيادات والوحدات العسكرية الفضائية" } }
  ];
  // User-facing category descriptions and five-tab names verified against current map and profile schemas.
  var GUIDE_CATEGORY_HELP = {
  "military": {
    "fa": { "about": "نیروها، فرماندهی‌ها و یگان‌های نظامی فعال در فضا، همراه با سامانه‌های شاخص و پایگاه‌ها.", "read": "ساختار، مأموریت‌ها، سامانه‌ها و خط زمانی را ببینید؛ هر عدد برچسب «علنی» یا «برآورد» دارد و برآوردها رسمی نیستند.", "tabs": ["نمای کلی", "ساختار و مأموریت", "سامانه‌ها", "پایگاه و تجارت", "خط زمانی"] },
    "en": { "about": "Space forces, commands and military units active in space, with flagship systems and bases.", "read": "Read structure, missions, systems and the timeline; every figure is tagged official or estimate, and estimates are not official.", "tabs": ["Overview", "Structure & missions", "Systems", "Bases & industry", "Timeline"] },
    "ar": { "about": "القوات والقيادات والوحدات العسكرية العاملة في الفضاء مع أنظمتها الرئيسية وقواعدها.", "read": "راجع الهيكل والمهام والأنظمة والجدول الزمني؛ كل رقم موسوم رسمي أو تقدير، والتقديرات ليست رسمية.", "tabs": ["نظرة عامة", "الهيكل والمهام", "الأنظمة", "القواعد والصناعة", "الجدول الزمني"] }
  },
  "launch": {
    "fa": {
      "about": "شرکت‌های ارائه‌دهنده خدمات پرتاب و توسعه‌دهنده پرتابگر؛ این دسته خودِ پایگاه پرتاب نیست.",
      "read": "در شناسنامه، ناوگان پرتابگرها، وضعیت توسعه، آمار پرتاب و رویدادهای تاریخی را بخوانید؛ برنامه یا هدف اعلام‌شده را با پرتاب انجام‌شده یکی نگیرید."
    },
    "en": {
      "about": "Launch providers and launch-vehicle developers, not the launch sites themselves.",
      "read": "Read vehicle fleets, development status, launch statistics and history. An announced plan is not a completed launch."
    },
    "ar": {
      "about": "شركات تقديم خدمات الإطلاق وتطوير مركبات الإطلاق، لا مواقع الإطلاق نفسها.",
      "read": "اطّلع على أسطول الصواريخ وحالة التطوير وإحصاءات الإطلاق والسجل التاريخي؛ فالخطة المعلنة ليست إطلاقاً منفذاً."
    }
  },
  "propulsion": {
    "fa": {
      "about": "سازندگان موتور، رانشگر و سامانه‌های پیشرانش برای پرتابگرها یا فضاپیماها.",
      "read": "نوع پیشران، معماری موتور، آزمون‌های انجام‌شده و ارتباط با مأموریت‌ها را بررسی کنید؛ آزمون زمینی به‌تنهایی سابقه پرواز نیست."
    },
    "en": {
      "about": "Developers of engines, thrusters and propulsion systems for launch vehicles or spacecraft.",
      "read": "Compare propellants, engine architecture, actual tests and mission links; a ground test does not itself establish flight heritage."
    },
    "ar": {
      "about": "مطوّرو المحركات والدافعات وأنظمة الدفع للصواريخ والمركبات الفضائية.",
      "read": "راجع نوع الوقود وتصميم المحرك والاختبارات الفعلية وصلات المهمات؛ فالاختبار الأرضي وحده لا يثبت سجلاً طيرانياً."
    }
  },
  "satmaker": {
    "fa": {
      "about": "شرکت‌های سازنده ماهواره، سکوهای ماهواره‌ای و برخی تجهیزات یکپارچه‌شده با آن‌ها.",
      "read": "بخش محصولات و مشتریان، برنامه‌های ماهواره‌ای و کارنامه عملیاتی را ببینید؛ این دسته با سازندگان تخصصی قطعات و زیرسامانه‌ها هم‌پوشانی نقش دارد."
    },
    "en": {
      "about": "Manufacturers of satellites, satellite platforms and some integrated space hardware.",
      "read": "Explore products, customers, satellite programmes and flight track record. This role may overlap with specialist component makers."
    },
    "ar": {
      "about": "مصنّعو الأقمار الصناعية ومنصاتها وبعض التجهيزات الفضائية المدمجة.",
      "read": "راجع المنتجات والعملاء والبرامج والسجل التشغيلي؛ وقد تتداخل هذه الفئة وظيفياً مع مصنّعي المكوّنات المتخصصة."
    }
  },
  "components": {
    "fa": {
      "about": "سازندگان قطعات و زیرسامانه‌های تخصصی مانند رایانه پرواز، سامانه کنترل وضعیت، حسگرها و تجهیزات الکترونیکی فضایی.",
      "read": "محصول مشخص، ویژگی فنی، سابقه استفاده در فضا، مشتریان و زنجیره تأمین را بررسی کنید؛ ادعای سازنده را از سابقه پروازی مستند جدا کنید.",
      "tabs": [
        "شناسنامه و تخصص",
        "محصولات و فناوری",
        "سابقه پروازی",
        "مشتریان و زنجیره تأمین",
        "تاریخچه و تحولات"
      ]
    },
    "en": {
      "about": "Makers of specialist subsystems such as onboard computers, attitude control, sensors and space electronics.",
      "read": "Check named products, technical specifications, flight heritage, customers and supply-chain links; distinguish vendor claims from documented missions.",
      "tabs": [
        "Identity & specialization",
        "Products & technology",
        "Flight heritage",
        "Customers & supply chain",
        "History & development"
      ]
    },
    "ar": {
      "about": "مصنّعو الأنظمة الفرعية المتخصصة مثل حواسيب الطيران والتحكم بالاتجاه والمستشعرات والإلكترونيات الفضائية.",
      "read": "راجع المنتج والمواصفات والسجل الفضائي والعملاء وسلسلة التوريد، وميّز ادعاءات الشركة من المهمات الموثقة.",
      "tabs": [
        "التعريف والتخصص",
        "المنتجات والتقنية",
        "السجل الفضائي",
        "العملاء وسلسلة التوريد",
        "التاريخ والتطور"
      ]
    }
  },
  "payloads": {
    "fa": {
      "about": "سازندگان محموله‌های مأموریتی و ابزارهای سنجش، تصویربرداری یا اندازه‌گیری که روی فضاپیما نصب می‌شوند.",
      "read": "نوع ابزار، مشخصات عملکردی، کاربرد مأموریتی، سطح بلوغ فناوری و همکاری‌ها را بخوانید؛ محموله را با کل ماهواره اشتباه نگیرید.",
      "tabs": [
        "شناسنامه و حوزه فعالیت",
        "کاتالوگ ابزارها",
        "مأموریت‌ها و کاربردها",
        "بلوغ و عملکرد فناوری",
        "توسعه و همکاری‌ها"
      ]
    },
    "en": {
      "about": "Makers of mission payloads and sensing, imaging or measuring instruments carried by spacecraft.",
      "read": "Check instrument type, performance, mission use, technology readiness and partnerships; a payload is not the complete satellite.",
      "tabs": [
        "Identity & specialization",
        "Instrument catalogue",
        "Missions & applications",
        "Readiness & performance",
        "Development & collaborations"
      ]
    },
    "ar": {
      "about": "مصنّعو الحمولات العلمية وأدوات الاستشعار والتصوير والقياس المحمولة على المركبات الفضائية.",
      "read": "راجع نوع الجهاز والأداء والاستخدام ونضج التقنية والشراكات؛ فالحمولة ليست القمر الصناعي بأكمله.",
      "tabs": [
        "التعريف والتخصص",
        "فهرس الأجهزة",
        "المهمات والاستخدامات",
        "النضج والأداء التقني",
        "التطوير والتعاون"
      ]
    }
  },
  "ground_services": {
    "fa": {
      "about": "شرکت‌های عرضه‌کننده تجهیزات زمینی، ارتباط ماهواره‌ای، پردازش داده یا خدمات پشتیبانی مأموریت.",
      "read": "خدمات قابل ارائه، گستره شبکه، ظرفیت، مدل ارائه خدمت و مشتریان را بررسی کنید؛ ارائه‌دهنده خدمت لزوماً مالک همه ایستگاه‌های شبکه نیست.",
      "tabs": [
        "شناسنامه و مدل کسب‌وکار",
        "محصولات و خدمات",
        "شبکه و پوشش",
        "عملکرد و ظرفیت",
        "مشتریان و شبکه عملیاتی"
      ]
    },
    "en": {
      "about": "Providers of ground equipment, satellite links, data services and mission support.",
      "read": "Review services, network footprint, capacity, delivery model and customers; a service provider need not own every station it uses.",
      "tabs": [
        "Identity & business model",
        "Products & services",
        "Network & footprint",
        "Capability & capacity",
        "Clients & operational links"
      ]
    },
    "ar": {
      "about": "شركات المعدات الأرضية والاتصالات الفضائية وخدمات البيانات ودعم المهمات.",
      "read": "راجع الخدمات والشبكة والسعة ونموذج التشغيل والعملاء؛ فمقدّم الخدمة لا يملك بالضرورة جميع المحطات التي يستخدمها.",
      "tabs": [
        "التعريف ونموذج الأعمال",
        "المنتجات والخدمات",
        "الشبكة والتغطية",
        "القدرات والسعة",
        "العملاء والروابط التشغيلية"
      ]
    }
  },
  "inspace_services": {
    "fa": {
      "about": "ارائه‌دهندگان حمل‌ونقل فضایی و خدمات پس از استقرار، مانند انتقال مداری یا پشتیبانی عملیات در فضا.",
      "read": "ناوگان و سامانه‌ها، مأموریت‌های انجام‌شده، توانایی‌های مداری و برنامه آینده را بررسی کنید؛ خدمات پیشنهادی را با عملیات اثبات‌شده یکی ندانید.",
      "tabs": [
        "شناسنامه و خدمات",
        "ناوگان و سامانه‌ها",
        "مأموریت‌های انجام‌شده",
        "قابلیت‌های مداری",
        "برنامه توسعه و مشتریان"
      ]
    },
    "en": {
      "about": "Providers of space transportation and services after deployment, including orbital transfer and in-space operations.",
      "read": "Explore vehicles, completed missions, in-orbit capabilities and roadmaps; distinguish proposed services from demonstrated operations.",
      "tabs": [
        "Identity & services",
        "Fleet & systems",
        "Completed missions",
        "In-orbit capabilities",
        "Roadmap & customers"
      ]
    },
    "ar": {
      "about": "مقدّمو النقل والخدمات الفضائية بعد النشر، بما فيها النقل المداري والعمليات داخل الفضاء.",
      "read": "راجع الأسطول والمهمات المنفّذة والقدرات المدارية والخطط؛ وميّز الخدمات المخططة من العمليات المثبتة.",
      "tabs": [
        "التعريف والخدمات",
        "الأسطول والأنظمة",
        "المهمات المنفّذة",
        "القدرات المدارية",
        "خارطة الطريق والعملاء"
      ]
    }
  },
  "agency": {
    "fa": {
      "about": "آژانس‌ها، سازمان‌های ملی و نهادهای مسئول یا هماهنگ‌کننده برنامه‌های فضایی.",
      "read": "ماموریت نهادی، برنامه‌ها، پروژه‌ها، تاریخچه و شبکه همکاری را بررسی کنید؛ هر سازمان فضایی الزاماً سازنده یا بهره‌بردار پرتابگر نیست."
    },
    "en": {
      "about": "Space agencies and national or institutional bodies coordinating space programmes.",
      "read": "Review remit, programmes, projects, history and partnerships. An agency is not necessarily a launch-vehicle manufacturer or operator."
    },
    "ar": {
      "about": "وكالات الفضاء والهيئات الوطنية أو المؤسسية المسؤولة عن تنسيق البرامج الفضائية.",
      "read": "راجع الاختصاص والبرامج والمشروعات والتاريخ والشراكات؛ فالوكالة ليست بالضرورة مصنّعاً أو مشغّلاً للصواريخ."
    }
  },
  "university_space": {
    "fa": {
      "about": "دانشگاه‌ها و آزمایشگاه‌های دانشگاهی فعال در پژوهش و فناوری فضایی.",
      "read": "توانمندی‌های پژوهشی، پروژه‌ها، دستاوردهای علمی و همکاری‌ها را ببینید؛ آزمایشگاه دانشگاهی را با شرکت تجاریِ هم‌نام یکی نگیرید.",
      "tabs": [
        "شناسنامه علمی",
        "توانمندی‌های پژوهشی",
        "پروژه‌ها و مأموریت‌ها",
        "دستاوردهای علمی و فناوری",
        "همکاری‌ها و تاریخچه"
      ]
    },
    "en": {
      "about": "Universities and academic laboratories working on space research and technology.",
      "read": "Review research capabilities, projects, scientific outputs and collaborations; an academic lab is not necessarily a same-named commercial company.",
      "tabs": [
        "Academic identity",
        "Research capabilities",
        "Projects & missions",
        "Scientific & technical outputs",
        "Collaboration & history"
      ]
    },
    "ar": {
      "about": "الجامعات والمختبرات الأكاديمية الناشطة في أبحاث وتقنيات الفضاء.",
      "read": "راجع القدرات والمشروعات والمخرجات العلمية والتعاون، ولا تخلط بين المختبر الجامعي والشركة التجارية المشابهة في الاسم.",
      "tabs": [
        "الهوية الأكاديمية",
        "القدرات البحثية",
        "المشروعات والمهمات",
        "المخرجات العلمية والتقنية",
        "التعاون والتاريخ"
      ]
    }
  },
  "site": {
    "fa": {
      "about": "پایگاه‌ها و سکوهای انجام پرتاب فضایی، با وضعیت‌های عملیاتی متفاوت.",
      "read": "اطلاعات بهره‌بردار، سکوها، تاریخچه پرتاب، برنامه‌های پیش‌رو و تحلیل جغرافیایی را ببینید؛ وضعیت پایگاه با نتیجه یک پرتاب متفاوت است."
    },
    "en": {
      "about": "Space launch sites and pads with different operating statuses.",
      "read": "Explore operators, pads, launch history, upcoming missions and geographic analysis. A site’s status differs from any launch outcome."
    },
    "ar": {
      "about": "مواقع ومنصات الإطلاق الفضائي باختلاف حالتها التشغيلية.",
      "read": "راجع الجهة المشغّلة والمنصات والتاريخ والعمليات المقبلة والتحليل الجغرافي؛ فحالة الموقع تختلف عن نتيجة إطلاق واحد."
    }
  },
  "recovery": {
    "fa": {
      "about": "مناطق یا تأسیسات مرتبط با فرود، بازگشت و بازیابی فضاپیما یا بخش‌های پرتابگر.",
      "read": "محل و روش بازیابی، تاریخچه تماس یا فرود و برنامه‌های پیش‌رو را ببینید؛ مختصات می‌تواند نقطه مرجع باشد، نه محل دقیق تماس."
    },
    "en": {
      "about": "Locations and facilities used for landing, return or recovery of spacecraft and launch-vehicle elements.",
      "read": "Read methods, landing history and planned recoveries; plotted coordinates can be representative rather than exact touchdown points."
    },
    "ar": {
      "about": "المواقع والمنشآت المرتبطة بهبوط المركبات الفضائية وعودتها واستعادتها.",
      "read": "راجع طريقة الاستعادة وسجل الهبوط والخطط المقبلة؛ وقد تكون الإحداثيات مرجعية لا موقع التلامس الدقيق."
    }
  },
  "test_facility": {
    "fa": {
      "about": "مراکز انجام آزمون‌های محیطی، عملکردی و صلاحیت‌سنجی تجهیزات فضایی.",
      "read": "ظرفیت تجهیزات، نوع آزمون، پروژه‌ها، استانداردها و سابقه تأسیسات را بررسی کنید؛ ذکر نام استاندارد به معنی دریافت گواهی برای همه محصولات نیست.",
      "tabs": [
        "شناسنامه تأسیسات",
        "تجهیزات و ظرفیت آزمون",
        "آزمون‌ها و پروژه‌ها",
        "استانداردها و اعتبارسنجی",
        "تاریخچه و مشتریان"
      ]
    },
    "en": {
      "about": "Facilities performing environmental, functional and qualification tests on space hardware.",
      "read": "Check equipment capacity, test types, projects, standards and facility history; citing a standard does not certify every product.",
      "tabs": [
        "Facility identity",
        "Facilities & test capability",
        "Testing & projects",
        "Standards & qualification",
        "History & customers"
      ]
    },
    "ar": {
      "about": "مراكز الاختبارات البيئية والوظيفية واختبارات تأهيل المعدات الفضائية.",
      "read": "راجع سعة المعدات وأنواع الاختبارات والمشروعات والمعايير وتاريخ المنشأة؛ وذكر معيار لا يعني اعتماد كل المنتجات.",
      "tabs": [
        "تعريف المنشأة",
        "المرافق والقدرات الاختبارية",
        "الاختبارات والمشروعات",
        "المعايير والتأهيل",
        "التاريخ والعملاء"
      ]
    }
  },
  "ground_station": {
    "fa": {
      "about": "ایستگاه‌های زمینی مشخص برای ارتباط، دریافت داده یا ردیابی ماهواره‌ها.",
      "read": "آنتن‌ها، باندهای ارتباطی، مأموریت‌های پشتیبانی‌شده، پوشش و ظرفیت را بررسی کنید؛ ایستگاه فیزیکی با شرکت ارائه‌دهنده خدمات زمینی متفاوت است.",
      "tabs": [
        "شناسنامه ایستگاه",
        "تجهیزات و قابلیت ارتباطی",
        "مأموریت‌ها و شبکه",
        "پوشش و ظرفیت",
        "تاریخچه و توسعه"
      ]
    },
    "en": {
      "about": "Specific ground stations communicating with, receiving data from or tracking satellites.",
      "read": "Review antennas, frequency bands, supported missions, coverage and capacity; a physical station differs from a ground-service company.",
      "tabs": [
        "Station profile",
        "Equipment & links",
        "Missions & network",
        "Coverage & capacity",
        "History & development"
      ]
    },
    "ar": {
      "about": "محطات أرضية محددة للاتصال بالأقمار الصناعية أو استقبال بياناتها أو تتبعها.",
      "read": "راجع الهوائيات ونطاقات التردد والمهمات المدعومة والتغطية والسعة؛ فالمحطة الفعلية ليست شركة خدمات أرضية.",
      "tabs": [
        "التعريف بالمحطة",
        "المعدات والاتصالات",
        "المهمات والشبكة",
        "التغطية والسعة",
        "التاريخ والتطوير"
      ]
    }
  },
  "mission_control": {
    "fa": {
      "about": "مراکز هدایت و بهره‌برداری مأموریت‌ها و فضاپیماها از زمین.",
      "read": "مأموریت‌های تحت کنترل، فرایندهای عملیاتی، شبکه ارتباطی و پیشینه مرکز را بخوانید؛ مرکز کنترل با یک ایستگاه آنتن صرف یکسان نیست.",
      "tabs": [
        "شناسنامه مرکز",
        "مأموریت‌ها و ناوگان تحت کنترل",
        "توانمندی‌های عملیاتی",
        "شبکه ارتباطی",
        "تاریخچه و تحولات"
      ]
    },
    "en": {
      "about": "Ground-based centres for directing and operating missions and spacecraft.",
      "read": "Review controlled missions, operations, communications networks and centre history; a control centre is not merely an antenna station.",
      "tabs": [
        "Centre identity",
        "Missions & spacecraft",
        "Operations capabilities",
        "Ground segment network",
        "History & developments"
      ]
    },
    "ar": {
      "about": "مراكز أرضية لتوجيه المهمات وتشغيل المركبات الفضائية.",
      "read": "راجع المهمات الخاضعة للتحكم والعمليات وشبكة الاتصالات وتاريخ المركز؛ فمركز التحكم ليس مجرد محطة هوائيات.",
      "tabs": [
        "التعريف بالمركز",
        "المهمات والمركبات",
        "القدرات التشغيلية",
        "شبكة الاتصالات الأرضية",
        "التاريخ والتطور"
      ]
    }
  }
};
  var LAYER_GROUPS = ["companies", "organizations", "research", "infrastructure", "military"];
  var LAYER_CATEGORIES_BY_KEY = Object.create(null);
  LAYER_CATEGORIES.forEach(function (entry) { LAYER_CATEGORIES_BY_KEY[entry.k] = entry; });
  var LAYER_COPY = {
    fa: { title: "مدیریت لایه‌ها", active: "لایه فعال از ۱۵ لایه", search: "جست‌وجوی لایه", all: "همه", none: "هیچ‌کدام", reset: "پیش‌فرض", close: "بستن پنل", expand: "گسترش پنل", shrink: "کوچک‌کردن پنل", pending: "در انتظار داده", note: "هر هشت حوزه جدید دارای نمونه‌های مستند هستند؛ تعداد رکوردها به‌معنای پوشش جهانی نیست.", no_match: "لایه‌ای با این نام پیدا نشد", companies: "شرکت‌ها", organizations: "سازمان‌ها", research: "دانشگاه و پژوهش", infrastructure: "زیرساخت‌های زمینی", military: "نظامی فضایی", recorded: "رکورد ثبت‌شده" },
    en: { title: "Map layers", active: "active of 15 layers", search: "Search layers", all: "All", none: "None", reset: "Defaults", close: "Close layers", expand: "Expand panel", shrink: "Reduce panel", pending: "Awaiting data", note: "All eight new categories have sourced pilots; record counts are not a worldwide census.", no_match: "No matching layer", companies: "Companies", organizations: "Organizations", research: "Universities & research", infrastructure: "Ground infrastructure", military: "Military space", recorded: "registered records" },
    ar: { title: "طبقات الخريطة", active: "طبقة نشطة من أصل ١٥", search: "البحث عن طبقة", all: "الكل", none: "لا شيء", reset: "الإعدادات الافتراضية", close: "إغلاق اللوحة", expand: "توسيع اللوحة", shrink: "تصغير اللوحة", pending: "بانتظار البيانات", note: "تضمّ الفئات الجديدة الثماني ملفات نموذجية موثّقة، ولا تمثل الأعداد حصراً عالمياً.", no_match: "لا توجد طبقة مطابقة", companies: "الشركات", organizations: "المنظمات", research: "الجامعات والبحث", infrastructure: "البنية التحتية الأرضية", military: "الفضاء العسكري", recorded: "سجلات مسجلة" }
  };
  function layerCopy(key) { return (LAYER_COPY[LANG] || LAYER_COPY.en)[key] || key; }
  function layerName(key, full) {
    var def = LAYER_CATEGORIES_BY_KEY[key];
    if (def && !def.legacy) return (full ? def.full : def.short)[LANG] || (full ? def.full : def.short).en;
    return t("cat_" + key);
  }

  var $ = function (s) { return document.querySelector(s) || null; };
  function on(sel, ev, fn) { var el = document.querySelector(sel); if (el) el.addEventListener(ev, fn); }
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }
  function name(o) {
    if (LANG === "fa") return o.fa || o.en || "";
    if (LANG === "ar") return o.ar || o.en || o.fa || "";
    return o.en || o.fa || "";
  }
  function desc(o) {
    if (LANG === "fa") return o.fa_d || o.en_d || "";
    if (LANG === "ar") return o.ar_d || (o.live ? "" : (o.en_d || ""));
    return o.en_d || o.fa_d || "";
  }

  var COUNTRY = [
    ["USA", "ایالات متحده"], ["United States", "ایالات متحده"], ["Florida", "ایالات متحده"],
    ["California", "ایالات متحده"], ["Texas", "ایالات متحده"], ["China", "چین"], ["Hainan", "چین"],
    ["India", "هند"], ["Japan", "ژاپن"], ["Russia", "روسیه"], ["Kazakhstan", "قزاقستان"],
    ["French Guiana", "گویان فرانسه"], ["Iran", "ایران"], ["Semnan", "ایران"], ["South Korea", "کره جنوبی"],
    ["Norway", "نروژ"], ["Australia", "استرالیا"], ["New Zealand", "نیوزیلند"], ["Brazil", "برزیل"]
  ];
  function countryOf(loc) {
    var s = String(loc || "");
    for (var i = 0; i < COUNTRY.length; i++) if (s.indexOf(COUNTRY[i][0]) > -1) return LANG === "fa" ? COUNTRY[i][1] : COUNTRY[i][0];
    return s.split(",").pop().trim() || "—";
  }

  /* ================= theme / language ================= */
  var refreshSiteGuideUI = null;
  function applyI18n() {
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    $$("[data-i18n-ph]").forEach(function (el) { el.placeholder = t(el.getAttribute("data-i18n-ph")); });
    $$("[data-i18n-title]").forEach(function (el) { el.title = t(el.getAttribute("data-i18n-title")); });
    $$("[data-i18n-aria-label]").forEach(function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria-label"))); });
    document.documentElement.lang = LANG;
    document.documentElement.dir = (LANG === "fa" || LANG === "ar") ? "rtl" : "ltr";

    var pageMeta = LANG === "ar" ? {
      title: "KEYBAN — منصة معلومات الفضاء والطيران",
      description: "خريطة عالمية للشركات والوكالات الفضائية ومواقع الإطلاق والهبوط والاستعادة."
    } : LANG === "en" ? {
      title: "KEYBAN — Aerospace Intelligence Platform",
      description: "A global map of space companies, agencies, launch sites, and landing/recovery locations."
    } : {
      title: "کی‌بان | دیده‌بان کیهان — اطلس تعاملی صنعت فضایی جهان",
      description: "سامانهٔ اطلاعات هوافضا: نقشهٔ جهانی شرکت‌ها، سازمان‌ها، پایگاه‌ها و محل‌های فرود و بازیابی."
    };
    document.title = pageMeta.title;
    var description = $("meta[name=description]"); if (description) description.content = pageMeta.description;
    var ogTitle = $("meta[property='og:title']"); if (ogTitle) ogTitle.content = pageMeta.title;
    var ogDescription = $("meta[property='og:description']"); if (ogDescription) ogDescription.content = pageMeta.description;

    var lb = $("#langBtn");
    if (lb) {
      lb.textContent = LANG === "fa" ? "EN" : LANG === "en" ? "عربي" : "فا";
      lb.title = t("change_language");
      lb.setAttribute("aria-label", t("change_language"));
    }
    var bb2 = $("#baseBtn"); if (bb2 && bb2.querySelector("span")) bb2.querySelector("span").textContent = t(BASEMODE === "offline" ? "base_offline" : "base_online");
    updateCitiesBtn();
    if (refreshSiteGuideUI) refreshSiteGuideUI();
  }
  on("#langBtn", "click", function () {
    var previousLang = LANG;
    if (window.ORBITA_MEDIA_GALLERY) window.ORBITA_MEDIA_GALLERY.onPanelClose();
    LANG = LANG === "fa" ? "en" : LANG === "en" ? "ar" : "fa";
    localStorage.setItem("orbita_lang", LANG);
    applyI18n(); buildLayerBar(); renderMarkers(); buildLabels(); buildCityLabels(); renderList();
    openDetail._renderToken = (openDetail._renderToken || 0) + 1;
    var d = $("#detail"); if (d) d.classList.remove("open");
    if (previousLang !== LANG && (previousLang === "ar" || LANG === "ar") && map && BASEMODE === "online") applyBasemapLabelLanguage();
    if (window.ORBITA3D && ORBITA3D.ready()) {
      buildOrbLegend(); syncDensityUI(); ORBITA3D.clearSelection();
      if (SITE && $("#passPanel") && $("#passPanel").classList.contains("open")) runPasses();
    }
  });
  function guideSearchNormalize(value) {
    var text = String(value || "");
    if (text.normalize) text = text.normalize("NFKC");
    return text.toLowerCase()
      .replace(/[\u064b-\u065f\u0670\u0640\u0300-\u036f]/g, "")
      .replace(/[يى]/g, "ی").replace(/ك/g, "ک")
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 1776); })
      .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  }

  function guideSvg(name) {
    var paths = {
      map: '<path d="M4 6.5 9 4l6 2.5L20 4v13.5L15 20l-6-2.5L4 20Z"/><path d="M9 4v13.5m6-11v13.5"/>',
      search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.4 15.4 5 5"/>',
      country: '<circle cx="12" cy="12" r="9"/><path d="M3.5 12h17M12 3c2.4 2.4 3.6 5.4 3.6 9s-1.2 6.6-3.6 9c-2.4-2.4-3.6-5.4-3.6-9S9.6 5.4 12 3Z"/>',
      projects: '<path d="M5 5h14M5 10h14M5 15h9M5 20h7"/><circle cx="18" cy="17" r="3"/><path d="m18 15.5 1.2 1.5-1.2 1.5-1.2-1.5Z"/>',
      next: '<path d="M14.5 3.5c3.2 1.3 5.3 4.4 5 7.8L12 18.8l-6.8-6.8 7.5-7.5c.6-.6 1.2-.9 1.8-1Z"/><path d="m7 17-3 3m5-1-2 2m8-13.5h.01"/><path d="m6.4 12-2.7.6 3.5 3.5"/>',
      controls: '<path d="M4 6h5m4 0h7M4 12h9m4 0h3M4 18h2m4 0h10"/><circle cx="11" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
      data: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7"/>',
      sources: '<path d="M7 4h10v13H7zM4 7v13h10"/><path d="M10 8h4m-4 3h4m-4 3h2"/>',
      metrics: '<path d="M4 20V11h4v9M10 20V5h4v15M16 20v-8h4v8M3 20h18"/>',
      limits: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>',
      theme: '<path d="M12 3a9 9 0 1 0 8.5 12A7 7 0 0 1 12 3Z" fill="currentColor" stroke="none"/>',
      help: '<circle cx="12" cy="12" r="9"/><path d="M9.7 9.2a2.45 2.45 0 1 1 4.1 1.8c-1.2 1.05-1.8 1.45-1.8 2.8"/><circle cx="12" cy="17.1" r=".8" fill="currentColor" stroke="none"/>',
      glossary: '<path d="M4 5.5c3.4-1.5 6.1-.9 8 1.2v13c-1.9-2.1-4.6-2.7-8-1.2zM20 5.5c-3.4-1.5-6.1-.9-8 1.2v13c1.9-2.1 4.6-2.7 8-1.2z"/><path d="M7 9h2m-2 3h2m6-3h2m-2 3h2"/>',
      report: '<path d="M4 5.5h16v11H8l-4 3v-14Z"/><path d="M8 9.5h8M8 13h5"/>'
    };
    return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">' + (paths[name] || paths.map) + '</svg>';
  }

  function guideIconMarkup(name) {
    var categoryNames = LAYER_CATEGORIES.map(function (item) { return item.k; });
    if (categoryNames.indexOf(name) > -1) {
      return iconFor(name, "active").replace(/width="32"/, 'width="24"').replace(/height="40"/, 'height="30"');
    }
    if (name === "companies") {
      return '<span class="site-guide-icon-pack">' + ["launch", "components", "ground_station", "mission_control"].map(function (key) {
        return '<span>' + iconFor(key, "active").replace(/width="32"/, 'width="16"').replace(/height="40"/, 'height="20"') + '</span>';
      }).join("") + '</span>';
    }
    return guideSvg(name);
  }

  function guideCategoryDirectory() {
    var pieces = [], currentFamily = "";
    LAYER_CATEGORIES.forEach(function (category) {
      if (category.family !== currentFamily) {
        currentFamily = category.family;
        pieces.push('<h4 class="site-guide-category-group">' + esc(layerCopy(currentFamily)) + '</h4>');
      }
      var detail = (GUIDE_CATEGORY_HELP[category.k] || {})[LANG] || (GUIDE_CATEGORY_HELP[category.k] || {}).en;
      if (!detail) return;
      var icon = iconFor(category.k, "active").replace(/width="3\d"/, 'width="24"').replace(/height="40"/, 'height="30"');
      pieces.push('<details class="site-guide-category-card" data-guide-category="' + esc(category.k) + '">' +
        '<summary><span class="site-guide-category-marker" aria-hidden="true">' + icon + '</span>' +
        '<span class="site-guide-category-heading"><strong>' + esc(layerName(category.k, false)) + '</strong>' +
        '<small>' + esc(detail.about) + '</small></span></summary>' +
        '<div class="site-guide-category-content"><p><strong>' + esc(t("guide_catalog_look_for")) + '</strong> ' + esc(detail.read) + '</p>' +
        (detail.tabs ? '<div class="site-guide-category-tabs"><strong>' + esc(t("guide_catalog_tabs")) + '</strong>' +
          '<ol>' + detail.tabs.map(function (tab) {return '<li>' + esc(tab) + '</li>';}).join('') + '</ol></div>' : '') +
        '</div></details>');
    });
    return '<div class="site-guide-category-directory">' + pieces.join("") + '</div>';
  }

  function guideCategoryPreview(keys) {
    return '<div class="site-guide-preview-categories">' + keys.map(function (key) {
      var icon = iconFor(key, "active").replace(/width="32"/, 'width="18"').replace(/height="40"/, 'height="22"');
      return '<span class="site-guide-preview-chip"><span class="site-guide-preview-marker">' + icon + '</span><span>' + esc(layerName(key, false)) + '</span></span>';
    }).join("") + '</div>';
  }

  function guideTabPreview(keys) {
    return '<div class="site-guide-preview-tabs">' + keys.map(function (key, i) {
      return '<span class="site-guide-preview-tab' + (i === 0 ? ' is-active' : '') + '">' + esc(t(key)) + '</span>';
    }).join("") + '</div>';
  }

  function renderGuideVisuals() {
    $$("[data-guide-visual]").forEach(function (box) {
      var kind = box.getAttribute("data-guide-visual"), html = "";
      if (kind === "start") {
        html = '<div class="site-guide-preview-views"><span class="is-active">' + guideSvg("map") + '<b>' + esc(t("tab_map")) + '</b></span></div>';
      } else if (kind === "map-categories") {
        html = guideCategoryPreview(LAYER_CATEGORIES.map(function (category) { return category.k; }));
      } else if (kind === "layer-directory") {
        html = guideCategoryDirectory();
      } else if (kind === "map-search") {
        html = '<div class="site-guide-preview-search"><span>' + guideSvg("search") + '<b>' + esc(t("ph_search_map")) + '</b></span><kbd>Ctrl/⌘ K</kbd></div>';
      } else if (kind === "country-profile") {
        html = '<div class="site-guide-preview-country"><span class="site-guide-country-icon">' + guideSvg("country") + '</span><b>' + esc(t("country")) + '</b><span class="site-guide-country-bars"><i></i><i></i><i></i></span><small>' + esc(t("cat_launch")) + ' · ' + esc(t("cat_propulsion")) + ' · ' + esc(t("cat_agency")) + '</small></div>';
      } else if (kind === "company-categories") {
        html = guideCategoryPreview(LAYER_CATEGORIES.filter(function (category) { return category.family === "companies" || category.family === "organizations" || category.family === "research"; }).map(function (category) { return category.k; }));
      } else if (kind === "site-tabs") {
        html = guideTabPreview(["guide_site_tab_overview", "guide_site_tab_history", "guide_site_tab_upcoming", "guide_site_tab_analysis"]);
      } else if (kind === "recovery-tabs") {
        html = guideTabPreview(["guide_recovery_tab_overview", "guide_recovery_tab_history", "guide_recovery_tab_upcoming"]);
      } else if (kind === "next-launch") {
        html = '<div class="site-guide-preview-ticker"><span class="site-guide-preview-dot"></span><b>' + esc(t("next_launch")) + '</b><span class="site-guide-preview-dash">—</span><small>—</small><span class="site-guide-preview-live">' + esc(t("watch_live")) + '</span></div>';
      } else if (kind === "top-controls") {
        var nextLanguage = LANG === "fa" ? "EN" : LANG === "en" ? "عربي" : "فا";
        html = '<div class="site-guide-preview-controls"><span class="site-guide-preview-language"><b>' + esc(nextLanguage) + '</b><small>' + esc(t("change_language")) + '</small></span><span>' + guideSvg("theme") + '<b>' + esc(t("toggle_theme")) + '</b></span><span>' + guideSvg("help") + '<b>' + esc(t("guide_button")) + '</b></span><span>' + guideSvg("report") + '<b>' + esc(t("report_button")) + '</b></span></div>';
      } else if (kind === "report-types") {
        html = '<div class="site-guide-preview-report"><span>' + guideSvg("controls") + '<b>' + esc(t("report_type_bug")) + '</b></span><span>' + guideSvg("data") + '<b>' + esc(t("report_type_data")) + '</b></span></div>';
      }
      box.innerHTML = html;
    });
  }

  function bindSiteGuide() {
    var trigger = $("#siteGuideBtn"), dialog = $("#siteGuideDialog"), close = $("#siteGuideClose");
    var search = $("#siteGuideSearch"), clear = $("#siteGuideSearchClear");
    var shortcuts = $("#siteGuideShortcuts"), noResults = $("#siteGuideNoResults");
    var status = $("#siteGuideResultsStatus"), topicsHeading = $("#siteGuideTopicsTitle");
    if (!trigger || !dialog || !close || typeof dialog.showModal !== "function") return;

    // S7 guide topics may be registered after the original shell boots.
    function teaserFor(topic) {
      var copy = topic.querySelector(".site-guide-copy"), text = copy ? copy.textContent.trim().replace(/\s+/g, " ") : "";
      if (!text) return "";
      var firstLine = text.split(/[\r\n]+/)[0].trim();
      if (firstLine.length > 142) {
        firstLine = firstLine.slice(0, 139).replace(/\s+\S*$/, "") + "…";
      }
      return firstLine;
    }
    function updateGuideSearch() {
      if (!search) return;
      var raw = search.value || "", query = guideSearchNormalize(raw);
      var words = query ? query.split(/\s+/).filter(Boolean) : [];
      var active = words.length > 0, matchCount = 0;
      $$("[data-guide-topic]").forEach(function (topic) {
        var title = topic.querySelector("summary");
        var teaser = topic.querySelector("[data-guide-teaser]");
        var copy = topic.querySelector(".site-guide-copy");
        if (teaser) teaser.textContent = teaserFor(topic);
        var corpus = [title && title.textContent, copy && copy.textContent, topic.textContent,
          topic.getAttribute("data-guide-keywords")].join(" ");
        var normalized = guideSearchNormalize(corpus);
        var matches = !active || words.every(function (word) { return normalized.indexOf(word) > -1; });
        var cards = topic.querySelectorAll("[data-guide-category]");
        if (cards.length) {
          var matchedCards = 0;
          Array.prototype.forEach.call(cards, function (card) {
            var cardText = guideSearchNormalize(card.textContent + " " + layerName(card.getAttribute("data-guide-category"), true));
            var cardMatches = !active || words.every(function (word) { return cardText.indexOf(word) > -1; });
            card.hidden = active && !cardMatches;
            if (cardMatches) matchedCards++;
          });
          var titleText = guideSearchNormalize((title && title.textContent || "") + " " + (copy && copy.textContent || ""));
          if (active && !matchedCards && words.every(function (word) { return titleText.indexOf(word) > -1; })) {
            Array.prototype.forEach.call(cards, function (card) { card.hidden = false; });
          }
          var groups = topic.querySelectorAll(".site-guide-category-group");
          if (groups.length) Array.prototype.forEach.call(groups, function (group) {
            var next = group.nextElementSibling, hasVisible = false;
            while (next && !next.classList.contains("site-guide-category-group")) {
              if (next.matches("[data-guide-category]") && !next.hidden) hasVisible = true;
              next = next.nextElementSibling;
            }
            group.hidden = !hasVisible;
          });
        }
        topic.hidden = !matches;
        if (matches) matchCount++;
      });
      if (shortcuts) shortcuts.hidden = active;
      if (topicsHeading) topicsHeading.textContent = t(active ? "guide_results_heading" : "guide_topics_title");
      var topicsIntro = $(".site-guide-topics-heading p");
      if (topicsIntro) topicsIntro.hidden = active;
      if (status) {
        status.hidden = !active;
        status.textContent = active ? t("guide_results_count").replace("{count}", fmtNum(matchCount)) : "";
      }
      if (noResults) noResults.hidden = !active || matchCount > 0;
      if (clear) clear.hidden = !String(raw).length;
    }
    function openTopic(key) {
      var topic = $("[data-guide-topic='" + String(key).replace(/[^a-z0-9-]/gi, "") + "']");
      if (!topic) return;
      if (search && search.value) { search.value = ""; updateGuideSearch(); }
      topic.open = true;
      var summary = topic.querySelector("summary");
      if (summary) {
        setTimeout(function () {
          try { summary.focus({ preventScroll: true }); } catch (e) { summary.focus(); }
          topic.scrollIntoView({ behavior: window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
        }, 0);
      }
    }
    function runGuideCommand(command) {
      if (dialog.open) dialog.close();
      setTimeout(function () {
        if (command === "map-search") {
          var mapTab = $(".tab[data-view='map']"); if (mapTab) mapTab.click();
          openSide(true);
        } else if (command === "report") {
          var reportTrigger = $("#reportBtn"); if (reportTrigger) reportTrigger.click();
        }
      }, 0);
    }
    function refreshGuide() {
      $$("[data-guide-icon]").forEach(function (node) { node.innerHTML = guideIconMarkup(node.getAttribute("data-guide-icon")); });
      renderGuideVisuals();
      updateGuideSearch();
    }
    refreshSiteGuideUI = refreshGuide;
    refreshGuide();

    trigger.addEventListener("click", function () {
      if (dialog.open) return;
      dialog.showModal();
      trigger.setAttribute("aria-expanded", "true");
      if (search) setTimeout(function () { if (dialog.open) search.focus({ preventScroll: true }); }, 0);
    });
    close.addEventListener("click", function () { if (dialog.open) dialog.close(); });
    if (search) search.addEventListener("input", updateGuideSearch);
    if (clear) clear.addEventListener("click", function () {
      if (search) { search.value = ""; updateGuideSearch(); search.focus(); }
    });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog && dialog.open) { dialog.close(); return; }
      var opener = event.target.closest && event.target.closest("[data-guide-open-topic]");
      if (opener) { event.preventDefault(); openTopic(opener.getAttribute("data-guide-open-topic")); return; }
      var command = event.target.closest && event.target.closest("[data-guide-command]");
      if (command) { event.preventDefault(); runGuideCommand(command.getAttribute("data-guide-command")); }
    });
    dialog.addEventListener("keydown", function (event) { event.stopPropagation(); });
    dialog.addEventListener("close", function () {
      trigger.setAttribute("aria-expanded", "false");
      if (trigger.isConnected) {
        try { trigger.focus({ preventScroll: true }); } catch (e) { trigger.focus(); }
      }
    });
  }
  bindSiteGuide();



  // Older visitors may still have the retired third style in localStorage.
  // Map it to the original second (sunny/light) style; never substitute Voyager.
  var savedMapStyle = localStorage.getItem("orbita_map_style");
  var MAP_STYLE = (savedMapStyle === "dark" || savedMapStyle === "sunny")
    ? savedMapStyle : (THEME === "light" ? "sunny" : "dark");
  THEME = MAP_STYLE === "dark" ? "navy" : "light";
  document.documentElement.setAttribute("data-theme", THEME);
  if (savedMapStyle !== MAP_STYLE) {
    try { localStorage.setItem("orbita_map_style", MAP_STYLE); } catch (e) {}
  }

  function bindReportForm() {
    var trigger = $("#reportBtn"), dialog = $("#reportDialog"), close = $("#reportClose");
    var cancel = $("#reportCancel"), form = $("#reportForm"), status = $("#reportStatus");
    var submit = $("#reportSubmit"), bugFields = $("#reportBugFields"), dataFields = $("#reportDataFields");
    var pageField = $("#reportPage"), recordField = $("#reportRecord");
    if (!trigger || !dialog || !close || !cancel || !form || !status || !submit || !bugFields || !dataFields || typeof dialog.showModal !== "function") return;

    function setStatus(key, tone, id) {
      if (!key) {
        status.textContent = "";
        status.removeAttribute("data-tone");
        return;
      }
      var message = t(key);
      if (id) message = message.replace("{id}", id);
      else message = message.replace(/\s*[:：]\s*\{id\}/, "");
      status.textContent = message;
      if (tone) status.setAttribute("data-tone", tone);
      else status.removeAttribute("data-tone");
    }

    function setType() {
      var selected = form.querySelector('input[name="type"]:checked');
      var isData = !!(selected && selected.value === "data");
      bugFields.disabled = isData;
      bugFields.hidden = isData;
      dataFields.disabled = !isData;
      dataFields.hidden = !isData;
    }

    function setPageContext() {
      if (pageField) pageField.value = window.location.pathname || "/";
      if (recordField && !recordField.value.trim()) {
        var visibleTitle = document.querySelector("#detail.open .d-title");
        if (visibleTitle) recordField.value = visibleTitle.textContent.trim().slice(0, 180);
      }
    }

    function openDialog() {
      if (dialog.open) return;
      setPageContext();
      setType();
      setStatus("");
      dialog.showModal();
      trigger.setAttribute("aria-expanded", "true");
      var summary = $("#reportSummary");
      if (summary) {
        try { summary.focus({ preventScroll: true }); } catch (e) { summary.focus(); }
      }
    }

    trigger.addEventListener("click", openDialog);
    close.addEventListener("click", function () { if (dialog.open) dialog.close(); });
    cancel.addEventListener("click", function () { if (dialog.open) dialog.close(); });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog && dialog.open) dialog.close();
    });
    dialog.addEventListener("keydown", function (event) { event.stopPropagation(); });
    dialog.addEventListener("close", function () {
      trigger.setAttribute("aria-expanded", "false");
      if (trigger.isConnected) {
        try { trigger.focus({ preventScroll: true }); } catch (e) { trigger.focus(); }
      }
    });

    form.addEventListener("change", function (event) {
      if (event.target && event.target.name === "type") setType();
      if (!submit.disabled) setStatus("");
    });
    form.addEventListener("input", function () {
      if (!submit.disabled) setStatus("");
    });
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (!form.reportValidity()) {
        setStatus("report_invalid", "error");
        return;
      }

      var endpoint = String(window.ORBITA_REPORT_API_URL || "").trim();
      if (!endpoint) {
        setStatus("report_unconfigured", "error");
        return;
      }
      try {
        var endpointUrl = new URL(endpoint);
        if (endpointUrl.protocol !== "https:") throw new Error("https_required");
      } catch (e) {
        setStatus("report_unconfigured", "error");
        return;
      }

      var data = new FormData(form);
      var payload = {
        type: data.get("type"),
        summary: data.get("summary"),
        page: data.get("page"),
        expected: data.get("expected"),
        actual: data.get("actual"),
        steps: data.get("steps"),
        record: data.get("record"),
        field: data.get("field"),
        currentValue: data.get("currentValue"),
        suggestedValue: data.get("suggestedValue"),
        sourceUrl: data.get("sourceUrl"),
        notes: data.get("notes"),
        contactEmail: data.get("contactEmail"),
        website: data.get("website"),
        lang: LANG
      };

      submit.disabled = true;
      form.setAttribute("aria-busy", "true");
      setStatus("report_sending", "");
      try {
        var response = await fetch(endpoint, {
          method: "POST",
          mode: "cors",
          credentials: "omit",
          cache: "no-store",
          redirect: "error",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        var result = await response.json().catch(function () { return null; });
        if (!response.ok || !result || result.ok !== true) {
          var code = result && result.error;
          if (code === "not_configured") setStatus("report_unconfigured", "error");
          else if (code === "rate_limited") setStatus("report_rate_limited", "error");
          else if (code === "invalid_report") setStatus("report_invalid", "error");
          else if (response.status === 502 || response.status === 503) setStatus("report_unavailable", "error");
          else setStatus("report_error", "error");
          return;
        }

        var reportId = typeof result.id === "string" ? result.id : "";
        form.reset();
        setType();
        setPageContext();
        setStatus("report_success", "success", reportId);
      } catch (e) {
        setStatus("report_error", "error");
      } finally {
        submit.disabled = false;
        form.removeAttribute("aria-busy");
      }
    });

    setType();
    setPageContext();
  }
  bindReportForm();
  // While a style switch is in flight this holds the provider the visitor was just looking at.
  // If the new provider fails to deliver, we return to it instead of dropping to the local map.
  var switchRevertTarget = "";
  function revertFailedStyleSwitch(reason) {
    var target = switchRevertTarget; switchRevertTarget = "";
    MAP_STYLE = target;
    THEME = MAP_STYLE === "dark" ? "navy" : "light";
    try { localStorage.setItem("orbita_map_style", MAP_STYLE); if (!KB_EMBEDDED_DOSSIER) localStorage.setItem("orbita_theme", THEME); } catch (e) {}
    document.documentElement.setAttribute("data-theme", THEME);
    var chip = $("#mapStyleChip"), lbl = chip && chip.querySelector(".lb");
    if (lbl) lbl.textContent = t("style_" + MAP_STYLE);
    console.warn("[keyban-basemap] switch failed (" + reason + "); keeping previous online map");
    var status = document.getElementById("mapStatus");
    if (status) {
      status.textContent = LANG === "fa" ? "نقشهٔ جدید در دسترس نبود؛ نقشهٔ قبلی حفظ شد." :
        LANG === "ar" ? "تعذّر تحميل الخريطة الجديدة؛ تم الاحتفاظ بالخريطة السابقة." : "The new map is unavailable; the previous map was kept.";
      status.style.display = "block";
      setTimeout(function () { if (status.textContent && splashMapStyleReady) status.style.display = "none"; }, 4500);
    }
    cancelBasemapRetry(true); automaticBasemapFallback = false; basemapFailureReason = "";
    applyMapStyle();
  }
  function cycleMapStyle() {
    if (map && BASEMODE === "online" && activeMapStyleMode === "online" && splashMapStyleReady) switchRevertTarget = MAP_STYLE;
    // Switch to the actual original provider, not a recolored map.
    MAP_STYLE = MAP_STYLE === "dark" ? "sunny" : "dark";

    THEME = MAP_STYLE === "dark" ? "navy" : "light";
    localStorage.setItem("orbita_map_style", MAP_STYLE);
    localStorage.setItem("orbita_theme", THEME);
    document.documentElement.setAttribute("data-theme", THEME);

    var sc = $("#mapStyleChip");
    if (sc) {
      var lbl = sc.querySelector(".lb");
      if (lbl) lbl.textContent = t("style_" + MAP_STYLE);
    }
    if (map) {
      if (BASEMODE === "offline") {
        applyBasemapPalette();
        if (automaticBasemapFallback) retryOriginalBasemap(true);
        else if (activeMapStyleMode !== "offline") applyMapStyle();
      }
      else applyMapStyle();
    }
  }
  on("#themeBtn", "click", cycleMapStyle);
  on("#themeBtn", "pointerenter", warmProviderOnIntent);
  on("#themeBtn", "focus", warmProviderOnIntent);
  // Map is the only top-level view. Retain its tab for accessible map navigation.
  $$(".tab").forEach(function (b) {
    b.onclick = function () {
      if (b.dataset.view !== "map") return;
      if (map) setTimeout(function () { map.resize(); }, 60);
    };
  });

  /* ================= map ================= */
  var previewHost = window.location && window.location.hostname || "";
  var embeddedPreview = false;
  try { embeddedPreview = window.self !== window.top; } catch (e) {}
  var IS_WORKSPACE_PREVIEW = /(^localhost$|^127\.0\.0\.1$|\.e2b\.app$)/i.test(previewHost) ||
    (window.location && window.location.port === "5173") || embeddedPreview;
  // Keep the primary online basemaps enabled in previews; failed online loads fall back to the local map.
  var BASEMODE = "online";
  var activeMapStyleMode = "", activeOfflineTheme = "", mapStyleRequestId = 0;
  // Manual local selection and transient provider failure are distinct states.
  var automaticBasemapFallback = false, manualBasemapSelection = false, basemapRetryTimer = 0, basemapRetryAttempt = 0;
  var basemapRetryDelays = [3000, 12000, 45000], basemapFailureReason = "";
  var basemapNotice = null;
  function cancelBasemapRetry(reset) {
    if(basemapRetryTimer){clearTimeout(basemapRetryTimer);basemapRetryTimer=0;}
    if(reset)basemapRetryAttempt=0;
  }
  function showBasemapRecoveryNotice() {
    // No extra DOM nodes or work on the normal healthy path.
    if(!automaticBasemapFallback && !manualBasemapSelection){if(basemapNotice){basemapNotice.remove();basemapNotice=null;}return;}
    if(!basemapNotice){
      basemapNotice=document.createElement("button");
      basemapNotice.type="button";basemapNotice.id="keybanBasemapRecovery";
      basemapNotice.setAttribute("aria-live","polite");
      basemapNotice.addEventListener("click",function(){if(BASEMODE==="offline"){if(manualBasemapSelection){manualBasemapSelection=false;automaticBasemapFallback=true;}retryOriginalBasemap(true);}});
      var host=document.getElementById("map");if(!host){basemapNotice=null;return;}
      host.appendChild(basemapNotice);
    }
    var retrying=BASEMODE==="online";
    basemapNotice.disabled=retrying;
    basemapNotice.textContent=LANG==="fa"?(retrying?"در حال بازیابی نقشه اصلی…":"نقشه محلی موقت · تلاش مجدد"):
      LANG==="ar"?(retrying?"جارٍ استعادة الخريطة…":"خريطة محلية مؤقتة · إعادة المحاولة"):
      (retrying?"Restoring original map…":"Temporary local map · Retry");
    if(manualBasemapSelection)basemapNotice.textContent=LANG==="fa"?"نقشه محلی · بازگشت به نقشه اصلی":LANG==="ar"?"خريطة محلية · الرجوع إلى الخريطة الأصلية":"Local map · Return to original map";
    basemapNotice.title=basemapFailureReason;
  }
  function scheduleBasemapRetry() {
    if(!automaticBasemapFallback || BASEMODE!=="offline" || basemapRetryTimer ||
        basemapRetryAttempt>=basemapRetryDelays.length || navigator.onLine===false || document.hidden)return;
    basemapRetryTimer=setTimeout(function(){
      basemapRetryTimer=0;
      if(!automaticBasemapFallback || BASEMODE!=="offline" || navigator.onLine===false || document.hidden)return;
      if(map && map.isMoving && map.isMoving()){
        // Yield to the user's camera interaction; no background style swaps mid-pan.
        scheduleBasemapRetry();return;
      }
      retryOriginalBasemap(false);
    },basemapRetryDelays[basemapRetryAttempt]);
  }
  function retryOriginalBasemap(userInitiated) {
    if(!map || !automaticBasemapFallback || BASEMODE!=="offline")return;
    cancelBasemapRetry(userInitiated);
    basemapRetryAttempt++;
    // Every retry walks the whole provider chain again from the preferred provider.
    var retryStyle=MAP_STYLE==="sunny"?"sunny":"dark";
    providerIndex[retryStyle]=0;providerTried[retryStyle]={};providerLatency[retryStyle]={};
    // Only on a repeated failure, refresh possibly stale provider metadata.
    if(basemapRetryAttempt===2)invalidateProviderStyle(onlineStyleUrl());
    BASEMODE="online";
    showBasemapRecoveryNotice();
    applyMapStyle(!userInitiated);
  }
  function onBasemapRendered(mode){
    if(mode==="online"){cancelPrimaryProbe();cancelSecondaryProbe();saveProviderPref();}
    if(mode==="online" && automaticBasemapFallback){
      automaticBasemapFallback=false;cancelBasemapRetry(true);
      basemapFailureReason="";
      try{localStorage.setItem("orbita_base","online");}catch(e){}
      var bb=$("#baseBtn");if(bb&&bb.querySelector("span"))bb.querySelector("span").textContent=t("base_online");
      showBasemapRecoveryNotice();
      prewarmAlternateMapStyle();
    }else if(mode==="offline" && automaticBasemapFallback){showBasemapRecoveryNotice();scheduleBasemapRetry();}
  }
  window.addEventListener("online",function(){if(automaticBasemapFallback && BASEMODE==="offline"){cancelBasemapRetry(true);scheduleBasemapRetry();}});
  document.addEventListener("visibilitychange",function(){if(!document.hidden && automaticBasemapFallback && BASEMODE==="offline")scheduleBasemapRetry();});
  // Published read-only integration state for the optional K4 basemap control.
  // Counting arbitrary sources is unsafe: the offline map also receives marker GeoJSON sources.
  window.RASPEHR_BASEMAP_STATE = { mode: "", transitioning: true };
  // A generation represents the style currently installed in MapLibre, not a
  // still-pending style JSON fetch. Async image/layer jobs must match it.
  var mapStyleGeneration = 0, mapStyleTransitionPending = false, lastOnlineTileAt = 0;
  // While true the country source is deferred until its shared request finishes,
  // or the cold-start placeholder is awaiting the real style.
  var suppressCountryInteractionBootstrap = false;
  var mapStyleWatchdogTimer = 0, mapOverlayRepairTimer = 0;
  localStorage.setItem("orbita_base", "online");

  // Style-layer maxzoom is exclusive; 4.001 keeps coral hover visible through zoom 4.0.
  var COUNTRY_HOVER_MAX_ZOOM = 4.001;
  var COUNTRY_OVERLAY_SOURCE = "orbita-country-interaction";
  var COUNTRY_GEOJSON_URL = "assets/geo/countries_simplified.json?v=" + (window.ORBITA_V || "1");
  // Every style install (offline, online, the offline->online upgrade, a later basemap
  // toggle, theme switch or language switch that rebuilds the style) used to reference
  // this same ~1.5MB file by URL, and because style installs always replace sources from
  // scratch (installMapStyle uses diff:false), the browser re-fetched the whole file over
  // the network every single time instead of reusing what it had just downloaded. We fetch
  // and parse it ourselves once the first style has actually loaded, then hand the already-
  // parsed object (not a URL) to every later style, so only the very first install still
  // needs a real network fetch for it.
  var countryGeoJsonData = null, countryGeoJsonPromise = null;
  function countrySourceData() {
    return countryGeoJsonData || COUNTRY_GEOJSON_URL;
  }
  // Returns the (possibly already in-flight) promise for the parsed country GeoJSON.
  // Deliberately the ONLY place in the app that issues this fetch: any code path that
  // needs the real country-boundary data must await this promise and then read
  // countrySourceData(), rather than building a style with the raw URL and letting
  // MapLibre fetch it independently - two concurrent fetches of the same ~1.5MB file
  // is exactly the duplicate-download bug this caching layer exists to eliminate.
  function cacheCountryGeoJsonInBackground() {
    if (countryGeoJsonPromise) return countryGeoJsonPromise;
    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timeout = setTimeout(function(){if(controller)controller.abort();},8000);
    countryGeoJsonPromise = fetch(COUNTRY_GEOJSON_URL,controller?{signal:controller.signal,priority:"low"}:undefined)
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) { countryGeoJsonData = j; return j; })
      .catch(function (e) {
        console.warn("country geojson cache:", e);
        countryGeoJsonPromise = null; // allow a retry on the next call
        return null;
      }).finally(function(){clearTimeout(timeout);});
    return countryGeoJsonPromise;
  }
  // Start fetching immediately (in parallel with map/style setup below), so by the time
  // the online style upgrade needs the data a moment later, it is already cached or
  // nearly done - instead of racing MapLibre's own fetch of the same URL.
  if (!window.RASPEHR_PROFILE_EMBEDDED) cacheCountryGeoJsonInBackground();

  function offlineStyle(skipCountryLayer) {
    var dark = THEME === "navy";
    // When this style is only a split-second placeholder shown while the real online
    // style loads (the "smart start" path below, for a visitor with no cached online
    // style yet), it does not need the ~1.5MB country-boundary GeoJSON at all: the
    // upgrade to the online style (which does carry that layer) fires within two
    // animation frames of this style's own load, so fetching that same file twice in a
    // row bought nothing but doubled network cost. Genuine persistent offline-mode
    // installs (no internet, or the visitor explicitly chose offline) still pass no
    // argument here and get the full interactive country layer as before.
    if (skipCountryLayer) {
      return {
        version: 8,
        sources: {},
        layers: [
          { id: "ocean", type: "background",
            paint: { "background-color": dark ? "#08131f" : "#dbe7f3" } }
        ]
      };
    }
    return {
      version: 8,
      sources: {
        // A topology-aware compact GeoJSON supplies offline drawing and country interaction geometry.
        [COUNTRY_OVERLAY_SOURCE]: {
          type: "geojson",
          data: countrySourceData(),
          promoteId: "NAME",
          tolerance: 1.5,
          maxzoom: 7
        }
      },
      layers: [
        { id: "ocean", type: "background",
          paint: { "background-color": dark ? "#08131f" : "#dbe7f3" } },
        { id: "country-fill", type: "fill", source: COUNTRY_OVERLAY_SOURCE,
          paint: { "fill-color": dark ? "#16283d" : "#f7fafc", "fill-opacity": 1 } },
        { id: "country-line", type: "line", source: COUNTRY_OVERLAY_SOURCE,
          paint: { "line-color": dark ? "#1e3854" : "#b9c9dc", "line-width": 0.35, "line-opacity": 0.45 } },
      ]
    };
  }

  var COUNTRY_HIT_LAYER = "orbita-country-hit";
  var COUNTRY_HOVER_LAYER = "orbita-country-hover";
  var COUNTRY_SELECT_OUTLINE_LAYER = "orbita-country-select-outline";
  // Hover/selection colours stay clear of every basemap (CARTO/Jawg/Keyban replica/VersaTiles water,
  // land and park colours) and of the pins: a deep teal-green with a bright rim on dark maps, a
  // deeper teal with a dark rim on light maps. Selection is gold.
  function countryHoverPalette(dark) {
    return dark
      ? { fill: "#22d3a6", fillOp: 0.34, rim: "#8ff7e0", glow: "#22d3a6", shadow: "#000000", shadowOp: 0.5, shift: [2, 3], sel: "#ebb40f" }
      : { fill: "#0b8f83", fillOp: 0.38, rim: "#06675f", glow: "#0b8f83", shadow: "#0a2832", shadowOp: 0.28, shift: [3, 4], sel: "#b8860b" };
  }
  var COUNTRY_HOVER_COLOR = "#22d3a6";
  var COUNTRY_SELECTED_OUTLINE = "#ebb40f";
  var selectedCountryName = "", hoveredCountryName = "";
  var installingCountryLayers = false, countryFeatureStateNeedsSync = true;
  var countryInteractionEventLayer = "", countryHoverFrame = 0, pendingHoveredCountryName = "";
  var pendingCountryFeatureStates = Object.create(null), countryCanvasExitBound = false;

  function countryInteractionSourceId() {
    if (!map) return "";
    if (map.getSource(COUNTRY_OVERLAY_SOURCE)) return COUNTRY_OVERLAY_SOURCE;
    if (map.getSource("countries")) return "countries";
    return "";
  }
  function queueCountryFeatureState(name, stateName, enabled) {
    if (!name) return;
    if (!pendingCountryFeatureStates[name]) pendingCountryFeatureStates[name] = {};
    pendingCountryFeatureStates[name][stateName] = !!enabled;
    countryFeatureStateNeedsSync = true;
  }
  function clearPendingCountryFeatureState(name, stateName) {
    var states = pendingCountryFeatureStates[name];
    if (!states) return;
    delete states[stateName];
    if (!Object.keys(states).length) delete pendingCountryFeatureStates[name];
  }
  function setCountryFeatureState(name, stateName, enabled) {
    if (!map || !name) return;
    var source = countryInteractionSourceId();
    if (!source) { queueCountryFeatureState(name, stateName, enabled); return; }
    try {
      if (map.isSourceLoaded && !map.isSourceLoaded(source)) {
        queueCountryFeatureState(name, stateName, enabled);
        return;
      }
      var state = {}; state[stateName] = !!enabled;
      map.setFeatureState({ source: source, id: name }, state);
      clearPendingCountryFeatureState(name, stateName);
    } catch (e) { queueCountryFeatureState(name, stateName, enabled); }
  }
  function syncCountryFeatureStates() {
    if (!map || !countryFeatureStateNeedsSync) return;
    var source = countryInteractionSourceId();
    if (!source) return;
    try {
      if (map.isSourceLoaded && !map.isSourceLoaded(source)) return;
      Object.keys(pendingCountryFeatureStates).forEach(function (name) {
        map.setFeatureState({ source: source, id: name }, pendingCountryFeatureStates[name]);
      });
      if (hoveredCountryName) map.setFeatureState({ source: source, id: hoveredCountryName }, { hover: true });
      if (selectedCountryName) map.setFeatureState({ source: source, id: selectedCountryName }, { selected: true });
      pendingCountryFeatureStates = Object.create(null);
      countryFeatureStateNeedsSync = false;
    } catch (e) { countryFeatureStateNeedsSync = true; }
  }
  function setHoveredCountry(name) {
    name = name || "";
    if (name === hoveredCountryName) return;
    var previous = hoveredCountryName;
    hoveredCountryName = name;
    if (previous) setCountryFeatureState(previous, "hover", false);
    if (name) {
      setCountryFeatureState(name, "hover", true);
      // A single asynchronous lightweight request is shared by all hover/clicks.
      loadCountryProfileFastData();
    }
    updateCountryFocus();
  }
  function setSelectedCountry(name) {
    name = name || "";
    if (name === selectedCountryName) return;
    var previous = selectedCountryName;
    selectedCountryName = name;
    if (previous) setCountryFeatureState(previous, "selected", false);
    if (name) setCountryFeatureState(name, "selected", true);
    updateCountryFocus();
  }
  function countryRecordFromFeature(feature) {
    var props = feature && feature.properties || {};
    if (!props.NAME) return null;
    return {
      en: props.NAME,
      fa: props.NAME_FA || props.NAME,
      ar: props.NAME_AR || countryNameAr(props.NAME, props.ISO) || props.NAME,
      iso: props.ISO || null
    };
  }
  function syncMapCursor() {
    if (!map || !map.getCanvas()) return;
    map.getCanvas().style.cursor = (hoveredCountryName || pendingHoveredCountryName || markerHoverKey || pendingMarkerHoverKey) ? "pointer" : "";
  }
  // All mouse movements now pass through a single map-level resolver below.
  // Per-layer movement listeners caused country/marker race conditions.
  function countryLayerMouseEnter() { syncMapCursor(); }
  function clearCountryHoverState() {
    if (countryHoverFrame) cancelAnimationFrame(countryHoverFrame);
    countryHoverFrame = 0; pendingHoveredCountryName = "";
    setHoveredCountry("");
    syncMapCursor();
  }
  function countryLayerMouseMove(e) {
    if (markerHoverKey || pendingMarkerHoverKey) {
      if (hoveredCountryName || countryHoverFrame || pendingHoveredCountryName) clearCountryHoverState();
      return;
    }
    if (map && map.getZoom() >= COUNTRY_HOVER_MAX_ZOOM) {
      clearCountryHoverState();
      return;
    }
    var feature = e && e.features && e.features[0];
    var props = feature && feature.properties || {};
    pendingHoveredCountryName = props.NAME || "";
    if (countryHoverFrame) return;
    countryHoverFrame = requestAnimationFrame(function () {
      countryHoverFrame = 0;
      setHoveredCountry(pendingHoveredCountryName);
    });
  }
  function countryLayerMouseLeave() {
    clearCountryHoverState();
    syncMapCursor();
  }
  function clearMapInteractionHover() {
    clearCountryHoverState();
    clearMarkerHoverState();
    if (map && map.getCanvas()) { map.getCanvas().removeAttribute("title"); map.getCanvas().style.cursor = ""; }
  }
  function bindCountryCanvasExit() {
    if (!map || countryCanvasExitBound) return;
    var canvas = map.getCanvas();
    if (!canvas) return;
    canvas.addEventListener("pointerleave", clearMapInteractionHover);
    window.addEventListener("blur", clearMapInteractionHover);
    countryCanvasExitBound = true;
  }
  function countryRecordFromSpatialMatch(match) {
    if (!match) return null;
    return {
      en: match.country_en, fa: match.country_fa,
      ar: match.country_ar || countryNameAr(match.country_en, match.country_iso) || match.country_en,
      iso: match.country_iso || null
    };
  }
  function unbindCountryInteractionEvents() {
    // Only the layer reference changes on style reload. Map-level hover stays bound once.
    countryInteractionEventLayer = "";
  }
  function bindCountryInteractionEvents(layerId) {
    if (!map || !layerId) return;
    countryInteractionEventLayer = layerId;
  }
  function handleCountryMapClick(e) {
    if (!map || !e) return;
    if (handleMarkerMapClick(e)) return;
    var record = null, sourceId = countryInteractionSourceId();
    if (countryInteractionEventLayer && e.point) {
      try {
        var hits = map.queryRenderedFeatures(e.point, { layers: [countryInteractionEventLayer] });
        record = countryRecordFromFeature(hits[0]);
      } catch (err) {}
    }
    var sourceReady = false;
    try { sourceReady = !!sourceId && (!map.isSourceLoaded || map.isSourceLoaded(sourceId)); } catch (err) {}
    if (!record && e.lngLat && (!countryInteractionEventLayer || !sourceReady)) {
      record = countryRecordFromSpatialMatch(getCountryAtLngLat(e.lngLat.lng, e.lngLat.lat));
    }
    // Antarctica is a geographical region, not a sovereign country dossier.
    // Keep the landmass visible while suppressing independent-country selection.
    if (!record || record.iso === "AQ" || record.en === "Antarctica") { setSelectedCountry(""); return; }
    clearMarkerHoverState();
    setSelectedCountry(record.en);
    openDetail({
      kind: "country", cat: "country",
      country_en: record.en, country_fa: record.fa, country_ar: record.ar, country_iso: record.iso
    });
  }
  function resetCountryInteractionStyleState() {
    unbindCountryInteractionEvents();
    clearCountryHoverState();
    clearMarkerHoverState();
    countryFeatureStateNeedsSync = true;
  }
  function ensureCountryInteractionLayers(force) {
    if (!map || installingCountryLayers || suppressCountryInteractionBootstrap) return;
    try { if (!force && map.isStyleLoaded && !map.isStyleLoaded()) return; } catch (e) { return; }
    if (map.getSource(COUNTRY_OVERLAY_SOURCE) && map.getLayer("country-fill")) {
      bindCountryInteractionEvents("country-fill");
      syncCountryFeatureStates();
      ensureCountryFocusLayers();
      return;
    }
    installingCountryLayers = true;
    try {
      if (!map.getSource(COUNTRY_OVERLAY_SOURCE)) {
        map.addSource(COUNTRY_OVERLAY_SOURCE, {
          type: "geojson",
          data: countrySourceData(),
          promoteId: "NAME",
          // The compact source retains all country IDs and feature properties for hit testing and feature states.
          // GeoJSON-VT still simplifies each rendered tile in screen space.
          tolerance: 1.5,
          maxzoom: 7
        });
      }
      // Online providers own every visible basemap tile. An opaque local
      // polygon underlay with different colors/geometry leaks through while
      // parent tiles are being requested on zoom-out. Keep local country
      // geometry solely for hit-testing/hover/selection; the offline style
      // remains a separate, complete fallback.
      var layers = (map.getStyle() || {}).layers || [], beforeId = null;
      for (var i = 0; i < layers.length; i++) {
        if (layers[i].type === "symbol") { beforeId = layers[i].id; break; }
      }
      function addInteractionLayer(layer) {
        if (map.getLayer(layer.id)) return;
        if (beforeId) map.addLayer(layer, beforeId);
        else map.addLayer(layer);
      }
      // v51: opacity exactly 0 — MapLibre skips drawing it (no world-wide fill every frame) while
      // queryRenderedFeatures still hit-tests it for hover and click.
      addInteractionLayer({ id: COUNTRY_HIT_LAYER, type: "fill", source: COUNTRY_OVERLAY_SOURCE,
        paint: { "fill-color": "#000000", "fill-opacity": 0 } });
    } catch (e) {
      console.warn("country interaction layers:", e && e.message || e);
    } finally {
      installingCountryLayers = false;
    }
    if (map.getLayer(COUNTRY_HIT_LAYER)) bindCountryInteractionEvents(COUNTRY_HIT_LAYER);
    syncCountryFeatureStates();
    ensureCountryFocusLayers();
  }
  // ---- country focus (hover lift + selection) ----------------------------------------------
  // The hovered/selected country is drawn from a tiny GeoJSON source holding just those one or two
  // polygons. Drawing them as feature-state layers on the full country source meant every border
  // of the world was tessellated (worker) and rasterised (GPU) at opacity 0 on every frame and every
  // zoom level, which competed with basemap tiles during zoom-outs.
  var COUNTRY_FOCUS_SOURCE = "orbita-country-focus", countryFeatureIndex = null, countryFocusKey = "", countryFocusFrame = 0;
  function countryFeatureByName(nameKey) {
    if (!nameKey || !countryGeoJsonData || !countryGeoJsonData.features) return null;
    if (!countryFeatureIndex || countryFeatureIndex.data !== countryGeoJsonData) {
      countryFeatureIndex = { data: countryGeoJsonData, byName: Object.create(null) };
      countryGeoJsonData.features.forEach(function (f) {
        var n = f && f.properties && f.properties.NAME;
        if (n && f.geometry && !countryFeatureIndex.byName[n]) countryFeatureIndex.byName[n] = f;
      });
    }
    return countryFeatureIndex.byName[nameKey] || null;
  }
  function countryFocusLiftName() {
    // Touch screens have no hover: the selected country gets the lift instead.
    return hoveredCountryName || (mobileView() ? selectedCountryName : "");
  }
  function countryFocusData() {
    var feats = [], lift = countryFeatureByName(countryFocusLiftName()), sel = countryFeatureByName(selectedCountryName);
    if (lift) feats.push({ type: "Feature", properties: { r: "h" }, geometry: lift.geometry });
    if (sel) feats.push({ type: "Feature", properties: { r: "s" }, geometry: sel.geometry });
    return { type: "FeatureCollection", features: feats };
  }
  function ensureCountryFocusLayers() {
    if (!map || !map.getStyle() || map.getSource(COUNTRY_FOCUS_SOURCE)) return;
    try {
      var hp = countryHoverPalette(currentStyleKey() === "dark"), layers = map.getStyle().layers || [], beforeId;
      for (var i = 0; i < layers.length; i++) if (layers[i].type === "symbol" && !/^orbita-/.test(layers[i].id)) { beforeId = layers[i].id; break; }
      var first = layers.find(function (l) { return /^orbita-data-/.test(l.id); });
      if (first) beforeId = first.id;   // always below the pins
      countryFocusKey = countryFocusLiftName() + "|" + selectedCountryName;
      map.addSource(COUNTRY_FOCUS_SOURCE, { type: "geojson", data: countryFocusData(), tolerance: 0.6, maxzoom: 7 });
      var lift = ["==", ["get", "r"], "h"], sel = ["==", ["get", "r"], "s"];
      [{ id: COUNTRY_HOVER_LAYER + "-shadow", type: "fill", filter: lift, maxzoom: COUNTRY_HOVER_MAX_ZOOM,
         paint: { "fill-color": hp.shadow, "fill-opacity": hp.shadowOp, "fill-translate": hp.shift } },
       { id: COUNTRY_HOVER_LAYER, type: "fill", filter: lift, maxzoom: COUNTRY_HOVER_MAX_ZOOM,
         paint: { "fill-color": hp.fill, "fill-opacity": hp.fillOp } },
       { id: COUNTRY_HOVER_LAYER + "-glow", type: "line", filter: lift, maxzoom: COUNTRY_HOVER_MAX_ZOOM,
         paint: { "line-color": hp.glow, "line-width": 7, "line-blur": 5, "line-opacity": 0.5 } },
       { id: COUNTRY_HOVER_LAYER + "-rim", type: "line", filter: lift, maxzoom: COUNTRY_HOVER_MAX_ZOOM,
         paint: { "line-color": hp.rim, "line-width": 2.4 } },
       { id: COUNTRY_SELECT_OUTLINE_LAYER, type: "line", filter: sel,
         paint: { "line-color": hp.sel, "line-width": 2.6 } }
      ].forEach(function (l) {
        l.source = COUNTRY_FOCUS_SOURCE;
        if (!map.getLayer(l.id)) { if (beforeId) map.addLayer(l, beforeId); else map.addLayer(l); }
      });
    } catch (e) { console.warn("country focus layers:", e && e.message || e); }
  }
  function updateCountryFocus() {
    if (countryFocusFrame) return;
    countryFocusFrame = requestAnimationFrame(function () {
      countryFocusFrame = 0;
      if (!map) return;
      var key = countryFocusLiftName() + "|" + selectedCountryName;
      if (key === countryFocusKey) return;
      var src = map.getSource(COUNTRY_FOCUS_SOURCE);
      if (!src) { ensureCountryFocusLayers(); return; }
      countryFocusKey = key;
      try { src.setData(countryFocusData()); } catch (e) {}
    });
  }

  // Basemap providers, in order, for each map style (agreed design, 2026-12-22):
  //  1. The original provider (CARTO Dark Matter / Jawg Sunny). Field tests showed both load
  //     within ~6 s on fixed-line (modem) internet but are unreachable on Iranian mobile data.
  //  2. Keyban's own replica of that design (assets/geo/keyban-alt/*.json): the same colours,
  //     widths and fonts drawn from OpenFreeMap data, which mobile data does reach. Its fonts
  //     and icons are served from this site, so nothing else blocked is involved.
  //  3. VersaTiles' stock style as a last online resort, then the local map.
  // The original provider gets PRIMARY_PROBE_MS to deliver its first tile (or fails at once on
  // an explicit network error); the decision is remembered for PROVIDER_PREF_TTL.
  var ONLINE_DARK_URL = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";
  var ONLINE_SUNNY_URL = "assets/geo/jawg_sunny.json";
  var ALT_STYLE_VERSION = "1";
  var PROVIDER_CHAINS = {
    dark: [
      {key: "carto_dark", url: ONLINE_DARK_URL},
      {key: "keyban_alt_dark", url: "assets/geo/keyban-alt/dark.json?v=" + ALT_STYLE_VERSION},
      {key: "versatiles_eclipse", url: "https://tiles.versatiles.org/assets/styles/eclipse/style.json"}
    ],
    sunny: [
      {key: "jawg_sunny", url: ONLINE_SUNNY_URL},
      {key: "keyban_alt_sunny", url: "assets/geo/keyban-alt/sunny.json?v=" + ALT_STYLE_VERSION},
      {key: "versatiles_neutrino", url: "https://tiles.versatiles.org/assets/styles/neutrino/style.json"}
    ]
  };
  var PRIMARY_PROBE_MS = 7000, PRIMARY_PROBE_ERROR_LIMIT = 3;
  var PROVIDER_PREF_KEY = "keyban_provider_pref_v2", PROVIDER_PREF_TTL = 6 * 3600000, providerAdvanceGeneration = -1;
  // Index of the provider in use for each style. The remembered choice expires after a few
  // hours so the original provider is re-tested when the visitor's network may have changed.
  var providerIndex = {dark: 0, sunny: 0};
  try {
    var savedProviderPref = JSON.parse(localStorage.getItem(PROVIDER_PREF_KEY) || "null");
    if (savedProviderPref && Date.now() - savedProviderPref.ts < PROVIDER_PREF_TTL) {
      ["dark", "sunny"].forEach(function (s) {
        var i = savedProviderPref[s];
        if (typeof i === "number" && i >= 0 && i < PROVIDER_CHAINS[s].length) providerIndex[s] = i;
      });
    }
  } catch (e) {}
  function saveProviderPref() {
    // A style whose original provider answered well in this visit starts with it again next time.
    var pref = {ts: Date.now(), dark: primaryHealthy.dark ? 0 : providerIndex.dark, sunny: primaryHealthy.sunny ? 0 : providerIndex.sunny};
    try { localStorage.setItem(PROVIDER_PREF_KEY, JSON.stringify(pref)); } catch (e) {}
  }
  // ---- provider race ----------------------------------------------------------------------
  // The original provider always goes first. While it is being tried, every backup provider is
  // timed in the background (style + tile metadata + one real tile at the current view). When the
  // original one fails, the backup that answered FASTEST is installed (its style and first tile are
  // already in the browser cache by then); a backup that delivers no tile within its own budget
  // hands over to the next fastest, and only then to the local map.
  var providerLatency = {dark: {}, sunny: {}}, providerTried = {dark: {}, sunny: {}}, primaryHealthy = {dark: false, sunny: false};
  var SECONDARY_FIRST_TILE_MS = 6500, PROVIDER_TILE_TIMEOUT_MS = 6500;
  function timedTileFetch(url, ms) {
    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, ms);
    var opts = {mode: "cors", priority: "low"}; if (controller) opts.signal = controller.signal;
    return fetch(url, opts).then(function (r) { if (!r.ok) throw Error("HTTP " + r.status); return r.arrayBuffer(); })
      .finally(function () { clearTimeout(timer); });
  }
  function probeProviderLatency(style, idx) {
    var p = (PROVIDER_CHAINS[style] || [])[idx];
    if (!p) return Promise.resolve(Infinity);
    if (providerLatency[style][idx] !== undefined) return Promise.resolve(providerLatency[style][idx]);
    var key = style + ":" + idx;
    if (probeProviderLatency.pending[key]) return probeProviderLatency.pending[key];
    var t0 = Date.now();
    var job = fetchOnlineStyle(p.url, true).then(function (st) {
      var id = st && Object.keys(st.sources || {}).find(function (k) { return st.sources[k] && st.sources[k].type === "vector"; });
      if (!id) throw Error("no vector source");
      var src = st.sources[id];
      return loadVectorTileJSON(src).then(function (tj) { return tj ? Object.assign({}, tj, src.tileSize ? {tileSize: src.tileSize} : {}) : null; });
    }).then(function (src) {
      var c = map ? map.getCenter() : {lng: 20, lat: 25}, z = map ? map.getZoom() : 2;
      var urls = viewportTileURLs(src, c, z);
      if (!urls.length) throw Error("no tile url");
      return timedTileFetch(urls[0], PROVIDER_TILE_TIMEOUT_MS);
    }).then(function () { return Date.now() - t0; }, function () { return Infinity; })
      .then(function (ms) {
        providerLatency[style][idx] = ms;
        delete probeProviderLatency.pending[key];
        if (idx === 0 && ms < 3000) primaryHealthy[style] = true;
        return ms;
      });
    probeProviderLatency.pending[key] = job;
    return job;
  }
  probeProviderLatency.pending = Object.create(null);
  function raceBackupProviders(style) {
    var chain = PROVIDER_CHAINS[style] || [];
    for (var i = 1; i < chain.length; i++) if (!providerTried[style][i]) probeProviderLatency(style, i);
  }
  function providerCandidates(style) {
    var chain = PROVIDER_CHAINS[style] || [], cur = providerIndex[style] || 0, list = [];
    // A provider whose timed probe already failed (error or no tile within the probe time) is skipped:
    // waiting another full budget on it only delays the local map. Retries later reset these results.
    for (var i = 0; i < chain.length; i++) if (i !== cur && !providerTried[style][i] && providerLatency[style][i] !== Infinity) list.push(i);
    var rank = function (i) {
      var ms = providerLatency[style][i];
      if (ms === Infinity) return 3e7 + i;       // answered with an error / timed out: last
      if (i === 0) return 2e7;                    // original provider (only when starting on a backup)
      if (ms === undefined) return 1e7 + i;       // not measured yet: default order
      return ms;                                  // measured: fastest first
    };
    return list.sort(function (a, b) { return rank(a) - rank(b); });
  }
  // Resolves when at least one backup has a measured answer (or after maxWait), so a primary
  // timeout does not blindly pick a backup that is still being timed.
  function waitForBackupMeasurement(style, maxWait) {
    var started = Date.now();
    return new Promise(function (resolve) {
      (function check() {
        var c = providerCandidates(style).filter(function (i) { return i > 0; });
        var known = c.some(function (i) { return Number.isFinite(providerLatency[style][i]); });
        var allKnown = c.every(function (i) { return providerLatency[style][i] !== undefined; });
        if (known || allKnown || Date.now() - started >= maxWait) return resolve();
        setTimeout(check, 150);
      })();
    });
  }
  var secondaryProbeTimer = 0;
  function cancelSecondaryProbe() { if (secondaryProbeTimer) { clearTimeout(secondaryProbeTimer); secondaryProbeTimer = 0; } }
  function startSecondaryProbe() {
    cancelSecondaryProbe();
    if (onPrimaryProvider() || BASEMODE !== "online") return;
    var s = currentStyleKey(), idx = providerIndex[s];
    raceBackupProviders(s);
    if (!primaryHealthy[s] && providerLatency[s][0] === undefined) probeProviderLatency(s, 0);   // background re-check only
    secondaryProbeTimer = setTimeout(function () {
      secondaryProbeTimer = 0;
      if (currentStyleKey() !== s || providerIndex[s] !== idx || BASEMODE !== "online") return;
      if (lastOnlineTileAt && activeMapStyleMode === "online") return;   // it is delivering: let it finish
      useOfflineStyleFallback("secondary-probe-timeout");
    }, SECONDARY_FIRST_TILE_MS);
  }
  function currentStyleKey() { return MAP_STYLE === "sunny" ? "sunny" : "dark"; }
  function providerUrlFor(style) { var chain = PROVIDER_CHAINS[style] || PROVIDER_CHAINS.dark; return chain[providerIndex[style] || 0].url; }
  function onlineStyleUrl() { return providerUrlFor(currentStyleKey()); }
  function alternateStyleUrl() { return providerUrlFor(MAP_STYLE === "sunny" ? "dark" : "sunny"); }
  function providerKeyForUrl(url) {
    var key = "";
    ["dark", "sunny"].forEach(function (s) { PROVIDER_CHAINS[s].forEach(function (p) { if (p.url === url) key = p.key; }); });
    return key || "unknown";
  }
  function onPrimaryProvider() { return (providerIndex[currentStyleKey()] || 0) === 0; }
  // Move the current style to its next provider. Returns false when the chain is exhausted.
  function advanceProvider(reason) {
    var s = currentStyleKey(), chain = PROVIDER_CHAINS[s], cur = providerIndex[s] || 0;
    providerTried[s][cur] = true;
    var next = providerCandidates(s)[0];
    if (next === undefined) return false;
    console.warn("[keyban-basemap] " + chain[cur].key + " failed (" + reason + "); trying " + chain[next].key +
      (Number.isFinite(providerLatency[s][next]) ? " (answered in " + Math.round(providerLatency[s][next]) + " ms)" : ""));
    providerIndex[s] = next;
    // Persisted only once a provider has actually rendered (onBasemapRendered).
    return true;
  }
  // ---- primary-provider probe ------------------------------------------------------------
  // While the original provider is being tried, the replica's style and tile metadata are
  // fetched quietly so that a switch after the probe is immediate.
  var primaryProbeTimer = 0, primaryProbeErrors = 0, primaryProbeStyle = "";
  function startPrimaryProbe() {
    cancelPrimaryProbe();
    if (!onPrimaryProvider() || BASEMODE !== "online") return;
    primaryProbeErrors = 0; primaryProbeStyle = currentStyleKey();
    raceBackupProviders(primaryProbeStyle);
    primaryProbeTimer = setTimeout(function () {
      primaryProbeTimer = 0;
      var s = primaryProbeStyle;
      if (s !== currentStyleKey() || !onPrimaryProvider() || BASEMODE !== "online") return;
      if (lastOnlineTileAt && activeMapStyleMode === "online") return;   // delivered: never switch for slowness
      waitForBackupMeasurement(s, 2000).then(function () {
        if (s !== currentStyleKey() || !onPrimaryProvider() || BASEMODE !== "online") return;
        if (lastOnlineTileAt && activeMapStyleMode === "online") return;
        useOfflineStyleFallback("primary-probe-timeout");
      });
    }, PRIMARY_PROBE_MS);
  }
  function cancelPrimaryProbe() { if (primaryProbeTimer) { clearTimeout(primaryProbeTimer); primaryProbeTimer = 0; } }
  // Explicit network failures of the original provider before it has delivered any tile.
  function notePrimaryProbeError() {
    if (!primaryProbeTimer || !onPrimaryProvider() || lastOnlineTileAt) return false;
    if (++primaryProbeErrors < PRIMARY_PROBE_ERROR_LIMIT) return false;
    cancelPrimaryProbe();
    useOfflineStyleFallback("primary-network-error");
    return true;
  }
  var basemapPalette = [], basemapLabelLayers = [], basemapSourceIds = [], activePaletteTheme = "", activeBasemapLang = "", activeOnlineStyleUrl = "";
  // Keyban's replica styles read OpenMapTiles data, whose name_en can fall back to a non-Latin
  // name; they declare metadata "keyban:labelField":"latin" to prefer the Latin transliteration.
  var activeLabelMode = "";
  function localizedLabelField() {
    if (LANG === "ar") return ["coalesce", ["get","name_ar"], ["get","name:ar"], ["get","name_en"], ["get","name"]];
    return activeLabelMode === "latin" ? ["coalesce", ["get","name:en"], ["get","name:latin"], ["get","name_en"], ["get","name"]]
      : ["coalesce", ["get","name_en"], ["get","name"]];
  }
  function prepareBasemapStyle(style, mode) {
    activeLabelMode = (style.metadata && style.metadata["keyban:labelField"]) || "";
    basemapPalette=[]; basemapLabelLayers=[]; basemapSourceIds=Object.keys(style.sources||{});
    (style.layers || []).forEach(function(layer) {
      // Only local fallback colors may change in place. Never recolor CARTO or Jawg.
      if (mode === "offline") {
        var pair = {ocean:["background-color","#dbe7f3","#08131f"],
          "country-fill":["fill-color","#f7fafc","#16283d"],
          "country-line":["line-color","#b9c9dc","#1e3854"]}[layer.id];
        if (pair) basemapPalette.push({id:layer.id,prop:pair[0],light:pair[1],dark:pair[2]});
        return;
      }
      var field=layer.layout && layer.layout["text-field"];
      if (field!==undefined && /name/.test(JSON.stringify(field)) && !/housenumber/.test(JSON.stringify(field))) {
        basemapLabelLayers.push(layer.id); layer.layout["text-field"]=localizedLabelField();
      }
    });
    activePaletteTheme=THEME; activeBasemapLang=LANG;
    return style;
  }
  function applyBasemapPalette() {
    if (!map || mapStyleTransitionPending || activePaletteTheme===THEME) return;
    if (activeMapStyleMode === "offline") {
      basemapPalette.forEach(function(e){if(map.getLayer(e.id))try{map.setPaintProperty(e.id,e.prop,THEME==="navy"?e.dark:e.light);}catch(err){}});
      activeOfflineTheme=THEME;
      if (map.getContainer && map.getContainer()) {
        map.getContainer().style.backgroundColor=THEME==="navy"?"#08131f":"#dbe7f3";
      }
    }
    activePaletteTheme=THEME;
  }
  function applyBasemapLabelLanguage() {
    if (!map || mapStyleTransitionPending || activeBasemapLang===LANG) return;
    basemapLabelLayers.forEach(function(id){try{if(map.getLayer(id))map.setLayoutProperty(id,"text-field",localizedLabelField());}catch(e){}});
    activeBasemapLang=LANG;
  }
  var STYLE_CACHE=Object.create(null), styleFetchPromises=Object.create(null), styleRefreshRequired=Object.create(null);
  // v4: v3 entries cached CARTO/Jawg styles and would start the map on an unreachable provider.
  function styleStorageKey(url){return "keyban_provider_style_v4_"+providerKeyForUrl(url);}
  function invalidateProviderStyle(url){
    delete STYLE_CACHE[url];styleRefreshRequired[url]=true;
    try{localStorage.removeItem(styleStorageKey(url));if(url===ONLINE_SUNNY_URL)localStorage.removeItem("keyban_shared_style_v2");}catch(e){}
  }
  // Replica styles reference fonts/icons on this site with app-root-relative paths; MapLibre
  // needs absolute URLs. Resolved on every copy so a cached style keeps working after a move.
  var APP_BASE_URL = (document.baseURI || location.href).replace(/[?#].*$/, "").replace(/[^\/]*$/, "");
  function cloneStyle(style){
    if(!style)return null;
    var copy=JSON.parse(JSON.stringify(style));
    ["glyphs","sprite"].forEach(function(k){if(typeof copy[k]==="string" && /^assets\//.test(copy[k]))copy[k]=APP_BASE_URL+copy[k];});
    return copy;
  }
  function validProviderStyle(style){return !!(style && style.version===8 && Array.isArray(style.layers) && style.layers.some(function(l){return l.source;}) && Object.keys(style.sources||{}).length);}
  function cachedOnlineStyle(url) {
    url=url||onlineStyleUrl();
    if (!STYLE_CACHE[url]) try {
      var saved=JSON.parse(localStorage.getItem(styleStorageKey(url))||"null");
      if (saved && Date.now()-saved.ts<7*86400000 && validProviderStyle(saved.style)) STYLE_CACHE[url]=saved.style;
      // The former shared palette cache contains Jawg only, never use it for Dark Matter.
      if (!STYLE_CACHE[url] && url===ONLINE_SUNNY_URL) {
        saved=JSON.parse(localStorage.getItem("keyban_shared_style_v2")||"null");
        if(saved && Date.now()-saved.ts<7*86400000 && validProviderStyle(saved.style)) STYLE_CACHE[url]=saved.style;
      }
    } catch(e){}
    return cloneStyle(STYLE_CACHE[url]);
  }
  function fetchOnlineStyle(url, lowPriority) {
    url=url||onlineStyleUrl();
    var cached=styleRefreshRequired[url]?null:cachedOnlineStyle(url);
    if(cached) return Promise.resolve(cached);
    if(!styleFetchPromises[url]){
      var controller=typeof AbortController!=="undefined"?new AbortController():null;
      var timer=setTimeout(function(){if(controller)controller.abort();},12000);
      var options=controller?{signal:controller.signal}:{};
      if(lowPriority)options.priority="low";
      if(styleRefreshRequired[url])options.cache="reload";
      var fetchStyleOnce=function(){return fetch(url,options).then(function(r){if(!r.ok)throw Error("Style HTTP "+r.status);return r.json();});};
      // One quick retry covers a dropped connection; an aborted (timed-out) request is not retried.
      styleFetchPromises[url]=fetchStyleOnce().catch(function(err){
        if(controller&&controller.signal.aborted)throw err;
        return new Promise(function(res){setTimeout(res,350);}).then(fetchStyleOnce);
      })
        .then(function(style){
          if(!validProviderStyle(style))throw Error("Invalid provider style");
          STYLE_CACHE[url]=style;delete styleRefreshRequired[url];
          var persist=function(){try{localStorage.setItem(styleStorageKey(url),JSON.stringify({ts:Date.now(),style:style}));}catch(e){}};
          if(window.requestIdleCallback)requestIdleCallback(persist,{timeout:5000});else setTimeout(persist,0);
          return style;
        }).catch(function(){return null;}).finally(function(){clearTimeout(timer);delete styleFetchPromises[url];});
    }
    return styleFetchPromises[url].then(cloneStyle);
  }
  var alternatePrewarmed=Object.create(null), tileJSONCache=Object.create(null), intentWarmed=Object.create(null);
  function lowFetch(res){
    return fetch(res,{priority:"low",mode:"cors"}).then(function(r){return r.ok?r:null;}).catch(function(){return null;});
  }
  function loadVectorTileJSON(source){
    if(source.tiles && source.tiles.length)return Promise.resolve(source);
    if(!source.url || !/^https?:/.test(source.url))return Promise.resolve(null);
    if(!tileJSONCache[source.url])tileJSONCache[source.url]=lowFetch(source.url).then(function(r){return r?r.json():null;}).catch(function(){return null;}).then(function(data){if(!data)delete tileJSONCache[source.url];return data;});
    return tileJSONCache[source.url];
  }
  function viewportTileURLs(source,center,zoom){
    if(!source||!Array.isArray(source.tiles)||!source.tiles.length)return [];
    var z=Math.max(source.minzoom||0,Math.min(source.maxzoom==null?22:source.maxzoom,Math.floor(zoom+Math.log2(512/(source.tileSize||512)))));
    if(z<0||z>22)return [];
    var n=Math.pow(2,z),lng=Math.max(-179.9999,Math.min(179.9999,center.lng)),lat=Math.max(-85.0511,Math.min(85.0511,center.lat));
    var fx=(lng+180)/360*n,fy=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*n;
    var x=Math.floor(fx),y=Math.floor(fy),dx=fx-x<.5?-1:1,dy=fy-y<.5?-1:1;
    return [[x,y],[x+dx,y],[x,y+dy],[x+dx,y+dy]].filter(function(t){return t[0]>=0&&t[0]<n&&t[1]>=0&&t[1]<n;}).map(function(t){
      var template=source.tiles[(t[0]+t[1])%source.tiles.length],ty=source.scheme==="tms"?n-1-t[1]:t[1];
      if(typeof template!=="string"||!/^https:\/\//.test(template))return "";
      var url=template.replace(/\{z\}/g,z).replace(/\{x\}/g,t[0]).replace(/\{y\}/g,ty);
      return /[{}]/.test(url)?"":url;
    }).filter(Boolean);
  }
  // Warm metadata/sprite on idle. Tile requests are limited to four center-
  // viewport tiles on explicit switch intent; no offline/bulk tile storage.
  function prewarmAlternateMapStyle(){
    var url=alternateStyleUrl();
    if(alternatePrewarmed[url] || BASEMODE!=="online" || (navigator.connection && navigator.connection.saveData))return;
    alternatePrewarmed[url]=true;
    var run=function(){
      if(espashDeployment && map && ((map.isMoving && map.isMoving()) || (map.areTilesLoaded && !map.areTilesLoaded()))){
        delete alternatePrewarmed[url];return;
      }
      fetchOnlineStyle(url,true).then(function(style){
        if(!style){delete alternatePrewarmed[url];return;}
        var resources=[], sprite=style.sprite;
        if(typeof sprite==="string"){
          var suffix=(window.devicePixelRatio||1)>=1.5?"@2x":"";
          try{var u=new URL(sprite,new URL(url,document.baseURI));var j=new URL(u.href),p=new URL(u.href);j.pathname+=suffix+".json";p.pathname+=suffix+".png";resources.push(j.href,p.href);}catch(e){}
        }
        Object.keys(style.sources||{}).filter(function(id){return style.sources[id].type==="vector";}).slice(0,2).forEach(function(id){loadVectorTileJSON(style.sources[id]);});
        resources.forEach(function(res){lowFetch(res).then(function(r){if(r)return r.arrayBuffer();}).catch(function(){});});
        // Also park the few center-viewport tiles of the alternate provider in the HTTP cache while
        // the page is idle, so the first style switch does not start from a cold network.
        warmAlternateViewportTiles(url,style);
      });
    };
    if(window.requestIdleCallback)requestIdleCallback(run,{timeout:2500});else setTimeout(run,900);
  }
  var ancestorWarmed=Object.create(null), ancestorWarmCount=0, ancestorWarmTimer=0, ancestorWarmRetries=0, worldPyramidWarmed=Object.create(null);
  // The z0-z2 pyramid is only 21 tiles. Parked in the HTTP cache once per provider, a fast
  // zoom-out always finds its coarse tiles locally instead of waiting on the network.
  function warmWorldPyramid(){
    if(!map||BASEMODE!=="online"||activeMapStyleMode!=="online"||!splashMapStyleReady||mapStyleTransitionPending)return;
    if(navigator.connection&&(navigator.connection.saveData||/2g/.test(navigator.connection.effectiveType||"")))return;
    basemapSourceIds.forEach(function(id){
      var src;try{src=map.getSource(id);}catch(e){return;}
      if(!src||src.type!=="vector"||!Array.isArray(src.tiles)||!src.tiles.length)return;
      var key=src.tiles[0];if(worldPyramidWarmed[key])return;worldPyramidWarmed[key]=1;
      var urls=[],ts=src.tileSize||512,zoffset=Math.log2(512/ts);
      for(var z=0;z<=2;z++){var n=Math.pow(2,z),zz=Math.max(src.minzoom||0,Math.min(src.maxzoom==null?22:src.maxzoom,z));
        for(var x=0;x<n;x++)for(var y=0;y<n;y++){
          var tpl=src.tiles[(x+y)%src.tiles.length];if(typeof tpl!=="string"||!/^https:\/\//.test(tpl))continue;
          var yy=src.scheme==="tms"?n-1-y:y;urls.push(tpl.replace(/\{z\}/g,zz).replace(/\{x\}/g,x).replace(/\{y\}/g,yy));}}
      var i=0;(function next(){ // 3 at a time, low priority, never competing with the visible view
        if(i>=urls.length||!map||BASEMODE!=="online")return;
        var batch=urls.slice(i,i+3);i+=3;
        Promise.all(batch.map(function(u){return lowFetch(u).then(function(r){return r&&r.arrayBuffer();}).catch(function(){});})).then(function(){setTimeout(next,60);});
      })();
    });
  }
  function warmAncestorTiles(){
    if(!map||BASEMODE!=="online"||activeMapStyleMode!=="online"||!splashMapStyleReady||mapStyleTransitionPending)return;
    if(navigator.connection&&(navigator.connection.saveData||/2g/.test(navigator.connection.effectiveType||"")))return;
    if((map.isMoving&&map.isMoving())||(map.areTilesLoaded&&!map.areTilesLoaded())){
      if(ancestorWarmRetries++<6)scheduleAncestorWarm(500);
      return;
    }
    ancestorWarmRetries=0;
    warmWorldPyramid();
    var zoom=map.getZoom(), bounds=map.getBounds();
    if(zoom<2.5)return;
    if(ancestorWarmCount>600){ancestorWarmed=Object.create(null);ancestorWarmCount=0;}
    basemapSourceIds.forEach(function(id){
      var src;try{src=map.getSource(id);}catch(e){return;}
      if(!src||src.type!=="vector"||!Array.isArray(src.tiles)||!src.tiles.length)return;
      // Every tile covering the whole visible area (+25%) at the next zoom-out levels, nearest level
      // first. Four centre tiles only left the edges of a zoomed-out view empty.
      [1,2,3].forEach(function(d){
        boundsTileURLs(src,bounds,zoom-d,24).forEach(function(res){
          if(ancestorWarmed[res])return;
          ancestorWarmed[res]=1;ancestorWarmCount++;
          queueWarmFetch(res);
        });
      });
    });
  }
  // At most 6 warm-up requests in flight, so they never crowd out the tiles of the visible view.
  var warmQueue=[], warmActive=0;
  function queueWarmFetch(url){
    warmQueue.push(url);
    (function pump(){
      while(warmActive<6&&warmQueue.length){
        var u=warmQueue.shift();warmActive++;
        lowFetch(u).then(function(r){if(r)return r.arrayBuffer();}).catch(function(){}).then(function(){warmActive--;pump();});
      }
    })();
  }
  function boundsTileURLs(source,bounds,zoom,maxCount){
    if(!source||!Array.isArray(source.tiles)||!source.tiles.length||!bounds)return [];
    var z=Math.max(source.minzoom||0,Math.min(source.maxzoom==null?22:source.maxzoom,Math.floor(zoom+Math.log2(512/(source.tileSize||512)))));
    if(z<0||z>22)return [];
    var n=Math.pow(2,z), w=bounds.getWest(), e=bounds.getEast(), so=bounds.getSouth(), no=bounds.getNorth();
    var padX=(e-w)*0.125, padY=(no-so)*0.125;
    w=Math.max(-179.9999,w-padX); e=Math.min(179.9999,e+padX); so=Math.max(-85.0511,so-padY); no=Math.min(85.0511,no+padY);
    var tx=function(lng){return Math.floor((lng+180)/360*n);}, ty=function(lat){return Math.floor((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*n);};
    var x0=Math.max(0,tx(w)),x1=Math.min(n-1,tx(e)),y0=Math.max(0,ty(no)),y1=Math.min(n-1,ty(so)),out=[];
    var cx=(x0+x1)/2, cy=(y0+y1)/2, cells=[];
    for(var x=x0;x<=x1;x++)for(var y=y0;y<=y1;y++)cells.push([x,y]);
    cells.sort(function(a,b){return Math.hypot(a[0]-cx,a[1]-cy)-Math.hypot(b[0]-cx,b[1]-cy);});
    cells.slice(0,maxCount).forEach(function(t){
      var template=source.tiles[(t[0]+t[1])%source.tiles.length],yy=source.scheme==="tms"?n-1-t[1]:t[1];
      if(typeof template!=="string"||!/^https:\/\//.test(template))return;
      var url=template.replace(/\{z\}/g,z).replace(/\{x\}/g,t[0]).replace(/\{y\}/g,yy);
      if(!/[{}]/.test(url))out.push(url);
    });
    return out;
  }
  function scheduleAncestorWarm(delay){
    if(ancestorWarmTimer)clearTimeout(ancestorWarmTimer);
    ancestorWarmTimer=setTimeout(function(){
      ancestorWarmTimer=0;
      if(window.requestIdleCallback)requestIdleCallback(warmAncestorTiles,{timeout:1200});else warmAncestorTiles();
    },typeof delay==="number"?delay:250);
  }
  function warmAlternateViewportTiles(url,style){
    if(intentWarmed[url]||!map||BASEMODE!=="online"||!splashMapStyleReady||mapStyleTransitionPending)return;
    if(navigator.connection&&(navigator.connection.saveData||/2g/.test(navigator.connection.effectiveType||"")))return;
    if((map.isMoving&&map.isMoving())||(map.areTilesLoaded&&!map.areTilesLoaded())){delete alternatePrewarmed[url];return;}
    var id=Object.keys(style.sources||{}).find(function(k){return style.sources[k].type==="vector";});
    if(!id)return;
    intentWarmed[url]=true;
    var center=map.getCenter(), zoom=map.getZoom();
    loadVectorTileJSON(style.sources[id]).then(function(data){
      if(!data||onlineStyleUrl()===url||BASEMODE!=="online")return;
      viewportTileURLs(data,center,zoom).forEach(function(res){lowFetch(res).then(function(r){if(r)return r.arrayBuffer();}).catch(function(){});});
    }).catch(function(){});
  }
  function warmProviderOnIntent(){
    if(!map||BASEMODE!=="online"||!splashMapStyleReady||mapStyleTransitionPending||(navigator.connection&&(navigator.connection.saveData||/2g/.test(navigator.connection.effectiveType||""))))return;
    if(espashDeployment && ((map.isMoving && map.isMoving()) || (map.areTilesLoaded && !map.areTilesLoaded())))return;
    var url=alternateStyleUrl(), center=map.getCenter(), zoom=map.getZoom();
    // At most one four-tile warm-up per provider per page. Normal HTTP cache only.
    if(intentWarmed[url])return;
    intentWarmed[url]=true;
    fetchOnlineStyle(url,true).then(function(style){
      if(!style||onlineStyleUrl()===url||BASEMODE!=="online")return;
      var id=Object.keys(style.sources).find(function(k){return style.sources[k].type==="vector";});
      if(!id)return;
      return loadVectorTileJSON(style.sources[id]).then(function(data){
        if(!data||onlineStyleUrl()===url||BASEMODE!=="online")return;
        if(espashDeployment && ((map.isMoving && map.isMoving()) || (map.areTilesLoaded && !map.areTilesLoaded())))return;
        viewportTileURLs(data,center,zoom).forEach(function(res){lowFetch(res).then(function(r){if(r)return r.arrayBuffer();}).catch(function(){});});
      });
    }).catch(function(){});
  }
  // Verify the WHOLE marker overlay, including icon images and all cluster/hover layers.
  // Partial style reloads formerly passed the "point layer exists" test while icons were invisible.
  var overlayRepairAttempts = 0;
  function markerOverlayIsComplete() {
    if (!map || !map.getStyle() || !map.getSource(MARKER_SOURCE)) return false;
    var layers = [MARKER_POINT_LAYER, MARKER_POINT_HOVER_LAYER,
      MARKER_CLUSTER_SHADOW_LAYER, MARKER_CLUSTER_HALO_LAYER,
      MARKER_CLUSTER_CIRCLE_LAYER, MARKER_CLUSTER_LABEL_LAYER,
      MARKER_CLUSTER_HOVER_LAYER, MARKER_CLUSTER_HOVER_LABEL_LAYER];
    for (var i = 0; i < layers.length; i++) {
      try { if (!map.getLayer(layers[i])) return false; } catch (e) { return false; }
    }
    if (!requiredMarkerImageIds().every(function (id) {
        try { return !!map.hasImage(id); } catch (e) { return false; }
      })) return false;
    // Cluster count labels are generated on demand rather than stored in MARKER_IMAGES.
    return (markerFeatureCollection.features || []).every(function (feature) {
      var props = feature && feature.properties;
      if (!props || props.markerType !== "cluster" || !props.clusterLabelImage) return true;
      try { return !!map.hasImage(props.clusterLabelImage); } catch (e) { return false; }
    });
  }
  function scheduleMapOverlayRepair(delay) {
    if (!map || (activeMapStyleMode === "offline" && BASEMODE === "online" && suppressCountryInteractionBootstrap)) return;
    if (mapOverlayRepairTimer) clearTimeout(mapOverlayRepairTimer);
    var generation = mapStyleGeneration;
    mapOverlayRepairTimer = setTimeout(function () {
      mapOverlayRepairTimer = 0;
      if (!map || generation !== mapStyleGeneration || mapStyleTransitionPending || !map.getStyle()) return;
      if (!map.getLayer(COUNTRY_HIT_LAYER) && !map.getLayer("country-fill")) {
        ensureCountryInteractionLayers(true);
      }
      if (markerOverlayIsComplete()) {
        overlayRepairAttempts = 0;
        syncCountryFeatureStates();
        try { map.triggerRepaint(); } catch (e) {}
        return;
      }
      ensureMarkerLayers(true).then(function (ready) {
        if (!map || generation !== mapStyleGeneration || mapStyleTransitionPending) return;
        if (ready && markerOverlayIsComplete()) {
          overlayRepairAttempts = 0;
          publishMarkerFeatureCollection();
          try { map.triggerRepaint(); } catch (e) {}
          return;
        }
        // Bounded retries; never loop forever on a broken SVG or disconnected map.
        overlayRepairAttempts++;
        if (overlayRepairAttempts <= 4) scheduleMapOverlayRepair(Math.min(2800, 300 * Math.pow(2, overlayRepairAttempts)));
        else console.warn("map marker overlay remains incomplete after retries");
      }).catch(function (e) {
        console.warn("map marker overlay repair failed:", e && e.message || e);
      });
      syncCountryFeatureStates();
    }, delay == null ? 150 : delay);
  }
  function afterStyleApply() {
    if (!map || mapStyleTransitionPending) return;
    try { renderMarkers(); buildLabels(); buildCityLabels(); } catch (e) {
      console.warn("map overlay refresh:", e && e.message || e);
    }
    scheduleMapOverlayRepair(280);
  }
  // Keep the last actually rendered map in view during a provider switch.
  // Capture only on an explicit switch, inside render (WebGL buffer is valid).
  var mapStyleVeilTimer=0;
  function showMapStyleVeil(){
    var veil=document.getElementById("mapStyleVeil");if(!veil)return;
    veil.classList.add("is-active");
    // A real frame/fallback owns dismissal, never a timer exposing black tiles.
    mapStyleVeilTimer=1;
  }
  function hideMapStyleVeil(){
    mapStyleVeilTimer=0;
    var veil=document.getElementById("mapStyleVeil");if(!veil)return;
    veil.classList.remove("is-active","has-frame");
    var snapshot=veil.querySelector("canvas");if(snapshot){snapshot.width=0;snapshot.height=0;}
  }
  function captureBeforeStyleSwitch(requestId,done){
    if(!map || !splashReleased || !splashMapStyleReady || mapStyleVeilTimer){done();return;}
    var finished=false,timer;
    function finish(capture){
      if(finished)return;finished=true;clearTimeout(timer);
      if(!map || requestId!==mapStyleRequestId)return;
      if(capture)try{
        var veil=document.getElementById("mapStyleVeil"), src=map.getCanvas(), dst=veil.querySelector("canvas");
        // This is only ever seen as a blurred placeholder behind the loading veil, never at
        // full fidelity, so there is no visual reason to keep it near-native resolution. The
        // previous 1600px cap left desktop's much larger source canvas (big viewport × high
        // devicePixelRatio) doing a proportionally heavy drawImage/readback on every single
        // style switch. 560px keeps the placeholder convincing while making the copy cost
        // roughly uniform across device classes instead of scaling with screen size.
        var ratio=Math.min(1,560/Math.max(src.width,src.height));
        dst.width=Math.max(1,Math.round(src.width*ratio));dst.height=Math.max(1,Math.round(src.height*ratio));
        var ctx=dst.getContext("2d");ctx.drawImage(src,0,0,dst.width,dst.height);
        veil.classList.add("has-frame");
      }catch(e){}
      done();
    }
    try{map.once("render",function(){finish(true);});timer=setTimeout(function(){finish(false);},125);map.triggerRepaint();}catch(e){finish(false);}
  }
  // ---- tile underlay -----------------------------------------------------------------------
  // While basemap tiles are still arriving (typically right after a fast zoom-out) the user used to see
  // an empty page. For that short time a coarse land/ocean layer, coloured like the active basemap,
  // sits at the very bottom of the style. It only shows while a basemap source is incomplete (and
  // only after a 350 ms grace), is hidden the moment everything is loaded, and is never drawn above
  // zoom 5.5, so coast differences against the provider's finer geometry are never seen in the settled map.
  // The underlay is ONE pre-drawn Web-Mercator picture of land/ocean (a image source), drawn on the
  // main thread once per colour scheme from the country geometry that is already in memory. Unlike a
  // GeoJSON layer it needs no worker tiling at any zoom, so it is ready the instant a zoom-out begins
  // and never competes with the basemap tiles it stands in for.
  var tileUnderlayShown = false, tileUnderlayTimer = 0, tileUnderlayCanvas = null, tileUnderlayCanvasKey = "", tileUnderlayUrls = Object.create(null);
  var TILE_UNDERLAY_LAYERS = ["kb-underlay"];
  function tileUnderlayColors(style) {
    var dark = currentStyleKey() === "dark", land = nativeBasemapBackground(style) || (dark ? "#0e0e0e" : "#f8f4f0"), water = "";
    ((style && style.layers) || []).some(function (l) {
      var c = l.type === "fill" && l.id === "water" && l.paint && l.paint["fill-color"];
      if (typeof c === "string" && /^#|^rgb/.test(c)) { water = c; return true; }
      return false;
    });
    return { land: land, water: water || (dark ? "#2c353c" : "#a4d6fc") };
  }
  function drawTileUnderlayCanvas(col) {
    var key = col.land + "|" + col.water;
    if (tileUnderlayCanvas && tileUnderlayCanvasKey === key) return tileUnderlayCanvas;
    if (!countryGeoJsonData || !countryGeoJsonData.features) return null;
    var S = mobileView() || (navigator.deviceMemory && navigator.deviceMemory < 4) ? 1024 : 2048;
    var cv = tileUnderlayCanvas || document.createElement("canvas");
    cv.width = S; cv.height = S;
    var ctx = cv.getContext("2d"); if (!ctx) return null;
    ctx.fillStyle = col.water; ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = col.land; ctx.beginPath();
    var MAXLAT = 85.0511;
    function py(lat) { lat = Math.max(-MAXLAT, Math.min(MAXLAT, lat)); return (0.5 - Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) / (2 * Math.PI)) * S; }
    function ring(r) {
      if (!r || r.length < 3) return;
      var off = 0, prev = r[0][0], pts = [];
      for (var i = 0; i < r.length; i++) {        // unwrap antimeridian jumps
        var lon = r[i][0];
        if (i) { if (lon - prev > 180) off -= 360; else if (prev - lon > 180) off += 360; }
        prev = lon; pts.push([(lon + off + 180) / 360 * S, py(r[i][1])]);
      }
      [0, -S, S].forEach(function (sh) {
        var minx = Infinity, maxx = -Infinity;
        pts.forEach(function (q) { minx = Math.min(minx, q[0] + sh); maxx = Math.max(maxx, q[0] + sh); });
        if (maxx < 0 || minx > S) return;
        ctx.moveTo(pts[0][0] + sh, pts[0][1]);
        for (var k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0] + sh, pts[k][1]);
        ctx.closePath();
      });
    }
    countryGeoJsonData.features.forEach(function (f) {
      var g = f && f.geometry; if (!g) return;
      var polys = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
      polys.forEach(function (poly) { ring(poly[0]); });   // outer rings: holes are lakes, not needed here
    });
    ctx.fill("nonzero");
    tileUnderlayCanvas = cv; tileUnderlayCanvasKey = key;
    return cv;
  }
  function ensureTileUnderlay() {
    if (!map || activeMapStyleMode !== "online" || BASEMODE !== "online" || map.getLayer(TILE_UNDERLAY_LAYERS[0])) return;
    if (!countryGeoJsonData) { cacheCountryGeoJsonInBackground().then(function () { setTimeout(ensureTileUnderlay, 0); }); return; }
    var generation = mapStyleGeneration;
    var install = function (url) {
      if (!url || !map || generation !== mapStyleGeneration || activeMapStyleMode !== "online" || map.getLayer(TILE_UNDERLAY_LAYERS[0])) return;
      try {
        var style = map.getStyle(), layers = (style && style.layers) || [], first = layers[0] && layers[0].type === "background" ? layers[1] : layers[0];
        if (map.getSource("kb-underlay-src")) map.removeSource("kb-underlay-src");
        map.addSource("kb-underlay-src", { type: "image", url: url,
          coordinates: [[-180, 85.0511], [180, 85.0511], [180, -85.0511], [-180, -85.0511]] });
        map.addLayer({ id: TILE_UNDERLAY_LAYERS[0], type: "raster", source: "kb-underlay-src", maxzoom: 6,
          layout: { visibility: "none" }, paint: { "raster-fade-duration": 0, "raster-resampling": "linear" } }, first ? first.id : undefined);
        tileUnderlayShown = false;
      } catch (e) { console.warn("tile underlay:", e && e.message || e); }
    };
    var build = function () {
      if (!map || generation !== mapStyleGeneration || activeMapStyleMode !== "online" || map.getLayer(TILE_UNDERLAY_LAYERS[0])) return;
      var col = tileUnderlayColors(map.getStyle()), key = col.land + "|" + col.water;
      if (tileUnderlayUrls[key]) { install(tileUnderlayUrls[key]); return; }
      var cv = drawTileUnderlayCanvas(col); if (!cv || !cv.toBlob) return;
      // An image source (one texture, no worker tiling). The PNG is encoded off the main thread.
      cv.toBlob(function (blob) {
        if (!blob) return;
        tileUnderlayUrls[key] = URL.createObjectURL(blob);
        install(tileUnderlayUrls[key]);
      }, "image/png");
    };
    if (window.requestIdleCallback) requestIdleCallback(build, { timeout: 1500 }); else setTimeout(build, 50);
  }
  function setTileUnderlay(on) {
    if (!map || tileUnderlayShown === on || !map.getLayer(TILE_UNDERLAY_LAYERS[0])) return;
    tileUnderlayShown = on;
    TILE_UNDERLAY_LAYERS.forEach(function (id) { try { map.setLayoutProperty(id, "visibility", on ? "visible" : "none"); } catch (e) {} });
  }
  function hideTileUnderlay() {
    if (tileUnderlayTimer) { clearTimeout(tileUnderlayTimer); tileUnderlayTimer = 0; }
    setTileUnderlay(false);
  }
  function tileUnderlayNeeded() {
    if (!map || activeMapStyleMode !== "online" || BASEMODE !== "online" || map.getZoom() > 5.5) return false;
    try { if (window.RASPEHR_SATELLITE_MAP && window.RASPEHR_SATELLITE_MAP.state().active) return false; } catch (e) {}
    return basemapSourceIds.some(function (id) { try { return !!map.getSource(id) && !map.isSourceLoaded(id); } catch (e) { return false; } });
  }
  function updateTileUnderlay() {
    if (!map || !map.getLayer(TILE_UNDERLAY_LAYERS[0])) return;
    if (!tileUnderlayNeeded()) { hideTileUnderlay(); return; }
    if (tileUnderlayShown || tileUnderlayTimer) return;
    tileUnderlayTimer = setTimeout(function () {
      tileUnderlayTimer = 0;
      if (tileUnderlayNeeded()) setTileUnderlay(true);
    }, 180);
  }
  // One time budget for every basemap switch (style or provider): after it the blurred snapshot
  // veil is lifted and the underlay is shown, so the user never waits on a frozen picture.
  var SWITCH_BUDGET_MS = 7000, switchBudgetTimer = 0;
  function startSwitchBudget(generation) {
    if (switchBudgetTimer) clearTimeout(switchBudgetTimer);
    switchBudgetTimer = setTimeout(function () {
      switchBudgetTimer = 0;
      if (!map || generation !== mapStyleGeneration || activeMapStyleMode !== "online") return;
      if (mapStyleVeilTimer) hideMapStyleVeil();
      if (map.getZoom() <= 5.5) { ensureTileUnderlay(); setTileUnderlay(true); }
    }, SWITCH_BUDGET_MS);
  }
  function startMapStyleWatchdog(generation){
    if(mapStyleWatchdogTimer)clearTimeout(mapStyleWatchdogTimer);
    var watchdogStartedAt=Date.now();
    // Slow links (long RTT, filtered routes) need more than 10 s for the first provider tile.
    // The watchdog is progress-aware: it only gives up when NO tile arrived recently.
    var watchdogFirstDelay=activeMapStyleMode==="online"?14000:10000;
    var watchdogTick=function(){
      mapStyleWatchdogTimer=0;
      if(!map||generation!==mapStyleGeneration||splashMapStyleReady)return;
      checkRenderedBasemap(true);
      if(splashMapStyleReady)return;
      if(activeMapStyleMode==="online" && BASEMODE!=="offline" && lastOnlineTileAt &&
          Date.now()-lastOnlineTileAt<8000 && Date.now()-watchdogStartedAt<60000){
        mapStyleWatchdogTimer=setTimeout(watchdogTick,3000);
        return;
      }
      if(BASEMODE!=="offline")useOfflineStyleFallback("native-render-timeout");
      else {
        var status=document.getElementById("mapStatus");
        if(status){status.textContent="نمایش نقشه با مشکل مواجه شد؛ اتصال و مرورگر را بررسی کنید.";status.style.display="block";}
        if(window.KEYBAN_SPLASH_ERROR)window.KEYBAN_SPLASH_ERROR();
        hideMapStyleVeil();
        scheduleBasemapRetry();
      }
    };
    mapStyleWatchdogTimer=setTimeout(watchdogTick,watchdogFirstDelay);
  }
  // If a canvas briefly becomes transparent (resize/context recovery), use
  // the provider's own constant background, not the surrounding UI theme.
  function nativeBasemapBackground(style) {
    var layers=(style&&style.layers)||[];
    for(var i=0;i<layers.length;i++){
      var l=layers[i], paint=l.paint||{}, layout=l.layout||{};
      if(l.type!=="background" || layout.visibility==="none")continue;
      var c=paint["background-color"], opacity=paint["background-opacity"];
      if(typeof c==="string" && !paint["background-pattern"] && (opacity===undefined||opacity===1)){
        return c;
      }
    }
    return "";
  }
  function syncMapContainerBackground(style) {
    var el=document.getElementById("map");
    if(el)el.style.backgroundColor=nativeBasemapBackground(style);
  }
  function installMapStyle(style, mode, providerUrl) {
    if (!map) return;
    // Any explicit style install (the online upgrade, a basemap/theme/language change,
    // or a genuine offline fallback) replaces the brief no-country-layer placeholder;
    // ensureCountryInteractionLayers can resume its normal job from here on.
    suppressCountryInteractionBootstrap = mode === "online" && !countryGeoJsonData;
    style = prepareBasemapStyle(style, mode);
    syncMapContainerBackground(style);
    activeOnlineStyleUrl = mode==="online" ? (providerUrl||onlineStyleUrl()) : "";
    splashMapStyleReady=false;
    lastOnlineTileAt=0;
    if(splashReleased) showMapStyleVeil();
    var generation = ++mapStyleGeneration;
    mapStyleTransitionPending = true;
    overlayRepairAttempts = 0;
    // Never allow an image install started under the previous style to block or
    // mutate the fresh style's marker source.
    markerLayerEnsurePromise = null;
    resetCountryInteractionStyleState();
    activeMapStyleMode = mode;
    activeOfflineTheme = mode === "offline" ? THEME : "";
    window.RASPEHR_BASEMAP_STATE = { mode: mode, transitioning: true };
    if (mapOverlayRepairTimer) { clearTimeout(mapOverlayRepairTimer); mapOverlayRepairTimer = 0; }
    // The previous diff could retain partial app-owned overlays across basemap swaps.
    // A full style replacement provides a clean source/layer registry; overlays are then
    // restored in style.load. Only rendering lifecycle changes, not either basemap's JSON.
    try { map.setStyle(style, { diff: false }); }
    catch (e) {
      try { map.setStyle(style, { diff: false }); }
      catch (err) {
        mapStyleTransitionPending = false;
        console.warn("map style change failed:", err && err.message || err);
        if (mode !== "offline") useOfflineStyleFallback("style-install");
        return;
      }
    }
    startMapStyleWatchdog(generation);
    startSwitchBudget(generation);
    if (suppressCountryInteractionBootstrap) cacheCountryGeoJsonInBackground().then(function () {
      if (generation !== mapStyleGeneration || activeMapStyleMode !== "online") return;
      suppressCountryInteractionBootstrap = false;
      ensureCountryInteractionLayers(true);
    });
  }
  function useOfflineStyleFallback(reason, manual) {
    if (!map) return;
    // A failing online provider hands over to the next provider of the same style
    // before anything else; the local map is the last resort, not the first.
    if (!manual && BASEMODE === "online") {
      // Tile errors / render timeouts describe the INSTALLED style. Once we have moved on
      // and the next provider is still being fetched, late errors from the abandoned
      // provider must not knock out the next one before it is even installed.
      var installedStyleSignal = reason !== "style-fetch" && reason !== "style-install" && !/^primary-/.test(reason || "");
      if (installedStyleSignal && providerAdvanceGeneration === mapStyleGeneration) return;
      if (advanceProvider(reason || "provider-unavailable")) {
        cancelPrimaryProbe();
        providerAdvanceGeneration = mapStyleGeneration;
        applyMapStyle();
        return;
      }
    }
    if (!manual && switchRevertTarget && switchRevertTarget !== MAP_STYLE && BASEMODE === "online") { revertFailedStyleSwitch(reason); return; }
    cancelBasemapRetry(!!manual);
    automaticBasemapFallback = !manual;
    manualBasemapSelection = !!manual;
    basemapFailureReason = manual ? "" : (reason || "provider-unavailable");
    if(!manual)console.warn("[keyban-basemap]",basemapFailureReason,MAP_STYLE);
    // Invalidate outstanding fetches, not just their map.setStyle callbacks.
    var fallbackRequestId = ++mapStyleRequestId;
    BASEMODE = "offline";
    showBasemapRecoveryNotice();
    try { localStorage.setItem("orbita_base", "offline"); } catch (e) {}
    var baseButton = $("#baseBtn");
    if (baseButton && baseButton.querySelector("span")) baseButton.querySelector("span").textContent = t("base_offline");
    if (activeMapStyleMode !== "offline" || activeOfflineTheme !== THEME || mapStyleTransitionPending || suppressCountryInteractionBootstrap) {
      // Wait for the single shared country-GeoJSON fetch (likely already cached by now)
      // rather than letting this style's own URL-based source trigger a second,
      // redundant ~1.5MB download of the same file.
      cacheCountryGeoJsonInBackground().then(function (geometry) { if(fallbackRequestId !== mapStyleRequestId || BASEMODE !== "offline")return; if(geometry) captureBeforeStyleSwitch(fallbackRequestId,function(){if(fallbackRequestId===mapStyleRequestId && BASEMODE==="offline")installMapStyle(offlineStyle(),"offline");}); else { var status=$("#mapStatus");if(status){status.textContent="نقشه محلی آماده نشد؛ اتصال را بررسی کنید.";status.style.display="block";} if(window.KEYBAN_SPLASH_ERROR)window.KEYBAN_SPLASH_ERROR(); hideMapStyleVeil(); scheduleBasemapRetry(); } });
    } else {
      scheduleMapOverlayRepair(0);
      scheduleBasemapRetry();
    }
  }
  function applyMapStyle(deferUntilSettled) {
    if (!map) return;
    var requestId = ++mapStyleRequestId;
    if (BASEMODE === "offline") {
      if (activeMapStyleMode !== "offline" || activeOfflineTheme !== THEME || mapStyleTransitionPending || suppressCountryInteractionBootstrap) {
        cacheCountryGeoJsonInBackground().then(function () {
          if (requestId !== mapStyleRequestId) return;
          if(countryGeoJsonData)captureBeforeStyleSwitch(requestId,function(){if(requestId===mapStyleRequestId)installMapStyle(offlineStyle(),"offline");});
          else if(window.KEYBAN_SPLASH_ERROR)window.KEYBAN_SPLASH_ERROR();
        });
      } else scheduleMapOverlayRepair(0);
      return;
    }
    var requestedUrl=onlineStyleUrl();
    if(activeOnlineStyleUrl===requestedUrl && activeMapStyleMode==="online" && !mapStyleTransitionPending && !automaticBasemapFallback) return;
    if(onPrimaryProvider()){cancelSecondaryProbe();startPrimaryProbe();} else {cancelPrimaryProbe();startSecondaryProbe();}
    fetchOnlineStyle(requestedUrl).then(function (st) {
      if (!map || requestId !== mapStyleRequestId || BASEMODE !== "online" || requestedUrl!==onlineStyleUrl()) return;
      if (!st) { useOfflineStyleFallback("style-fetch"); return; }
      var installRequestedStyle = function () {
        if (!map || requestId !== mapStyleRequestId || BASEMODE !== "online" || requestedUrl!==onlineStyleUrl()) return;
        // Basemap tiles never wait on country geometry.
        captureBeforeStyleSwitch(requestId,function(){if(requestId===mapStyleRequestId && BASEMODE==="online" && requestedUrl===onlineStyleUrl())installMapStyle(st,"online",requestedUrl);});
      };
      if (deferUntilSettled === true && map.isMoving && map.isMoving()) map.once("moveend", installRequestedStyle);
      else installRequestedStyle();
    }).catch(function () {
      if (requestId === mapStyleRequestId && BASEMODE !== "offline") useOfflineStyleFallback("style-fetch");
    });
  }

  /* country name labels rendered as DOM markers (works without remote glyph fonts) */
  var labelMarkers = [], LABELS = null, COUNTRIES_GEO = null;
  var countryLabelsLoadPromise = null, countryGeoLoadPromise = null;
  var COUNTRY_AR_BY_NAME = Object.create(null), COUNTRY_AR_BY_ISO = Object.create(null);
  var COUNTRY_AR_SPECIAL = {
    "united states": "الولايات المتحدة", "u s a": "الولايات المتحدة", "usa": "الولايات المتحدة",
    "uae": "الإمارات العربية المتحدة", "uk": "المملكة المتحدة",
    "kazakhstan (leased by russia)": "كازاخستان",
    "french guiana": "غويانا الفرنسية", "marshall islands": "جزر مارشال",
    "northern cyprus": "قبرص الشمالية", "turkish republic of northern cyprus": "قبرص الشمالية",
    "kosovo": "كوسوفو", "somaliland": "أرض الصومال", "türkiye": "تركيا",
    "the bahamas": "جزر البهاما", "bahamas": "جزر البهاما",
    "ivory coast": "ساحل العاج", "east timor": "تيمور الشرقية",
    "international waters": "المياه الدولية",
    "international / pacific ocean": "المحيط الهادئ / المياه الدولية"
  };
  function countryNameKey(name) {
    return String(name || "").trim().toLowerCase().replace(/[’]/g, "'").replace(/[._-]+/g, " ").replace(/\s+/g, " ");
  }
  function recordCountryArabic(name, iso, arabic) {
    if (!arabic) return;
    var key = countryNameKey(name), code = String(iso || "").trim().toUpperCase();
    if (key) COUNTRY_AR_BY_NAME[key] = arabic;
    if (code && code !== "-99") COUNTRY_AR_BY_ISO[code] = arabic;
  }
  function countryNameAr(name, iso) {
    var code = String(iso || "").trim().toUpperCase(), key = countryNameKey(name);
    if (code && COUNTRY_AR_BY_ISO[code]) return COUNTRY_AR_BY_ISO[code];
    return COUNTRY_AR_BY_NAME[key] || COUNTRY_AR_SPECIAL[key] || null;
  }
  function indexCountriesGeo(fc) {
    if (!fc || !fc.features) return null;
    fc.features.forEach(function (f) {
      var props = f.properties || {};
      if (props.NAME_AR) recordCountryArabic(props.NAME, props.ISO, props.NAME_AR);
      var g = f.geometry;
      if (!g || !g.coordinates) { f._polys = []; return; }
      var raw = g.type === "Polygon" ? [g.coordinates] : (g.type === "MultiPolygon" ? g.coordinates : []);
      f._polys = raw.map(function (poly) {
        var r = poly[0] || [], minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
        for (var i = 0; i < r.length; i++) {
          var x = r[i][0], y = r[i][1];
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
        return { outer: r, holes: poly.slice(1), minX: minX, minY: minY, maxX: maxX, maxY: maxY };
      });
    });
    return fc;
  }
  function pipRing(x, y, ring) {
    var inside = false, n = ring.length;
    for (var i = 0, j = n - 1; i < n; j = i++) {
      var xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-30) + xi)) inside = !inside;
    }
    return inside;
  }
  function segDistSq(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay;
    if (dx === 0 && dy === 0) return (px - ax) * (px - ax) + (py - ay) * (py - ay);
    var t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy);
    if (t < 0) t = 0; else if (t > 1) t = 1;
    var cx = ax + t * dx, cy = ay + t * dy;
    return (px - cx) * (px - cx) + (py - cy) * (py - cy);
  }
  function formatGeoMatch(props, lng, lat) {
    if (props.NAME === "France" && lng > -56 && lng < -50 && lat > 1 && lat < 7) {
      return { country_en: "French Guiana", country_fa: "گویان فرانسه", country_ar: "غويانا الفرنسية", country_iso: "GF" };
    }
    return {
      country_en: props.NAME,
      country_fa: props.NAME_FA || props.NAME,
      country_ar: props.NAME_AR || countryNameAr(props.NAME, props.ISO) || props.NAME,
      country_iso: props.ISO || null
    };
  }
  function loadCountryLabels() {
    if (LABELS) return Promise.resolve(LABELS);
    if (countryLabelsLoadPromise) return countryLabelsLoadPromise;
    var v = (window.ORBITA_V || "1");
    countryLabelsLoadPromise = fetch("assets/geo/labels.json?v=" + v).then(function (r) { return r.json(); })
      .then(function (d) {
        LABELS = d;
        (d.features || []).forEach(function (f) {
          var props = f.properties || {};
          if (props.NAME_AR) recordCountryArabic(props.NAME, props.ISO, props.NAME_AR);
        });
        return LABELS;
      }).catch(function () { countryLabelsLoadPromise = null; return null; });
    return countryLabelsLoadPromise;
  }
  function loadCountryGeoForFallback() {
    if (COUNTRIES_GEO) return Promise.resolve(COUNTRIES_GEO);
    if (countryGeoLoadPromise) return countryGeoLoadPromise;
    var v = (window.ORBITA_V || "1");
    countryGeoLoadPromise = fetch("assets/geo/countries.json?v=" + v).then(function (r) { return r.json(); })
      .then(function (d) {
        COUNTRIES_GEO = indexCountriesGeo(d);
        if (!COUNTRIES_GEO) countryGeoLoadPromise = null;
        return COUNTRIES_GEO;
      }).catch(function () { countryGeoLoadPromise = null; return null; });
    return countryGeoLoadPromise;
  }

  function getCountryAtLngLat(lng, lat) {
    if (!COUNTRIES_GEO) loadCountryGeoForFallback();
    if (!LABELS) loadCountryLabels();
    var normLng = ((lng + 180) % 360 + 360) % 360 - 180;
    // 1. Exact point-in-polygon against self-hosted countries.json (handles coasts, exclaves, multi-polygons)
    if (COUNTRIES_GEO && COUNTRIES_GEO.features && COUNTRIES_GEO.features.length) {
      var feats = COUNTRIES_GEO.features;
      for (var i = 0; i < feats.length; i++) {
        var polys = feats[i]._polys || [];
        for (var p = 0; p < polys.length; p++) {
          var b = polys[p];
          if (normLng < b.minX || normLng > b.maxX || lat < b.minY || lat > b.maxY) continue;
          if (pipRing(normLng, lat, b.outer)) {
            var inHole = false;
            for (var h = 0; h < b.holes.length; h++) {
              if (pipRing(normLng, lat, b.holes[h])) { inHole = true; break; }
            }
            if (!inHole) return formatGeoMatch(feats[i].properties, normLng, lat);
          }
        }
      }
      // 2. Coastal tolerance (<= 3 deg to a mapped land boundary for tiny coastal features)
      var bestFeat = null, bestSegD2 = 1e9;
      for (var fi = 0; fi < feats.length; fi++) {
        var ps = feats[fi]._polys || [];
        for (var pi = 0; pi < ps.length; pi++) {
          var pb = ps[pi];
          if (normLng < pb.minX - 3.2 || normLng > pb.maxX + 3.2 || lat < pb.minY - 3.2 || lat > pb.maxY + 3.2) continue;
          var ring = pb.outer;
          for (var ri = 0; ri < ring.length - 1; ri++) {
            var d2 = segDistSq(normLng, lat, ring[ri][0], ring[ri][1], ring[ri + 1][0], ring[ri + 1][1]);
            if (d2 < bestSegD2) { bestSegD2 = d2; bestFeat = feats[fi]; }
          }
        }
      }
      if (bestFeat && bestSegD2 <= 9.0) return formatGeoMatch(bestFeat.properties, normLng, lat);

      // 3. Small sovereign oceanic island sites not represented in the country polygons (e.g. Marshall Islands)
      if (typeof DATA !== "undefined" && Array.isArray(DATA.sites)) {
        var bestSite = null, bestSiteD2 = 6.25;
        for (var si = 0; si < DATA.sites.length; si++) {
          var st = DATA.sites[si];
          if (!st.country || /^international/i.test(st.country) || st.lon == null || st.lat == null) continue;
          var sdx = normLng - st.lon, sdy = lat - st.lat;
          if (sdx > 180) sdx -= 360; else if (sdx < -180) sdx += 360;
          var sd2 = sdx * sdx + sdy * sdy;
          if (sd2 < bestSiteD2) { bestSiteD2 = sd2; bestSite = st; }
        }
        if (bestSite) {
          return { country_en: bestSite.country, country_fa: bestSite.country_fa || bestSite.country,
            country_ar: bestSite.country_ar || countryNameAr(bestSite.country, null) || bestSite.country, country_iso: null };
        }
      }
      return null;
    }

    // 4. Fallback if labels loaded before countries.json
    if (!LABELS || !LABELS.features || !LABELS.features.length) return null;
    var best = null, bestDist = 1e9;
    for (var li = 0; li < LABELS.features.length; li++) {
      var feat = LABELS.features[li];
      var c = feat.geometry.coordinates;
      var dlng = normLng - c[0];
      var dlat = lat - c[1];
      if (dlng > 180) dlng -= 360;
      if (dlng < -180) dlng += 360;
      var dist = dlng * dlng + dlat * dlat;
      if (dist < bestDist) {
        bestDist = dist;
        best = feat;
      }
    }
    if (best && bestDist < 625) {
      return {
        country_en: best.properties.NAME,
        country_fa: best.properties.NAME_FA || best.properties.NAME,
        country_ar: best.properties.NAME_AR || countryNameAr(best.properties.NAME, best.properties.ISO) || best.properties.NAME,
        country_iso: best.properties.ISO || null
      };
    }
    return null;
  }

  function buildLabels() {
    if (!map) return;
    labelMarkers.forEach(function (m) { m.remove(); });
    labelMarkers = [];
    // Country text labels removed per user directive ("نیازی نیست هیچ نام فارسی یا انگلیسی رو کشور ها نوشته شود")
  }
  function zoomLabels() {
    if (!map) return;
    var z = map.getZoom();
    labelMarkers.forEach(function (m) {
      var el = m.getElement();
      var rank = +(el.className.match(/r(\d+)/) || [0, 5])[1];
      el.style.display = (z >= rank - 1.5) ? "block" : "none";
    });
  }

  /* space hub city labels rendered as DOM markers */
  var cityMarkers = [], CITIES = null, SHOW_CITIES = localStorage.getItem("orbita_cities") === "true";
  var cityDataPromise = null, cityZoomTier = null;
  function ensureCityData() {
    if (CITIES) return Promise.resolve(CITIES);
    if (cityDataPromise) return cityDataPromise;
    cityDataPromise = fetch("assets/geo/cities.json?v=" + (window.ORBITA_V || "1"))
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) { if (!d || !Array.isArray(d.features)) throw new Error("Invalid city layer"); CITIES = d; return d; })
      .catch(function () { return null; })
      .finally(function () { cityDataPromise = null; });
    return cityDataPromise;
  }
  function updateCitiesBtn() {
    var cb = $("#citiesBtnText");
    if (cb) {
      cb.textContent = LANG === "ar"
        ? (SHOW_CITIES ? "المدن: مفعّلة" : "المدن: متوقفة")
        : SHOW_CITIES
          ? (LANG === "fa" ? "شهرها: روشن" : "Cities: ON")
          : (LANG === "fa" ? "شهرها: خاموش" : "Cities: OFF");
    }
    var btn = $("#citiesBtn");
    if (btn) {
      if (SHOW_CITIES) btn.classList.add("active");
      else btn.classList.remove("active");
    }
  }

  function buildCityLabels() {
    if (!map) return;
    cityMarkers.forEach(function (m) { m.remove(); });
    cityMarkers = [];
    cityZoomTier = null;
    updateCitiesBtn();
    if (!SHOW_CITIES || BASEMODE === "online") return;
    if (!CITIES) {
      ensureCityData().then(function (d) { if (d && SHOW_CITIES && BASEMODE !== "online" && !cityMarkers.length) buildCityLabels(); });
      return;
    }
    CITIES.features.forEach(function (f) {
      var el = document.createElement("div");
      el.className = "city-label r" + (f.properties.RANK || 2);
      var cname = LANG === "fa" ? (f.properties.NAME_FA || f.properties.NAME)
        : LANG === "ar" ? (f.properties.NAME_AR || f.properties.NAME)
        : f.properties.NAME;
      var hubInfo = f.properties.HUB ? (" · " + f.properties.HUB) : "";
      el.textContent = cname;
      el.title = cname + hubInfo;
      cityMarkers.push(new maplibregl.Marker({ element: el, anchor: "center" })
        .setLngLat(f.geometry.coordinates).addTo(map));
    });
    zoomCityLabels();
  }

  function zoomCityLabels() {
    if (!map || !cityMarkers.length) return;
    var z = map.getZoom();
    var tier = !SHOW_CITIES ? -1 : z < 3.2 ? 0 : z < 4.2 ? 1 : z < 5 ? 2 : 3;
    if (tier === cityZoomTier) return;
    cityZoomTier = tier;
    cityMarkers.forEach(function (m) {
      var el = m.getElement();
      if (!SHOW_CITIES) {
        el.style.display = "none";
        return;
      }
      var rank = +(el.className.match(/r(\d+)/) || [0, 2])[1];
      var minZoom = rank === 1 ? 3.2 : (rank === 2 ? 4.2 : 5.0);
      el.style.display = (z >= minZoom) ? "block" : "none";
    });
  }

  function clearBrokenPreviewMapHash() {
    if (!IS_WORKSPACE_PREVIEW || !window.location || !window.location.hash || !window.history || !window.history.replaceState) return;
    var match = window.location.hash.match(/^#(?:map=)?(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
    if (!match) return;
    var z = Number(match[1]), lng = Number(match[3]);
    // A prior full-world maxBounds bug wrote z20 at the antimeridian into preview URLs.
    if (z >= 19.9 && Math.abs(lng) >= 179.9) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }
  function initMap() {
    clearBrokenPreviewMapHash();
    if (typeof maplibregl === "undefined") {
      var status = $("#mapStatus");
      if (status) { status.textContent = LANG === "fa" ? "نقشه بارگذاری نشد؛ اتصال را بررسی و صفحه را دوباره باز کنید." : LANG === "ar" ? "تعذر تحميل الخريطة؛ تحقق من الاتصال وأعد فتح الصفحة." : "Map could not load; check your connection and reload."; status.style.display = "block"; }
      if (window.KEYBAN_SPLASH_ERROR) window.KEYBAN_SPLASH_ERROR();
      return;
    }
    /* correct Persian/Arabic/Hebrew shaping: load RTL plugin before map creation */
    try {
      if (maplibregl.setRTLTextPlugin) {
        var rtlStatus = (typeof maplibregl.getRTLTextPluginStatus === "function") ? maplibregl.getRTLTextPluginStatus() : "unavailable";
        if (rtlStatus === "unavailable") maplibregl.setRTLTextPlugin("assets/vendor/mapbox-gl-rtl-text.js", null, true);
      }
    } catch (e) {}
    window.KEYBAN_REQUEST_LOCAL_MAP=function(){if(map&&!splashMapStyleReady)useOfflineStyleFallback("manual-local",true);};
    // Initial give-up timer: patient while the provider keeps delivering tiles, strict only when it is silent.
    var initialTimeoutStartedAt=Date.now();
    var initialTimeoutCheck=function(){
      if(splashMapStyleReady || splashReleased || BASEMODE!=="online")return;
      if(lastOnlineTileAt && Date.now()-lastOnlineTileAt<8000 && Date.now()-initialTimeoutStartedAt<60000){
        setTimeout(initialTimeoutCheck,3000);return;
      }
      useOfflineStyleFallback("initial-timeout");
    };
    setTimeout(initialTimeoutCheck,14000);
    // A cached style constructs one map directly. Cold start begins fetching the
    // real style immediately, while keeping a synchronous map for extension modules.
    var cs = cachedOnlineStyle();
    suppressCountryInteractionBootstrap = true;
    if (cs) {
      createMap(cs, "online");
      startPrimaryProbe();
      var generation = mapStyleGeneration;
      cacheCountryGeoJsonInBackground().then(function () {
        if (generation !== mapStyleGeneration || activeMapStyleMode !== "online") return;
        suppressCountryInteractionBootstrap = false;
        ensureCountryInteractionLayers(true);
      });
    } else {
      createMap(offlineStyle(true), "offline");
      applyMapStyle(true);
      // Wait for a real rendered provider frame, never release a placeholder.
    }
  }

  function mobileView() {
    try { return window.matchMedia && window.matchMedia("(max-width: 820px)").matches; }
    catch (e) { return window.innerWidth <= 820; }
  }
  // Without world copies, zooming out until the Mercator world is narrower
  // than the canvas exposes empty strips beyond the antimeridian. Keep the
  // original minZoom=1 on small screens; only constrain wide viewports.
  // The 512px world size is MapLibre GL JS v3's Mercator tile size.
  function minimumZoomForWorldCoverage(viewportWidth) {
    var width = Number(viewportWidth);
    if (!(width > 0) || !isFinite(width)) return 1;
    return Math.max(1, Math.min(4, Math.log2((width + 2) / 512)));
  }
  function maintainWorldCoverage() {
    if (!map || !map.getContainer || !map.setMinZoom) return;
    var container = map.getContainer();
    var width = container && container.clientWidth;
    if (!(width > 0)) return;
    var desiredMinZoom = minimumZoomForWorldCoverage(width);
    // Only adjust when the viewport really changed; avoid a resize/zoom loop.
    if (!map.getMinZoom || Math.abs(map.getMinZoom() - desiredMinZoom) > 0.015) {
      map.setMinZoom(desiredMinZoom);
    }
  }
  function syncTouchGestures() {
    if (!map) return;
    var mob = mobileView();
    try {
      if (map.touchZoomRotate) {
        if (mob && map.touchZoomRotate.disableRotation) map.touchZoomRotate.disableRotation();
        else if (!mob && map.touchZoomRotate.enableRotation) map.touchZoomRotate.enableRotation();
      }
      if (map.touchPitch) {
        if (mob && map.touchPitch.disable) map.touchPitch.disable();
        else if (!mob && map.touchPitch.enable) map.touchPitch.enable();
      }
    } catch (e) {}
  }
  window.addEventListener("resize", function () { try { syncTouchGestures(); } catch (e) {} });

  // Keep the 2D controls above the actual mobile navigation, not a guessed
  // height. The map can already be shortened by layout CSS, so only offset
  // the intersecting part. No work on camera/zoom events.
  function mobileControlInset(mapRect, navRect, gap) {
    if (!mapRect || !navRect || mapRect.width <= 0 || mapRect.height <= 0 ||
        navRect.width <= 0 || navRect.height <= 0 ||
        navRect.right <= mapRect.left || navRect.left >= mapRect.right ||
        navRect.bottom <= mapRect.top) return 0;
    return Math.max(0, Math.ceil(mapRect.bottom - navRect.top)) + gap;
  }
  // Height of the bottom-right tool stack (it grows with a long attribution), so the 3D button stays just above it.
  function bindMapToolStackHeight() {
    var container = map && map.getContainer();
    var stack = container && container.querySelector(".maplibregl-ctrl-bottom-right");
    var view = container && container.parentElement;
    if (!stack || !view || !window.ResizeObserver) return;
    new ResizeObserver(function () {
      if (stack.offsetHeight) view.style.setProperty("--keyban-tools-height", stack.offsetHeight + "px");
    }).observe(stack);
  }
  function bindMobileMapControlInset() {
    var container = map && map.getContainer(), nav = document.getElementById("rsnavMobile");
    if (!container || !nav) return;
    bindMapToolStackHeight();
    var queued = 0, last = -1;
    function update() {
      queued = 0;
      var full = document.fullscreenElement || document.webkitFullscreenElement;
      var visible = (!full || full.contains(nav)) && !nav.hidden &&
        getComputedStyle(nav).display !== "none" && getComputedStyle(nav).visibility !== "hidden";
      var inset = visible ? mobileControlInset(container.getBoundingClientRect(), nav.getBoundingClientRect(), 12) : 0;
      if (inset === last) return;
      last = inset;
      container.classList.toggle("keyban-mobile-nav-visible", inset > 0);
      // The parent gets the value too: the 3D button is a sibling of the map and lines up with its tools.
      [container, container.parentElement].forEach(function (el) {
        if (!el) return;
        if (inset > 0) el.style.setProperty("--keyban-control-bottom", inset + "px");
        else el.style.removeProperty("--keyban-control-bottom");
      });
    }
    function schedule() {
      if (!queued) queued = requestAnimationFrame(update);
    }
    if (window.ResizeObserver) {
      var observer = new ResizeObserver(schedule);
      observer.observe(container); observer.observe(nav);
    }
    window.addEventListener("resize", schedule, {passive:true});
    document.addEventListener("fullscreenchange", schedule);
    document.addEventListener("webkitfullscreenchange", schedule);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", schedule, {passive:true});
    if (window.MutationObserver) new MutationObserver(schedule).observe(nav, {attributes:true, attributeFilter:["hidden","class","style"]});
    update(); schedule();
  }

  function createMap(style, styleMode) {
    activeMapStyleMode = styleMode || "";
    activeOnlineStyleUrl = activeMapStyleMode==="online"?onlineStyleUrl():"";
    activeOfflineTheme = activeMapStyleMode === "offline" ? THEME : "";
    window.RASPEHR_BASEMAP_STATE = { mode: activeMapStyleMode, transitioning: true };
    style = prepareBasemapStyle(style, activeMapStyleMode);
    syncMapContainerBackground(style);
    map = new maplibregl.Map({
      container: "map",
      style: style,
      renderWorldCopies: false,
      // +180 wraps to -180 in MapLibre; keep the eastern edge infinitesimally inside the antimeridian.
      maxBounds: [[-180, -85.051129], [179.9999, 85.051129]],
      center: [20, 25],
      zoom: 1.9,
      minZoom: 1,
      maxZoom: 20,
      hash: true,
      fadeDuration: 0,
      // Desktop viewports combined with a high devicePixelRatio (Retina/HiDPI monitors) can
      // push the WebGL canvas to several times the physical pixel count of a phone screen,
      // even though the CSS viewport looks "the same size" to the user. Every per-pixel cost
      // in this file (style-switch canvas snapshot, per-frame marker/basemap scans, raw GPU
      // compositing) scales with that physical pixel count, not with device CPU/GPU power.
      // Capping it keeps desktop visually sharp while bringing its rendering cost back in
      // line with mobile, where the small CSS viewport already keeps pixel counts low.
      pixelRatio: Math.min(window.devicePixelRatio || 1, mobileView() ? 2 : 1.5),
      maxTileCacheSize: !mobileView() && (!navigator.deviceMemory || navigator.deviceMemory >= 4) ? (navigator.deviceMemory >= 8 || !navigator.deviceMemory ? 640 : 480) : (navigator.deviceMemory >= 4 ? 384 : 256),
      trackResize: !window.ResizeObserver,
      attributionControl: { compact: true },
      customAttribution: "© OpenStreetMap contributors; Terrae"
    });
    window.map = map;
    if(espashDeployment && new URLSearchParams(location.search).get("keyban_perf")==="1"){
      var perfScript=document.createElement("script");perfScript.src="assets/js/keyban-espash-diagnostics.js?v=20261219-1";
      document.head.appendChild(perfScript);
    }
    if(activeMapStyleMode==="online")startMapStyleWatchdog(mapStyleGeneration);
    // Live-preview iframes can change size without a window resize event; keep the WebGL canvas in sync.
    try {
      if (mapResizeObserver) mapResizeObserver.disconnect();
      var mapContainer = map.getContainer();
      if (window.ResizeObserver && mapContainer) {
        var resizeFrame = 0, lastWidth = 0, lastHeight = 0;
        mapResizeObserver = new window.ResizeObserver(function () {
          if (resizeFrame) return;
          resizeFrame = requestAnimationFrame(function () {
            resizeFrame = 0;
            var w=mapContainer.clientWidth,h=mapContainer.clientHeight;
            if (!map || !w || !h || (w===lastWidth && h===lastHeight)) return;
            lastWidth=w; lastHeight=h;
            try { map.resize(); maintainWorldCoverage(); } catch (e) {}
          });
        });
        mapResizeObserver.observe(mapContainer);
      }
      requestAnimationFrame(function () { if (map) { try { map.resize(); maintainWorldCoverage(); } catch (e) {} } });
    } catch (e) {}
    /* responsive, controlled wheel/trackpad zoom; no abrupt 2x camera acceleration */
    try {
      if (map.scrollZoom) {
        if (map.scrollZoom.setWheelZoomRate) map.scrollZoom.setWheelZoomRate(1 / 370);
        if (map.scrollZoom.setZoomRate) map.scrollZoom.setZoomRate(1 / 85);
      }
    } catch (e) {}
    /* mobile only: lock rotation & tilt (desktop keeps them) */
    try { syncTouchGestures(); } catch (e) {}
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "bottom-right");
    map.addControl(new maplibregl.FullscreenControl(), "bottom-right");
    map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");
    bindMobileMapControlInset();

    var firstMapLoaded = false;
    map.on("load", function () {
      window.RASPEHR_BASEMAP_STATE = { mode: activeMapStyleMode, transitioning: false };
      firstMapLoaded = true;
      try { map.resize(); maintainWorldCoverage(); } catch (e) {}
      ensureCountryInteractionLayers();
      bindCountryCanvasExit();
      bindMarkerHoverEvents();
      renderMarkers();
      // Enrich countries off the critical rendering path.
      var loadLabelsLater = function () { loadCountryLabels(); };
      if (window.requestIdleCallback) requestIdleCallback(loadLabelsLater,{timeout:5000});
      else setTimeout(loadLabelsLater,1500);
      buildCityLabels();
      if (window.performance && performance.mark) performance.mark("keyban-map-load");
    });
    // style.load fires after a basemap switch even while its remote tiles are still loading.
    // Install local country interaction layers then, instead of waiting for isStyleLoaded() (idle).
    map.on("style.load", function () {
      var generation = mapStyleGeneration;
      // The cold-start placeholder has no data. Do not initialize costly marker
      // layers twice; the actual online or fallback style owns the first overlay.
      if (activeMapStyleMode === "offline" && BASEMODE === "online" && suppressCountryInteractionBootstrap) {
        applyBasemapPalette();
        return;
      }
      mapStyleTransitionPending = false;
      window.RASPEHR_BASEMAP_STATE = { mode: activeMapStyleMode, transitioning: false };
      // Keep watchdog running until actual tiles are rendered.
      countryFeatureStateNeedsSync = true;
      applyBasemapPalette();
      applyBasemapLabelLanguage();
      ensureCountryInteractionLayers(true);
      ensureTileUnderlay();
      // Marker image decoding is asynchronous; publish the current snapshot
      // after the complete set of symbol/cluster layers is present.
      ensureMarkerLayers(true).then(function (ready) {
        if (!map || generation !== mapStyleGeneration || mapStyleTransitionPending) return;
        if (ready && markerOverlayIsComplete()) {
          overlayRepairAttempts = 0;
          afterStyleApply();
        } else scheduleMapOverlayRepair(250);
      }).catch(function () { scheduleMapOverlayRepair(400); });
      var status = $("#mapStatus");
      // status stays until rendered readiness.
    });
    // styledata can fire repeatedly before a style is usable; never build
    // interaction layers against it. The style.load + idle hooks own recovery.
    map.on("idle", function () {
      checkRenderedBasemap();
      hideTileUnderlay();
      // Safety net: the marker grouping must match the settled zoom (clusters depend on it below z4.2).
      try {
        var zi = map.getZoom();
        if (!mapStyleTransitionPending && Math.abs(zi - lastMarkerZoom) >= 0.25 && (zi < 4 || lastMarkerZoom < 4)) renderMarkers();
      } catch (e) {}
      if (!mapStyleTransitionPending && !(activeMapStyleMode === "offline" && BASEMODE === "online" && suppressCountryInteractionBootstrap) && map.getStyle() &&
          (!markerOverlayIsComplete() ||
           (!suppressCountryInteractionBootstrap && !map.getLayer(COUNTRY_HIT_LAYER) && !map.getLayer("country-fill")))) {
        scheduleMapOverlayRepair(0);
      }
    });
    map.on("sourcedata", function (e) {
      // Tile-load events of this MapLibre build carry e.tile but NO sourceDataType, so requiring
      // sourceDataType === "content" meant lastOnlineTileAt was never set: progressive reveal,
      // the tile-error guard and the watchdogs all behaved as if no tile had ever arrived.
      if (e && (e.sourceDataType === "content" || !e.sourceDataType) && activeMapStyleMode === "online" &&
          basemapSourceIds.indexOf(e.sourceId)!==-1 && e.tile) {
        if (e.tile.state==="loaded") lastOnlineTileAt=Date.now();
        // Source events are not render events; never reveal here.
      }
      if (e && e.isSourceLoaded && (e.sourceId === COUNTRY_OVERLAY_SOURCE || e.sourceId === "countries")) {
        syncCountryFeatureStates();
      }
    });
    // MapLibre can request a symbol image before its async SVG decode completes.
    // Reconcile our own images only; do not interfere with either basemap's sprites.
    map.on("styleimagemissing", function (e) {
      if (!mapStyleTransitionPending && e && typeof e.id === "string" &&
          /^(orbita-pin-|orbita-personal-|orbita-cluster-label-)/.test(e.id)) scheduleMapOverlayRepair(120);
    });
    var lastMarkerBridgeCheck = 0;
    map.on("render", function () {
      // paintMissingMarkers() scans the full canvas area (queryRenderedFeatures over the
      // whole viewport) whenever the marker layer isn't fully settled yet. The "render" event
      // can fire dozens of times per second while a style is transitioning, and that scan's
      // cost scales with canvas pixel area — exactly the dimension where desktop screens are
      // typically several times larger than phones. Throttling it to ~90ms keeps the visual
      // bridge responsive (it only ever fills a brief gap) without re-running a viewport-sized
      // scan on every single frame.
      var now = (window.performance && performance.now) ? performance.now() : Date.now();
      if (now - lastMarkerBridgeCheck > 90) {
        lastMarkerBridgeCheck = now;
        try { paintMissingMarkers(); } catch(e) { clearMarkerBridge(); }
        try { updateTileUnderlay(); } catch(e) {}
      }
      checkRenderedBasemap(); if(espashDeployment)checkEspashRenderedBasemap();
    });
    map.on("moveend", function(){ scheduleAncestorWarm(); });
    map.on("click", handleCountryMapClick);
    map.on("movestart", clearMapInteractionHover); // never leave a tooltip behind during a camera flight/pan
    var rafZoom = null;
    map.on("zoom", function () {
      // movestart already clears hover. Keep the desktop render loop light.
      if (mobileView()) clearMapInteractionHover();
      if (rafZoom || (!labelMarkers.length && !cityMarkers.length)) return;
      rafZoom = requestAnimationFrame(function () {
        rafZoom = null;
        zoomLabels();
        zoomCityLabels();
      });
    });
    // Coordinates readout: the point under the mouse on desktop (map centre when the pointer is
    // outside the map), the tapped point for a few seconds on touch screens.
    var rafMove = null, cursorLngLat = null, tapLngLat = null, tapCoordTimer = 0;
    function coordPart(v, pos, neg) { return Math.abs(v).toFixed(4) + "°" + (v >= 0 ? pos : neg); }
    function paintCoords() {
      rafMove = null;
      var el = $("#coords");
      if (!el) return;
      var ll = tapLngLat || cursorLngLat || map.getCenter();
      var lng = ((ll.lng + 540) % 360) - 180;
      var next = coordPart(ll.lat, "N", "S") + "  " + coordPart(lng, "E", "W") + " · z" + map.getZoom().toFixed(1);
      if (el.textContent !== next) el.textContent = next;
      el.classList.toggle("is-cursor", !!(cursorLngLat || tapLngLat));
      el.classList.toggle("is-tap", !!tapLngLat);
    }
    function scheduleCoords() { if (!rafMove) rafMove = requestAnimationFrame(paintCoords); }
    $("#coords") && $("#coords").setAttribute("dir", "ltr");
    map.on("move", scheduleCoords);
    map.on("mousemove", function (e) { if (e && e.lngLat) { cursorLngLat = e.lngLat; scheduleCoords(); } });
    map.getCanvasContainer().addEventListener("mouseleave", function () { cursorLngLat = null; scheduleCoords(); });
    map.on("click", function (e) {
      var oe = e && e.originalEvent;
      var touch = (oe && oe.pointerType === "touch") || (window.matchMedia && window.matchMedia("(hover: none)").matches);
      if (!touch || !e.lngLat) return;
      tapLngLat = e.lngLat; scheduleCoords();
      clearTimeout(tapCoordTimer);
      tapCoordTimer = setTimeout(function () { tapLngLat = null; scheduleCoords(); }, 4500);
    });
    var tileErrorBurst = 0, tileErrorLastAt = 0, tileErrorGeneration = -1;
    map.on("error", function (e) {
      var err = e && e.error, message = String(err && err.message || "");
      // Requests cancelled during camera motion are not a basemap failure.
      if (err && (err.name === "AbortError" || /\b(?:aborted|cancelled|canceled)\b/i.test(message))) return;
      // Missing glyph ranges of the replica styles only blank a few exotic characters.
      var errUrl = String(err && err.url || "");
      if (/\/keyban-alt\/glyphs\//.test(errUrl + " " + message)) return;
      // Style-validation warnings (e.g. a source layer absent from a tileset) are not network
      // failures; the source name "openmaptiles" must not be read as the word "tile".
      if (/does not exist on source|specified by style layer/i.test(message)) return;
      console.warn("map:", message || e);
      if (BASEMODE !== "offline" && activeMapStyleMode === "online" && e && (!e.sourceId || basemapSourceIds.indexOf(e.sourceId) !== -1) &&
          /fetch|network|timeout|http|tile|403|404|429|503|abort/i.test(message) && notePrimaryProbeError()) return;
      // Individual tile failures are harmless. When many remote tiles fail
      // in one burst, the basemap can be entirely blank despite style.load.
      var now = Date.now();
      if (BASEMODE !== "offline" && activeMapStyleMode === "online" &&
          (!e || !e.sourceId || (basemapSourceIds.indexOf(e.sourceId) !== -1)) &&
          /fetch|network|timeout|http|tile|403|404|429|503/i.test(message)) {
        if(tileErrorGeneration!==mapStyleGeneration){tileErrorGeneration=mapStyleGeneration;tileErrorBurst=0;}
        tileErrorBurst = (now - tileErrorLastAt > 12000) ? 1 : tileErrorBurst + 1;
        tileErrorLastAt = now;
        if (tileErrorBurst >= 10 && (!lastOnlineTileAt || now-lastOnlineTileAt > 20000) &&
            (!map.isMoving || !map.isMoving())) {
          tileErrorBurst = 0;
          console.warn("map tiles repeatedly unavailable; using local map fallback");
          useOfflineStyleFallback("native-tile-errors");
          return;
        }
      }
      if (!mapStyleTransitionPending && !markerOverlayIsComplete()) scheduleMapOverlayRepair(600);
    });
    try {
      var canvas = map.getCanvas();
      canvas.addEventListener("webglcontextlost", function (event) {
        if (event && event.preventDefault) event.preventDefault();
        var status = document.getElementById("mapStatus");
        if (status) { status.textContent = "در حال بازیابی نمایش نقشه…"; status.style.display = "block"; }
      });
      canvas.addEventListener("webglcontextrestored", function () {
        var status = document.getElementById("mapStatus");
        if (status) status.style.display = "none";
        try { map.resize(); map.triggerRepaint(); } catch (e) {}
        scheduleMapOverlayRepair(200);
      });
    } catch (e) {}

    // Country hover/click events are bound directly to country layers as each style loads.
  }

  on("#citiesBtn", "click", function () {
    SHOW_CITIES = !SHOW_CITIES;
    localStorage.setItem("orbita_cities", SHOW_CITIES ? "true" : "false");
    buildCityLabels();
  });

  on("#baseBtn", "click", function () {
    // Explicit choice cancels automated recovery and pending style fetches.
    var nextMode = (BASEMODE === "offline" || automaticBasemapFallback) ? "online" : "offline";
    cancelBasemapRetry(true);automaticBasemapFallback=false;manualBasemapSelection=nextMode==="offline";basemapFailureReason="";
    BASEMODE = nextMode;
    showBasemapRecoveryNotice();
    localStorage.setItem("orbita_base", BASEMODE);
    var bb = $("#baseBtn"); if (bb) bb.querySelector("span").textContent = t(BASEMODE === "offline" ? "base_offline" : "base_online");
    if (map) applyMapStyle();
  });

  function companyCategories(company) {
    if (!company) return [];
    var values = [company.cat].concat(Array.isArray(company.secondary_categories) ? company.secondary_categories : []);
    var seen = Object.create(null), result = [];
    values.forEach(function (category) {
      if (typeof category !== "string" || !category || seen[category]) return;
      seen[category] = true;
      result.push(category);
    });
    return result;
  }
  function companyBelongsToCategory(company, category) {
    return !!(company && category && companyCategories(company).indexOf(category) >= 0);
  }
  function activeCompanyCategory(company) {
    var categories = companyCategories(company);
    for (var i = 0; i < categories.length; i++) {
      if (filters[categories[i]]) return categories[i];
    }
    return null;
  }
  function companyCategoryForDisplay(company, preferredCategory) {
    if (companyBelongsToCategory(company, preferredCategory)) return preferredCategory;
    return company && company.cat ? company.cat : "company";
  }
  function canonicalCompanyRecords() {
    var seen = Object.create(null);
    return (DATA.companies || []).filter(function (company) {
      if (!company || company.alias_of_id || !company.id || seen[String(company.id)]) return false;
      seen[String(company.id)] = true;
      return true;
    });
  }
  function allPoints() {
    var p = [];
    canonicalCompanyRecords().forEach(function (c) { p.push({ kind: "company", cat: c.cat, o: c }); });
    DATA.sites.forEach(function (s) { p.push({ kind: "site", cat: "site", o: s }); });
    DATA.recoveries.forEach(function (s) { p.push({ kind: "recovery", cat: "recovery", o: s }); });
    return p;
  }
  function filteredPoints() {
    // Map-only country exploration temporarily supersedes the saved layer
    // switches and the unrelated search query. Its removal restores both.
    if (countryMapLens) {
      return allPoints().filter(function (p) {
        var o=p.o, lens=countryMapLens;
        if (!o || o.lat == null || o.lon == null || !Number.isFinite(Number(o.lat)) || !Number.isFinite(Number(o.lon))) return false;
        if (!isEntityInCountry(o,lens.country,lens.countryFa)) return false;
        return p.kind === 'company' ? companyBelongsToCategory(o,lens.category) : p.cat === lens.category;
      }).map(function(p){return p.kind==='company'?{kind:p.kind,cat:countryMapLens.category,o:p.o}:p;});
    }
    var q = (($("#mapSearch")||{}).value || "").trim().toLowerCase();
    // Global search must not silently omit entities behind disabled layers.
    // An active search is a temporary result view; it NEVER changes saved layer settings.
    var searching = !!q;
    var visible = allPoints().map(function (point) {
      if (point.kind !== "company") return (searching || filters[point.cat]) ? point : null;
      var category = activeCompanyCategory(point.o);
      if (!category && searching) category = companyCategoryForDisplay(point.o);
      return category ? { kind: point.kind, cat: category, o: point.o } : null;
    }).filter(Boolean);
    var matched = visible.filter(function (p) {
      if (p.o.lat == null || p.o.lon == null || !Number.isFinite(Number(p.o.lat)) || !Number.isFinite(Number(p.o.lon))) return false;
      if (!q) return true;
      var o = p.o;
      var products = [];
      [o.rockets, o.products].forEach(function (value) {
        if (Array.isArray(value)) products.push(value.join(" "));
        else if (value != null) products.push(String(value));
      });
      var categories = p.kind === "company" ? companyCategories(o).join(" ") : "";
      return [o.en, o.fa, o.ar, o.en_d, o.fa_d, o.ar_d, o.country, o.country_fa, o.country_ar,
        o.city, o.city_fa, o.city_ar, o.op, products.join(" "), categories]
        .join(" ").toLowerCase().indexOf(q) > -1;
    });
    if (q && matched.length > 1) {
      // Rank by how well the NAME matches (exact, prefix, contains, then other fields) so the
      // entity the user typed comes first. Array.prototype.sort is stable, so ties keep the
      // original catalogue order.
      var rankOf = function (p) {
        var names = [p.o.fa, p.o.en, p.o.ar].map(function (v) { return String(v == null ? "" : v).trim().toLowerCase(); });
        var best = 3;
        for (var i = 0; i < names.length; i++) {
          var nm = names[i];
          if (!nm) continue;
          if (nm === q) return 0;
          if (nm.indexOf(q) === 0) best = Math.min(best, 1);
          else if (nm.indexOf(q) > -1) best = Math.min(best, 2);
        }
        return best;
      };
      var ranked = matched.map(function (p, idx) { return { p: p, r: rankOf(p), i: idx }; });
      ranked.sort(function (a, b) { return a.r - b.r || a.i - b.i; });
      matched = ranked.map(function (x) { return x.p; });
    }
    return matched;
  }

  function layerCategoryState(k) {
    if (k === "site") return (typeof LAYER_STATE !== "undefined" && LAYER_STATE) ? LAYER_STATE.sites : "idle";
    if (k === "recovery") return (typeof LAYER_STATE !== "undefined" && LAYER_STATE) ? LAYER_STATE.recoveries : "idle";
    return COMPANY_CATEGORY_STATE[k] || "idle";
  }
  function layerCategoryCountText(k, n) {
    var state = layerCategoryState(k);
    if (state === "loading") return "…";
    if (state === "error") return "!";
    return String(n);
  }
  function updateLayerChipStatus(k) {
    // The old chip updater is now the panel-row updater; no entire panel reflow on fetch.
    var row = document.querySelector('.layer-item[data-cat="' + k + '"]');
    if (!row) return;
    var n = row.querySelector(".layer-item-count"), state = layerCategoryState(k);
    row.setAttribute("aria-busy", String(state === "loading"));
    if (n) n.textContent = layerCategoryCountText(k, categoryRecordCount(k));
  }
  function categoryRecordCount(k) {
    if (k === "site") return DATA.sites.length || 79;
    if (k === "recovery") return DATA.recoveries.length || 20;
    if (COMPANY_CATEGORY_COUNTS[k] != null) return COMPANY_CATEGORY_COUNTS[k];
    // No new data files are shipped in phase 1. Count only concrete loaded records.
    return canonicalCompanyRecords().filter(function (company) { return companyBelongsToCategory(company, k); }).length;
  }
  function layerStatusText(category) {
    return category.legacy ? "" : (categoryRecordCount(category.k) ? "" : layerCopy("pending"));
  }
  var layerPanelMode = "closed", layerPanelSearch = "";
  function renderLayerPanel() {
    var panel = $("#layerPanel"); if (!panel) return;
    var total = LAYER_CATEGORIES.filter(function (item) { return !!filters[item.k]; }).length;
    $("#layerPanelTitle").textContent = layerCopy("title");
    $("#layerPanelSummary").textContent = fmtNum(total) + " " + layerCopy("active");
    $("#layerSearchLabel").textContent = layerCopy("search");
    $("#layerSearch").placeholder = layerCopy("search") + "…";
    $("#layerSelectAll").textContent = layerCopy("all");
    $("#layerSelectNone").textContent = layerCopy("none");
    $("#layerReset").textContent = layerCopy("reset");
    $("#layerPanelNote").textContent = layerCopy("note");
    $("#layerNoMatch").textContent = layerCopy("no_match");
    $("#layerPanelClose").setAttribute("aria-label", layerCopy("close"));
    $("#layerPanelSizeBtn").setAttribute("aria-label", layerCopy(layerPanelMode === "expanded" ? "shrink" : "expand"));
    $("#layerPanelSizeBtn").textContent = layerPanelMode === "expanded" ? "⌄" : "⌃";
    var term = layerPanelSearch.toLocaleLowerCase().trim();
    var html = "", visibleCount = 0;
    LAYER_GROUPS.forEach(function (group) {
      var members = LAYER_CATEGORIES.filter(function (item) { return item.family === group; });
      var visible = members.filter(function (item) {
        return !term || layerCopy(group).toLocaleLowerCase().includes(term) ||
          layerName(item.k, true).toLocaleLowerCase().includes(term) ||
          layerName(item.k, false).toLocaleLowerCase().includes(term);
      });
      if (!visible.length) return;
      visibleCount += visible.length;
      var allChecked = members.every(function (item) { return !!filters[item.k]; });
      html += '<section class="layer-group" data-family="' + group + '">' +
        '<div class="layer-group-head"><label class="layer-group-toggle">' +
        '<input type="checkbox" data-group="' + group + '"' + (allChecked ? ' checked' : '') +
        ' aria-label="' + esc(layerCopy(group)) + '" />' +
        '<span>' + esc(layerCopy(group)) + '</span></label>' +
        '<span class="layer-group-count">' + fmtNum(members.filter(function (item) { return filters[item.k]; }).length) + '/' + fmtNum(members.length) + '</span></div>';
      visible.forEach(function (item) {
        var count = categoryRecordCount(item.k), active = !!filters[item.k];
        var icon = iconFor(item.k, "active").replace(/width="3\d"/, 'width="20"').replace(/height="40"/, 'height="25"');
        html += '<label class="layer-item' + (active ? ' selected' : '') + '" data-cat="' + item.k + '" aria-busy="' +
          String(layerCategoryState(item.k) === "loading") + '">' +
          '<input type="checkbox" data-layer="' + item.k + '"' + (active ? ' checked' : '') +
          ' aria-label="' + esc(layerName(item.k, true)) + '" />' +
          '<span class="layer-item-icon" style="color:' + C[item.k] + '">' + icon + '</span>' +
          '<span class="layer-item-text"><span class="layer-item-name">' + esc(layerName(item.k, false)) + '</span>' +
          '<span class="layer-item-description">' + esc(layerStatusText(item) || layerName(item.k, true)) + '</span></span>' +
          '<span class="layer-item-count" title="' + esc(layerCopy("recorded")) + '">' + esc(layerCategoryCountText(item.k, count)) + '</span></label>';
      });
      html += '</section>';
    });
    $("#layerGroups").innerHTML = html;
    $("#layerNoMatch").hidden = visibleCount !== 0;
    $$("#layerGroups [data-group]").forEach(function (input) {
      var members = LAYER_CATEGORIES.filter(function (item) { return item.family === input.dataset.group; });
      input.indeterminate = !input.checked && members.some(function (item) { return filters[item.k]; });
      input.onchange = function () {
        var patch = {};
        members.forEach(function (item) { patch[item.k] = input.checked; });
        setLayerFilters(patch, "group:" + input.dataset.group);
      };
    });
    $$("#layerGroups [data-layer]").forEach(function (input) {
      input.onchange = function () {
        var patch = {}; patch[input.dataset.layer] = input.checked;
        setLayerFilters(patch, input.dataset.layer);
      };
    });
  }
  function setLayerFilters(patch, focusKey) {
    // A manual layer change exits the temporary A2 lens; only this function
    // persists the user's actual preferences.
    if (countryMapLens) clearCountryMapLens(false);
    var activated = [], changed = false;
    Object.keys(patch).forEach(function (key) {
      if (!Object.prototype.hasOwnProperty.call(DEFAULT_MAP_FILTERS, key) || typeof patch[key] !== "boolean") return;
      if (filters[key] === patch[key]) return;
      filters[key] = patch[key]; changed = true;
      if (patch[key]) activated.push(key);
    });
    if (!changed) return;
    saveMapFilters(); announceMapFilters();
    clusterMode = null;
    activated.forEach(ensureMapCategoryLoaded);
    renderMarkers(); renderList();
    buildLayerBar();
    if (focusKey) {
      var selector = focusKey.indexOf("group:") === 0 ?
        '[data-group="' + focusKey.slice(6) + '"]' : '[data-layer="' + focusKey + '"]';
      var focusTarget = $("#layerGroups " + selector);
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    }
  }
  function setLayerPanelMode(mode, focusToggle) {
    if (mode !== "closed" && mode !== "peek" && mode !== "expanded") return;
    layerPanelMode = mode;
    var panel = $("#layerPanel"), button = $("#layerPanelToggle");
    if (!panel || !button) return;
    panel.hidden = mode === "closed";
    panel.dataset.mode = mode;
    button.setAttribute("aria-expanded", String(mode !== "closed"));
    button.classList.toggle("active", mode !== "closed");
    if (mode !== "closed") renderLayerPanel();
    if (focusToggle && mode === "closed") button.focus();
  }
  function buildLayerBar() {
    var total = LAYER_CATEGORIES.filter(function (item) { return filters[item.k]; }).length;
    var html = '<button type="button" class="lchip layer-panel-toggle" id="layerPanelToggle"' +
      ' aria-controls="layerPanel" aria-expanded="' + String(layerPanelMode !== "closed") + '">' +
      '<span class="layer-toggle-icon" aria-hidden="true"><svg class="kb-ico" aria-hidden="true" focusable="false"><use href="#kb-i-layers"/></svg></span><span class="lb">' + esc(layerCopy("title")) + '</span>' +
      '<span class="n">' + fmtNum(total) + '/' + fmtNum(LAYER_CATEGORIES.length) + '</span></button>' +
      '';
    $("#layerbar").innerHTML = html;
    var toggle = $("#layerPanelToggle");
    toggle.setAttribute("aria-label", layerCopy("title") + " " + fmtNum(total));
    toggle.onclick = function () { setLayerPanelMode(layerPanelMode === "closed" ? "peek" : "closed", false); };
    // Theme change stays accessible through the unchanged moon button in the topbar.
    if (layerPanelMode !== "closed") renderLayerPanel();
  }
  function initLayerPanelControls() {
    on("#layerPanelClose", "click", function () { setLayerPanelMode("closed", true); });
    on("#layerPanelSizeBtn", "click", function () {
      setLayerPanelMode(layerPanelMode === "expanded" ? "peek" : "expanded", false);
    });
    on("#layerSearch", "input", function () {
      layerPanelSearch = this.value;
      renderLayerPanel();
    });
    on("#layerSelectAll", "click", function () {
      var patch = {}; LAYER_CATEGORIES.forEach(function (item) { patch[item.k] = true; });
      setLayerFilters(patch);
    });
    on("#layerSelectNone", "click", function () {
      var patch = {}; LAYER_CATEGORIES.forEach(function (item) { patch[item.k] = false; });
      setLayerFilters(patch);
    });
    on("#layerReset", "click", function () { setLayerFilters(DEFAULT_MAP_FILTERS); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && layerPanelMode !== "closed") {
        e.preventDefault(); setLayerPanelMode("closed", true);
      }
    });
    document.addEventListener("pointerdown", function (e) {
      if (layerPanelMode === "closed") return;
      if ($( "#layerPanel" ).contains(e.target) || $( "#layerbar" ).contains(e.target)) return;
      setLayerPanelMode("closed", false);
    });
  }
  /* ---- marker sizing: compact at world zoom, full size when zoomed in ---- */
  var PIN_BASE = 0.8;              // 80% of the original artwork
  // Zoom-dependent shrink applied by the GPU (layer expressions), so a zoom gesture never has to
  // rebuild the marker data: pins keep their exact geographic anchor and simply resize smoothly.
  function pinZoomFactor(z) {
    if (z <= 2.8) return 0.82;
    if (z < 3.2) return 0.82 + (z - 2.8) / 0.4 * 0.10;
    if (z <= 4.8) return 0.92;
    if (z < 5.2) return 0.92 + (z - 4.8) / 0.4 * 0.08;
    return 1;
  }
  function zoomScaled(expr) {
    return ["interpolate", ["linear"], ["zoom"], 2.8, ["*", expr, 0.82], 3.2, ["*", expr, 0.92],
      4.8, ["*", expr, 0.92], 5.2, expr];
  }
  function pinScale() {
    var z = map ? map.getZoom() : 2;
    if (z < 3) return PIN_BASE * 0.82;
    if (z < 5) return PIN_BASE * 0.92;
    return PIN_BASE;
  }
  function sizedIcon(cat, status, sc) {
    return iconFor(cat, status).replace(/width="(\d+)"/, function (m, w) {
      return 'width="' + Math.round(+w * sc) + '"';
    }).replace(/height="(\d+)"/, function (m, h) {
      return 'height="' + Math.round(+h * sc) + '"';
    });
  }

  /* ---- grid clustering: merge markers that would overlap on screen ---- */
  function clusterPoints(pts) {
    if (!map) return pts.map(function (p) { return { pts: [p] }; });
    var z = map.getZoom();
    if (z >= 4) {
      if (!filters.recovery) return pts.map(function (p) { return { pts: [p] }; });
      // Only the opt-in layer gets a shared selector when it overlaps an existing place.
      // Never displace individual coordinates or alter the old clustering when the layer is off.
      var used = {}, shared = [], projected = pts.map(function(p){return map.project([p.o.lon,p.o.lat]);});
      pts.forEach(function (p, i) {
        if (p.cat !== "recovery" || used[i]) return;
        var origin = projected[i], group = { pts: [p] };
        used[i] = true;
        pts.forEach(function (other, j) {
          if (used[j]) return;
          var point = projected[j];
          var dx = point.x - origin.x, dy = point.y - origin.y;
          if (dx * dx + dy * dy < 22 * 22) { used[j] = true; group.pts.push(other); }
        });
        shared.push(group);
      });
      pts.forEach(function (p, i) { if (!used[i]) shared.push({ pts: [p] }); });
      return shared;
    }
    // v24: merge only markers that would really overlap. A world-anchored greedy pass (seeds in a
    // fixed west-to-east order at a half-step quantised zoom) replaces the square grid, which also
    // merged far-apart markers in one cell and kept touching markers apart across a cell edge.
    // Fewer, tighter groups mean fewer markers change when the zoom-out settles.
    var radius = z < 2.5 ? 18 : z < 3.5 ? 15 : 13;                          // screen pixels
    var worldSize = 512 * Math.pow(2, Math.floor(z * 2) / 2);
    var items = [];
    pts.forEach(function (p) {
      var lon = Number(p.o.lon), lat = Math.max(-85.0511, Math.min(85.0511, Number(p.o.lat)));
      if (!isFinite(lon) || !isFinite(lat)) return;
      items.push({ p: p, x: (lon + 180) / 360 * worldSize,
        y: (0.5 - Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) / (2 * Math.PI)) * worldSize, used: false });
    });
    items.sort(function (a, b) { return a.x - b.x || a.y - b.y; });
    var buckets = Object.create(null);
    items.forEach(function (it) {
      var k = Math.floor(it.x / radius) + "|" + Math.floor(it.y / radius);
      (buckets[k] || (buckets[k] = [])).push(it);
    });
    var r2 = radius * radius, order = [];
    items.forEach(function (seed) {
      if (seed.used) return;
      seed.used = true;
      var group = { pts: [seed.p] }, bx = Math.floor(seed.x / radius), by = Math.floor(seed.y / radius);
      for (var gx = bx - 1; gx <= bx + 1; gx++) for (var gy = by - 1; gy <= by + 1; gy++) {
        var list = buckets[gx + "|" + gy];
        if (!list) continue;
        for (var i = 0; i < list.length; i++) {
          var it = list[i];
          if (it.used) continue;
          var dx = it.x - seed.x, dy = it.y - seed.y;
          if (dx * dx + dy * dy <= r2) { it.used = true; group.pts.push(it.p); }
        }
      }
      order.push(group);
    });
    return order;
  }

  var MARKER_SOURCE = "orbita-data-markers";
  var MARKER_POINT_LAYER = "orbita-data-marker-icons";
  var MARKER_POINT_HOVER_LAYER = "orbita-data-marker-hover";
  var MARKER_CLUSTER_SHADOW_LAYER = "orbita-data-cluster-shadow";
  var MARKER_CLUSTER_HALO_LAYER = "orbita-data-cluster-halo";
  var MARKER_CLUSTER_CIRCLE_LAYER = "orbita-data-cluster-circles";
  var MARKER_CLUSTER_LABEL_LAYER = "orbita-data-cluster-labels";
  var MARKER_CLUSTER_HOVER_LAYER = "orbita-data-cluster-hover";
  var MARKER_CLUSTER_HOVER_LABEL_LAYER = "orbita-data-cluster-hover-label";
  var MARKER_IMAGES = {
    launch: "orbita-pin-launch", propulsion: "orbita-pin-propulsion",
    agency: "orbita-pin-agency", satmaker: "orbita-pin-satmaker",
    siteActive: "orbita-pin-site-active", siteInactive: "orbita-pin-site-inactive",
    siteConstruction: "orbita-pin-site-construction", sitePlanned: "orbita-pin-site-planned", recovery: "orbita-pin-recovery",
    components: "orbita-pin-components", payloads: "orbita-pin-payloads", ground_services: "orbita-pin-ground-services",
    inspace_services: "orbita-pin-inspace-services", university_space: "orbita-pin-university-space",
    test_facility: "orbita-pin-test-facility", ground_station: "orbita-pin-ground-station",
    mission_control: "orbita-pin-mission-control", military: "orbita-pin-military"
  };

  // Editorial ORBITA map monograms for the eleven sourced pilot identities.
  // They are distinct from both official company trademarks and category badges.
  var VERIFIED_ENTITY_PINS = {
    "cubespace": { id: "orbita-personal-cubespace", code: "CS", scope: "components" },
    "blue-canyon": { id: "orbita-personal-blue-canyon", code: "BC", scope: "components" },
    "dhv-technology": { id: "orbita-personal-dhv-technology", code: "DH", scope: "components" },
    "surrey-space-centre": { id: "orbita-personal-surrey-space-centre", code: "SS", scope: "university_space" },
    "stanford-space-rendezvous-lab": { id: "orbita-personal-stanford-space-rendezvous-lab", code: "SL", scope: "university_space" },
    "dragonfly-space": { id: "orbita-personal-dragonfly-space", code: "DF", scope: "payloads" },
    "ksat-ground-services": { id: "orbita-personal-ksat-ground-services", code: "KS", scope: "ground_services" },
    "d-orbit": { id: "orbita-personal-d-orbit", code: "DO", scope: "inspace_services" },
    "esa-estec-test-centre": { id: "orbita-personal-esa-estec-test-centre", code: "ET", scope: "test_facility" },
    "esa-cebreros-dsa2": { id: "orbita-personal-esa-cebreros-dsa2", code: "CE", scope: "ground_station" },
    "esa-esoc": { id: "orbita-personal-esa-esoc", code: "EO", scope: "mission_control" },
    "orbita-addnics": { id: "orbita-personal-orbita-addnics", code: "AD", scope: "components" },
    "orbita-alouette": { id: "orbita-personal-orbita-alouette", code: "AL", scope: "components" },
    "orbita-arkedge-space": { id: "orbita-personal-orbita-arkedge-space", code: "AE", scope: "components" },
    "orbita-arumotech": { id: "orbita-personal-orbita-arumotech", code: "AT", scope: "components" },
    "orbita-astrex": { id: "orbita-personal-orbita-astrex", code: "AX", scope: "components" },
    "orbita-composite-tailors": { id: "orbita-personal-orbita-composite-tailors", code: "CT", scope: "components" },
    "orbita-cosmobloom": { id: "orbita-personal-orbita-cosmobloom", code: "CB", scope: "components" },
    "orbita-eagle-industry": { id: "orbita-personal-orbita-eagle-industry", code: "EI", scope: "components" },
    "orbita-genesia": { id: "orbita-personal-orbita-genesia", code: "GE", scope: "components" },
    "orbita-nanobridge-semiconductor": { id: "orbita-personal-orbita-nanobridge-semiconductor", code: "NB", scope: "components" },
    "orbita-nec-space-technologies": { id: "orbita-personal-orbita-nec-space-technologies", code: "NE", scope: "components" },
    "orbita-arcsec": { id: "orbita-personal-orbita-arcsec", code: "AR", scope: "components" },
    "orbita-intuitive-machines": { id: "orbita-personal-orbita-intuitive-machines", code: "IM", scope: "inspace_services" },
    "orbita-astroscale": { id: "orbita-personal-orbita-astroscale", code: "AS", scope: "inspace_services" },
    "orbita-inpe-lit": { id: "orbita-personal-orbita-inpe-lit", code: "LI", scope: "test_facility" },
    "orbita-ksat-svalbard": { id: "orbita-personal-orbita-ksat-svalbard", code: "SV", scope: "ground_station" },
    "orbita-ksat-trollsat": { id: "orbita-personal-orbita-ksat-trollsat", code: "TR", scope: "ground_station" },
    "orbita-ssc-kiruna": { id: "orbita-personal-orbita-ssc-kiruna", code: "SK", scope: "ground_station" },
    "orbita-ssc-santiago": { id: "orbita-personal-orbita-ssc-santiago", code: "SC", scope: "ground_station" },
    "orbita-ssc-dongara": { id: "orbita-personal-orbita-ssc-dongara", code: "DG", scope: "ground_station" },
    "orbita-ssc-south-point": { id: "orbita-personal-orbita-ssc-south-point", code: "SP", scope: "ground_station" },
    "orbita-nasa-wallops-ground": { id: "orbita-personal-orbita-nasa-wallops-ground", code: "WG", scope: "ground_station" },
    "orbita-esa-new-norcia": { id: "orbita-personal-orbita-esa-new-norcia", code: "NN", scope: "ground_station" },
    "orbita-esa-malargue": { id: "orbita-personal-orbita-esa-malargue", code: "ML", scope: "ground_station" },
    "orbita-esa-kiruna": { id: "orbita-personal-orbita-esa-kiruna", code: "EK", scope: "ground_station" },
    "orbita-esa-santa-maria": { id: "orbita-personal-orbita-esa-santa-maria", code: "SM", scope: "ground_station" },
    "orbita-nasa-goldstone": { id: "orbita-personal-orbita-nasa-goldstone", code: "GO", scope: "ground_station" },
    "orbita-nasa-madrid": { id: "orbita-personal-orbita-nasa-madrid", code: "MD", scope: "ground_station" },
    "orbita-nasa-canberra": { id: "orbita-personal-orbita-nasa-canberra", code: "CA", scope: "ground_station" },
    "orbita-dlr-gsoc": { id: "orbita-personal-orbita-dlr-gsoc", code: "GS", scope: "mission_control" },
    "orbita-dlr-columbus-control": { id: "orbita-personal-orbita-dlr-columbus-control", code: "CO", scope: "mission_control" },
    "orbita-ntu-satellite-research": { id: "orbita-personal-orbita-ntu-satellite-research", code: "NT", scope: "university_space" },
    "orbita-delfi-space-lab": { id: "orbita-personal-orbita-delfi-space-lab", code: "DF", scope: "university_space" }
  };
  function svgVerifiedEntityPin(spec) {
    return '<svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="' + BADGE_DROP + '" fill="' + C[spec.scope] + '" stroke="' + BADGE_GOLD + '" stroke-width="1.9" stroke-linejoin="round"/>' +
      '<text x="16" y="19.6" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="11.5" fill="#fff">' + spec.code + '</text></svg>';
  }
  function verifiedEntityPinNames() { return Object.keys(VERIFIED_ENTITY_PINS).map(function (k) { return VERIFIED_ENTITY_PINS[k].id; }); }

  function markerPointKey(p) {
    var o = p && p.o || {};
    var identity = o.id != null ? o.id : (o.en || o.name || "");
    return [p.kind || "point", p.cat || "", identity, o.lon, o.lat].join("|");
  }
  // Stable membership fingerprint: never reuse cluster|0, cluster|1 etc. for unrelated groups.
  // Two independent 32-bit hashes keep keys short even for large clusters.
  // Sorting makes a cluster ID independent of the order in which data loads.
  function stableClusterKey(points) {
    var keys = points.map(markerPointKey).sort();
    var a = 2166136261, b = 2246822519;
    keys.forEach(function (key) {
      // Length-delimit each identity so ["ab", "c"] != ["a", "bc"].
      var part = key.length + ":" + key + ";";
      for (var i = 0; i < part.length; i++) {
        var code = part.charCodeAt(i);
        a = Math.imul(a ^ code, 16777619) >>> 0;
        b = Math.imul(b ^ code, 3266489917) >>> 0;
      }
    });
    return "cluster|" + keys.length + "|" + a.toString(36) + "|" + b.toString(36);
  }
  function markerIconImage(p) {
    var identity = p.o && VERIFIED_ENTITY_PINS[String(p.o.id || "")];
    if (identity && identity.scope === p.cat) return identity.id;
    if (p.cat !== "site" && BADGE_ART[p.cat]) return MARKER_IMAGES[p.cat];
    if (p.cat === "recovery") return MARKER_IMAGES.recovery;
    if (p.cat === "satmaker") return MARKER_IMAGES.satmaker;
    if (p.cat === "launch") return MARKER_IMAGES.launch;
    if (p.cat === "propulsion") return MARKER_IMAGES.propulsion;
    if (p.cat === "agency") return MARKER_IMAGES.agency;
    if (p.o && (p.o.status === "inactive" || p.o.status === "dormant" || p.o.status === "unknown")) return MARKER_IMAGES.siteInactive;
    if (p.o && p.o.status === "under_construction") return MARKER_IMAGES.siteConstruction;
    if (p.o && p.o.status === "planned") return MARKER_IMAGES.sitePlanned;
    return MARKER_IMAGES.siteActive;
  }
  function markerSvgWithShadow(svg) {
    var rootEnd = svg.indexOf(">"), closeAt = svg.lastIndexOf("</svg>");
    if (rootEnd < 0 || closeAt < 0) return svg;
    var root = svg.slice(0, rootEnd + 1);
    var inner = svg.slice(rootEnd + 1, closeAt);
    if (!/\bxmlns=/.test(root)) root = root.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    root = root.replace(/\bwidth="(\d+)"/, function (_, w) { return 'width="' + (Number(w) * 2) + '"'; })
      .replace(/\bheight="(\d+)"/, function (_, h) { return 'height="' + (Number(h) * 2) + '"'; });
    return root + '<defs><filter id="orbita-pin-shadow" x="-35%" y="-25%" width="170%" height="170%">' +
      '<feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="blur"/><feOffset in="blur" dx="0" dy="2" result="offsetBlur"/>' +
      '<feComponentTransfer in="offsetBlur" result="shadow"><feFuncA type="linear" slope=".55"/></feComponentTransfer>' +
      '<feMerge><feMergeNode in="shadow"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
      '<g filter="url(#orbita-pin-shadow)">' + inner + '</g></svg>';
  }
  function clusterLabelImageId(n) { return "orbita-cluster-label-" + LANG + "-" + String(n); }
  function addClusterLabelImages(labelSpecs) {
    if (!map) return;
    var pending = [];
    Object.keys(labelSpecs).forEach(function (id) {
      try { if (map.hasImage(id)) return; } catch (e) { return; }
      var text = String(labelSpecs[id]);
      pending.push({ id: id, text: text, width: Math.max(18, text.length * 8 + 4), offset: 0 });
    });
    if (!pending.length) return;
    var scale = 2, height = 16, totalWidth = 0;
    pending.forEach(function (spec) { spec.offset = totalWidth; totalWidth += spec.width; });
    var canvas = document.createElement("canvas");
    canvas.width = totalWidth * scale; canvas.height = height * scale;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(scale, scale);
    ctx.clearRect(0, 0, totalWidth, height);
    ctx.font = "700 11.5px Arial, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fff";
    pending.forEach(function (spec) {
      ctx.fillText(spec.text, spec.offset + spec.width / 2, height / 2, spec.width - 2);
    });
    var atlas;
    try {
      atlas = ctx.getImageData(0, 0, canvas.width, canvas.height);
    } catch (e) {
      pending.forEach(function (spec) {
        console.warn("cluster label image install:", spec.id, e && e.message || e);
      });
      return;
    }
    pending.forEach(function (spec) {
      try {
        var imageWidth = spec.width * scale, imageHeight = height * scale;
        var image = ctx.createImageData(imageWidth, imageHeight);
        for (var row = 0; row < imageHeight; row++) {
          var from = (row * canvas.width + spec.offset * scale) * 4;
          var to = row * imageWidth * 4;
          image.data.set(atlas.data.subarray(from, from + imageWidth * 4), to);
        }
        map.addImage(spec.id, image, { pixelRatio: scale });
      } catch (e) {
        console.warn("cluster label image install:", spec.id, e && e.message || e);
      }
    });
  }
  function ensureCurrentClusterLabelImages() {
    if (!map) return;
    var labelSpecs = Object.create(null);
    markerFeatureCollection.features.forEach(function (feature) {
      var props = feature.properties || {};
      if (props.markerType === "cluster" && props.clusterLabelImage && !labelSpecs[props.clusterLabelImage]) {
        labelSpecs[props.clusterLabelImage] = props.clusterLabelText;
      }
    });
    addClusterLabelImages(labelSpecs);
  }
  function markerImageSvgSpecs() {
    return [
      [MARKER_IMAGES.siteActive, siteBadge("active")],
      [MARKER_IMAGES.siteInactive, siteBadge("inactive")],
      [MARKER_IMAGES.siteConstruction, siteBadge("under_construction")],
      [MARKER_IMAGES.sitePlanned, siteBadge("planned")]
    ].concat(Object.keys(BADGE_ART).filter(function (key) { return key !== "site"; }).map(function (key) {
      return [MARKER_IMAGES[key], svgBadge(key, C[key])];
    })).concat(Object.keys(VERIFIED_ENTITY_PINS).map(function (key) {
      var spec = VERIFIED_ENTITY_PINS[key];
      return [spec.id, svgVerifiedEntityPin(spec)];
    }));
  }
  function addMarkerImage(id, svg, generation) {
    if (!markerImagePromises[id]) {
      markerImagePromises[id] = new Promise(function (resolve) {
        var image = new Image();
        image.onload = function () { resolve(image); };
        image.onerror = function () {
          // A transient SVG decode failure must not poison all later style swaps.
          delete markerImagePromises[id];
          console.warn("marker image failed:", id); resolve(null);
        };
        image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      });
    }
    return markerImagePromises[id].then(function (image) {
      if (image) decodedMarkerImages[id] = image;
      if (!image || !map || generation !== mapStyleGeneration || mapStyleTransitionPending) return;
      try { if (!map.hasImage(id)) map.addImage(id, image, { pixelRatio: 2 }); }
      catch (e) { console.warn("marker image install:", id, e && e.message || e); }
    });
  }
  function requiredMarkerImageIds() {
    var ids = Object.create(null);
    Object.keys(MARKER_IMAGES).forEach(function(k){ids[MARKER_IMAGES[k]]=true;});
    markerFeatureCollection.features.forEach(function(feature){
      var p=feature.properties||{};
      if(p.markerType==="point" && p.iconImage)ids[p.iconImage]=true;
    });
    return Object.keys(ids);
  }
  function ensureMarkerImages(generation) {
    var required=requiredMarkerImageIds(), wanted=new Set(required);
    var staticJobs=markerImageSvgSpecs().filter(function(spec){return wanted.has(spec[0]) && !map.hasImage(spec[0]);})
      .map(function(spec){return addMarkerImage(spec[0],markerSvgWithShadow(spec[1]),generation);});
    return Promise.all(staticJobs).then(function () {
      if (generation !== mapStyleGeneration || mapStyleTransitionPending || !map) return false;
      var allPresent=required.every(function(id){try{return !!map.hasImage(id);}catch(e){return false;}});
      if(!allPresent)return false;
      ensureCurrentClusterLabelImages();
      return true;
    });
  }
  function markerClusterFilter() { return ["==", ["get", "markerType"], "cluster"]; }
  function markerPointFilter() { return ["==", ["get", "markerType"], "point"]; }
  function markerNeverFilter() { return ["==", ["get", "markerKey"], "__none__"]; }
  function setMarkerHoverFilters() {
    if (!map) return;
    var kind = markerHoverKind, key = markerHoverKey;
    try {
      if (map.getLayer(MARKER_POINT_HOVER_LAYER)) map.setFilter(MARKER_POINT_HOVER_LAYER,
        key && kind === "point" ? ["all", markerPointFilter(), ["==", ["get", "markerKey"], key]] : markerNeverFilter());
      if (map.getLayer(MARKER_CLUSTER_HOVER_LAYER)) map.setFilter(MARKER_CLUSTER_HOVER_LAYER,
        key && kind === "cluster" ? ["all", markerClusterFilter(), ["==", ["get", "markerKey"], key]] : markerNeverFilter());
      if (map.getLayer(MARKER_CLUSTER_HOVER_LABEL_LAYER)) map.setFilter(MARKER_CLUSTER_HOVER_LABEL_LAYER,
        key && kind === "cluster" ? ["all", markerClusterFilter(), ["==", ["get", "markerKey"], key]] : markerNeverFilter());
    } catch (e) {}
  }
  function ensureMapHoverTooltip() {
    if (!map || !map.getContainer) return null;
    var container = map.getContainer();
    if (!container) return null;
    if (mapHoverTooltip && mapHoverTooltip.parentNode === container) return mapHoverTooltip;
    var tip = document.createElement("div");
    tip.className = "orbita-marker-tooltip";
    tip.setAttribute("role", "tooltip");
    tip.setAttribute("aria-hidden", "true");
    tip.style.cssText = "position:absolute;z-index:30;display:none;pointer-events:none;" +
      "max-width:min(340px,calc(100% - 16px));padding:7px 11px;border-radius:5px;" +
      "color:#f6f9ff;background:#111f31;border:1px solid rgba(212,224,242,.48);" +
      "box-shadow:0 3px 14px rgba(0,0,0,.35);font:500 13px/1.5 system-ui,sans-serif;" +
      "white-space:normal;overflow-wrap:anywhere;text-align:start;";
    tip.dir = LANG === "en" ? "ltr" : "rtl";
    container.appendChild(tip);
    mapHoverTooltip = tip;
    return tip;
  }
  function mapHoverLabel(key, kind) {
    if (!key) return "";
    if (kind === "point") {
      var p = markerPointsByKey[key];
      return p ? (name(p.o) + (p.cat === "recovery" ?
        (LANG === "fa" ? " — موقعیت مرجع" : " — reference location") : "")) : "";
    }
    if (kind === "cluster") {
      var members = markerClustersByKey[key];
      return members && members.length ? markerClusterTitle(members.length) : "";
    }
    return "";
  }
  function positionMapHoverTooltip(point) {
    if (!mapHoverTooltip || !point || mapHoverTooltip.style.display === "none") return;
    var container = map && map.getContainer && map.getContainer();
    if (!container) return;
    var w = container.clientWidth || 0, h = container.clientHeight || 0;
    var tipWidth = mapHoverTooltip.offsetWidth || 180;
    var half = Math.min(tipWidth / 2 + 9, w / 2);
    var x = Math.max(half, Math.min(w - half, Number(point.x) || 0));
    var y = Math.max(10, Math.min(h - 10, Number(point.y) || 0));
    mapHoverTooltip.style.left = x + "px";
    var tipHeight = mapHoverTooltip.offsetHeight || 30;
    if (y - tipHeight - 13 < 8) {
      mapHoverTooltip.style.top = y + 18 + "px";
      mapHoverTooltip.style.transform = "translate(-50%,0)";
    } else {
      mapHoverTooltip.style.top = y - 13 + "px";
      mapHoverTooltip.style.transform = "translate(-50%,-100%)";
    }
  }
  function hideMapHoverTooltip() {
    if (!mapHoverTooltip) return;
    mapHoverTooltip.textContent = "";
    mapHoverTooltip.style.display = "none";
    mapHoverTooltip.setAttribute("aria-hidden", "true");
  }
  function setMapMarkerHover(key, kind, screenPoint) {
    key = key || ""; kind = key ? kind : "";
    var label = mapHoverLabel(key, kind);
    if (!label) { key = ""; kind = ""; }
    if (key !== markerHoverKey || kind !== markerHoverKind) {
      markerHoverKey = key; markerHoverKind = kind;
      setMarkerHoverFilters();
    }
    // Never use canvas.title: the whole WebGL map shares one native tooltip, which
    // can display SUPARCO (Pakistan) over an unrelated marker in Iran.
    var canvas = map && map.getCanvas();
    if (canvas) canvas.removeAttribute("title");
    if (label) {
      var tip = ensureMapHoverTooltip();
      if (tip) {
        tip.dir = LANG === "en" ? "ltr" : "rtl";
        if (tip.textContent !== label) tip.textContent = label;
        tip.style.display = "block";
        tip.setAttribute("aria-hidden", "false");
        positionMapHoverTooltip(screenPoint);
      }
    } else hideMapHoverTooltip();
    syncMapCursor();
  }
  function clearMarkerHoverState() {
    if (markerHoverFrame) cancelAnimationFrame(markerHoverFrame);
    markerHoverFrame = 0; pendingMarkerHoverKey = ""; pendingMarkerHoverKind = "";
    if (markerHoverKey) { markerHoverKey = ""; markerHoverKind = ""; setMarkerHoverFilters(); }
    hideMapHoverTooltip();
    var canvas = map && map.getCanvas();
    if (canvas) canvas.removeAttribute("title");
    syncMapCursor();
  }
  // Resolve exactly one interaction target per mouse position. No per-layer
  // mousemove/mouseleave listeners, so country and marker cannot race to set hover.
  // mousemove can fire far above the display rate on desktop. Each event used to run a
  // queryRenderedFeatures plus a projection of every marker; process only the latest event per frame.
  var unifiedMouseFrame = 0, unifiedMouseEvent = null;
  function handleUnifiedMapMouseMove(e) {
    if (!map || !e || !e.point) return;
    if (typeof requestAnimationFrame !== "function") { processUnifiedMapMouseMove(e); return; }
    unifiedMouseEvent = e;
    if (unifiedMouseFrame) return;
    unifiedMouseFrame = requestAnimationFrame(function () {
      unifiedMouseFrame = 0;
      var ev = unifiedMouseEvent; unifiedMouseEvent = null;
      if (!map || !ev || (map.isMoving && map.isMoving())) return;
      processUnifiedMapMouseMove(ev);
    });
  }
  function processUnifiedMapMouseMove(e) {
    if (!map || !e || !e.point) return;
    var hits = interactionFeaturesAtPoint(e.point, true);
    var feature = markerFeatureFromHits(hits);
    // Rendered stale features block the country hover, but can never display
    // a title or open a dossier from a newer snapshot with the same coordinates.
    if (feature) {
      var props = feature.properties || {};
      var kind = props.markerType === "cluster" ? "cluster" : "point";
      var key = props.markerKey || "";
      clearCountryHoverState();
      setMapMarkerHover(key, kind, e.point);
      return;
    }
    // Symbol images may have a visually interactive edge outside MapLibre's
    // symbol collision box. A small projection-based fallback covers that edge.
    // Only currently published features qualify; never reuse a stale rendered ID.
    var nearest = markerFeatureNearPoint(e.point);
    if (nearest) {
      var np = nearest.properties || {};
      clearCountryHoverState();
      setMapMarkerHover(np.markerKey, np.markerType === "cluster" ? "cluster" : "point", e.point);
      return;
    }
    if (markerHoverKey || pendingMarkerHoverKey) clearMarkerHoverState();
    if (map.getZoom() >= COUNTRY_HOVER_MAX_ZOOM) { clearCountryHoverState(); return; }
    var country = hits.find(function (f) {
      return f && f.layer && f.layer.id === countryInteractionEventLayer;
    });
    var countryName = country && country.properties && country.properties.NAME || "";
    if (countryHoverFrame) { cancelAnimationFrame(countryHoverFrame); countryHoverFrame = 0; }
    pendingHoveredCountryName = "";
    setHoveredCountry(countryName);
    syncMapCursor();
  }
  function bindMarkerHoverEvents() {
    if (!map || markerHoverEventsBound) return;
    map.on("mousemove", handleUnifiedMapMouseMove);
    markerHoverEventsBound = true;
  }
  function addMarkerLayerIfMissing(layer) {
    if (!map.getLayer(layer.id)) map.addLayer(layer);
  }
  function ensureMarkerLayers(force) {
    if (!map) return Promise.resolve(false);
    try { if (!force && map.isStyleLoaded && !map.isStyleLoaded()) return Promise.resolve(false); } catch (e) { return Promise.resolve(false); }
    if (markerLayerEnsurePromise) return markerLayerEnsurePromise;
    var generation = mapStyleGeneration;
    var job = ensureMarkerImages(generation).then(function (imagesReady) {
      if (!imagesReady || !map || generation !== mapStyleGeneration || mapStyleTransitionPending || !map.getStyle()) return false;
      if(requiredMarkerImageIds().some(function(id){return !map.hasImage(id);})) return false;
      if (!map.getSource(MARKER_SOURCE)) {
        map.addSource(MARKER_SOURCE, { type: "geojson", data: markerFeatureCollection, promoteId: "markerKey", maxzoom: 9, buffer: 128, tolerance: 0 });
        var createdSource = map.getSource(MARKER_SOURCE);
        if (createdSource) publishedMarkerSnapshots.set(createdSource, markerFeatureCollection);
      }
      var clusterFilter = markerClusterFilter(), pointFilter = markerPointFilter();
      addMarkerLayerIfMissing({ id: MARKER_CLUSTER_SHADOW_LAYER, type: "circle", source: MARKER_SOURCE, filter: clusterFilter,
        paint: { "circle-radius": zoomScaled(["get", "clusterRadius"]), "circle-color": "rgba(0,0,0,.55)", "circle-opacity": 0.5,
          "circle-blur": 0.55, "circle-translate": [0, 2] } });
      addMarkerLayerIfMissing({ id: MARKER_CLUSTER_HALO_LAYER, type: "circle", source: MARKER_SOURCE, filter: clusterFilter,
        paint: { "circle-radius": zoomScaled(["get", "clusterHaloRadius"]), "circle-color": ["get", "clusterColor"], "circle-opacity": 0.26 } });
      addMarkerLayerIfMissing({ id: MARKER_CLUSTER_CIRCLE_LAYER, type: "circle", source: MARKER_SOURCE, filter: clusterFilter,
        paint: { "circle-radius": zoomScaled(["get", "clusterRadius"]), "circle-color": ["get", "clusterColor"],
          "circle-stroke-color": BADGE_GOLD, "circle-stroke-width": zoomScaled(["get", "clusterStrokeWidth"]) } });
      addMarkerLayerIfMissing({ id: MARKER_CLUSTER_LABEL_LAYER, type: "symbol", source: MARKER_SOURCE, filter: clusterFilter,
        layout: { "icon-image": ["get", "clusterLabelImage"], "icon-size": 1, "icon-anchor": "center",
          "icon-allow-overlap": true, "icon-ignore-placement": true, "icon-padding": 0 } });
      addMarkerLayerIfMissing({ id: MARKER_POINT_LAYER, type: "symbol", source: MARKER_SOURCE, filter: pointFilter,
        layout: { "icon-image": ["get", "iconImage"], "icon-size": zoomScaled(["get", "iconScale"]), "icon-anchor": "bottom",
          "icon-allow-overlap": true, "icon-ignore-placement": true, "icon-padding": 0 } });
      addMarkerLayerIfMissing({ id: MARKER_POINT_HOVER_LAYER, type: "symbol", source: MARKER_SOURCE, filter: markerNeverFilter(),
        layout: { "icon-image": ["get", "iconImage"], "icon-size": zoomScaled(["*", ["get", "iconScale"], 1.28]), "icon-anchor": "bottom",
          "icon-allow-overlap": true, "icon-ignore-placement": true, "icon-padding": 0 } });
      addMarkerLayerIfMissing({ id: MARKER_CLUSTER_HOVER_LAYER, type: "circle", source: MARKER_SOURCE, filter: markerNeverFilter(),
        paint: { "circle-radius": zoomScaled(["*", ["get", "clusterRadius"], 1.16]), "circle-color": ["get", "clusterColor"],
          "circle-stroke-color": BADGE_GOLD, "circle-stroke-width": zoomScaled(["*", ["get", "clusterStrokeWidth"], 1.16]) } });
      addMarkerLayerIfMissing({ id: MARKER_CLUSTER_HOVER_LABEL_LAYER, type: "symbol", source: MARKER_SOURCE, filter: markerNeverFilter(),
        layout: { "icon-image": ["get", "clusterLabelImage"], "icon-size": 1.16, "icon-anchor": "center",
          "icon-allow-overlap": true, "icon-ignore-placement": true, "icon-padding": 0 } });
      var source = map.getSource(MARKER_SOURCE);
      publishMarkerSnapshot(source);
      bindMarkerHoverEvents();
      return true;
    }).catch(function (e) {
      console.warn("marker source/layers:", e && e.message || e);
      return false;
    }).then(function (ok) {
      if (markerLayerEnsurePromise === job) markerLayerEnsurePromise = null;
      return ok;
    });
    markerLayerEnsurePromise = job;
    return job;
  }
  // Temporary screen-space safety net for the native point tiles. Only paint
  // markers missing from the current WebGL frame while its marker source is
  // rebuilding. No extra network requests, DOM pins, or hit-test targets.
  var decodedMarkerImages = Object.create(null), markerBridgeCanvas = null, markerBridgeActive = false;
  function clearMarkerBridge() {
    if (markerBridgeCanvas && markerBridgeActive) {
      markerBridgeCanvas.style.display = "none";
      markerBridgeActive = false;
    }
  }
  function paintMissingMarkers() {
    if (!map || !map.isSourceLoaded ||
        (map.getLayer(MARKER_POINT_LAYER) && map.getLayoutProperty && map.getLayoutProperty(MARKER_POINT_LAYER,"visibility")==="none")) {
      clearMarkerBridge(); return;
    }
    // Query only during marker-source loading, never for ordinary settled frames.
    var nativeReady=!!(map.getSource(MARKER_SOURCE) && map.getLayer(MARKER_POINT_LAYER) && map.getLayer(MARKER_CLUSTER_CIRCLE_LAYER));
    var mapBusy = !!(map.isZooming && map.isZooming()) || !!(map.isMoving && map.isMoving());
    if (mapBusy && nativeReady) { clearMarkerBridge(); return; }
    if (nativeReady && !mapStyleTransitionPending && map.isSourceLoaded(MARKER_SOURCE)) { clearMarkerBridge(); return; }
    var features = markerFeatureCollection.features;
    if (!features.length) { clearMarkerBridge(); return; }
    var container = map.getCanvasContainer(), w=container.clientWidth, h=container.clientHeight;
    if (!w || !h) { clearMarkerBridge(); return; }
    var visible = Object.create(null);
    try {
      if(nativeReady)map.queryRenderedFeatures([[0,0],[w,h]],{layers:[MARKER_POINT_LAYER,MARKER_CLUSTER_CIRCLE_LAYER]})
        .forEach(function(f){if(f.properties)visible[f.properties.markerKey]=true;});
    } catch(e) { clearMarkerBridge(); return; }
    var missing=[];
    features.forEach(function(f){
      var p=f.properties;
      if(visible[p.markerKey])return;
      var xy=map.project(f.geometry.coordinates);
      if(xy.x>=-40 && xy.x<=w+40 && xy.y>=-40 && xy.y<=h+40) missing.push([p,xy]);
    });
    if (!missing.length) { clearMarkerBridge(); return; }
    if (!markerBridgeCanvas) {
      markerBridgeCanvas=document.createElement("canvas");
      markerBridgeCanvas.setAttribute("aria-hidden","true");
      markerBridgeCanvas.className="keyban-marker-bridge";
      container.appendChild(markerBridgeCanvas);
    }
    var canvas=markerBridgeCanvas, dpr=Math.min(window.devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    var ctx=canvas.getContext("2d"); if(!ctx)return;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    var zf=pinZoomFactor(map.getZoom());
    missing.forEach(function(pair){
      var p=pair[0], xy=pair[1];
      if(p.markerType==="cluster"){
        ctx.beginPath();ctx.arc(xy.x,xy.y,p.clusterHaloRadius*zf,0,Math.PI*2);
        ctx.globalAlpha=.26;ctx.fillStyle=p.clusterColor;ctx.fill();ctx.globalAlpha=1;
        ctx.beginPath();ctx.arc(xy.x,xy.y,p.clusterRadius*zf,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle=BADGE_GOLD;ctx.lineWidth=p.clusterStrokeWidth*zf;ctx.stroke();
        ctx.fillStyle="#fff";ctx.font="700 11.5px Arial,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.fillText(p.clusterLabelText,xy.x,xy.y);
      }else{
        var img=decodedMarkerImages[p.iconImage];
        if(!img)return;
        var iw=img.naturalWidth*p.iconScale*zf/2, ih=img.naturalHeight*p.iconScale*zf/2;
        ctx.drawImage(img,xy.x-iw/2,xy.y-ih,iw,ih);
      }
    });
    canvas.style.display="block";markerBridgeActive=true;
  }
  function markerFeature(p, sc) {
    var key = markerPointKey(p), lon = Number(p.o.lon), lat = Number(p.o.lat);
    return {
      type: "Feature", id: key,
      properties: { markerKey: key, markerType: "point", iconImage: markerIconImage(p), iconScale: sc,
        markerTitle: name(p.o), markerCategory: p.cat },
      geometry: { type: "Point", coordinates: [lon, lat] }
    };
  }
  function markerClusterTitle(n) {
    return LANG === "fa" ? "مشاهده فهرست " + n + " مورد در این ناحیه" : "View list of " + n + " items in this area";
  }
  function updateRecoveryDomMarker(marker, p, sc) {
    var el = marker.getElement(), title = name(p.o) + (LANG === "fa" ? " — موقعیت مرجع" : " — reference location");
    el.__orbitaRecoveryPoint = p;
    el.title = title; el.dataset.recoveryId = p.o.id;
    el.setAttribute("aria-label", title);
    var svg = sizedIcon(p.cat, p.o.status, sc);
    if (el.__orbitaRecoverySvg !== svg) { el.innerHTML = svg; el.__orbitaRecoverySvg = svg; }
    marker.setLngLat([p.o.lon, p.o.lat]);
    return marker;
  }
  function recoveryDomMarker(p, sc) {
    var el = document.createElement("div");
    el.className = "pin";
    el.setAttribute("role", "button"); el.tabIndex = 0;
    el.addEventListener("pointerenter", function () {
      clearCountryHoverState(); // DOM recovery pins sit above the MapLibre canvas.
      clearMarkerHoverState();
    });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); el.click(); }
    });
    el.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var current = el.__orbitaRecoveryPoint;
      if (!current) return;
      var lngLat = [current.o.lon, current.o.lat];
      if (selectedCountryName) setSelectedCountry("");
      clearCountryHoverState();
      openDetail(current);
      map.flyTo({ center: lngLat, zoom: Math.max(map.getZoom(), 4.5), duration: 900 });
    });
    var marker = new maplibregl.Marker({ element: el, anchor: "bottom" })
      .setLngLat([p.o.lon, p.o.lat]).addTo(map);
    return updateRecoveryDomMarker(marker, p, sc);
  }
  function markerInteractionLayerIds() {
    if (!map) return [];
    // Include the enlarged hover artwork: otherwise its visible edge is clickable as a country.
    return [MARKER_POINT_HOVER_LAYER, MARKER_CLUSTER_HOVER_LABEL_LAYER, MARKER_CLUSTER_HOVER_LAYER,
      MARKER_POINT_LAYER, MARKER_CLUSTER_LABEL_LAYER, MARKER_CLUSTER_CIRCLE_LAYER, MARKER_CLUSTER_HALO_LAYER]
      .filter(function (id) { return !!map.getLayer(id); });
  }
  function interactionFeaturesAtPoint(point, includeCountry) {
    if (!map || !point) return [];
    var layers = markerInteractionLayerIds();
    if (includeCountry && map.getZoom() < COUNTRY_HOVER_MAX_ZOOM && countryInteractionEventLayer &&
        map.getLayer(countryInteractionEventLayer)) layers.push(countryInteractionEventLayer);
    if (!layers.length) return [];
    try { return map.queryRenderedFeatures(point, { layers: layers }) || []; } catch (e) { return []; }
  }
  function markerFeatureFromHits(hits) {
    hits = hits || [];
    var pointFeature = hits.find(function (f) {
      return f && f.properties && f.properties.markerKey && f.properties.markerType === "point";
    });
    return pointFeature || hits.find(function (f) { return f && f.properties && f.properties.markerKey; }) || null;
  }
  // A narrow screen-space fallback for brief GeoJSON/style update gaps. Click-only: no
  // geometry scanning on mousemove. Only current feature positions and installed layers qualify.
  // Screen positions of the published markers, recomputed only when the camera or the snapshot changes.
  var markerScreenCache = { sig: "", coll: null, list: [] };
  function markerScreenPositions() {
    var sig = "";
    if (map.getCenter && map.getZoom && map.getBearing && map.getPitch) {
      var c = map.getCenter(), cont = map.getContainer && map.getContainer();
      sig = c.lng + "|" + c.lat + "|" + map.getZoom() + "|" + map.getBearing() + "|" + map.getPitch() + "|" +
        (cont ? cont.clientWidth + "x" + cont.clientHeight : "");
      if (markerScreenCache.coll === markerFeatureCollection && markerScreenCache.sig === sig) return markerScreenCache.list;
    }
    var list = [];
    (markerFeatureCollection.features || []).forEach(function (feature) {
      var xy;
      try { xy = map.project(feature.geometry.coordinates); } catch (err) { return; }
      if (!xy || !Number.isFinite(xy.x) || !Number.isFinite(xy.y)) return;
      list.push({ feature: feature, x: xy.x, y: xy.y });
    });
    if (sig) markerScreenCache = { sig: sig, coll: markerFeatureCollection, list: list };
    return list;
  }
  function markerFeatureNearPoint(point) {
    if (!map || !map.project || !map.getLayer || !map.getLayer(MARKER_POINT_LAYER)) return null;
    var best = null, bestDistance = Infinity;
    markerScreenPositions().forEach(function (entry) {
      var feature = entry.feature, props = feature.properties || {};
      var xy = entry;
      if (Math.abs(point.x - xy.x) > 90 || Math.abs(point.y - xy.y) > 120) return;
      var dx = point.x - xy.x, dy = point.y - xy.y, score;
      if (props.markerType === "cluster") {
        // MapLibre circle radius is measured from the cluster's geographic center.
        var radius = (Number(props.clusterHaloRadius) || 0) * pinZoomFactor(map.getZoom());
        if (dx * dx + dy * dy > (radius + 2) * (radius + 2)) return;
        score = Math.hypot(dx, dy);
      } else if (props.markerType === "point") {
        // Teardrop pin anchored at its point (32 x 40px artwork), scaled with the map zoom.
        var sc = (Number(props.iconScale) || 0.8) * pinZoomFactor(map.getZoom());
        var hoverScale = props.markerKey === markerHoverKey ? 1.28 : 1;
        var halfWidth = Math.max(13, 16 * sc * hoverScale + 2);
        var height = 40 * sc * hoverScale + 2;
        if (Math.abs(dx) > halfWidth || dy > 4 || dy < -height) return;
        score = Math.hypot(dx, dy + height * 0.6);
      } else return;
      if (score < bestDistance) { best = feature; bestDistance = score; }
    });
    return best;
  }
  function markerFeatureAtPoint(point) {
    return markerFeatureFromHits(interactionFeaturesAtPoint(point, false)) || markerFeatureNearPoint(point);
  }
  function handleMarkerMapClick(e) {
    if (!map || !e || !e.point) return false;
    var feature = markerFeatureAtPoint(e.point);
    if (!feature) return false;
    var props = feature.properties || {}, key = props.markerKey;
    if (props.markerType === "cluster") {
      var members = markerClustersByKey[key];
      if (members && members.length) {
        if (selectedCountryName) setSelectedCountry("");
        clearCountryHoverState();
        openClusterList(members);
      }
      // A rendered feature may belong to the previous zoom/filter snapshot.
      // Absorb stale hits rather than opening an unrelated country's dossier.
      return true;
    }
    var point = markerPointsByKey[key];
    if (!point) return true; // stale point must never fall through to country selection
    var lngLat = [point.o.lon, point.o.lat];
    if (selectedCountryName) setSelectedCountry("");
    clearCountryHoverState();
    openDetail(point);
    map.flyTo({ center: lngLat, zoom: Math.max(map.getZoom(), 4.5), duration: 900 });
    return true;
  }
  var clusterZoomBound = false;
  var lastMidZoomRender = 0;
  function scheduleMarkerZoomRefresh(finalUpdate) {
    if (!map || !finalUpdate) return;   // never rebuild marker data mid-gesture: pins stay anchored
    if (markerZoomRefreshTimer) clearTimeout(markerZoomRefreshTimer);
    var z=map.getZoom();
    if (!filters.recovery && z>=4 && lastMarkerZoom>=4) return;   // individual pins: nothing depends on zoom
    markerZoomRefreshTimer=setTimeout(function(){
      markerZoomRefreshTimer=0;
      if (!map) return;
      if (map.isMoving && map.isMoving()) { map.once("moveend", function () { scheduleMarkerZoomRefresh(true); }); return; }
      renderMarkers();
    },120);
  }
  function publishMarkerFeatureCollection() {
    if (!map || mapStyleTransitionPending || (activeMapStyleMode === "offline" && BASEMODE === "online" && suppressCountryInteractionBootstrap)) return;
    var source = map.getSource(MARKER_SOURCE);
    if (source && source.setData) {
      // A source can exist while remote style tiles are still loading. Do not gate marker updates
      // on isStyleLoaded(): zoom/filter changes must reach the GeoJSON worker as soon as possible.
      // MapLibre keeps the current rendered tile until the replacement has been prepared.
      var missingImage = requiredMarkerImageIds().some(function(id){return !map.hasImage(id);});
      if (missingImage) {
        var generation=mapStyleGeneration, snapshot=markerFeatureCollection;
        ensureMarkerImages(generation).then(function(ready){
          if(!map || generation!==mapStyleGeneration || mapStyleTransitionPending)return;
          if(ready || snapshot!==markerFeatureCollection)publishMarkerFeatureCollection();
          else scheduleMapOverlayRepair(150);
        }).catch(function(){scheduleMapOverlayRepair(150);});
        return;
      }
      ensureCurrentClusterLabelImages();
      try { publishMarkerSnapshot(source); } catch (e) {}
      return;
    }
    ensureMarkerLayers(false).then(function (ready) {
      if (!ready || !map) return;
      publishMarkerFeatureCollection();
    }).catch(function () {});
  }
  function renderMarkers(force) {
    if (!map) return;
    lastMarkerZoom = map.getZoom();
    var domSc = pinScale(), sc = PIN_BASE, groups = clusterPoints(filteredPoints());
    var sig = LANG + "|" + (filters.recovery ? domSc : "") + "|" + groups.map(function (g) {
      return g.pts.map(function (p) { return markerPointKey(p) + ":" + (p.o.status || "") + ":" + p.o.lon + "," + p.o.lat + ":" + name(p.o); }).join(";");
    }).join("|");
    if (!force && sig === lastMarkerSig) {
      var currentMarkerSource = map.getSource(MARKER_SOURCE);
      // The feature signature may already be current even though style loading previously
      // prevented publication; reconcile the source before treating this render as a no-op.
      if (currentMarkerSource && currentMarkerSource.setData) {
        if (publishedMarkerSnapshots.get(currentMarkerSource) !== markerFeatureCollection) publishMarkerFeatureCollection();
        return;
      }
      if (!suppressCountryInteractionBootstrap || activeMapStyleMode === "online") ensureMarkerLayers(true);
      return;
    }
    lastMarkerSig = sig;
    clearMarkerHoverState();
    var features = [], pointsByKey = Object.create(null), clustersByKey = Object.create(null);
    var nextRecoveryMarkers = Object.create(null);
    groups.forEach(function (group, index) {
      if (!group || !group.pts || !group.pts.length) return;
      if (group.pts.length === 1 && group.pts[0].cat === "recovery") {
        var rp = group.pts[0], recoveryKey = markerPointKey(rp);
        var recoveryMarker = recoveryMarkersByKey[recoveryKey];
        if (recoveryMarker) updateRecoveryDomMarker(recoveryMarker, rp, domSc);
        else recoveryMarker = recoveryDomMarker(rp, domSc);
        nextRecoveryMarkers[recoveryKey] = recoveryMarker;
        return;
      }
      if (group.pts.length > 1) {
        var counts = Object.create(null), sx = 0, sy = 0;
        group.pts.forEach(function (p) { counts[p.cat] = (counts[p.cat] || 0) + 1; sx += Number(p.o.lon); sy += Number(p.o.lat); });
        var top = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; })[0];
        var color = C[top === "site" ? "site" : top] || C.launch;
        var count = group.pts.length, diameter = Math.round((count > 20 ? 38 : count > 8 ? 34 : 30) * sc);
        var key = stableClusterKey(group.pts);
        var countText = LANG === "fa" ? fmtNum(count) : String(count);
        var labelImage = clusterLabelImageId(count);
        clustersByKey[key] = group.pts.slice();
        features.push({
          type: "Feature", id: key,
          properties: { markerKey: key, markerType: "cluster", clusterCount: count, clusterColor: color,
            clusterRadius: diameter / 2, clusterHaloRadius: diameter / 2 + 4 * sc, clusterStrokeWidth: 2 * sc,
            clusterLabelImage: labelImage, clusterLabelText: countText, clusterTitle: markerClusterTitle(count) },
          geometry: { type: "Point", coordinates: [sx / count, sy / count] }
        });
        return;
      }
      var p = group.pts[0], lon = Number(p.o.lon), lat = Number(p.o.lat);
      if (!Number.isFinite(lon) || !Number.isFinite(lat)) return;
      var f = markerFeature(p, sc);
      pointsByKey[f.properties.markerKey] = p;
      features.push(f);
    });
    Object.keys(recoveryMarkersByKey).forEach(function (key) {
      if (!nextRecoveryMarkers[key]) recoveryMarkersByKey[key].remove();
    });
    recoveryMarkersByKey = nextRecoveryMarkers;
    markerPointsByKey = pointsByKey;
    markerClustersByKey = clustersByKey;
    markerFeatureCollection = { type: "FeatureCollection", features: features };
    publishMarkerFeatureCollection();
    if (!clusterZoomBound) {
      clusterZoomBound = true;
      map.on("zoomend", function () { scheduleMarkerZoomRefresh(true); });
    }
  }

  /* ---- cluster list mode: one click on a cluster opens its members as a clean list ---- */
  var clusterMode = null;   /* null = normal results, otherwise { pts: [...] } */
  function openClusterList(pts) {
    clusterMode = { pts: pts.slice() };
    openSide(false);
    renderList();
    var rl = $("#resultList");
    if (rl) rl.scrollTop = 0;
  }
  window.exitClusterList = function () {
    clusterMode = null;
    renderList();
  };

  // An image.onerror handler is compiled outside this closure's local scope.
  // Build a safely encoded, self-contained fallback so neither apostrophes in
  // SVG attributes nor inaccessible local variables break its JavaScript.
  function fallbackLogoDataUri(glyph, color) {
    var safeColor = /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#38bdf8";
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
      '<rect width="100" height="100" rx="20" fill="#090d16" stroke="' + safeColor + '" stroke-width="3"/>' +
      '<text x="50" y="60" font-family="sans-serif" font-size="32" fill="' + safeColor + '" text-anchor="middle">' +
      glyph + '</text></svg>';
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg).replace(/'/g, "%27");
  }
  function fallbackImageErrorAttribute(url) {
    // Escaping into an HTML attribute is safe because the encoded data URL has no apostrophes.
    return ' onerror="this.onerror=null;this.removeAttribute(\'data-logo-zoom\');this.removeAttribute(\'role\');this.removeAttribute(\'tabindex\');this.src=\'' + esc(url) + '\';"';
  }
  function logoZoomAttrs(label) {
    var entityName = String(label || "").trim();
    var action = LANG === "fa"
      ? "برای بزرگ‌نمایی لوگوی " + (entityName || "مجموعه") + " کلیک کنید"
      : LANG === "ar"
        ? "انقر لتكبير شعار " + (entityName || "الجهة")
        : "Click to enlarge the logo of " + (entityName || "this organization");
    return ' data-logo-zoom="true" role="button" tabindex="0" aria-haspopup="dialog" aria-label="' +
      esc(action) + '" title="' + esc(action) + '"';
  }

  function initLogoZoom() {
    var dialog = $("#logoZoomDialog");
    var image = $("#logoZoomImage");
    var stage = $("#logoZoomStage");
    var title = $("#logoZoomTitle");
    var eyebrow = $("#logoZoomEyebrow");
    var hint = $("#logoZoomHint");
    var closeButton = $("#logoZoomClose");
    if (!dialog || !image || !stage || !title || !closeButton || dialog.dataset.logoZoomBound === "1") return;

    var previousFocus = null;
    dialog.dataset.logoZoomBound = "1";

    function localizedZoomText() {
      var fa = LANG === "fa", ar = LANG === "ar";
      return {
        dialog: fa ? "بزرگ‌نمایی لوگو" : ar ? "تكبير الشعار" : "Logo enlargement",
        eyebrow: fa ? "نمایش لوگو" : ar ? "عرض الشعار" : "Logo preview",
        close: fa ? "بستن پنجره" : ar ? "إغلاق النافذة" : "Close window",
        hint: fa ? "برای بستن، بیرون پنجره کلیک کنید یا کلید Escape را بزنید."
          : ar ? "للإغلاق، انقر خارج النافذة أو اضغط مفتاح Escape."
          : "Click outside the window or press Escape to close.",
        unavailable: fa ? "نمایش این لوگو ممکن نیست." : ar ? "تعذر عرض هذا الشعار." : "This logo could not be displayed."
      };
    }

    function closeZoom() {
      if (dialog.open && typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    }

    function openZoom(source) {
      if (!source) return;
      var src = source.currentSrc || source.getAttribute("src") || source.src || "";
      if (!src) return;

      previousFocus = source;
      var strings = localizedZoomText();
      var label = (source.alt || "").trim();
      var accessibleLabel = (source.getAttribute("aria-label") || "").trim();
      if (!label && accessibleLabel) label = accessibleLabel;

      image.hidden = false;
      image.alt = label || strings.eyebrow;
      image.src = src;
      title.textContent = label || strings.eyebrow;
      if (eyebrow) eyebrow.textContent = strings.eyebrow;
      if (hint) hint.textContent = strings.hint;
      dialog.setAttribute("aria-label", strings.dialog);
      closeButton.setAttribute("aria-label", strings.close);
      dialog.dir = LANG === "en" ? "ltr" : "rtl";

      // Retain the source logo's original contrast surface (light or dark).
      var background = "";
      try {
        var ownBg = window.getComputedStyle(source).backgroundColor;
        if (ownBg && ownBg !== "transparent" && ownBg !== "rgba(0, 0, 0, 0)") background = ownBg;
        if (!background && source.parentElement) {
          var parentBg = window.getComputedStyle(source.parentElement).backgroundColor;
          if (parentBg && parentBg !== "transparent" && parentBg !== "rgba(0, 0, 0, 0)") background = parentBg;
        }
      } catch (e) {}
      stage.style.background = background || "var(--bg2)";

      if (typeof dialog.showModal === "function") {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
      closeButton.focus();
    }

    document.addEventListener("click", function (event) {
      var target = event.target;
      var logo = target && target.closest ? target.closest('img[data-logo-zoom="true"]') : null;
      if (!logo) return;
      event.preventDefault();
      event.stopPropagation();
      openZoom(logo);
    }, true);

    document.addEventListener("keydown", function (event) {
      var target = event.target;
      if (!target || !target.matches || !target.matches('img[data-logo-zoom="true"]')) return;
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      event.stopPropagation();
      openZoom(target);
    }, true);

    closeButton.addEventListener("click", closeZoom);
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) closeZoom();
    });
    dialog.addEventListener("close", function () {
      image.removeAttribute("src");
      image.hidden = false;
      if (previousFocus && document.contains(previousFocus)) {
        try { previousFocus.focus({ preventScroll: true }); }
        catch (e) { previousFocus.focus(); }
      }
      previousFocus = null;
    });
    image.addEventListener("error", function () {
      image.hidden = true;
      if (hint) hint.textContent = localizedZoomText().unavailable;
    });
    image.addEventListener("load", function () {
      image.hidden = false;
    });
  }

  function renderList() {
    var inCluster = !!clusterMode;
    var pts = inCluster ? clusterMode.pts : filteredPoints();
    $("#resCount").textContent = pts.length;
    var defaultLogoSvg = fallbackLogoDataUri("🚀", "#38bdf8");
    var html = "";
    if (inCluster) {
      var n = pts.length;
      var headTxt = LANG === "fa" ? ("فهرست " + n + " مورد در این ناحیه") : ("List of " + n + " items in this area");
      var backTxt = LANG === "fa" ? "بازگشت به همه" : "Back to all";
      html += '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 10px; margin-bottom:8px; background:rgba(0,210,255,0.08); border:1px solid rgba(0,210,255,0.30); border-radius:8px; font-size:11px; font-weight:bold;">' +
        '<span>📋 ' + esc(headTxt) + '</span>' +
        '<button type="button" class="mini-btn" onclick="exitClusterList()" style="cursor:pointer; white-space:nowrap; width:auto; height:auto; font-size:10px; padding:4px 8px;">↩ ' + esc(backTxt) + '</button>' +
        '</div>';
    }
    html += pts.slice(0, 400).map(function (p, i) {
      var sub = (LANG === "fa" ? (p.o.country_fa || p.o.country) : (p.o.country || p.o.country_fa)) || "";
      var logoSrc = p.o.logo_data || p.o.logo;
      var logoBg = p.o.logo_bg === "light" ? "#fff" : "#000";
      var logoHtml = "";
      if (logoSrc) {
        logoHtml = '<div style="width:26px; height:26px; border-radius:6px; background:' + logoBg + '; border:1px solid var(--line); display:flex; align-items:center; justify-content:center; flex:0 0 auto; overflow:hidden; padding:1px;">' +
          '<img src="' + esc(logoSrc) + '" alt="' + esc(name(p.o)) + '"' + logoZoomAttrs(name(p.o)) + fallbackImageErrorAttribute(defaultLogoSvg) + ' style="max-width:100%; max-height:100%; object-fit:contain;" />' +
          '</div>';
      } else {
        var ic = iconFor(p.cat, p.o.status).replace(/width="3\d"/, 'width="17"').replace(/height="40"/, 'height="21"');
        logoHtml = '<span class="ic">' + ic + '</span>';
      }
      return '<div class="res" data-i="' + i + '" style="display:flex; align-items:center; gap:8px;">' + logoHtml +
        '<span class="t"><b>' + esc(name(p.o)) + "</b><span>" + esc(sub) + "</span></span></div>";
    }).join("") || '<div class="up-empty">' + t("no_res") + "</div>";
    $("#resultList").innerHTML = html;
    $$("#resultList .res").forEach(function (el) {
      el.onclick = function () {
        var p = pts[+el.dataset.i];
        if (inCluster) {
          if (p.cat === "recovery") map.flyTo({ center: [p.o.lon, p.o.lat], zoom: 7, duration: 900 });
          else if (window.flyToCoords) window.flyToCoords(p.o.lat, p.o.lon, 7);
          openDetail(p);
        } else {
          map.flyTo({ center: [p.o.lon, p.o.lat], zoom: 5.5, duration: 1100 }); openDetail(p);
        }
        if (window.innerWidth < 900) closeSide();
      };
    });
  }

  function cell(label, val, ltr) {
    if (!val) return "";
    return '<div class="cell' + (ltr ? " ltr" : "") + '"><small>' + esc(label) + "</small><b>" + esc(val) + "</b></div>";
  }


  // Arabic labels for the repeated launch-site infrastructure checklist.
  var INFRA_LABEL_AR = {
    "سکوی پرتاب (Launch Pad)": "منصة الإطلاق",
    "برج پرتاب و خدمات (Launch Tower)": "برج الإطلاق والخدمات",
    "ساختمان مونتاژ موشک (VAB)": "مبنى تجميع المركبات (VAB)",
    "تأسیسات یکپارچه‌سازی (Integration)": "مرفق التكامل",
    "مخازن سوخت و پیشران (Propellant Storage)": "مخازن الوقود والمواد الدافعة",
    "فرآوری محموله (Payload Processing)": "معالجة الحمولة",
    "اتاق کنترل مأموریت (Mission Control)": "مركز التحكم بالمهام",
    "ایستگاه‌های ردیابی (Tracking Station)": "محطات التتبع",
    "رادارهای پایش پرواز (Tracking Radar)": "رادارات تتبع الإطلاق",
    "ایستگاه هواشناسی (Weather Station)": "محطة الأرصاد الجوية",
    "خندق شعله (Flame Trench)": "خندق اللهب",
    "سیستم فوران آب (Water Deluge)": "نظام إغراق المياه",
    "شبکه ریلی / جاده‌ای (Transport Infra)": "شبكة النقل بالسكك الحديدية والطرق",
    "سیستم‌های سوخت‌رسانی (Fueling Systems)": "أنظمة التزويد بالوقود",
    "پادگان و پشتیبانی (Support Base)": "قاعدة الدعم",
    "باند اصلی ۳۸۰۴ متری (Runway 12-30)": "المدرج الرئيسي بطول 3804 أمتار (12–30)",
    "آشیانه‌های اسکیلد کامپوزیتس و شرکت‌ها (Hangars)": "حظائر Skild Composites والشركات",
    "سکوهای تست موتور راکت (Test Stands)": "منصات اختبار المحركات الصاروخية",
    "برج مراقبت (Tower)": "برج المراقبة",
    "گورستان هواپیماها (Storage)": "منطقة تخزين الطائرات",
    "باند ۲٬۷۴۴ متری (Runway)": "مدرج بطول 2744 مترًا",
    "مرکز یکپارچه‌سازی ماهواره (SIF)": "مرفق دمج الأقمار الصناعية (SIF)",
    "پایانهٔ فرودگاهی (Terminal)": "مبنى الركاب",
    "سکوی پرتاب عمودی (Vertical Pad)": "منصة إطلاق عمودية",
    "سکوهای پرتاب راکت کاوشی (Pads)": "منصات إطلاق الصواريخ السبرية",
    "کلیسای تاریخی/موزهٔ فضا (Museum)": "كنيسة تاريخية / متحف الفضاء",
    "مرکز فضایی ویکرام سارابای (VSSC)": "مركز فيكرام ساراباي الفضائي (VSSC)",
    "ایستگاه رادار و تله‌متری (Tracking)": "محطة رادار وقياس عن بُعد",
    "آزمایشگاه‌های یون‌سپهر (Labs)": "مختبرات الأيونوسفير",
    "سکوی پرتاب و برج خدمات (Pad)": "منصة الإطلاق وبرج الخدمات",
    "ساختمان مونتاژ (Assembly)": "مبنى التجميع",
    "ایستگاه کنترل و ردیابی (Control)": "محطة التحكم والتتبع",
    "سکوی تست موتور (Engine Test)": "منصة اختبار المحرك",
    "زیرساخت ریلی/جاده‌ای (Transport)": "بنية النقل بالسكك الحديدية والطرق",
    "سیلوهای پرتاب (Silos)": "صوامع الإطلاق",
    "مرکز فرماندهی (Command)": "مركز القيادة",
    "سالن آماده‌سازی محموله (Payload Prep)": "قاعة إعداد الحمولة",
    "شبکه ریلی (Rail)": "شبكة السكك الحديدية",
    "پادگان پشتیبانی (Support Base)": "قاعدة الدعم",
    "مجتمع تاریخی ۳۳ و دکل وی-۲ (LC-33)": "المجمع التاريخي 33 وبرج V-2 (LC-33)",
    "باند فرود اسپیس هاربر (Space Harbor)": "مدرج Space Harbor",
    "تأسیسات تست ناسا (WSTF)": "منشأة اختبار ناسا (WSTF)",
    "رادار و اپتیک رهگیری (Instrumentation)": "أجهزة الرصد والرادار البصري",
    "موزهٔ موشکی (Museum)": "متحف الصواريخ",
    "سکوی موقت جنسیس": "منصة Genesis المؤقتة",
    "آشیانه یکپارچه‌سازی پرتابگر": "حظيرة دمج مركبات الإطلاق",
    "مرکز کنترل پرتاب و برد": "مركز التحكم بالإطلاق ومدى التتبع",
    "مجتمع LC-1 برای کلاس سنگین": "المجمع LC-1 للمركبات الثقيلة",
    "مجتمع LC-2 برای کلاس میانه": "المجمع LC-2 للمركبات المتوسطة",
    "مجتمع LC-3A/B برای کلاس کوچک و زیرمداری": "المجمع LC-3A/B للمركبات الصغيرة والإطلاقات شبه المدارية"
  };
  var INFRA_LABEL_EN = {
    "سکوی موقت جنسیس": "Temporary Genesis Pad",
    "آشیانه یکپارچه‌سازی پرتابگر": "Launch Vehicle Integration Hangar",
    "مرکز کنترل پرتاب و برد": "Launch and Range Control Center",
    "مجتمع LC-1 برای کلاس سنگین": "LC-1 Heavy-Lift Complex",
    "مجتمع LC-2 برای کلاس میانه": "LC-2 Medium-Lift Complex",
    "مجتمع LC-3A/B برای کلاس کوچک و زیرمداری": "LC-3A/B Small and Suborbital Complex"
  };
  function localizedInfraName(item, locale) {
    var raw = item && item.name ? item.name : "";
    if (locale === "ar") return INFRA_LABEL_AR[raw] || "مرفق في موقع الإطلاق";
    if (locale === "fa") return raw || "—";
    var m = raw.match(/\(([^()]*)\)\s*$/);
    return m ? m[1] : (INFRA_LABEL_EN[raw] || raw || "—");
  }

  function renderSiteDetail(p) {
    var o = p.o, h = "";
    var ic = iconFor(p.cat, o.status).replace(/width="3\d"/, 'width="34"').replace(/height="40"/, 'height="42"');
    var isFa = LANG === "fa", isAr = LANG === "ar";
    var stxt = function (fa, en, ar) { return isFa ? fa : (isAr ? ar : en); };
    function safeEnglish(value, fallback) {
      var v = String(value == null ? "" : value).trim();
      if (!v) return fallback === undefined ? "—" : fallback;
      if (!/[\u0600-\u06FF]/.test(v)) return v;
      var clean = v.replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g, " ")
        .replace(/[،؛؟]/g, " ").replace(/\(\s*\)/g, " ")
        .replace(/\s*([/|·–—-])\s*$/g, "").replace(/\s+/g, " ").trim();
      return /[A-Za-z0-9]/.test(clean) ? clean : (fallback === undefined ? "—" : fallback);
    }
    function arabicOrEnglish(arabicValue, englishValue, fallback) {
      var a = String(arabicValue == null ? "" : arabicValue).trim();
      return a || safeEnglish(englishValue, fallback);
    }
    function safeArabic(value, fallback) {
      var a = String(value == null ? "" : value).trim();
      return a && !/[پچژگکی]/.test(a) ? a : (fallback === undefined ? "" : fallback);
    }

    // Status label & badge class
    var st = o.status || "active";
    var stClass = st === "active" ? "badge-ok" : ((st === "inactive" || st === "dormant") ? "badge-fail" : "badge-constr");
    var stText = statusLabel(st);

    // Header: Arabic names are primary; the official Latin name remains available secondarily.
    h += '<div class="d-head" style="margin-inline-end: 38px;">';
    h += '<div style="display:flex; gap:10px; align-items:center;"><div>' + ic + '</div><div>' +
      '<div class="d-kicker">' + esc(t("cat_site")) + '</div>' +
      '<h2 class="d-title" style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
      esc(name(o)) +
      ' <span class="' + stClass + '" style="padding:2px 8px; border-radius:12px; font-size:10.5px; font-weight:bold; vertical-align:middle;">' + esc(stText) + '</span>' +
      '</h2></div></div>';
    h += '</div>';
    h += '<div class="d-sub"><bdi>' + esc(isFa ? o.en : (isAr ? o.en : o.fa)) + '</bdi></div>';

    // Header photo or clean blueprint illustration.
    h += '<div class="site-photo-box" style="margin-top:8px; margin-bottom:10px; width:100%; height:165px; border-radius:8px; overflow:hidden; border:1px solid var(--line); position:relative; background:#07172b;">';
    if (o.has_photo && o.photo_url) {
      h += '<img src="' + esc(o.photo_url) + '" alt="" aria-hidden="true" class="site-photo-bg" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover; filter:blur(14px) brightness(0.55); transform:scale(1.15);" />';
      h += '<img src="' + esc(o.photo_url) + '" alt="' + esc(name(o)) + '" class="site-photo-img" style="position:relative; width:100%; height:165px; object-fit:contain; z-index:1;" />';
    } else {
      h += "<svg width=\"100%\" height=\"165\" viewBox=\"0 0 380 130\" preserveAspectRatio=\"xMidYMid slice\" xmlns=\"http://www.w3.org/2000/svg\" style=\"background: linear-gradient(135deg, #07172b 0%, #0d2847 100%);\">\n  <defs>\n    <pattern id=\"siteGrid\" width=\"20\" height=\"20\" patternUnits=\"userSpaceOnUse\">\n      <path d=\"M 20 0 L 0 0 0 20\" fill=\"none\" stroke=\"rgba(56, 189, 248, 0.12)\" stroke-width=\"0.8\"/>\n    </pattern>\n  </defs>\n  <rect width=\"100%\" height=\"100%\" fill=\"url(#siteGrid)\" />\n  <circle cx=\"190\" cy=\"65\" r=\"45\" stroke=\"rgba(56, 189, 248, 0.25)\" stroke-width=\"1\" fill=\"none\" stroke-dasharray=\"3 3\"/>\n  <circle cx=\"190\" cy=\"65\" r=\"25\" stroke=\"rgba(56, 189, 248, 0.4)\" stroke-width=\"1\" fill=\"none\"/>\n  <line x1=\"190\" y1=\"10\" x2=\"190\" y2=\"120\" stroke=\"rgba(56, 189, 248, 0.2)\" stroke-width=\"1\"/>\n  <line x1=\"130\" y1=\"65\" x2=\"250\" y2=\"65\" stroke=\"rgba(56, 189, 248, 0.2)\" stroke-width=\"1\"/>\n  <path d=\"M190 48 L202 58 L190 68 L178 58 Z\" fill=\"rgba(56, 189, 248, 0.3)\" stroke=\"#38bdf8\" stroke-width=\"1.5\"/>\n  <path d=\"M190 58 L202 68 L190 78 L178 68 Z\" fill=\"rgba(245, 158, 11, 0.3)\" stroke=\"#f59e0b\" stroke-width=\"1.5\"/>\n</svg>";
    }
    h += '</div>';

    if (o.has_photo && o.photo_url && (o.photo_caption_fa || o.photo_caption_en || o.photo_caption_ar || o.photo_credit)) {
      var pcap = isFa ? (o.photo_caption_fa || o.photo_caption_en) : (isAr ? arabicOrEnglish(o.photo_caption_ar, o.photo_caption_en, "") : (o.photo_caption_en || o.photo_caption_fa));
      h += '<div class="site-photo-meta" style="margin:-6px 0 10px; font-size:10px; line-height:1.9; color:var(--muted);">' +
        (pcap ? '<span style="display:block; font-size:10.5px; color:var(--fg);">' + esc(pcap) + '</span>' : '') +
        (o.photo_credit ? stxt('عکس: ', 'Photo: ', 'حقوق الصورة: ') + esc(isAr ? safeEnglish(o.photo_credit, "—") : o.photo_credit) : '') +
        (o.photo_license ? ' · <bdi>' + esc(isAr ? safeEnglish(o.photo_license, "—") : o.photo_license) + '</bdi>' : '') +
        (o.photo_source_url ? ' · <a href="' + esc(o.photo_source_url) + '" target="_blank" rel="noopener noreferrer" style="color:var(--muted); text-decoration:underline;">' + stxt('منبع تصویر', 'Image source', 'مصدر الصورة') + '</a>' : '') +
        '</div>';
    }

    h += '<div class="d-desc">' + esc(desc(o)) + '</div>';

    var launches = o.launches || [];
    var tot = launches.length;
    var yearCounts = {};
    launches.forEach(function (l) {
      var yr = (l.date || "").split("-")[0];
      if (yr) yearCounts[yr] = (yearCounts[yr] || 0) + 1;
    });

    /* Curated history rows are not a complete aggregate. Never derive site totals from them. */
    var hasExplicitStats = typeof o.stats_total === "number";
    var statTot = hasExplicitStats ? o.stats_total : null;
    var statSucc = hasExplicitStats && typeof o.stats_success === "number" ? o.stats_success : null;
    var statFail = hasExplicitStats && typeof o.stats_fail === "number" ? o.stats_fail : null;
    var statRate = o.stats_complete !== false && statTot != null && statSucc != null && statFail != null && statTot > 0
      ? Math.round((statSucc / statTot) * 100) : null;
    var statTotText = statTot == null ? "—" : ((o.stats_is_minimum === true ? "≥ " : "") + String(statTot));
    var statSuccText = statSucc == null ? "—" : String(statSucc);
    var statFailText = statFail == null ? "—" : String(statFail);
    var statRateText = statRate == null ? "—" : statRate + "%";
    var statsKind = o.stats_kind || "unknown";
    var totalMetricLabel = statsKind === "suborbital"
      ? stxt("مجموع پروازهای زیرمداری", "Documented Suborbital Flights", "الرحلات شبه المدارية الموثقة")
      : statsKind === "reported_research"
        ? stxt("مأموریت‌های پژوهشی گزارش‌شده", "Reported Research Missions", "المهمات البحثية المعلنة")
        : statsKind === "orbital"
          ? stxt("مجموع پرتاب‌های مداری", "Total Orbital Launches", "إجمالي الإطلاقات المدارية")
          : stxt("شمار پرتاب‌های ثبت‌شده (نوع مشخص نیست)", "Recorded Launches (type unspecified)", "الإطلاقات المسجلة (النوع غير محدد)");

    // Three site tabs.
    h += '<div class="site-tabs">';
    h += '<button class="site-tab-btn active" onclick="switchSiteTab(\'overview\', this)">' + stxt("شناسنامه و آمار", "Overview & Stats", "نظرة عامة وإحصاءات") + '</button>';
    h += '<button class="site-tab-btn" onclick="switchSiteTab(\'launches\', this)">' + (isFa ? "تاریخچه و تحلیلی (" + tot + ")" : (isAr ? "سجل الإطلاقات (" + tot + ")" : "Launch History (" + tot + ")")) + '</button>';
    var upcCnt = upcomingCountFor(o.id);
    h += '<button class="site-tab-btn" onclick="switchSiteTab(\'upcoming\', this)">' + stxt("پرتاب‌های پیشِ رو", "Upcoming", "الإطلاقات القادمة") + (upcCnt > 0 ? " (" + upcCnt + ")" : "") + '</button>';
    h += '<button class="site-tab-btn" onclick="switchSiteTab(\'operations\', this)">' + stxt("مشخصات عملیاتی", "Operations & Facilities", "المرافق والتشغيل") + '</button>';
    h += '<button class="site-tab-btn" onclick="switchSiteTab(\'analysis\', this)">' + stxt("تحلیل جغرافیا و زیرساخت", "Analysis & Infra", "التحليل والبنية التحتية") + '</button>';
    h += '</div>';

    // TAB 1: overview and statistics.
    h += '<div id="siteTabOverview" class="site-tab-content active"><div class="grid2">';
    var countryValue = isFa ? (o.country_fa || o.country) : (isAr ? (o.country_ar || countryNameAr(o.country, o.country_iso) || safeEnglish(o.country, "غير محددة")) : (o.country || o.country_fa));
    h += cell(t("country"), countryValue);
    var operatorValue = isAr ? (o.op_ar || safeEnglish(o.op_en || o.op, "—")) : (isFa ? (o.op_fa || o.op || "—") : (o.op_en || o.op || "—"));
    h += cell(t("operator"), operatorValue, true);
    h += cell(t("status"), stText);
    h += cell(t("first_launch"), o.first);
    h += cell(t("pads"), isAr ? (safeArabic(o.pads_ar, "") || safeEnglish(o.pads, "غير متاح بالعربية")) : (isFa ? (o.pads_fa || o.pads) : o.pads), true);
    var approximateCoords = String(o.coordinates_precision || "").indexOf("approximate") === 0;
    var hasCoords = typeof o.lat === "number" && Number.isFinite(o.lat) && typeof o.lon === "number" && Number.isFinite(o.lon);
    var coordDigits = approximateCoords ? 2 : 4;
    var coordinateText = hasCoords ? o.lat.toFixed(coordDigits) + ", " + o.lon.toFixed(coordDigits) : "—";
    if (approximateCoords && hasCoords) coordinateText += isFa ? " (تقریبی)" : (isAr ? " (تقريبي)" : " (approx.)");
    h += cell(t("coords"), coordinateText, true);
    var altRaw = o.alt;
    var altitudeValue = altRaw == null || String(altRaw).trim() === "" ? "—" : (isAr ? safeEnglish(altRaw, "—") : String(altRaw));
    var altitudeUnit = altitudeValue && altitudeValue !== "—" ? stxt("متر", "meters", "متر") : "";
    h += cell(stxt("ارتفاع از دریا", "Altitude", "الارتفاع عن سطح البحر"), altitudeValue, true);
    var azimuthRaw = isAr ? (o.azimuth_ar || safeEnglish(o.azimuth_en || o.azimuth, "—")) : (isFa ? (o.azimuth_fa || o.azimuth) : (o.azimuth_en || o.azimuth));
    var azimuthValue = azimuthRaw == null || String(azimuthRaw).trim() === "" ? "—" : azimuthRaw;
    h += cell(stxt("جهت‌های مجاز پرتاب (ازیموت)", "Launch Azimuths", "اتجاهات الإطلاق (السمت)"), azimuthValue, true);
    var targetOrbitRaw = isAr ? (o.target_orbits_ar || safeEnglish(o.target_orbits_en || o.target_orbits, "—")) : (isFa ? (o.target_orbits_fa || o.target_orbits_en || o.target_orbits) : (o.target_orbits_en || o.target_orbits));
    var targetOrbitValue = targetOrbitRaw == null || String(targetOrbitRaw).trim() === "" ? "—" : targetOrbitRaw;
    h += cell(stxt("مدارهای ثبت‌شده / هدف اصلی", "Recorded / Target Orbits", "المدارات المسجلة / المستهدفة"), targetOrbitValue, true);
    var futureOrbitValue = isAr ? (o.future_orbits_ar || safeEnglish(o.future_orbits_en || o.future_orbits, "غير متاح بالعربية")) : (isFa ? (o.future_orbits_fa || o.future_orbits_en || o.future_orbits) : (o.future_orbits_en || o.future_orbits));
    if (futureOrbitValue) h += cell(stxt("مدار پیشنهادی / آینده", "Future / Proposed Orbits", "مدارات مستقبلية / مقترحة"), futureOrbitValue, true);
    h += '</div>';

    h += '<div class="site-metrics-grid">';
    h += '<div class="site-metric-card gold"><div class="lbl">' + totalMetricLabel + '</div><div class="val">' + statTotText + '</div><div class="lbl">' + stxt("بر پایهٔ شمارِ تجمیعی، نه ردیف‌های گزیده", "Aggregate count, not selected history rows", "إجمالي موثق، لا سجلات تاريخية منتقاة") + '</div></div>';
    h += '<div class="site-metric-card green"><div class="lbl">' + stxt("نرخ موفقیت در دادهٔ قابل‌شمارش", "Success Rate (when outcomes are known)", "معدل النجاح عند توفر النتائج") + '</div><div class="val">' + statRateText + '</div><div class="lbl">' + statSuccText + (isFa ? " موفق / " : (isAr ? " ناجحة / " : " successful / ")) + statFailText + (isFa ? " ناموفق" : (isAr ? " إخفاق" : " failed")) + '</div></div>';
    h += '<div class="site-metric-card"><div class="lbl">' + stxt("ارتفاع از سطح دریا", "Elevation", "الارتفاع") + '</div><div class="val"><bdi>' + esc(altitudeValue) + '</bdi></div><div class="lbl">' + altitudeUnit + '</div></div>';
    h += '<div class="site-metric-card"><div class="lbl">' + stxt("فاصله از خط استوا", "Equator Dist.", "المسافة عن خط الاستواء") + '</div><div class="val" style="font-size:12px; margin-top:5px;"><bdi>' + esc(isAr ? safeEnglish(o.equator_dist, "—") : (o.equator_dist == null || o.equator_dist === "" ? "—" : o.equator_dist)) + '</bdi></div></div>';
    h += '</div>';
    var statsScopeText = isFa ? (o.stats_scope_fa || "") : (isAr ? (safeArabic(o.stats_scope_ar, "") || safeEnglish(o.stats_scope_en, "")) : (o.stats_scope_en || ""));
    if (statsScopeText) h += '<div class="site-stats-scope" style="margin-top:6px; padding:7px 9px; border-inline-start:3px solid var(--accent); color:var(--muted); font-size:10px; line-height:1.5;">' + esc(statsScopeText) + '</div>';
    var countSources = Array.isArray(o.stats_count_query_sources) ? o.stats_count_query_sources : [];
    h += '<div class="raspehr-stats-provenance"><b>'+stxt('تاریخ مبنای آمار','Statistics as of','تاريخ البيانات')+':</b> '+esc(o.stats_asof || stxt('ثبت نشده','Not recorded','غير مسجل'))+
      ' · <b>'+stxt('منبع شمارش','Count source','مصدر الإحصاء')+':</b> '+ (countSources.length ? countSources.map(function(ref,i){return '<a href="'+esc(ref.total_query_url)+'" target="_blank" rel="noopener noreferrer">'+stxt('پرس‌وجوی منبع','Source query','استعلام المصدر')+' '+(i+1)+'</a>';}).join('، ') : stxt('ثبت نشده','Not recorded','غير مسجل'))+'</div>';

    var years = Object.keys(yearCounts).sort();
    var maxVal = 1;
    years.forEach(function (y) { if (yearCounts[y] > maxVal) maxVal = yearCounts[y]; });
    h += '<div class="site-chart-box">';
    h += '<div class="site-chart-head"><span>📊 ' + stxt("رویدادهای منتخب ثبت‌شده بر پایهٔ سال", "Selected recorded events by year", "الأحداث المسجلة المختارة حسب السنة") + '</span><span style="font-size:9.5px; opacity:0.75;">' + stxt("فهرست گزیده؛ نه تاریخچهٔ کامل", "Selected history; not a complete log", "سجل مختار لا يمثل التاريخ كاملاً") + '</span></div>';
    h += '<div class="site-chart-bars" style="direction: ltr;">';
    years.forEach(function (yr) {
      var cnt = yearCounts[yr];
      var pct = Math.max(Math.round((cnt / maxVal) * 100), 12);
      h += '<div class="site-bar-col"><div class="site-bar-fill" style="height:' + pct + '%;"><span class="site-bar-val">' + cnt + '</span></div><span class="site-bar-lbl">' + yr + '</span></div>';
    });
    h += '</div></div>';

    var rockets = o.rockets || [];
    if (rockets.length) {
      h += '<div class="sec-t">' + stxt("پرتابگرهای مورد استفاده", "Launch Vehicles", "مركبات الإطلاق") + '</div><div class="chips">' +
        rockets.map(function (x, idx) {
          var rocketLabel = isAr ? (safeArabic((o.rockets_ar || [])[idx], "") || safeEnglish(x, "—")) : x;
          return '<span class="chip"><bdi>' + esc(rocketLabel) + '</bdi></span>';
        }).join("") + '</div>';
    }
    h += '</div>'; // end overview tab

    // TAB 2: launch history and analytical drawer.
    h += '<div id="siteTabLaunches" class="site-tab-content">';
    h += '<div style="font-size:10.5px; color:var(--muted); margin-bottom:6px;">' + stxt("💡 جهت مشاهده جزئیات فنی و تحلیل علت موفقیت/شکست روی هر پرتاب کلیک کنید:", "💡 Click on any launch row for technical details & analysis:", "💡 انقر على سجل الإطلاق لعرض التفاصيل الفنية وتحليل أسباب النجاح أو الإخفاق:") + '</div>';
    h += '<div class="site-launch-list" style="display:flex; flex-direction:column; gap:6px;">';
    launches.forEach(function (l, idx) {
      var resClass = l.success ? "badge-ok" : "badge-fail";
      var resText = l.success ? stxt("موفق", "Success", "نجاح") : stxt("ناموفق", "Failed", "إخفاق");
      var payloadText = isFa ? (l.payload || l.rocket) : (isAr ? safeArabic(l.payload_ar, "اسم الحمولة غير متاح بالعربية") : (l.payload || l.rocket));
      var rocketText = isAr ? safeEnglish(l.rocket, "مركبة إطلاق غير محددة") : (l.rocket || "—");
      var drawerId = "ldrawer_" + idx;
      h += '<div class="site-launch-item" style="background:var(--bg2); border:1px solid var(--line); border-radius:6px; overflow:hidden;">';
      h += '<div class="site-launch-row" onclick="toggleSiteLaunchDrawer(\'' + drawerId + '\')" style="padding:8px 10px; display:flex; justify-content:space-between; align-items:center; cursor:pointer; font-size:11px; user-select:none;">';
      h += '<div style="display:flex; align-items:center; gap:8px;">';
      h += '<span style="direction:ltr; font-family:monospace; color:var(--accent);"><bdi>' + esc(isAr ? safeEnglish(l.date, "—") : l.date) + '</bdi></span>';
      h += '<b><bdi>' + esc(payloadText) + ' (' + esc(rocketText) + ')</bdi></b>';
      h += '</div>';
      h += '<div><span class="' + resClass + '">' + resText + '</span> <span style="color:var(--accent); font-size:10px; margin-inline-start:4px;">▼</span></div>';
      h += '</div>';

      h += '<div id="' + drawerId + '" class="site-launch-drawer" style="display:none; padding:10px; background:color-mix(in srgb, var(--bg2) 80%, black); border-top:1px solid var(--line); flex-direction:column; gap:8px; font-size:11px;">';
      if (l.has_photo && l.photo_url) {
        h += '<img src="' + esc(l.photo_url) + '" alt="' + esc(payloadText) + '" style="width:100%; height:110px; object-fit:cover; border-radius:5px; border:1px solid var(--line);" />';
      } else {
        h += '<div style="background:rgba(255,255,255,0.03); border:1px dashed var(--line); padding:6px; text-align:center; border-radius:5px; color:var(--muted); font-size:10px;">📷 ' + stxt("تصویر اختصاصی برای این پرتاب ثبت نشده است", "No dedicated photo is available for this launch.", "لا تتوفر صورة مخصصة لهذا الإطلاق.") + '</div>';
      }

      h += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:4px; background:rgba(255,255,255,0.02); padding:6px; border-radius:4px; font-size:10.5px;">';
      h += '<div><span style="color:var(--muted);">' + stxt("زمان UTC:", "Time UTC:", "الوقت (UTC):") + '</span> <b><bdi>' + esc(isAr ? safeEnglish(l.time_utc || "12:00:00 UTC", "—") : (l.time_utc || "12:00:00 UTC")) + '</bdi></b></div>';
      h += '<div><span style="color:var(--muted);">' + stxt("جرم محموله:", "Payload Mass:", "كتلة الحمولة:") + '</span> <b><bdi>' + esc(isAr ? safeEnglish(l.mass_en || l.mass, "—") : (l.mass || "—")) + '</bdi></b></div>';
      h += '<div><span style="color:var(--muted);">' + stxt("نسخه پرتابگر:", "Rocket Variant:", "طراز مركبة الإطلاق:") + '</span> <b><bdi>' + esc(isAr ? safeEnglish(l.rocket_var || l.rocket, "—") : (l.rocket_var || l.rocket || "—")) + '</bdi></b></div>';
      h += '<div><span style="color:var(--muted);">' + stxt("شیب مداری:", "Inclination:", "الميل المداري:") + '</span> <b><bdi>' + esc(isAr ? safeEnglish(l.inc, "—") : (l.inc || "—")) + '</bdi></b></div>';
      h += '<div><span style="color:var(--muted);">' + stxt("مدت مأموریت:", "Duration:", "المدة:") + '</span> <b><bdi>' + esc(isAr ? safeEnglish(l.duration, "—") : (l.duration || "—")) + '</bdi></b></div>';
      var historyOrbit = l.orbit == null || String(l.orbit).trim() === "" ? "—" : (isAr ? safeEnglish(l.orbit, "—") : l.orbit);
      h += '<div><span style="color:var(--muted);">' + stxt("مدار هدف:", "Orbit:", "المدار:") + '</span> <b><bdi>' + esc(historyOrbit) + '</bdi></b></div>';
      h += '</div>';

      h += '<div style="background:rgba(245, 158, 11, 0.08); border:1px solid rgba(245, 158, 11, 0.25); border-radius:5px; padding:8px; font-size:11px; line-height:1.5; color:var(--amber);">';
      var analysisContent;
      if (isFa) {
        analysisContent = l.analysis_fa || l.analysis || "";
      } else if (isAr) {
        var arabicAnalysis = safeArabic(l.analysis_ar, "");
        analysisContent = arabicAnalysis
          ? (l.success ? "✅ <b>تحليل النجاح:</b> " : "❌ <b>تحليل الإخفاق:</b> ") + esc(arabicAnalysis)
          : esc("لا يتوفر وصف عربي لهذا الإطلاق حالياً.");
      } else {
        analysisContent = l.analysis_en || l.analysis || "";
      }
      h += analysisContent;
      h += '</div>';
      h += '</div></div>'; // drawer and launch item
    });
    h += '</div></div>'; // end tab 2

    // TAB 2.5: upcoming launches.
    h += '<div id="siteTabUpcoming" class="site-tab-content" data-site="' + esc(o.id) + '" data-isfa="' + (isFa ? "1" : "0") + '" data-isar="' + (isAr ? "1" : "0") + '">';
    h += buildUpcomingTabInner(o.id, isFa, isAr);
    h += '</div>';

    // TAB 3: evidence-scoped operational profile (V2.1.4). Existing data remains canonical.
    h += '<div id="siteTabOperations" class="site-tab-content">';
    if (typeof window !== "undefined" && window.RASPEHR_LAUNCH_OPERATIONS && typeof window.RASPEHR_LAUNCH_OPERATIONS.render === "function") {
      h += window.RASPEHR_LAUNCH_OPERATIONS.render(o, LANG);
    } else {
      h += '<p style="padding:12px;color:var(--text)">' + stxt("ماژول مشخصات عملیاتی بارگذاری نشد.", "Operations module was not loaded.", "تعذر تحميل الوحدة التشغيلية.") + '</p>';
    }
    h += '</div>';

    // TAB 3: geography and infrastructure.
    h += '<div id="siteTabAnalysis" class="site-tab-content">';
    h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:6px; padding:10px;">';
    h += '<div style="font-size:12px; font-weight:bold; color:var(--amber); margin-bottom:6px;">🌍 ' + stxt("تحلیل دلایل انتخاب موقعیت جغرافیایی", "Geographical Positioning Analysis", "تحليل الموقع الجغرافي") + '</div>';
    var geoAnalysisText = isAr ? (o.geo_analysis_ar || "لا يتوفر تحليل جغرافي عربي موثّق لهذا الموقع بعد.") : (isFa ? (o.geo_analysis_fa || o.geo_analysis || "") : (o.geo_analysis_en || o.geo_analysis || ""));
    h += '<div style="font-size:11px; color:var(--text); line-height:1.6; text-align:justify;">' + esc(geoAnalysisText) + '</div>';
    h += '</div>';

    h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:6px; padding:10px;">';
    h += '<div style="font-size:12px; font-weight:bold; color:var(--accent); margin-bottom:8px;">🏗️ ' + stxt("چک‌لیست زیرساخت‌های پایگاه (۱۵ گانه)", "Site Infrastructure Checklist", "قائمة التحقق من بنية موقع الإطلاق") + '</div>';
    h += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:5px;">';
    (o.infra || []).forEach(function (item) {
      var dotColor = item.active ? "#10b981" : "#ef4444";
      var statusLbl = item.active ? stxt("موجود", "Active", "متاح") : stxt("ناموجود", "Inactive", "غير متاح");
      h += '<div style="background:rgba(255,255,255,0.02); border:1px solid var(--line); padding:5px 7px; border-radius:4px; display:flex; align-items:center; justify-content:space-between; font-size:10.5px;">';
      h += '<span>' + esc(localizedInfraName(item, LANG)) + '</span>';
      h += '<span style="display:flex; align-items:center; gap:4px;"><small style="opacity:0.75;">' + statusLbl + '</small><i style="width:7px; height:7px; border-radius:50%; background:' + dotColor + '; display:inline-block;"></i></span>';
      h += '</div>';
    });
    h += '</div></div>';
    h += '</div>'; // end tab 3
    return h;
  }

  /* ============ upcoming launches per site (tab: پرتاب‌های پیشِ رو) ============ */
  var UPC = { data: null, live: null, liveOk: false };
  var UPL = { data: null };

  /* ================= next-landing ticker =================
     Uses the same reviewed upcoming_landings.json snapshot as the
     recovery-site dossiers. It does not infer landings from launch dates. */
  var LND = null, lndTmr = 0;

  function landingDigits(value) {
    return String(value == null ? "" : value)
      .replace(/[۰-۹]/g, function (c) { return "0123456789"["۰۱۲۳۴۵۶۷۸۹".indexOf(c)]; })
      .replace(/[٠-٩]/g, function (c) { return "0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(c)]; });
  }

  function landingPrecisionRank(row) {
    var raw = [
      row && row.precision, row && row.time_precision, row && row.net_precision,
      row && row.precision_en, row && row.precision_fa, row && row.precision_ar
    ].join(" ").toLowerCase();
    if (/second|ثانیه/.test(raw)) return 4;
    if (/minute|min\b|دقیقه/.test(raw)) return 3;
    if (/hour|hr\b|ساعت/.test(raw)) return 2;
    if (/day|روز/.test(raw)) return 1;
    if (/month|quarter|year|tbd|unknown|نامشخص|نامعین/.test(raw)) return 0;
    return -1;
  }

  function landingDateInfo(row) {
    if (!row) return null;
    var utcField = landingDigits(row.datetime_utc || row.net || row.date_time_utc || "").trim();
    var raw = landingDigits(utcField || row.datetime || row.date_time || row.date || "").trim();
    if (!raw) return null;
    var datePart = raw.slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) return null;

    var precision = landingPrecisionRank(row);
    var epoch = NaN, exact = false, hasClock = false;
    var hasZone = /(?:Z|UTC|GMT|[+-]\d{2}:?\d{2})$/i.test(raw);
    var utcTimestamp = !!utcField;

    if (/[T ]\d{1,2}:\d{2}/.test(raw) && (hasZone || utcTimestamp)) {
      var normalizedRaw = raw.replace(/\s+(UTC|GMT)$/i, "Z");
      if (utcTimestamp && !/(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalizedRaw)) normalizedRaw += "Z";
      epoch = Date.parse(normalizedRaw);
      hasClock = Number.isFinite(epoch);
      if (hasClock) {
        var clockPart = raw.match(/[T ](\d{1,2}):(\d{2})/);
        var midnight = clockPart && +clockPart[1] === 0 && +clockPart[2] === 0;
        exact = precision >= 3 || (precision === -1 && !midnight);
        if (precision >= 0 && precision < 3) exact = false;
      }
    }

    // A separate UTC clock is supported by the snapshot schema as well.
    if (!Number.isFinite(epoch)) {
      var timeUtc = landingDigits(row.time_utc || "").trim();
      var utcMatch = timeUtc.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*(?:UTC|GMT|Z))?$/i);
      if (utcMatch) {
        epoch = Date.UTC(+datePart.slice(0,4), +datePart.slice(5,7)-1, +datePart.slice(8,10),
          +utcMatch[1], +utcMatch[2], +(utcMatch[3] || 0));
        hasClock = true;
        exact = precision >= 3 || precision === -1;
        if (precision >= 0 && precision < 3) exact = false;
      }
    }

    // A display time explicitly marked UTC/GMT can be parsed safely.
    if (!Number.isFinite(epoch)) {
      var displayTime = landingDigits(row.time_en || row.time || "").trim();
      var displayMatch = displayTime.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(UTC|GMT|Z)\b/i);
      if (displayMatch) {
        epoch = Date.UTC(+datePart.slice(0,4), +datePart.slice(5,7)-1, +datePart.slice(8,10),
          +displayMatch[1], +displayMatch[2], +(displayMatch[3] || 0));
        hasClock = true;
        exact = precision >= 3 || precision === -1;
        if (precision >= 0 && precision < 3) exact = false;
      }
    }

    // Date-only entries remain visible for the whole stated calendar day.
    // Their countdown is deliberately approximate, never a second-by-second clock.
    if (!Number.isFinite(epoch)) {
      epoch = Date.parse(datePart + "T23:59:59Z");
      exact = false;
      hasClock = false;
    }
    if (!Number.isFinite(epoch)) return null;
    return { epoch: epoch, exact: exact, hasClock: hasClock, date: datePart };
  }

  function nextLandingFromData(data, now) {
    if (!data || !Array.isArray(data.landings)) return null;
    var candidates = data.landings.map(function (row) {
      var info = landingDateInfo(row);
      if (!row || !info || info.epoch <= now) return null;
      var status = String(row.status || "").toLowerCase();
      if (/cancel|abort|scrub|failed|failure/.test(status)) return null;
      var key = String(row.id || row.ll2_id || "") ||
        [row.site_id || "", row.mission || row.mission_en || row.mission_fa || "", info.date].join("|");
      return { row: row, info: info, key: key };
    }).filter(Boolean);
    candidates.sort(function (a, b) { return a.info.epoch - b.info.epoch; });
    return candidates[0] || null;
  }

  function landingDateLabel(entry) {
    var row = entry.row, info = entry.info;
    var dateLabel = recoveryDate(info.date);
    var timeLabel = recoveryDisplay(row.time_fa, row.time_en, row.time_ar, "");
    if ((!timeLabel || timeLabel === "—") && row.time_utc) timeLabel = String(row.time_utc) + " UTC";
    if ((!timeLabel || timeLabel === "—") && info.exact) {
      var locale = LANG === "fa" ? "fa-IR-u-ca-gregory" : LANG === "ar" ? "ar-u-ca-gregory-nu-latn" : "en-GB";
      timeLabel = new Date(info.epoch).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
      timeLabel += recoveryUi(" به وقت محلی", " local time", " بالتوقيت المحلي");
    }
    return dateLabel + (timeLabel && timeLabel !== "—" ? " · " + timeLabel : "");
  }

  function landingStatusLabel(row) {
    var status = String(row && row.status || "").toLowerCase();
    if (status === "go") return recoveryUi("برنامه‌ریزی‌شده", "Scheduled", "مجدول");
    if (status === "tbc") return recoveryUi("در انتظار تأیید", "To be confirmed", "بانتظار التأكيد");
    if (status === "queued") return recoveryUi("در صف", "Queued", "في قائمة الانتظار");
    return recoveryUi("زمان‌بندی پیش‌بینی‌شده", "Planned", "مخطط له");
  }

  function landingSiteById(siteId) {
    return (typeof DATA !== "undefined" && Array.isArray(DATA.recoveries))
      ? DATA.recoveries.find(function (site) { return site.id === siteId; }) || null : null;
  }

  function goToRecoveryLandingSite(siteId) {
    var site = landingSiteById(siteId);
    if (!site) return;
    if (map && Number.isFinite(site.lon) && Number.isFinite(site.lat)) {
      map.flyTo({ center: [site.lon, site.lat], zoom: 7, duration: 1200 });
    }
    openDetail({ kind: "recovery", cat: "recovery", o: site });
  }

  function hideLandingBar() {
    var bar = $("#landBar");
    if (bar) bar.hidden = true;
    document.body.classList.remove("has-landing");
    clearInterval(lndTmr);
    lndTmr = 0;
    LND = null;
    if (map) setTimeout(function () { map.resize(); }, 60);
    window.dispatchEvent(new Event("resize"));
  }

  function paintLanding() {
    if (!LND) return;
    var left = LND.info.epoch - Date.now();
    if (left <= 0) {
      renderNextLandingAnnouncement();
      return;
    }
    var cd = $("#landCd");
    if (!cd) return;
    cd.textContent = cdText(left, LND.info.exact);
    cd.classList.toggle("approx", !LND.info.exact);
  }

  function renderNextLandingAnnouncement() {
    if (window.KEYBAN_EVENTS_HUB_READY) { if ($("#landBar") && !$("#landBar").hidden) hideLandingBar(); return; }
    var bar = $("#landBar");
    if (!bar || !UPL.data) return;
    var next = nextLandingFromData(UPL.data, Date.now());
    if (!next) { hideLandingBar(); return; }
    try {
      if (localStorage.getItem("orbita_lnd_dismissed") === next.key) {
        hideLandingBar(); return;
      }
    } catch (e) {}

    LND = next;
    var row = next.row;
    var mission = recoveryDisplay(row.mission_fa, row.mission || row.mission_en, row.mission_ar, "");
    if (!mission || mission === "—") mission = recoveryDisplay(row.vehicle_fa, row.vehicle_en, row.vehicle_ar, "");
    var site = landingSiteById(row.site_id);
    var siteName = site ? name(site) : recoveryDisplay(
      row.site_fa || row.location_fa, row.site_en || row.location_en || row.location,
      row.site_ar || row.location_ar, "");
    if (!siteName || siteName === "—") siteName = "";
    var nm = $("#landName"), loc = $("#landSite"), date = $("#landDate");
    var status = $("#landStatus"), source = $("#landSource");
    if (nm) {
      nm.textContent = mission || recoveryUi("فرود برنامه‌ریزی‌شده", "Planned landing", "هبوط مخطط");
      nm.title = row.site_id ? recoveryUi("نمایش محل فرود روی نقشه", "Show landing site on the map", "عرض موقع الهبوط على الخريطة") : "";
      nm.classList.toggle("clickable", !!row.site_id);
      nm.onclick = row.site_id ? function () { goToRecoveryLandingSite(row.site_id); } : null;
    }
    if (loc) loc.textContent = siteName || "";
    if (date) date.textContent = landingDateLabel(next);
    window.KEYBAN_EVENT_DETAILS = window.KEYBAN_EVENT_DETAILS || {};
    window.KEYBAN_EVENT_DETAILS.landing = {
      name: mission || recoveryUi("فرود برنامه‌ریزی‌شده", "Planned landing", "هبوط مخطط"),
      provider: siteName || "", date: landingDateLabel(next), status: landingStatusLabel(row),
      exact: !!next.info.exact, source: row.source_url || row.calendar_url || "", video: row.stream_url || ""
    };
    if (status) {
      status.textContent = landingStatusLabel(row);
      status.classList.toggle("pending", String(row.status || "").toLowerCase() === "tbc");
    }
    if (source) {
      var href = String(row.stream_url || row.calendar_url || "").trim();
      if (/^https?:\/\//i.test(href)) {
        source.href = href;
        source.hidden = false;
        var label = $("#landSourceLabel");
        if (label) label.textContent = row.stream_url
          ? recoveryUi("پخش", "Watch", "مشاهدة")
          : recoveryUi("زمان‌بندی", "Schedule", "الجدول");
      } else {
        source.removeAttribute("href");
        source.hidden = true;
      }
    }
    bar.hidden = false;
    document.body.classList.add("has-landing");
    paintLanding();
    clearInterval(lndTmr);
    lndTmr = setInterval(paintLanding, 1000);
    if (map) setTimeout(function () { map.resize(); }, 60);
    window.dispatchEvent(new Event("resize"));
  }

  function loadSiteUpcomingData() {
    fetch("data/upcoming.json?v=" + (window.ORBITA_V || "1"))
      .then(function (r) { if (!r.ok) throw new Error("upcoming data unavailable"); return r.json(); })
      .then(function (j) { UPC.data = j; if (!window.RASPEHR_PROFILE_EMBEDDED) syncUpcomingLive(); })
      .catch(function (e) { console.warn("upcoming:", e.message); });
    fetch("data/upcoming_landings.json?v=" + (window.ORBITA_V || "1"))
      .then(function (r) { if (!r.ok) throw new Error("upcoming landings unavailable"); return r.json(); })
      .then(function (j) { UPL.data = j; if (!window.RASPEHR_PROFILE_EMBEDDED) renderNextLandingAnnouncement(); })
      .catch(function (e) { console.warn("upcoming landings:", e.message); if (!window.RASPEHR_PROFILE_EMBEDDED) hideLandingBar(); });
  }

  function syncUpcomingLive() {
    if (window.RASPEHR_PROFILE_EMBEDDED) return;
    try {
      var c = localStorage.getItem("upcSyncV1");
      if (c) {
        var o = JSON.parse(c);
        if (o && o.ts && (Date.now() - o.ts) < 6 * 3600 * 1000 && o.map) {
          UPC.live = o.map; UPC.liveOk = true; return;
        }
      }
    } catch (e) {}
    var wend = (UPC.data && UPC.data.window_end) ? UPC.data.window_end : "2027-01-06";
    var base = "https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=100&mode=list&net__lte=" + wend + "T00%3A00%3A00Z";
    var map = {};
    function absorb(j) {
      (j.results || []).forEach(function (x) {
        map[x.id] = { net: x.net, status: x.status ? x.status.abbrev : "", prec: x.net_precision ? x.net_precision.abbrev : "" };
      });
      return j.next ? fetch(j.next).then(function (r) { return r.json(); }).then(absorb) : null;
    }
    fetch(base).then(function (r) { return r.json(); }).then(absorb).then(function () {
      UPC.live = map; UPC.liveOk = true;
      try { localStorage.setItem("upcSyncV1", JSON.stringify({ ts: Date.now(), map: map })); } catch (e) {}
    }).catch(function () { UPC.liveOk = false; });
  }

  function upcEffective(l) {
    var eff = { net: l.net, status: l.status, precision: l.precision, dateFa: l.date_label_fa, dateEn: l.date_label_en, timeFa: l.time_fa, timeEn: l.time_en, updatedLive: false };
    var lv = UPC.live && UPC.live[l.ll2_id];
    if (lv && lv.net) {
      var dayPrec = (lv.prec === "SEC" || lv.prec === "MIN" || lv.prec === "HR" || lv.prec === "DAY");
      if (lv.net !== l.net && dayPrec) {
        eff.net = lv.net; eff.precision = "day";
        eff.dateFa = lv.net.slice(0, 10); eff.dateEn = lv.net.slice(0, 10);
        eff.timeFa = "ساعت " + lv.net.slice(11, 16) + " به وقت جهانی";
        eff.timeEn = lv.net.slice(11, 16) + " UTC";
        eff.updatedLive = true;
      } else { eff.net = lv.net; }
      if (lv.status) eff.status = lv.status;
    }
    return eff;
  }

  function upcVisibleRows(siteId) {
    if (!UPC.data) return [];
    var now = Date.now();
    var rank = { day: 0, month: 1, quarter: 2, tbd: 3 };
    return (UPC.data.launches || [])
      .filter(function (l) { return canonSite(l.site) === canonSite(siteId); })
      .map(function (l) { return { l: l, eff: upcEffective(l) }; })
      .filter(function (p) { return (new Date(p.eff.net)).getTime() > now - 2 * 3600 * 1000; })
      .sort(function (a, b) {
        var r = (rank[a.eff.precision] || 0) - (rank[b.eff.precision] || 0);
        return r !== 0 ? r : (a.eff.net < b.eff.net ? -1 : 1);
      });
  }

  function upcomingCountFor(siteId) {
    try { return upcVisibleRows(siteId).length; } catch (e) { return 0; }
  }

  function buildUpcomingTabInner(siteId, isFa, isAr) {
    var PREC_BADGE = {
      day: ["#10b981", "روز و ساعت مشخص", "Date & time set", "التاريخ والوقت محددان"],
      month: ["#f59e0b", "فقط ماه مشخص", "Month known", "الشهر محدد"],
      quarter: ["#f97316", "بازهٔ فصلی", "Quarterly window", "نافذة فصلية"],
      tbd: ["#94a3b8", "در انتظار اعلام", "Date TBA", "الموعد غير محدد"]
    };
    var ST_FA = { Go: "تأیید شده", TBC: "در انتظار تأیید", TBD: "زمان نامعین" };
    var ST_AR = { Go: "مؤكد", TBC: "بانتظار التأكيد", TBD: "الموعد غير محدد" };
    var h = "";
    var stxt = function (fa, en, ar) { return isFa ? fa : (isAr ? ar : en); };
    function safeEnglish(value, fallback) {
      var v = String(value == null ? "" : value).trim();
      if (!v) return fallback === undefined ? "—" : fallback;
      if (!/[\u0600-\u06FF]/.test(v)) return v;
      var clean = v.replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g, " ")
        .replace(/[،؛؟]/g, " ").replace(/\(\s*\)/g, " ")
        .replace(/\s*([/|·–—-])\s*$/g, "").replace(/\s+/g, " ").trim();
      return /[A-Za-z0-9]/.test(clean) ? clean : (fallback === undefined ? "—" : fallback);
    }
    function arabicOrEnglish(arabicValue, englishValue, fallback) {
      var a = String(arabicValue == null ? "" : arabicValue).trim();
      return a || safeEnglish(englishValue, fallback);
    }
    if (!UPC.data) {
      return '<div style="padding:14px; text-align:center; color:var(--muted); font-size:11px;">' + stxt("داده در حال آماده‌سازی است. لحظه‌ای بعد دوباره این زبانه را باز کنید.", "Data is loading; reopen this tab in a moment.", "يجري تحميل البيانات؛ أعد فتح علامة التبويب بعد لحظات.") + '</div>';
    }
    var covered = (UPC.data.sites_covered || []).indexOf(siteId) > -1;
    h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:6px; padding:7px 10px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:4px; font-size:10px; color:var(--muted);">';
    h += '<span>🗓 ' + stxt("آخرین به‌روزرسانی دادهٔ محلی: ", "Local data updated: ", "آخر تحديث للبيانات المحلية: ") + '<b style="direction:ltr; font-family:monospace;">' + esc(UPC.data.updated || "—") + '</b></span>';
    h += '<span>' + (UPC.liveOk ? stxt("هم‌زمانی زندهٔ تاریخ‌ها: انجام شد ✅", "Live date sync: OK ✅", "مزامنة المواعيد المباشرة: تمت ✅") : stxt("هم‌زمانی زنده: در دسترس نیست", "Live sync: unavailable", "المزامنة المباشرة غير متاحة")) + '</span>';
    h += '</div>';
    if (!covered) {
      h += '<div style="background:rgba(255,255,255,0.03); border:1px dashed var(--line); padding:12px; text-align:center; border-radius:6px; color:var(--muted); font-size:11px;">' + stxt("دادهٔ پرتاب‌های پیشِ رو برای این پایگاه در گام‌های بعدی تکمیل می‌شود.", "Upcoming-launch data for this site will be added in the next phases.", "لم تُضف بيانات الإطلاقات القادمة لهذا الموقع بعد.") + '</div>';
      return h;
    }
    var rows = upcVisibleRows(siteId);
    if (!rows.length) {
      var note = (UPC.data.site_notes || {})[siteId];
      h += '<div style="background:rgba(255,255,255,0.03); border:1px dashed var(--line); padding:12px; text-align:center; border-radius:6px; color:var(--muted); font-size:11px;">' + stxt("پرتابی برای این پایگاه اعلام نشده است.", "No launches are announced for this site.", "لم يُعلن عن إطلاقات لهذا الموقع.");
      if (note) {
        var noteText = isFa ? note[0] : (isAr ? arabicOrEnglish(note[2], note[1], "لا تتوفر ملاحظة عربية لهذا الموقع.") : note[1]);
        h += '<div style="margin-top:7px; font-size:10.5px; line-height:1.7; color:var(--fg); opacity:0.85;">ℹ️ ' + esc(noteText) + '</div>';
      }
      h += '</div>';
      return h;
    }
    h += '<div style="font-size:10px; color:var(--muted); margin-bottom:6px;">' + stxt("💡 تاریخ‌ها طبق اعلام رسمی است و ممکن است جابه‌جا شود. پس از انجام هر پرتاب، ردیف آن حذف و به تاریخچه منتقل می‌شود.", "💡 Dates follow official announcements and may slip. Completed launches move to the history tab.", "💡 المواعيد وفق الإعلانات الرسمية وقد تتغير. بعد تنفيذ الإطلاق، ينتقل سجله إلى علامة تبويب السجل.") + '</div>';
    h += '<div style="display:flex; flex-direction:column; gap:6px;">';
    rows.forEach(function (p, idx) {
      var l = p.l, eff = p.eff;
      var bd = PREC_BADGE[eff.precision] || PREC_BADGE.tbd;
      var drawerId = "udrawer_" + idx;
      var payloadText = isFa ? l.payload_fa : (isAr ? arabicOrEnglish(l.payload_ar, l.payload_en, "اسم الحمولة غير متاح بالعربية") : l.payload_en);
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:6px; overflow:hidden;">';
      h += '<div onclick="toggleSiteLaunchDrawer(\'' + drawerId + '\')" style="padding:8px 10px; display:flex; justify-content:space-between; align-items:center; cursor:pointer; font-size:11px; user-select:none; gap:6px;">';
      h += '<div style="display:flex; align-items:center; gap:8px; min-width:0;">';
      h += '<span style="direction:ltr; font-family:monospace; color:var(--accent); white-space:nowrap;"><bdi>' + esc(isFa ? eff.dateFa : eff.dateEn) + '</bdi></span>';
      h += '<b style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;"><bdi>' + esc(payloadText) + '</bdi></b>';
      h += '</div>';
      h += '<span style="display:flex; align-items:center; gap:6px; white-space:nowrap;"><span style="border:1px solid ' + bd[0] + '; color:' + bd[0] + '; border-radius:10px; padding:1px 7px; font-size:9.5px;">' + (isFa ? bd[1] : (isAr ? bd[3] : bd[2])) + '</span><span style="color:var(--accent); font-size:10px;">▼</span></span>';
      h += '</div>';
      h += '<div id="' + drawerId + '" style="display:none; padding:10px; background:color-mix(in srgb, var(--bg2) 80%, black); border-top:1px solid var(--line); flex-direction:column; gap:8px; font-size:11px;">';
      h += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:4px; background:rgba(255,255,255,0.02); padding:6px; border-radius:4px; font-size:10.5px;">';
      h += '<div><span style="color:var(--muted);">' + stxt("راکت و پیکربندی:", "Rocket:", "الصاروخ والطراز:") + '</span> <b><bdi>' + esc(isFa ? l.rocket_fa : (isAr ? arabicOrEnglish(l.rocket_ar, l.rocket_en, "غير متاح بالعربية") : l.rocket_en)) + '</bdi></b></div>';
      h += '<div><span style="color:var(--muted);">' + stxt("مدار مقصد:", "Target orbit:", "المدار المستهدف:") + '</span> <b><bdi>' + esc(isFa ? l.orbit_fa : (isAr ? arabicOrEnglish(l.orbit_ar, l.orbit_en, "غير متاح بالعربية") : l.orbit_en)) + '</bdi></b></div>';
      h += '<div><span style="color:var(--muted);">' + stxt("نوع مأموریت:", "Mission type:", "نوع المهمة:") + '</span> <b><bdi>' + esc(isFa ? l.mtype_fa : (isAr ? arabicOrEnglish(l.mtype_ar, l.mtype_en, "غير متاح بالعربية") : l.mtype_en)) + '</bdi></b></div>';
      h += '<div><span style="color:var(--muted);">' + stxt("مشتری / بهره‌بردار:", "Customer:", "العميل / المشغّل:") + '</span> <b><bdi>' + esc(isFa ? l.customer_fa : (isAr ? arabicOrEnglish(l.customer_ar, l.customer_en, "غير متاح بالعربية") : l.customer_en)) + '</bdi></b></div>';
      h += '<div><span style="color:var(--muted);">' + stxt("زمان حدودی:", "Approx. time:", "الوقت التقريبي:") + '</span> <b><bdi>' + esc(isFa ? eff.timeFa : eff.timeEn) + (eff.updatedLive ? ' <span style="color:var(--green); font-size:9px;">' + stxt("(به‌روزشدهٔ زنده)", "(live update)", "(تحديث مباشر)") + '</span>' : '') + '</bdi></b></div>';
      h += '<div><span style="color:var(--muted);">' + stxt("وضعیت:", "Status:", "الحالة:") + '</span> <b>' + esc(isFa ? (ST_FA[eff.status] || eff.status) : (isAr ? (ST_AR[eff.status] || safeEnglish(eff.status, "غير محدد")) : eff.status)) + '</b></div>';
      h += '</div>';
      var descText = isFa ? l.desc_fa : (isAr ? arabicOrEnglish(l.desc_ar, l.desc_en, "لا يتوفر وصف عربي لهذا الإطلاق حالياً.") : l.desc_en);
      h += '<div style="background:rgba(0, 125, 145, 0.07); border:1px solid rgba(0, 125, 145, 0.3); border-radius:5px; padding:8px; font-size:11px; line-height:1.6; color:var(--accent-tx);">' + esc(descText) + '</div>';
      if (l.calendar_url || l.stream_url) {
        h += '<div style="display:flex; gap:8px; flex-wrap:wrap;">';
        if (l.calendar_url) h += '<a href="' + esc(l.calendar_url) + '" target="_blank" rel="noopener noreferrer" style="font-size:10px; color:var(--accent); text-decoration:none; border:1px solid var(--line); border-radius:5px; padding:4px 9px;">🗓 ' + stxt("گاه‌شمار رسمی", "Official schedule", "الجدول الرسمي") + ' ↗</a>';
        if (l.stream_url) h += '<a href="' + esc(l.stream_url) + '" target="_blank" rel="noopener noreferrer" style="font-size:10px; color:var(--accent); text-decoration:none; border:1px solid var(--line); border-radius:5px; padding:4px 9px;">📺 ' + stxt("پخش زندهٔ رسمی", "Official stream", "البث المباشر الرسمي") + ' ↗</a>';
        h += '</div>';
      }
      h += '</div></div>';
    });
    h += '</div>';
    return h;
  }

  window.toggleSiteLaunchDrawer = function(drawerId) {
    var id = String(drawerId).trim();
    var drawer = document.getElementById(id);
    if (!drawer) return;
    var current = drawer.style.display;
    drawer.style.display = (current === "none" || !current) ? "flex" : "none";
  };

  // Stage F: restore the selected launch-site panel after the media tab.
  // The media gallery hides other panels with an inline display:none; simply
  // restoring .active is not enough because an inline style outranks CSS.
  window.switchSiteTab = function(tabId, el) {
    var body = document.getElementById('detailBody');
    if (!body || !el) return;
    body.querySelectorAll('.site-tab-btn').forEach(function(b) {
      var active = b === el;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    body.querySelectorAll('.site-tab-content').forEach(function(c) { c.classList.remove('active'); });
    var ids = {overview:'siteTabOverview',launches:'siteTabLaunches',upcoming:'siteTabUpcoming',
      operations:'siteTabOperations',analysis:'siteTabAnalysis'};
    var target = document.getElementById(ids[tabId] || '');
    if (!target || !body.contains(target)) return;
    if (tabId === 'upcoming') {
      target.innerHTML = buildUpcomingTabInner(target.getAttribute('data-site'), target.getAttribute('data-isfa') === '1', target.getAttribute('data-isar') === '1');
    }
    target.hidden = false;
    target.style.removeProperty('display');
    target.classList.add('active');
  };

  window.flyToLaunchSite = function(siteId) {
    if (!siteId || typeof DATA === "undefined" || !DATA.sites) return;
    var sid = String(siteId).trim().toLowerCase();
    var s = DATA.sites.find(function(x) {
      return (x.id && x.id.toLowerCase() === sid) || 
             (x.en && x.en.toLowerCase().indexOf(sid) > -1) || 
             (x.fa && x.fa.indexOf(sid) > -1);
    });
    if (s) {
      if (typeof map !== "undefined" && map) {
        map.flyTo({ center: [s.lon, s.lat], zoom: 8, duration: 1400 });
      }
      openDetail({ kind: "site", cat: "site", o: s });
    }
  };

  window.flyToCoords = function(lat, lon, zoom) {
    var nLat = parseFloat(lat);
    var nLon = parseFloat(lon);
    if (isNaN(nLat) || isNaN(nLon)) return;
    
    var nZoom = zoom ? parseFloat(zoom) : 8;
    
    if (typeof map !== "undefined" && map) {
      // Calculate right padding to avoid being covered by right side panel (#detailPanel width ~380px)
      var rightPad = (window.innerWidth > 900) ? 380 : 0;
      
      map.flyTo({
        center: [nLon, nLat],
        zoom: Math.max(map.getZoom(), nZoom),
        duration: 1200,
        padding: { right: rightPad, top: 60, bottom: 60, left: 60 }
      });

      // Temporary neon cyan pulsing marker at fly target
      try {
        if (window.activeFlyMarker) {
          window.activeFlyMarker.remove();
          window.activeFlyMarker = null;
        }
        var el = document.createElement("div");
        el.style.cssText = "width:22px; height:22px; border-radius:50%; background:rgba(0, 210, 255, 0.9); border:2px solid #ffffff; box-shadow:0 0 15px #00d2ff, 0 0 30px #00d2ff; pointer-events:none;";
        window.activeFlyMarker = new maplibregl.Marker({ element: el, anchor: "center" })
          .setLngLat([nLon, nLat])
          .addTo(map);

        setTimeout(function() {
          if (window.activeFlyMarker) {
            window.activeFlyMarker.remove();
            window.activeFlyMarker = null;
          }
        }, 4000);
      } catch (err) {}

      // On mobile screens collapse side panel to reveal map
      if (window.innerWidth < 900 && typeof closeSide === "function") {
        closeSide();
      }
    }
  };

  // Step 3 (V19): materialize the selected country tab only when opened.
  // The existing dossier markup, style, data and tab order remain unchanged.
  var countryProfileDeferredTabs = Object.create(null);
  function materializeCountryProfileTab(tabId, panel) {
    var pending = countryProfileDeferredTabs[tabId];
    if (!panel || !pending) return;
    var holder = panel.querySelector('.country-profile-card-list');
    if (holder) holder.innerHTML = pending.items.map(function(item) {
      return pending.render(item, pending.def);
    }).join('');
    delete countryProfileDeferredTabs[tabId];
  }

  window.switchCompTab = function(tabId, el) {
    $$(".site-tab-btn").forEach(function(b) { b.classList.remove("active"); });
    $$(".site-tab-content").forEach(function(c) { 
      c.classList.remove("active"); 
      c.style.display = "none"; 
    });

    if (el) { el.classList.add("active"); try { el.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) {} }

    var target = null;
    if (/^mil[0-4]$/.test(tabId)) {
      target = $("#compTabMil" + tabId.slice(3));
    } else if (tabId === "prSupply") {
      target = $("#compTabPrSupply");
    } else if (tabId === "prCompare") {
      target = $("#compTabPrCompare");
    } else if (tabId === "cPropulsion") {
      target = $("#compTabCPropulsion");
    } else if (tabId === "cLaunch") {
      target = $("#compTabCLaunch");
    } else if (tabId === "cAgency") {
      target = $("#compTabCAgency");
    } else if (tabId === "cSite") {
      target = $("#compTabCSite");
    } else if (tabId === "cRecovery") {
      target = $("#compTabCRecovery");
    } else if (tabId === "overview") {
      target = $("#compTabOverview");
    } else if (tabId === "vehicles") {
      target = $("#compTabVehicles") || $("#compTabProducts");
    } else if (tabId === "products") {
      target = $("#compTabProducts") || $("#compTabVehicles");
    } else if (tabId === "engines") {
      target = $("#compTabEngines") || $("#compTabVehicles") || $("#compTabProducts");
    } else if (tabId === "testing") {
      target = $("#compTabTesting") || $("#compTabTimeline") || $("#compTabHistory");
    } else if (tabId === "timeline" || tabId === "history") {
      target = $("#compTabTimeline") || $("#compTabHistory");
    } else if (tabId === "roadmap" || tabId === "partnerships") {
      target = $("#compTabRoadmap") || $("#compTabPartnerships");
    } else if (tabId === "gallery") {
      target = $("#compTabGallery");
    } else if (/^cCategory[A-Za-z0-9]+$/.test(tabId)) {
      target = document.getElementById("compTab" + tabId);
    }

    if (target) {
      if (target.classList.contains('country-profile-panel')) materializeCountryProfileTab(tabId, target);
      target.classList.add("active");
      target.style.display = "block";
    }
  };

  function renderAgencyCompanyArabic(p) {
    var o = p.o || p, h = "";
    var ORG_TYPE_AR = {
      "Government Space Agency": "وكالة فضاء حكومية",
      "International Space Agency": "وكالة فضاء دولية",
      "International Space Organization": "منظمة فضائية دولية",
      "Public Earth-Observation Agency": "وكالة عامة لرصد الأرض والبيانات الفضائية",
      "National Remote-Sensing and Space-Science Authority": "هيئة وطنية للاستشعار عن بعد وعلوم الفضاء",
      "University Space Technology Institute": "معهد جامعي لتكنولوجيا الفضاء",
      "Public Research and Innovation Council": "مجلس عام للبحث والابتكار",
      "Government Cartography and Remote-Sensing Centre": "مركز حكومي لرسم الخرائط والاستشعار عن بعد",
      "Government Space Science and Technology Research Institute": "معهد حكومي لبحوث علوم وتكنولوجيا الفضاء",
      "Royal Remote-Sensing Centre": "مركز ملكي للاستشعار عن بعد",
      "Government Remote-Sensing and Space-Science Centre": "مركز حكومي للاستشعار عن بعد وعلوم الفضاء",
      "National Remote-Sensing Centre": "مركز وطني للاستشعار عن بعد",
      "Space Research and Aerospace Institute (current status unverified)": "معهد لأبحاث الفضاء والفضاء الجوي؛ الوضع الحالي غير مؤكد",
      "Remote Sensing and Seismology Authority (current status unverified)": "هيئة للاستشعار عن بعد وعلم الزلازل؛ الوضع الحالي غير مؤكد",
      "National Space Programme (under the Ministry; not an independent agency)": "برنامج وطني للفضاء تابع للوزارة وليس وكالة مستقلة",
      "State-Owned Space Operator": "مشغل فضائي مملوك للدولة",
      "Space Regulatory and Promotion Agency": "جهة لتنظيم وتعزيز الأنشطة الفضائية",
      "Government Aerospace Committee": "لجنة حكومية للفضاء والطيران",
      "Space Research Programme under National Research Body": "برنامج أبحاث فضائية ضمن هيئة البحث الوطنية",
      "National Space Agency": "وكالة فضاء وطنية",
      "Government Space Agency (within Ministry)": "وكالة فضاء حكومية ضمن وزارة",
      "Federal Science Policy Administration": "إدارة اتحادية للسياسة العلمية",
      "Government Space Affairs Office (within Digital Transition Office)": "مكتب حكومي لشؤون الفضاء ضمن مكتب التحول الرقمي",
      "Intergovernmental Space Organisation": "منظمة فضائية حكومية دولية",
      "European Union Agency": "وكالة تابعة للاتحاد الأوروبي",
      "Government Space Regulatory Authority (within Ministry)": "جهة حكومية لتنظيم الأنشطة الفضائية ضمن وزارة",
      "Government Space Office (within EIS)": "مكتب فضائي حكومي ضمن EIS",
      "Government Space Office (Ministry Unit)": "مكتب فضائي حكومي ضمن وحدة وزارية",
      "Public Space Unit (within Innovation Agency)": "وحدة فضائية عامة ضمن وكالة الابتكار",
      "Government Space Agency Unit (within FFG)": "وحدة لوكالة فضاء حكومية ضمن FFG",
      "Government Space Office (within SERI)": "مكتب فضائي حكومي ضمن SERI",
      "Government Space Regulator (Office for Communications)": "جهة حكومية لتنظيم الفضاء ضمن مكتب الاتصالات",
      "Aerospace Research Centre": "مركز لأبحاث الطيران والفضاء",
      "Government Space Agency Unit (within DLR)": "وحدة لوكالة الفضاء الحكومية ضمن DLR",
      "Government Space Directorate (within DSIT)": "مديرية فضاء حكومية ضمن DSIT",
      "Space Research Institute (within Bulgarian Academy of Sciences)": "معهد أبحاث الفضاء ضمن الأكاديمية البلغارية للعلوم",
      "Private Nonprofit Space Association": "جمعية فضائية خاصة غير ربحية",
      "Public Nonprofit Space Organization (government-supervised)": "منظمة فضائية عامة غير ربحية خاضعة لإشراف الحكومة",
      "Government Research and Innovation Agency (Space Unit)": "وكالة حكومية للبحث والابتكار (وحدة الفضاء)",
      "Joint Ministry–SARIO Space Office": "مكتب فضائي مشترك بين الوزارة وSARIO",
      "State-Owned Space Company (CJSC)": "شركة فضائية مملوكة للدولة (مساهمة مغلقة)",
      "National Communications Regulator (transitional Space Authority)": "جهة وطنية لتنظيم الاتصالات (سلطة فضائية انتقالية)",
      "Government Telecommunications Regulator (Space-Spectrum Role)": "جهة حكومية لتنظيم الاتصالات (دور في الطيف الفضائي)",
      "Historical Government Space Agency (closed 2026)": "وكالة فضاء حكومية تاريخية (انتهت عام 2026)",
      "State Corporation (Space)": "شركة حكومية روسية للأنشطة الفضائية",
      "Public-Law Space Operator": "مشغل فضائي ذو شخصية اعتبارية عامة"
    };
    var SECTOR_AR = {
      "Aerospace, Launch Vehicles & Satellites": "الطيران والفضاء ومركبات الإطلاق والأقمار الصناعية",
      "Orbital Exploration, Launch Systems, Earth Observation": "استكشاف المدار وأنظمة الإطلاق ورصد الأرض",
      "Aerospace Research, Propulsion Testing, Space Robotics": "أبحاث الطيران والفضاء واختبارات الدفع والروبوتات الفضائية",
      "Pressurized Space Modules, Launch Vehicles, Radar Constellations": "وحدات فضائية مضغوطة ومركبات إطلاق وكوكبات رادارية",
      "Small Satellites, Satellite Telecommunications, Vertical Launchports": "الأقمار الصغيرة واتصالات الأقمار ومواقع الإطلاق العمودية",
      "Space Robotics, Synthetic Aperture Radar, Planetary Science": "الروبوتات الفضائية والرادار ذي الفتحة الاصطناعية وعلوم الكواكب",
      "Lunar & Planetary Exploration, Application Satellites, International Cooperation": "استكشاف القمر والكواكب والأقمار التطبيقية والتعاون الدولي",
      "Remote Sensing, Communication Satellites, Upper-Atmosphere Science": "الاستشعار عن بعد وأقمار الاتصالات وعلوم الغلاف الجوي العلوي",
      "National Space Program, EO & Communication Satellites, Lunar Mission": "البرنامج الفضائي الوطني وأقمار رصد الأرض والاتصالات والبعثات القمرية",
      "Reconnaissance & Communication Satellites, Space Science, NewSpace": "أقمار الاستطلاع والاتصالات وعلوم الفضاء والقطاع الفضائي التجاري الناشئ",
      "Launch Regulation, Moon-to-Mars, Communications & PNT": "تنظيم الإطلاق ومبادرة القمر إلى المريخ والاتصالات والملاحة والتوقيت",
      "Observation & Reconnaissance Satellites, Satellite Launch Vehicles": "أقمار الرصد والاستطلاع ومركبات إطلاق الأقمار الصناعية",
      "National Space Coordination, EO, Communications, Private Launchers": "تنسيق البرنامج الفضائي الوطني ورصد الأرض والاتصالات ومركبات الإطلاق الخاصة",
      "Astronaut Program, Communication & EO Satellites, Space Economy": "برنامج رواد الفضاء وأقمار الاتصالات ورصد الأرض والاقتصاد الفضائي",
      "SAR Earth Observation, Science Satellites, Indigenous Launcher": "رصد الأرض بالرادار ذي الفتحة الاصطناعية والأقمار العلمية ومركبة الإطلاق المحلية",
      "Space Policy, Research & National Space Applications": "سياسات الفضاء والبحث والتطبيقات الوطنية",
      "Earth Observation, Geospatial Data & Environmental Management": "رصد الأرض والبيانات الجغرافية وإدارة البيئة",
      "Remote Sensing, Space Sciences & Satellite Applications": "الاستشعار عن بعد وعلوم الفضاء وتطبيقات الأقمار",
      "Satellite Data Reception, Space Science & Engineering Education": "استقبال بيانات الأقمار وعلوم الفضاء والتعليم الهندسي",
      "Research, Innovation & National Space Coordination": "البحث والابتكار والتنسيق الوطني لشؤون الفضاء",
      "Remote Sensing, Cartography & Geospatial Services": "الاستشعار عن بعد ورسم الخرائط والخدمات الجغرافية",
      "Space Science, Satellite Communications, Earth Observation & Astronomy": "علوم الفضاء واتصالات الأقمار ورصد الأرض وعلم الفلك",
      "Remote Sensing, Aerospace, Space Science & Seismology": "الاستشعار عن بعد والطيران والفضاء وعلوم الفضاء والزلازل",
      "National Space Programme, Satellite Development & Earth Observation": "البرنامج الوطني للفضاء وتطوير الأقمار ورصد الأرض",
      "Launch Regulation, Commercialisation & Industry Coordination": "تنظيم الإطلاق والتسويق التجاري وتنسيق الصناعة",
      "National Space Coordination, Earth Observation & Satellite Applications": "تنسيق الفضاء الوطني ورصد الأرض وتطبيقات الأقمار",
      "Space Science, Earth Observation & International Space Operations": "علوم الفضاء ورصد الأرض والعمليات الفضائية الدولية",
      "International Space Cooperation, Training & Capacity Building": "التعاون الفضائي الدولي والتدريب وبناء القدرات",
      "Meteorological Satellite Operations, Weather & Climate": "تشغيل أقمار الأرصاد والطقس والمناخ",
      "EU Space Programme Operations & Satellite Navigation": "تشغيل برنامج الفضاء الأوروبي والملاحة بالأقمار",
      "Space Regulation, Licensing & Spectrum Governance": "تنظيم الفضاء والترخيص وإدارة الطيف",
      "Space Science, Technology & Earth Observation Research": "أبحاث علوم الفضاء وتكنولوجياته ورصد الأرض",
      "Satellite Operations, Earth Observation & Space Services": "تشغيل الأقمار ورصد الأرض والخدمات الفضائية"
    };
    var PRODUCT_TYPE_AR = {
      "Remote Sensing Satellite": "قمر صناعي للاستشعار عن بعد",
      "Hyperspectral Remote Sensing Satellite": "قمر للاستشعار عن بعد فائق الأطياف",
      "Heavy-Lift Orbital Rocket": "صاروخ مداري ثقيل الحمولة",
      "Crewed Orbital Spacecraft": "مركبة فضائية مدارية مأهولة",
      "Heavy-Lift Launch Vehicle": "مركبة إطلاق ثقيلة",
      "Lunar Surface Lander & Rover": "مركبة هبوط وجوال قمريان",
      "Next-Gen Heavy Rocket": "صاروخ ثقيل من الجيل الجديد",
      "Remote Sensing Microsatellite": "قمر مصغّر للاستشعار عن بعد",
      "Geostationary Communications Satellite": "قمر اتصالات ثابت بالنسبة إلى الأرض",
      "Earth Observation CubeSat": "قمر CubeSat لرصد الأرض",
      "SAR Satellite": "قمر راداري بتقنية الفتحة الاصطناعية (SAR)",
      "SAR Satellite Constellation": "كوكبة أقمار رادارية (SAR)",
      "Orbiters, Landers, Rovers & Sample-Return": "مدارات ومركبات هبوط وجوالات ومهمات إعادة عينات",
      "Interplanetary Probes": "مسابير بين كوكبية",
      "Experimental & Remote-Sensing Satellites": "أقمار تجريبية وأقمار للاستشعار عن بعد",
      "Domestic EO & Communications": "أقمار محلية لرصد الأرض والاتصالات",
      "Recon Satellites + Indigenous Light Launcher": "أقمار استطلاع ومركبة إطلاق خفيفة محلية",
      "Launch Regulation & Safety": "تنظيم الإطلاق وسلامته",
      "Observation & Reconnaissance": "الرصد والاستطلاع",
      "Three-stage Satellite Launchers": "مركبات إطلاق أقمار ثلاثية المراحل",
      "SAR & Secure Communications": "الرادار ذي الفتحة الاصطناعية والاتصالات الآمنة",
      "Communications & EO": "الاتصالات ورصد الأرض",
      "Science & SAR": "الأبحاث العلمية والرادار ذي الفتحة الاصطناعية"
    };
    var PRODUCT_CLASS_AR = {
      "LEO Earth Observation Satellite": "قمر لرصد الأرض في المدار الأرضي المنخفض",
      "Indigenous Orbital Space Bus": "منصة فضائية مدارية محلية الصنع",
      "Application Satellite": "قمر صناعي تطبيقي",
      "Crewed Interplanetary Capsule": "كبسولة مأهولة بين كوكبية",
      "Super Heavy Lunar Launch Vehicle": "مركبة إطلاق قمرية فائقة الثقل",
      "Infrared Flagship Space Observatory": "مرصد فضائي رئيسي يعمل بالأشعة تحت الحمراء",
      "Heavy Orbital Launch Vehicle": "مركبة إطلاق مدارية ثقيلة",
      "Cosmological Survey Space Probe": "مسبار لمسح الكون",
      "Orbital Crew Transport Vehicle": "مركبة مدارية لنقل الطواقم",
      "Lunar Polar Scientific Orbiter": "مركبة علمية مدارية لدراسة القطب القمري",
      "Indigenous LEO Remote Sensing Bus": "منصة محلية للاستشعار عن بعد في المدار الأرضي المنخفض",
      "Indigenous LEO Telecom Satellite": "قمر اتصالات محلي في المدار الأرضي المنخفض",
      "High-Resolution Optical Satellite Bus": "منصة قمر بصري عالي الدقة",
      "Autonomous Space Tug / Transfer Stage": "قاطرة فضائية ذاتية أو مرحلة نقل مدارية",
      "Heavy Suborbital Bio-Capsule": "كبسولة حيوية شبه مدارية ثقيلة",
      "LEO Earth Observation Microsatellite": "قمر مصغّر لرصد الأرض في المدار الأرضي المنخفض",
      "GEO Communications Satellite": "قمر اتصالات في المدار الثابت (GEO)",
      "LEO Earth Observation CubeSat": "قمر CubeSat لرصد الأرض في المدار الأرضي المنخفض",
      "LEO SAR Satellite": "قمر راداري (SAR) في المدار الأرضي المنخفض",
      "LEO SAR Constellation": "كوكبة رادارية (SAR) في المدار الأرضي المنخفض",
      "Lunar Exploration Probe": "مسبار لاستكشاف القمر",
      "Interplanetary Probe": "مسبار بين كوكبي",
      "Indigenous Application Satellite": "قمر تطبيقي محلي الصنع",
      "National Recon & Launch System": "منظومة وطنية للاستطلاع والإطلاق",
      "Regulatory Infrastructure": "بنية تحتية تنظيمية",
      "State Satellite": "قمر صناعي حكومي",
      "Satellite Launch Vehicle": "مركبة إطلاق أقمار صناعية",
      "National Application Satellite": "قمر صناعي وطني تطبيقي",
      "Advanced EO Satellite": "قمر متقدم لرصد الأرض"
    };
    var STATUS_AR = {
      "Operational": "قيد التشغيل",
      "In orbit": "في المدار",
      "In Orbit": "في المدار",
      "Operational (Artemis II Ready)": "قيد التشغيل (جاهز لمهمة Artemis II)",
      "Operational at Sun-Earth L2 Point": "قيد التشغيل عند نقطة لاغرانج L2 بين الشمس والأرض",
      "Operational at L2 Point": "قيد التشغيل عند نقطة لاغرانج L2",
      "Operational (Primary ISS Backbone)": "قيد التشغيل بوصفه مكوّناً رئيسياً لمحطة ISS",
      "In development; launch planned for 2028": "قيد التطوير؛ والإطلاق مخطط له في 2028",
      "Operational in 500km Orbit": "قيد التشغيل في مدار على ارتفاع 500 km",
      "In orbit; launched on Soyuz from Vostochny": "في المدار؛ أُطلق بصاروخ Soyuz من فوستوتشني",
      "In orbit; launched December 2025 on Soyuz": "في المدار؛ أُطلق بصاروخ Soyuz في ديسمبر 2025",
      "Successful Suborbital Flight Test": "اجتاز اختبار طيران شبه مداري بنجاح",
      "Successful Flight Test (130km Altitude)": "اجتاز اختبار طيران بنجاح على ارتفاع 130 km",
      "Under construction": "قيد الإنشاء",
      "Under Construction": "قيد الإنشاء",
      "Operational at 23 deg East": "قيد التشغيل عند خط طول 23 درجة شرقاً",
      "Operational / In Flight": "قيد التشغيل ومستخدم في الرحلات",
      "Operational / In Development": "قيد التشغيل مع استمرار التطوير",
      "Operational (Artemis Missions)": "قيد التشغيل ضمن مهمات Artemis",
      "Operational (Permanently Crewed)": "قيد التشغيل بطاقم دائم",
      "Test Flights / Launch Ready": "في اختبارات الطيران وجاهز للإطلاق",
      "Operational in Orbit": "قيد التشغيل في المدار",
      "Flight Tested / In Active R&D": "اختُبر في الطيران والبحث والتطوير مستمران",
      "Operational / In R&D": "قيد التشغيل والبحث والتطوير مستمران",
      "Operational Setup / In Development": "البنية التشغيلية قائمة وقيد التطوير",
      "Space weather centre operational; satellite under construction": "مركز طقس الفضاء قيد التشغيل والقمر الصناعي قيد الإنشاء",
      "Operational at 23°E GEO": "قيد التشغيل في المدار الثابت عند 23 درجة شرقاً",
      "Under Construction for Lunar Gateway": "قيد الإنشاء لصالح المحطة القمرية Gateway",
      "Accomplished (2024)": "أُنجز في 2024",
      "In Development": "قيد التطوير",
      "In Orbit (claimed operational)": "في المدار (حالة التشغيل وفق السجل)",
      "New agency; institutional implementation underway": "وكالة جديدة؛ استكمال البناء المؤسسي جارٍ",
      "Established; operationalisation not verified": "أُنشئت؛ ولم يتم التحقق من اكتمال التشغيل",
      "Operational institute; transition to a separate agency not completed": "معهد عامل؛ لم يكتمل التحول إلى وكالة مستقلة",
      "Current activity unverified": "النشاط الحالي غير مؤكد",
      "Active research centre; current services reported": "مركز بحث نشط؛ أُبلغ عن خدمات حالية",
      "National programme under development; no standalone agency": "برنامج وطني قيد التطوير؛ لا توجد وكالة مستقلة",
      "Ongoing institutional mandate": "اختصاص مؤسسي مستمر",
      "Operational research institution": "مؤسسة بحثية عاملة",
      "Ongoing public programme": "برنامج عام جارٍ",
      "Transitional Space Authority; permanent successor unverified": "سلطة فضائية انتقالية؛ لم يتحقق من وجود خلف دائم",
      "Satellite programme planned; operational fleet unverified": "برنامج الأقمار مخطط؛ ولم يتحقق من وجود أسطول تشغيلي",
      "Historical; executive agency closed 31 March 2026": "تاريخية؛ أغلقت الوكالة التنفيذية في 31 مارس 2026"
    };
    var COUNTRY_AR = {
      "United States": "الولايات المتحدة", "France": "فرنسا", "Europe": "أوروبا", "Russia": "روسيا",
      "China": "الصين", "India": "الهند", "Japan": "اليابان", "South Korea": "كوريا الجنوبية",
      "Iran": "إيران", "United Arab Emirates": "الإمارات العربية المتحدة", "Brazil": "البرازيل",
      "Egypt": "مصر", "African Union": "الاتحاد الأفريقي", "South Africa": "جنوب أفريقيا",
      "Nigeria": "نيجيريا", "Algeria": "الجزائر", "Angola": "أنغولا", "Ethiopia": "إثيوبيا",
      "Kenya": "كينيا", "Germany": "ألمانيا", "Italy": "إيطاليا", "United Kingdom": "المملكة المتحدة",
      "Canada": "كندا", "Pakistan": "باكستان", "Türkiye": "تركيا", "Israel": "إسرائيل",
      "Australia": "أستراليا", "North Korea": "كوريا الشمالية", "Spain": "إسبانيا",
      "Saudi Arabia": "السعودية", "Argentina": "الأرجنتين",
      "Rwanda": "رواندا", "Senegal": "السنغال", "Zimbabwe": "زيمبابوي", "Gabon": "الغابون",
      "Côte d’Ivoire": "كوت ديفوار", "Malawi": "ملاوي", "Namibia": "ناميبيا", "Mauritius": "موريشيوس",
      "Tunisia": "تونس", "Zambia": "زامبيا", "Ghana": "غانا", "Morocco": "المغرب",
      "Libya": "ليبيا", "Sudan": "السودان", "Tanzania": "تنزانيا",
      "Singapore": "سنغافورة", "Philippines": "الفلبين", "Malaysia": "ماليزيا", "Taiwan": "تايوان",
      "Uzbekistan": "أوزبكستان", "Azerbaijan": "أذربيجان", "Thailand": "تايلاند", "Vietnam": "فيتنام",
      "Kazakhstan": "كازاخستان", "Bangladesh": "بنغلادش", "Indonesia": "إندونيسيا", "Bahrain": "البحرين",
      "Asia-Pacific": "آسيا والمحيط الهادئ",
      "Norway": "النرويج", "Sweden": "السويد", "Netherlands": "هولندا", "Luxembourg": "لوكسمبورغ",
      "Belgium": "بلجيكا", "Monaco": "موناكو", "Czech Republic": "التشيك", "Denmark": "الدنمارك",
      "Estonia": "إستونيا", "Finland": "فنلندا", "Lithuania": "ليتوانيا", "Austria": "النمسا",
      "Switzerland": "سويسرا", "Liechtenstein": "ليختنشتاين", "Poland": "بولندا", "Romania": "رومانيا",
      "Bulgaria": "بلغاريا", "Portugal": "البرتغال", "Greece": "اليونان", "Cyprus": "قبرص",
      "Malta": "مالطا", "Slovenia": "سلوفينيا", "Slovakia": "سلوفاكيا", "Armenia": "أرمينيا",
      "Croatia": "كرواتيا", "Ukraine": "أوكرانيا"
    };
    function latinDigits(value) {
      return String(value == null ? "" : value)
        .replace(/[۰-۹]/g, function (c) { return "0123456789"["۰۱۲۳۴۵۶۷۸۹".indexOf(c)]; })
        .replace(/[٠-٩]/g, function (c) { return "0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(c)]; })
        .replace(/٪/g, "%");
    }
    function safeEnglish(value, fallback) {
      var v = latinDigits(value).trim();
      if (!v) return fallback === undefined ? "غير متاح" : fallback;
      var clean = v.replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g, " ")
        .replace(/[\u200C\u200D\uFEFF]/g, "").replace(/[،؛؟]/g, " ")
        .replace(/\(\s*\)/g, " ").replace(/\s*([/|·–—-])\s*$/g, "")
        .replace(/\s+/g, " ").trim();
      return /[A-Za-z0-9]/.test(clean) ? clean : (fallback === undefined ? "غير متاح" : fallback);
    }
    function arabicField(value, fallback) {
      var text = String(value == null ? "" : value).trim();
      return text && !/[پچژگکی]/.test(text) ? text : fallback;
    }
    function countryArabic(value) {
      return String(value || "").split(/\s*\/\s*/).map(function (part) {
        return COUNTRY_AR[part] || countryNameAr(part, null) || "غير محددة";
      }).join(" / ");
    }
    function statusArabic(value) { return STATUS_AR[value] || "حالة غير محددة"; }
    function timeframeArabic(value) { return safeEnglish(value, "").replace(/\bto\b/gi, "–").replace(/\bPresent\b/gi, "الآن"); }
    function orgTypeArabic(value) { return arabicField(o.org_type_ar, "") || ORG_TYPE_AR[value] || "جهة فضائية أو تنظيمية"; }
    function sectorArabic(value) { return SECTOR_AR[value] || "الفضاء والأنشطة ذات الصلة"; }
    function productTypeArabic(value) { return PRODUCT_TYPE_AR[value] || "نوع المنتج غير محدد"; }
    function productClassArabic(value) { return PRODUCT_CLASS_AR[value] || "فئة المنتج غير محددة"; }
    function addTextCard(title, text, color) {
      text = arabicField(text, "");
      if (!text) return;
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:9px; margin-top:7px;">';
      h += '<div style="font-size:10.5px; font-weight:bold; color:' + (color || 'var(--accent)') + '; margin-bottom:4px;">' + title + '</div>';
      h += '<div style="font-size:10px; line-height:1.65; color:var(--text);">' + esc(text) + '</div></div>';
    }
    var localizedName = arabicField(o.ar, "جهة فضائية أو مؤسسية");
    var officialName = safeEnglish(o.en, "");
    var profileDesc = arabicField(o.ar_d, "لا يتوفر وصف عربي موثّق لهذه الجهة حالياً.");
    var orgTypeStr = orgTypeArabic(o.org_type_en);
    var country = countryArabic(o.country);
    var city = arabicField(o.city_ar, "غير محدد");
    var logoSrc = o.logo_data || o.logo || fallbackLogoDataUri("🏛️", "#38bdf8");
    var hasRealLogo = !!(o.logo_data || o.logo);

    // Keep the exact Persian/English agency dossier structure; Arabic changes only the text and data fields.
    h += '<div class="d-head" style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-inline-end: 35px;">';
    h += '<div style="display:flex; gap:10px; align-items:center; flex:1;">';
    h += '<div style="width:48px; height:48px; border-radius:8px; background:#000; border:1px solid var(--line); display:flex; align-items:center; justify-content:center; flex:0 0 auto; overflow:hidden; padding:2px;">';
    h += '<img src="' + esc(logoSrc) + '" alt="' + esc(localizedName) + '"' + (hasRealLogo ? logoZoomAttrs(localizedName) : '') + ' style="max-width:100%; max-height:100%; object-fit:contain;" />';
    h += '</div>';
    h += '<div><div class="d-kicker">الجهات الفضائية</div>';
    h += '<h2 class="d-title d-title-company" style="margin:0;" title="' + esc(localizedName) + '">' + esc(localizedName) + '</h2></div></div>';
    h += '<span class="badge-gov" style="padding:3px 10px; border-radius:12px; font-size:10.5px; font-weight:bold; white-space:nowrap;">' + esc(orgTypeStr) + '</span>';
    h += '</div>';
    if (officialName) h += '<div class="d-sub" style="margin-top:4px;"><bdi>' + esc(officialName) + '</bdi></div>';
    h += '<div id="agLegacyDesc" class="d-desc" style="margin-top:6px; line-height:1.6;">' + esc(profileDesc) + '</div>';

    h += '<div class="site-tabs" style="margin-top:10px;">';
    h += '<button class="site-tab-btn active" onclick="switchCompTab(\'overview\', this)">الملف التعريفي والدور الرئيس</button>';
    h += '<button class="site-tab-btn" onclick="switchCompTab(\'products\', this)">البرامج والخدمات</button>';
    h += '<button class="site-tab-btn" onclick="switchCompTab(\'timeline\', this)">التاريخ والشبكة</button>';
    h += '</div>';

    // TAB 1: OVERVIEW & CORE FLAGSHIPS — same order and card structure as the Persian template.
    h += '<div id="compTabOverview" class="site-tab-content active" style="display:block;">';
    if (o.id) { h += '<div data-agprofile="' + esc(o.id) + '"></div>'; setTimeout(function () { agpMount(o.id, "ar", 0); }, 0); }
    h += '<div class="grid2" style="margin-top:8px;">';
    h += cell("سنة التأسيس", o.founded == null ? "—" : latinDigits(o.founded));
    h += cell("المقر الرئيسي", city);
    h += cell("الدولة أو النطاق", country);
    h += cell("مجالات العمل", sectorArabic(o.sectors_en), true);
    h += cell("نوع الجهة", orgTypeStr, true);
    h += cell("نطاق النشاط", "وطني / دولي", true);
    h += '</div>';

    var coordNoteAr = arabicField(o.coordinates_note_ar, "");
    var coordSourceUrl = o.coordinate_source_url || "";
    var coordSourceIsOsm = /openstreetmap\.org/i.test(coordSourceUrl);
    if (coordNoteAr || coordSourceUrl) {
      h += '<div style="background:rgba(56, 189, 248, 0.08); border:1px solid rgba(56, 189, 248, 0.22); border-radius:6px; padding:8px 10px; margin-top:7px; font-size:10px; line-height:1.55;">';
      if (coordNoteAr) h += '<b style="color:var(--accent-tx);">دقة الموقع:</b> ' + esc(coordNoteAr);
      if (coordSourceUrl) h += '<div style="margin-top:3px;"><a href="' + esc(coordSourceUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent-tx);">مصدر الإحداثيات ↗</a></div>';
      if (coordSourceIsOsm) h += '<div style="font-size:9px; color:var(--muted); margin-top:2px;">© OpenStreetMap contributors — ODbL 1.0</div>';
      h += '</div>';
    }

    var flagProdName = arabicField(o.flagship_product_ar, "دور أو خدمة غير محددة");
    var flagProdStatus = statusArabic(o.flagship_prod_status_en);
    var flagProdExpl = arabicField(o.flagship_prod_expl_ar, "لا يتوفر وصف عربي موثّق لهذا المنتج حالياً.");
    if (flagProdName) {
      h += '<div style="background:linear-gradient(135deg, #15263a 0%, #090d16 100%); border:1px solid rgba(245, 158, 11, 0.4); border-radius:8px; padding:12px; margin-top:10px; box-shadow:0 4px 12px rgba(0,0,0,0.3);">';
      h += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">';
      h += '<span style="font-size:12px; font-weight:bold; color:var(--amber);">🏆 الدور أو الخدمة الرئيسة: <b><bdi style="color:var(--gold-ink);">' + esc(flagProdName) + '</bdi></b></span>';
      h += '<span class="badge-gov" style="padding:2px 8px; border-radius:10px; font-size:10px; background:rgba(245, 158, 11, 0.2); border:1px solid rgba(245, 158, 11, 0.4); color:var(--amber);">' + esc(flagProdStatus) + '</span>';
      h += '</div>';
      if (flagProdExpl) h += '<div style="font-size:10.5px; color:var(--accent-tx); margin-top:4px; line-height:1.6;">' + esc(flagProdExpl) + '</div>';
      h += '</div>';
    }

    var flagProgName = arabicField(o.flagship_program_ar, "برنامج غير محدد");
    var flagProgTimeline = timeframeArabic(o.flagship_prog_timeline_en || "");
    var flagProgExpl = arabicField(o.flagship_prog_expl_ar, "لا يتوفر وصف عربي موثّق لهذا البرنامج حالياً.");
    if (flagProgName) {
      h += '<div style="background:linear-gradient(135deg, #123b3d 0%, #0f1f33 100%); border:1px solid rgba(16, 185, 129, 0.4); border-radius:8px; padding:12px; margin-top:10px; box-shadow:0 4px 12px rgba(0,0,0,0.3);">';
      h += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">';
      h += '<span style="font-size:12px; font-weight:bold; color:#34d399;">🚀 البرنامج الرئيس: <b><bdi style="color:var(--gold-ink);">' + esc(flagProgName) + '</bdi></b></span>';
      if (flagProgTimeline) h += '<span style="padding:2px 8px; border-radius:10px; font-size:10px; background:rgba(16, 185, 129, 0.2); border:1px solid rgba(16, 185, 129, 0.4); color:#6ee7b7;">' + esc(flagProgTimeline) + '</span>';
      h += '</div>';
      if (flagProgExpl) h += '<div class="dossier-card-copy">' + esc(flagProgExpl) + '</div>';
      h += '</div>';
    }

    // Official contacts retain the Persian template's stacked rows; only labels and localized data change.
    var agencyLinks = extractEntityLinks(o);
    var rawWeb = agencyLinks.webUrl;
    var webUrl = rawWeb ? (rawWeb.startsWith("http") ? rawWeb : "https://" + rawWeb) : "";
    var displayWebDomain = webUrl.replace("https://", "").replace("http://", "").replace("www.", "").replace(/\/$/, "");
    var rawLinkedin = o.linkedin || (o.contacts ? o.contacts.linkedin : null);
    var linkedinUrl = rawLinkedin ? (rawLinkedin.startsWith("http") ? rawLinkedin : "https://" + rawLinkedin) : "";
    var displayLinkedin = linkedinUrl.replace("https://", "").replace("http://", "").replace("www.", "").replace(/\/$/, "");
    var emailAddr = o.email || (o.contacts ? o.contacts.email : null) || "";
    if (webUrl || linkedinUrl || emailAddr) {
      h += '<div style="background:linear-gradient(135deg, rgba(15, 31, 51, 0.95) 0%, rgba(9, 13, 22, 0.98) 100%); border:1px solid rgba(56, 189, 248, 0.35); border-radius:8px; padding:12px; margin-top:12px; box-shadow:0 6px 16px rgba(0,0,0,0.4); backdrop-filter:blur(8px);">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--gold-ink); margin-bottom:10px; display:flex; align-items:center; gap:6px; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:6px;">🌐 قنوات الاتصال الرسمية والموقع الإلكتروني:</div>';
      h += '<div style="display:flex; flex-direction:column; gap:8px;">';
      if (webUrl) {
        h += '<div style="display:flex; justify-content:space-between; align-items:center; background:rgba(0,0,0,0.3); padding:8px 12px; border-radius:6px; border:1px solid rgba(16, 185, 129, 0.3);">';
        h += '<span style="font-size:10.5px; color:var(--gold-ink); font-weight:bold;">🌐 الموقع الرسمي:</span>';
        h += '<a href="' + esc(webUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--green); font-weight:bold; text-decoration:none; background:rgba(16, 185, 129, 0.15); padding:4px 12px; border-radius:5px; border:1px solid rgba(16, 185, 129, 0.4); font-size:10.5px; font-family:monospace; display:flex; align-items:center; gap:4px;"><bdi>' + esc(displayWebDomain) + '</bdi> ↗</a>';
        h += '</div>';
      }
      if (linkedinUrl) {
        h += '<div style="display:flex; justify-content:space-between; align-items:center; background:rgba(0,0,0,0.3); padding:8px 12px; border-radius:6px; border:1px solid rgba(56, 189, 248, 0.3);">';
        h += '<span style="font-size:10.5px; color:var(--gold-ink); font-weight:bold;">💼 صفحة LinkedIn الرسمية:</span>';
        h += '<a href="' + esc(linkedinUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent-tx); font-weight:bold; text-decoration:none; background:rgba(56, 189, 248, 0.15); padding:4px 12px; border-radius:5px; border:1px solid rgba(56, 189, 248, 0.4); font-size:10.5px; font-family:monospace; display:flex; align-items:center; gap:4px;"><bdi>' + esc(displayLinkedin) + '</bdi> ↗</a>';
        h += '</div>';
      }
      if (emailAddr) {
        h += '<div style="display:flex; justify-content:space-between; align-items:center; background:rgba(0,0,0,0.3); padding:8px 12px; border-radius:6px; border:1px solid rgba(245, 158, 11, 0.3);">';
        h += '<span style="font-size:10.5px; color:var(--gold-ink); font-weight:bold;">📧 البريد الإلكتروني للتواصل:</span>';
        h += '<a href="mailto:' + esc(emailAddr) + '" style="color:var(--amber); font-weight:bold; font-size:10.5px; font-family:monospace; background:rgba(245, 158, 11, 0.15); padding:4px 12px; border-radius:5px; border:1px solid rgba(245, 158, 11, 0.4); text-decoration:none;"><bdi>' + esc(emailAddr) + '</bdi></a>';
        h += '</div>';
      }
      h += '</div></div>';
    }
    h += '</div>'; // end TAB 1

    // TAB 2: PRODUCTS & UMBRELLA PROGRAMS — same accordions and static program cards as Persian.
    h += '<div id="compTabProducts" class="site-tab-content" style="display:none;">';
    var pList = Array.isArray(o.products_list_bilingual) ? o.products_list_bilingual : [];
    var prgList = Array.isArray(o.programs_list_bilingual) ? o.programs_list_bilingual : [];
    var notMissions = arabicField(o.notable_missions_detail_ar, "");

    if (pList.length) {
      h += '<div style="font-size:10.5px; color:var(--muted); margin-bottom:8px;">🛠️ لعرض الفئة الفيزيائية والمواصفات الفنية والدور التشغيلي، اضغط على المنتج:</div>';
      h += '<div style="display:flex; flex-direction:column; gap:8px; margin-bottom:12px;">';
      pList.forEach(function(item, idx) {
        var pName = arabicField(item.name_ar, "") || safeEnglish(item.name_en || item.name, "منتج غير محدد");
        var pClass = item.class_en ? productClassArabic(item.class_en) : (item.type_en ? productTypeArabic(item.type_en) : "منصة فضائية محلية");
        var pYear = latinDigits(item.first_flight_en || item.first_flight || "—");
        var pSt = statusArabic(item.status_en);
        var pSpecs = arabicField(item.specs_ar, "—");
        var pRole = arabicField(item.role_ar, "—");
        var openAttr = (idx === 0) ? " open" : "";
        h += '<details class="acc" ' + openAttr + ' style="background:linear-gradient(180deg, #0f1f33 0%, #090d16 100%); border:1px solid var(--line); border-radius:8px; overflow:hidden; box-shadow:0 4px 12px rgba(0,0,0,0.3); transition:all 0.2s ease;">';
        h += '<summary style="padding:10px 12px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; user-select:none; background:rgba(255,255,255,0.03); outline:none;">';
        h += '<div style="font-size:12px; font-weight:bold; color:var(--gold-ink); flex:1; line-height:1.5;">📡 <bdi>' + esc(pName) + '</bdi></div>';
        h += '<span style="color:var(--muted); font-size:10px; opacity:0.8; margin-inline-start:8px;">▼</span>';
        h += '</summary>';
        h += '<div style="padding:12px; border-top:1px solid rgba(255,255,255,0.08); background:rgba(4,10,18,0.7); color:var(--text); font-size:10.5px; display:flex; flex-direction:column; gap:8px;">';
        h += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">';
        h += '<div style="background:rgba(0,0,0,0.3); padding:6px 8px; border-radius:4px; border:1px solid var(--line); grid-column:span 2;"><b>الفئة الفيزيائية للنظام:</b> <bdi style="color:var(--accent-tx); font-weight:bold; margin-inline-start:4px;">' + esc(pClass) + '</bdi></div>';
        h += '<div style="background:rgba(0,0,0,0.3); padding:6px 8px; border-radius:4px; border:1px solid var(--line);"><b>الحالة التشغيلية:</b> <br><bdi style="color:var(--green); font-weight:bold;">' + esc(pSt) + '</bdi></div>';
        h += '<div style="background:rgba(0,0,0,0.3); padding:6px 8px; border-radius:4px; border:1px solid var(--line);"><b>سنة البناء / أول إطلاق:</b> <br><span style="color:var(--amber); font-weight:bold;"><bdi>' + esc(pYear) + '</bdi></span></div>';
        h += '</div>';
        if (pSpecs && pSpecs !== "—") {
          h += '<div style="background:rgba(16, 185, 129, 0.08); border:1px solid rgba(16, 185, 129, 0.25); padding:8px 10px; border-radius:6px;">';
          h += '<div style="font-size:11px; font-weight:bold; color:var(--green); margin-bottom:3px; display:flex; align-items:center; gap:4px;">⚙️ المواصفات الفنية والمعايير:</div>';
          h += '<div style="font-size:10px; color:var(--accent-tx); line-height:1.5;"><bdi>' + esc(pSpecs) + '</bdi></div>';
          h += '</div>';
        }
        if (pRole && pRole !== "—") {
          h += '<div style="background:rgba(15, 31, 51, 0.88); border:1px solid rgba(245, 158, 11, 0.35); border-radius:6px; padding:8px 10px;">';
          h += '<div style="font-size:11px; font-weight:bold; color:var(--amber); margin-bottom:3px; display:flex; align-items:center; gap:4px;">🛠️ الدور التشغيلي والمهمة المدارية:</div>';
          h += '<div style="font-size:10px; color:var(--text); line-height:1.5;"><bdi>' + esc(pRole) + '</bdi></div>';
          h += '</div>';
        }
        h += '</div></details>';
      });
      h += '</div>';
    }

    if (prgList.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-bottom:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--amber); margin-bottom:6px;">🚀 البرامج الجامعة والكوكبات الفضائية:</div>';
      h += '<div style="display:flex; flex-direction:column; gap:6px;">';
      prgList.forEach(function(prg) {
        var prgName = arabicField(prg.name_ar, "") || safeEnglish(prg.name_en || prg.name, "برنامج غير محدد");
        var prgObj = arabicField(prg.objective_ar, "");
        var prgNext = arabicField(prg.next_step_ar, "");
        h += '<div style="background:var(--row2); border-right:3px solid var(--amber); padding:8px 10px; border-radius:6px; font-size:10.5px;">';
        h += '<b style="color:var(--text); font-size:11px;">🌌 <bdi>' + esc(prgName) + '</bdi></b>';
        if (prgObj) h += '<div style="color:var(--text); font-size:10px; margin-top:3px; line-height:1.5;"><b>الهدف العام:</b> <bdi>' + esc(prgObj) + '</bdi></div>';
        if (prgNext) h += '<div style="color:var(--accent-tx); font-size:10px; margin-top:3px;"><b>الخطوة التالية:</b> <bdi>' + esc(prgNext) + '</bdi></div>';
        h += '</div>';
      });
      h += '</div></div>';
    }

    if (notMissions) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--green); margin-bottom:4px;">🎯 المهمات الفضائية البارزة:</div>';
      h += '<div style="font-size:10.5px; color:var(--text); line-height:1.6;">' + notMissions + '</div>';
      h += '</div>';
    }
    h += '</div>'; // end TAB 2

    // TAB 3: TIMELINE & NETWORK — same order as the Persian template.
    h += '<div id="compTabTimeline" class="site-tab-content" style="display:none;">';
    var timeline = Array.isArray(o.timeline_en) ? o.timeline_en : [];
    var futRoadmap = arabicField(o.future_roadmap_ar, "");
    var partners = arabicField(o.partnerships_detail_ar, "");
    if (timeline.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-bottom:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--green); margin-bottom:8px;">⏳ التاريخ والخط الزمني</div>';
      h += '<div style="display:flex; flex-direction:column; gap:6px;">';
      timeline.forEach(function(item) {
        if (typeof item === "string") {
          h += '<div style="font-size:10.5px; color:var(--text);">• حدث تاريخي غير متوفر بالعربية حالياً.</div>';
        } else {
          var yr = latinDigits(item.year || item.date || "");
          var txt = arabicField(item.text_ar, "حدث تاريخي غير متوفر بالعربية حالياً.");
          h += '<div style="font-size:10.5px; color:var(--text); line-height:1.5;">';
          h += '<b style="color:var(--amber); font-family:monospace;"><bdi>' + esc(yr) + '</bdi>:</b> <bdi>' + esc(txt) + '</bdi>';
          h += '</div>';
        }
      });
      h += '</div></div>';
    }
    if (futRoadmap) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-bottom:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--accent); margin-bottom:4px;">🚀 خارطة الطريق الاستراتيجية للتطوير:</div>';
      h += '<div style="font-size:10.5px; color:var(--text); line-height:1.6;">' + esc(futRoadmap) + '</div>';
      h += '</div>';
    }
    if (partners) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--accent-tx); margin-bottom:4px;">🤝 الدبلوماسية الفضائية والشراكات الدولية:</div>';
      h += '<div style="font-size:10.5px; color:var(--text); line-height:1.6;">' + esc(partners) + '</div>';
      h += '</div>';
    }
    h += '</div>'; // end TAB 3

    return h;
  }

  function propulsionArabicLocale(p) {
    var o = p.o || p;
    var CATEGORY_AR = {
      "Solid Propulsion & Spacecraft Thrusters": "الدفع الصلب ودافعات المركبات الفضائية",
      "Orbital Micro-Propulsion, Cold Gas & Green Thrusters": "الدفع المداري الدقيق ودافعات الغاز البارد والوقود الأخضر",
      "Liquid, Solid & Electric Propulsion Systems": "أنظمة الدفع السائل والصلب والكهربائي",
      "Solid Motors & Boosters": "المحركات الصلبة والمعزّزات",
      "Launch & Hypersonic Engines": "محركات الإطلاق والسرعات فوق الصوتية",
      "Maneuverable Spacecraft & Their Engines": "المركبات الفضائية القابلة للمناورة ومحركاتها",
      "Lander & Spacecraft Thrusters": "دافعات المركبات الهابطة والمركبات الفضائية",
      "Satellite Electric Propulsion": "الدفع الكهربائي للأقمار الصناعية",
      "Green & Plasma Propulsion": "أنظمة الدفع الخضراء والبلازمية",
      "Classic Monopropellant Thrusters": "دافعات أحادية الوقود التقليدية",
      "Apogee & Hybrid Motors": "محركات الأوج والمحركات الهجينة",
      "Ariane Family Engines": "محركات عائلة أريان",
      "Miniature Hall Thrusters": "دافعات هول المصغّرة",
      "Iodine Ion Thrusters": "دافعات أيونية تعمل باليود",
      "Kerolox First-stage Engines": "محركات المرحلة الأولى العاملة بالكيروسين والأكسجين السائل",
      "Upper-stage Engines": "محركات المراحل العليا",
      "Cryogenic & In-Space Propulsion": "الدفع المبرد وأنظمة الدفع داخل الفضاء",
      "Liquid, Solid & Defense Propulsion": "أنظمة الدفع السائل والصلب والدفاعي",
      "Indian Satellite Propulsion": "أنظمة دفع الأقمار الصناعية الهندية",
      "Water-based Thrusters": "دافعات تعمل بالماء",
      "Green Bipropellant Propulsion": "الدفع الأخضر ثنائي الوقود",
      "Hybrid Motors & Sounding Rockets": "المحركات الهجينة وصواريخ السبر",
      "RF Plasma Thrusters": "دافعات بلازمية بترددات الراديو",
      "Electrospray Thrusters": "دافعات الرش الكهربائي",
      "Swedish Green Monopropellant": "دافعات أحادية الوقود الخضراء السويدية",
      "Italian Hall Thrusters": "دافعات هول الإيطالية",
      "Russian Hall Thrusters": "دافعات هول الروسية",
      "Indian National Launcher Engines": "محركات الإطلاق الوطنية الهندية",
      "Chinese National Launcher Engines": "محركات الإطلاق الوطنية الصينية",
      "Heavy Liquid & Solid Rocket Propulsion": "أنظمة الدفع الصاروخي السائل والصلب الثقيلة",
      "Medium & Heavy Launcher Engines": "محركات صواريخ الإطلاق المتوسطة والثقيلة",
      "Falcon & Starship Reusable Engines": "محركات فالكون وستارشيب القابلة لإعادة الاستخدام",
      "3D-printed Methalox Engines": "محركات ميثان وأكسجين مطبوعة ثلاثيّاً",
      "Chinese Liquid Engines (same as AALPT)": "محركات صينية سائلة (مطابقة لمدخل AALPT)",
      "Indium FEEP Thrusters": "دافعات انبعاث حقلي تعمل بالإنديوم (FEEP)",
      "German FEEP Thrusters": "دافعات انبعاث حقلي ألمانية (FEEP)",
      "Orbital Propulsion & Subsystems": "أنظمة الدفع المدارية ومكوّناتها الفرعية",
      "Micro Propulsion Systems": "أنظمة الدفع الدقيق",
      "Aircraft Engines (not a space-engine maker)": "محركات طيران (وليست جهة لتصنيع محركات فضائية)",
      "Rocket Engine Test Center": "مركز اختبار محركات الصواريخ",
      "Engine Test Services": "خدمات اختبار المحركات",
      "Thruster & Materials Test Center": "مركز اختبار الدافعات والمواد",
      "ISRO Engine Test Center": "مركز ISRO لاختبار المحركات",
      "Rocket Propulsion Research & Test Facilities": "أبحاث دفع الصواريخ ومرافق الاختبار",
      "National Rocket Transport & Propulsion R&D Centre": "مركز وطني للبحث والتطوير في النقل الصاروخي والدفع",
      "Small-Satellite Electric Propulsion": "الدفع الكهربائي للأقمار الصغيرة",
      "University Rocket Propulsion & Vehicle R&D": "بحث جامعي في دفع الصواريخ والمركبات",
      "Rocket Propulsion & Launch Development (Low Confidence)": "تطوير دفع الصواريخ والإطلاق (ثقة منخفضة)",
      "Green monopropellant and hybrid propulsion": "الدفع الأخضر أحادي الوقود والأنظمة الهجينة",
      "Solid motors and aerospike propulsion R&D": "المحركات الصلبة وأبحاث الدفع بمحرك أيروشبيك",
      "Solid Propellant Production": "إنتاج المواد الدافعة الصلبة",
      "Metal-Plasma Thrusters": "دافعات البلازما المعدنية",
      "Electric Propulsion & Fusion R&D": "الدفع الكهربائي وأبحاث الاندماج النووي",
      "Chemical Spacecraft & Launcher Engines": "محركات كيميائية للمركبات الفضائية ومركبات الإطلاق",
      "Small-Thrust Spacecraft Engines": "محركات المركبات الفضائية منخفضة الدفع",
      "Liquid & Solid Rocket-Engine Development": "تطوير محركات صاروخية سائلة وصلبة"
    };
    var TYPE_AR = {
      "Solid motors & bipropellant thrusters": "محركات صلبة ودافعات ثنائية الوقود",
      "Cold-Gas ADCS Thrusters, Monopropellant & Hybrid Motors": "دافعات غاز بارد للتحكم المداري (ADCS)، ومحركات أحادية الوقود وهجينة",
      "Staged Combustion & Hypergolic Engines": "محركات احتراق مرحلي ووقود مفرط الاشتعال",
      "Composite-case solid propulsion": "أنظمة دفع صلبة بغلاف مركّب",
      "Oxygen-rich Staged Combustion": "احتراق مرحلي غني بالأكسجين",
      "Storable thrusters and kick-stage engine": "دافعات قابلة للتخزين ومحرك مرحلة دفع إضافية",
      "3D-printed bipropellant thrusters": "دافعات ثنائية الوقود مطبوعة ثلاثيّاً",
      "Hall-effect and ion thrusters": "دافعات تأثير هول والدافعات الأيونية",
      "Green bipropellant and metal plasma": "دفع أخضر ثنائي الوقود وبلازما معدنية",
      "Hydrazine thrusters and orbital systems": "دافعات هيدرازين وأنظمة مدارية",
      "Mono/bipropellant thrusters & hybrid motors": "دافعات أحادية أو ثنائية الوقود ومحركات هجينة",
      "Hydrogen gas-generator & expander engines": "محركات مولّد غاز وهيدروجين تمددي",
      "Cryogenic expander-cycle, monopropellant, bipropellant & electric propulsion": "دفع مبرد بدورة التمدد، ودفع أحادي وثنائي الوقود وكهربائي",
      "Staged-combustion liquid engines, solid motors & defense propulsion": "محركات سائلة باحتراق مرحلي ومحركات صلبة وأنظمة دفع دفاعية",
      "Hall thrusters for smallsats": "دافعات هول للأقمار الصغيرة",
      "Gridded ion thrusters with iodine propellant": "دافعات أيونية شبكية تعمل باليود",
      "Oxygen-rich staged combustion": "احتراق مرحلي غني بالأكسجين",
      "Kerolox staged combustion": "احتراق مرحلي بالكيروسين والأكسجين السائل",
      "Hall thrusters and green monopropellant": "دافعات هول ودفع أخضر أحادي الوقود",
      "Water-propellant propulsion": "أنظمة دفع تستخدم الماء مادة دافعة",
      "Nitrous oxide / propene thrusters": "دافعات أكسيد النيتروز والبروبين",
      "Hybrid propulsion": "أنظمة دفع هجينة",
      "Electrodeless plasma thrusters": "دافعات بلازمية بلا أقطاب",
      "Ionic-liquid electrospray propulsion": "دفع بالرش الكهربائي لسائل أيوني",
      "HPGP green monopropellant thrusters": "دافعات خضراء عالية الأداء أحادية الوقود (HPGP)",
      "Low- to high-power Hall thrusters": "دافعات هول من منخفضة القدرة إلى عالية القدرة",
      "Stationary plasma thrusters (SPT)": "دافعات بلازما ثابتة (SPT)",
      "Hypergolic & cryogenic hydrogen engines": "محركات تعمل بوقود مفرط الاشتعال وهيدروجين مبرد",
      "Kerolox staged combustion & hydrogen engines": "محركات احتراق مرحلي بالكيروسين والأكسجين السائل ومحركات هيدروجينية",
      "Gas-Generator LREs, Steering Thrusters & Solid Motors": "محركات صاروخية سائلة بمولّد غاز، ودافعات توجيه، ومحركات صلبة",
      "Oxygen-rich staged combustion (methalox) & hydrogen engines": "محركات احتراق مرحلي غني بالأكسجين للميثان أو الهيدروجين",
      "Kerolox gas-generator & full-flow staged-combustion methalox": "مولّد غاز بالكيروسين والأكسجين واحتراق مرحلي كامل التدفق للميثان والأكسجين",
      "Additively manufactured methalox engines": "محركات ميثان وأكسجين مصنّعة بالإضافة",
      "This entry is the same Xi'an organization as AALPT": "هذا السجل يطابق الجهة نفسها في شيآن المسجلة باسم AALPT",
      "Field-emission electric propulsion": "دفع كهربائي بالانبعاث الحقلي",
      "Gas-Generator Liquid Propulsion & Pressure Systems": "أنظمة دفع سائل بمولّد غاز وأنظمة ضغط",
      "Cold gas and integrated micro propulsion": "دفع دقيق متكامل بالغاز البارد",
      "GE's aviation subsidiary in Turin": "شركة GE التابعة للطيران في تورينو",
      "Static test stands (tests engines, builds none)": "منصات اختبار ثابتة للمحركات (تختبر ولا تصنّع)",
      "America's largest engine test site (builds none)": "أكبر موقع أمريكي لاختبار المحركات (لا يصنّعها)",
      "Independent testing for startups (no commercial engines)": "اختبارات مستقلة للشركات الناشئة (من دون إنتاج محركات تجارية)",
      "Storable-thruster and propellant-safety testing (builds none)": "اختبار الدافعات القابلة للتخزين وسلامة المواد الدافعة (من دون تصنيع)",
      "Mahendragiri test stands (engines built at sister LPSC)": "منصات اختبار ماهيندراغيري (تُصنّع المحركات في مركز LPSC الشقيق)",
      "Liquid & Hybrid Rocket Engines; Ground-Test Systems": "محركات صاروخية سائلة وهجينة وأنظمة اختبار أرضية",
      "Solid-Rocket Motors & Launch-System R&D": "محركات صاروخية صلبة وبحث وتطوير أنظمة الإطلاق",
      "Vacuum-Arc Electric Microthrusters with Solid-Metal Propellant": "دافعات كهربائية دقيقة بالقوس الفراغي ومادة دافعة معدنية صلبة",
      "Solid-Propellant Sounding Rockets; Liquid-Engine Test-Stand Development": "صواريخ سبر بوقود صلب وتطوير منصة اختبار لمحرك سائل",
      "Directory-claimed liquid rocket engine / launcher; hardware unverified": "محرك صاروخي سائل أو مركبة إطلاق وفق دليل تجاري؛ العتاد غير مؤكد",
      "Green monopropellant and hybrid propulsion": "الدفع الأخضر أحادي الوقود وأنظمة الدفع الهجينة",
      "Solid motors and aerospike propulsion R&D": "المحركات الصلبة وأبحاث الدفع بمحرك أيروشبيك",
      "Segmented solid rocket motors and booster integration": "محركات صاروخية صلبة مجزأة ودمج المعززات",
      "Solid-propellant manufacturing and motor casting": "تصنيع المادة الدافعة الصلبة وصبّ المحركات",
      "Hall-effect electric thrusters and satellite propulsion subsystems": "دافعات كهربائية بتأثير هول ومنظومات دفع فرعية للأقمار الصناعية",
      "Pulsed metal-plasma propulsion": "دفع نبضي بالبلازما المعدنية",
      "Hall-effect thrusters; fusion propulsion remains a development programme": "دافعات بتأثير هول؛ ودفع الاندماج ما زال برنامجاً تطويرياً",
      "Cold-gas, chemical and electric propulsion systems": "أنظمة دفع بالغاز البارد والكيميائي والكهربائي",
      "Storable spacecraft propulsion and methalox launch-engine development": "دفع قابل للتخزين للمركبات الفضائية وتطوير محركات إطلاق بالميثان والأكسجين",
      "Water-electrolysis chemical propulsion": "دفع كيميائي بالتحليل الكهربائي للماء",
      "Ionic-liquid electrospray electric propulsion": "دفع كهربائي بالرش لسائل أيوني",
      "Serial manufacture of liquid rocket engines": "الإنتاج التسلسلي لمحركات الصواريخ السائلة",
      "Liquid-engine manufacture and component production": "تصنيع المحركات السائلة وإنتاج المكوّنات",
      "Design, production and testing of low-thrust rocket engines": "تصميم وإنتاج واختبار محركات صاروخية منخفضة الدفع",
      "Design and production of upper-stage propulsion systems": "تصميم وإنتاج منظومات دفع للمراحل العليا",
      "Hall-effect thrusters and electric propulsion systems": "دافعات بتأثير هول وأنظمة دفع كهربائي",
      "Rocket-engine design, manufacture and ground testing": "تصميم المحركات الصاروخية وتصنيعها واختبارها أرضياً",
      "Restartable bipropellant upper-stage engine development": "تطوير محرك ثنائي الوقود قابل لإعادة التشغيل للمرحلة العليا",
      "Hybrid propulsion": "أنظمة دفع هجينة",
      "Pump-fed bipropellant rocket engines": "محركات صاروخية ثنائية الوقود بمضخات تغذية",
      "Hybrid rocket propulsion and test systems": "أنظمة دفع صاروخي هجين واختبار"
    };
    var STATUS_AR = {
      "Operational": "قيد التشغيل",
      "Reported (source-limited)": "مذكور في تقارير عامة (المصدر محدود)",
      "Operational — serial delivery": "قيد التشغيل والتوريد التسلسلي",
      "In Development": "قيد التطوير",
      "Qualified": "مؤهل للاستخدام",
      "Flight production": "قيد الإنتاج للرحلات",
      "Flight-proven": "ثبتت صلاحيته في الطيران",
      "Flight Proven": "ثبتت صلاحيته في الطيران",
      "Operational / Flight Tested": "قيد التشغيل ومختبر في الطيران",
      "In Testing": "قيد الاختبار",
      "Ground Testing": "قيد الاختبار الأرضي",
      "Active": "نشط",
      "Transitioning to Epsilon S": "في طور الانتقال إلى Epsilon S",
      "Vacuum Testing Phase": "في مرحلة الاختبار الفراغي",
      "Tested — toward production": "اجتاز الاختبار والانتقال إلى الإنتاج جارٍ",
      "In development & testing": "قيد التطوير والاختبار",
      "In Development & Testing": "قيد التطوير والاختبار",
      "Historical": "تاريخي؛ لم يعد قيد الإنتاج",
      "Supply ended": "انتهى التوريد",
      "Operational & Proven": "قيد التشغيل ومثبت الأداء",
      "Operational in test flights": "قيد التشغيل في رحلات الاختبار",
      "Product listed; flight status not stated": "المنتج مُدرج؛ وحالة الطيران غير مذكورة",
      "Active research; suborbital flight tests, orbital vehicle in development": "بحث نشط واختبارات شبه مدارية؛ والمركبة المدارية قيد التطوير",
      "Active R&D; suborbital testing only": "بحث وتطوير نشطان؛ اختبارات شبه مدارية فقط",
      "Thruster available; in-space heritage not verified": "الدافع متاح؛ ولم يتم التحقق من سجل طيران فضائي",
      "Student project; suborbital testing; orbital goal not achieved": "مشروع طلابي واختبارات شبه مدارية؛ لم يتحقق الهدف المداري",
      "Low confidence — directory-only": "ثقة منخفضة؛ مستند إلى دليل تجاري فقط",
      "Delivered; flight heritage not verified": "تم التسليم؛ ولم يُتحقق من سجل الطيران الفضائي",
      "Qualification testing; flight heritage not verified": "اختبارات التأهيل؛ ولم يُتحقق من سجل الطيران الفضائي",
      "In-orbit firing reported (May 2025); product maturation ongoing": "أُبلغ عن تشغيل في المدار في مايو 2025؛ وما زال نضج المنتج جارياً",
      "In-orbit demo (2026); spacecraft manoeuvre not demonstrated": "عرض مداري في 2026؛ ولم تُثبت مناورة المركبة الفضائية",
      "Ground-tested; no in-space operation verified": "اختُبر أرضياً؛ ولم يُتحقق من تشغيله في الفضاء",
      "Flight hardware flown; system activation not independently verified": "أُطلق العتاد إلى الفضاء؛ ولم يُتحقق بصورة مستقلة من تفعيل النظام",
      "Product line listed; flight status not stated": "خط المنتج مدرج؛ وحالة الطيران غير مذكورة",
      "Built and ground-tested; flight status not stated": "صُنع واختُبر أرضياً؛ وحالة الطيران غير مذكورة",
      "In Development & Testing; no orbital operation verified": "قيد التطوير والاختبار؛ ولم يُتحقق من تشغيل مداري",
      "Flight hardware in orbit; thruster activation not confirmed": "العتاد في المدار؛ ولم يُؤكد تشغيل الدافع",
      "Flight-proven (company-reported SPS-25 operation on EOS SAT-1)": "اجتاز اختبار الطيران وفق الشركة؛ وتذكر تشغيل SPS-25 على EOS SAT-1",
      "Flight-proven (company-reported within SPS-25 on EOS SAT-1)": "اجتاز اختبار الطيران وفق الشركة؛ وتذكر تشغيل الدافع ضمن SPS-25 على EOS SAT-1",
      "Ground-tested; flight qualification not verified": "اختُبر أرضياً؛ ولم يُتحقق من تأهيله للطيران",
      "Atmospheric bench-tested; vacuum/flight qualification unverified": "اختُبر على منصة عند الضغط الجوي؛ ولم يُتحقق من تأهيله للفراغ أو الطيران",
      "Active manufacturer; model-specific flight status not stated": "مصنّع نشط؛ ولم تُذكر حالة الطيران لكل طراز",
      "Production history; current serial status unverified": "له سجل إنتاج؛ ولم يُتحقق من استمرار الإنتاج التسلسلي حالياً",
      "Component production; full-engine serial production not confirmed": "إنتاج مكوّنات؛ ولم يُؤكد الإنتاج التسلسلي للمحرك كاملاً",
      "Historical / current legal status unverified": "تاريخي؛ ولم يُتحقق من الوضع القانوني الحالي",
      "Development and testing; no orbital flight verified": "قيد التطوير والاختبار؛ ولم يُتحقق من رحلة مدارية",
      "Operational (P120C); P160C in development": "P120C قيد التشغيل؛ وP160C قيد التطوير",
      "Operational manufacturing plant": "منشأة إنتاج قيد التشغيل",
      "In-orbit firing reported (2025); product maturation ongoing": "أُبلغ عن تشغيل في المدار في 2025؛ وما زال نضج المنتج جارياً",
      "Nereus product line listed; Cryox/KRONOS in development; ARCOS built and ground-tested; flight status not stated": "خط Nereus مدرج؛ وCryox وKRONOS قيد التطوير؛ وبُني ARCOS واختُبر أرضياً؛ وحالة الطيران غير مذكورة",
      "Operational serial production; design roles vary by engine": "إنتاج تسلسلي تشغيلي؛ وتختلف أدوار التصميم باختلاف المحرك",
      "RD-276 production history; RD-191 component industrialisation underway": "سجل إنتاج سابق لـRD-276؛ وتصنيع مكوّنات RD-191 قيد التوسّع الصناعي",
      "Current standalone legal/operational status unverified": "لم يُتحقق من الوضع القانوني أو التشغيلي المستقل الحالي"
    };
    var COUNTRY_AR = {
      "Australia": "أستراليا", "Austria": "النمسا", "China": "الصين", "France": "فرنسا",
      "Germany": "ألمانيا", "India": "الهند", "Iran": "إيران", "Italy": "إيطاليا",
      "Japan": "اليابان", "Netherlands": "هولندا", "New Zealand": "نيوزيلندا", "Norway": "النرويج",
      "Poland": "بولندا", "Russia": "روسيا", "Sweden": "السويد", "United Kingdom": "المملكة المتحدة",
      "United States": "الولايات المتحدة", "South Africa": "جنوب أفريقيا", "Nigeria": "نيجيريا", "Kenya": "كينيا"
    };
    var PROPELLANT_AR = {
      "Composite solid propellant": "مادة دافعة صلبة مركّبة",
      "Hydrazine / MON": "هيدرازين / MON", "Gaseous Nitrogen (GN2) / Argon": "نيتروجين غازي (GN2) / أرغون",
      "Hydrazine / Green Liquid Propellant": "هيدرازين / مادة دافعة سائلة خضراء",
      "LOX / LH2": "أكسجين سائل / هيدروجين سائل (LOX / LH2)",
      "PBAN solid propellant": "مادة دافعة صلبة من PBAN", "LOX / Kerosene": "أكسجين سائل / كيروسين",
      "LOX / Methane": "أكسجين سائل / ميثان", "Nitrous oxide / Ethane": "أكسيد النيتروز / إيثان",
      "MON-25 / MMH": "MON-25 / MMH", "Xenon": "زينون", "Solid iodine": "يود صلب",
      "HTP / non-toxic fuel": "بيروكسيد الهيدروجين عالي الاختبار / وقود غير سام",
      "Solid molybdenum": "موليبدينوم صلب", "Hydrazine": "هيدرازين", "Storable propellants": "مواد دافعة قابلة للتخزين",
      "LOX / HTPB": "أكسجين سائل / HTPB", "HAN-based green propellant": "مادة دافعة خضراء أساسها HAN",
      "Water": "ماء", "Nitrous oxide / Propene": "أكسيد النيتروز / بروبين",
      "Paraffin / Nitrous oxide": "بارافين / أكسيد النيتروز", "Xenon / Krypton": "زينون / كريبتون",
      "Non-volatile ionic liquid": "سائل أيوني غير متطاير", "LMP-103S (ADN-based)": "LMP-103S (أساسه ADN)",
      "LMP-103S": "LMP-103S", "N2O4 / UDMH": "N2O4 / UDMH",
      "LOX/Kerosene or UDMH/N2O4": "أكسجين سائل / كيروسين أو UDMH / N2O4",
      "HTPB Composite Solid Propellant": "مادة دافعة صلبة مركّبة من HTPB",
      "HTPB Composite / Carbon Fiber Shell": "مركّب HTPB / غلاف من ألياف الكربون",
      "LOX / LNG": "أكسجين سائل / غاز طبيعي مسال", "LOX / RP-1": "أكسجين سائل / RP-1",
      "Storable hypergolics": "مواد دافعة مفرطة الاشتعال قابلة للتخزين",
      "Liquid indium": "إنديوم سائل", "Liquid metal (gallium)": "معدن سائل (غاليوم)",
      "R-236fa": "R-236fa", "Green monopropellant": "مادة دافعة خضراء أحادية الوقود",
      "LH2 / LOX": "هيدروجين سائل / أكسجين سائل", "Various propellants": "مواد دافعة متنوعة",
      "Customer propellants": "مواد دافعة يحددها العميل", "UDMH / N2O4": "UDMH / N2O4",
      "High-test peroxide (HTP)": "بيروكسيد الهيدروجين عالي التركيز (HTP)",
      "HTP + configuration-specific hydrocarbon fuel": "بيروكسيد الهيدروجين عالي التركيز + وقود هيدروكربوني وفق التهيئة",
      "87.5% H2O2 / HTPB": "بيروكسيد الهيدروجين بتركيز 87.5% / HTPB",
      "M20 / MON-3": "وقود M20 / مؤكسد MON-3",
      "Solid metallic propellant (exact metal not publicly specified)": "مادة دافعة معدنية صلبة (نوع المعدن غير محدد علناً)",
      "Hydrazine / N2O4 (NTO)": "هيدرازين / رباعي أكسيد النيتروجين (NTO)",
      "Not independently verified": "غير متحقق منه بصورة مستقلة",
      "Hybrid propellant; public configuration details limited": "مادة دافعة هجينة؛ وتفاصيل التهيئة المتاحة علناً محدودة",
      "MS289 hydrogen-peroxide/alcohol-based green propellant": "المادة الدافعة الخضراء MS289 القائمة على بيروكسيد الهيدروجين والكحول",
      "MS289 green propellant": "المادة الدافعة الخضراء MS289",
      "HTPB-based composite solid propellant (reported)": "مادة دافعة صلبة مركّبة قائمة على HTPB (وفق تقارير)",
      "Aluminium powder / ammonium perchlorate / polybutadiene binder": "مسحوق ألمنيوم / بيركلورات الأمونيوم / رابط بولي بيوتادايين",
      "H2O2": "بيروكسيد الهيدروجين (H2O2)",
      "H2O2 / Jet A": "بيروكسيد الهيدروجين (H2O2) / وقود Jet A",
      "Krypton / Xenon (separate ground-test campaigns)": "كريبتون / زينون (في حملات اختبار أرضية منفصلة)",
      "Not publicly specified": "غير محدد علناً",
      "Water-derived H2/O2": "هيدروجين وأكسجين مستخلصان من الماء",
      "Water-based; detailed configuration not publicly specified": "يعتمد على الماء؛ ولم تُعلن تفاصيل التهيئة",
      "Xenon (ST-25 Hall thruster; company article)": "زينون (دافع هول ST-25؛ وفق مقال الشركة)",
      "Hypergolic propellants (exact formulation not stated)": "مواد دافعة ذاتية الاشتعال (التركيبة الدقيقة غير معلنة)",
      "HPH-12 wax fuel / nitrous oxide oxidizer": "وقود شمعي HPH-12 / مؤكسد أكسيد النيتروز",
      "HDPE solid fuel / liquid oxidizer (oxidizer type not publicly specified)": "وقود صلب من HDPE / مؤكسد سائل (نوع المؤكسد غير معلن)",
      "Not publicly specified in the 2020 test notice": "غير محدد في إشعار الاختبار الصادر عام 2020",
      "Stabilized 90% H2O2 / hydrocarbon fuel (alcohol blend described)": "بيروكسيد هيدروجين مستقر بتركيز 90% / وقود هيدروكربوني (وُصف بأنه مزيج كحولي)",
      "Fusion fuel; detailed configuration not established": "وقود اندماج نووي؛ ولم تُحدد التهيئة التفصيلية"
    };
    var PRODUCT_TYPE_AR = {
      "Solid strap-on motor": "محرك صلب مساعد", "Three-stage solid motors": "محركات صلبة ثلاثية المراحل",
      "Bipropellant apogee thruster": "دافع ثنائي الوقود للأوج", "Cold Gas Micro-Propulsion": "دفع دقيق بالغاز البارد",
      "Monopropellant Catalytic Thruster": "دافع حفزي أحادي الوقود", "Staged Combustion Cycle": "دورة احتراق مرحلي",
      "Expander Cycle": "دورة تمددية", "Expander cycle": "دورة تمددية", "Large segmented solid motor": "محرك صلب كبير مجزّأ",
      "Solid upper-stage motor": "محرك صلب للمرحلة العليا", "Oxygen-rich staged combustion": "احتراق مرحلي غني بالأكسجين",
      "Methalox staged combustion": "احتراق مرحلي للميثان والأكسجين", "Storable thruster": "دافع قابل للتخزين",
      "Kick-stage engine": "محرك مرحلة دفع إضافية", "Storable bipropellant thruster": "دافع ثنائي الوقود قابل للتخزين",
      "6 kW Hall-effect thruster": "دافع تأثير هول بقدرة 6 kW", "RF ion thruster": "دافع أيوني بترددات الراديو",
      "Green bipropellant system": "نظام دفع أخضر ثنائي الوقود", "Metal-plasma thruster": "دافع بلازمي معدني",
      "Hydrazine monopropellant": "هيدرازين أحادي الوقود", "Apogee-class engine": "محرك فئة الأوج",
      "High-thrust bipropellant engine": "محرك ثنائي الوقود عالي الدفع",
      "Liquid engine cluster (cycle unconfirmed)": "مجموعة محركات سائلة (دورة التشغيل غير مؤكدة علناً)",
      "Hybrid rocket motor": "محرك صاروخي هجين",
      "Hydrogen gas-generator cycle": "دورة مولّد غاز هيدروجينية", "Low-power Hall thruster": "دافع هول منخفض القدرة",
      "Mid-power Hall thruster": "دافع هول متوسط القدرة", "Gridded ion thruster": "دافع أيوني شبكي",
      "Iodine cold-gas thruster": "دافع غاز بارد يعمل باليود", "Gas-generator cycle": "دورة مولّد الغاز",
      "Two-chamber ORSC": "احتراق مرحلي غني بالأكسجين بغرفتين (ORSC)",
      "Green monopropellant system": "نظام دفع أخضر أحادي الوقود", "Hall-effect thruster": "دافع بتأثير هول",
      "Water resistojet": "دافع مقاومي يعمل بالماء", "Water-propellant ion thruster": "دافع أيوني يعمل بالماء",
      "Green bipropellant thruster": "دافع أخضر ثنائي الوقود", "Small green bipropellant": "نظام دفع أخضر ثنائي الوقود للأقمار الصغيرة",
      "RF plasma thruster": "دافع بلازمي بترددات الراديو", "Electrospray thruster": "دافع بالرش الكهربائي",
      "Green monopropellant thruster": "دافع أخضر أحادي الوقود", "Higher-thrust green monoprop": "دافع أخضر أحادي الوقود عالي الدفع",
      "5 kW Hall thruster": "دافع هول بقدرة 5 kW", "1.35 kW Hall thruster": "دافع هول بقدرة 1.35 kW",
      "4.5 kW Hall thruster": "دافع هول بقدرة 4.5 kW", "Hypergolic gas-generator cycle": "دورة مولّد غاز ذاتية الاشتعال",
      "Hydrogen staged combustion": "احتراق مرحلي للهيدروجين", "Closed expander cycle": "دورة تمدد مغلقة",
      "Quad Gas-Generator Liquid Cluster": "مجموعة من أربعة محركات سائلة بمولّد غاز",
      "1.5m Diameter Solid Motor": "محرك صلب بقطر 1.5 m", "Solid Motor with Thrust Vector Control": "محرك صلب بتحكم في اتجاه الدفع",
      "Hydrogen open expander cycle": "دورة تمدد مفتوحة للهيدروجين", "Hydrogen dual-expander cycle": "دورة تمدد مزدوجة للهيدروجين",
      "Full-flow staged combustion": "احتراق مرحلي كامل التدفق", "Spacecraft thrusters": "دافعات المركبات الفضائية",
      "Methalox gas-generator cycle": "دورة مولّد غاز للميثان والأكسجين", "High-thrust methalox gas-generator": "مولّد غاز ميثان وأكسجين عالي الدفع",
      "Vacuum-optimized Aeon": "Aeon مهيأ للعمل في الفراغ", "FEEP thruster": "دافع بالانبعاث الحقلي (FEEP)",
      "Higher-power FEEP": "دافع FEEP أعلى قدرة", "Multi-emitter FEEP system": "نظام FEEP متعدد البواعث",
      "Gas-Generator Liquid Propulsion & Pressure Systems": "أنظمة دفع سائل بمولّد غاز وأنظمة ضغط",
      "Integrated cold-gas system": "نظام متكامل للغاز البارد", "Green chemical micro propulsion": "دفع كيميائي أخضر دقيق",
      "Aviation manufacturing (non-rocket)": "تصنيع للطيران (ليس صاروخياً)", "Main-stage engine test stand": "منصة اختبار لمحرك المرحلة الرئيسة",
      "Vacuum upper-stage test stand": "منصة اختبار فراغي لمحرك مرحلة عليا", "Full-stage test stand": "منصة اختبار مرحلة كاملة",
      "Single-engine test stand": "منصة اختبار لمحرك منفرد", "Commercial test stands": "منصات اختبار تجارية",
      "Static stands and instrumentation": "منصات ثابتة وأجهزة قياس", "Spacecraft thruster test stands": "منصات اختبار دافعات المركبات الفضائية",
      "Cryogenic engine test stand": "منصة اختبار محركات مبردة", "Liquid engine test stand": "منصة اختبار محركات سائلة",
      "Aerospike solid rocket engine": "محرك صاروخي صلب بفوهة أيروشبيك",
      "Solid propellant production": "إنتاج المادة الدافعة الصلبة",
      "Pulsed metal-plasma thruster": "دافع نبضي بالبلازما المعدنية",
      "Fusion propulsion concept": "مفهوم دفع بالاندماج النووي",
      "Cryogenic methalox engine": "محرك مبرد يعمل بالميثان والأكسجين",
      "Methalox aerospike launcher engine": "محرك إطلاق بفوهة أيروشبيك يعمل بالميثان والأكسجين",
      "Full-flow staged-combustion methalox launcher engine": "محرك إطلاق بالميثان والأكسجين واحتراق مرحلي كامل التدفق",
      "Water-electrolysis chemical thruster": "دافع كيميائي بالتحليل الكهربائي للماء",
      "Integrated low-/high-thrust spacecraft propulsion": "منظومة دفع متكاملة منخفضة وعالية الدفع للمركبات الفضائية",
      "Liquid oxygen/kerosene launcher engines": "محركات إطلاق تعمل بالأكسجين السائل والكيروسين",
      "Liquid oxygen/kerosene launcher engine": "محرك إطلاق يعمل بالأكسجين السائل والكيروسين",
      "Liquid hypergolic launcher engine": "محرك إطلاق سائل بوقود ذاتي الاشتعال",
      "Liquid rocket-engine components": "مكوّنات محرك صاروخي سائل",
      "Small-thrust spacecraft rocket engine": "محرك صاروخي منخفض الدفع للمركبات الفضائية",
      "Upper-stage liquid propulsion system": "منظومة دفع سائل للمرحلة العليا",
      "Hall-effect electric propulsion system": "منظومة دفع كهربائي بتأثير هول",
      "Throttleable liquid rocket engine": "محرك صاروخي سائل قابل لتغيير الدفع",
      "Bipropellant upper-stage engine": "محرك ثنائي الوقود للمرحلة العليا",
      "Iodine-fed electric thruster": "دافع كهربائي يعمل باليود",
      "Pump-fed bipropellant rocket engine": "محرك صاروخي ثنائي الوقود بمضخات تغذية",
      "Throttleable pump-fed bipropellant rocket engine": "محرك صاروخي ثنائي الوقود بمضخات تغذية وقابل لتغيير الدفع"
    };
    function latinDigits(value) {
      return String(value == null ? "" : value)
        .replace(/[۰-۹]/g, function (c) { return "0123456789"["۰۱۲۳۴۵۶۷۸۹".indexOf(c)]; })
        .replace(/[٠-٩]/g, function (c) { return "0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(c)]; })
        .replace(/٪/g, "%");
    }
    function safeEnglish(value, fallback) {
      var v = latinDigits(value).trim();
      if (!v) return fallback === undefined ? "غير متاح" : fallback;
      var clean = v.replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g, " ")
        .replace(/[\u200C\u200D\uFEFF]/g, "").replace(/[،؛؟]/g, " ")
        .replace(/\(\s*\)/g, " ").replace(/\s*([/|·–—-])\s*$/g, "")
        .replace(/\s+/g, " ").trim();
      return /[A-Za-z0-9]/.test(clean) ? clean : (fallback === undefined ? "غير متاح" : fallback);
    }
    function uniqueValues(values) {
      var seen = Object.create(null);
      return (Array.isArray(values) ? values : []).filter(function (value) {
        var text = String(value == null ? "" : value).trim(), key = text.toLowerCase();
        if (!text || seen[key]) return false;
        seen[key] = true;
        return true;
      });
    }
    function countryArabic(value) {
      return String(value || "").split(/\s*\/\s*/).map(function (part) {
        return COUNTRY_AR[part] || countryNameAr(part, null) || "غير محددة";
      }).join(" / ");
    }
    function orgTypeArabic(value) {
      var v = safeEnglish(value, "");
      if (/aviation|aircraft/i.test(v)) return "شركة متخصصة في مكوّنات محركات الطيران";
      if (/state|government|public/i.test(v)) return "مركز حكومي للبحث واختبار أنظمة الدفع الفضائي";
      if (/academic|research|university|lab/i.test(v)) return "مختبر أكاديمي للبحث والتطوير في الدفع الفضائي";
      if (/prime/i.test(v)) return "مقاول رئيسي لأنظمة الدفع الفضائي";
      if (/test|facility|center|centre/i.test(v) || /test/i.test(o.propulsion_category_en || "")) return "منشأة لاختبار وتأهيل أنظمة الدفع";
      return "جهة متخصصة في أنظمة الدفع الفضائي";
    }
    function statusArabic(value) { return STATUS_AR[value] || "حالة غير محددة"; }
    function categoryArabic(value) { return CATEGORY_AR[value] || "أنظمة الدفع الفضائي"; }
    function propulsionTypeArabic(value) { return TYPE_AR[value] || "أنظمة الدفع الفضائي"; }
    function propellantArabic(value) { return PROPELLANT_AR[value] || "غير متاح"; }
    function productTypeArabic(value) { return PRODUCT_TYPE_AR[value] || "نوع النظام غير محدد"; }
    function arabicText(value, fallback) {
      var text = latinDigits(value).trim();
      var hasArabic = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text);
      return hasArabic && !/[پچژگکی]/.test(text) ? text : (fallback === undefined ? "" : fallback);
    }
    function technicalValueArabic(value) {
      var text = latinDigits(value).trim();
      if (!text || text === "—") return "";
      if (/[پچژگکی]/.test(text)) return "";
      if (/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text)) return text;
      return /^[~≈±\d.,+\-–—/() \u00B5µA-Za-z]+$/.test(text) && !/[A-Za-z]{4,}/.test(text) ? text : "";
    }
    function officialModelName(value) {
      var text = safeEnglish(value, "");
      return text && (/[0-9]/.test(text) || /[A-Z]{2,}/.test(text)) ? text : "";
    }
    var localizedName = arabicText(o.ar, "جهة متخصصة في أنظمة الدفع الفضائي");
    var officialName = safeEnglish(o.en, "");
    var profileDesc = arabicText(o.ar_d, "لا يتوفر وصف عربي موثّق لهذه الجهة حالياً.");
    return {
      localizedName: localizedName,
      officialName: officialName,
      profileDesc: profileDesc,
      orgType: orgTypeArabic(o.org_type_en),
      status: statusArabic(o.flagship_status_en),
      category: categoryArabic(o.propulsion_category_en),
      propulsionType: propulsionTypeArabic(o.propulsion_type_en),
      city: arabicText(o.city_ar, "غير محدد"),
      country: countryArabic(o.country),
      flagship: arabicText(o.flagship_engine_ar, "نظام الدفع الرئيس غير محدد"),
      application: arabicText(o.flagship_application_ar, ""),
      latinDigits: latinDigits,
      safeEnglish: safeEnglish,
      uniqueValues: uniqueValues,
      countryArabic: countryArabic,
      orgTypeArabic: orgTypeArabic,
      statusArabic: statusArabic,
      categoryArabic: categoryArabic,
      propulsionTypeArabic: propulsionTypeArabic,
      propellantArabic: propellantArabic,
      productTypeArabic: productTypeArabic,
      arabicText: arabicText,
      technicalValueArabic: technicalValueArabic,
      officialModelName: officialModelName,
      maps: { CATEGORY_AR: CATEGORY_AR, TYPE_AR: TYPE_AR, STATUS_AR: STATUS_AR,
        COUNTRY_AR: COUNTRY_AR, PROPELLANT_AR: PROPELLANT_AR, PRODUCT_TYPE_AR: PRODUCT_TYPE_AR }
    };
  }

  // Backward-compatible name; all locales now share the Persian dossier template.
  function renderPropulsionCompanyArabic(p) {
    return renderPropulsionDetail(p);
  }

  function renderLaunchCompanyArabic(p) {
    var o = p.o || p, h = "";
    var ORG_AR = {
      "Leading Commercial Launch Operator": "مشغّل إطلاق تجاري رائد",
      "Private Startup": "شركة ناشئة خاصة",
      "Commercial Spaceflight Company": "شركة رحلات فضائية تجارية",
      "Joint Venture (Boeing & Lockheed Martin)": "مشروع مشترك بين Boeing وLockheed Martin",
      "State Aerospace Industrial Enterprise": "مؤسسة حكومية للصناعات الفضائية",
      "State / Defense Sector": "جهة حكومية / قطاع دفاعي",
      "Private Aerospace & Defense Conglomerate": "تكتل خاص للطيران والفضاء والدفاع",
      "Private / Industrial Group Subsidiary": "شركة تابعة لمجموعة صناعية",
      "Private / Industrial Corporation": "شركة صناعية خاصة",
      "State-backed / Propulsion Technology": "شركة تقنيات دفع مدعومة حكوميًا",
      "Early-stage Commercial Small-Satellite Launcher Developer": "مطوّر ناشئ لمركبات إطلاق تجارية للأقمار الصغيرة",
      "Commercial Launch Infrastructure & Investment Company": "شركة تجارية للاستثمار في بنية الإطلاق الفضائي"
    };
    var STATUS_AR = {
      "Active & Operational": "نشط وقيد التشغيل",
      "Active & Operational (750km Altitude Record Holder)": "نشط وقيد التشغيل وصاحب رقم قياسي بارتفاع 750 km",
      "Operational (100% Success Rate)": "قيد التشغيل (معدل نجاح 100%)",
      "In Development": "قيد التطوير",
      "R&D": "البحث والتطوير",
      "Active (suborbital) / Orbital in development": "نشط في الرحلات شبه المدارية؛ والإطلاق المداري قيد التطوير",
      "Operational": "قيد التشغيل",
      "Test-operational": "قيد الاختبار والتشغيل",
      "Ready for flight test": "جاهز لاختبار الطيران",
      "In Design": "في مرحلة التصميم",
      "Prototype": "نموذج أولي",
      "Transitioning to next generation": "الانتقال إلى الجيل التالي"
    };
    var MISSION_AR = {
      "Commercial Orbital Rideshare": "إطلاق تجاري مشترك إلى المدار",
      "National Security Space Launch": "إطلاق فضائي للأمن القومي",
      "Scientific Orbital Missions": "مهام علمية مدارية",
      "Orbital Space Missions": "مهام فضائية مدارية",
      "Remote Sensing & Observation": "الاستشعار عن بُعد ورصد الأرض",
      "Satellite Communications": "اتصالات الأقمار الصناعية",
      "Rocket Engine R&D Flight Testing": "البحث والتطوير واختبار محركات الصواريخ",
      "Government & Commercial Satellite Launch": "إطلاق أقمار حكومية وتجارية",
      "Earth Observation": "رصد الأرض",
      "Technology Demonstration": "إظهار التقنيات",
      "Smallsat Dedicated Launch": "إطلاق مخصص للأقمار الصغيرة",
      "Microsatellite Delivery": "إيصال الأقمار المصغّرة",
      "Heavy LEO Cargo": "شحنات ثقيلة إلى المدار الأرضي المنخفض",
      "Chinese Constellation Deployment": "نشر الكوكبات الصينية",
      "Scientific & Government Satellite Launch": "إطلاق أقمار علمية وحكومية",
      "Booster Supply": "توريد المعزّزات",
      "Suborbital Flight": "رحلة شبه مدارية",
      "Smallsat Launch (future)": "إطلاق أقمار صغيرة (مستقبلاً)",
      "Reusable Medium-lift Launch": "إطلاق متوسط الحمولة قابل لإعادة الاستخدام",
      "Constellation Deployment": "نشر كوكبة أقمار صناعية",
      "Smallsat Launch": "إطلاق أقمار صغيرة",
      "Satellite Manufacturing": "تصنيع الأقمار الصناعية",
      "Reusable Flight Research": "أبحاث الرحلات القابلة لإعادة الاستخدام",
      "Suborbital Flight (future goal)": "رحلة شبه مدارية (هدف مستقبلي)",
      "Hybrid Engine Development": "تطوير محركات هجينة",
      "Orbital Launch (future)": "إطلاق مداري (مستقبلاً)",
      "Sounding Rockets": "صواريخ سبرية"
    };
    var ORBIT_AR = {
      "LEO (500-750 km)": "LEO (مدار أرضي منخفض، 500–750 km)",
      "Sun-Synchronous Orbit (SSO)": "المدار المتزامن مع الشمس (SSO)",
      "Geostationary Transfer Orbit (GTO)": "مدار النقل إلى المدار الثابت بالنسبة إلى الأرض (GTO)",
      "GEO": "GEO",
      "LEO": "LEO",
      "SSO": "SSO",
      "Suborbital": "شبه مداري",
      "LEO (in development)": "LEO (قيد التطوير)",
      "Suborbital (2029 goal)": "شبه مداري (هدف 2029)",
      "اعماق فضا": "الفضاء السحيق",
      "زیرمداری زیستی": "رحلات شبه مدارية لأغراض بيولوجية"
    };
    var COUNTRY_AR = {
      "Australia": "أستراليا", "Canada": "كندا", "China": "الصين", "France": "فرنسا",
      "Europe": "أوروبا", "Germany": "ألمانيا", "India": "الهند", "Iran": "إيران",
      "Israel": "إسرائيل", "Italy": "إيطاليا", "Japan": "اليابان", "Russia": "روسيا",
      "South Africa": "جنوب أفريقيا", "South Korea": "كوريا الجنوبية", "Spain": "إسبانيا",
      "Türkiye": "تركيا", "Turkey": "تركيا", "Ukraine": "أوكرانيا", "United Kingdom": "المملكة المتحدة",
      "United States": "الولايات المتحدة", "New Zealand": "نيوزيلندا", "Kenya": "كينيا"
    };
    var CITY_AR = {
      "Alameda, California": "ألاميدا، كاليفورنيا",
      "Ankara": "أنقرة",
      "Arlington, Virginia": "أرلينغتون، فرجينيا",
      "Augsburg": "أوغسبورغ",
      "Beijing": "بكين",
      "Beijing / Huzhou": "بكين / هوتشو",
      "Bengaluru": "بنغالورو",
      "Cedar Park, Texas": "سيدار بارك، تكساس",
      "Centennial, Colorado": "سنتينيال، كولورادو",
      "Changwon": "تشانغوون",
      "Chennai": "تشيناي",
      "Colleferro": "كوليفيرو",
      "Daejeon": "دايجون",
      "Dnipro": "دنيبرو",
      "Dulles, Virginia": "داليس، فرجينيا",
      "Edinburgh": "إدنبرة",
      "El Segundo, California": "إل سيغوندو، كاليفورنيا",
      "Elche": "إلتشي",
      "Forres, Scotland": "فوريس، اسكتلندا",
      "Gold Coast, Queensland": "غولد كوست، كوينزلاند",
      "Guangzhou": "غوانغتشو",
      "Hawthorne, California": "هوثورن، كاليفورنيا",
      "Hyderabad": "حيدر آباد",
      "Istanbul": "إسطنبول",
      "Kent, Washington": "كِنت، واشنطن",
      "Korolyov": "كوروليوف",
      "Littleton, Colorado": "ليتلتون، كولورادو",
      "Lod": "اللد",
      "Long Beach, California": "لونغ بيتش، كاليفورنيا",
      "Louisville, Colorado": "لويزفيل، كولورادو",
      "Markham": "ماركهام",
      "Moscow": "موسكو",
      "Nantong": "نانتونغ",
      "Neuenstadt am Kocher": "نوينشتات آم كوخر",
      "Ottobrunn": "أوتوبرون",
      "Paris": "باريس",
      "Reims": "ريمس",
      "Samara": "سامارا",
      "Sejong": "سيجونغ",
      "Shanghai": "شنغهاي",
      "Somerset West": "سومرست ويست",
      "Stellenbosch": "ستيلينبوش",
      "Taiki, Hokkaido": "تايكي، هوكايدو",
      "Tehran": "طهران",
      "Tokyo": "طوكيو",
      "Tomioka": "توميوكا",
      "Tucson": "توسان",
      "Tustin, California": "توستن، كاليفورنيا",
      "Vernon": "فيرنون",
      "Wuhan": "ووهان",
      "Yantai": "يانتاي",
      "Évry-Courcouronnes": "إيفري كوركورون"
    };
    var CUSTOMER_AR = {
      "Armed Forces & Defense Agencies": "القوات المسلحة ووكالات الدفاع",
      "Canadian Government": "الحكومة الكندية",
      "Canadian Research Institutions": "مؤسسات بحثية كندية",
      "Chinese constellation market": "سوق الكوكبات الصينية",
      "Commercial & Government Entities": "جهات تجارية وحكومية",
      "Commercial Constellation Operators": "مشغّلو كوكبات الأقمار التجارية",
      "Commercial Operators": "مشغّلون تجاريون",
      "Constellation Operators": "مشغّلو الكوكبات",
      "Indian launch market": "سوق الإطلاق الهندي",
      "Internal program": "برنامج داخلي",
      "Iranian Space Agency (ISA)": "وكالة الفضاء الإيرانية (ISA)",
      "JAXA": "JAXA",
      "Japanese Government": "الحكومة اليابانية",
      "KARI": "KARI",
      "Korean Government": "الحكومة الكورية",
      "NASA & Civil Space Agencies": "NASA ووكالات الفضاء المدنية",
      "Research Centers & Universities": "مراكز الأبحاث والجامعات",
      "Research Institutes": "معاهد بحثية",
      "Smallsat Operators": "مشغّلو الأقمار الصغيرة",
      "Turkish Lunar Program": "البرنامج القمري التركي",
      "Turkish Space Agency": "وكالة الفضاء التركية",
      "US Government customers": "عملاء الحكومة الأمريكية"
    };
    var PARTNER_AR = {
      "Aerospace Industrial Partners": "شركاء صناعيون في قطاع الطيران والفضاء",
      "Aerospace Self-Sufficiency Industries": "صناعات الاكتفاء الذاتي في مجال الطيران والفضاء",
      "Canadian space & defense agencies": "وكالات الفضاء والدفاع الكندية",
      "Domestic Component Suppliers": "مورّدو مكوّنات محليون",
      "Indian & global technology investors": "مستثمرون تقنيون هنود وعالميون",
      "JAXA": "JAXA",
      "Korea Aerospace Research Institute (KARI)": "المعهد الكوري لأبحاث الفضاء (KARI)",
      "Mitsubishi Heavy Industries": "صناعات ميتسوبيشي الثقيلة",
      "National Aerospace Universities": "جامعات وطنية متخصصة في الطيران والفضاء",
      "Oriental Spaceport (Haiyang)": "ميناء هايانغ الفضائي",
      "Roketsan": "روكتسان",
      "Sea-launch and coastal pad partners": "شركاء الإطلاق البحري ومنصات الإطلاق الساحلية",
      "Taiki Town / Hokkaido Spaceport": "بلدة تايكي / ميناء هوكايدو الفضائي",
      "Turkish Space Agency": "وكالة الفضاء التركية",
      "US commercial engine suppliers": "مورّدو محركات تجاريون أمريكيون"
    };
    var TIMELINE_TITLE_AR = {
      "Atlantic Spaceport": "ميناء فضائي أطلسي",
      "Commercial Launch Entity": "جهة إطلاق تجاري",
      "Daytona Development": "تطوير صاروخ دايتونا",
      "Demo Flight": "رحلة تجريبية",
      "Early Tests": "الاختبارات الأولية",
      "First Experimental": "أول تجربة إطلاق",
      "First Orbit": "أول وصول إلى المدار",
      "First Rocket": "أول صاروخ",
      "First": "أول إطلاق",
      "First Epsilon": "أول إطلاق لصاروخ إبسيلون",
      "First Industry-led Launch": "أول إطلاق بقيادة القطاع الصناعي",
      "First Insertion Successful": "أول إدخال مداري ناجح",
      "First Landing Jan Rocket": "أول هبوط لصاروخ جان",
      "First Launch Goal": "هدف أول إطلاق",
      "Flight Plans": "خطط الطيران",
      "Founded": "تأسيس الشركة",
      "Founded Company": "تأسيس الشركة",
      "Funding": "التمويل",
      "Hanwha Aerospace": "هانوا إيروسبيس",
      "Honda Founded": "تأسيس هوندا",
      "Launch of First Military Satellite": "إطلاق أول قمر صناعي عسكري",
      "Lunar Program": "البرنامج القمري",
      "Nuri Commercialization": "تسويق صاروخ نوري",
      "Operations Rehearsal": "بروفة العمليات",
      "Orbital Goal": "هدف الوصول إلى المدار",
      "Orbital Spaceflight Launch": "إطلاق إلى المدار",
      "Origins": "الانطلاقة",
      "Record High Altitude Orbital Insertion (750 km)": "رقم قياسي للإدخال المداري على ارتفاع 750 km",
      "Satellite": "إطلاق قمر صناعي",
      "Sea Soft Landing": "هبوط بحري سلس",
      "Sixth Flight Failure": "فشل الرحلة السادسة",
      "Sounding Launches": "إطلاقات صواريخ السبر",
      "Space Program Revealed": "الكشف عن برنامج فضائي",
      "Steel Tanks": "خزانات فولاذية",
      "Suborbital Goal": "هدف رحلة شبه مدارية",
      "Successful Hop": "قفزة اختبارية ناجحة",
      "Successful Test of Rafe Solid Motor": "اختبار ناجح لمحرك رافع الصلب",
      "Test Campus": "مجمّع الاختبارات",
      "Toward Orbit": "التقدم نحو المدار",
      "World Record": "رقم قياسي عالمي"
    };
    var TIMELINE_DESC_AR = {
      "125-second hop ended with China's first soft sea landing.": "انتهت قفزة اختبارية استمرت 125 ثانية بأول هبوط بحري سلس في الصين.",
      "A suborbital flight is the program's next milestone.": "الرحلة شبه المدارية هي المرحلة التالية في البرنامج.",
      "Daytona launcher advanced using commercial off-the-shelf parts.": "تقدّم تطوير صاروخ دايتونا باستخدام مكوّنات تجارية جاهزة.",
      "Daytona's maiden flight is planned.": "خُطّط لتنفيذ الرحلة الأولى لصاروخ دايتونا.",
      "Demonstrator reached 271 m at Taiki and landed within 37 cm.": "بلغ النموذج التجريبي ارتفاع 271 m في تايكي وهبط ضمن مسافة 37 cm من الهدف.",
      "Elon Musk": "إيلون ماسك",
      "Epsilon's sixth flight failed; next-generation work accelerated.": "فشلت الرحلة السادسة لصاروخ إبسيلون، فتسارع العمل على الجيل التالي.",
      "Established at Teknopark Istanbul.": "تأسست الشركة في تكنوبارك إسطنبول.",
      "Established in Beijing.": "تأسست الشركة في بكين.",
      "Established in Bengaluru.": "تأسست الشركة في بنغالورو.",
      "Experimental Satellite.": "إطلاق تجريبي لقمر صناعي.",
      "First orbital attempt planned from a sea platform near Jeju.": "خُطّط لأول محاولة إطلاق مداري من منصة بحرية قرب جيجو.",
      "First stainless-steel propellant tanks manufactured.": "صُنعت أول خزانات وقود من الفولاذ المقاوم للصدأ.",
      "First technology demonstration flight planned.": "التخطيط لأول رحلة لإثبات التقنية.",
      "Fourth Nuri flight successfully conducted under Hanwha leadership.": "نجاح الرحلة الرابعة لصاروخ نوري بقيادة هانوا.",
      "Full wet dress rehearsal of the Blue Whale 0.4 vehicle.": "إجراء بروفة تشغيل كاملة مع التزويد بالوقود لمركبة Blue Whale 0.4.",
      "Honda announced reusable-rocket research.": "أعلنت هوندا أبحاثًا لتطوير صواريخ قابلة لإعادة الاستخدام.",
      "Hybrid engine development for Türkiye's Moon mission continued.": "استمر تطوير المحرك الهجين لمهمة تركيا إلى القمر.",
      "Hybrid sounding-rocket tests began from the Black Sea coast.": "بدأت اختبارات صاروخ السبر الهجين من ساحل البحر الأسود.",
      "Insertion 3 Satellite (2 1) Orbit 450 m.": "اختبار إدخال حمولة إلى المدار.",
      "Investment round closed to build engines.": "أُغلقت جولة تمويل لبناء المحركات.",
      "Jim Cantrell, an early SpaceX co-founder, founded the company in Tucson.": "أسّس جيم كانتريل الشركة في توسان؛ وكان من أوائل المشاركين في تأسيس SpaceX.",
      "Landing Stage Rocket 9.": "اختبار هبوط مرحلة صاروخية.",
      "Large manufacturing & test campus opening in Andhra Pradesh.": "افتتاح مجمّع كبير للتصنيع والاختبار في أندرا براديش.",
      "Maiden flight of the Epsilon launcher succeeded.": "نجاح الرحلة الأولى لصاروخ إبسيلون.",
      "Maiden orbital launch and recovery targeted by year-end.": "استهداف تنفيذ أول إطلاق مداري واستعادة الصاروخ قبل نهاية العام.",
      "Newfoundland launch complex advanced; first Taiga attempt scrubbed during countdown.": "تقدّم العمل في مجمّع الإطلاق بنيوفاوندلاند؛ وأُلغيت محاولة تايغا الأولى أثناء العدّ التنازلي.",
      "Nissan's aerospace division joined IHI Group, forming the company.": "انضم قسم الطيران والفضاء في نيسان إلى مجموعة IHI لتأسيس الشركة.",
      "Orbital Spaceflight Launch": "إطلاق إلى المدار.",
      "Rahul Goel founded the company in Ontario.": "أسّس راهول غويل الشركة في أونتاريو.",
      "Reorganized under the current name within Hanwha Group.": "أعيد تنظيم الشركة باسمها الحالي ضمن مجموعة هانوا.",
      "SS-520 became the smallest orbital launcher in history.": "أصبح SS-520 أصغر صاروخ مداري في التاريخ.",
      "Satellite Satellite 1B.": "إطلاق القمر الصناعي 1B.",
      "Selected to take over Korea's national Nuri launch vehicle.": "اختيرت الشركة لتولّي تطوير صاروخ نوري الوطني الكوري.",
      "Small demonstrator flown to prove key technologies.": "أُطلق نموذج تجريبي صغير لإثبات التقنيات الأساسية.",
      "Soichiro Honda established the parent company.": "أسّس سويتشيرو هوندا الشركة الأم.",
      "Spun out of KAIST in Daejeon.": "انبثقت الشركة عن معهد KAIST في دايجون.",
      "Started as an aircraft-engine maker in Korea.": "بدأت الشركة بصناعة محركات الطائرات في كوريا.",
      "Successful Rocket 5.": "نجاح اختبار الصاروخ.",
      "Successful insertion of Noor-1 satellite into 425 km orbit using Qased SLV.": "نجاح وضع القمر الصناعي نور-1 في مدار على ارتفاع 425 km باستخدام صاروخ قاصد.",
      "Successful insertion of Soraya satellite into 750 km LEO orbit.": "نجاح وضع القمر الصناعي ثريا في مدار أرضي منخفض على ارتفاع 750 km.",
      "Successful suborbital flight test of Qaem-100 rocket with composite Rafe motor.": "نجاح اختبار رحلة شبه مدارية لصاروخ قائم-100 بمحرك رافع المركّب.",
      "Taiga test flight and Terra Nova satellite on the schedule.": "جدولة الرحلة الاختبارية لصاروخ تايغا والقمر الصناعي تيرا نوفا.",
      "Work on an orbital micro launcher is underway.": "يجري العمل على تطوير صاروخ مداري صغير.",
      "Rocket 5.": "نجاح اختبار الصاروخ.",
      ".": "تفاصيل الحدث غير متاحة بالعربية حاليًا."
    };
    var REUSABILITY_AR = {
      "Expendable": "غير قابل لإعادة الاستخدام",
      "Reusable (vertical landing)": "قابل لإعادة الاستخدام (هبوط عمودي)",
      "Reusable (sea recovery)": "قابل لإعادة الاستخدام (استعادة بحرية)",
      "Partial reusability planned": "إعادة استخدام جزئية مخططة",
      "Full reusability (design goal)": "قابل لإعادة الاستخدام بالكامل (هدف تصميمي)"
    };
    var PROPELLANT_AR = {
      "LOX / Kerosene": "أكسجين سائل / كيروسين",
      "LOX / RP-1": "أكسجين سائل / RP-1",
      "LOX / Methane": "أكسجين سائل / ميثان",
      "LOX / Methane (stainless-steel body)": "أكسجين سائل / ميثان (هيكل من الفولاذ المقاوم للصدأ)",
      "Solid": "وقود صلب",
      "Liquid propellant": "وقود سائل",
      "Hybrid": "وقود هجين",
      "Hybrid (solid fuel + liquid oxidizer)": "وقود هجين (وقود صلب ومؤكسد سائل)",
      "Hybrid / Liquid Propellant (Liquid Stage 1 + Solid Salman Stage 2)": "وقود سائل في المرحلة 1 ووقود صلب في المرحلة 2",
      "Composite Solid Propellant (Rafe Stage 1)": "وقود صلب مركّب (المرحلة الأولى Rafe)"
    };
    var ENGINE_AR = {
      "2 Engine BE-4 + 2 Engine RL10C": "2 محرك BE-4 + 2 محرك RL10C",
      "27 Merlin 1D Engines": "27 محركًا Merlin 1D",
      "3 solid stages + optional PBS": "3 مراحل صلبة + وحدة PBS اختيارية",
      "33 Raptor 2 Engines (Booster) + 6 Raptor (Starship)": "33 محركًا Raptor 2 (المعزّز) + 6 محركات Raptor (Starship)",
      "4 Engine Stage + Engine": "4 محركات للمرحلة + محرك",
      "4x KRE-075 (first stage)": "4 × KRE-075 (المرحلة الأولى)",
      "9 Merlin 1D Engines (Stage 1) + 1 Merlin Vacuum (Stage 2)": "9 محركات Merlin 1D (المرحلة 1) + محرك Merlin Vacuum واحد (المرحلة 2)",
      "Chinese commercial methalox engines": "محركات ميثالوكس تجارية صينية",
      "Engine RD-180 + RL10": "محرك RD-180 + RL10",
      "First stage derived from H3 SRB-3": "المرحلة الأولى مشتقة من المعزّز H3 SRB-3",
      "In-house Honda engine": "محرك هوندا مطوّر داخليًا",
      "In-house engine": "محرك مطوّر داخليًا",
      "In-house engine in development": "محرك مطوّر داخليًا قيد التطوير",
      "In-house hybrid engines": "محركات هجينة مطوّرة داخليًا",
      "Liquid Rocket Motor with Steering Chambers": "محرك صاروخي سائل بغرف توجيه",
      "Rafe Solid Motor with Movable Carbon Composite Nozzle": "محرك رافع الصلب بفوهة متحركة من مركّبات الكربون",
      "Salman Solid Motor with Thrust Vector Control (TVC)": "محرك سلمان الصلب مع التحكم في اتجاه الدفع (TVC)",
      "Scaled hybrid engine": "محرك هجين مُصغّر",
      "Stallion 1.2 MN booster + Pegasus 80 kN upper": "معزّز Stallion بقوة 1.2 MN + المرحلة العليا Pegasus بقوة 80 kN",
      "Ursa Major Hadley engines": "محركات Hadley من Ursa Major"
    };
    var PAYLOAD_AR = {
      "24,800 kg expendable / 8,000 kg fully reusable": "24,800 kg (غير قابل لإعادة الاستخدام) / 8,000 kg (قابل لإعادة الاستخدام بالكامل)",
      "Suborbital: 50 kg above Karman line": "شبه مداري: 50 kg فوق خط كارمان",
      "Not applicable": "غير قابل للتطبيق"
    };
    var LAST_FLIGHT_AR = {
      "2020s (multiple test flights)": "عشرينيات القرن 21 (رحلات اختبارية متعددة)",
      "2025 (hop test)": "2025 (اختبار قفزة)",
      "Oct 2023 (Noor-3 Launch)": "أكتوبر 2023 (إطلاق Noor-3)",
      "Sept 2024 (Chamran-1 Launch)": "سبتمبر 2024 (إطلاق Chamran-1)"
    };

    function safeEnglish(value, fallback) {
      var v = String(value == null ? "" : value).trim();
      if (!v) return fallback === undefined ? "غير متاح" : fallback;
      var clean = v.replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g, " ")
        .replace(/[\u200C\u200D\uFEFF]/g, "").replace(/[،؛؟]/g, " ")
        .replace(/\(\s*\)/g, " ").replace(/\s*([/|·–—-])\s*$/g, "").replace(/\s+/g, " ").trim();
      return /[A-Za-z0-9]/.test(clean) ? clean : (fallback === undefined ? "غير متاح" : fallback);
    }
    function latinDigits(value) {
      return String(value == null ? "" : value)
        .replace(/[۰-۹]/g, function (c) { return "0123456789"["۰۱۲۳۴۵۶۷۸۹".indexOf(c)]; })
        .replace(/[٠-٩]/g, function (c) { return "0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(c)]; })
        .replace(/٪/g, "%");
    }
    function statDisplay(value) { return value == null || value === "" ? "—" : latinDigits(value); }
    function arabicText(value) {
      var text = String(value == null ? "" : value).trim();
      if (!text || !/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text) || /[پچژگکی]/.test(text)) return "";
      return text;
    }
    function normalizeSource(value) {
      return String(value == null ? "" : value).replace(/[\u200C\u200D\uFEFF]/g, " ").replace(/\s+/g, " ")
        .replace(/\s+([.,;:!?])/g, "$1").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")").trim();
    }
    function arabicCountry(value) {
      return String(value || "").split(/\s*\/\s*/).map(function (part) {
        var raw = part.trim(), mapped = arabicText(raw) || COUNTRY_AR[raw];
        if (!mapped && typeof countryNameAr === "function") mapped = arabicText(countryNameAr(raw, null));
        return mapped || "غير محددة";
      }).join(" / ");
    }
    function arabicCity(value) {
      return arabicText(value) || CITY_AR[safeEnglish(value, "")] || "غير محدد";
    }
    function arabicStatus(value) {
      var text = arabicText(value);
      if (text) return text;
      var raw = normalizeSource(value);
      return STATUS_AR[raw] || "غير محدد";
    }
    function missionLabel(value) {
      return arabicText(value) || MISSION_AR[normalizeSource(value)] || "غير محدد";
    }
    function orbitLabel(value) {
      return arabicText(value) || ORBIT_AR[normalizeSource(value)] || "غير محدد";
    }
    function namedTag(value, dictionary) {
      return arabicText(value) || dictionary[normalizeSource(value)] || "غير محدد";
    }
    function uniqueValues(values) {
      var seen = Object.create(null);
      return (Array.isArray(values) ? values : []).filter(function (value) {
        var text = String(value == null ? "" : value).trim(), key = text.toLowerCase();
        if (!text || seen[key]) return false;
        seen[key] = true;
        return true;
      });
    }
    function personValue(value) {
      var text = arabicText(value);
      if (text) return text;
      var v = safeEnglish(value, "");
      if (!v || /^(commercial launch entity|unknown|n\/?a|jan|—)$/i.test(v)) return "غير متاح";
      return latinDigits(v);
    }
    function techValue(value, kind) {
      var text = arabicText(value);
      if (text) return text;
      var v = normalizeSource(value);
      if (!v || /^(—|n\/?a|commercial launch entity)$/i.test(v)) return "";
      if (kind === "propellant") return PROPELLANT_AR[v] || "غير محدد";
      if (kind === "reusability") return REUSABILITY_AR[v] || "غير محدد";
      if (kind === "engine") {
        if (ENGINE_AR[v]) return ENGINE_AR[v];
        if (/^engine\b/i.test(v)) return "محرك غير محدد";
        return "غير محدد";
      }
      if (kind === "payload") return PAYLOAD_AR[v] || latinDigits(v);
      if (kind === "applicability" && /^not applicable$/i.test(v)) return "غير قابل للتطبيق";
      return latinDigits(v);
    }
    function timelineTitle(value) {
      var text = arabicText(value);
      if (text) return text;
      return TIMELINE_TITLE_AR[normalizeSource(value)] || "محطة تاريخية";
    }
    function timelineDescription(value) {
      var text = arabicText(value);
      if (text) return text;
      return TIMELINE_DESC_AR[normalizeSource(value)] || "تفاصيل الحدث غير متاحة بالعربية حاليًا.";
    }
    function lastFlight(value) {
      var text = arabicText(value);
      if (text) return latinDigits(text);
      var raw = normalizeSource(value);
      if (!raw || raw === "—") return "—";
      return LAST_FLIGHT_AR[raw] || latinDigits(raw);
    }
    function siteByAlias(siteId) {
      var aliases = {
        "ksc39a": "ksc39a", "ksc39b": "ksc39b", "ccafsslc40": "ccsfs", "ccafsslc41": "ccsfs",
        "vandenbergslc4e": "vandenberg", "vandenbergslc3w": "vandenberg", "starbase": "starbase",
        "mahia": "mahia", "ma hia lc1": "mahia", "wallopsmars": "wallops", "marswallops": "wallops"
      };
      var raw = String(siteId || ""), key = raw.toLowerCase().replace(/[^a-z0-9]/g, "");
      var target = aliases[key] || key;
      var all = (typeof DATA !== "undefined" && DATA.sites) ? DATA.sites : [];
      return all.find(function (site) {
        var id = String(site.id || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        return id === target || id === key || (site.en && site.en.toLowerCase().replace(/[^a-z0-9]/g, "").indexOf(key) > -1);
      }) || null;
    }

    var defaultLogoSvg = fallbackLogoDataUri("🚀", "#38bdf8");
    var logoSrc = o.logo_data || o.logo || defaultLogoSvg;
    var hasRealLogo = !!(o.logo_data || o.logo);
    var orgTypeStr = ORG_AR[o.org_type_en] || arabicText(o.org_type_ar) || "شركة إطلاق فضائي";
    var stClass = "badge-private";
    if ((o.org_type_fa || "").indexOf("دولتی") > -1 || (o.org_type_fa || "").indexOf("حاکمیتی") > -1 || (o.org_type_en || "").indexOf("State") > -1 || (o.org_type_en || "").indexOf("Government") > -1) stClass = "badge-gov";
    var officialName = safeEnglish(o.en || o.fa, "");
    var profileDesc = arabicText(o.ar_d) || arabicText(desc(o)) || "لا يتوفر وصف عربي موثّق لهذه الجهة حاليًا.";

    // Header: same element order and layout as the Persian launch-company template.
    h += '<div class="d-head" style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-inline-end: 35px;">';
    h += '<div style="display:flex; gap:10px; align-items:center; flex:1;">';
    h += '<div style="width:48px; height:48px; border-radius:8px; background:#000; border:1px solid var(--line); display:flex; align-items:center; justify-content:center; flex:0 0 auto; overflow:hidden; padding:2px;">';
    h += '<img src="' + esc(logoSrc) + '" alt="' + esc(name(o)) + '"' + (hasRealLogo ? logoZoomAttrs(name(o)) : '') + fallbackImageErrorAttribute(defaultLogoSvg) + ' style="max-width:100%; max-height:100%; object-fit:contain;" />';
    h += '</div>';
    h += '<div><div class="d-kicker">' + esc(o.en || o.fa || "") + '</div>';
    h += '<h2 class="d-title d-title-company" style="margin:0;" title="' + esc(name(o)) + '">' + esc(name(o)) + '</h2></div></div>';
    h += '<span class="' + stClass + '" style="padding:3px 10px; border-radius:12px; font-size:10.5px; font-weight:bold; white-space:nowrap;">' + esc(orgTypeStr) + '</span>';
    h += '</div>';
    h += '<div class="d-sub" style="margin-top:4px;">' + esc(officialName) + '</div>';
    h += '<div class="d-desc" style="margin-top:6px; line-height:1.6;">' + esc(profileDesc) + '</div>';

    // The Arabic labels differ, while tabs and their order match the Persian template.
    h += '<div class="site-tabs" style="margin-top:10px;">';
    h += '<button class="site-tab-btn active" onclick="switchCompTab(\'overview\', this)">نظرة عامة وإحصاءات</button>';
    h += '<button class="site-tab-btn" onclick="switchCompTab(\'vehicles\', this)">أسطول مركبات الإطلاق</button>';
    h += '<button class="site-tab-btn" onclick="switchCompTab(\'timeline\', this)">التاريخ والشبكة</button>';
    h += '</div>';

    // TAB 1: OVERVIEW & STATS
    h += '<div id="compTabOverview" class="site-tab-content active" style="display:block;">';
    h += '<div class="grid2">';
    h += cell("سنة التأسيس", o.founded == null ? "—" : latinDigits(o.founded));
    h += cell("سنة أول إطلاق", o.first_launch_year == null ? "—" : latinDigits(o.first_launch_year));
    h += cell("المؤسس", personValue(o.founder_ar || o.founder_en || o.founder_fa));
    h += cell("الرئيس التنفيذي", personValue(o.ceo_ar || o.ceo_en || o.ceo_fa));
    var companyCity = o.city_ar || o.city;
    if (companyCity) h += cell("المقر الرئيسي", arabicCity(companyCity));
    h += cell(t("country"), arabicCountry(o.country_ar || o.country));
    h += '</div>';

    var stats = o.stats || {};
    var fleet = Array.isArray(o.rockets_fleet) ? o.rockets_fleet : [];
    var activeVehicles = stats.active_vehicles_count;
    h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px;">';
    h += '<div style="font-size:11.5px; font-weight:bold; color:var(--accent); margin-bottom:8px;">📊 إحصاءات الأداء الرئيسية</div>';
    h += '<div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:6px; text-align:center;">';
    h += '<div style="background:rgba(0,0,0,0.3); padding:6px; border-radius:6px; border:1px solid var(--line);">';
    h += '<div style="font-size:15px; font-weight:bold; color:var(--text);">' + esc(statDisplay(stats.total_launches)) + '</div>';
    h += '<div style="font-size:9.5px; color:var(--muted);">' + esc(arabicText(stats.total_label_ar) || safeEnglish(stats.total_label_en, '') || 'الإجمالي') + '</div>';
    h += '</div>';
    h += '<div style="background:rgba(16, 185, 129, 0.1); padding:6px; border-radius:6px; border:1px solid rgba(16, 185, 129, 0.3);">';
    h += '<div style="font-size:15px; font-weight:bold; color:var(--green);">' + esc(statDisplay(stats.success_launches)) + '</div>';
    h += '<div style="font-size:9.5px; color:var(--green);">ناجحة</div>';
    h += '</div>';
    h += '<div style="background:rgba(239, 68, 68, 0.1); padding:6px; border-radius:6px; border:1px solid rgba(239, 68, 68, 0.3);">';
    h += '<div style="font-size:15px; font-weight:bold; color:#ef4444;">' + esc(statDisplay(stats.failed_launches)) + '</div>';
    h += '<div style="font-size:9.5px; color:#ef4444;">غير ناجحة</div>';
    h += '</div>';
    var srText = statDisplay(stats.success_rate);
    h += '<div style="background:rgba(245, 158, 11, 0.1); padding:6px; border-radius:6px; border:1px solid rgba(245, 158, 11, 0.3);">';
    h += '<div style="font-size:15px; font-weight:bold; color:var(--amber);">' + esc(srText) + '</div>';
    h += '<div style="font-size:9.5px; color:var(--amber);">معدل النجاح</div>';
    h += '</div>';
    h += '</div></div>';
    var statsScopeArabic = arabicText(stats.scope_ar) || safeEnglish(stats.scope_en, "");
    if (statsScopeArabic) h += '<div style="margin-top:6px; padding:7px 9px; border-inline-start:3px solid var(--accent); color:var(--muted); font-size:10px; line-height:1.5;">' + esc(statsScopeArabic) + '</div>';
    h += '<div class="raspehr-stats-provenance"><b>مصدر الإحصاءات:</b> ' + (stats.source_url && /^https:\/\//.test(stats.source_url) ? '<a href="'+esc(stats.source_url)+'" target="_blank" rel="noopener noreferrer">المصدر الأصلي ↗</a>' : 'غير مسجل') +
      ' · <b>تاريخ البيانات:</b> ' + esc(stats.as_of || 'غير مسجل') + '</div>';

    if (Array.isArray(o.launch_sources) && o.launch_sources.length) {
      h += '<div style="background:var(--bg2);border:1px solid var(--line);border-radius:8px;padding:8px 10px;margin-top:8px;font-size:10px;">';
      h += '<div style="font-weight:bold;color:var(--accent);margin-bottom:5px;">مصادر بيانات الإطلاق والأسطول</div>';
      o.launch_sources.slice(0, 5).forEach(function(url,ix){ if (/^https:\/\//.test(url)) h += '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" style="color:var(--text);text-decoration:underline;display:inline-block;margin:3px 9px;">مصدر ' + (ix+1) + ' ↗</a>'; });
      h += '</div>';
    }

    // Annual Launch Trend Chart (same chart structure as the Persian template).
    var trend = stats.annual_trend || [];
    if (trend.length) {
      var maxCount = 1;
      trend.forEach(function (item) { if (Number(item.count) > maxCount) maxCount = Number(item.count); });
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--amber); margin-bottom:8px;">📈 اتجاه الإطلاق السنوي</div>';
      h += '<div style="display:flex; align-items:flex-end; gap:8px; height:80px; padding-top:10px; border-bottom:1px solid var(--line); border-left:1px solid var(--line); padding-left:6px;">';
      trend.forEach(function (tItem) {
        var pct = Math.max(12, Math.round((Number(tItem.count) / maxCount) * 100));
        h += '<div style="flex:1; display:flex; flex-direction:column; align-items:center; gap:3px; height:100%; justify-content:flex-end;">';
        h += '<small style="font-size:9px; color:var(--accent-tx); font-weight:bold;">' + esc(latinDigits(tItem.count)) + '</small>';
        h += '<div style="width:100%; max-width:20px; height:' + pct + '%; background:linear-gradient(180deg, #38bdf8, #0284c7); border-radius:3px 3px 0 0;" title="' + esc(latinDigits(tItem.year) + ': ' + latinDigits(tItem.count) + ' إطلاقات') + '"></div>';
        h += '<span style="font-size:9px; color:var(--muted); font-family:monospace;">' + esc(latinDigits(tItem.year)) + '</span>';
        h += '</div>';
      });
      h += '</div></div>';
    }

    // Mission Types & Orbital Capabilities
    var mTypes = uniqueValues(o.mission_types_ar || o.mission_types_en || ["Commercial Launch", "Scientific Missions", "Defense Space"]);
    var oCaps = uniqueValues(o.orbital_capabilities_ar || o.orbital_capabilities_en || ["LEO", "SSO", "GTO"]);
    h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px; display:flex; flex-direction:column; gap:6px;">';
    h += '<div style="font-size:11px; font-weight:bold; color:var(--accent);">🎯 أنواع المهام والقدرات المدارية</div>';
    h += '<div style="display:flex; flex-wrap:wrap; gap:4px;">';
    mTypes.forEach(function (mission) {
      h += '<span style="background:rgba(56, 189, 248, 0.12); border:1px solid rgba(56, 189, 248, 0.3); color:var(--accent-tx); padding:2px 8px; border-radius:10px; font-size:10px; font-weight:bold;">' + esc(missionLabel(mission)) + '</span>';
    });
    oCaps.forEach(function (orbit) {
      h += '<span style="background:rgba(245, 158, 11, 0.12); border:1px solid rgba(245, 158, 11, 0.3); color:var(--amber); padding:2px 8px; border-radius:10px; font-size:10px; font-weight:bold;"><code>' + esc(orbitLabel(orbit)) + '</code></span>';
    });
    h += '</div></div>';

    // Associated Launch Sites
    var siteIds = o.site_ids || [];
    if (siteIds.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px;">';
      h += '<div style="font-size:11px; font-weight:bold; color:var(--green); margin-bottom:6px;">📍 مواقع الإطلاق المستخدمة (اضغط للانتقال على الخريطة)</div>';
      h += '<div style="display:flex; flex-direction:column; gap:4px;">';
      siteIds.forEach(function (sid) {
        var matchedSite = siteByAlias(sid);
        var siteName = matchedSite ? (name(matchedSite) || safeEnglish(matchedSite.en, "موقع إطلاق غير محدد")) : safeEnglish(sid, "موقع إطلاق غير محدد");
        var targetId = matchedSite ? matchedSite.id : sid;
        h += '<button type="button" onclick="flyToLaunchSite(\'' + esc(targetId) + '\')" class="btn btn-sm country-btn-site" style="display:flex; justify-content:space-between; align-items:center; width:100%; text-align:right; font-size:10.5px; padding:6px 10px; cursor:pointer;">';
        h += '<span>🚀 ' + esc(siteName) + '</span>';
        h += '<span style="color:var(--green); font-weight:bold;">عرض الموقع على الخريطة ↗</span>';
        h += '</button>';
      });
      h += '</div></div>';
    }

    // Official Links Box
    var compLinks = extractEntityLinks(o);
    var webUrl = compLinks.webUrl;
    var displayWeb = compLinks.displayWeb || "الموقع الرسمي";
    var linkedinUrl = compLinks.linkedinUrl;
    var displayLinkedin = compLinks.displayLinkedin || "لينكدإن";
    if (/^LinkedIn$/i.test(displayLinkedin)) displayLinkedin = "لينكدإن";
    if (webUrl || linkedinUrl) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px; display:flex; justify-content:space-between; align-items:center; font-size:10.5px; flex-wrap:wrap; gap:8px;">';
      if (webUrl) {
        h += '<a href="' + esc(webUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent); font-weight:bold; font-family:monospace; text-decoration:none; background:rgba(56, 189, 248, 0.12); padding:5px 12px; border-radius:6px; border:1px solid rgba(56, 189, 248, 0.3); word-break:break-all;" onclick="window.open(\'' + esc(webUrl) + '\', \'_blank\'); return false;">🌐 ' + esc(displayWeb) + ' ↗</a>';
      }
      if (linkedinUrl) {
        h += '<a href="' + esc(linkedinUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent-tx); font-weight:bold; font-family:monospace; text-decoration:none; background:rgba(14, 118, 168, 0.2); padding:5px 12px; border-radius:6px; border:1px solid rgba(14, 118, 168, 0.4); word-break:break-all;" onclick="window.open(\'' + esc(linkedinUrl) + '\', \'_blank\'); return false;">💼 ' + esc(displayLinkedin) + ' ↗</a>';
      }
      h += '</div>';
    }
    h += '</div>'; // end TAB 1

    // TAB 2: ROCKETS FLEET
    h += '<div id="compTabVehicles" class="site-tab-content" style="display:none;">';
    h += '<div style="font-size:10.5px; color:var(--muted); margin-bottom:6px;">🚀 المواصفات الفنية والتشغيلية لأسطول مركبات الإطلاق (المركبات النشطة: ' + esc(statDisplay(activeVehicles)) + '):</div>';
    if (o.fleet_scope_ar) h += '<div style="border-inline-start:3px solid var(--amber);background:var(--bg2);color:var(--text);padding:7px 9px;margin-bottom:8px;font-size:10px;line-height:1.7;">' + esc(o.fleet_scope_ar) + '</div>';
    if (!fleet.length) h += '<div style="padding:12px;color:var(--text);background:var(--bg2);border:1px solid var(--line);border-radius:8px;font-size:11px;">لم تُوثّق أسطول مستقل لمركبات الإطلاق، وهذا لا يعني عدم وجود نشاط فضائي.</div>';
    fleet.forEach(function (v) {
      var rName = safeEnglish(v.name, "مركبة إطلاق غير مسماة");
      var stText = arabicStatus(v.status_ar || v.status_en || v.status_fa);
      var stBadge = "badge-private";
      var statusSource = String(v.status_en || v.status_ar || v.status_fa || "");
      if (statusSource.indexOf("عملیاتی") > -1 || statusSource.indexOf("Operational") > -1) stBadge = "badge-gov";

      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-bottom:8px;">';
      h += '<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--line); padding-bottom:6px; margin-bottom:8px;">';
      h += '<div><span style="font-size:13px; font-weight:bold; color:var(--text);">🚀 <bdi>' + esc(rName) + '</bdi></span> <small style="color:var(--muted); font-size:10px;">(' + esc(latinDigits(v.maiden_flight || "—")) + ')</small></div>';
      h += '<span class="' + stBadge + '" style="padding:2px 8px; border-radius:10px; font-size:10px;"><bdi>' + esc(stText) + '</bdi></span>';
      h += '</div>';

      var rReu = techValue(v.reusability_ar || v.reusability_en || v.reusability_fa, "reusability") || "—";
      var rProp = techValue(v.propellant_ar || v.propellant_en || v.propellant_fa, "propellant") || "—";
      var rEng = techValue(v.engine_type_ar || v.engine_type_en || v.engine_type_fa, "engine") || "—";
      var rThr = techValue(v.thrust_ar || v.thrust_en || v.thrust_fa) || "—";
      var rLeo = techValue(v.payload_leo_ar || v.payload_leo_en || v.payload_leo_fa, "payload") || "—";
      var rSso = techValue(v.payload_sso_ar || v.payload_sso_en || v.payload_sso_fa, "payload") || "—";
      var rGto = techValue(v.payload_gto_ar || v.payload_gto_en || v.payload_gto_fa, "applicability") || "—";
      var dimText = "الارتفاع: " + esc(techValue(v.height_ar || v.height_en || v.height_fa) || "—") + " | القطر: " + esc(techValue(v.diameter_ar || v.diameter_en || v.diameter_fa) || "—") + " | الكتلة: " + esc(techValue(v.mass_ar || v.mass_en || v.mass_fa) || "—");

      // Source-backed vehicle explanation in Arabic; avoid an empty name-only card.
      var arOverview = v.vehicle_summary_ar || '';
      if (!arOverview && v.vehicle_summary_en) arOverview = 'وصف فني موثق (بالإنجليزية): ' + v.vehicle_summary_en;
      if (arOverview) h += '<div style="color:var(--text);font-size:10.5px;line-height:1.65;padding:8px 9px;margin:4px 0 8px;border-inline-start:2px solid var(--accent);background:rgba(56,189,248,.05);">' + esc(arOverview) + '</div>';
      if (v.technical_source_url && /^https:\/\//.test(v.technical_source_url)) h += '<a href="' + esc(v.technical_source_url) + '" target="_blank" rel="noopener noreferrer" style="display:inline-block;color:var(--accent);font-size:9.5px;margin:3px 0 7px;text-decoration:underline;">المصدر الفني ↗</a>';

      // Rocket Tech Specs Grid (same two-column card as the Persian template).
      h += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; font-size:10.5px;">';
      h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px;"><b>عدد المراحل:</b> ' + esc(v.stages == null ? "—" : latinDigits(v.stages)) + '</div>';
      h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px;"><b>قابلية إعادة الاستخدام:</b> <bdi>' + esc(rReu) + '</bdi></div>';
      h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px; grid-column:span 2;"><b>الدافع / الوقود:</b> <bdi>' + esc(rProp) + '</bdi></div>';
      var engSuppliers = (window.findEngineSuppliers) ? window.findEngineSuppliers(o.id, String(v.engine_type_fa || "") + " " + String(v.engine_type_en || "")) : [];
      h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px; grid-column:span 2;"><b>نوع المحرك:</b> <bdi>' + esc(rEng) + '</bdi>';
      if (engSuppliers.length) {
        h += '<span style="display:inline-flex; gap:4px; flex-wrap:wrap; margin-right:6px; vertical-align:middle;">';
        engSuppliers.forEach(function (sc) {
          var scName = arabicText(sc.ar) || safeEnglish(sc.en || sc.fa, "");
          h += '<a href="#" onclick="openDetailById(\'' + esc(sc.id) + '\', \'propulsion\'); return false;" title="فتح ملف الشركة المصنّعة للمحرك" style="color:var(--amber); font-size:9.5px; font-weight:bold; text-decoration:none; background:rgba(245,158,11,0.12); border:1px solid rgba(245,158,11,0.35); padding:1px 7px; border-radius:10px; cursor:pointer; white-space:nowrap;">⚙️ <bdi>' + esc(scName) + '</bdi> ↗</a>';
        });
        h += '</span>';
      }
      h += '</div>';
      h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px;"><b>قوة الدفع:</b> <bdi>' + esc(rThr) + '</bdi></div>';
      h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px;"><b>الحمولة إلى LEO:</b> <bdi>' + esc(rLeo) + '</bdi></div>';
      h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px;"><b>الحمولة إلى SSO:</b> <bdi>' + esc(rSso) + '</bdi></div>';
      h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px;"><b>الحمولة إلى GTO:</b> <bdi>' + esc(rGto) + '</bdi></div>';
      h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px; grid-column:span 2;"><b>الأبعاد والكتلة:</b> <bdi>' + dimText + '</bdi></div>';
      h += '</div>';

      // Rocket Flights Record
      var flightsLabel = 'الإطلاقات: <b>' + esc(statDisplay(v.total_launches)) + '</b> (ناجحة: <b style="color:var(--green);">' + esc(statDisplay(v.success_launches)) + '</b> | غير ناجحة: <b style="color:#ef4444;">' + esc(statDisplay(v.failed_launches)) + '</b>)';
      var lastFlightLabel = 'آخر إطلاق: <b>' + esc(lastFlight(v.last_launch_ar || v.last_launch_en || "—")) + '</b>';
      h += '<div style="margin-top:6px; background:rgba(56, 189, 248, 0.08); border:1px solid rgba(56, 189, 248, 0.2); padding:6px; border-radius:4px; font-size:10px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:4px;">';
      h += '<span>' + flightsLabel + '</span>';
      h += '<span>' + lastFlightLabel + '</span>';
      h += '</div>';
      if (v.source_url && /^https:\/\//.test(v.source_url)) h += '<a href="' + esc(v.source_url) + '" target="_blank" rel="noopener noreferrer" style="display:inline-block;color:var(--accent);font-size:10px;margin-top:6px;text-decoration:underline;">' + "مصدر معلومات مركبة الإطلاق ↗" + '</a>';
        h += '</div>'; // end rocket card
    });
    h += '</div>'; // end TAB 2

    // TAB 3: TIMELINE & NETWORK
    var timeline = o.timeline_ar || o.timeline_en || [];
    var customers = o.customers_ar || o.customers_en || [];
    var partners = o.partners_ar || o.partners_en || [];
    h += '<div id="compTabTimeline" class="site-tab-content" style="display:none;">';
    if (timeline.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-bottom:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--amber); margin-bottom:8px;">⏳ الخط الزمني للأحداث التاريخية الرئيسية</div>';
      h += '<div style="display:flex; flex-direction:column; gap:8px;">';
      timeline.forEach(function (item) {
        var title = timelineTitle(item.title_ar || item.title_en || item.title || item.title_fa);
        var detail = timelineDescription(item.desc_ar || item.desc_en || item.desc || item.desc_fa);
        h += '<div style="background:rgba(0,0,0,0.25); border-right:3px solid #f59e0b; padding:6px 10px; border-radius:4px; font-size:10.5px;">';
        h += '<div style="font-weight:bold; color:var(--text);"><span style="color:var(--amber); font-family:monospace;">' + esc(latinDigits(item.year)) + ':</span> ' + esc(title) + '</div>';
        h += '<div style="color:var(--text); opacity:0.9; margin-top:2px; line-height:1.55;">' + esc(detail) + '</div>';
        if (item.verification_status === 'legacy_not_independently_confirmed' || item.verification_status === 'source_pending' || item.verification_status === 'secondary_directory_context_not_event_verified' || item.verification_status === 'legacy_source_not_rechecked') h += '<div style="color:var(--amber);font-size:9px;margin-top:4px;">يتطلب الحدث توثيق المصدر الأصلي</div>';
        if (item.source_url && /^https:\/\//.test(item.source_url)) h += '<a href="' + esc(item.source_url) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent);font-size:9.5px;display:inline-block;margin-top:3px;">مصدر هذا الحدث ↗</a>';
        h += '</div>';
      });
      h += '</div></div>';
    }

    if (!timeline.length) h += '<div style="background:var(--bg2);border:1px solid var(--line);border-radius:8px;padding:10px;margin-bottom:8px;color:var(--text);font-size:10.5px;">لا توجد أحداث تاريخية مؤرخة ومتحقَّق منها لهذا الملف؛ لم تُختلق تواريخ.</div>';
    // Customers & Partners Network
    h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px;">';
    h += '<div style="font-size:11.5px; font-weight:bold; color:var(--accent); margin-bottom:6px;">🤝 شبكة العملاء والشركاء الصناعيين</div>';
    if (customers.length) {
      h += '<div style="font-size:10.5px; margin-bottom:4px;"><b>العملاء الرئيسيون:</b></div>';
      h += '<div style="display:flex; flex-wrap:wrap; gap:4px; margin-bottom:8px;">';
      customers.forEach(function (customer) {
        h += '<span style="background:rgba(255,255,255,0.05); border:1px solid var(--line); padding:2px 8px; border-radius:4px; font-size:10px;">' + esc(namedTag(customer, CUSTOMER_AR)) + '</span>';
      });
      h += '</div>';
    }
    if (partners.length) {
      h += '<div style="font-size:10.5px; margin-bottom:4px;"><b>الشركاء الصناعيون ومورّدو المحركات:</b></div>';
      h += '<div style="display:flex; flex-wrap:wrap; gap:4px;">';
      partners.forEach(function (partner) {
        h += '<span style="background:rgba(16, 185, 129, 0.12); border:1px solid rgba(16, 185, 129, 0.3); color:var(--green); padding:2px 8px; border-radius:4px; font-size:10px;">' + esc(namedTag(partner, PARTNER_AR)) + '</span>';
      });
      h += '</div>';
    }
    h += '</div>';
    h += '</div>'; // end TAB 3
    return h;
  }
  function renderCompanyDetailCore(p) {
    var o = p.o || p, h = "";
    if ((p.cat === "military" || o.cat === "military") && window.KEYBAN_MIL && window.KEYBAN_MIL.render) return window.KEYBAN_MIL.render(o, LANG);
    if (LANG === "ar" && (p.cat === "agency" || p.kind === "agency" || o.cat === "agency")) return renderAgencyCompanyArabic(p);
    if (LANG === "ar" && (p.cat === "propulsion" || p.kind === "propulsion" || o.cat === "propulsion")) return renderPropulsionDetail(p);
    if (LANG === "ar" && (p.cat === "launch" || p.kind === "launch" || o.cat === "launch")) return renderLaunchCompanyArabic(p);
    var isFa = (typeof LANG !== "undefined" && LANG === "fa");
    var isPropulsionComp = (p.cat === "propulsion" || o.cat === "propulsion" || o.category === "propulsion");
    var isLaunchComp = (p.cat === "launch" || o.cat === "launch" || p.kind === "launch" || o.rockets_fleet) || !isPropulsionComp;

    // Dynamic Bilingual Org Type Badge calculation
    var orgTypeStr = isFa ? (o.org_type_fa || o.org_type_en || o.org_type || "—") : (o.org_type_en || o.org_type_fa || o.org_type || "—");
    var stClass = "badge-private";
    if ((o.org_type_fa || "").indexOf("دولتی") > -1 || (o.org_type_fa || "").indexOf("حاکمیتی") > -1 || (o.org_type_en || "").indexOf("State") > -1 || (o.org_type_en || "").indexOf("Government") > -1) stClass = "badge-gov";

    // Logo with graceful SVG fallback onerror
    var defaultLogoSvg = fallbackLogoDataUri("🚀", "#38bdf8");
    var logoSrc = o.logo_data || o.logo || defaultLogoSvg;
    var hasRealLogo = !!(o.logo_data || o.logo);

    // Header with Title & Logo Image Tag & Org Type Badge
    h += '<div class="d-head" style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-inline-end: 35px;">';
    
    h += '<div style="display:flex; gap:10px; align-items:center; flex:1;">';
    h += '<div style="width:48px; height:48px; border-radius:8px; background:#000; border:1px solid var(--line); display:flex; align-items:center; justify-content:center; flex:0 0 auto; overflow:hidden; padding:2px;">';
    h += '<img src="' + esc(logoSrc) + '" alt="' + esc(name(o)) + '"' + (hasRealLogo ? logoZoomAttrs(name(o)) : '') + fallbackImageErrorAttribute(defaultLogoSvg) + ' style="max-width:100%; max-height:100%; object-fit:contain;" />';
    h += '</div>';
    
    h += '<div><div class="d-kicker">' + esc(isFa ? (o.acronym_fa || o.en) : (o.en || o.fa)) + '</div>';
    h += '<h2 class="d-title d-title-company" style="margin:0;" title="' + esc(name(o)) + '">' + esc(name(o)) + '</h2></div></div>';

    h += '<span class="' + stClass + '" style="padding:3px 10px; border-radius:12px; font-size:10.5px; font-weight:bold; white-space:nowrap;">' + esc(orgTypeStr) + '</span>';
    h += '</div>';

    h += '<div class="d-sub" style="margin-top:4px;">' + esc(isFa ? (o.en || o.fa) : (o.fa || o.en)) + '</div>';
    h += '<div class="d-desc" style="margin-top:6px; line-height:1.6;">' + esc(desc(o)) + '</div>';

    if (isPropulsionComp) {
      // 3 TABS FOR PROPULSION COMPANIES
      var propCat = isFa ? (o.propulsion_category_fa || o.propulsion_category_en || "—") : (o.propulsion_category_en || o.propulsion_category_fa || "—");
      var propType = isFa ? (o.propulsion_type_fa || o.propulsion_type_en || "—") : (o.propulsion_type_en || o.propulsion_type_fa || "—");

      h += '<div class="site-tabs" style="margin-top:10px;">';
      h += '<button class="site-tab-btn active" onclick="switchCompTab(\'overview\', this)">' + (isFa ? "شناسنامه و معماری" : "Overview & Architecture") + '</button>';
      h += '<button class="site-tab-btn" onclick="switchCompTab(\'engines\', this)">' + (isFa ? "موتورها و موشک مقصد" : "Engines & Mission Link") + '</button>';
      h += '<button class="site-tab-btn" onclick="switchCompTab(\'testing\', this)">' + (isFa ? "تست‌های گرم و نقشه راه" : "Test History & Roadmap") + '</button>';
      h += '</div>';

      // TAB 1: OVERVIEW & ARCHITECTURE
      h += '<div id="compTabOverview" class="site-tab-content active" style="display:block;">';
      
      h += '<div class="grid2" style="margin-top:8px;">';
      h += cell(isFa ? "سال تأسیس" : "Founded", o.founded == null ? "—" : o.founded);
      h += cell(isFa ? "مقر اصلی" : "Headquarters", isFa ? (o.city_fa || o.city) : (o.city || o.city_fa));
      h += cell(t("country"), isFa ? (o.country_fa || o.country) : (o.country || o.country_fa));
      h += cell(isFa ? "نوع نهاد" : "Org Type", orgTypeStr, true);
      h += cell(isFa ? "رده پیشرانه" : "Category", propCat, true);
      h += cell(isFa ? "نوع پیشرانه" : "Propulsion Type", propType, true);
      h += '</div>';

      // Flagship Engine Card
      var flagshipEngine = isFa ? (o.flagship_engine_fa || o.flagship_engine_en) : (o.flagship_engine_en || o.flagship_engine_fa);
      var flagshipStatus = isFa ? (o.flagship_status_fa || o.flagship_status_en || "—") : (o.flagship_status_en || o.flagship_status_fa || "—");
      
      if (flagshipEngine) {
        h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px; display:flex; justify-content:space-between; align-items:center;">';
        h += '<div><div style="font-size:10px; color:var(--muted);">' + (isFa ? "⚙️ موتور پرچم‌دار اصلی:" : "⚙️ Flagship Engine:") + '</div>';
        h += '<b style="font-size:12px; color:var(--text);">' + esc(flagshipEngine) + '</b></div>';
        h += '<span style="background:rgba(16,185,129,0.15); border:1px solid rgba(16,185,129,0.3); color:var(--green); font-size:10px; font-weight:bold; padding:2px 8px; border-radius:10px;">' + esc(flagshipStatus) + '</span>';
        h += '</div>';
      }

      // EXPLICIT LINKS ROW WITH FULL URL TEXT
      var compLinks = extractEntityLinks(o);
      var webUrl = compLinks.webUrl;
      var displayWeb = compLinks.displayWeb || (isFa ? "وب‌سایت رسمی" : "Website");
      var linkedinUrl = compLinks.linkedinUrl;
      var displayLinkedin = compLinks.displayLinkedin || "LinkedIn";

      if (webUrl || linkedinUrl || (o.lat && o.lon)) {
        h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:10px; display:flex; justify-content:space-between; align-items:center; font-size:10.5px; flex-wrap:wrap; gap:8px;">';
        
        if (webUrl) {
          h += '<a href="' + esc(webUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent); font-weight:bold; font-family:monospace; text-decoration:none; background:rgba(56, 189, 248, 0.12); padding:5px 12px; border-radius:6px; border:1px solid rgba(56, 189, 248, 0.3); word-break:break-all;" onclick="window.open(\'' + esc(webUrl) + '\', \'_blank\'); return false;">🌐 ' + esc(displayWeb) + ' ↗</a>';
        }
        
        if (linkedinUrl) {
          h += '<a href="' + esc(linkedinUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent-tx); font-weight:bold; font-family:monospace; text-decoration:none; background:rgba(14, 118, 168, 0.2); padding:5px 12px; border-radius:6px; border:1px solid rgba(14, 118, 168, 0.4); word-break:break-all;" onclick="window.open(\'' + esc(linkedinUrl) + '\', \'_blank\'); return false;">💼 ' + esc(displayLinkedin) + ' ↗</a>';
        }

        if (o.lat && o.lon) {
          h += '<button type="button" class="btn btn-sm country-btn-fly" onclick="flyToCoords(' + o.lat + ',' + o.lon + ', 8)" style="font-size:10px; padding:5px 10px; cursor:pointer;">📍 ' + (isFa ? "پرواز به موقعیت روی نقشه ↗" : "Fly to Location ↗") + '</button>';
        }

        h += '</div>';
      }

      h += '</div>'; // end TAB 1

      // TAB 2: ENGINES CATALOG
      h += '<div id="compTabEngines" class="site-tab-content" style="display:none;">';
      var engList = o.engine_products_bilingual || [];
      if (engList.length) {
        h += '<div style="font-size:10.5px; color:var(--muted); margin-bottom:6px;">⚙️ ' + (isFa ? "کاتالوگ موتورهای پیشرانش مایع، جامد و پلاسما:" : "Propulsion Engines Catalog:") + '</div>';
        h += '<div style="display:flex; flex-direction:column; gap:8px;">';
        
        engList.forEach(function(eng, idx) {
          var engName = isFa ? (eng.name_fa || eng.name_en) : (eng.name_en || eng.name_fa);
          var engProp = isFa ? (eng.propellant_fa || eng.propellant_en || "—") : (eng.propellant_en || eng.propellant_fa || "—");
          var engSt = isFa ? (eng.status_fa || eng.status_en || "—") : (eng.status_en || eng.status_fa || "—");
          var openAttr = (idx === 0) ? " open" : "";

          h += '<details class="acc" ' + openAttr + ' style="background:linear-gradient(180deg, #0f1f33 0%, #090d16 100%); border:1px solid var(--line); border-radius:8px; overflow:hidden; box-shadow:0 4px 12px rgba(0,0,0,0.3); transition:all 0.2s ease;">';
          h += '<summary style="padding:10px 12px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:10px; user-select:none; background:rgba(255,255,255,0.03); outline:none; flex-wrap:wrap;">';
          h += '<div style="font-size:12px; font-weight:bold; color:var(--gold-ink); line-height:1.45; word-break:break-word; flex:1; min-width:180px;">⚙️ <bdi>' + esc(engName) + '</bdi></div>';
          h += '<div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">';
          h += '<span style="color:var(--accent-tx); font-size:9.5px; background:rgba(56, 189, 248, 0.15); border:1px solid rgba(56, 189, 248, 0.3); padding:2px 7px; border-radius:12px; font-weight:bold;"><bdi>' + esc(engProp) + '</bdi></span>';
          h += '<span style="color:var(--green); font-weight:bold; font-size:9.5px; background:rgba(16, 185, 129, 0.12); border:1px solid rgba(16, 185, 129, 0.3); padding:2px 7px; border-radius:12px;"><bdi>' + esc(engSt) + '</bdi></span>';
          h += '<span style="color:var(--muted); font-size:10px; opacity:0.8;">▼</span>';
          h += '</div>';
          h += '</summary>';
          
          h += '<div style="padding:10px 12px; border-top:1px solid var(--line); background:rgba(0,0,0,0.2); font-size:10.5px; line-height:1.6; color:var(--text);">';
          if (eng.thrust_fa || eng.thrust_en) {
            h += '<div><b>' + (isFa ? "رانش (Thrust):" : "Thrust:") + '</b> ' + esc(isFa ? (eng.thrust_fa || eng.thrust_en) : (eng.thrust_en || eng.thrust_fa)) + '</div>';
          }
          if (eng.isp_fa || eng.isp_en) {
            h += '<div><b>' + (isFa ? "تکانه ویژه (Isp):" : "Specific Impulse:") + '</b> ' + esc(isFa ? (eng.isp_fa || eng.isp_en) : (eng.isp_en || eng.isp_fa)) + '</div>';
          }
          if (eng.engineering_desc_fa || eng.engineering_desc_en) {
            h += '<div style="margin-top:4px; color:var(--muted);">' + esc(isFa ? (eng.engineering_desc_fa || eng.engineering_desc_en) : (eng.engineering_desc_en || eng.engineering_desc_fa)) + '</div>';
          }
          h += '</div>';
          h += '</details>';
        });

        h += '</div>';
      } else {
        h += '<div style="padding:16px; text-align:center; color:var(--muted); font-size:11px;">' + (isFa ? "کاتالوگ موتورهای جزئی برای این مجموعه ثبت نشده است." : "No detailed engine catalog registered.") + '</div>';
      }
      h += '</div>'; // end TAB 2

      // TAB 3: TESTING & ROADMAP
      h += '<div id="compTabTesting" class="site-tab-content" style="display:none;">';
      h += '<div style="font-size:10.5px; color:var(--muted); margin-bottom:6px;">🔥 ' + (isFa ? "تاریخچه تست‌های گرم و نقشه راه توسعه:" : "Hot Test History & Roadmap:") + '</div>';
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; font-size:11px; line-height:1.6; color:var(--text);">';
      h += esc(desc(o));
      h += '</div>';
      h += '</div>'; // end TAB 3

    } else if (isLaunchComp && o.rockets_fleet) {
      // 3 TABS FOR LAUNCH COMPANIES
      h += '<div class="site-tabs" style="margin-top:10px;">';
      h += '<button class="site-tab-btn active" onclick="switchCompTab(\'overview\', this)">' + (isFa ? "شناسنامه و آمار" : "Overview & Stats") + '</button>';
      h += '<button class="site-tab-btn" onclick="switchCompTab(\'vehicles\', this)">' + (isFa ? "ناوگان پرتاب‌گرها" : "Rockets Fleet") + '</button>';
      h += '<button class="site-tab-btn" onclick="switchCompTab(\'timeline\', this)">' + (isFa ? "تاریخچه و شبکه" : "History & Network") + '</button>';
      h += '</div>';

      // TAB 1: OVERVIEW & STATS
      h += '<div id="compTabOverview" class="site-tab-content active" style="display:block;">';
      
      // Executive Info Grid
      h += '<div class="grid2">';
      h += cell(isFa ? "سال تأسیس" : "Founded", o.founded == null ? "—" : o.founded);
      h += cell(isFa ? "سال اولین پرتاب" : "First Launch", o.first_launch_year == null ? "—" : o.first_launch_year);
      h += cell(isFa ? "بنیان‌گذار" : "Founder", isFa ? (o.founder_fa || "—") : (o.founder_en || o.founder_fa || "—"));
      h += cell(isFa ? "مدیرعامل" : "CEO", isFa ? (o.ceo_fa || "—") : (o.ceo_en || o.ceo_fa || "—"));
      h += cell(isFa ? "مقر اصلی" : "Headquarters", isFa ? (o.city_fa || o.city) : (o.city || o.city_fa));
      h += cell(t("country"), isFa ? (o.country_fa || o.country) : (o.country || o.country_fa));
      h += '</div>';

      // Performance Stats Banner
      var stats = o.stats || {};
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--accent); margin-bottom:8px;">📊 ' + (isFa ? "آمار کلیدی عملکرد پرتاب" : "Performance Statistics") + '</div>';
      h += '<div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:6px; text-align:center;">';
      
      h += '<div style="background:rgba(0,0,0,0.3); padding:6px; border-radius:6px; border:1px solid var(--line);">';
      h += '<div style="font-size:15px; font-weight:bold; color:var(--text);">' + esc(stats.total_launches == null ? "—" : stats.total_launches) + '</div>';
      h += '<div style="font-size:9.5px; color:var(--muted);">' + esc(isFa ? (stats.total_label_fa || "کل پرتاب‌ها") : (stats.total_label_en || "Total")) + '</div>';
      h += '</div>';

      h += '<div style="background:rgba(16, 185, 129, 0.1); padding:6px; border-radius:6px; border:1px solid rgba(16, 185, 129, 0.3);">';
      h += '<div style="font-size:15px; font-weight:bold; color:var(--green);">' + esc(stats.success_launches == null ? "—" : stats.success_launches) + '</div>';
      h += '<div style="font-size:9.5px; color:var(--green);">' + (isFa ? "موفق" : "Success") + '</div>';
      h += '</div>';

      h += '<div style="background:rgba(239, 68, 68, 0.1); padding:6px; border-radius:6px; border:1px solid rgba(239, 68, 68, 0.3);">';
      h += '<div style="font-size:15px; font-weight:bold; color:#ef4444;">' + esc(stats.failed_launches == null ? "—" : stats.failed_launches) + '</div>';
      h += '<div style="font-size:9.5px; color:#ef4444;">' + (isFa ? "ناموفق" : "Failed") + '</div>';
      h += '</div>';

      var srText = stats.success_rate == null || stats.success_rate === "" ? "—" : (isFa ? stats.success_rate : String(stats.success_rate).replace(/[۰-۹]/g, function(c){ return "0123456789"["۰۱۲۳۴۵۶۷۸۹".indexOf(c)]; }).replace(/٪/g, "%"));
      h += '<div style="background:rgba(245, 158, 11, 0.1); padding:6px; border-radius:6px; border:1px solid rgba(245, 158, 11, 0.3);">';
      h += '<div style="font-size:15px; font-weight:bold; color:var(--amber);">' + esc(srText) + '</div>';
      h += '<div style="font-size:9.5px; color:var(--amber);">' + (isFa ? "نرخ موفقیت" : "Success Rate") + '</div>';
      h += '</div>';

      h += '</div></div>';
      var statsScopeText = isFa ? (stats.scope_fa || stats.scope_en || "") : (stats.scope_en || stats.scope_fa || "");
      if (statsScopeText) h += '<div style="margin-top:6px; padding:7px 9px; border-inline-start:3px solid var(--accent); color:var(--muted); font-size:10px; line-height:1.5;">' + esc(statsScopeText) + '</div>';
      h += '<div class="raspehr-stats-provenance">' + (isFa ? '<b>منبع آمار:</b> ' : '<b>Statistics source:</b> ') +
        (stats.source_url && /^https:\/\//.test(stats.source_url) ? '<a href="'+esc(stats.source_url)+'" target="_blank" rel="noopener noreferrer">'+(isFa?'مشاهده منبع':'Open source')+' ↗</a>' : (isFa?'ثبت نشده':'Not recorded')) +
        ' · <b>'+(isFa?'تاریخ مبنای آمار:':'Data as of:')+'</b> '+esc(stats.as_of || (isFa?'ثبت نشده':'Not recorded')) + '</div>';

      if (Array.isArray(o.launch_sources) && o.launch_sources.length) {
        h += '<div style="background:var(--bg2);border:1px solid var(--line);border-radius:8px;padding:8px 10px;margin-top:8px;font-size:10px;">';
        h += '<div style="font-weight:bold;color:var(--accent);margin-bottom:5px;">' + (isFa ? 'منابع اطلاعات پرتاب و ناوگان' : 'Launch and fleet references') + '</div>';
        o.launch_sources.slice(0, 5).forEach(function(url,ix){ if (/^https:\/\//.test(url)) h += '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" style="color:var(--text);text-decoration:underline;display:inline-block;margin:3px 9px;">' + (isFa ? 'منبع ' : 'Source ') + (ix+1) + ' ↗</a>'; });
        h += '</div>';
      }

      // Annual Launch Trend Chart (HTML/CSS Bar Graph)
      var trend = stats.annual_trend || [];
      if (trend.length) {
        var maxCount = 1;
        trend.forEach(function(item) { if (item.count > maxCount) maxCount = item.count; });
        
        h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px;">';
        h += '<div style="font-size:11.5px; font-weight:bold; color:var(--amber); margin-bottom:8px;">📈 ' + (isFa ? "نمودار سالانه تعداد پرتاب‌ها" : "Annual Launch Trend") + '</div>';
        h += '<div style="display:flex; align-items:flex-end; gap:8px; height:80px; padding-top:10px; border-bottom:1px solid var(--line); border-left:1px solid var(--line); padding-left:6px;">';
        
        trend.forEach(function(tItem) {
          var pct = Math.max(12, Math.round((tItem.count / maxCount) * 100));
          h += '<div style="flex:1; display:flex; flex-direction:column; align-items:center; gap:3px; height:100%; justify-content:flex-end;">';
          h += '<small style="font-size:9px; color:var(--accent-tx); font-weight:bold;">' + esc(tItem.count) + '</small>';
          h += '<div style="width:100%; max-width:20px; height:' + pct + '%; background:linear-gradient(180deg, #38bdf8, #0284c7); border-radius:3px 3px 0 0;" title="' + esc(tItem.year) + ': ' + esc(tItem.count) + ' launches"></div>';
          h += '<span style="font-size:9px; color:var(--muted); font-family:monospace;">' + esc(tItem.year) + '</span>';
          h += '</div>';
        });

        h += '</div></div>';
      }

      // Mission Types & Orbital Capabilities Badges
      var mTypes = isFa ? (o.mission_types_fa || o.mission_types_en || []) : (o.mission_types_en || o.mission_types_fa || []);
      var oCaps = isFa ? (o.orbital_capabilities_fa || o.orbital_capabilities_en || []) : (o.orbital_capabilities_en || o.orbital_capabilities_fa || []);
      if (mTypes.length || oCaps.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px; display:flex; flex-direction:column; gap:6px;">';
      h += '<div style="font-size:11px; font-weight:bold; color:var(--accent);">🎯 ' + (isFa ? "انواع مأموریت‌ها و پوشش مداری" : "Mission Types & Orbit Capabilities") + '</div>';
      
      h += '<div style="display:flex; flex-wrap:wrap; gap:4px;">';
      mTypes.forEach(function(m) {
        h += '<span style="background:rgba(56, 189, 248, 0.12); border:1px solid rgba(56, 189, 248, 0.3); color:var(--accent-tx); padding:2px 8px; border-radius:10px; font-size:10px; font-weight:bold;">' + esc(m) + '</span>';
      });
      oCaps.forEach(function(ob) {
        h += '<span style="background:rgba(245, 158, 11, 0.12); border:1px solid rgba(245, 158, 11, 0.3); color:var(--amber); padding:2px 8px; border-radius:10px; font-size:10px; font-weight:bold;"><code>' + esc(ob) + '</code></span>';
      });
      h += '</div></div>';
      }

      // Associated Launch Sites with Click-to-Fly Buttons
      var siteIds = o.site_ids || [];
      if (siteIds.length) {
        h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px;">';
        h += '<div style="font-size:11px; font-weight:bold; color:var(--green); margin-bottom:6px;">📍 ' + (isFa ? "پایگاه‌های پرتاب مرتبط (کلیک جهت انتقال روی نقشه)" : "Associated Launch Sites (Click to Fly)") + '</div>';
        h += '<div style="display:flex; flex-direction:column; gap:4px;">';
        
        siteIds.forEach(function(sid) {
          var matchedSite = (typeof DATA !== "undefined" && DATA.sites) ? DATA.sites.find(function(x) { return x.id === sid || (x.en && x.en.toLowerCase().indexOf(sid.toLowerCase()) > -1); }) : null;
          var siteName = matchedSite ? (isFa ? (matchedSite.fa || matchedSite.en) : (matchedSite.en || matchedSite.fa)) : sid;
          
          h += '<button type="button" onclick="flyToLaunchSite(\'' + esc(sid) + '\')" class="btn btn-sm country-btn-site" style="display:flex; justify-content:space-between; align-items:center; width:100%; text-align:right; font-size:10.5px; padding:6px 10px; cursor:pointer;">';
          h += '<span>🚀 ' + esc(siteName) + '</span>';
          h += '<span style="color:var(--green); font-weight:bold;">' + (isFa ? "پرواز روی نقشه ↗" : "Fly to Location ↗") + '</span>';
          h += '</button>';
        });

        h += '</div></div>';
      }

      // Official Links Box (FULL URL LABELS FOR WEBSITE & LINKEDIN)
      var compLinks = extractEntityLinks(o);
      var webUrl = compLinks.webUrl;
      var displayWeb = compLinks.displayWeb || "Website";
      var linkedinUrl = compLinks.linkedinUrl;
      var displayLinkedin = compLinks.displayLinkedin || "LinkedIn";

      if (webUrl || linkedinUrl) {
        h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px; display:flex; justify-content:space-between; align-items:center; font-size:10.5px; flex-wrap:wrap; gap:8px;">';
        if (webUrl) {
          h += '<a href="' + esc(webUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent); font-weight:bold; font-family:monospace; text-decoration:none; background:rgba(56, 189, 248, 0.12); padding:5px 12px; border-radius:6px; border:1px solid rgba(56, 189, 248, 0.3); word-break:break-all;" onclick="window.open(\'' + esc(webUrl) + '\', \'_blank\'); return false;">🌐 ' + esc(displayWeb) + ' ↗</a>';
        }
        if (linkedinUrl) {
          h += '<a href="' + esc(linkedinUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent-tx); font-weight:bold; font-family:monospace; text-decoration:none; background:rgba(14, 118, 168, 0.2); padding:5px 12px; border-radius:6px; border:1px solid rgba(14, 118, 168, 0.4); word-break:break-all;" onclick="window.open(\'' + esc(linkedinUrl) + '\', \'_blank\'); return false;">💼 ' + esc(displayLinkedin) + ' ↗</a>';
        }
        h += '</div>';
      }

      h += '</div>'; // end TAB 1

      // TAB 2: ROCKETS FLEET
      var fleet = o.rockets_fleet || [];
      h += '<div id="compTabVehicles" class="site-tab-content" style="display:none;">';
      h += '<div style="font-size:10.5px; color:var(--muted); margin-bottom:6px;">🚀 ' + (isFa ? "پرتابگرهای مرتبط و داده‌های فنی مستند:" : "Associated launch vehicles and documented specs:") + '</div>';
      if (o.fleet_scope_fa || o.fleet_scope_en) h += '<div style="border-inline-start:3px solid var(--amber);background:var(--bg2);color:var(--text);padding:7px 9px;margin-bottom:8px;font-size:10px;line-height:1.7;">' + esc(isFa ? (o.fleet_scope_fa || o.fleet_scope_en) : (o.fleet_scope_en || o.fleet_scope_fa)) + '</div>';
      if (!fleet.length) h += '<div style="padding:12px;color:var(--text);background:var(--bg2);border:1px solid var(--line);border-radius:8px;font-size:11px;">' + (isFa ? "ناوگان پرتابگر مستقل و تأییدشده ثبت نشده است؛ این وضعیت با نبود فعالیت فضایی یکسان نیست." : "No verified independently operated launcher fleet is recorded. This does not imply that the organization has no space-related activity.") + '</div>';
      
      fleet.forEach(function(v) {
        var rName = isFa ? (v.name || "—") : (v.name ? v.name.split(" (")[0] : "—");
        var stText = isFa ? (v.status_fa || "—") : (v.status_en || "—");
        var stBadge = "badge-private";
        if (stText.indexOf("عملیاتی") > -1 || stText.indexOf("Operational") > -1) stBadge = "badge-gov";

        h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-bottom:8px;">';
        h += '<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--line); padding-bottom:6px; margin-bottom:8px;">';
        h += '<div><span style="font-size:13px; font-weight:bold; color:var(--text);">🚀 <bdi>' + esc(rName) + '</bdi></span> <small style="color:var(--muted); font-size:10px;">(' + esc(v.maiden_flight || "—") + ')</small></div>';
        h += '<span class="' + stBadge + '" style="padding:2px 8px; border-radius:10px; font-size:10px;"><bdi>' + esc(stText) + '</bdi></span>';
        h += '</div>';

        var rReu = isFa ? (v.reusability_fa || "—") : (v.reusability_en || "—");
        var rProp = isFa ? (v.propellant_fa || "—") : (v.propellant_en || v.propellant_fa || "—");
        var rEng = isFa ? (v.engine_type_fa || "—") : (v.engine_type_en || v.engine_type_fa || "—");
        var rThr = isFa ? (v.thrust_fa || "—") : (v.thrust_en || v.thrust_fa || "—");
        var rLeo = isFa ? (v.payload_leo_fa || "—") : (v.payload_leo_en || v.payload_leo_fa || "—");
        var rSso = isFa ? (v.payload_sso_fa || "—") : (v.payload_sso_en || v.payload_sso_fa || "—");
        var rGto = isFa ? (v.payload_gto_fa || "—") : (v.payload_gto_en || v.payload_gto_fa || "—");

        var dimText = isFa ?
          ("ارتفاع: " + esc(v.height_fa || "—") + " | قطر: " + esc(v.diameter_fa || "—") + " | جرم: " + esc(v.mass_fa || "—")) :
          ("Height: " + esc(v.height_en || v.height_fa || "—") + " | Diameter: " + esc(v.diameter_en || v.diameter_fa || "—") + " | Mass: " + esc(v.mass_en || v.mass_fa || "—"));

        // Documented, launcher-specific technical context (never fabricate missing specifications).
        var vehicleOverview = isFa ? (v.vehicle_summary_fa || '') : (v.vehicle_summary_en || v.vehicle_summary_fa || '');
        if (vehicleOverview) h += '<div style="color:var(--text);font-size:10.5px;line-height:1.65;padding:8px 9px;margin:4px 0 8px;border-inline-start:2px solid var(--accent);background:rgba(56,189,248,.05);">' + esc(vehicleOverview) + '</div>';
        if (v.technical_source_url && /^https:\/\//.test(v.technical_source_url)) h += '<a href="' + esc(v.technical_source_url) + '" target="_blank" rel="noopener noreferrer" style="display:inline-block;color:var(--accent);font-size:9.5px;margin:3px 0 7px;text-decoration:underline;">' + (isFa ? 'منبع توضیح فنی ↗' : 'Technical context source ↗') + '</a>';
        // Rocket Tech Specs Grid
        h += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; font-size:10.5px;">';
        h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px;"><b>' + (isFa ? "تعداد مراحل:" : "Stages:") + '</b> ' + esc(v.stages == null ? "—" : v.stages) + '</div>';
        h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px;"><b>' + (isFa ? "بازمصرف‌پذیری:" : "Reusability:") + '</b> <bdi>' + esc(rReu) + '</bdi></div>';
        h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px; grid-column:span 2;"><b>' + (isFa ? "پیشرانه / سوخت:" : "Propellant:") + '</b> <bdi>' + esc(rProp) + '</bdi></div>';
        var engSuppliers = (window.findEngineSuppliers) ? window.findEngineSuppliers(o.id, String(v.engine_type_fa || "") + " " + String(v.engine_type_en || "")) : [];
        h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px; grid-column:span 2;"><b>' + (isFa ? "نوع موتور:" : "Engine:") + '</b> <bdi>' + esc(rEng) + '</bdi>';
        if (engSuppliers.length) {
          h += '<span style="display:inline-flex; gap:4px; flex-wrap:wrap; margin-' + (isFa ? 'right' : 'left') + ':6px; vertical-align:middle;">';
          engSuppliers.forEach(function(sc) {
            var scName = isFa ? (sc.fa || sc.en) : (sc.en || sc.fa);
            h += '<a href="#" onclick="openDetailById(\'' + esc(sc.id) + '\', \'propulsion\'); return false;" title="' + (isFa ? 'باز کردن پروندهٔ سازندهٔ موتور' : 'Open engine maker dossier') + '" style="color:var(--amber); font-size:9.5px; font-weight:bold; text-decoration:none; background:rgba(245,158,11,0.12); border:1px solid rgba(245,158,11,0.35); padding:1px 7px; border-radius:10px; cursor:pointer; white-space:nowrap;">⚙️ <bdi>' + esc(scName) + '</bdi> ↗</a>';
          });
          h += '</span>';
        }
        h += '</div>';
        h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px;"><b>' + (isFa ? "نیروی رانش:" : "Thrust:") + '</b> <bdi>' + esc(rThr) + '</bdi></div>';
        h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px;"><b>' + (isFa ? "ظرفیت LEO:" : "LEO Payload:") + '</b> <bdi>' + esc(rLeo) + '</bdi></div>';
        h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px;"><b>' + (isFa ? "ظرفیت SSO:" : "SSO Payload:") + '</b> <bdi>' + esc(rSso) + '</bdi></div>';
        h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px;"><b>' + (isFa ? "ظرفیت GTO:" : "GTO Payload:") + '</b> <bdi>' + esc(rGto) + '</bdi></div>';
        h += '<div style="background:rgba(0,0,0,0.25); padding:5px 8px; border-radius:4px; grid-column:span 2;"><b>' + (isFa ? "ابعاد و جرم:" : "Dimensions:") + '</b> <bdi>' + dimText + '</bdi></div>';
        h += '</div>';

        // Rocket Flights Record
        var flightsLabel = isFa ?
          ('پروازها: <b>' + esc(v.total_launches == null ? "—" : v.total_launches) + '</b> (موفق: <b style="color:var(--green);">' + esc(v.success_launches == null ? "—" : v.success_launches) + '</b> | ناموفق: <b style="color:#ef4444;">' + esc(v.failed_launches == null ? "—" : v.failed_launches) + '</b>)') :
          ('Flights: <b>' + esc(v.total_launches == null ? "—" : v.total_launches) + '</b> (Success: <b style="color:var(--green);">' + esc(v.success_launches == null ? "—" : v.success_launches) + '</b> | Failed: <b style="color:#ef4444;">' + esc(v.failed_launches == null ? "—" : v.failed_launches) + '</b>)');

        var lastFlightLabel = isFa ?
          ('آخرین پرتاب: <b>' + esc(v.last_launch_fa || "—") + '</b>') :
          ('Last Flight: <b>' + esc(v.last_launch_en || v.last_launch_fa || "—") + '</b>');

        h += '<div style="margin-top:6px; background:rgba(56, 189, 248, 0.08); border:1px solid rgba(56, 189, 248, 0.2); padding:6px; border-radius:4px; font-size:10px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:4px;">';
        h += '<span>' + flightsLabel + '</span>';
        h += '<span>' + lastFlightLabel + '</span>';
        h += '</div>';

        if (v.source_url && /^https:\/\//.test(v.source_url)) h += '<a href="' + esc(v.source_url) + '" target="_blank" rel="noopener noreferrer" style="display:inline-block;color:var(--accent);font-size:10px;margin-top:6px;text-decoration:underline;">' + (isFa ? 'منبع مشخصات پرتابگر ↗' : 'Vehicle source ↗') + '</a>';
        h += '</div>'; // end rocket card
      });

      h += '</div>'; // end TAB 2

      // TAB 3: TIMELINE & NETWORK
      var timeline = isFa ? (o.timeline_fa || o.timeline_en || []) : (o.timeline_en || o.timeline_fa || []);
      var customers = isFa ? (o.customers_fa || o.customers_en || []) : (o.customers_en || o.customers_fa || []);
      var partners = isFa ? (o.partners_fa || o.partners_en || []) : (o.partners_en || o.partners_fa || []);

      h += '<div id="compTabTimeline" class="site-tab-content" style="display:none;">';
      
      // Timeline Box
      if (timeline.length) {
        h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-bottom:8px;">';
        h += '<div style="font-size:11.5px; font-weight:bold; color:var(--amber); margin-bottom:8px;">⏳ ' + (isFa ? "خط زمانی رویدادهای کلیدی و تاریخی" : "Historical Timeline") + '</div>';
        h += '<div style="display:flex; flex-direction:column; gap:8px;">';
        
        timeline.forEach(function(item) {
          var tTitle = isFa ? (item.title || item.title_fa) : (item.title_en || item.title);
          var tDesc = isFa ? (item.desc || item.desc_fa) : (item.desc_en || item.desc);

          h += '<div style="background:rgba(0,0,0,0.25); border-right:3px solid #f59e0b; padding:6px 10px; border-radius:4px; font-size:10.5px;">';
          h += '<div style="font-weight:bold; color:var(--text);"><span style="color:var(--amber); font-family:monospace;">' + esc(item.year) + ':</span> ' + esc(tTitle) + '</div>';
          h += '<div style="color:var(--text); opacity:0.9; margin-top:2px; line-height:1.55;">' + esc(tDesc) + '</div>';
          if (item.verification_status === 'legacy_not_independently_confirmed' || item.verification_status === 'source_pending' || item.verification_status === 'secondary_directory_context_not_event_verified' || item.verification_status === 'legacy_source_not_rechecked') h += '<div style="color:var(--amber);font-size:9px;margin-top:4px;">' + (isFa ? 'نیازمند تأیید منبع اولیه' : 'Primary-source verification pending') + '</div>';
          if (item.source_url && /^https:\/\//.test(item.source_url)) h += '<a href="' + esc(item.source_url) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent);font-size:9.5px;display:inline-block;margin-top:3px;">' + (isFa ? 'سند این رویداد ↗' : 'Event source ↗') + '</a>';
          h += '</div>';
        });

        h += '</div></div>';
      }

      if (!timeline.length) h += '<div style="background:var(--bg2);border:1px solid var(--line);border-radius:8px;padding:10px;margin-bottom:8px;color:var(--text);font-size:10.5px;">' + (isFa ? "هنوز رویداد تاریخی تاریخ‌دار و تأییدشده برای این پرونده ثبت نشده است؛ اطلاعات تاریخ‌سازی نشده‌اند." : "No independently verified dated event has been registered for this record; dates have not been invented.") + '</div>';
      // Customers & Partners Network
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--accent); margin-bottom:6px;">🤝 ' + (isFa ? "شبکه مشتریان و همکاران پیشرانش" : "Customers & Propulsion Network") + '</div>';
      
      if (customers.length) {
        h += '<div style="font-size:10.5px; margin-bottom:4px;"><b>' + (isFa ? "مشتریان اصلی:" : "Primary Customers:") + '</b></div>';
        h += '<div style="display:flex; flex-wrap:wrap; gap:4px; margin-bottom:8px;">';
        customers.forEach(function(cst) {
          h += '<span style="background:rgba(255,255,255,0.05); border:1px solid var(--line); padding:2px 8px; border-radius:4px; font-size:10px;">' + esc(cst) + '</span>';
        });
        h += '</div>';
      }

      if (partners.length) {
        h += '<div style="font-size:10.5px; margin-bottom:4px;"><b>' + (isFa ? "شرکای صنعتی و تامین‌کنندگان پیشرانه:" : "Industrial Partners & Propulsion Suppliers:") + '</b></div>';
        h += '<div style="display:flex; flex-wrap:wrap; gap:4px;">';
        partners.forEach(function(prt) {
          h += '<span style="background:rgba(16, 185, 129, 0.12); border:1px solid rgba(16, 185, 129, 0.3); color:var(--green); padding:2px 8px; border-radius:4px; font-size:10px;">' + esc(prt) + '</span>';
        });
        h += '</div>';
      }

      h += '</div>';

      h += '</div>'; // end TAB 3

    } else {
      // STANDARD / AGENCY DRAWER LAYOUT
      var isAgency = (p.cat === "agency");
      h += '<div class="site-tabs" style="margin-top:10px;">';
      h += '<button class="site-tab-btn active" onclick="switchCompTab(\'overview\', this)">' + (isFa ? "شناسنامه و تایم‌لاین" : "Overview & Timeline") + '</button>';
      h += '<button class="site-tab-btn" onclick="switchCompTab(\'products\', this)">' + (isAgency ? (isFa ? "محصولات و برنامه‌ها" : "Products & Programs") : (isFa ? "سبد محصولات و خدمات" : "Products Portfolio")) + '</button>';
      if (isAgency && (o.gallery || []).length) {
        h += '<button class="site-tab-btn" onclick="switchCompTab(\'gallery\', this)">' + (isFa ? "گالری تصاویر" : "Media Gallery") + '</button>';
      }
      h += '</div>';

      // TAB 1: OVERVIEW
      h += '<div id="compTabOverview" class="site-tab-content active" style="display:block;">';
      h += '<div class="grid2">';
      h += cell(isFa ? "سال تأسیس" : "Founded", o.founded);
      h += cell(isFa ? "مقر اصلی" : "Headquarters", isFa ? (o.city_fa || o.city) : (o.city || o.city_fa));
      h += cell(t("country"), isFa ? (o.country_fa || o.country) : (o.country || o.country_fa));
      h += cell(isFa ? "حوزه‌های فعالیت" : "Sectors", isFa ? (o.sectors_fa || o.sectors_en || o.sectors || "—") : (o.sectors_en || o.sectors_fa || o.sectors || "—"), true);
      h += '</div></div>';

      // TAB 2: PRODUCTS
      h += '<div id="compTabProducts" class="site-tab-content" style="display:none;">';
      h += '<div style="font-size:11px; color:var(--text); line-height:1.5; padding:10px;">' + esc(desc(o)) + '</div>';
      h += '</div>';
    }

    return h;
  }

  /* ================= COUNTRY PROFILE SYSTEM ================= */
  // v69: loading placeholder + load-with-timeout so a profile is painted exactly once, already complete.
  function keybanLoadingProfile(body, panel) {
    panel.classList.add("open");
    body.innerHTML = '<div class="kb69-skel" role="status" aria-busy="true"><i></i><i></i><i></i><i></i></div>';
  }
  function keybanRaceLoad(category) {
    var t = new Promise(function (res) { setTimeout(res, 2500); });
    var l = Promise.resolve().then(function () { return loadCompanyCategory(category); }).catch(function () { return false; });
    return Promise.race([l, t]);
  }
  setTimeout(function () { ["launch", "propulsion", "agency"].forEach(function (c) { try { loadCompanyCategory(c, true); } catch (e) {} }); }, 1500);
  window.openDetailById = function(id, kind) {
    if (!id || typeof DATA === "undefined") return;
    if (kind === 'site' && window.keybanCanonSite) id = window.keybanCanonSite(id);
    var row = kind === 'site' ? (DATA.sites || []).find(function(x) { return x.id === id; }) :
      (kind === 'recovery' ? (DATA.recoveries || []).find(function(x) { return x.id === id; }) :
      (DATA.companies || []).find(function(x) { return x.id === id; }));
    if (row) {
      if (kind === 'site' || kind === 'recovery') openDetail({ kind:kind, cat:kind, o:row });
      else {
        var displayCategory = companyCategoryForDisplay(row, kind);
        openDetail({ kind:displayCategory, cat:displayCategory, o:row });
      }
      return;
    }
    // Country fast-index cards intentionally do not preload large full dossiers.
    // Fetch just this record's category when its "Open profile" button is used.
    var requestToken = openDetail._renderToken;
    ensureMapCategoryLoaded(kind).then(function(ok) {
      if (!ok || requestToken !== openDetail._renderToken) return;
      if (kind === 'military' && window.KEYBAN_MIL_BASE_BY_ID[id]) { window.openDetailById(window.KEYBAN_MIL_BASE_BY_ID[id], 'site'); return; }
      var records = kind === 'site' ? DATA.sites : kind === 'recovery' ? DATA.recoveries : DATA.companies;
      var full = (records || []).find(function(x) { return x.id === id; });
      if (full) {
        var cat = kind === 'site' || kind === 'recovery' ? kind : companyCategoryForDisplay(full,kind);
        openDetail({kind:cat,cat:cat,o:full});
      }
    }).catch(function(err){ console.warn('[RASPEHR country] dossier fetch:',err); });
  };

  // ===== STEP3: Engine <-> Launch company cross-links (via used_by_ids) =====
  function compById(id) {
    if (typeof DATA === "undefined") return null;
    return (DATA.companies || []).find(function(x) { return x.id === id; }) || null;
  }
  window.compById = compById;

  function normEngTxt(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, "");
  }

  // برای یک شرکت پرتاب و متن موتور یک موشک، شرکت‌های پیشرانشی سازنده را پیدا می‌کند.
  // فقط وقتی وصل می‌کند که نام واقعی موتور در متن «نوع موتور» همان موشک آمده باشد.
  window.findEngineSuppliers = function(launchId, vehicleEngineText) {
    var res = [];
    if (!launchId || typeof DATA === "undefined") return res;
    var txt = normEngTxt(vehicleEngineText);
    if (!txt) return res;
    canonicalCompanyRecords().forEach(function(c) {
      if (!companyBelongsToCategory(c, "propulsion") || c.id === launchId) return;
      var engs = c.engine_products_bilingual || [];
      var hit = false;
      engs.forEach(function(e) {
        if (hit) return;
        var u = e.used_by_ids || [];
        if (u.indexOf(launchId) < 0) return;
        var keys = [];
        var GENERIC = ["engine","engines","motor","motors","upper","stage","stages","solid","liquid","rocket","rockets","thruster","thrusters","booster","boosters","family","vacuum","cluster","stand","stands","test","complex","with","flexible","nozzle","payload","fairing","tanks","structures","hypergolic","cryogenic","cold","gas","five","segment","vernier","main","small","large","hybrid","ariane","آریان","موتور","موشک","مرحله","مرحلهٔ","جامد","مایع","بوستر","رانشگر","خوشه","خوشهٔ","نازل","متحرک","سکوی","آزمون","دماغه","دماغهٔ","مخزن","محموله","انعطاف"];
        [e.name_en, e.name_fa].forEach(function(n) {
          var raw = String(n || "");
          // کل نام (بدون فاصله) + تک‌واژه‌های خاص
          raw.split(/[\/&,،()]|\sو\s/).forEach(function(p) {
            var k = normEngTxt(p);
            if (k.length >= 3) keys.push(k);
          });
          raw.split(/[\s\/&,،().]+/).forEach(function(w) {
            var k = normEngTxt(w);
            if (k.length >= 3 && GENERIC.indexOf(k) < 0 && GENERIC.indexOf(w.toLowerCase()) < 0) keys.push(k);
          });
        });
        for (var i = 0; i < keys.length; i++) {
          if (txt.indexOf(keys[i]) > -1) { hit = true; break; }
        }
      });
      if (hit) res.push(c);
    });
    return res;
  };

  function isEntityInCountry(entity, targetEn, targetFa) {
    if (!entity) return false;
    var eCountryEn = (entity.country || "").trim().toLowerCase();
    var eCountryFa = (entity.country_fa || "").trim().toLowerCase();

    var tEn = (targetEn || "").trim().toLowerCase();
    var tFa = (targetFa || "").trim().toLowerCase();

    if (!tEn && !tFa) return false;

    var synMap = {
      "united states of america": ["united states", "usa", "us", "united states (coastal waters)", "ایالات متحده", "امریکایی", "آمریکا", "ایالات متحده آمریکا", "ایالات متحده (آب‌های ساحلی)"],
      "united states": ["united states of america", "usa", "us", "united states (coastal waters)", "ایالات متحده", "امریکایی", "آمریکا", "ایالات متحده آمریکا", "ایالات متحده (آب‌های ساحلی)"],
      "usa": ["united states of america", "united states", "us", "united states (coastal waters)", "ایالات متحده", "آمریکا", "ایالات متحده (آب‌های ساحلی)"],
      "people's republic of china": ["china", "چین", "جمهوری خلق چین"],
      "china": ["people's republic of china", "چین", "جمهوری خلق چین"],
      "russian federation": ["russia", "روسیه", "فدراسیون روسیه"],
      "russia": ["russian federation", "روسیه", "فدراسیون روسیه"],
      "united kingdom": ["uk", "great britain", "britain", "بریتانیا", "انگلیس"],
      "uk": ["united kingdom", "great britain", "britain", "بریتانیا", "انگلیس"],
      "french guiana": ["france", "گویان فرانسه", "فرانسه"],
      "france": ["french guiana", "گویان فرانسه", "فرانسه"],
      "kazakhstan": ["kazakhstan (leased by russia)", "قزاقستان", "قزاقستان (اجارهٔ روسیه)"],
      "united arab emirates": ["uae", "امارات", "امارات متحده عربی"],
      "uae": ["united arab emirates", "امارات", "امارات متحده عربی"],
      "turkey": ["türkiye", "ترکیه"],
      "türkiye": ["turkey", "ترکیه"],
      "south korea": ["korea, republic of", "کره جنوبی"],
      "north korea": ["korea, democratic people's republic of", "کره شمالی", "کرهٔ شمالی"]
    };

    var eEnParts = eCountryEn.split('/').map(function(x) { return x.trim(); });
    var eFaParts = eCountryFa.split('/').map(function(x) { return x.trim(); });

    if (tEn && (eEnParts.indexOf(tEn) > -1 || eCountryEn === tEn)) return true;
    if (tFa && (eFaParts.indexOf(tFa) > -1 || eCountryFa === tFa)) return true;

    var synonyms = [];
    if (tEn in synMap) synonyms = synonyms.concat(synMap[tEn]);
    if (tFa in synMap) synonyms = synonyms.concat(synMap[tFa]);

    for (var i = 0; i < synonyms.length; i++) {
      var s = synonyms[i].trim().toLowerCase();
      if (eEnParts.indexOf(s) > -1 || eCountryEn === s) return true;
      if (eFaParts.indexOf(s) > -1 || eCountryFa === s) return true;
    }

    return false;
  }

  function extractEntityLinks(item) {
    if (!item) return { webUrl: null, displayWeb: null, linkedinUrl: null, displayLinkedin: null };
    var rawWeb = item.website || item.website_url || item.site || item.official_website || (item.contacts ? item.contacts.website : null);
    var webUrl = rawWeb ? (rawWeb.startsWith("http") ? rawWeb : "https://" + rawWeb) : null;
    var displayWeb = webUrl ? webUrl.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "") : null;

    var rawLinkedin = item.linkedin || item.linkedin_url || (item.contacts ? item.contacts.linkedin : null);
    var linkedinUrl = rawLinkedin ? (rawLinkedin.startsWith("http") ? rawLinkedin : "https://" + rawLinkedin) : null;
    var displayLinkedin = linkedinUrl ? linkedinUrl.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "") : null;

    return { webUrl: webUrl, displayWeb: displayWeb, linkedinUrl: linkedinUrl, displayLinkedin: displayLinkedin };
  }

  // ===================== Country dossier flags (2026-10-23f, full world pack) =====================
  // Data & map country strings -> SVG flag code(s): "cc" = single / "cc+cc" = dual / "globe" = neutral.
  // Self-hosted SVGs live at assets/img/flags/{code}.svg (185 files, see LICENSE-flags.txt).
  var FLAG_TABLE = {
    "Afghanistan":"af", "Albania":"al", "Algeria":"dz", "Angola":"ao", "Antarctica":"aq",
    "Argentina":"ar", "Armenia":"am", "Australia":"au", "Austria":"at", "Azerbaijan":"az",
    "Bangladesh":"bd", "Belarus":"by", "Belgium":"be", "Belize":"bz", "Benin":"bj",
    "Bhutan":"bt", "Bolivia":"bo", "Bosnia and Herzegovina":"ba", "Botswana":"bw", "Brazil":"br",
    "Brunei":"bn", "Bulgaria":"bg", "Burkina Faso":"bf", "Burundi":"bi", "Cambodia":"kh",
    "Cameroon":"cm", "Canada":"ca", "Central African Republic":"cf", "Chad":"td", "Chile":"cl",
    "China":"cn", "Colombia":"co", "Costa Rica":"cr", "Croatia":"hr", "Cuba":"cu",
    "Cyprus":"cy", "Czech Republic":"cz", "Democratic Republic of the Congo":"cd", "Denmark":"dk", "Djibouti":"dj",
    "Dominican Republic":"do", "East Timor":"tl", "Ecuador":"ec", "Egypt":"eg", "Egypt / African Union":"eg+african-union",
    "El Salvador":"sv", "Equatorial Guinea":"gq", "Eritrea":"er", "Estonia":"ee", "Eswatini":"sz",
    "Ethiopia":"et", "Falkland Islands":"fk", "Fiji":"fj", "Finland":"fi", "France":"fr",
    "France / Europe":"fr+eu", "France / Germany":"fr+de", "French Guiana":"gf", "French Southern and Antarctic Lands":"tf", "Gabon":"ga",
    "Georgia":"ge", "Germany":"de", "Germany / United States":"de+us", "Ghana":"gh", "Great Britain":"gb",
    "Greece":"gr", "Greenland":"gl", "Guatemala":"gt", "Guinea":"gn", "Guinea-Bissau":"gw",
    "Guyana":"gy", "Haiti":"ht", "Honduras":"hn", "Hungary":"hu", "Iceland":"is",
    "India":"in", "Indonesia":"id", "International / Pacific Ocean":"globe", "International waters":"globe", "Iran":"ir",
    "Iraq":"iq", "Ireland":"ie", "Israel":"il", "Italy":"it", "Ivory Coast":"ci",
    "Jamaica":"jm", "Japan":"jp", "Jordan":"jo", "Kazakhstan":"kz", "Kazakhstan (leased by Russia)":"kz",
    "Kenya":"ke", "Kosovo":"globe", "Kuwait":"kw", "Kyrgyzstan":"kg", "Laos":"la",
    "Latvia":"lv", "Lebanon":"lb", "Lesotho":"ls", "Liberia":"lr", "Libya":"ly",
    "Lithuania":"lt", "Luxembourg":"lu", "Madagascar":"mg", "Malawi":"mw", "Malaysia":"my",
    "Mali":"ml", "Marshall Islands":"mh", "Mauritania":"mr", "Mexico":"mx", "Moldova":"md",
    "Mongolia":"mn", "Montenegro":"me", "Morocco":"ma", "Mozambique":"mz", "Myanmar":"mm",
    "Namibia":"na", "Nepal":"np", "Netherlands":"nl", "New Caledonia":"nc", "New Zealand":"nz",
    "New Zealand / Netherlands":"nz+nl", "Nicaragua":"ni", "Niger":"ne", "Nigeria":"ng", "North Korea":"kp",
    "North Macedonia":"mk", "Northern Cyprus":"globe", "Norway":"no", "Oman":"om", "Pakistan":"pk",
    "Palestine":"ps", "Panama":"pa", "Papua New Guinea":"pg", "Paraguay":"py", "People's Republic of China":"cn",
    "Peru":"pe", "Philippines":"ph", "Poland":"pl", "Portugal":"pt", "Puerto Rico":"pr",
    "Qatar":"qa", "Republic of China":"tw", "Republic of the Congo":"cg", "Romania":"ro", "Russia":"ru",
    "Russian Federation":"ru", "Rwanda":"rw", "Saudi Arabia":"sa", "Senegal":"sn", "Serbia":"rs",
    "Sierra Leone":"sl", "Slovakia":"sk", "Slovenia":"si", "Solomon Islands":"sb", "Somalia":"so",
    "Somaliland":"globe", "South Africa":"za", "South Korea":"kr", "South Sudan":"ss", "Spain":"es",
    "Sri Lanka":"lk", "Sudan":"sd", "Suriname":"sr", "Sweden":"se", "Sweden / Netherlands":"se+nl",
    "Switzerland":"ch", "Syria":"sy", "Taiwan":"tw", "Tajikistan":"tj", "Tanzania":"tz",
    "Thailand":"th", "The Bahamas":"bs", "The Gambia":"gm", "Togo":"tg", "Trinidad and Tobago":"tt",
    "Tunisia":"tn", "Turkey":"tr", "Turkish Republic of Northern Cyprus":"globe", "Turkmenistan":"tm", "T\u00fcrkiye":"tr",
    "UAE":"ae", "UK":"gb", "USA":"us", "Uganda":"ug", "Ukraine":"ua",
    "United Arab Emirates":"ae", "United Kingdom":"gb", "United States":"us", "United States (coastal waters)":"us", "United States / New Zealand":"us+nz",
    "United States of America":"us", "Uruguay":"uy", "Uzbekistan":"uz", "Vanuatu":"vu", "Venezuela":"ve",
    "Vietnam":"vn", "Western Sahara":"eh", "Yemen":"ye", "Zambia":"zm", "Zimbabwe":"zw"
  };
  var FLAG_TABLE_LC = (function () {
    var m = {};
    for (var k in FLAG_TABLE) if (Object.prototype.hasOwnProperty.call(FLAG_TABLE, k)) m[k.toLowerCase()] = FLAG_TABLE[k];
    return m;
  })();
  // Whitelist of codes whose SVG exists in assets/img/flags/ (prevents any 404 for -99 / missing).
  var FLAG_CODES = {"ae":1,"af":1,"african-union":1,"al":1,"am":1,"ao":1,"aq":1,"ar":1,"at":1,"au":1,"az":1,"ba":1,"bd":1,"be":1,"bf":1,"bg":1,"bh":1,"bi":1,"bj":1,"bn":1,"bo":1,"br":1,"bs":1,"bt":1,"bw":1,"by":1,"bz":1,"ca":1,"cd":1,"cf":1,"cg":1,"ch":1,"ci":1,"cl":1,"cm":1,"cn":1,"co":1,"cr":1,"cu":1,"cy":1,"cz":1,"de":1,"dj":1,"dk":1,"do":1,"dz":1,"ec":1,"ee":1,"eg":1,"eh":1,"er":1,"es":1,"et":1,"eu":1,"fi":1,"fj":1,"fk":1,"fr":1,"ga":1,"gb":1,"ge":1,"gf":1,"gh":1,"gl":1,"globe":1,"gm":1,"gn":1,"gq":1,"gr":1,"gt":1,"gw":1,"gy":1,"hk":1,"hn":1,"hr":1,"ht":1,"hu":1,"id":1,"ie":1,"il":1,"in":1,"iq":1,"ir":1,"is":1,"it":1,"jm":1,"jo":1,"jp":1,"ke":1,"kg":1,"kh":1,"kp":1,"kr":1,"kw":1,"kz":1,"la":1,"lb":1,"lk":1,"lr":1,"ls":1,"lt":1,"lu":1,"lv":1,"ly":1,"ma":1,"mc":1,"md":1,"me":1,"mg":1,"mh":1,"mk":1,"ml":1,"mm":1,"mn":1,"mr":1,"mt":1,"mw":1,"mx":1,"my":1,"mz":1,"na":1,"nc":1,"ne":1,"ng":1,"ni":1,"nl":1,"no":1,"np":1,"nz":1,"om":1,"pa":1,"pe":1,"pg":1,"ph":1,"pk":1,"pl":1,"pr":1,"ps":1,"pt":1,"py":1,"qa":1,"ro":1,"rs":1,"ru":1,"rw":1,"sa":1,"sb":1,"sd":1,"se":1,"sg":1,"si":1,"sk":1,"sl":1,"sn":1,"so":1,"sr":1,"ss":1,"sv":1,"sy":1,"sz":1,"td":1,"tf":1,"tg":1,"th":1,"tj":1,"tl":1,"tm":1,"tn":1,"tr":1,"tt":1,"tw":1,"tz":1,"ua":1,"ug":1,"un":1,"us":1,"uy":1,"uz":1,"ve":1,"vn":1,"vu":1,"ye":1,"za":1,"zm":1,"zw":1};
  // Chain: 1) valid ISO-2 -> 2) exact / case-insensitive name table -> 3) neutral globe.svg fallback
  function flagCodesFor(cEn, iso) {
    if (iso) {
      var c = String(iso).trim().toLowerCase();
      if (c !== "globe" && FLAG_CODES[c]) return [c];
    }
    var key = typeof cEn === "string" ? cEn.trim() : "";
    var v = FLAG_TABLE[key] || FLAG_TABLE_LC[key.toLowerCase()];
    if (!v) {
      if (key && typeof console !== "undefined" && console.debug) console.debug("[flag] no mapping for country:", key);
      return ["globe"];
    }
    return v === "globe" ? ["globe"] : v.split("+");
  }

  function renderCountryProfile(p) {
    countryProfileDeferredTabs = Object.create(null);
    var isFa = (typeof LANG !== "undefined" && LANG === "fa");
    var isAr = (typeof LANG !== "undefined" && LANG === "ar");
    var tr = function (fa, en, ar) { return isFa ? fa : (isAr ? ar : en); };

    var cEn = p.country_en || (p.o ? p.o.country_en || p.o.country : null) || p.country || "Iran";
    var cIso = p.country_iso || (p.o ? p.o.country_iso : null) || null;
    // Keep the source/canonical Persian value for record matching, but use the
    // requested Persian display label for the country dossier heading.
    var cFaMatch = p.country_fa || (p.o ? p.o.country_fa : null) || countryOf(cEn) || cEn;
    var isOccupiedPalestineDisplay = countryNameKey(cEn) === "israel" ||
      String(cIso || "").trim().toUpperCase() === "IL" ||
      String(cIso || "").trim().toUpperCase() === "ISR";
    var cFa = isOccupiedPalestineDisplay ? "فلسطین اشغالی" : cFaMatch;
    var cAr = isOccupiedPalestineDisplay ? "فلسطين المحتلة" :
      (p.country_ar || (p.o ? p.o.country_ar : null) || countryNameAr(cEn, cIso) || cEn);
    var cEnDisplay = isOccupiedPalestineDisplay ? "Occupied Palestine" : cEn;
    // Keep canonical cEn for matching and filtering; use display labels only in the UI.
    var countryEnglishSubtitle = (isFa && isOccupiedPalestineDisplay) ? "" : cEnDisplay;

    // First-click source is a compact, local projection of the original dossiers.
    // If unavailable, fall back to the original data and original loading path.
    var fast = (typeof countryProfileFastData !== 'undefined') && countryProfileFastData;
    var allCompanies = fast ? fast.companies : ((typeof DATA !== "undefined") ? canonicalCompanyRecords() : []);
    var allSites = fast ? fast.sites : ((typeof DATA !== "undefined" && Array.isArray(DATA.sites)) ? DATA.sites : []);
    var allRecoveries = fast ? fast.recoveries : ((typeof DATA !== "undefined" && Array.isArray(DATA.recoveries)) ? DATA.recoveries : []);

    // Keep the country dossier aligned with the same 14 selectable map categories.
    // Company roles are counted per category for the breakdown, but unique IDs are
    // counted only once in the headline total.
    var categoryDefs = [
      { key: "launch", kind: "company", icon: "🚀", color: "#10b981" },
      { key: "propulsion", kind: "company", icon: "⚙️", color: "#f59e0b" },
      { key: "satmaker", kind: "company", icon: "🛰️", color: "#a78bfa" },
      { key: "components", kind: "company", icon: "🧩", color: "#60a5fa" },
      { key: "payloads", kind: "company", icon: "📡", color: "#f472b6" },
      { key: "ground_services", kind: "company", icon: "🔗", color: "#22c55e" },
      { key: "inspace_services", kind: "company", icon: "🛠️", color: "#38bdf8" },
      { key: "agency", kind: "company", icon: "🏛️", color: "#0ea5e9" },
      { key: "university_space", kind: "company", icon: "🎓", color: "#e879f9" },
      { key: "site", kind: "site", icon: "🚀", color: "#ef4444" },
      { key: "recovery", kind: "recovery", icon: "🛬", color: "#2dd4bf" },
      { key: "test_facility", kind: "company", icon: "🧪", color: "#f97316" },
      { key: "ground_station", kind: "company", icon: "📡", color: "#14b8a6" },
      { key: "mission_control", kind: "company", icon: "🎛️", color: "#64748b" },
      { key: "military", kind: "company", icon: "🛡️", color: "#84a03a" }
    ];
    var companyCategoryKeys = categoryDefs.filter(function (d) { return d.kind === "company"; }).map(function (d) { return d.key; });
    var categoryItems = Object.create(null);
    companyCategoryKeys.forEach(function (key) {
      categoryItems[key] = allCompanies.filter(function (c) {
        return isEntityInCountry(c, cEn, cFaMatch) && companyBelongsToCategory(c, key);
      });
      categoryItems[key].sort(function (a, b) {
        return (name(a) || a.id || "").localeCompare(name(b) || b.id || "");
      });
    });
    var siteItems = allSites.filter(function (s) { return isEntityInCountry(s, cEn, cFaMatch); });
    siteItems.sort(function (a, b) { return (name(a) || a.id || "").localeCompare(name(b) || b.id || ""); });
    var recoveryItems = allRecoveries.filter(function (s) { return isEntityInCountry(s, cEn, cFaMatch); });
    recoveryItems.sort(function (a, b) { return (name(a) || a.id || "").localeCompare(name(b) || b.id || ""); });

    var uniqueCompanyIds = Object.create(null);
    companyCategoryKeys.forEach(function (key) {
      (categoryItems[key] || []).forEach(function (item) { uniqueCompanyIds[String(item.id)] = true; });
    });
    var totalRecords = Object.keys(uniqueCompanyIds).length + siteItems.length + recoveryItems.length;
    // K3: the fast country projection is a *partial sector index*, not a
    // national census. Do not show the tab until there are enough indexed
    // entities in multiple categories and the projection has loaded.
    if (window.RASPEHR_DOSSIER_ANALYSIS && typeof window.RASPEHR_DOSSIER_ANALYSIS.setCountryContext === 'function') {
      window.RASPEHR_DOSSIER_ANALYSIS.setCountryContext({
        ready:!!fast, partial:!fast || (countryProfileFallbackResolved && !countryProfileFallbackReady),
        unique:totalRecords, sites:siteItems.length, recoveries:recoveryItems.length,
        categories:categoryDefs.map(function(def){return {
          key:def.key,count:categoryItems[def.key] ? categoryItems[def.key].length :
            (def.kind==='site'?siteItems.length:def.kind==='recovery'?recoveryItems.length:0),
          fa:layerName(def.key,false),en:def.key,ar:def.key
        };})
      });
    }

    function itemsFor(def) {
      if (def.kind === "site") return siteItems;
      if (def.kind === "recovery") return recoveryItems;
      return categoryItems[def.key] || [];
    }
    function tabToken(key) {
      return key.split("_").map(function (part) { return part.charAt(0).toUpperCase() + part.slice(1); }).join("");
    }
    function cityText(item) {
      if (isFa) return item.city_fa || item.location_fa || item.loc_fa || item.city || item.location || item.loc || "—";
      if (isAr) return item.city_ar || item.location_ar || item.loc_ar || item.city || item.location || item.loc || item.city_fa || "—";
      return item.city || item.location || item.loc || item.city_fa || "—";
    }
    function typeText(item, def) {
      var candidates = isFa ? [item.org_type_fa, item.maker_class_fa, item.specialty_fa, item.propulsion_category_fa, item.recovery_type_fa] :
        (isAr ? [item.org_type_ar, item.maker_class_ar, item.specialty_ar, item.propulsion_category_ar, item.recovery_type_ar] :
          [item.org_type_en, item.maker_class_en, item.specialty_en, item.propulsion_category_en, item.recovery_type_en]);
      for (var i = 0; i < candidates.length; i++) if (candidates[i]) return candidates[i];
      if (def.kind === "site") {
        if (item.status === "active") return tr("فعال", "Active", "نشط");
        if (item.status === "under_construction") return tr("در دست ساخت", "Under construction", "قيد الإنشاء");
        if (item.status === "dormant") return tr("راکد", "Dormant", "خامل");
        return tr("غیرفعال / تاریخی", "Inactive / historical", "غير نشط / تاريخي");
      }
      return layerName(def.key, false);
    }
    function emptyText(def) {
      return tr(
        "در داده‌های فعلی، رکوردی از این دسته به این کشور نسبت داده نشده است.",
        "No record in this category is currently assigned to this country in the dataset.",
        "لا يوجد حالياً سجل من هذه الفئة منسوب إلى هذه الدولة في مجموعة البيانات."
      );
    }
    function renderEntityCard(item, def) {
      var isInfrastructure = def.kind === "site" || def.kind === "recovery";
      var iconData = fallbackLogoDataUri(def.icon, def.color);
      var logoSrc = !isInfrastructure ? (item.logo_data || item.logo || iconData) : iconData;
      var itemName = name(item) || item.en || item.fa || item.id || "—";
      var location = cityText(item);
      var description = desc(item);
      if (!description && item.orbita_verified_profile && item.orbita_verified_profile.summary) {
        var summary = item.orbita_verified_profile.summary;
        description = summary[LANG] || summary.en || summary.fa || "";
      }
      var tag = typeText(item, def);
      var links = extractEntityLinks(item);
      var lat = Number(item.lat), lon = Number(item.lon);
      var hasCoords = item.lat != null && item.lon != null && Number.isFinite(lat) && Number.isFinite(lon);
      var detailKind = def.key;
      var html = '<article class="country-profile-card" style="--country-category-color:' + esc(def.color) + '">';
      html += '<div class="country-profile-card-head"><div class="country-profile-identity">';
      var logoBg = item.logo_bg === "light" ? "#fff" : "#000";
      html += '<img class="country-profile-logo" style="background:' + logoBg + ';" src="' + esc(logoSrc) + '" alt="' + esc(itemName) + '"' +
        ((!isInfrastructure && (item.logo_data || item.logo)) ? logoZoomAttrs(itemName) : '') +
        ' loading="lazy" decoding="async"' + (!isInfrastructure ? fallbackImageErrorAttribute(iconData) : '') + ' />';
      html += '<div class="country-profile-identity-copy"><bdi class="country-profile-name">' + esc(itemName) + '</bdi>';
      html += '<span class="country-profile-location">📍 ' + esc(location) + '</span></div></div>';
      html += '<span class="country-profile-tag"><bdi>' + esc(tag) + '</bdi></span></div>';
      if (description) html += '<p class="country-profile-description">' + esc(description) + '</p>';
      if (links.webUrl || links.linkedinUrl) {
        html += '<div class="country-profile-links">';
        if (links.webUrl) html += '<a href="' + esc(links.webUrl) + '" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();">🌐 ' + esc(isAr ? "الموقع الرسمي" : (isFa ? "وب‌سایت رسمی" : "Website")) + ' ↗</a>';
        if (links.linkedinUrl) html += '<a href="' + esc(links.linkedinUrl) + '" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();">💼 LinkedIn ↗</a>';
        html += '</div>';
      }
      html += '<div class="country-profile-actions">';
      if (hasCoords) html += '<button type="button" class="btn btn-sm country-btn-fly" onclick="flyToCoords(' + lat + ',' + lon + ',8)">📍 ' + tr("مشاهده روی نقشه", "View on map", "عرض على الخريطة") + '</button>';
      html += '<button type="button" class="btn btn-sm country-btn-detail" onclick="openDetailById(\'' + esc(item.id) + '\',\'' + esc(detailKind) + '\')">📖 ' + tr("بازکردن شناسنامه", "Open profile", "فتح الملف") + '</button>';
      html += '</div></article>';
      return html;
    }

    var h = "";
    var flagCodes = flagCodesFor(cEn, cIso);
    var flagTitle = isFa ? cFa : (isAr ? cAr : cEnDisplay);
    var flagAlt = tr("پرچم " + cFa, "Flag of " + cEnDisplay, "علم " + cAr);
    // Wrapped in a fixed 48x48 box (same slot size as every other dossier logo on the
    // site) rather than sized on the <img> itself - see the FLAGS PASS 3 comment on
    // .d-flag-box in app.css for why that matters on mobile.
    var flagEl;
    if (flagCodes.length === 1 && flagCodes[0] !== "globe") {
      flagEl = '<div class="d-flag-box"><img class="d-flag" src="assets/img/flags/' + flagCodes[0] + '.svg" alt="' + esc(flagAlt) + '" title="' + esc(flagTitle) + '" decoding="async"></div>';
    } else if (flagCodes.length === 2) {
      flagEl = '<div class="d-flag-box"><span class="d-flagset" role="img" aria-label="' + esc(flagAlt) + '" title="' + esc(flagTitle) + '">' +
        '<img class="d-flag d-flag--a" src="assets/img/flags/' + flagCodes[0] + '.svg" alt="" decoding="async">' +
        '<img class="d-flag d-flag--b" src="assets/img/flags/' + flagCodes[1] + '.svg" alt="" decoding="async"></span></div>';
    } else {
      flagEl = '<div class="d-flag-box d-flag-box--plain"><img class="d-flag d-flag--globe" src="assets/img/flags/globe.svg" alt="' + esc(flagTitle) + '" title="' + esc(flagTitle) + '" decoding="async"></div>';
    }

    // The flag box + title copy are nested one level inside a flex wrapper (the exact
    // same two-level structure the company/agency dossier header already uses for its
    // logo box) rather than being direct .d-head children. The mobile stylesheet has a
    // rule that forces any *direct* .d-head > div:first-child to max-width:100% (meant
    // for a flexible text column) - with the flag box nested one level deeper instead,
    // that rule only ever reaches the harmless outer wrapper and never the fixed-size
    // 48x48 flag box itself.
    h += '<div class="d-head country-profile-head">' +
      '<div style="display:flex; gap:10px; align-items:center; flex:1; min-width:0;">' + flagEl + '<div class="country-profile-head-copy">' +
      '<div class="d-kicker">' + tr("شناسنامه جامع فضایی کشور", "National Space Dossier", "ملف الدولة الفضائي") + '</div>' +
      '<h2 class="d-title">' + esc(isFa ? cFa : (isAr ? cAr : cEnDisplay)) + '</h2>' +
      (countryEnglishSubtitle ? '<div class="d-sub">' + esc(countryEnglishSubtitle) + '</div>' : '') + '</div></div>' +
      '<span class="badge-gov country-profile-total">' + ((!!fast || countryProfileFallbackResolved) ? (isFa ? (totalRecords + (countryProfileFallbackResolved && !countryProfileFallbackReady && !fast ? " رکورد قابل نمایش (ناقص)" : " رکورد ثبت‌شده")) : (isAr ? (totalRecords + (countryProfileFallbackResolved && !countryProfileFallbackReady && !fast ? " سجل متاح (غير مكتمل)" : " سجل مسجل")) : (totalRecords + (countryProfileFallbackResolved && !countryProfileFallbackReady && !fast ? " Available Records (partial)" : " Registered Records")))) : tr("در حال محاسبه…", "Calculating…", "جارٍ الحساب…")) + '</span></div>';

    // Package A: reuse the already-counted, canonical country entries. No new
    // country dataset or eager full-dossier fetch is required by the dashboard.
    if (window.RASPEHR_COUNTRY_DASHBOARD && typeof window.RASPEHR_COUNTRY_DASHBOARD.render === "function") {
      h += window.RASPEHR_COUNTRY_DASHBOARD.render({
        lang: LANG,
        country: {en:cEn,fa:cFaMatch,display:isFa?cFa:(isAr?cAr:cEnDisplay)},
        ready: !!fast || countryProfileFallbackResolved,
        partial: !fast && countryProfileFallbackResolved && !countryProfileFallbackReady,
        unique: totalRecords,
        companies: Object.keys(uniqueCompanyIds).length,
        sites: siteItems.length,
        recoveries: recoveryItems.length,
        categories: categoryDefs.map(function (def) { return {
          key: def.key, label: layerName(def.key, false), icon: def.icon,
          color: def.color, count: itemsFor(def).length
        }; })
      });
    } else {
      // Safe fallback if the lightweight dashboard asset is not yet available.
    h += '<section class="country-profile-summary" aria-label="' + tr("خلاصه دسته‌های فضایی کشور", "Country space-category summary", "ملخص فئات الفضاء في الدولة") + '">';
    h += '<div class="country-profile-summary-title">📊 ' + tr("توزیع رکوردهای ثبت‌شده در ۱۴ دسته", "Registered records across 14 categories", "توزيع السجلات المسجلة عبر 14 فئة") + '</div>';
    h += '<div class="country-profile-summary-grid">';
    categoryDefs.forEach(function (def) {
      var count = itemsFor(def).length;
      h += '<div class="country-profile-summary-item" style="--country-category-color:' + esc(def.color) + '">' +
        '<span class="country-profile-summary-icon" aria-hidden="true">' + def.icon + '</span>' +
        '<strong>' + esc(count) + '</strong><span>' + esc(layerName(def.key, false)) + '</span></div>';
    });
    h += '</div></section>';
    }

    h += '<nav class="site-tabs country-profile-tabs" role="tablist" aria-label="' + tr("دسته‌های شناسنامه کشور", "Country dossier categories", "فئات ملف الدولة") + '">';
    categoryDefs.forEach(function (def, index) {
      var tabId = "cCategory" + tabToken(def.key);
      h += '<button type="button" class="site-tab-btn country-profile-tab' + (index === 0 ? ' active' : '') + '" role="tab" aria-selected="' + (index === 0 ? 'true' : 'false') + '" aria-controls="compTab' + tabId + '" onclick="switchCompTab(\'' + tabId + '\',this)">' +
        '<span aria-hidden="true">' + def.icon + '</span> ' + esc(layerName(def.key, false)) + ' <span class="country-profile-tab-count">(' + itemsFor(def).length + ')</span></button>';
    });
    h += '</nav>';

    categoryDefs.forEach(function (def, index) {
      var tabId = "cCategory" + tabToken(def.key);
      var items = itemsFor(def);
      h += '<section id="compTabcCategory' + tabToken(def.key) + '" class="site-tab-content country-profile-panel' + (index === 0 ? ' active' : '') + '" role="tabpanel"' + (index === 0 ? '' : ' style="display:none;"') + '>';
      if (items.length) {
        h += '<div class="country-profile-card-list">';
        if (index === 0) {
          items.forEach(function (item) { h += renderEntityCard(item, def); });
        } else {
          countryProfileDeferredTabs[tabId] = {items:items,def:def,render:renderEntityCard};
        }
        h += '</div>';
      } else {
        h += '<div class="country-profile-empty">' + esc(emptyText(def)) + '</div>';
      }
      h += '</section>';
    });
    return h;
  }
  window.isEntityInCountry = isEntityInCountry;
  window.getCountryAtLngLat = getCountryAtLngLat;
  window.renderCompanyDetail = renderCompanyDetail;
  window.renderCountryProfile = renderCountryProfile;
  window.bindCountryItemClicks = function() {};


  // ---- Agency profile standard v1 (data/agency_profiles_v1.json) ----
  var AGP_CACHE = null;
  function loadAgencyProfiles() {
    if (!AGP_CACHE) {
      AGP_CACHE = fetch("data/agency_profiles_v1.json?_t=20261224-v66", { cache: "no-cache" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    }
    return AGP_CACHE;
  }
  function agpHtml(pr, meta, lang) {
    var isFa = lang === "fa";
    function T3(fa, en, ar) { return lang === "fa" ? fa : lang === "ar" ? ar : en; }
    function pick(o) { return o ? (o[lang] || o.en || o.fa) : ""; }
    function sfx(o, k) { return o ? (o[k + "_" + lang] || o[k + "_en"] || o[k + "_fa"] || o[k]) : ""; }
    function fd(x) { x = String(x == null ? "" : x); return isFa ? x.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".charAt(d); }) : x; }
    function box(title, inner) { return inner ? '<section class="agp-sec"><h4>' + esc(title) + "</h4>" + inner + "</section>" : ""; }
    function lab(arr) { return arr ? (lang === "fa" ? arr[0] : lang === "ar" ? (arr[2] || arr[1]) : arr[1]) : ""; }
    var CUR = { INR: ["روپیهٔ هند", "INR", "روبية هندية"], EUR: ["یورو", "EUR", "يورو"], USD: ["دلار آمریکا", "USD", "دولار أمريكي"], CNY: ["یوان", "CNY", "يوان"], KRW: ["وون کره", "KRW", "وون كوري"], CAD: ["دلار کانادا", "CAD", "دولار كندي"] };
    var caps = pr.capabilities || {}, b = [];
    if (caps.independent_launch) b.push(T3("پرتاب مستقل", "Independent launch", "إطلاق مستقل"));
    if (caps.satellite_operation) b.push(T3("بهره‌برداری ماهواره", "Satellite operator", "مشغّل أقمار"));
    if (caps.crewed) b.push(T3("پرواز سرنشین‌دار", "Crewed flight", "رحلات مأهولة"));
    if (caps.office_or_institute) b.push(T3("دفتر یا اداره", "Office / department", "مكتب أو إدارة"));
    var et = meta.entity_types && meta.entity_types[pr.entity_type];
    if (et) b.unshift(lab(et));
    var id = pr.identity || {}, unk = T3("اعلام نشده", "Not announced", "غير معلن");
    var P = [];
    var s = "";
    if (b.length) s += '<div class="agp-badges">' + b.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</div>";
    s += '<div class="grid2">';
    s += cell(T3("سال تأسیس", "Founded", "سنة التأسيس"), id.founded ? fd(id.founded) : unk);
    s += cell(T3("مقر", "Headquarters", "المقر"), sfx(id, "hq_city") || unk);
    s += cell(T3("نهاد بالادستی", "Parent body", "الجهة الأعلى"), pick(pr.parent) || unk);
    var hn = id.head ? (id.head["name_" + lang] || id.head.name) : null;
    s += cell(T3("مدیر ارشد", "Head", "رئيس الجهة"), hn || unk);
    var bnote = "";
    if (id.budget) {
      var bu = id.budget.unit === "crore" ? T3("کرور", "crore", "كرور") : id.budget.unit === "million" ? T3("میلیون", "million", "مليون") : T3("میلیارد", "billion", "مليار");
      var cu = CUR[id.budget.currency] ? T3(CUR[id.budget.currency][0], CUR[id.budget.currency][1], CUR[id.budget.currency][2]) : id.budget.currency;
      s += cell(T3("بودجه (سال مالی " + fd(id.budget.fiscal_year) + ")", "Budget (FY " + id.budget.fiscal_year + ")", "الميزانية (السنة المالية " + id.budget.fiscal_year + ")"), fd(id.budget.amount) + " " + bu + " " + cu);
      bnote = sfx(id.budget, "scope");
    }
    s += "</div>";
    if (bnote) s += '<div class="agp-note">' + esc(T3("بودجه: ", "Budget: ", "الميزانية: ") + bnote) + "</div>";
    var fn = sfx(id, "founded_note");
    if (fn) s += '<div class="agp-note">' + esc(fn) + "</div>";
    s += '<p class="agp-intro">' + esc(pick(pr.intro)) + "</p>";
    if (pr.did_you_know) s += box(T3("می‌دانستید؟", "Did you know?", "هل تعلم؟"), "<p>" + esc(pick(pr.did_you_know)) + "</p>");
    P.push([T3("خلاصه", "Summary", "ملخص"), s]);
    var hs = "";
    if (pr.history) hs += box(T3("تاریخچه", "History", "نبذة تاريخية"), "<p>" + esc(pick(pr.history)) + "</p>");
    if (pr.roles) hs += box(T3("نقش‌ها", "Roles", "الأدوار"), "<ul>" + (pr.roles[lang] || pr.roles.en).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>");
    if (pr.timeline && pr.timeline.length) hs += box(T3("خط زمانی", "Timeline", "الخط الزمني"), pr.timeline.map(function (e) {
      return '<div class="agp-tl"><b><bdi>' + esc(fd(e.year)) + "</bdi></b> " + esc(e[lang] || e.en) + "</div>"; }).join(""));
    if (hs) P.push([T3("تاریخچه", "History", "التاريخ"), hs]);
    var as = "";
    if (pr.fleet && pr.fleet.length) as += box(T3("ناوگان ماهواره‌ای (ثبت‌شده در اسناد)", "Fleet (documented)", "الأسطول (الموثّق)"), '<div class="agp-fleet">' + pr.fleet.map(function (f) {
      return '<div class="agp-card"><b>' + esc(sfx(f, "name")) + "</b><small>" + esc(fd(f.year) + " · " + (f.orbit || "")) + "</small><span>" + esc(sfx(f, "role")) + "</span></div>"; }).join("") + "</div>");
    if (pr.centres && pr.centres.length) as += box(T3("مراکز و مؤسسات", "Centres", "المراكز والمؤسسات"), "<ul>" + pr.centres.map(function (c) { return "<li>" + esc(sfx(c, "name")) + "</li>"; }).join("") + "</ul>");
    if (pr.facilities && pr.facilities.length) as += box(T3("زیرساخت‌ها روی نقشه", "Facilities on the map", "المنشآت على الخريطة"), '<div class="agp-links">' + pr.facilities.map(function (sid) {
      var st = (DATA.sites || []).find(function (x) { return x.id === sid; });
      if (!st) return "";
      var sn = lang === "fa" ? (st.fa || st.en) : lang === "ar" ? (st.ar || st.en || st.fa) : (st.en || st.fa);
      return '<button type="button" onclick="openDetailById(\'' + esc(sid) + '\',\'site\')">' + esc(sn) + "</button>"; }).join("") + "</div>");
    if (as) P.push([T3("مراکز و ناوگان", "Assets", "المراكز والأسطول"), as]);
    var qs = "";
    if (pr.faq && pr.faq.length) qs += box(T3("پرسش‌های پرتکرار", "FAQ", "أسئلة شائعة"), pr.faq.map(function (q) {
      return "<details><summary>" + esc(q["q_" + lang] || q.q_en) + "</summary><p>" + esc(q["a_" + lang] || q.a_en) + "</p></details>"; }).join(""));
    if (pr.related && pr.related.length) {
      var rl = pr.related.map(function (rid) {
        var c = (DATA.companies || []).find(function (x) { return x.id === rid; });
        return c ? '<button type="button" onclick="openDetailById(\'' + esc(rid) + '\',\'company\')">' + esc(name(c)) + "</button>" : ""; }).join("");
      if (rl) qs += box(T3("نهادهای مرتبط", "Related bodies", "جهات ذات صلة"), '<div class="agp-links">' + rl + "</div>");
    }
    if (qs) P.push([(pr.faq && pr.faq.length) ? T3("پرسش و ارتباط", "FAQ & links", "أسئلة وروابط") : T3("نهادهای مرتبط", "Related", "ذات صلة"), qs]);
    var ss = "";
    if (pr.sources && pr.sources.length) ss += box(T3("منابع و پیوندهای رسمی", "Sources & official links", "المصادر والروابط الرسمية"), '<ol class="agp-src">' + pr.sources.map(function (x) {
      var lv = meta.source_levels && meta.source_levels[x.level];
      return '<li><a href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer">' + esc(x.title) + "</a>" +
        (lv ? " <em>" + esc(lab(lv)) + "</em>" : "") + (x.accessed ? " <small>" + esc(fd(x.accessed)) + "</small>" : "") + "</li>"; }).join("") + "</ol>");
    ss += '<div class="agp-note">' + T3("آخرین بررسی: ", "Last verified: ", "آخر تحقق: ") + "<bdi>" + esc(fd(pr.verified_on || "")) + "</bdi></div>";
    P.push([T3("منابع", "Sources", "المصادر"), ss]);
    var h = '<div class="agp">';
    if (P.length > 1) {
      h += '<div class="agp-tabs" role="tablist">' + P.map(function (x, i) {
        return '<button type="button" role="tab" class="agp-tab' + (i ? "" : " on") + '" aria-selected="' + (i ? "false" : "true") + '" onclick="agpTab(this,' + i + ')">' + esc(x[0]) + "</button>"; }).join("") + "</div>";
    }
    h += P.map(function (x, i) { return '<div class="agp-panel' + (i ? "" : " on") + '" role="tabpanel">' + x[1] + "</div>"; }).join("");
    return h + "</div>";
  }
  window.agpTab = function (btn, i) {
    var root = btn.closest(".agp"); if (!root) return;
    root.querySelectorAll(".agp-tab").forEach(function (t, k) { var on = k === i; t.classList.toggle("on", on); t.setAttribute("aria-selected", on ? "true" : "false"); });
    root.querySelectorAll(".agp-panel").forEach(function (p, k) { p.classList.toggle("on", k === i); });
    if (btn.scrollIntoView) btn.scrollIntoView({ block: "nearest", inline: "center" });
  };
  function agpMount(id, lang, tries) {
    loadAgencyProfiles().then(function (data) {
      if (!data || !data.profiles || !data.profiles[id]) return;
      var slot = document.querySelector('[data-agprofile="' + id + '"]');
      if (!slot) { if ((tries || 0) < 20) setTimeout(function () { agpMount(id, lang, (tries || 0) + 1); }, 60); return; }
      var legacy = document.getElementById("agLegacyDesc"); if (legacy) legacy.style.display = "none";
      slot.innerHTML = agpHtml(data.profiles[id], data.meta || {}, lang);
    });
  }


  // ---- Launch-company profile standard v1 (data/launch_profiles_v1.json) ----
  var LP_CACHE = null, LP_CMP = [];
  function loadLaunchProfiles() {
    if (!LP_CACHE) {
      LP_CACHE = fetch("data/launch_profiles_v1.json?_t=20261224-v66", { cache: "no-cache" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    }
    return LP_CACHE;
  }
  function lpHtml(pid, pr, meta, lang, all) {
    var isFa = lang === "fa";
    function T3(fa, en, ar) { return lang === "fa" ? fa : lang === "ar" ? ar : en; }
    function pick(o) { return o ? (o[lang] || o.en || o.fa || "") : ""; }
    function sfx(o, k) { return o ? (o[k + "_" + lang] || o[k + "_en"] || o[k + "_fa"] || "") : ""; }
    function fd(x) { x = String(x == null ? "" : x); return isFa ? x.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".charAt(d); }) : x; }
    function nf(n) { if (n == null) return ""; try { return fd(Number(n).toLocaleString(isFa ? "en-US" : lang === "ar" ? "en-US" : "en-US")); } catch (e) { return fd(n); } }
    var GL = {}; (meta.glossary || []).forEach(function (g) { GL[g.k] = g[lang] || g.en; });
    var GLRE = (meta.glossary || []).length ? new RegExp("\\b(" + meta.glossary.map(function (g) { return g.k.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&"); }).join("|") + ")\\b", "g") : null;
    function tx(s) {
      var e = esc(s == null ? "" : String(s));
      if (isFa || lang === "ar") e = e.replace(/\d/g, function (d) { return isFa ? "۰۱۲۳۴۵۶۷۸۹".charAt(d) : d; });
      return GLRE ? e.replace(GLRE, function (m) { return GL[m] ? '<abbr class="lp-gl" tabindex="0" title="' + esc(GL[m]) + '">' + m + "</abbr>" : m; }) : e;
    }
    function lab(o) { return o ? pick(o) : ""; }
    var unk = T3("منتشرنشده", "Not published", "غير منشور");
    function box(title, inner, cls) { return inner ? '<section class="agp-sec ' + (cls || "") + '"><h4>' + esc(title) + "</h4>" + inner + "</section>" : ""; }
    function srcMap() { var m = {}; (pr.sources || []).forEach(function (s, i) { m[s.id] = { s: s, n: i + 1 }; }); return m; }
    var SM = srcMap();
    function cite(ids) {
      if (!ids || !ids.length) return "";
      return '<sup class="lp-cite">' + ids.map(function (i) { return SM[i] ? '<a href="#" onclick="lpGoSrc(this,' + SM[i].n + ');return false">' + fd(SM[i].n) + "</a>" : ""; }).join("") + "</sup>";
    }
    function ageDays(dt) { var t = Date.parse(dt); return isNaN(t) ? 0 : Math.floor((Date.now() - t) / 864e5); }
    var stale = (meta.stale_after_days || 90);
    function fresh(sec) {
      var dt = (pr.section_dates || {})[sec]; if (!dt) return "";
      var a = ageDays(dt), old = a > stale;
      return '<span class="lp-fresh' + (old ? " old" : "") + '">' + esc(old ? T3("نیازمند بازبینی", "Needs re-verification", "يحتاج مراجعة") : T3("بررسی‌شده", "Verified", "تم التحقق")) + " · <bdi>" + esc(fd(dt)) + "</bdi></span>";
    }
    function head(title, sec) { return '<div class="lp-h"><b>' + esc(title) + "</b>" + (sec ? fresh(sec) : "") + "</div>"; }
    function tagSt(map, key) { var m = meta[map] && meta[map][key]; return m ? '<span class="lp-st lp-st-' + esc(key) + '">' + esc(lab(m)) + "</span>" : ""; }
    var id = pr.identity || {}, P = [], s;

    // ---- Summary ----
    s = '<div class="agp-badges">' + [lab(meta.entity_types && meta.entity_types[pr.entity_type]), lab(meta.operator_status && meta.operator_status[pr.operator_status]), tier(pr.tier)].filter(Boolean).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</div>";
    function tier(t) { return t ? T3("سطح ", "Tier ", "المستوى ") + t : ""; }
    s += head(T3("شناسنامه", "Identity", "الهوية"), "identity");
    s += '<div class="grid2">';
    s += cell(T3("سال تأسیس", "Founded", "سنة التأسيس"), id.founded ? fd(id.founded) : unk);
    s += cell(T3("مقر", "Headquarters", "المقر"), sfx(id, "hq_city") || unk);
    var hn = id.head ? (id.head["name_" + lang] || id.head.name_en) : "";
    s += cell(T3("مدیر ارشد", "Head", "رئيس الجهة"), hn ? hn + (id.head.role ? " (" + pick(id.head.role) + ")" : "") : unk);
    if (id.employees) s += cell(T3("کارکنان", "Employees", "الموظفون"), (id.employees.approx ? "≈ " : "") + nf(id.employees.value) + " · " + fd(id.employees.as_of));
    if (id.listing) s += cell(T3("بورس", "Listing", "الإدراج"), id.listing.exchange ? id.listing.exchange + " " + (id.listing.ticker || "") + " · " + fd(id.listing.since || "") : pick(id.listing.status));
    s += "</div>";
    var fn = sfx(id, "founded_note"); if (fn) s += '<div class="agp-note">' + tx(fn) + "</div>";
    s += '<p class="agp-intro">' + tx(pick(pr.intro)) + "</p>";
    s += '<div class="lp-next" data-lpnext="' + esc(pid) + '"></div>';
    if (pr.history) s += box(T3("تاریخچه", "History", "نبذة تاريخية"), "<p>" + tx(pick(pr.history)) + "</p>");
    if (pr.did_you_know) s += box(T3("می‌دانستید؟", "Did you know?", "هل تعلم؟"), "<p>" + tx(pick(pr.did_you_know)) + "</p>");
    if (pr.sites && pr.sites.length) {
      var sl = pr.sites.map(function (sid) {
        var st = (DATA.sites || []).find(function (x) { return x.id === sid; }); if (!st) return "";
        var sn = lang === "fa" ? (st.fa || st.en) : lang === "ar" ? (st.ar || st.en || st.fa) : (st.en || st.fa);
        return '<button type="button" onclick="openDetailById(\'' + esc(sid) + '\',\'site\')">📍 ' + esc(sn) + "</button>"; }).join("");
      s += box(T3("پایگاه‌های پرتاب روی نقشه", "Launch sites on the map", "مواقع الإطلاق على الخريطة"), '<div class="agp-links">' + sl + "</div>");
    }
    P.push([T3("خلاصه", "Summary", "ملخص"), s]);

    // ---- Fleet ----
    function specRows(v) {
      var sp = v.specs || {}, r = [];
      function row(k, val) { r.push("<tr><th>" + esc(k) + "</th><td>" + (val == null || val === "" ? '<i class="lp-na">' + esc(unk) + "</i>" : val) + "</td></tr>"); }
      row(T3("مرحله‌ها", "Stages", "المراحل"), sp.stages == null ? null : fd(sp.stages));
      row(T3("ارتفاع", "Height", "الارتفاع"), sp.height_m == null ? null : "<bdi>" + fd(sp.height_m) + " m</bdi>");
      row(T3("قطر", "Diameter", "القطر"), sp.diameter_m == null ? null : "<bdi>" + fd(sp.diameter_m) + " m</bdi>");
      row(T3("جرم برخاست", "Liftoff mass", "كتلة الإقلاع"), sp.liftoff_mass_kg == null ? null : "<bdi>" + nf(sp.liftoff_mass_kg) + " kg</bdi>");
      row(T3("پیشران", "Propellant", "الوقود"), sp.propellant ? tx(pick(sp.propellant)) : null);
      var en = (sp.engines || []).map(function (e) {
        var th = [e.thrust_kn_sl != null ? fd(e.thrust_kn_sl) + " kN (SL)" : "", e.thrust_kn_vac != null ? fd(e.thrust_kn_vac) + " kN (vac)" : ""].filter(Boolean).join(" · ");
        return "<div><b><bdi>" + esc(e.name) + "</bdi></b> · " + esc(T3("مرحلهٔ ", "stage ", "المرحلة ") + fd(e.stage)) + (e.count != null ? " · ×" + fd(e.count) : "") + (th ? " · <bdi>" + th + "</bdi>" : "") + (e.note ? '<br><small>' + tx(pick(e.note)) + "</small>" : "") + "</div>"; }).join("");
      row(T3("موتورها", "Engines", "المحركات"), en || null);
      var pl = (sp.payload || []).map(function (x) {
        var md = x.mode === "expendable" ? T3("مصرف‌شونده", "expendable", "يُستهلك") : x.mode === "reusable_downrange" ? T3("با فرود پایین‌دست", "downrange recovery", "استرجاع في اتجاه الرياح") : x.mode === "rtls" ? T3("بازگشت به پایگاه", "RTLS", "عودة للموقع") : T3("اعلام‌شده", "advertised", "معلن");
        return "<div><b>" + tx(x.orbit) + "</b> " + (x.kg != null ? "<bdi>" + nf(x.kg) + " kg</bdi>" : esc(unk)) + " · " + esc(md) + (x.ref ? " · <small>" + tx(pick(x.ref)) + "</small>" : "") + "</div>"; }).join("");
      row(T3("ظرفیت محموله", "Payload", "الحمولة"), pl || null);
      row(T3("استفادهٔ مجدد", "Reusability", "إعادة الاستخدام"), sp.reusability ? tx(pick(sp.reusability)) : null);
      return "<table class='lp-spec'>" + r.join("") + "</table>";
    }
    function vcard(v, ownerId, ownerName) {
      var ff = v.first_flight || {}, on = LP_CMP.some(function (c) { return c.p === ownerId && c.v === v.id; });
      var h = '<div class="lp-veh" id="lpv-' + esc(ownerId + "-" + v.id) + '"><div class="lp-vh"><b><bdi>' + esc(v.name) + "</bdi></b>" + tagSt("vehicle_status", v.status) + "</div>";
      h += '<div class="lp-vs">' + tx(pick(v.class)) + (ff.date || ff.year ? " · " + T3("نخستین پرواز: ", "First flight: ", "أول رحلة: ") + "<bdi>" + esc(fd(ff.date || ff.year)) + "</bdi>" : "") + "</div>";
      if (ff.kind) h += '<div class="lp-vs">' + tx(pick(ff.kind)) + "</div>";
      h += "<p>" + tx(pick(v.intro || v.summary)) + "</p>";
      h += '<details class="lp-det"><summary>' + esc(T3("جدول مشخصات فنی", "Technical specifications", "المواصفات التقنية")) + "</summary>" + specRows(v) +
        '<div class="lp-ss">' + tagSt("spec_status", v.spec_status) + cite(v.spec_src) + "</div>" + (v.spec_note ? '<div class="agp-note">' + tx(pick(v.spec_note)) + "</div>" : "") + "</details>";
      if (v.flights) h += '<div class="lp-fl"><b>' + esc(T3("پروازها", "Flights", "الرحلات")) + "</b> " + (v.flights.total != null ? "<bdi>" + fd(v.flights.total) + "</bdi>" : esc(unk)) +
        (v.flights.failure != null ? " · " + esc(T3("ناموفق ", "failures ", "فاشلة ")) + "<bdi>" + fd(v.flights.failure) + "</bdi>" : "") + " · <small>" + esc(T3("تا ", "as of ", "حتى ")) + "<bdi>" + esc(fd(v.flights.as_of)) + "</bdi></small><div class='agp-note'>" + tx(pick(v.flights.scope)) + cite(v.flights.src) + "</div></div>";
      h += '<button type="button" class="lp-cmpb' + (on ? " on" : "") + '" onclick="lpCmp(\'' + esc(ownerId) + "','" + esc(v.id) + "',this)\">" + esc(on ? T3("حذف از مقایسه", "Remove from compare", "إزالة من المقارنة") : T3("افزودن به مقایسه", "Add to compare", "أضف للمقارنة")) + "</button></div>";
      return h;
    }
    s = head(T3("ناوگان پرتاب", "Launch fleet", "أسطول الإطلاق"), "vehicles");
    s += '<div class="lp-cmpbox" id="lpCmpBox"></div>';
    s += (pr.vehicles || []).map(function (v) { return vcard(v, pid, pr.name); }).join("");
    P.push([T3("ناوگان", "Fleet", "الأسطول"), s]);

    // ---- Stats ----
    var st = pr.stats || {};
    s = head(T3("آمار عملکرد", "Performance statistics", "إحصاءات الأداء"), "stats");
    s += '<div class="grid2">' + cell(T3("تاریخ آمار", "As of", "حتى تاريخ"), fd(st.as_of || "")) +
      cell(T3("تلاش‌ها", "Attempts", "المحاولات"), st.total_attempts == null ? unk : fd(st.total_attempts)) +
      cell(T3("ناموفق", "Failures", "الفاشلة"), st.failures == null ? unk : fd(st.failures)) +
      cell(T3("نرخ موفقیت", "Success rate", "نسبة النجاح"), st.success_rate ? fd(st.success_rate.value) + "%" : unk);
    if (st.last) s += cell(T3("آخرین پرتاب", "Last launch", "آخر إطلاق"), st.last.name + " · " + fd(st.last.date));
    s += "</div>";
    if (st.success_rate && st.success_rate.basis) s += '<div class="agp-note">' + tx(pick(st.success_rate.basis)) + "</div>";
    s += '<div class="agp-note">' + tx(pick(st.scope)) + "</div>";
    if (st.by_year && st.by_year.length) {
      var mx = Math.max.apply(null, st.by_year.map(function (y) { return y.launches; })) || 1;
      s += box(T3("پرتاب در هر سال", "Launches per year", "الإطلاقات في السنة"), st.by_year.map(function (y) {
        return '<div class="lp-bar"><span><bdi>' + esc(fd(y.year)) + '</bdi></span><i style="width:' + Math.max(4, Math.round(y.launches / mx * 100)) + '%"></i><em><bdi>' + fd(y.launches) + "</bdi>" + cite([y.src]) + "</em></div>"; }).join(""));
    }
    if (pr.anomalies && pr.anomalies.length) s += box(T3("ناکامی‌ها و رخدادهای غیرعادی", "Failures and anomalies", "الإخفاقات والحوادث"), pr.anomalies.map(function (a) {
      return '<div class="agp-tl"><b><bdi>' + esc(fd(a.date)) + "</bdi></b> " + tx(pick(a.summary)) + cite(a.src) + "</div>"; }).join(""));
    if (st.conflicts && st.conflicts.length) s += box(T3("اختلاف منابع", "Source conflicts", "تضارب المصادر"), "<ul>" + st.conflicts.map(function (c) { return "<li>" + tx(pick(c)) + "</li>"; }).join("") + "</ul>", "lp-warn");
    P.push([T3("آمار", "Stats", "الإحصاءات"), s]);

    // ---- History (two tracks) ----
    function tl(track) {
      return (pr.timeline || []).filter(function (e) { return e.track === track; }).sort(function (a, b) { return (a.year * 10000 + (a.month || 0) * 100 + (a.day || 0)) - (b.year * 10000 + (b.month || 0) * 100 + (b.day || 0)); }).map(function (e) {
        var d = fd(e.year) + (e.month ? "/" + fd(e.month) : "") + (e.day ? "/" + fd(e.day) : "");
        var cat = meta.timeline_categories && meta.timeline_categories[e.category];
        return '<div class="agp-tl"><b><bdi>' + esc(d) + "</bdi></b> " + (e.first ? '<span class="lp-first" title="' + esc(T3("نخستین", "A first", "أول مرة")) + '">★</span> ' : "") + tx(e[lang] || e.en) + (cat ? ' <small class="lp-cat">' + esc(lab(cat)) + "</small>" : "") + cite(e.src) + "</div>"; }).join("");
    }
    s = head(T3("خط زمانی", "Timeline", "الخط الزمني"), "timeline");
    s += box(T3("مسیر سازمانی و تجاری", "Organisational track", "المسار التنظيمي والتجاري"), tl("org"));
    s += box(T3("مسیر فنی و عملیاتی", "Technical and operational track", "المسار التقني والتشغيلي"), tl("tech"));
    P.push([T3("تاریخچه", "History", "التاريخ"), s]);

    // ---- Network ----
    s = head(T3("شبکهٔ روابط", "Relationship network", "شبكة العلاقات"), "network");
    var byRole = {}; (pr.network || []).forEach(function (n) { (byRole[n.role] = byRole[n.role] || []).push(n); });
    Object.keys(byRole).forEach(function (r) {
      s += box(lab(meta.relation_roles && meta.relation_roles[r]) || r, byRole[r].map(function (n) {
        var c = n.company_id && (DATA.companies || []).find(function (x) { return x.id === n.company_id; });
        var nm = sfx(n, "org");
        return '<div class="lp-rel"><b>' + (c ? '<a href="#" onclick="openDetailById(\'' + esc(n.company_id) + "','company');return false\">" + esc(nm) + "</a>" : esc(nm)) + "</b>" +
          (n.status ? ' <small class="lp-cat">' + esc(n.status) + "</small>" : "") + (n.project ? "<div><small>" + tx(pick(n.project)) + (n.from ? " · " + fd(n.from) + (n.to ? "–" + fd(n.to) : "") : "") + "</small></div>" : "") + "<p>" + tx(pick(n.desc)) + cite(n.src) + "</p></div>"; }).join(""));
    });
    P.push([T3("شبکه", "Network", "الشبكة"), s]);

    // ---- Services ----
    var sv = pr.services || {};
    s = head(T3("خدمات و مالی", "Services and finance", "الخدمات والمال"), "services");
    s += box(T3("نحوهٔ رزرو پرتاب", "How to book a launch", "كيفية حجز إطلاق"), sv.booking ? "<p>" + tx(pick(sv.booking)) + "</p>" : '<p class="lp-na">' + tx(pick(sv.booking_note) || unk) + "</p>");
    s += box(T3("قیمت منتشرشده", "Published price", "السعر المنشور"), '<p class="lp-na">' + tx(pick(sv.pricing_note) || unk) + "</p>");
    if (sv.finance) s += box(T3("مالکیت و مالی", "Ownership and finance", "الملكية والمال"), "<p>" + tx(pick(sv.finance.ownership)) + "</p>" + (sv.finance.snapshot ? "<p>" + tx(pick(sv.finance.snapshot)) + cite(sv.finance.src) + "</p>" : ""));
    s += box(T3("مجوزها و مقررات", "Licences and regulation", "التراخيص واللوائح"), (sv.licences && sv.licences.length) ? "<ul>" + sv.licences.map(function (l) { return "<li>" + tx(pick(l)) + "</li>"; }).join("") + "</ul>" : '<p class="lp-na">' + tx(pick(sv.licences_note) || unk) + "</p>");
    P.push([T3("خدمات", "Services", "الخدمات"), s]);

    // ---- FAQ, related, changes, sources ----
    s = "";
    if (pr.faq && pr.faq.length) s += box(T3("پرسش‌های پرتکرار", "FAQ", "أسئلة شائعة"), pr.faq.map(function (q) { return "<details><summary>" + esc(q["q_" + lang] || q.q_en) + "</summary><p>" + tx(q["a_" + lang] || q.a_en) + "</p></details>"; }).join(""));
    if (pr.related && pr.related.length) {
      var rl = pr.related.map(function (rid) { var c = (DATA.companies || []).find(function (x) { return x.id === rid; }); return c ? '<button type="button" onclick="openDetailById(\'' + esc(rid) + '\',\'company\')">' + esc(name(c)) + "</button>" : ""; }).join("");
      if (rl) s += box(T3("نهادهای مرتبط", "Related", "جهات ذات صلة"), '<div class="agp-links">' + rl + "</div>");
    }
    if (pr.changes && pr.changes.length) s += box(T3("تغییرات اخیر", "Recent changes", "آخر التغييرات"), pr.changes.map(function (c) { return '<div class="agp-tl"><b><bdi>' + esc(fd(c.date)) + "</bdi></b> " + esc(c[lang] || c.en) + "</div>"; }).join(""));
    s += box(T3("منابع", "Sources", "المصادر"), '<ol class="agp-src lp-src">' + (pr.sources || []).map(function (x) {
      var lv = meta.source_levels && meta.source_levels[x.level];
      return '<li id="lps-' + esc(pid) + "-" + esc(x.id) + '"><a href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer">' + esc(x.title) + "</a>" + (lv ? " <em>" + esc(lab(lv)) + "</em>" : "") + (x.accessed ? " <small>" + esc(fd(x.accessed)) + "</small>" : "") + (x.note ? '<div class="agp-note">' + esc(x.note) + "</div>" : "") + "</li>"; }).join("") + "</ol>");
    s += '<div class="agp-note">' + esc(T3("آخرین بررسی: ", "Last verified: ", "آخر تحقق: ")) + "<bdi>" + esc(fd(pr.verified_on || "")) + "</bdi></div>";
    P.push([T3("پرسش و منابع", "FAQ & sources", "أسئلة ومصادر"), s]);

    var h = '<div class="agp lp" data-lpid="' + esc(pid) + '">';
    h += '<div class="agp-tabs" role="tablist">' + P.map(function (x, i) { return '<button type="button" role="tab" class="agp-tab' + (i ? "" : " on") + '" aria-selected="' + (i ? "false" : "true") + '" onclick="agpTab(this,' + i + ')">' + esc(x[0]) + "</button>"; }).join("") + "</div>";
    h += P.map(function (x, i) { return '<div class="agp-panel' + (i ? "" : " on") + '" role="tabpanel">' + x[1] + "</div>"; }).join("");
    return h + "</div>";
  }
  function esc2(x) { return esc(x == null ? "" : x); }
  window.lpGoSrc = function (a, n) {
    var root = a.closest(".agp"); if (!root) return;
    var tabs = root.querySelectorAll(".agp-tab"); if (tabs.length) window.agpTab(tabs[tabs.length - 1], tabs.length - 1);
    var li = root.querySelectorAll(".lp-src li")[n - 1]; if (li) { li.scrollIntoView({ block: "center" }); li.classList.add("lp-hl"); setTimeout(function () { li.classList.remove("lp-hl"); }, 1800); }
  };
  window.lpCmp = function (pid, vid, btn) {
    var i = -1; LP_CMP.forEach(function (c, k) { if (c.p === pid && c.v === vid) i = k; });
    if (i >= 0) LP_CMP.splice(i, 1); else { if (LP_CMP.length >= 2) LP_CMP.shift(); LP_CMP.push({ p: pid, v: vid }); }
    var root = btn.closest(".lp"); lpRenderCmp(root);
  };
  function lpRenderCmp(root) {
    if (!root) return;
    loadLaunchProfiles().then(function (data) {
      if (!data) return;
      var lang = LANG, isFa = lang === "fa";
      function T3(fa, en, ar) { return lang === "fa" ? fa : lang === "ar" ? ar : en; }
      function pick(o) { return o ? (o[lang] || o.en || o.fa || "") : ""; }
      function fd(x) { x = String(x == null ? "" : x); return isFa ? x.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".charAt(d); }) : x; }
      var unk = T3("منتشرنشده", "Not published", "غير منشور");
      root.querySelectorAll(".lp-cmpb").forEach(function (b) {
        var m = /lpCmp\('([^']+)','([^']+)'/.exec(b.getAttribute("onclick") || ""), on = m && LP_CMP.some(function (c) { return c.p === m[1] && c.v === m[2]; });
        b.classList.toggle("on", !!on); b.textContent = on ? T3("حذف از مقایسه", "Remove from compare", "إزالة من المقارنة") : T3("افزودن به مقایسه", "Add to compare", "أضف للمقارنة");
      });
      var box = root.querySelector("#lpCmpBox"); if (!box) return;
      if (!LP_CMP.length) { box.innerHTML = ""; return; }
      var V = LP_CMP.map(function (c) { var p = data.profiles[c.p]; var v = p && p.vehicles.find(function (x) { return x.id === c.v; }); return v ? { v: v, p: p } : null; }).filter(Boolean);
      if (V.length < 2) { box.innerHTML = '<div class="agp-note">' + esc(T3("یک پرتابگر دیگر برای مقایسه انتخاب کنید (از ناوگان همین شرکت یا شرکت دیگر).", "Pick a second vehicle to compare (from this or another company).", "اختر مُطلقًا ثانيًا للمقارنة (من هذه الشركة أو غيرها).")) + "</div>"; return; }
      function cellv(f) { return V.map(function (x) { var r = f(x.v.specs || {}, x.v); return "<td>" + (r == null || r === "" ? '<i class="lp-na">' + esc(unk) + "</i>" : r) + "</td>"; }).join(""); }
      function row(k, f) { return "<tr><th>" + esc(k) + "</th>" + cellv(f) + "</tr>"; }
      var t = '<div class="lp-cmp"><table><thead><tr><th></th>' + V.map(function (x) { return "<th><bdi>" + esc(x.v.name) + "</bdi><small>" + esc(x.p.identity.hq_city_en || "") + "</small></th>"; }).join("") + "</tr></thead><tbody>" +
        row(T3("وضعیت", "Status", "الحالة"), function (s, v) { return esc(pick(data.meta.vehicle_status[v.status])); }) +
        row(T3("مرحله‌ها", "Stages", "المراحل"), function (s) { return s.stages == null ? null : fd(s.stages); }) +
        row(T3("ارتفاع (m)", "Height (m)", "الارتفاع (م)"), function (s) { return s.height_m == null ? null : fd(s.height_m); }) +
        row(T3("قطر (m)", "Diameter (m)", "القطر (م)"), function (s) { return s.diameter_m == null ? null : fd(s.diameter_m); }) +
        row(T3("جرم برخاست (kg)", "Liftoff mass (kg)", "كتلة الإقلاع (كغ)"), function (s) { return s.liftoff_mass_kg == null ? null : fd(Number(s.liftoff_mass_kg).toLocaleString("en-US")); }) +
        row(T3("ظرفیت LEO (kg)", "LEO payload (kg)", "حمولة LEO (كغ)"), function (s) { var p = (s.payload || []).filter(function (x) { return x.kg != null; }); return p.length ? p.map(function (x) { return fd(Number(x.kg).toLocaleString("en-US")) + " (" + esc(x.mode === "expendable" ? T3("مصرف‌شونده", "expendable", "يُستهلك") : x.mode === "reusable_downrange" ? T3("با فرود پایین‌دست", "downrange recovery", "استرجاع في اتجاه الرياح") : x.mode === "rtls" ? T3("بازگشت به پایگاه", "RTLS", "عودة للموقع") : T3("اعلام‌شده", "advertised", "معلن")) + ")"; }).join("<br>") : null; }) +
        row(T3("وضعیت مشخصات", "Spec status", "حالة المواصفات"), function (s, v) { return esc(pick(data.meta.spec_status[v.spec_status])); }) +
        "</tbody></table><div class='agp-note'>" + esc(T3("اعداد بدون برچسب «تأییدشده با سند رسمی» از منابع ثانویه‌اند و مقایسهٔ مستقیم ظرفیت‌ها بدون در نظر گرفتن مدار مرجع گمراه‌کننده است.", "Figures not marked as officially confirmed come from secondary sources, and comparing payloads without the reference orbit can mislead.", "الأرقام غير المؤكدة رسميًا من مصادر ثانوية، ومقارنة الحمولات دون المدار المرجعي قد تضلل.")) + "</div></div>";
      box.innerHTML = t;
    });
  }
  function lpNext(root, pr) {
    var el = root.querySelector("[data-lpnext]"); if (!el) return;
    var K = window.KEYBAN_EVENTS, lang = LANG;
    function T3(fa, en, ar) { return lang === "fa" ? fa : lang === "ar" ? ar : en; }
    function fd(x) { x = String(x); return lang === "fa" ? x.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".charAt(d); }) : x; }
    var ev = (K && K.state && K.state.events) || [];
    var m = (pr.events_match || []).map(function (x) { return x.toLowerCase(); });
    var now = Date.now(), up = ev.filter(function (e) { return e.kind === "launch" && e.net && e.net > now - 3600e3 && m.some(function (k) { return String(e.prov || "").toLowerCase().indexOf(k) >= 0; }); }).sort(function (a, b) { return a.net - b.net; }).slice(0, 3);
    var rec = ev.filter(function (e) { return e.kind === "launch" && e.net && e.net <= now && m.some(function (k) { return String(e.prov || "").toLowerCase().indexOf(k) >= 0; }); }).sort(function (a, b) { return b.net - a.net; }).slice(0, 2);
    function line(e, past) {
      var d = new Date(e.net), ds = d.toISOString().slice(0, 16).replace("T", " ") + " UTC";
      var cd = "";
      if (!past) { var s = Math.floor((e.net - now) / 1000), dd = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60); cd = (s < 0 ? "" : " · " + fd(dd + "d " + hh + "h " + mm + "m")); }
      return '<div class="lp-ev"><b><bdi>' + esc(e.name || e.rocketEn || "") + "</bdi></b><small><bdi>" + esc(fd(ds)) + "</bdi>" + cd + "</small></div>";
    }
    if (!up.length && !rec.length) { el.innerHTML = ""; return; }
    el.innerHTML = '<section class="agp-sec"><h4>' + esc(T3("پرتاب‌های پیش‌رو و اخیر این شرکت", "This company's next and recent launches", "الإطلاقات القادمة والأخيرة للشركة")) + "</h4>" +
      up.map(function (e) { return line(e, false); }).join("") + rec.map(function (e) { return line(e, true); }).join("") +
      '<button type="button" class="lp-evb" onclick="window.KEYBAN_EVENTS&&KEYBAN_EVENTS.open()">' + esc(T3("باز کردن مرکز رویدادها", "Open events centre", "فتح مركز الأحداث")) + "</button></section>";
  }
  function lpMount(id, lang, tries) {
    loadLaunchProfiles().then(function (data) {
      if (!data || !data.profiles || !data.profiles[id]) return;
      var slot = document.querySelector('[data-lprofile="' + id + '"]');
      if (!slot) { if ((tries || 0) < 20) setTimeout(function () { lpMount(id, lang, (tries || 0) + 1); }, 60); return; }
      var par = slot.parentNode, pr = data.profiles[id];
      Array.prototype.forEach.call(par.querySelectorAll(".d-desc"), function (n) { n.style.display = "none"; });
      var ov = par.querySelector("#compTabOverview");
      if (ov) {
        Array.prototype.forEach.call(ov.children, function (n) { n.style.display = "none"; });
        ov.appendChild(slot);
        ov.style.display = "block"; ov.classList.add("active");
      }
      Array.prototype.forEach.call(par.querySelectorAll(".site-tabs .site-tab-btn"), function (b) {
        var oc = b.getAttribute("onclick") || "";
        if (/'(vehicles|timeline)'/.test(oc)) b.style.display = "none";
        else if (/'overview'/.test(oc)) b.textContent = lang === "fa" ? "شناسنامه و نقش محوری" : lang === "ar" ? "الملف التعريفي والدور الرئيس" : "Overview & Core Role";
      });
      var kk = par.querySelector(".d-kicker"); if (kk) kk.textContent = t("cat_launch");
      slot.innerHTML = lpHtml(id, pr, data.meta || {}, lang, data);
      var root = slot.querySelector(".lp"); lpRenderCmp(root); lpNext(root, pr);
    });
  }
  function lpSiteMount(sid, lang, tries) {
    loadLaunchProfiles().then(function (data) {
      if (!data) return;
      var slot = document.querySelector('[data-lpsite="' + sid + '"]'); if (!slot) { if ((tries || 0) < 20) setTimeout(function () { lpSiteMount(sid, lang, (tries || 0) + 1); }, 60); return; }
      var out = [];
      Object.keys(data.profiles).forEach(function (pid) { var p = data.profiles[pid]; if ((p.sites || []).indexOf(sid) < 0) return;
        var c = (DATA.companies || []).find(function (x) { return x.id === pid; });
        out.push('<button type="button" onclick="openDetailById(\'' + esc(pid) + '\',\'company\')">🚀 ' + esc(c ? name(c) : pid) + "</button>"); });
      if (!out.length) { slot.style.display = "none"; return; }
      var T = lang === "fa" ? "شرکت‌های پرتاب این پایگاه" : lang === "ar" ? "شركات الإطلاق في هذا الموقع" : "Launch companies at this site";
      slot.innerHTML = '<section class="agp-sec"><h4>' + esc(T) + '</h4><div class="agp-links">' + out.join("") + "</div></section>";
    });
  }
  function renderCompanyDetail(p) {
    var o = p.o || p, h = renderCompanyDetailCore(p);
    if (typeof h === "string" && o.id && (p.cat === "launch" || o.cat === "launch" || p.kind === "launch")) {
      h += '<div data-lprofile="' + esc(o.id) + '"></div>';
      setTimeout(function () { lpMount(o.id, LANG, 0); }, 0);
    }
    if (typeof h === "string" && o.id && (o.__mp_sub || p.cat === "satmaker" || p.cat === "components" || o.cat === "satmaker" || o.cat === "components" || (window.KEYBAN_MP_EXTRA && window.KEYBAN_MP_EXTRA[o.id])) && window.KEYBAN_MP) {
      h += '<div data-mprofile="' + esc(o.id) + '"></div>';
      setTimeout(function () { window.KEYBAN_MP.mount(o.id, LANG, 0); }, 0);
    }
    return h;
  }

  function renderAgencyDetail(p) {
    if (LANG === "ar") return renderAgencyCompanyArabic(p);
    var o = p.o || p, h = "";
    var isFa = (typeof LANG !== "undefined" && LANG === "fa");

    var orgTypeStr = isFa ? (o.org_type_fa || "سازمان فضایی / نهاد دولتی") : (o.org_type_en || o.org_type || "Space organization");

    // Logo with graceful SVG fallback
    var defaultLogoSvg = fallbackLogoDataUri("🏛️", "#38bdf8");
    var logoSrc = o.logo_data || o.logo || defaultLogoSvg;
    var hasRealLogo = !!(o.logo_data || o.logo);

    // Header
    h += '<div class="d-head" style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-inline-end: 35px;">';
    h += '<div style="display:flex; gap:10px; align-items:center; flex:1;">';
    h += '<div style="width:48px; height:48px; border-radius:8px; background:#000; border:1px solid var(--line); display:flex; align-items:center; justify-content:center; flex:0 0 auto; overflow:hidden; padding:2px;">';
    h += '<img src="' + esc(logoSrc) + '" alt="' + esc(name(o)) + '"' + (hasRealLogo ? logoZoomAttrs(name(o)) : '') + fallbackImageErrorAttribute(defaultLogoSvg) + ' style="max-width:100%; max-height:100%; object-fit:contain;" />';
    h += '</div>';
    h += '<div><div class="d-kicker">' + esc(t("cat_agency")) + '</div>';
    h += '<h2 class="d-title d-title-company" style="margin:0;" title="' + esc(name(o)) + '">' + esc(name(o)) + '</h2></div></div>';
    h += '<span class="badge-gov" style="padding:3px 10px; border-radius:12px; font-size:10.5px; font-weight:bold; white-space:nowrap;">' + esc(orgTypeStr) + '</span>';
    h += '</div>';

    h += '<div class="d-sub" style="margin-top:4px;">' + esc(isFa ? (o.en || o.fa) : (o.fa || o.en)) + '</div>';
    h += '<div id="agLegacyDesc" class="d-desc" style="margin-top:6px; line-height:1.6;">' + esc(desc(o)) + '</div>';

    // 3 Tabs
    h += '<div class="site-tabs" style="margin-top:10px;">';
    h += '<button class="site-tab-btn active" onclick="switchCompTab(\'overview\', this)">' + (isFa ? "شناسنامه و نقش محوری" : "Overview & Core Role") + '</button>';
    h += '<button class="site-tab-btn" onclick="switchCompTab(\'products\', this)">' + (isFa ? "برنامه‌ها و خدمات" : "Programs & Services") + '</button>';
    h += '<button class="site-tab-btn" onclick="switchCompTab(\'timeline\', this)">' + (isFa ? "سیر تاریخی و شبکه" : "Timeline & Network") + '</button>';
    h += '</div>';

    // TAB 1: OVERVIEW & CORE FLAGSHIPS
    h += '<div id="compTabOverview" class="site-tab-content active" style="display:block;">';
    if (o.id) { h += '<div data-agprofile="' + esc(o.id) + '"></div>'; setTimeout(function () { agpMount(o.id, isFa ? "fa" : "en", 0); }, 0); }
    
    // Executive 6-Grid Box
    h += '<div class="grid2" style="margin-top:8px;">';
    h += cell(isFa ? "سال تأسیس" : "Founded", o.founded || "—");
    h += cell(isFa ? "مقر اصلی" : "Headquarters", isFa ? (o.city_fa || o.city) : (o.city || o.city_fa));
    h += cell(t("country"), isFa ? (o.country_fa || o.country) : (o.country || o.country_fa));
    h += cell(isFa ? "حوزه‌های فعالیت" : "Sectors", isFa ? (o.sectors_fa || "هوافضا و علوم فضایی") : (o.sectors_en || "Aerospace & Space Science"), true);
    h += cell(isFa ? "نوع نهاد" : "Org Type", orgTypeStr, true);
    h += cell(isFa ? "سطح فعالیت" : "Scope", isFa ? "ملی و بین‌المللی" : "Global / National", true);
    h += '</div>';

    var coordNote = isFa ? (o.coordinates_note_fa || "") : (o.coordinates_note_en || "");
    var coordSourceUrl = o.coordinate_source_url || "";
    var coordSourceIsOsm = /openstreetmap\.org/i.test(coordSourceUrl);
    if (coordNote || coordSourceUrl) {
      h += '<div style="background:rgba(56, 189, 248, 0.08); border:1px solid rgba(56, 189, 248, 0.22); border-radius:6px; padding:8px 10px; margin-top:7px; font-size:10px; line-height:1.55;">';
      if (coordNote) h += '<b style="color:var(--accent-tx);">' + (isFa ? "دقت و مبنای موقعیت:" : "Location accuracy:") + '</b> ' + esc(coordNote);
      if (coordSourceUrl) h += '<div style="margin-top:3px;"><a href="' + esc(coordSourceUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent-tx);">' + (isFa ? "منبع مختصات" : "Coordinate source") + ' ↗</a></div>';
      if (coordSourceIsOsm) h += '<div style="font-size:9px; color:var(--muted); margin-top:2px;">© OpenStreetMap contributors — ODbL 1.0</div>';
      h += '</div>';
    }

    // SECTION 1: PRIMARY ROLE / SERVICE CARD
    var flagProdName = isFa ? (o.flagship_product_fa || o.flagship_product) : (o.flagship_product_en || o.flagship_product);
    var flagProdStatus = isFa ? (o.flagship_prod_status_fa || "نامشخص") : (o.flagship_prod_status_en || "Unspecified");
    var flagProdExpl = isFa ? (o.flagship_prod_expl_fa || o.flagship_prod_expl) : (o.flagship_prod_expl_en || o.flagship_prod_expl);

    if (flagProdName) {
      h += '<div style="background:linear-gradient(135deg, #15263a 0%, #090d16 100%); border:1px solid rgba(245, 158, 11, 0.4); border-radius:8px; padding:12px; margin-top:10px; box-shadow:0 4px 12px rgba(0,0,0,0.3);">';
      h += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">';
      h += '<span style="font-size:12px; font-weight:bold; color:var(--amber);">🏆 ' + (isFa ? "نقش یا خدمت اصلی:" : "Primary Role / Service:") + ' <b><bdi style="color:var(--gold-ink);">' + esc(flagProdName) + '</bdi></b></span>';
      h += '<span class="badge-gov" style="padding:2px 8px; border-radius:10px; font-size:10px; background:rgba(245, 158, 11, 0.2); border:1px solid rgba(245, 158, 11, 0.4); color:var(--amber);">' + esc(flagProdStatus) + '</span>';
      h += '</div>';
      if (flagProdExpl) {
        h += '<div style="font-size:10.5px; color:var(--accent-tx); margin-top:4px; line-height:1.6;">' + esc(flagProdExpl) + '</div>';
      }
      h += '</div>';
    }

    // SECTION 2: MAJOR PROGRAMME CARD
    var flagProgName = isFa ? (o.flagship_program_fa || o.flagship_program) : (o.flagship_program_en || o.flagship_program);
    var flagProgTimeline = isFa ? (o.flagship_prog_timeline_fa || o.flagship_prog_timeline || "") : (o.flagship_prog_timeline_en || o.flagship_prog_timeline || "");
    var flagProgExpl = isFa ? (o.flagship_prog_expl_fa || o.flagship_prog_expl) : (o.flagship_prog_expl_en || o.flagship_prog_expl);

    if (flagProgName) {
      h += '<div style="background:linear-gradient(135deg, #123b3d 0%, #0f1f33 100%); border:1px solid rgba(16, 185, 129, 0.4); border-radius:8px; padding:12px; margin-top:10px; box-shadow:0 4px 12px rgba(0,0,0,0.3);">';
      h += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">';
      h += '<span style="font-size:12px; font-weight:bold; color:#34d399;">🚀 ' + (isFa ? "برنامهٔ محوری:" : "Major Program:") + ' <b><bdi style="color:var(--gold-ink);">' + esc(flagProgName) + '</bdi></b></span>';
      if (flagProgTimeline) h += '<span style="padding:2px 8px; border-radius:10px; font-size:10px; background:rgba(16, 185, 129, 0.2); border:1px solid rgba(16, 185, 129, 0.4); color:#6ee7b7;">' + esc(flagProgTimeline) + '</span>';
      h += '</div>';
      if (flagProgExpl) {
        h += '<div class="dossier-card-copy">' + esc(flagProgExpl) + '</div>';
      }
      h += '</div>';
    }

    // SECTION 3: CONTACT LINKS — only render values explicitly supplied for this organization.
    // Never substitute another agency's website, LinkedIn page, or email when a field is absent.
    var agencyLinks = extractEntityLinks(o);
    var rawWeb = agencyLinks.webUrl;
    var webUrl = rawWeb ? (rawWeb.startsWith("http") ? rawWeb : "https://" + rawWeb) : "";
    var displayWebDomain = webUrl.replace("https://", "").replace("http://", "").replace("www.", "").replace(/\/$/, "");

    var rawLinkedin = o.linkedin || (o.contacts ? o.contacts.linkedin : null);
    var linkedinUrl = rawLinkedin ? (rawLinkedin.startsWith("http") ? rawLinkedin : "https://" + rawLinkedin) : "";
    var displayLinkedin = linkedinUrl.replace("https://", "").replace("http://", "").replace("www.", "").replace(/\/$/, "");

    var emailAddr = o.email || (o.contacts ? o.contacts.email : null) || "";

    if (webUrl || linkedinUrl || emailAddr) {
      h += '<div style="background:linear-gradient(135deg, rgba(15, 31, 51, 0.95) 0%, rgba(9, 13, 22, 0.98) 100%); border:1px solid rgba(56, 189, 248, 0.35); border-radius:8px; padding:12px; margin-top:12px; box-shadow:0 6px 16px rgba(0,0,0,0.4); backdrop-filter:blur(8px);">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--gold-ink); margin-bottom:10px; display:flex; align-items:center; gap:6px; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:6px;">🌐 ' + (isFa ? "درگاه‌های رسمی ارتباطی و وب‌سایت سازمان:" : "Official Communication Channels:") + '</div>';
      h += '<div style="display:flex; flex-direction:column; gap:8px;">';

      // Website Row
      if (webUrl) {
        h += '<div style="display:flex; justify-content:space-between; align-items:center; background:rgba(0,0,0,0.3); padding:8px 12px; border-radius:6px; border:1px solid rgba(16, 185, 129, 0.3);">';
        h += '<span style="font-size:10.5px; color:var(--gold-ink); font-weight:bold;">🌐 ' + (isFa ? "وب‌سایت رسمی:" : "Official Website:") + '</span>';
        h += '<a href="' + esc(webUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--green); font-weight:bold; text-decoration:none; background:rgba(16, 185, 129, 0.15); padding:4px 12px; border-radius:5px; border:1px solid rgba(16, 185, 129, 0.4); font-size:10.5px; font-family:monospace; display:flex; align-items:center; gap:4px;"><bdi>' + esc(displayWebDomain) + '</bdi> ↗</a>';
        h += '</div>';
      }

      // LinkedIn Row
      if (linkedinUrl && linkedinUrl !== "#") {
        h += '<div style="display:flex; justify-content:space-between; align-items:center; background:rgba(0,0,0,0.3); padding:8px 12px; border-radius:6px; border:1px solid rgba(56, 189, 248, 0.3);">';
        h += '<span style="font-size:10.5px; color:var(--gold-ink); font-weight:bold;">💼 ' + (isFa ? "صفحه رسمی لینکدین:" : "Official LinkedIn:") + '</span>';
        h += '<a href="' + esc(linkedinUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent-tx); font-weight:bold; text-decoration:none; background:rgba(56, 189, 248, 0.15); padding:4px 12px; border-radius:5px; border:1px solid rgba(56, 189, 248, 0.4); font-size:10.5px; font-family:monospace; display:flex; align-items:center; gap:4px;"><bdi>' + esc(displayLinkedin) + '</bdi> ↗</a>';
        h += '</div>';
      }

      // Email Row
      if (emailAddr) {
        h += '<div style="display:flex; justify-content:space-between; align-items:center; background:rgba(0,0,0,0.3); padding:8px 12px; border-radius:6px; border:1px solid rgba(245, 158, 11, 0.3);">';
        h += '<span style="font-size:10.5px; color:var(--gold-ink); font-weight:bold;">📧 ' + (isFa ? "پست الکترونیک ارتباطی:" : "Contact Email:") + '</span>';
        h += '<a href="mailto:' + esc(emailAddr) + '" style="color:var(--amber); font-weight:bold; font-size:10.5px; font-family:monospace; background:rgba(245, 158, 11, 0.15); padding:4px 12px; border-radius:5px; border:1px solid rgba(245, 158, 11, 0.4); text-decoration:none;"><bdi>' + esc(emailAddr) + '</bdi></a>';
        h += '</div>';
      }

      h += '</div></div>';
    }

    h += '</div>'; // end TAB 1

    // TAB 2: PRODUCTS & UMBRELLA PROGRAMS
    h += '<div id="compTabProducts" class="site-tab-content" style="display:none;">';
    var pList = o.products_list_bilingual || o.products_list || [];
    var prgList = o.programs_list_bilingual || o.programs_list || [];
    var notMissions = isFa ? (o.notable_missions_detail_fa || o.notable_missions_detail) : (o.notable_missions_detail_en || o.notable_missions_detail);

    // 1. Hardware Products Section
    if (pList.length) {
      h += '<div style="font-size:10.5px; color:var(--muted); margin-bottom:8px;">🛠️ ' + (isFa ? "برای مشاهده مشخصات فنی، کلاس فیزیکی و شرح کاربردی روی هر محصول کلیک کنید:" : "Click on any product to expand physical class, technical specifications & operational role:") + '</div>';
      h += '<div style="display:flex; flex-direction:column; gap:8px; margin-bottom:12px;">';
      
      pList.forEach(function(item, idx) {
        var pName = isFa ? (item.name_fa || item.name) : (item.name_en || item.name);
        var pClass = isFa ? (item.class_fa || item.type_fa || item.type || "پلتفرم مداری بومی") : (item.class_en || item.type_en || item.type || "Indigenous Space Platform");
        var pYear = isFa ? (item.first_flight_fa || item.first_flight || "—") : (item.first_flight_en || item.first_flight || "—");
        var pSt = isFa ? (item.status_fa || item.status || "عملیاتی") : (item.status_en || item.status || "Operational");
        var pSpecs = isFa ? (item.specs_fa || item.specs || "—") : (item.specs_en || item.specs || "—");
        var pRole = isFa ? (item.role_fa || item.role || "—") : (item.role_en || item.role || "—");

        var openAttr = (idx === 0) ? " open" : "";
        h += '<details class="acc" ' + openAttr + ' style="background:linear-gradient(180deg, #0f1f33 0%, #090d16 100%); border:1px solid var(--line); border-radius:8px; overflow:hidden; box-shadow:0 4px 12px rgba(0,0,0,0.3); transition:all 0.2s ease;">';
        
        // Summary Header Bar
        h += '<summary style="padding:10px 12px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; user-select:none; background:rgba(255,255,255,0.03); outline:none;">';
        h += '<div style="font-size:12px; font-weight:bold; color:var(--gold-ink); flex:1; line-height:1.5;">📡 <bdi>' + esc(pName) + '</bdi></div>';
        h += '<span style="color:var(--muted); font-size:10px; opacity:0.8; margin-inline-start:8px;">▼</span>';
        h += '</summary>';

        // Sleek Collapsible Details Body
        h += '<div style="padding:12px; border-top:1px solid rgba(255,255,255,0.08); background:rgba(4,10,18,0.7); color:var(--text); font-size:10.5px; display:flex; flex-direction:column; gap:8px;">';
        
        // Grid
        h += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">';
        h += '<div style="background:rgba(0,0,0,0.3); padding:6px 8px; border-radius:4px; border:1px solid var(--line); grid-column:span 2;"><b>' + (isFa ? "کلاس فیزیکی سامانه:" : "Physical Class:") + '</b> <bdi style="color:var(--accent-tx); font-weight:bold; margin-inline-start:4px;">' + esc(pClass) + '</bdi></div>';
        h += '<div style="background:rgba(0,0,0,0.3); padding:6px 8px; border-radius:4px; border:1px solid var(--line);"><b>' + (isFa ? "وضعیت عملیاتی:" : "Status:") + '</b> <br><bdi style="color:var(--green); font-weight:bold;">' + esc(pSt) + '</bdi></div>';
        h += '<div style="background:rgba(0,0,0,0.3); padding:6px 8px; border-radius:4px; border:1px solid var(--line);"><b>' + (isFa ? "سال ساخت / نخستین پرتاب:" : "First Launch:") + '</b> <br><span style="color:var(--amber); font-weight:bold;"><bdi>' + esc(pYear) + '</bdi></span></div>';
        h += '</div>';

        // Technical Specs Highlight Box
        if (pSpecs && pSpecs !== "—") {
          h += '<div style="background:rgba(16, 185, 129, 0.08); border:1px solid rgba(16, 185, 129, 0.25); padding:8px 10px; border-radius:6px;">';
          h += '<div style="font-size:11px; font-weight:bold; color:var(--green); margin-bottom:3px; display:flex; align-items:center; gap:4px;">⚙️ ' + (isFa ? "مشخصات فنی و پارامترها:" : "Technical Specifications:") + '</div>';
          h += '<div style="font-size:10px; color:var(--accent-tx); line-height:1.5;"><bdi>' + esc(pSpecs) + '</bdi></div>';
          h += '</div>';
        }

        // Operational Role Highlight Box
        if (pRole && pRole !== "—") {
          h += '<div style="background:rgba(15, 31, 51, 0.88); border:1px solid rgba(245, 158, 11, 0.35); border-radius:6px; padding:8px 10px;">';
          h += '<div style="font-size:11px; font-weight:bold; color:var(--amber); margin-bottom:3px; display:flex; align-items:center; gap:4px;">🛠️ ' + (isFa ? "شرح کاربردی و مأموریت مداری:" : "Operational Role & Mission:") + '</div>';
          h += '<div style="font-size:10px; color:var(--text); line-height:1.5;"><bdi>' + esc(pRole) + '</bdi></div>';
          h += '</div>';
        }

        h += '</div>';
        h += '</details>';
      });
      h += '</div>';
    }

    // 2. Umbrella Programs & Constellations Section
    if (prgList.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-bottom:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--amber); margin-bottom:6px;">🚀 ' + (isFa ? "برنامه‌های کلان استراتژیک و منظومه‌ها:" : "Umbrella Programs & Space Constellations:") + '</div>';
      h += '<div style="display:flex; flex-direction:column; gap:6px;">';
      prgList.forEach(function(prg) {
        var prgName = isFa ? (prg.name_fa || prg.name) : (prg.name_en || prg.name);
        var prgAuth = isFa ? (prg.authority_fa || prg.authority) : (prg.authority_en || prg.authority);
        var prgObj = isFa ? (prg.objective_fa || prg.objective) : (prg.objective_en || prg.objective);
        var prgNext = isFa ? (prg.next_step_fa || prg.next_step) : (prg.next_step_en || prg.next_step);

        h += '<div style="background:var(--row2); border-right:3px solid var(--amber); padding:8px 10px; border-radius:6px; font-size:10.5px;">';
        h += '<b style="color:var(--text); font-size:11px;">🌌 <bdi>' + esc(prgName) + '</bdi></b>';
        if (prgObj) h += '<div style="color:var(--text); font-size:10px; margin-top:3px; line-height:1.5;"><b>' + (isFa ? "هدف کلان:" : "Objective:") + '</b> <bdi>' + esc(prgObj) + '</bdi></div>';
        if (prgNext) h += '<div style="color:var(--accent-tx); font-size:10px; margin-top:3px;"><b>' + (isFa ? "گام بعدی:" : "Next Step:") + '</b> <bdi>' + esc(prgNext) + '</bdi></div>';
        h += '</div>';
      });
      h += '</div></div>';
    }

    // 3. Notable Missions Section
    if (notMissions) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--green); margin-bottom:4px;">🎯 ' + (isFa ? "مأموریت‌های برجسته فضایی:" : "Notable Space Missions:") + '</div>';
      h += '<div style="font-size:10.5px; color:var(--text); line-height:1.6;">' + notMissions + '</div>';
      h += '</div>';
    }

    h += '</div>'; // end TAB 2

    // TAB 3: TIMELINE & NETWORK
    h += '<div id="compTabTimeline" class="site-tab-content" style="display:none;">';
    var timeline = isFa ? (o.timeline_fa || o.timeline || []) : (o.timeline_en || o.timeline || []);
    var futRoadmap = isFa ? (o.future_roadmap_fa || o.future_roadmap) : (o.future_roadmap_en || o.future_roadmap);
    var partners = isFa ? (o.partnerships_detail_fa || o.partnerships_detail) : (o.partnerships_detail_en || o.partnerships_detail);

    // 1. Timeline Box
    if (timeline.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-bottom:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--green); margin-bottom:8px;">⏳ ' + (isFa ? "سیر تاریخی و خط زمانی" : "Historical Timeline") + '</div>';
      h += '<div style="display:flex; flex-direction:column; gap:6px;">';
      
      timeline.forEach(function(item) {
        if (typeof item === "string") {
          h += '<div style="font-size:10.5px; color:var(--text);">• ' + esc(item) + '</div>';
        } else {
          var yr = item.year || item.date || "";
          var txt = isFa ? (item.text || item.title || item.desc) : (item.text_en || item.title_en || item.desc_en || item.text || item.title);

          h += '<div style="font-size:10.5px; color:var(--text); line-height:1.5;">';
          h += '<b style="color:var(--amber); font-family:monospace;"><bdi>' + esc(yr) + '</bdi>:</b> <bdi>' + esc(txt) + '</bdi>';
          h += '</div>';
        }
      });

      h += '</div></div>';
    }

    // 2. Future Roadmap & Partnerships
    if (futRoadmap) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-bottom:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--accent); margin-bottom:4px;">🚀 ' + (isFa ? "نقشه راه استراتژیک توسعه:" : "Future Strategic Roadmap:") + '</div>';
      h += '<div style="font-size:10.5px; color:var(--text); line-height:1.6;">' + esc(futRoadmap) + '</div>';
      h += '</div>';
    }

    if (partners) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--accent-tx); margin-bottom:4px;">🤝 ' + (isFa ? "دیپلماسی فضایی و مشارکت‌های بین‌المللی:" : "Space Diplomacy & Partnerships:") + '</div>';
      h += '<div style="font-size:10.5px; color:var(--text); line-height:1.6;">' + esc(partners) + '</div>';
      h += '</div>';
    }

    h += '</div>'; // end TAB 3

    return h;
}

  function renderPropulsionDetail(p) {
    var o = p.o || p, h = "";
    var isFa = (typeof LANG !== "undefined" && LANG === "fa");
    var isAr = (typeof LANG !== "undefined" && LANG === "ar");
    var ar = isAr ? propulsionArabicLocale(p) : null;
    function label(fa, en, arabic) { return isFa ? fa : isAr ? arabic : en; }

    var propCat = isAr ? ar.category : isFa ? (o.propulsion_category_fa || o.propulsion_category_en || "پیشرانه‌های فضایی") : (o.propulsion_category_en || o.propulsion_category_fa || "Space Propulsion");
    var propType = isAr ? ar.propulsionType : isFa ? (o.propulsion_type_fa || o.propulsion_type_en || "پیشرانه سوخت مایع") : (o.propulsion_type_en || o.propulsion_type_fa || "Liquid Propulsion");
    var orgTypeStr = isAr ? ar.orgType : isFa ? (o.org_type_fa || o.org_type_en || "مجتمع تخصصی پیشرانش") : (o.org_type_en || o.org_type_fa || "Propulsion Contractor");

    // Header with company logo; use the category icon only when no verified logo is recorded.
    h += '<div class="d-head" style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-inline-end: 35px;">';
    h += '<div style="display:flex; gap:10px; align-items:center; flex:1;">';
    var logoSrc = o.logo_data || o.logo;
    var hasRealLogo = !!logoSrc;
    if (logoSrc) {
      var logoBg = o.logo_bg === "light" ? "#fff" : "#000";
      h += '<div style="width:56px; height:48px; border-radius:8px; background:' + logoBg + '; border:1px solid var(--line); display:flex; align-items:center; justify-content:center; flex:0 0 auto; overflow:hidden; padding:2px;">';
      h += '<img src="' + esc(logoSrc) + '" alt="' + esc(name(o)) + '"' + (hasRealLogo ? logoZoomAttrs(name(o)) : '') + ' style="max-width:100%; max-height:100%; object-fit:contain;" />';
      h += '</div>';
    } else {
      var ic = iconFor("propulsion", "active").replace(/width="3\d"/, 'width="34"').replace(/height="40"/, 'height="42"');
      h += '<div>' + ic + '</div>';
    }
    h += '<div><div class="d-kicker">' + esc(isAr ? "أنظمة الدفع الفضائي" : t("cat_propulsion")) + '</div>';
    h += '<h2 class="d-title d-title-company" style="margin:0;" title="' + esc(isAr ? ar.localizedName : name(o)) + '">' + esc(isAr ? ar.localizedName : name(o)) + '</h2></div></div>';
    h += '<span class="badge-private" style="padding:3px 10px; border-radius:12px; font-size:10.5px; font-weight:bold; white-space:nowrap;">' + esc(propCat) + '</span>';
    h += '</div>';

    var subtitle = isAr ? ar.officialName : (isFa ? (o.en || o.fa) : (o.fa || o.en));
    h += '<div class="d-sub" style="margin-top:4px;">' + esc(subtitle) + '</div>';
    h += '<div class="d-desc" style="margin-top:6px; line-height:1.6;">' + esc(isAr ? ar.profileDesc : desc(o)) + '</div>';

    // 3 Tabs
    h += '<div class="site-tabs" style="margin-top:10px;">';
    h += '<button class="site-tab-btn active" onclick="switchCompTab(\'overview\', this)">' + label("شناسنامه و معماری", "Overview & Architecture", "نظرة عامة والهندسة المعمارية") + '</button>';
    h += '<button class="site-tab-btn" onclick="switchCompTab(\'engines\', this)">' + label("موتورها و موشک مقصد", "Engines & Mission Link", "المحركات وربط المهام") + '</button>';
    h += '<button class="site-tab-btn" onclick="switchCompTab(\'testing\', this)">' + label("تست‌های گرم و نقشه راه", "Test History & Roadmap", "سجل الاختبارات وخارطة الطريق") + '</button>';
    h += '<button class="site-tab-btn" onclick="switchCompTab(\'prSupply\', this)">' + label("وضعیت و زنجیرهٔ تأمین", "Status & Supply Chain", "الحالة وسلسلة التوريد") + '</button>';
    h += '<button class="site-tab-btn" onclick="switchCompTab(\'prCompare\', this)">' + label("مقایسهٔ فنی", "Technical Comparison", "المقارنة الفنية") + '</button>';
    h += '</div>';

    // TAB 1: OVERVIEW & ARCHITECTURE & FLAGSHIP (HIGH-CONTRAST BILINGUAL GLASSMOPHIC UI)
    h += '<div id="compTabOverview" class="site-tab-content active" style="display:block;">';
    
    // Executive 6-Grid Box
    h += '<div class="grid2" style="margin-top:8px;">';
    h += cell(label("سال تأسیس", "Founded", "سنة التأسيس"), isAr ? ar.latinDigits(o.founded == null ? "—" : o.founded) : (o.founded || "—"));
    h += cell(label("مقر اصلی", "Headquarters", "المقر الرئيسي"), isAr ? ar.city : (isFa ? (o.city_fa || o.city) : (o.city || o.city_fa)));
    h += cell(isAr ? "الدولة" : t("country"), isAr ? ar.country : (isFa ? (o.country_fa || o.country) : (o.country || o.country_fa)));
    h += cell(label("نوع نهاد", "Org Type", "نوع الجهة"), orgTypeStr, true);
    h += cell(label("رده پیشرانه", "Category", "مجال التخصص"), propCat, true);
    h += cell(label("نوع پیشرانه", "Propulsion Type", "نوع منظومة الدفع"), propType, true);
    h += '</div>';

    // SECTION 1: Flagship Engine Card (100% PURE BILINGUAL)
    var flagshipEngine = isAr ? ar.flagship : (isFa ? (o.flagship_engine_fa || o.flagship_engine_en) : (o.flagship_engine_en || o.flagship_engine_fa));
    var flagshipStatus = isAr ? ar.status : (isFa ? (o.flagship_status_fa || o.flagship_status_en || "عملیاتی") : (o.flagship_status_en || o.flagship_status_fa || "Operational"));
    var flagshipApp = isAr ? ar.application : (isFa ? (o.flagship_application_fa || o.flagship_application_en || "پرتابگرهای مداری") : (o.flagship_application_en || o.flagship_application_fa || "Orbital Launchers"));

    if (flagshipEngine) {
      h += '<div style="background:linear-gradient(135deg, #15263a 0%, #090d16 100%); border:1px solid rgba(56, 189, 248, 0.35); border-radius:8px; padding:12px; margin-top:10px; box-shadow:0 4px 12px rgba(0,0,0,0.3);">';
      h += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">';
      h += '<span style="font-size:12px; font-weight:bold; color:var(--gold-ink);">⚙️ ' + label("موتور پرچمدار و شاخص:", "Flagship Engine:", "محرك الدفع الرئيس:") + ' <b><bdi>' + esc(flagshipEngine) + '</bdi></b></span>';
      h += '<span class="badge-gov" style="padding:2px 8px; border-radius:10px; font-size:10px; background:rgba(16, 185, 129, 0.2); border:1px solid rgba(16, 185, 129, 0.4); color:#6ee7b7;">' + esc(flagshipStatus) + '</span>';
      h += '</div>';
      h += '<div style="font-size:10.5px; color:var(--accent-tx); margin-top:4px; line-height:1.5;">🚀 <b>' + label("کاربرد اصلی:", "Primary Application:", "الاستخدام الرئيس:") + '</b> <bdi>' + esc(flagshipApp) + '</bdi></div>';
      h += '</div>';
    }

    // SECTION 2: Company History Box
    var histText = isAr ? ar.arabicText(o.history_ar, "") : (isFa ? (o.history_fa || o.history_en || o.fa_d) : (o.history_en || o.history_fa || o.en_d));
    if (histText) {
      h += '<div style="background:rgba(15, 31, 51, 0.88); border:1px solid rgba(245, 158, 11, 0.35); border-radius:8px; padding:12px; margin-top:10px; box-shadow:0 4px 12px rgba(0,0,0,0.25);">';
      h += '<div class="propulsion-history-heading" style="font-weight:bold; color:var(--amber); margin-bottom:6px; display:flex; align-items:center; gap:6px;">📜 ' + label("تاریخچه سازمانی و توسعه پیشرانه:", "Company & Propulsion History:", "تاريخ الشركة وتطوير أنظمة الدفع:") + '</div>';
      h += '<div class="propulsion-history-copy propulsion-history-org">' + esc(histText) + '</div>';
      h += '</div>';
    }

    // SECTION 3: Product Development History Box
    var prodHistText = isAr ? ar.arabicText(o.product_history_ar, "") : (isFa ? (o.product_history_fa || o.product_history_en) : (o.product_history_en || o.product_history_fa));
    if (prodHistText) {
      h += '<div style="background:rgba(15, 31, 51, 0.88); border:1px solid rgba(16, 185, 129, 0.35); border-radius:8px; padding:12px; margin-top:10px; box-shadow:0 4px 12px rgba(0,0,0,0.25);">';
      h += '<div class="propulsion-history-heading" style="font-weight:bold; color:var(--green); margin-bottom:6px; display:flex; align-items:center; gap:6px;">⚙️ ' + label("تاریخچه بومی‌سازی و ساخت محصولات:", "Product Development & Manufacturing:", "تاريخ تطوير المنتجات وتصنيعها:") + '</div>';
      h += '<div class="dossier-card-copy propulsion-history-copy propulsion-history-product">' + esc(prodHistText) + '</div>';
      h += '</div>';
    }

    // Official Links Bar
    var compLinks = extractEntityLinks(o);
    var webUrl = compLinks.webUrl;
    var displayWeb = compLinks.displayWeb || (isAr ? "الموقع الرسمي" : (isFa ? "وب‌سایت رسمی" : "Website"));
    var linkedinUrl = compLinks.linkedinUrl;
    var displayLinkedin = compLinks.displayLinkedin || (isAr ? "لينكدإن" : "LinkedIn");
    var siteLocation = isAr
      ? (ar.arabicText(o.location_ar, "") || o.location_en || [ar.arabicText(o.city_ar, ""), ar.countryArabic(o.country)].filter(Boolean).join("، "))
      : (isFa
        ? (o.location_fa || [o.city_fa, o.country_fa].filter(Boolean).join("، ") || o.location_en || "")
        : (o.location_en || [o.city, o.country].filter(Boolean).join(", ")));
    var coordinateNote = isAr
      ? (ar.arabicText(o.location_note_ar, "") || o.location_note_en || "")
      : (isFa ? (o.location_note_fa || o.location_note_en || "") : (o.location_note_en || ""));

    if (webUrl || linkedinUrl || (o.lat && o.lon) || siteLocation || coordinateNote) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:10px; display:flex; justify-content:space-between; align-items:center; font-size:10.5px; flex-wrap:wrap; gap:8px;">';
      
      if (webUrl) {
        h += '<a href="' + esc(webUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent); font-weight:bold; font-family:monospace; text-decoration:none; background:rgba(56, 189, 248, 0.12); padding:5px 12px; border-radius:6px; border:1px solid rgba(56, 189, 248, 0.3); word-break:break-all;" onclick="window.open(\'' + esc(webUrl) + '\', \'_blank\'); return false;">🌐 ' + esc(displayWeb) + ' ↗</a>';
      }
      
      if (linkedinUrl) {
        h += '<a href="' + esc(linkedinUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent-tx); font-weight:bold; font-family:monospace; text-decoration:none; background:rgba(14, 118, 168, 0.2); padding:5px 12px; border-radius:6px; border:1px solid rgba(14, 118, 168, 0.4); word-break:break-all;" onclick="window.open(\'' + esc(linkedinUrl) + '\', \'_blank\'); return false;">💼 ' + esc(displayLinkedin) + ' ↗</a>';
      }

      if (o.lat && o.lon) {
        h += '<button type="button" class="btn btn-sm country-btn-fly" onclick="flyToCoords(' + o.lat + ',' + o.lon + ', 8)" style="font-size:10px; padding:5px 10px; cursor:pointer;">📍 ' + label("پرواز به موقعیت روی نقشه ↗", "Fly to Location ↗", "الانتقال إلى الموقع على الخريطة ↗") + '</button>';
      }
      if (siteLocation) {
        h += '<div style="flex-basis:100%; color:var(--text); font-size:10px; line-height:1.5;"><b>📌 ' + label("موقعیت نمایش‌داده‌شده:", "Mapped location:", "الموقع المعروض:") + '</b> <bdi>' + esc(siteLocation) + '</bdi></div>';
      }
      if (coordinateNote) {
        h += '<div style="flex-basis:100%; color:var(--muted); font-size:9.5px; line-height:1.55;"><b>ℹ️ ' + label("دقت موقعیت:", "Location precision:", "دقة الموقع:") + '</b> ' + esc(coordinateNote) + '</div>';
      }

      h += '</div>';
    }

    h += '</div>'; // end TAB 1

    // TAB 2: ENGINES CATALOG & MISSION RELATIONSHIP (REFINED ACCORDION WITH SPACEFLIGHT OPERATIONAL ROLE)
    h += '<div id="compTabEngines" class="site-tab-content" style="display:none;">';
    var engList = o.engine_products_bilingual || [];
    var prodList = isAr
      ? ar.uniqueValues(o.products || []).map(function (item) { return ar.officialModelName(item); }).filter(Boolean)
      : (o.products || []);
    var notMissions = isAr ? ar.uniqueValues(o.notable_missions_ar || []).map(function (item) { return ar.arabicText(item, ""); }).filter(Boolean)
      : (isFa ? (o.notable_missions_fa || o.notable_missions_en || []) : (o.notable_missions_en || o.notable_missions_fa || []));

    if (engList.length) {
      h += '<div style="font-size:10.5px; color:var(--muted); margin-bottom:8px;">⚙️ ' + label("برای مشاهده مشخصات فنی، شرح کارکرد عملیاتی در فضا و موشک مقصد روی هر موتور کلیک کنید:", "Click on any engine to expand specifications & spaceflight operational role:", "انقر على المحرك لعرض مواصفاته ودوره التشغيلي ومركبة الإطلاق المرتبطة به:") + '</div>';
      h += '<div style="display:flex; flex-direction:column; gap:8px;">';
      
      (Array.isArray(engList) ? engList : [engList]).forEach(function(eng, idx) {
        var engName = isAr ? ar.arabicText(eng.name_ar, "محرك غير مسمى") : (isFa ? (eng.name_fa || eng.name_en) : (eng.name_en || eng.name_fa));
        var engOfficialName = isAr ? ar.officialModelName(eng.name_en) : "";
        var engType = isAr ? ar.productTypeArabic(eng.type_en) : (isFa ? (eng.type_fa || eng.type_en || "پیشرانه موشک") : (eng.type_en || eng.type_fa || "Rocket Engine"));
        var engProp = isAr ? ar.propellantArabic(eng.propellant_en) : (isFa ? (eng.propellant_fa || eng.propellant_en || "—") : (eng.propellant_en || eng.propellant_fa || "—"));
        var engRocket = isAr ? ar.arabicText(eng.rocket_ar, "") : (isFa ? (eng.rocket_fa || eng.rocket_en || "پرتابگرهای مداری") : (eng.rocket_en || eng.rocket_fa || "Orbital Launchers"));
        var engThrust = isAr ? ar.technicalValueArabic(eng.thrust_ar) : (isFa ? (eng.thrust_fa || eng.thrust_en || "—") : (eng.thrust_en || eng.thrust_fa || "—"));
        var engIsp = isAr ? ar.technicalValueArabic(eng.isp_ar || eng.isp_en) : "";
        var engSt = isAr ? ar.statusArabic(eng.status_en) : (isFa ? (eng.status_fa || eng.status_en || "عملیاتی") : (eng.status_en || eng.status_fa || "Operational"));
        var engRole = isAr ? ar.arabicText(eng.engineering_desc_ar, "") : (isFa ? (eng.engineering_desc_fa || eng.engineering_desc_en || "") : (eng.engineering_desc_en || eng.engineering_desc_fa || ""));

        var openAttr = (idx === 0) ? " open" : "";
        h += '<details class="acc" ' + openAttr + ' style="background:linear-gradient(180deg, #0f1f33 0%, #090d16 100%); border:1px solid var(--line); border-radius:8px; overflow:hidden; box-shadow:0 4px 12px rgba(0,0,0,0.3); transition:all 0.2s ease;">';
        
        // Summary Header Bar (FIXED FULL WRAP TITLE WITHOUT ELLIPSIS!)
        h += '<summary style="padding:10px 12px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:10px; user-select:none; background:rgba(255,255,255,0.03); outline:none; flex-wrap:wrap;">';
        var engTitle = engName + (engOfficialName && engName.indexOf(engOfficialName) < 0 ? ' (' + engOfficialName + ')' : '');
        h += '<div style="font-size:12px; font-weight:bold; color:var(--gold-ink); line-height:1.45; word-break:break-word; flex:1; min-width:180px;">⚙️ <bdi>' + esc(engTitle) + '</bdi></div>';
        h += '<div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">';
        h += '<span style="color:var(--accent-tx); font-size:9.5px; background:rgba(56, 189, 248, 0.15); border:1px solid rgba(56, 189, 248, 0.3); padding:2px 7px; border-radius:12px; font-weight:bold;"><bdi>' + esc(engProp) + '</bdi></span>';
        h += '<span style="color:var(--green); font-weight:bold; font-size:9.5px; background:rgba(16, 185, 129, 0.12); border:1px solid rgba(16, 185, 129, 0.3); padding:2px 7px; border-radius:12px;"><bdi>' + esc(engSt) + '</bdi></span>';
        h += '<span style="color:var(--muted); font-size:10px; opacity:0.8;">▼</span>';
        h += '</div>';
        h += '</summary>';

        // Sleek Collapsible Details Body
        h += '<div style="padding:12px; border-top:1px solid rgba(255,255,255,0.08); background:rgba(4,10,18,0.7); color:var(--text); font-size:10.5px; display:flex; flex-direction:column; gap:6px;">';
        h += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">';
        h += '<div style="background:rgba(0,0,0,0.3); padding:6px 8px; border-radius:4px; border:1px solid var(--line);"><b>' + label("چرخه / نوع احتراق:", "Cycle / Type:", "نوع المحرك / دورة الاحتراق:") + '</b> <br><bdi style="color:var(--gold-ink);">' + esc(engType) + '</bdi></div>';
        h += '<div style="background:rgba(0,0,0,0.3); padding:6px 8px; border-radius:4px; border:1px solid var(--line);"><b>' + label("ترکیب سوخت:", "Propellant:", "المادة الدافعة:") + '</b> <br><span style="color:var(--amber); font-weight:bold;"><bdi>' + esc(engProp) + '</bdi></span></div>';
        h += '</div>';

        var engTechnicalValue = engThrust + (isAr && engIsp ? ' · الاندفاع النوعي: ' + engIsp : '');
        h += '<div style="color:var(--green); background:rgba(16, 185, 129, 0.08); padding:6px 8px; border-radius:4px; border:1px solid rgba(16, 185, 129, 0.2);"><b>' + label("مشخصات فنی و رانش:", "Specifications:", "المواصفات الفنية وقوة الدفع:") + '</b> <bdi>' + esc(engTechnicalValue) + '</bdi></div>';

        // SPACEFLIGHT OPERATIONAL ROLE BOX
        if (engRole) {
          h += '<div style="background:rgba(15, 31, 51, 0.88); border:1px solid rgba(245, 158, 11, 0.35); border-radius:6px; padding:8px 10px; margin-top:2px;">';
          h += '<div style="font-size:11px; font-weight:bold; color:var(--amber); margin-bottom:3px; display:flex; align-items:center; gap:4px;">🛠️ ' + label("شرح کارکرد عملیاتی در فضا:", "Spaceflight Operational Role:", "الدور التشغيلي في الفضاء:") + '</div>';
          h += '<div style="font-size:10px; color:var(--text); line-height:1.5;">' + esc(engRole) + '</div>';
          h += '</div>';
        }

        // Target Rocket / Mission Highlight Box
        h += '<div style="color:var(--accent-tx); background:linear-gradient(90deg, rgba(78, 201, 216, 0.12) 0%, rgba(0, 125, 145, 0.06) 100%); border:1px solid rgba(78, 201, 216, 0.35); padding:8px 10px; border-radius:6px; margin-top:2px;">';
        h += '<div style="font-size:11px; font-weight:bold; color:var(--gold-ink); margin-bottom:2px;">🚀 ' + label("موشک و مأموریت مقصد (Mission → Engine):", "Target Rocket / Mission:", "صاروخ الإطلاق / المهمة المرتبطة:") + '</div>';
        h += '<div style="font-size:10.5px;"><bdi>' + esc(engRocket || "غير محدد") + '</bdi></div>';
        var usedBy = eng.used_by_ids || [];
        if (usedBy.length && window.compById) {
          h += '<div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:6px;">';
          usedBy.forEach(function(ubId) {
            var tc = window.compById(ubId);
            if (!tc) return;
            var tcName = isAr ? (tc.ar || tc.en || tc.fa) : (isFa ? (tc.fa || tc.en) : (tc.en || tc.fa));
            h += '<a href="#" onclick="openDetailById(\'' + esc(ubId) + '\', \'launch\'); return false;" title="' + (isAr ? 'فتح ملف الجهة المستخدمة لهذا المحرك' : (isFa ? 'باز کردن پروندهٔ بهره‌بردار این موتور' : 'Open the dossier of this engine\'s user')) + '" style="color:#2fd4a7; font-size:9.5px; font-weight:bold; text-decoration:none; background:rgba(56,189,248,0.12); border:1px solid rgba(56,189,248,0.35); padding:2px 8px; border-radius:10px; cursor:pointer; white-space:nowrap;">🚀 <bdi>' + esc(tcName) + '</bdi> ↗</a>';
          });
          h += '</div>';
        }
        h += '</div>';

        if (window.KEYBAN_PR) h += KEYBAN_PR.engineExtra(o, eng, LANG);
        h += '</div>';
        h += '</details>';
      });
      h += '</div>';
      if (window.KEYBAN_PR) h += KEYBAN_PR.glossary(LANG);
    } else if (prodList.length) {
      h += '<div style="font-size:10.5px; color:var(--muted); margin-bottom:6px;">📦 ' + label("سبد محصولات و سامانه‌های پیشرانش:", "Products Portfolio:", "المنتجات وأنظمة الدفع:") + '</div>';
      h += '<div style="display:flex; flex-direction:column; gap:4px;">';
      (Array.isArray(prodList) ? prodList : [prodList]).forEach(function(pItem) {
        h += '<div style="background:var(--bg2); border:1px solid var(--line); padding:6px 10px; border-radius:4px; font-size:10.5px; color:var(--text);">⚙️ <bdi>' + esc(pItem) + '</bdi></div>';
      });
      h += '</div>';
    }

    if (notMissions.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--green); margin-bottom:6px;">🎯 ' + label("مأموریت‌های برجسته صنعتی و فضایی:", "Notable Missions:", "المهام الفضائية البارزة:") + '</div>';
      h += '<div style="display:flex; flex-direction:column; gap:4px;">';
      (Array.isArray(notMissions) ? notMissions : [notMissions]).forEach(function(m) {
        h += '<div style="background:rgba(16, 185, 129, 0.08); border:1px solid rgba(16, 185, 129, 0.2); padding:6px; border-radius:4px; font-size:10.5px; color:var(--text);">🚀 ' + esc(m) + '</div>';
      });
      h += '</div></div>';
    }

    h += '</div>'; // end TAB 2

    // TAB 3: HOT-FIRE TESTING & ROADMAP (100% BILINGUAL GUARANTEED)
    h += '<div id="compTabTesting" class="site-tab-content" style="display:none;">';
    var testHist = isAr ? (o.test_history_en || []) : (isFa ? (o.test_history_fa || o.test_history_en || []) : (o.test_history_en || o.test_history_fa || []));
    var futPlans = isAr ? ar.uniqueValues(o.future_plans_ar || []).map(function (item) { return ar.arabicText(item, ""); }).filter(Boolean)
      : (isFa ? (o.future_plans_fa || o.future_plans_en || []) : (o.future_plans_en || o.future_plans_fa || []));

    if (testHist.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-bottom:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--amber); margin-bottom:6px;">🔥 ' + label("تاریخچه تست‌های گرم زمین‌پایه و آزمون‌های نازل:", "Static Hot-Fire Test Records & Nozzle Firing Tests:", "سجلات اختبارات الإشعال الأرضي واختبارات الفوهات:") + '</div>';
      h += '<div style="display:flex; flex-direction:column; gap:6px;">';
      (Array.isArray(testHist) ? testHist : [testHist]).forEach(function(tRecord) {
        if (typeof tRecord === "string") {
          var safeRecord = isAr ? ar.arabicText(tRecord, "") : tRecord;
          if (!safeRecord) return;
          h += '<div style="background:rgba(0,0,0,0.25); border-right:3px solid #f59e0b; padding:6px 8px; border-radius:4px; font-size:10.5px; color:var(--text);">• ' + esc(safeRecord) + '</div>';
        } else {
          var tYr = isAr ? ar.latinDigits(tRecord.year || "2023") : (tRecord.year || "2023");
          var tTitle = isAr ? ar.arabicText(tRecord.title_ar, "") : (isFa ? (tRecord.title_fa || tRecord.title || "") : (tRecord.title_en || tRecord.title || ""));
          var tDesc = isAr ? ar.arabicText(tRecord.desc_ar, "") : (isFa ? (tRecord.desc_fa || tRecord.desc || "") : (tRecord.desc_en || tRecord.desc || ""));
          if (isAr && !tTitle && !tDesc) return;

          h += '<div style="background:rgba(0,0,0,0.3); border-right:3px solid #f59e0b; padding:8px 10px; border-radius:6px; font-size:10.5px; border:1px solid rgba(245,158,11,0.2);">';
          h += '<b style="color:var(--text);"><code style="color:var(--amber); font-size:11px; font-family:monospace;"><bdi>' + esc(tYr) + '</bdi></code> — ' + esc(tTitle) + '</b>';
          if (tDesc) h += '<div style="color:var(--muted); font-size:10px; margin-top:3px; line-height:1.5;">' + esc(tDesc) + '</div>';
          h += '</div>';
        }
      });
      h += '</div></div>';
    }

    if (futPlans.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--accent); margin-bottom:6px;">🚀 ' + label("برنامه‌های آتی ارتقای توان رانش و نقشه راه:", "Future Thrust Scaling & Strategic Roadmap:", "خطط تطوير قدرات الدفع وخارطة الطريق المستقبلية:") + '</div>';
      h += '<div style="display:flex; flex-direction:column; gap:4px;">';
      (Array.isArray(futPlans) ? futPlans : [futPlans]).forEach(function(fPlan) {
        var safePlan = isAr ? ar.arabicText(fPlan, "") : fPlan;
        if (!safePlan) return;
        h += '<div style="background:rgba(56, 189, 248, 0.08); border:1px solid rgba(56, 189, 248, 0.2); padding:6px; border-radius:4px; font-size:10.5px; color:var(--text);">🎯 ' + esc(safePlan) + '</div>';
      });
      h += '</div></div>';
    }

    if (window.KEYBAN_PR) h += KEYBAN_PR.timeline(o, LANG);
    h += '</div>'; // end TAB 3

    // v72: additive tabs (status & supply chain, technical comparison)
    if (window.KEYBAN_PR) {
      h += '<div id="compTabPrSupply" class="site-tab-content" style="display:none;">' + KEYBAN_PR.panel("supply", o, LANG) + '</div>';
      h += '<div id="compTabPrCompare" class="site-tab-content" style="display:none;">' + KEYBAN_PR.panel("compare", o, LANG) + '</div>';
    }

    return h;
  }

  /* ================= landing & recovery: curated, opt-in pilot ================= */
  function validRecoverySite(s) {
    return s && s.cat === "recovery" && typeof s.id === "string" && s.fa && s.en &&
      Number.isFinite(s.lat) && Number.isFinite(s.lon) && Math.abs(s.lat) < 85 && Math.abs(s.lon) <= 180 &&
      Array.isArray(s.events) && (s.events.length > 0 || s.standby === true) && s.events.every(function (e) {
        return e.id && /^\d{4}-\d{2}-\d{2}$/.test(e.date || "") && /^https:\/\//.test(e.source_url || "") &&
          ["success", "failure", "unknown"].indexOf(e.landing_outcome) >= 0 &&
          ["confirmed", "partial", "failed", "unknown", "not_planned"].indexOf(e.recovery_outcome) >= 0;
      });
  }
  function recoveryDate(date) {
    var locale = LANG === "fa" ? "fa-IR-u-ca-gregory" : LANG === "ar" ? "ar-u-ca-gregory-nu-latn" : "en-GB";
    return new Date(date + "T12:00:00Z").toLocaleDateString(locale,
      { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  }
  function recoveryUi(fa, en, ar) { return LANG === "fa" ? fa : LANG === "ar" ? ar : en; }
  function recoveryArabicField(value) {
    var text = String(value == null ? "" : value).trim();
    return text && /[\u0600-\u06FF]/.test(text) && !/[پچژگکی]/.test(text) ? text : "";
  }
  function recoverySafeEnglish(value, fallback) {
    var text = String(value == null ? "" : value)
      .replace(/[۰-۹]/g, function (c) { return "0123456789"["۰۱۲۳۴۵۶۷۸۹".indexOf(c)]; })
      .replace(/[٠-٩]/g, function (c) { return "0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(c)]; })
      .replace(/٪/g, "%").trim();
    if (!text) return fallback === undefined ? "" : fallback;
    var clean = text.replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g, " ")
      .replace(/[\u200C\u200D\uFEFF]/g, "").replace(/[،؛؟]/g, " ")
      .replace(/\(\s*\)/g, " ").replace(/\s+/g, " ").trim();
    return /[A-Za-z0-9\u3400-\u9FFF]/.test(clean) ? clean : (fallback === undefined ? "" : fallback);
  }
  function recoveryDisplay(faValue, enValue, arValue, fallback) {
    if (LANG === "fa") return String(faValue == null ? "" : faValue).trim() || "—";
    if (LANG === "ar") return recoveryArabicField(arValue) || recoverySafeEnglish(enValue, fallback === undefined ? "غير متاح" : fallback);
    return recoverySafeEnglish(enValue, "—") || String(faValue == null ? "" : faValue).trim() || "—";
  }
  function recoveryText(o, key) {
    return recoveryDisplay(o && o[key + "_fa"], o && o[key + "_en"], o && o[key + "_ar"], LANG === "ar" ? "غير متاح" : "—");
  }
  /* External map links: open synchronously while the click is active, with a real fallback.
     Do not navigate the preview frame to third-party sites or try to override its sandbox. */
  var externalLinkDialog = null, externalLinkTrigger = null, externalLinkUrl = "";
  function externalMapUrl(href) {
    try {
      var url = new URL(href, window.location.href);
      if ((url.protocol !== "https:" && url.protocol !== "http:") || url.username || url.password ||
          url.origin === window.location.origin) return null;
      return url.href;
    } catch (e) { return null; }
  }
  function openExternalMapWindow(url) {
    var popup = null;
    try {
      // Reserve the tab before any asynchronous work. noopener in window.open's feature
      // string can return null even on success, so detach the opener on this blank tab first.
      popup = window.open("about:blank", "_blank");
      if (!popup || popup.closed) return false;
      popup.opener = null;
      var referrer = popup.document.createElement("meta");
      referrer.name = "referrer"; referrer.content = "no-referrer";
      popup.document.head.appendChild(referrer);
      // An anchor's referrer policy is respected even when this click handler lives in
      // the original document; assigning popup.location can use the opener's policy.
      var destination = popup.document.createElement("a");
      destination.href = url; destination.target = "_self";
      destination.rel = "noreferrer"; destination.referrerPolicy = "no-referrer";
      destination.hidden = true;
      popup.document.body.appendChild(destination);
      destination.click();
      try { popup.focus(); } catch (ignored) {}
      return true;
    } catch (e) {
      try { if (popup && !popup.closed) popup.close(); } catch (ignored) {}
      return false;
    }
  }
  function selectExternalLinkAddress() {
    var field = $("#externalLinkAddress");
    if (!field) return;
    field.focus(); field.select(); field.setSelectionRange(0, field.value.length);
  }
  function externalCopyStatus(ok) {
    var status = $("#externalLinkStatus");
    if (!status) return;
    status.dataset.state = ok ? "copied" : "manual";
    status.textContent = LANG === "fa" ?
      (ok ? "نشانی کپی شد؛ آن را در نوار نشانی مرورگر باز کنید." :
        "کپی خودکار مجاز نشد. نشانی انتخاب شده است؛ از فرمان کپی مرورگر یا لمسِ طولانی استفاده کنید.") : LANG === "ar" ?
      (ok ? "تم نسخ الرابط. الصقه في شريط عنوان المتصفح." :
        "النسخ التلقائي غير متاح. تم تحديد العنوان؛ استخدم أمر النسخ في المتصفح أو اضغط مطولاً.") :
      (ok ? "Link copied. Paste it into your browser address bar." :
        "Automatic copying is unavailable. The address is selected; use your browser’s Copy command or long-press it.");
    if (!ok) selectExternalLinkAddress();
  }
  function copyExternalLinkAddress() {
    selectExternalLinkAddress();
    // Synchronous copy is useful in frames where the async Clipboard API is disallowed.
    var copied = false;
    try { copied = document.execCommand("copy"); } catch (e) {}
    if (copied) { externalCopyStatus(true); return; }
    externalCopyStatus(false);
    var copyingUrl = externalLinkUrl;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(copyingUrl).then(function () {
          if (externalLinkDialog.open && externalLinkUrl === copyingUrl) externalCopyStatus(true);
        }, function () {
          if (externalLinkDialog.open && externalLinkUrl === copyingUrl) externalCopyStatus(false);
        });
      }
    } catch (e) {}
  }
  function ensureExternalLinkDialog() {
    if (externalLinkDialog) return externalLinkDialog;
    var dialog = document.createElement("dialog");
    dialog.id = "externalLinkDialog"; dialog.className = "external-link-dialog";
    dialog.setAttribute("aria-labelledby", "externalLinkTitle");
    dialog.setAttribute("aria-describedby", "externalLinkExplanation");
    dialog.innerHTML = '<h2 id="externalLinkTitle"></h2><p id="externalLinkExplanation"></p>' +
      '<label id="externalLinkAddressLabel" for="externalLinkAddress"></label>' +
      '<textarea id="externalLinkAddress" rows="3" dir="ltr" readonly spellcheck="false"></textarea>' +
      '<p id="externalLinkStatus" class="external-link-status" role="status" aria-live="polite"></p>' +
      '<div class="external-link-actions"><button type="button" class="ghost-btn" id="externalLinkCopy"></button>' +
      '<button type="button" class="ghost-btn" id="externalLinkRetry"></button>' +
      '<button type="button" class="ghost-btn" id="externalLinkClose"></button></div>' +
      '<a id="externalLinkCurrent" class="external-link-current" target="_self" rel="noreferrer" hidden></a>';
    document.body.appendChild(dialog); externalLinkDialog = dialog;
    $("#externalLinkCopy").addEventListener("click", copyExternalLinkAddress);
    $("#externalLinkRetry").addEventListener("click", function () {
      if (openExternalMapWindow(externalLinkUrl)) { dialog.close(); return; }
      $("#externalLinkStatus").textContent = LANG === "fa" ?
        "بازکردن زبانه همچنان مسدود است؛ از کپی نشانی استفاده کنید." : LANG === "ar" ?
        "ما زال فتح علامة تبويب جديدة محظوراً؛ انسخ العنوان بدلاً من ذلك." :
        "New tabs are still blocked. Copy the address instead.";
    });
    $("#externalLinkClose").addEventListener("click", function () { dialog.close(); });
    $("#externalLinkAddress").addEventListener("click", selectExternalLinkAddress);
    dialog.addEventListener("keydown", function (e) {
      e.stopPropagation(); // Keep map/search shortcuts out of the modal; native keys still work.
    });
    dialog.addEventListener("close", function () {
      if (externalLinkTrigger && externalLinkTrigger.isConnected) {
        try { externalLinkTrigger.focus({ preventScroll: true }); } catch (e) {}
      }
      externalLinkTrigger = null;
    });
    return dialog;
  }
  function showExternalLinkFallback(url, trigger) {
    var dialog = ensureExternalLinkDialog(), fa = LANG === "fa", ar = LANG === "ar";
    externalLinkUrl = url; externalLinkTrigger = trigger;
    $("#externalLinkTitle").textContent = fa ? "زبانهٔ جدید باز نشد" : ar ? "تعذر فتح علامة تبويب جديدة" : "The new tab did not open";
    $("#externalLinkExplanation").textContent = fa ?
      "پیش‌نمایش یا مرورگر اجازهٔ بازکردن پنجرهٔ جدید را نداد. نشانی منبع را کپی کنید و در مرورگر باز کنید؛ نقشه در همین‌جا باقی می‌ماند." : ar ?
      "لم تسمح المعاينة أو المتصفح بفتح نافذة جديدة. انسخ عنوان المصدر وافتحه في متصفحك؛ ستبقى الخريطة هنا." :
      "The preview or browser did not allow a new window. Copy the source address and open it in your browser; the map will stay here.";
    $("#externalLinkAddressLabel").textContent = fa ? "نشانی منبع" : ar ? "عنوان المصدر" : "Source address";
    $("#externalLinkAddress").value = url;
    $("#externalLinkStatus").textContent = "";
    $("#externalLinkStatus").removeAttribute("data-state");
    $("#externalLinkCopy").textContent = fa ? "کپی نشانی" : ar ? "نسخ الرابط" : "Copy link";
    $("#externalLinkRetry").textContent = fa ? "تلاش دوباره" : ar ? "حاول مجدداً" : "Try again";
    $("#externalLinkClose").textContent = fa ? "بستن" : ar ? "إغلاق" : "Close";
    // A top-level browser can offer ordinary same-tab navigation. Never replace an
    // embedded preview with YouTube/NASA, which can refuse iframe embedding.
    var current = $("#externalLinkCurrent"), embedded = true;
    try { embedded = window.top !== window; } catch (e) {}
    current.hidden = embedded;
    current.href = url;
    current.textContent = fa ? "خروج از برنامه و بازکردن منبع در همین زبانه" : ar ?
      "مغادرة التطبيق وفتح المصدر في علامة التبويب الحالية" : "Leave the app and open the source in this tab";
    if (!dialog.open) dialog.showModal();
    $("#externalLinkCopy").focus();
  }
  var worldMapView = $("#view-map");
  if (worldMapView) worldMapView.addEventListener("click", function (event) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    var node = event.target;
    var link = node && node.closest ? node.closest("a[href]") : null;
    if (!link || !worldMapView.contains(link) || link.hasAttribute("download")) return;
    var url = externalMapUrl(link.getAttribute("href"));
    if (!url) return;
    event.preventDefault();
    // The older company dossiers have inline window.open handlers. Do not run both.
    event.stopImmediatePropagation();
    if (!openExternalMapWindow(url)) showExternalLinkFallback(url, link);
  }, true);

  function recoverySource(url, label) {
    if (!/^https:\/\//.test(url || "")) return "";
    return '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + '</a>';
  }
  function recoveryOutcome(value, isLanding, method) {
    var labels = isLanding ? {
      success: recoveryUi("فرود موفق", "Landing confirmed", "هبوط مؤكد"),
      failure: recoveryUi("فرود ناموفق", "Landing failed", "فشل الهبوط"),
      unknown: recoveryUi("نتیجهٔ فرود نامشخص", "Landing not verified", "الهبوط غير متحقق منه")
    } : {
      confirmed: recoveryUi("بازیابی تأییدشده", "Recovery confirmed", "الاستعادة مؤكدة"),
      partial: recoveryUi("بازیابی جزئی", "Partial recovery", "استعادة جزئية"),
      failed: recoveryUi("بازیابی ناموفق", "Recovery failed", "فشلت الاستعادة"),
      unknown: recoveryUi("بازیابی نامشخص", "Recovery unverified", "الاستعادة غير متحقق منها"),
      not_planned: recoveryUi("بازیابی در برنامه نبود", "Recovery not planned", "لم تُخطط الاستعادة")
    };
    if (isLanding && method === "tower_capture") {
      labels.success = recoveryUi("گرفتن با برج موفق", "Tower capture confirmed", "التقاط البرج مؤكد");
      labels.failure = recoveryUi("گرفتن با برج ناموفق", "Tower capture failed", "فشل الالتقاط بالبرج");
      labels.unknown = recoveryUi("نتیجهٔ گرفتن نامشخص", "Capture not verified", "الالتقاط غير متحقق منه");
    }
    var tone = value === "success" || value === "confirmed" ? "good" :
      value === "failure" || value === "failed" ? "bad" : value === "partial" ? "partial" : "unknown";
    return '<span class="recovery-outcome ' + tone + '">' + esc(labels[value] || labels.unknown) + '</span>';
  }
  function validRecoveryVideo(video, eventId) {
    if (!video || video.verified !== true || video.official_source !== true || video.event_id !== eventId ||
        ["landing", "recovery", "return_coverage", "mission_recap"].indexOf(video.kind) < 0 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(video.verified_on || "")) return false;
    try {
      var url = new URL(video.url);
      if (url.protocol !== "https:" || url.username || url.password) return false;
      if (url.hostname === "www.youtube.com" || url.hostname === "youtube.com") {
        return url.pathname === "/watch" && /^[A-Za-z0-9_-]{11}$/.test(url.searchParams.get("v") || "");
      }
      if (url.hostname === "youtu.be") return /^\/[A-Za-z0-9_-]{11}\/?$/.test(url.pathname);
      if (url.hostname === "images.nasa.gov") return url.pathname.indexOf("/details/") === 0 && url.pathname.length > 9;
      if (url.hostname === "x.com" || url.hostname === "www.x.com" ||
          url.hostname === "twitter.com" || url.hostname === "www.twitter.com") {
        return /^\/[A-Za-z0-9_]{1,15}\/status\/\d{10,25}\/?$/.test(url.pathname) && !url.search;
      }
      return url.hostname === "plus.nasa.gov" && url.pathname.indexOf("/video/") === 0 && url.pathname.length > 7;
    } catch (e) { return false; }
  }
  /* ============ SATELLITE & COMPONENT MAKERS DOSSIER (cat: satmaker) ============ */
  function renderSatmakerCompanyArabic(p) {
    var o = p.o || p, h = "";
    var COUNTRY_AR = {
      "Bulgaria": "بلغاريا", "China": "الصين", "Denmark": "الدنمارك", "Finland": "فنلندا",
      "France": "فرنسا", "Germany": "ألمانيا", "Japan": "اليابان", "Lithuania": "ليتوانيا",
      "Norway": "النرويج", "Russia": "روسيا", "South Africa": "جنوب أفريقيا", "Sweden": "السويد",
      "Switzerland": "سويسرا", "United Kingdom": "المملكة المتحدة", "United States": "الولايات المتحدة",
      "Uruguay": "أوروغواي"
    };
    var ORG_TYPE_AR = {
      "A Thales-Leonardo joint venture (France/Italy)": "مشروع مشترك بين Thales وLeonardo (فرنسا/إيطاليا)",
      "An Airbus subsidiary (United Kingdom)": "شركة تابعة لـAirbus (المملكة المتحدة)",
      "Family-led public company (Germany)": "شركة مساهمة عامة تديرها عائلة (ألمانيا)",
      "Family-owned private space company (Switzerland)": "شركة فضائية خاصة مملوكة لعائلة (سويسرا)",
      "Honeywell subsidiary (United States)": "شركة تابعة لـHoneywell (الولايات المتحدة)",
      "Private company (Bulgaria)": "شركة خاصة (بلغاريا)",
      "Private company (Finland)": "شركة خاصة (فنلندا)",
      "Private company under Kongsberg (Lithuania)": "شركة خاصة تابعة لمجموعة Kongsberg (ليتوانيا)",
      "Private company under RTX (USA)": "شركة خاصة تابعة لـRTX (الولايات المتحدة)",
      "Private company under the Advent fund (United States)": "شركة خاصة مملوكة لصندوق Advent (الولايات المتحدة)",
      "Private space component maker (France)": "شركة خاصة لتصنيع مكوّنات فضائية (فرنسا)",
      "Private space component maker (South Africa)": "شركة خاصة لتصنيع مكوّنات فضائية (جنوب أفريقيا)",
      "Private satellite and payload manufacturer (South Africa)": "شركة خاصة لتصنيع الأقمار والحمولات (جنوب أفريقيا)",
      "Private optical-payload manufacturer (Belgium; South Africa production facility)": "شركة خاصة لتصنيع الحمولات البصرية (مقرها بلجيكا؛ ومنشأة إنتاج في جنوب أفريقيا)",
      "Private startup (United States)": "شركة ناشئة خاصة (الولايات المتحدة)",
      "Public company (Denmark)": "شركة مساهمة عامة (الدنمارك)",
      "Public company (Sweden)": "شركة مساهمة عامة (السويد)",
      "Public company (USA)": "شركة مساهمة عامة (الولايات المتحدة)",
      "Public company (United States)": "شركة مساهمة عامة (الولايات المتحدة)",
      "Public company (Uruguay/Argentina)": "شركة مساهمة عامة (أوروغواي/الأرجنتين)",
      "Public defense-space company (United States)": "شركة مساهمة عامة في قطاعي الدفاع والفضاء (الولايات المتحدة)",
      "Space arm of a heavy-industries group (Japan)": "الذراع الفضائية لمجموعة صناعات ثقيلة (اليابان)",
      "Space arm of the Airbus group (France/Europe)": "الذراع الفضائية لمجموعة Airbus (فرنسا/أوروبا)",
      "Space arm of the Kongsberg industrial group (Norway)": "الذراع الفضائية لمجموعة Kongsberg الصناعية (النرويج)",
      "State company under Roscosmos (Russia)": "شركة حكومية تابعة لـRoscosmos (روسيا)",
      "State institute under the CASC group (China)": "معهد حكومي تابع لمجموعة CASC (الصين)",
      "Wholly owned OHB subsidiary (Germany)": "شركة تابعة مملوكة بالكامل لـOHB (ألمانيا)"
    };
    var MAKER_CLASS_AR = {
      "Subsystem maker": "مصنّع أنظمة فرعية",
      "Full satellite manufacturer": "مصنّع أقمار صناعية متكامل",
      "Constellation builder and operator": "مُنشئ كوكبات الأقمار ومشغّلها",
      "Small-satellite manufacturer": "مصنّع أقمار صناعية صغيرة",
      "Small GEO satellite manufacturer": "مصنّع أقمار صغيرة للمدار الثابت (GEO)",
      "SAR constellation builder and operator": "مُنشئ كوكبات رادارية (SAR) ومشغّلها",
      "Satellite and spacecraft manufacturer": "مصنّع أقمار ومركبات فضائية",
      "Smallsat bus and component maker": "مصنّع منصات ومكوّنات للأقمار الصغيرة",
      "Nanosatellite subsystem and platform maker": "مصنّع أنظمة فرعية ومنصات للأقمار النانوية",
      "Modular nano and microsatellite bus maker": "مصنّع منصات معيارية للأقمار النانوية والمصغّرة",
      "Software-defined smallsat platform maker": "مصنّع منصات أقمار صغيرة معرّفة بالبرمجيات",
      "CubeSat subsystem and platform maker": "مصنّع أنظمة فرعية ومنصات CubeSat",
      "Space infrastructure component maker": "مصنّع مكوّنات البنية التحتية الفضائية"
    };
    var STATUS_AR = {
      "Operational": "قيد التشغيل",
      "Operational since 2025": "قيد التشغيل منذ 2025",
      "In production": "قيد الإنتاج",
      "In serial production": "قيد الإنتاج التسلسلي",
      "In development": "قيد التطوير",
      "Deploying": "قيد النشر",
      "Flight heritage": "سبق له الطيران",
      "Full heritage; Epsilon S upcoming": "إرث طيران كامل؛ والتطوير التالي Epsilon S",
      "Heritage; the first unit was lost": "سبق له الطيران؛ وفُقدت الوحدة الأولى"
    };
    var PRODUCT_TYPE_AR = {
      "Reaction wheel": "عجلة رد فعل", "Magnetic actuator": "مشغّل مغناطيسي",
      "Fine sun sensor": "حساس دقيق للشمس", "Fine sun & Earth sensor": "حساس دقيق للشمس والأرض",
      "Navigation payload": "حمولة ملاحية", "Navigation satellite": "قمر ملاحي",
      "Navigation satellites": "أقمار ملاحية", "Data service": "خدمة بيانات",
      "Electric thruster": "دافع كهربائي", "Composite fairing": "غطاء حمولة مركّب",
      "Payload fairing": "غطاء حمولة", "Cryogenic propellant tank": "خزان مادة دافعة مبردة",
      "Cryogenic tank segments": "مقاطع خزانات مبردة", "Launcher separation mechanism": "آلية فصل لمركبة الإطلاق",
      "Synthetic aperture radar": "رادار ذو فتحة اصطناعية", "High-resolution radar": "رادار عالي الدقة",
      "Small LEO bus": "منصة صغيرة للمدار الأرضي المنخفض", "Nanosatellite": "قمر نانوي",
      "Optical imaging payload": "حمولة تصوير بصري", "Imager electronics": "إلكترونيات منظومة التصوير",
      "Modular nanosatellite": "قمر نانوي معياري", "Modular CubeSat": "قمر CubeSat معياري",
      "GEO communications": "اتصالات المدار الثابت (GEO)", "GEO meteorology": "أرصاد جوية من المدار الثابت (GEO)",
      "Optical communications": "اتصالات بصرية", "Ground equipment": "معدات أرضية",
      "Ground facilities": "منشآت أرضية", "Flight components": "مكوّنات مؤهلة للطيران",
      "Flight structures": "هياكل مؤهلة للطيران", "Defense electronics": "إلكترونيات دفاعية",
      "Space-grade microcircuits": "دوائر دقيقة مؤهلة للفضاء", "Star tracker": "متعقّب نجوم",
      "Self-deploying antenna": "هوائي ذاتي النشر", "Payload interface structure": "هيكل ربط الحمولة",
      "Spacecraft mating hardware": "معدات وصل المركبات الفضائية", "Space power generation": "توليد الطاقة في الفضاء"
    };
    var PRODUCT_CLASS_AR = {
      "Small satellites": "أقمار صناعية صغيرة", "Small and mid-size satellites": "أقمار صغيرة ومتوسطة",
      "Small to mid-size satellites": "أقمار صغيرة إلى متوسطة", "CubeSats": "أقمار CubeSat",
      "CubeSats and microsats": "أقمار CubeSat وأقمار مصغّرة", "CubeSats and nanosats": "أقمار CubeSat وأقمار نانوية",
      "Nanosatellites": "أقمار نانوية", "Constellation satellites": "أقمار كوكبات",
      "Commercial and government satellites": "أقمار تجارية وحكومية",
      "Science and Earth observation satellites": "أقمار علمية وأقمار لرصد الأرض",
      "Science and telecom satellites": "أقمار علمية وأقمار اتصالات",
      "Government and commercial satellites": "أقمار حكومية وتجارية",
      "Satellites and defense platforms": "أقمار ومنصات دفاعية",
      "National defense programs": "برامج الدفاع الوطنية",
      "Japan's national launchers": "مركبات الإطلاق الوطنية اليابانية",
      "The International Space Station": "محطة الفضاء الدولية",
      "NASA's lunar Gateway": "محطة Gateway القمرية التابعة لـNASA"
    };

    // Arabic copy for legacy English narrative fields; official technical names remain secondary where useful.
    var SATMAKER_AR_COPY = renderSatmakerCompanyArabic._arCopy || {
  "newspace-systems": {
    "history": "تأسست NewSpace Systems عام 2013 كمشروع مشترك بين مجموعة SCS Aerospace Group في جنوب أفريقيا ومجموعة SSBV الهولندية. ويقع مقرها في سومرست ويست قرب كيب تاون. وفي 2020 حصلت لأول مرة على استثمار مؤسسي من Schauenburg Ventures، فتسارع نموها. وهي اليوم أكبر مصنّع تجاري لمكوّنات المركبات الفضائية في أفريقيا، وقد حلّقت مكوّناتها في أكثر من 2,500 مهمة فضائية. وافتتحت في مارس 2026 مصنعاً جديداً بمساحة 5,200 م² في سومرست ويست. ووصلت بعض منتجاتها إلى القمر وما وراءه في النظام الشمسي.",
    "productHistory": "بدأت الشركة بحساسات الشمس ومقاييس المجال المغناطيسي، ثم أضافت عجلات ردّ الفعل وأجهزة الإرسال. وجعلها الإنتاج الكمي لقضبان العزم المغناطيسي من أكبر مورّدي هذا المكوّن عالمياً.",
    "customers": {
      "OneWeb": "شركة OneWeb",
      "NASA and ESA": "وكالتا NASA وESA",
      "Over 60 prime contractors": "أكثر من 60 مقاولاً رئيسياً",
      "Customers in 39 countries": "عملاء في 39 دولة"
    },
    "missions": {
      "Over 1,000 magnetorquer rods for the OneWeb constellation": "تزويد كوكبة OneWeb بأكثر من 1,000 قضيب للعزم المغناطيسي",
      "Parts that have flown on lunar and deep-space missions": "مكوّنات حلّقت في مهمات إلى القمر والفضاء السحيق",
      "Supporting national space agencies and commercial constellations": "دعم وكالات الفضاء الوطنية والكوكبات التجارية"
    },
    "plans": {
      "Mass production for next-generation constellations": "الإنتاج الكمي لكوكبات الجيل التالي",
      "Rad-hard magnetometers in development with Bartington": "تطوير مقاييس مجال مغناطيسي مقاومة للإشعاع بالتعاون مع Bartington",
      "Scaling output at the new 5,200 m² plant": "زيادة الإنتاج في المصنع الجديد ذي المساحة 5,200 م²"
    },
    "milestones": {
      "2013|Founded": [
        "التأسيس",
        "تأسست كمشروع مشترك بين SCS Aerospace Group في جنوب أفريقيا ومجموعة SSBV في هولندا."
      ],
      "2016|OneWeb deal": [
        "اتفاق OneWeb",
        "بدأ توريد قضبان العزم المغناطيسي لكوكبة OneWeb؛ وتجاوز مجموع ما سُلّم 1,000 وحدة."
      ],
      "2018|Global exports": [
        "توسّع التصدير",
        "وصل التصدير إلى 19 دولة في 5 قارات، مع زيادة القدرة التقنية بنسبة 25%."
      ],
      "2020|First corporate round": [
        "أول استثمار مؤسسي",
        "استثمرت Schauenburg؛ فارتفعت الإيرادات السنوية 72% وتجاوز عدد كبار العملاء 60 جهة."
      ],
      "2026|5,200 m² factory": [
        "افتتاح مصنع 5,200 م²",
        "افتُتح مصنع سومرست ويست الجديد، بعد سجل تجاوز 2,500 مهمة وامتداد النشاط إلى 39 دولة."
      ]
    },
    "products": {
      "Magnetorquer Rods": [
        "قضبان العزم المغناطيسي",
        "مشغّل مغناطيسي",
        "من أقمار CubeSat إلى أقمار الكوكبات",
        "كوكبة OneWeb ومئات الأقمار الأخرى",
        "تُنتج بكميات كبيرة على خط مخصص مع اختبارات شبه آلية. سُلّمت أكثر من 1,000 وحدة إلى OneWeb وحدها."
      ],
      "LIBRA Reaction Wheels": [
        "عجلات LIBRA لردّ الفعل",
        "عجلة ردّ فعل",
        "الأقمار الصغيرة والمتوسطة",
        "مهمات تجارية وعلمية في القارات الست",
        "عجلات دقيقة بإلكترونيات مدمجة لتثبيت الأقمار على المحاور الثلاثة."
      ],
      "AQUILA Sun Sensors": [
        "حساسات AQUILA للشمس",
        "حساس دقيق للشمس",
        "الأقمار الصناعية الصغيرة",
        "مئات الأقمار التابعة للعملاء",
        "حساس رقمي دقيق يحدد متجه الشمس ضمن حلقة التحكم بالاتجاه."
      ],
      "Tri-axial Magnetometers": [
        "مقاييس مغناطيسية ثلاثية المحاور",
        "حساس المجال المغناطيسي",
        "الأقمار الصغيرة والمتوسطة",
        "مهمات الوكالات الوطنية والقطاع التجاري",
        "مجموعة من مقاييس المجال المغناطيسي الدقيقة. ويجري تطوير جيل مقاوم للإشعاع بالتعاون مع Bartington Instruments البريطانية."
      ],
      "GPS Receivers & Transmitters": [
        "مستقبلات GPS وأجهزة الإرسال",
        "أنظمة الملاحة والاتصالات",
        "الأقمار الصناعية الصغيرة",
        "أقمار رصد الأرض وإنترنت الأشياء",
        "مستقبلات وهوائيات GPS، إلى جانب أجهزة إرسال بنطاقات S وX وKa لإرسال البيانات إلى الأرض."
      ]
    }
  },
  "cubespace": {
    "history": "نشأت CubeSpace في مختبر الأنظمة الإلكترونية بجامعة ستيلينبوش؛ وبدأ فريقها العمل داخل الجامعة عام 2013. ووصلت أول أنظمة للتحكم في اتجاه الأقمار إلى المدار عام 2014 على أقمار QB50 التمهيدية. تأسست الشركة رسمياً عام 2017 وتخصصت في تحديد الاتجاه والتحكم فيه. وقد حلّقت أكثر من 500 منظومة متكاملة و6,500 مكوّن ضمن ما يزيد على 470 مهمة. وتخدم أكثر من 300 عميل في أكثر من 30 دولة، ولها مكتب أوروبي في دبلن وموظفو مبيعات في دنفر.",
    "productHistory": "تحولت من مشروع جامعي إلى جهة رائدة في التحكم باتجاه الأقمار الصغيرة. وظهر خط Gen 2 عام 2022، موسعاً نطاق المنتجات من الأقمار النانوية إلى المصغّرة.",
    "customers": {
      "300+ customers in 30 countries": "أكثر من 300 عميل في 30 دولة",
      "University of Hawai'i": "جامعة هاواي (University of Hawai'i)",
      "Multiple commercial constellations": "كوكبات تجارية متعددة",
      "Microsat builders up to 400 kg": "مصنّعو أقمار مصغّرة تصل كتلتها إلى 400 كغ"
    },
    "missions": {
      "HyTI: the University of Hawai'i 6U CubeSat with a thermal imager; deployed from the ISS in 2024": "HyTI: قمر CubeSat بحجم 6U لجامعة هاواي، مزود بمصوّر حراري؛ أُطلق من ISS عام 2024",
      "A 2018 lunar-orbit mission flew CubeSpace components": "مهمة إلى مدار القمر عام 2018 استخدمت مكوّنات CubeSpace",
      "More than 10 commercial constellations fly the company's systems": "تستخدم أكثر من 10 كوكبات تجارية أنظمة الشركة"
    },
    "plans": {
      "Integrating Sodern's Auriga star tracker for higher pointing accuracy": "دمج متعقّب النجوم Auriga من Sodern لزيادة دقة التوجيه",
      "Extending the range to satellites of about 1 ton": "توسيع نطاق المنتجات ليشمل أقماراً تقارب كتلتها طناً واحداً",
      "Series production for constellations": "الإنتاج التسلسلي للكوكبات"
    },
    "milestones": {
      "2014|First flight": [
        "أول رحلة مدارية",
        "وصل نظامان للتحكم في الاتجاه إلى المدار على أقمار QB50 التمهيدية."
      ],
      "2017|Formal incorporation": [
        "التأسيس الرسمي",
        "انفصلت الشركة عن الجامعة؛ وكانت قد بدأت التسليم إلى جميع القارات بحلول ذلك العام."
      ],
      "2018|Reaching the Moon": [
        "الوصول إلى القمر",
        "عملت مكوّنات CubeADCS في مهمة إلى مدار القمر."
      ],
      "2022|Gen 2": [
        "جيل Gen 2",
        "أُطلق خط Gen 2 ودخلت الشركة سوق الأقمار المصغّرة."
      ],
      "2023|200 kg microsat": [
        "قمر مصغّر بكتلة 200 كغ",
        "سُلّم أول نظام ADCS لقمر كتلته 200 كغ، ووُسّع نطاق العجلات أيضاً."
      ],
      "2024|New facility": [
        "منشأة جديدة",
        "افتُتحت منشأة بمساحة 1,350 م² في ستيلينبوش، فازدادت الطاقة الإنتاجية إلى الضعف، ووُقّع عقد لنظام ADCS لقمر بكتلة 400 كغ."
      ]
    },
    "products": {
      "CubeADCS Gen 2": [
        "منظومة CubeADCS Gen 2",
        "وحدة ADCS متكاملة",
        "أقمار CubeSat من 1U إلى 16U وأقمار مصغّرة حتى 400 كغ",
        "مئات المهمات الأكاديمية والتجارية في أكثر من 30 دولة",
        "تجمع في وحدة معيارية ما يصل إلى أربع عجلات ردّ فعل وسبعة حساسات، مع الحاسوب وخوارزميات التحكم. وتتكيف الواجهات الميكانيكية والكهربائية مع منصة العميل."
      ],
      "CubeWheel Reaction Wheels": [
        "عجلات CubeWheel لردّ الفعل",
        "عجلة ردّ فعل",
        "من أقمار CubeSat إلى أقمار بكتلة 400 كغ",
        "في المدار منذ 2014؛ وسُلّمت مئات الوحدات",
        "عائلة عجلات بأحجام متعددة. وأُعلن عام 2023 عن توسيع المجموعة لتشمل الأقمار المصغّرة."
      ],
      "CubeSense Sensor": [
        "حساس CubeSense",
        "حساس دقيق للشمس والأرض",
        "الأقمار الصناعية الصغيرة",
        "في المدار منذ 2014 ضمن عشرات المهمات",
        "حساس قائم على الكاميرا يحدد متجه الشمس وأفق الأرض بدقة عالية."
      ],
      "CubeStar Star Tracker": [
        "متعقّب النجوم CubeStar",
        "متعقّب نجوم",
        "أقمار CubeSat والأقمار المصغّرة",
        "في المدار منذ 2018",
        "متعقّب نجوم مدمج للتوجيه الدقيق. وبالشراكة مع Sodern الفرنسية، يُدمج متعقّب Auriga أيضاً ضمن حزم الشركة."
      ],
      "CubeTorquer Magnetorquers": [
        "مغناطيسات CubeTorquer",
        "مشغّل مغناطيسي",
        "أقمار CubeSat",
        "في المدار منذ 2014؛ وسُلّمت مئات الوحدات",
        "قضبان وملفات مغناطيسية لإزالة الدوران والتحكم فيه بالاستفادة من المجال المغناطيسي للأرض."
      ]
    }
  },
  "kongsberg-space": {
    "history": "تعود جذور Kongsberg إلى عام 1814، وهي أقدم شركة صناعية في النرويج. ويُعد قسم الفضاء والمراقبة لديها أكبر مورّد للمعدات الفضائية إلى ESA في إسكندنافيا. وقد صنع آليات لمركبات الإطلاق والأقمار الصناعية لأكثر من 30 عاماً؛ فمن تصميمها آليات تثبيت معززات Ariane 5 وفصلها، كما تصنع نقطة التثبيت الأمامية لمعززات Ariane 6. وفي 2024 اشترت حصة قدرها 77% في NanoAvionics الليتوانية، فدخلت مجال تصنيع الأقمار المتكامل. وتمتلك أيضاً نصف شركة محطات الاتصالات الأرضية KSAT. وفي 2025 أكملت أول كوكبة مملوكة لها، N3X، في المدار.",
    "productHistory": "بدأت بقطع دقيقة لمركبات Ariane، ثم آليات الأقمار، وانتهت إلى تشغيل كوكبتها الخاصة. وأكمل الاستحواذ على NanoAvionics سلسلة القيمة.",
    "customers": {
      "ArianeGroup": "مجموعة ArianeGroup",
      "ESA": "وكالة الفضاء الأوروبية (ESA)",
      "Norwegian Armed Forces": "القوات المسلحة النرويجية",
      "SpinLaunch": "شركة SpinLaunch"
    },
    "missions": {
      "The N3X constellation: three ARVAKER microsats for Norwegian maritime surveillance and dark-vessel hunting": "كوكبة N3X: ثلاثة أقمار ARVAKER مصغّرة لمراقبة الملاحة البحرية النرويجية ورصد السفن المخفية",
      "Decades of booster attach mechanisms on the Ariane family": "عقود من آليات تثبيت المعززات على عائلة Ariane",
      "Pointing mechanisms on European science and observation satellites": "آليات توجيه على أقمار أوروبية للعلوم ورصد الأرض"
    },
    "plans": {
      "The Meridian in-orbit demonstrator in 2026 and production of 280 microsats": "عرض Meridian المداري عام 2026 وإنتاج 280 قمراً مصغّراً",
      "Forward booster attachments for Ariane 6's rising flight rate": "تجهيزات التثبيت الأمامية لمعززات Ariane 6 مع زيادة وتيرة الإطلاق",
      "Further surveillance constellations for global customers": "تطوير كوكبات مراقبة إضافية للعملاء حول العالم"
    },
    "milestones": {
      "1814|Industrial roots": [
        "الجذور الصناعية",
        "تأسس مصنع Kongsberg للأسلحة، وهو أقدم شركة صناعية في النرويج."
      ],
      "1996|Ariane 5": [
        "مركبة Ariane 5",
        "دخلت آليات تثبيت المعززات وفصلها الخدمة مع الرحلات الأولى لمركبة Ariane 5."
      ],
      "2024|NanoAvionics purchase": [
        "الاستحواذ على NanoAvionics",
        "اشترت الشركة حصة 77% ووقّعت عقد مراقبة بحرية لخمس سنوات مع القوات المسلحة النرويجية."
      ],
      "2025|First own satellite": [
        "أول قمر مملوك للشركة",
        "أُطلق ARVAKER 1 في مارس على متن Transporter-13؛ وهو أول قمر تملكه الشركة وتشغّله."
      ],
      "2025|N3X complete": [
        "اكتمال N3X",
        "أُطلق ARVAKER 2 و3 في يونيو على متن Transporter-14؛ وبلغ عدد المهمات الفضائية للعام عشرة."
      ],
      "2025|Meridian contract": [
        "عقد Meridian",
        "استثمار بقيمة 12 مليون دولار في SpinLaunch؛ وأصبحت NanoAvionics المورّد الحصري لـ280 قمراً مصغّراً."
      ]
    },
    "products": {
      "Booster Attach & Release Mechanisms": [
        "آليات تثبيت المعززات وفصلها",
        "آلية فصل لمركبة الإطلاق",
        "مركبتا Ariane 5 وAriane 6",
        "جميع رحلات Ariane 5 ونقطة التثبيت الأمامية لمعزز Ariane 6",
        "تثبت المعززات بالمرحلة المركزية أثناء الإطلاق. وعند الفصل تقطع شحنات نارية نقطتي التثبيت الأماميتين وست دعامات، محررةً المعزز بدقة."
      ],
      "Satellite Mechanisms": [
        "آليات الأقمار الصناعية",
        "آليات الدوران والتوجيه",
        "أقمار العلوم ورصد الأرض",
        "أقمار أوروبية للعلوم ورصد الأرض",
        "تشمل محركات ألواح الطاقة الشمسية وآليات توجيه الهوائيات وإلكترونيات تشغيلها. ويخفض التصميم المعياري والأجزاء المؤهلة مسبقاً التكلفة."
      ],
      "N3X Constellation": [
        "كوكبة N3X",
        "قمر مصغّر للمراقبة البحرية",
        "ثلاثة أقمار ARVAKER مصغّرة",
        "مراقبة الملاحة البحرية للقوات والوكالات النرويجية",
        "تستخدم منصات NanoAvionics MP42 مستقبل AIS وكاشف رادار ملاحي لرصد السفن المخفية من انبعاثاتها الرادارية."
      ],
      "Meridian Constellation Contract": [
        "عقد كوكبة Meridian",
        "إنتاج متسلسل للأقمار المصغّرة",
        "280 قمراً مصغّراً للاتصالات عريضة النطاق",
        "كوكبة Meridian عريضة النطاق التابعة لـSpinLaunch",
        "عقد بقيمة 122.5 مليون يورو مع NanoAvionics لإنتاج 280 قمراً مصغّراً ونموذجين أوليين. ويُخطط لعرض مداري عام 2026."
      ]
    }
  },
  "kawasaki-prop": {
    "history": "تأسست Kawasaki عام 1896 وبدأت صناعة الطائرات عام 1918. وفي مجال الفضاء برزت مع برنامج H-II؛ وفازت عام 1988 بأول عقد لصنع غطاء حمولة، وسلّمت أول غطاء عام 1993. ومنذ ذلك الحين أصبحت الجهة اليابانية الوحيدة لصناعة أغطية الحمولات. تُصنع الأغطية في منشآت Gifu وتُجمع في Harima. وصممت الشركة أيضاً مجمع إطلاق H-II في تانيغاشيما. كما صممت آلية الالتحام للقمر الاختباري ETS-VII، الذي نفّذ أول التحام ذاتي للمركبات الفضائية في العالم. واليوم تصنع أغطية H3 وEpsilon S، وتشارك في روبوتات وحدة Kibo.",
    "productHistory": "انتقلت من غطاء H-II إلى H-IIA وH-IIB وEpsilon ثم H3؛ ومعظم أغطية الحمولات اليابانية خلال العقود الثلاثة الماضية خرجت من منشآتها.",
    "customers": {
      "Mitsubishi Heavy Industries": "شركة Mitsubishi للصناعات الثقيلة (Mitsubishi Heavy Industries)",
      "JAXA": "وكالة استكشاف الفضاء اليابانية (JAXA)",
      "IHI Aerospace": "شركة IHI Aerospace"
    },
    "missions": {
      "Fairings for every H-IIA flight until the 2025 retirement and every H3 flight": "أغطية كل رحلات H-IIA حتى تقاعدها عام 2025، وكل رحلات H3",
      "The world's first autonomous docking with the ETS-VII mechanism in 1998": "أول التحام ذاتي في العالم بآلية ETS-VII عام 1998",
      "Fairings for the HTV cargo craft serving the ISS": "أغطية مركبة الشحن HTV المتجهة إلى ISS"
    },
    "plans": {
      "Fairing production for H3's rising flight rate": "زيادة إنتاج أغطية H3 لمواكبة ارتفاع وتيرة الإطلاق",
      "The fairing of the new Epsilon S launcher": "تصنيع غطاء مركبة الإطلاق الجديدة Epsilon S",
      "Research into reusable space transportation": "البحث في وسائل نقل فضائي قابلة لإعادة الاستخدام"
    },
    "milestones": {
      "1918|Aviation begins": [
        "بداية الطيران",
        "أصبحت Kawasaki إحدى أوائل شركات صناعة الطائرات في اليابان."
      ],
      "1988|First fairing contract": [
        "أول عقد لأغطية الحمولات",
        "فازت بعقد أغطية H-II ودخلت قطاع الفضاء."
      ],
      "1993|First delivery": [
        "أول تسليم",
        "سُلّم أول غطاء H-II؛ ومنذ ذلك الحين صنعت Kawasaki معظم أغطية الحمولات اليابانية."
      ],
      "1998|World's first autonomous docking": [
        "أول التحام ذاتي في العالم",
        "حققت آلية صنعتها Kawasaki التحاماً ذاتياً لمركبتين فضائيتين ضمن ETS-VII."
      ],
      "2003|USERS recovery": [
        "استعادة USERS",
        "استُعيدت كبسولة عودة مزودة بواقٍ حراري من Kawasaki سليمةً بعد عام في المدار."
      ],
      "2023|H3 fairing": [
        "غطاء H3",
        "دخل الجيل الجديد من الأغطية الخدمة مع أول رحلة لـH3؛ وتقاعدت H-IIA عام 2025."
      ]
    },
    "products": {
      "H3 Payload Fairing": [
        "غطاء حمولة H3",
        "غطاء حمولة مركّب",
        "مركبة الإطلاق الثقيلة H3",
        "جميع رحلات H3 منذ 2023",
        "هيكل خفيف من طبقات مركّبة على هيئة خلايا نحل؛ يُصنع في Gifu ويُجمع في Harima."
      ],
      "H-IIA/H-IIB & Epsilon Fairings": [
        "أغطية H-IIA وH-IIB وEpsilon",
        "غطاء حمولة",
        "مركبات الإطلاق الوطنية اليابانية",
        "رحلات استمرت ثلاثة عقود حتى تقاعد H-IIA عام 2025",
        "تصاميم بحمولة واحدة أو اثنتين وبقطر يصل إلى 4 أمتار. وصُنع غطاء مركبة الشحن HTV ضمن هذا الخط أيضاً."
      ],
      "Payload Attach Fittings & Structures": [
        "وصلات وهياكل تثبيت الحمولة",
        "هيكل ربط الحمولة",
        "عائلتا H-IIA وH3",
        "فصل الأقمار عن المرحلة العليا في كل عملية إطلاق",
        "حلقة التثبيت وآلية فصل القمر. ويشمل سجل الشركة أيضاً تصميم مجمع الإطلاق في تانيغاشيما."
      ],
      "Space Robotics & Kibo Hardware": [
        "روبوتات الفضاء وتجهيزات Kibo",
        "روبوتات وهياكل مدارية",
        "محطة الفضاء الدولية",
        "وحدة Kibo اليابانية والقمر الاختباري ETS-VII",
        "أتاحت آلية الالتحام في ETS-VII أول التحام ذاتي لمركبتين فضائيتين في العالم."
      ],
      "Reentry Systems": [
        "أنظمة العودة",
        "هيكل ودرع حراري",
        "الحمولات القابلة للاستعادة",
        "كبسولة الاختبار USERS؛ أُطلقت عام 2002 واستُعيدت عام 2003",
        "هيكل ودرع حراري لكبسولة تجارب الجاذبية الصغرى، استُعيدت من المحيط سليمةً."
      ]
    }
  },
  "comat": {
    "history": "تأسست Comat عام 1977 قرب تولوز، وبدأت بتجهيزات الرحلات المأهولة ومعدات تجارب الجاذبية الصغرى. وعلى مدى أربعة عقود صنعت آليات دقيقة لصالح CNES وESA وكبرى الشركات المتعاقدة. وحلّقت معداتها على عربة Curiosity ومحطة الفضاء الدولية. ويعمل لديها نحو 100 شخص وهي جزء من مجموعة Agora الصناعية. وفي أواخر العقد الثاني من الألفية أطلقت خط منتجاتها للأقمار الصغيرة، الذي يشمل عجلات ردّ الفعل والهوائيات القابلة للنشر والدفع الكهربائي. وتستخدم كوكبة Kinéis الفرنسية عجلاتها وهوائياتها.",
    "productHistory": "انتقلت من معدات مخصصة للمهمات العلمية إلى منتجات جاهزة للكوكبات؛ وصنعت وحدها 100 عجلة ردّ فعل لكوكبة Kinéis.",
    "customers": {
      "CNES and ESA": "وكالتا CNES وESA",
      "Airbus and Thales Alenia": "Airbus وThales Alenia",
      "Kinéis and Hemeria": "Kinéis وHemeria",
      "U-Space and Dhruva Space": "U-Space وDhruva Space"
    },
    "missions": {
      "Kinéis: one hundred wheels and 25 deployable antennas for Europe's first IoT constellation": "Kinéis: مئة عجلة و25 هوائياً قابلاً للنشر لأول كوكبة إنترنت أشياء أوروبية",
      "Hardware on the Curiosity rover and the International Space Station": "معدات على عربة Curiosity ومحطة الفضاء الدولية",
      "Battery radiators for 648+ OneWeb satellites": "مشعات بطاريات لأكثر من 648 قمراً من OneWeb"
    },
    "plans": {
      "Expanding wheel and antenna sales to defense and export markets": "توسيع مبيعات العجلات والهوائيات لأسواق الدفاع والتصدير",
      "Developing the next generation of plasma electric propulsion": "تطوير الجيل التالي من الدفع الكهربائي بالبلازما",
      "High-volume production for future constellations": "الإنتاج الكمي للكوكبات المستقبلية"
    },
    "milestones": {
      "1977|Founded": [
        "التأسيس",
        "بدأت الشركة قرب تولوز بصناعة معدات الرحلات المأهولة وتجارب الجاذبية الصغرى."
      ],
      "2012|Reaching Mars": [
        "الوصول إلى المريخ",
        "وصلت معدات Comat إلى المريخ على متن عربة Curiosity التابعة لـNASA."
      ],
      "2021|Kinéis antenna tests": [
        "اختبارات هوائيات Kinéis",
        "اجتازت الهوائيات الثلاثية القابلة للنشر اختبارات التحقق لدى CNES."
      ],
      "2023|Dhruva Space deal": [
        "اتفاق Dhruva Space",
        "اتفاق لتوريد عجلات ومحركات ألواح شمسية وألواح طاقة إلى الشركة الهندية."
      ],
      "2024|Kinéis launch": [
        "إطلاق Kinéis",
        "حلقت الأقمار الخمسة الأولى مزودة بعجلات وهوائيات من Comat."
      ],
      "2025|Busy year": [
        "عام حافل",
        "حلّق القمران Pandore وSOAP بدفع وعجلات من Comat؛ كما خدمت عجلاتها مهمة دفاعية أمريكية."
      ]
    },
    "products": {
      "RW20–RW60 Reaction Wheels": [
        "عجلات ردّ الفعل RW20–RW60",
        "عجلة ردّ فعل",
        "أقمار نانوية حتى أقمار بكتلة 500 كغ",
        "أقمار Kinéis الـ25 ومهمة دفاعية أمريكية مصنفة وعملاء حول العالم",
        "عائلة من ثلاثة أحجام بعزوم زخم مختلفة. أُنتجت 100 وحدة تسلسلياً لصالح Kinéis."
      ],
      "Deployable UHF-S Antennas": [
        "هوائيات UHF-S القابلة للنشر",
        "هوائي ذاتي النشر",
        "الأقمار النانوية",
        "أقمار Kinéis الـ25، كتلة كل منها 28 كغ",
        "تنتشر ذاتياً بعد دقائق من انفصال القمر عن الصاروخ. تصميم حاصل على براءة بالتعاون مع Cobham، وطُوّر اعتماداً على أبحاث CNES."
      ],
      "Pointing Mechanisms & SADM": [
        "آليات التوجيه وSADM",
        "آلية دقيقة",
        "أقمار العلوم والاتصالات",
        "برامج CNES وESA واتفاق مع Dhruva Space الهندية",
        "تشمل آليات التوجيه والمحركات الدوارة والأذرع القابلة للنشر ومضخات الفضاء، مستندة إلى خبرة هندسية دقيقة تمتد 40 عاماً."
      ],
      "Plasma Jet Pack Electric Propulsion": [
        "حزمة Plasma Jet Pack للدفع الكهربائي",
        "دافع كهربائي",
        "أقمار CubeSat والأقمار النانوية",
        "قمرا U-Space من فئة 12U، Pandore وSOAP، منذ 2025",
        "دافع بلازمي مدمج للمناورات الدقيقة. وحلّق على القمرين مع عجلات Comat."
      ],
      "OneWeb Battery Radiators": [
        "مشعات بطاريات OneWeb",
        "معدات للتحكم الحراري",
        "أقمار الكوكبات",
        "أكثر من 648 قمراً على منصة Arrow التابعة لـAirbus",
        "مشعّ بطاريات لخط Airbus الإنتاجي في تولوز، ودليل على قدرة Comat على إنتاج مكوّنات طيران بكميات كبيرة."
      ]
    }
  },
  "mt-aerospace": {
    "history": "تعود جذور الشركة إلى ذراع MAN التقنية عام 1969. ومنذ بداية برنامج Ariane وهي تصنع خزانات عائلة الصواريخ. وفي 2005 اشترتها OHB وشريك استثماري فتحولت إلى MT Aerospace. وصُنعت في أوغسبورغ خزانات الهيدروجين والأكسجين لمئة صاروخ Ariane 5، وافتُتحت خطوط إنتاج Ariane 6 الجديدة عام 2018. وتبلغ مساهمة الشركة نحو 10% من مركبة الإطلاق كاملة. كما أنشأت شركتها التابعة MT Mechatronics تجهيزات منصة الإطلاق في كورو. وفي أكتوبر 2025 أصبحت OHB المساهم الوحيد.",
    "productHistory": "من خزانات أولى مركبات Ariane إلى سبيكة الألومنيوم والليثيوم في Ariane 6 والخزانات المركّبة بلا بطانة الداخلية لمشروع PHOEBUS.",
    "customers": {
      "ArianeGroup": "مجموعة ArianeGroup",
      "ESA": "وكالة الفضاء الأوروبية (ESA)",
      "Boeing and NASA": "Boeing وNASA",
      "CNES": "وكالة الفضاء الفرنسية (CNES)"
    },
    "missions": {
      "Tanks for one hundred Ariane 5s and every Ariane 6 flight": "خزانات مئة مركبة Ariane 5 وكل رحلات Ariane 6",
      "Tank domes for the SLS Moon rocket's upper stage": "قباب خزانات للمرحلة العليا من صاروخ القمر SLS",
      "Building the mechanical facilities of the Ariane 6 pad at Kourou": "إنشاء التجهيزات الميكانيكية لمنصة Ariane 6 في كورو"
    },
    "plans": {
      "PHOEBUS composite tanks for Ariane 6 Block 2": "خزانات PHOEBUS المركّبة للنسخة Ariane 6 Block 2",
      "Series production for 27 rockets through flight 42": "الإنتاج المتسلسل لـ27 صاروخاً حتى الرحلة 42",
      "High-pressure tanks for light methane launchers": "خزانات ضغط عالٍ لمركبات الإطلاق الخفيفة العاملة بالميثان"
    },
    "milestones": {
      "1969|MAN roots": [
        "جذور MAN",
        "بدأ ذراع MAN التقني تصنيع هياكل الفضاء، وأصبح مورّد خزانات عائلة Ariane."
      ],
      "2005|MT Aerospace born": [
        "تأسيس MT Aerospace",
        "اشترت OHB وشريك استثماري الشركة من مجموعة MAN."
      ],
      "2018|Ariane 6 lines": [
        "خطوط Ariane 6",
        "افتُتحت منشآت حديثة في أوغسبورغ وشُحنت أول خزان هيدروجين لـAriane 6 إلى بريمن."
      ],
      "2022|PHOEBUS contract": [
        "عقد PHOEBUS",
        "وُقّع عقد بقيمة 35 مليون يورو لتطوير خزانات مركّبة للمرحلة العليا."
      ],
      "2024|Ariane 6 maiden flight": [
        "الرحلة الأولى لـAriane 6",
        "حلّقت خزانات وهياكل أوغسبورغ في الإطلاق التاريخي الأول."
      ],
      "2025|27-rocket series": [
        "سلسلة من 27 صاروخاً",
        "وُقّع عقد إنتاج للرحلات 16–42، وأصبحت OHB المالك الوحيد."
      ]
    },
    "products": {
      "Ariane 6 Cryogenic Tanks": [
        "خزانات Ariane 6 المبردة",
        "خزان مادة دافعة مبردة",
        "المراحل المركزية والعليا لـAriane 6",
        "كل رحلات Ariane 6؛ ويغطي عقد الإنتاج الرحلات 16 إلى 42",
        "سبيكة خفيفة من الألومنيوم والليثيوم بدقة تصل إلى عُشر المليمتر. تُشكّل الأجزاء في أوغسبورغ وتُلحم في بريمن."
      ],
      "Launcher Metallic Structures": [
        "هياكل معدنية لمركبات الإطلاق",
        "هياكل مؤهلة للطيران",
        "مركبة Ariane 6",
        "هياكل ما بين الخزانات، وأغطية المعززات الأمامية والخلفية، وأجزاء من محرك Vulcain 2.1",
        "تشكيل المعادن مع المعالجة الذكية بالطرق الكروي. ويضبط الذكاء الاصطناعي الضربات للحفاظ على الأداء وخفض التكلفة."
      ],
      "PHOEBUS Composite Tanks": [
        "خزانات PHOEBUS المركّبة",
        "خزان مركّب بلا بطانة",
        "المرحلة العليا من الجيل التالي لـAriane 6",
        "النسخة المستقبلية Ariane 6 Block 2",
        "خزانات هيدروجين وأكسجين مصنوعة بالكامل من ألياف الكربون ومن دون بطانة معدنية داخلية. وُقّع عقد بقيمة 35 مليون يورو مع ArianeGroup عام 2022."
      ],
      "NASA SLS Tank Domes": [
        "قباب خزانات NASA SLS",
        "مقاطع خزانات مبردة",
        "المرحلة العليا للاستكشاف في SLS",
        "صاروخ القمر التابع لـNASA ضمن برنامج Artemis",
        "مقاطع قبة خزان الهيدروجين للمرحلة العليا للاستكشاف، بطلب من Boeing. وتعزز المشروعَ شراكةٌ عبر الأطلسي لصالح أوغسبورغ."
      ],
      "Launch Pad Equipment": [
        "معدات منصة الإطلاق",
        "منشآت أرضية",
        "منصة Ariane 6 في كورو",
        "مجمع الإطلاق ELA-4 منذ 2024",
        "أنشأت الشركة التابعة MT Mechatronics التجهيزات الميكانيكية للمنصة لصالح وكالة الفضاء الفرنسية."
      ]
    }
  },
  "coaes": {
    "history": "تعود جذور الشركة إلى Cobham البريطانية التي تأسست عام 1934، وكان لها ذراع للإلكترونيات المتقدمة في الولايات المتحدة. وفي 2020 اشترى صندوق Advent شركة Cobham، وتحول الذراع إلى شركة أمريكية مستقلة باسم CAES. وفي 2023 فُصلت وحدة الأنظمة الفضائية وبِيعت لشركة أخرى، وتركز نشاط CAES على إلكترونيات الترددات الراديوية والدوائر الدقيقة المقاومة للإشعاع. ولدى مركزها للدوائر الدقيقة في كولورادو سبرينغز خبرة طويلة في تصنيع الدوائر المؤهلة للفضاء. واشترت Honeywell الشركة كاملة في أغسطس 2024 مقابل 1.9 مليار دولار؛ وكان لديها حينها 2,200 موظف و13 منشأة في أمريكا الشمالية.",
    "productHistory": "تطورت من إلكترونيات الطيران والفضاء لدى Cobham إلى دوائر فضائية مقاومة للإشعاع وإدارة إشارات الترددات الراديوية تحت مظلة Honeywell.",
    "customers": {
      "US Department of Defense": "وزارة الدفاع الأمريكية",
      "US satellite primes": "المقاولون الرئيسيون للأقمار الأمريكية",
      "Commercial new-space programs": "برامج الفضاء التجارية الناشئة"
    },
    "missions": {
      "Colorado Springs rad-hard microcircuits on US satellites": "دوائر دقيقة مقاومة للإشعاع من مركز كولورادو سبرينغز على أقمار أمريكية",
      "RF electronics on the F-35 fighter and SPY-6 radar": "إلكترونيات RF لمقاتلة F-35 ورادار SPY-6",
      "Antennas and positioning electronics for the satellite industry": "هوائيات وإلكترونيات تحديد الموقع لقطاع الأقمار الصناعية"
    },
    "plans": {
      "Full integration into Honeywell's space and defense portfolio": "الاندماج الكامل ضمن محفظة Honeywell للفضاء والدفاع",
      "Expanding rad-hard circuits for commercial new space": "توسيع الدوائر المقاومة للإشعاع لسوق الفضاء التجاري",
      "Advancing end-to-end RF signal management": "تطوير إدارة متكاملة لإشارات RF من طرف إلى طرف"
    },
    "milestones": {
      "1934|Cobham roots": [
        "جذور Cobham",
        "تأسست الشركة الأم البريطانية Cobham."
      ],
      "2020|US standalone": [
        "الاستقلال في الولايات المتحدة",
        "بعد شراء Advent لشركة Cobham، أصبح ذراع الإلكترونيات المتقدمة شركة CAES مستقلة."
      ],
      "2023|Space unit carve-out": [
        "فصل وحدة الفضاء",
        "بِيعت وحدة الأنظمة الفضائية إلى Veritas، وركزت الشركة على إلكترونيات RF."
      ],
      "2024|Honeywell deal": [
        "اتفاق Honeywell",
        "أُعلن في يونيو عن صفقة استحواذ بقيمة 1.9 مليار دولار."
      ],
      "2024|Joining Honeywell": [
        "الانضمام إلى Honeywell",
        "أُغلقت الصفقة في 30 أغسطس، وانتقل 2,200 موظف و13 منشأة إلى المالك الجديد."
      ]
    },
    "products": {
      "Radiation-hardened Microelectronics": [
        "إلكترونيات دقيقة مقاومة للإشعاع",
        "دوائر دقيقة مؤهلة للفضاء",
        "الأقمار الحكومية والتجارية",
        "أقمار أمريكية، من الأنظمة الاستراتيجية إلى الفضاء التجاري الناشئ",
        "دوائر محصّنة ضد إشعاع المدار. ولدى مركز كولورادو سبرينغز خبرة تمتد عقوداً في هذه التقنية."
      ],
      "RF Technologies & Antennas": [
        "تقنيات RF والهوائيات",
        "إلكترونيات الترددات الراديوية (RF)",
        "الأقمار والمنصات الدفاعية",
        "أقمار الاتصالات وأنظمة الرادار",
        "هوائيات وسلسلة متكاملة لإدارة إشارات RF، من المستقبل إلى جهاز الإرسال."
      ],
      "Satellite Positioning Electronics": [
        "إلكترونيات تحديد موقع الأقمار",
        "إلكترونيات الأقمار الصناعية",
        "الأقمار التجارية والحكومية",
        "الأقمار الأمريكية وقطاع الطيران والفضاء الأوسع",
        "أنظمة تحديد الموقع ومنتجات كهربائية عالية الاعتمادية ومؤهلة للطيران."
      ],
      "Defense Platform Electronics": [
        "إلكترونيات المنصات الدفاعية",
        "إلكترونيات دفاعية",
        "الطائرات والصواريخ والرادارات",
        "مقاتلات F-35 وصواريخ AMRAAM ورادار SPY-6 البحري",
        "إلكترونيات RF لمنصات الدفاع الأمريكية الحيوية؛ ويأتي منها الجزء الأكبر من إيرادات الشركة."
      ]
    }
  },
  "apco-technologies": {
    "history": "أسس أندريه بوجان APCO عام 1992 في فيفي بسويسرا. وافتتحت الشركة مكتباً في كورو عام 1997، لتصبح أول شركة سويسرية لها موظفون دائمون في ميناء الفضاء الأوروبي. وانتقلت عام 2008 إلى منشآت صُممت خصيصاً لها في إيغل. وافتُتحت عام 2018 قاعة إنتاج سابعة مخصصة لـAriane 6. وتدير اليوم ورشاً بمساحة تقارب 12,000 م² تضم غرفاً نظيفة، فيما يجري الإنتاج كله في سويسرا. ويعمل لديها أكثر من 400 شخص في سويسرا وفرنسا وغويانا الفرنسية. وما زالت مملوكة لعائلة بوجان؛ وتتولى أود بوجان، من الجيل الثاني، منصب الرئيسة التنفيذية منذ 2017.",
    "productHistory": "بدأت بمعدات الدعم الأرضي لمركبات الإطلاق، ثم توسعت تدريجياً إلى هياكل الطيران. وتشارك اليوم في مركبات الإطلاق وأقمار العلوم الأوروبية.",
    "customers": {
      "ESA": "وكالة الفضاء الأوروبية (ESA)",
      "ArianeGroup": "مجموعة ArianeGroup",
      "Europe's satellite primes": "المقاولون الرئيسيون للأقمار الأوروبية",
      "Vega and US launcher programs": "برامج مركبات Vega والإطلاق الأمريكية"
    },
    "missions": {
      "Ariane 6 upper and lower booster attachments and nose caps on every flight": "وصلات المعززات العلوية والسفلية وأغطية المقدمة في كل رحلة لـAriane 6",
      "Structures for Biomass and Meteosat Third Generation": "هياكل لمهمتي Biomass وMeteosat الجيل الثالث",
      "Door mechanisms for Euclid's camera and Solar Orbiter's SPICE": "آليات أبواب كاميرا Euclid وأداة SPICE على Solar Orbiter"
    },
    "plans": {
      "Series production of booster attachments for Ariane 6's rising flight rate": "إنتاج متسلسل لوصلات المعززات لمواكبة ارتفاع وتيرة رحلات Ariane 6",
      "More satellite structures for Europe's Earth observation missions": "تصنيع مزيد من هياكل أقمار رصد الأرض الأوروبية",
      "Continued payload processing services at Kourou": "مواصلة خدمات تجهيز الحمولات في كورو"
    },
    "milestones": {
      "1992|Founded": [
        "التأسيس",
        "أسس أندريه بوجان الشركة في فيفي بسويسرا."
      ],
      "1997|Kourou presence": [
        "الحضور في كورو",
        "أصبحت أول شركة سويسرية بموظفين دائمين في ميناء الفضاء الأوروبي."
      ],
      "2008|Move to Aigle": [
        "الانتقال إلى إيغل",
        "افتُتحت منشآت صُممت خصيصاً للشركة في إيغل، وتوسعت مراراً منذ ذلك الحين."
      ],
      "2017|Second generation": [
        "الجيل الثاني",
        "أصبحت أود بوجان الرئيسة التنفيذية بعد أن شغلت منصب المديرة المالية ثمانية أعوام."
      ],
      "2018|Ariane 6 hall": [
        "قاعة Ariane 6",
        "دخلت قاعة الإنتاج السابعة المخصصة لـAriane 6 الخدمة، وبلغت مساحة الورش نحو 12,000 م²."
      ],
      "2024|Ariane 6 maiden flight": [
        "الرحلة الأولى لـAriane 6",
        "خدمت وصلات المعززات وأغطية المقدمة ومعدات الدعم الأرضي من APCO الرحلة الأولى."
      ]
    },
    "products": {
      "Ariane 6 Booster Attachments & Nose Cap": [
        "وصلات معززات Ariane 6 وغطاء المقدمة",
        "هيكل طيران لمركبة الإطلاق",
        "Ariane 6 بمعززين أو أربعة",
        "كل رحلات Ariane 6 منذ 2024",
        "تشمل وصلات المعززات الصلبة العلوية والسفلية وأغطية مقدمتها. ويوفر كل معزز قوة دفع تعادل أكثر من 35 محركاً نفاثاً."
      ],
      "Satellite Structures": [
        "هياكل الأقمار الصناعية",
        "هياكل وألواح أساسية",
        "أقمار رصد الأرض والاتصالات",
        "Biomass وMTG وSentinel-5P وغيرها",
        "هياكل خفيفة معدنية ومركّبة مع التوصيلات والتحكم الحراري، تُسلّم متكاملة إلى المقاولين الأوروبيين الرئيسيين."
      ],
      "Science Instrument Structures & Mechanisms": [
        "هياكل وآليات أجهزة العلوم",
        "هياكل لأجهزة دقيقة",
        "المهمات العلمية الأوروبية",
        "Euclid وEarthCARE وSolar Orbiter وSentinel-2 وSentinel-3",
        "هياكل للأجهزة وضفائر توصيل وتحكم حراري. كما صممت هذه الوحدة آليات أبواب كاميرا Euclid وأداة SPICE على Solar Orbiter."
      ],
      "Mechanical Ground Support Equipment": [
        "معدات الدعم الأرضي الميكانيكية",
        "معدات أرضية",
        "مركبات الإطلاق والأقمار الكبيرة",
        "Ariane 6 وVega وSoyuz وVulcan وAtlas 5، وأقمار مثل JUICE وEuclid",
        "حاويات نقل مضبوطة المناخ من أوروبا إلى كورو، ورصيف تغليف الحمولات ومقطورة الهياكل المركّبة العليا."
      ],
      "Kourou Spaceport Services": [
        "خدمات ميناء كورو الفضائي",
        "التشغيل والصيانة",
        "ميناء الفضاء الأوروبي",
        "منشآت تجهيز الحمولات منذ 1997",
        "تشغيل معدات تجهيز الحمولات وصيانتها في غويانا الفرنسية، بفضل وجود موظفين دائمين."
      ]
    }
  },
  "airbus-space": {
    "history": "تأسست Airbus Defence and Space عام 2014 بدمج وحدتي الفضاء والدفاع في مجموعة Airbus، مستندةً إلى إرث Astrium ورواد صناعة الفضاء الأوروبية. ويتركز تصنيع الأقمار في تولوز. وصنعت الشركة كامل الجيل الأول من أسطول OneWeb، كما أرسلت عائلة Eurostar عشرات أقمار الاتصالات الثقيلة إلى المدار. وفي ديسمبر 2024 فازت بطلب من Eutelsat لإنتاج 100 قمر إضافي لـOneWeb. وارتفع الطلب عام 2026 بمقدار 340 قمراً ليصل إلى 440، وافتُتح خط إنتاج تسلسلي جديد في تولوز. ومن المخطط أن تندمج أذرع الأقمار لدى Airbus وThales وLeonardo في مشروع مشترك واحد ابتداءً من 2027.",
    "productHistory": "انتقلت من عائلة Eurostar التقليدية إلى Eurostar Neo، ثم إلى OneSat القابل لإعادة التهيئة بالبرمجيات وإنتاج الأقمار للكوكبات على نطاق واسع.",
    "customers": {
      "Eutelsat and OneWeb": "Eutelsat وOneWeb",
      "ESA": "وكالة الفضاء الأوروبية (ESA)",
      "Inmarsat and global operators": "Inmarsat ومشغّلون عالميون",
      "European governments": "حكومات أوروبية"
    },
    "missions": {
      "Building the entire first OneWeb generation; 600+ satellites": "تصنيع كامل الجيل الأول من OneWeb، بأكثر من 600 قمر",
      "Prime contractor on several Copernicus Sentinel satellites": "المقاول الرئيسي لعدة أقمار Sentinel ضمن برنامج Copernicus",
      "Eurostar Neo under ESA's Neosat partnership project": "منصة Eurostar Neo ضمن شراكة Neosat مع ESA"
    },
    "plans": {
      "Delivering 440 next-gen OneWeb satellites from late 2026": "تسليم 440 قمراً من الجيل التالي لـOneWeb ابتداءً من أواخر 2026",
      "Building the first IRIS2 layer platforms by 2029": "بناء منصات الطبقة الأولى من IRIS2 بحلول 2029",
      "The Bromo joint venture with Thales and Leonardo from 2027": "إطلاق المشروع المشترك Bromo مع Thales وLeonardo ابتداءً من 2027"
    },
    "milestones": {
      "2014|Company formed": [
        "تأسيس الشركة",
        "اندماج وحدات الفضاء التابعة لمجموعة Airbus، مع انتقال إرث Astrium إليها."
      ],
      "2019|OneWeb fleet": [
        "أسطول OneWeb",
        "بدأ الإنتاج التسلسلي للجيل الأول من OneWeb؛ ووصل العدد النهائي إلى أكثر من 600 قمر."
      ],
      "2022|First Eurostar Neo": [
        "أول Eurostar Neo",
        "وصل Hotbird 13F إلى المدار بعد اختبارات كاملة في تولوز."
      ],
      "2024|100-satellite deal": [
        "عقد 100 قمر",
        "أسندت Eutelsat إلى Airbus توسيع أسطول OneWeb، مع بدء التسليم أواخر 2026."
      ],
      "2026|Jump to 440": [
        "التوسع إلى 440 قمراً",
        "أُضيف طلب لـ340 قمراً، وافتُتح خط إنتاج جديد في تولوز، وسُلّمت أول 32 وحدة."
      ],
      "2026|IRIS2 platforms": [
        "منصات IRIS2",
        "عقد لبناء ما لا يقل عن 66 قمراً من كوكبة أوروبا السيادية ودمجها."
      ]
    },
    "products": {
      "Eurostar Neo": [
        "منصة Eurostar Neo",
        "منصة اتصالات للمدار الثابت (GEO)",
        "أقمار اتصالات ثقيلة",
        "قمرا Eutelsat Hotbird 13F و13G منذ 2022",
        "جيل جديد طُوّر ضمن شراكة Neosat مع ESA. وأثبتت 16 طلبية لـNeosat قدرة أوروبا التنافسية."
      ],
      "OneSat": [
        "قمر OneSat",
        "قمر اتصالات معرّف بالبرمجيات",
        "اتصالات قابلة لإعادة التهيئة",
        "طلبيات من عدة مشغّلين دوليين",
        "يمكن ضبط التغطية والسعة والتردد من المدار؛ وهو استجابة Airbus لسوق سريع التغير."
      ],
      "OneWeb Series & Arrow Platform": [
        "إنتاج OneWeb ومنصة Arrow",
        "قمر صغير للكوكبات",
        "مدار أرضي منخفض (LEO)؛ إنتاج تسلسلي",
        "أكثر من 600 قمر من الجيل الأول و440 من الجيل التالي قيد الطلب",
        "صُممت منصة Arrow للإنتاج الكمي. ويضيف الجيل الجديد تكامل 5G وبنية متوافقة مع IRIS2."
      ],
      "Earth Observation Satellites": [
        "أقمار رصد الأرض",
        "أقمار للرصد والعلوم",
        "من Pléiades Neo إلى أقمار Sentinel",
        "برنامج Copernicus الأوروبي والعملاء الحكوميون",
        "المقاول الرئيسي لعدة أقمار Sentinel، ومصنّع كوكبة Pléiades Neo التجارية بدقة 30 سم."
      ],
      "IRIS2 Platforms": [
        "منصات IRIS2",
        "قمر لكوكبة سيادية",
        "الطبقة الأولى؛ 66 قمراً على الأقل",
        "كوكبة أوروبا الآمنة؛ التسليم ابتداءً من 2029",
        "بموجب عقد سبتمبر 2026، تصنع Airbus المنصات وتدمج حمولات Thales."
      ]
    }
  },
  "thales-alenia": {
    "history": "تأسست Thales Alenia Space عام 2007 من الشركة السابقة Alcatel Alenia؛ وتمتلك Thales الفرنسية 67% منها وLeonardo الإيطالية 33%. ويقع مقرها في كان ويعمل لديها نحو 8,500 موظف. وصنعت عدة وحدات مضغوطة لمحطة الفضاء الدولية، منها القبة الشهيرة Cupola ومختبر Columbus. ومنذ 1977 تولت دور المقاول الرئيسي لسبعة عشر قمراً للأرصاد من عائلة Meteosat، وظلت سنوات في صدارة سوق اتصالات GEO الأوروبية. كما تصنع هياكل الضغط لمركبات الشحن Cygnus. وفي 2026 تعاقدت على حمولات الاتصالات لـ330 قمراً من IRIS2، وتتولى أيضاً القيادة الصناعية لعربة ExoMars الجوالة.",
    "productHistory": "من Spacebus التقليدية إلى Spacebus Neo، ثم Space Inspire القابل لإعادة التهيئة من المدار.",
    "customers": {
      "ESA and EUMETSAT": "وكالتا ESA وEUMETSAT",
      "Eutelsat and global operators": "Eutelsat ومشغّلون عالميون",
      "NASA and Northrop Grumman": "NASA وNorthrop Grumman",
      "European governments": "حكومات أوروبية"
    },
    "missions": {
      "The ISS Cupola plus Harmony, Tranquility and Columbus": "قبة Cupola ووحدات Harmony وTranquility وColumbus في محطة الفضاء الدولية",
      "Seventeen Meteosat satellites since 1977": "17 قمراً من Meteosat منذ 1977",
      "The SWOT satellite revolutionizing oceanography with NASA and CNES": "القمر SWOT الذي أحدث نقلة في علم المحيطات بالتعاون مع NASA وCNES"
    },
    "plans": {
      "Delivering payloads for the 330 IRIS2 satellites": "تسليم حمولات لـ330 قمراً من IRIS2",
      "Completing Italy's IRIDE constellation with 13 satellites": "استكمال كوكبة IRIDE الإيطالية المكوّنة من 13 قمراً",
      "Launching the ExoMars rover in 2028; the Bromo merger from 2027": "إطلاق عربة ExoMars عام 2028 وبدء اندماج Bromo عام 2027"
    },
    "milestones": {
      "2007|Joint venture formed": [
        "تأسيس المشروع المشترك",
        "استحوذت Thales على حصة Alcatel، وبدأت بذلك Thales Alenia Space."
      ],
      "2010|Cupola delivered": [
        "تسليم Cupola",
        "وصلت القبة الشهيرة ذات النوافذ السبع إلى المدار."
      ],
      "2022|Record year": [
        "عام قياسي",
        "أُطلقت Konnect VHTS وأول مصوّر MTG وقمر SWOT لدراسة المحيطات."
      ],
      "2026|IRIS2 payloads": [
        "حمولات IRIS2",
        "وُقّع عقد لتوريد حمولات لـ330 قمراً؛ وأُطلق أيضاً Sentinel-3C وFLEX."
      ],
      "2026|Sentinel NG prime": [
        "المقاول الرئيسي لـSentinel NG",
        "حصلت الشركة على عقد المرحلة الأولى من ESA لقمرين من الجيل التالي لـSentinel-1."
      ],
      "2028|ExoMars ahead": [
        "الاستعداد لـExoMars",
        "تنطلق عربة أوروبا الجوالة، تحت القيادة الصناعية للشركة، من فلوريدا."
      ]
    },
    "products": {
      "Space Inspire": [
        "قمر Space Inspire",
        "قمر اتصالات معرّف بالبرمجيات",
        "مدار ثابت (GEO)؛ تصميم مدمج",
        "طلبيات مستمرة منذ 2022؛ وعقد Es'hailSat القطري عام 2026",
        "يعيد توزيع السعة والتغطية من المدار، عبر أي نطاق ترددي."
      ],
      "Spacebus Neo": [
        "منصة Spacebus Neo",
        "منصة اتصالات عالية السعة",
        "مدار ثابت (GEO)؛ دفع كهربائي",
        "Eutelsat Konnect VHTS، أقوى قمر أوروبي عام 2022",
        "صُممت لتوفير إنترنت سريع واسع التغطية، بما في ذلك المناطق الأوروبية غير المخدومة."
      ],
      "Meteosat Weather Satellites": [
        "أقمار Meteosat للأرصاد",
        "أرصاد جوية من المدار الثابت (GEO)",
        "ثلاثة أجيال؛ 17 قمراً",
        "يتواصل نشر الجيل الثالث؛ وأُطلق المصوّر الثاني في يوليو 2026",
        "المقاول الرئيسي منذ أول قمر Meteosat عام 1977 وحتى الأقمار الستة للجيل الثالث."
      ],
      "ISS Pressurized Modules": [
        "وحدات مضغوطة لمحطة الفضاء الدولية",
        "هياكل مأهولة",
        "محطة الفضاء الدولية",
        "Cupola وHarmony وTranquility وColumbus وهياكل ضغط Cygnus",
        "ثاني أكبر مورّد صناعي للمحطة بعد Boeing. وما زالت جميع هياكل Cygnus تُصنع في تورينو."
      ],
      "IRIS2 Payloads": [
        "حمولات IRIS2",
        "حمولات اتصالات آمنة",
        "330 قمراً في المدار الأرضي المنخفض (LEO)",
        "كوكبة أوروبا السيادية؛ حزمة بنحو 500 مليون يورو",
        "تورّد جميع حمولات Ka الحكومية والحمولات المزدوجة Ku/Ka."
      ]
    }
  },
  "ohb": {
    "history": "بدأت جذور OHB في متجر لمعدات الملاحة البحرية في بريمن لم يتجاوز موظفوه خمسة أشخاص. واشترته عائلة Fuchs عام 1981 ووجهته نحو الفضاء. وحلّق القمر الصغير BremSat على مكوك Discovery عام 1994. وتمثلت رؤية مانفرد Fuchs في أقمار أصغر وأقل تكلفة. واشترت الشركة MT Aerospace عام 2005، وفازت بعقد SmallGEO من ESA عام 2007. وفي 2010 فازت بعقد قيمته 566 مليون يورو لإنتاج 14 قمراً من Galileo؛ وانتهى بها الأمر إلى تصنيع الأقمار الـ34 للجيل التشغيلي الأول. ويعمل لديها اليوم نحو 3,600 موظف في 15 موقعاً، وتجاوزت إيراداتها 1.2 مليار يورو عام 2025. وما زالت عائلة Fuchs تقود الشركة.",
    "productHistory": "انتقلت من أقمار جامعية صغيرة إلى الملاحة عبر Galileo، ثم أقمار الطقس من الجيل الثالث وأقمار الاستطلاع الراداري.",
    "customers": {
      "ESA": "وكالة الفضاء الأوروبية (ESA)",
      "The German government and military": "الحكومة والجيش الألمانيان",
      "EUMETSAT": "منظمة EUMETSAT",
      "Hispasat and operators": "Hispasat ومشغّلون آخرون"
    },
    "missions": {
      "All 34 first-generation operational Galileo satellites": "جميع أقمار Galileo التشغيلية الـ34 من الجيل الأول",
      "The platforms of Europe's third-generation weather satellites": "منصات أقمار الطقس الأوروبية من الجيل الثالث",
      "The SARah radar reconnaissance system for the German military": "منظومة الاستطلاع الراداري SARah للجيش الألماني"
    },
    "plans": {
      "Completing deployment of the six MTG satellites": "استكمال نشر الأقمار الستة من MTG",
      "Competing in Galileo's second generation and Europe's security programs": "المنافسة على الجيل الثاني من Galileo وبرامج الأمن الأوروبية",
      "Expanding production with full MT Aerospace ownership since 2025": "توسيع الإنتاج بعد تملك MT Aerospace بالكامل منذ 2025"
    },
    "milestones": {
      "1981|The Fuchs family arrives": [
        "وصول عائلة Fuchs",
        "اشترت Christa Fuchs المتجر الصغير في بريمن، وبدأ مسار الشركة في الفضاء."
      ],
      "1994|BremSat in orbit": [
        "BremSat في المدار",
        "حلّق أحد أوائل الأقمار الألمانية الصغيرة على متن مكوك Discovery."
      ],
      "2005|MT Aerospace purchase": [
        "الاستحواذ على MT Aerospace",
        "انضمت إلى المجموعة الشركة المصنّعة لخزانات عائلة Ariane."
      ],
      "2010|Galileo contract": [
        "عقد Galileo",
        "عقد بقيمة 566 مليون يورو لإنتاج 14 قمراً؛ ثم تولت الشركة تصنيع أقمار الجيل الأول الـ34 جميعها."
      ],
      "2017|First SmallGEO": [
        "أول SmallGEO",
        "وصل القمر Hispasat 36W-1 إلى المدار، مثبتاً نجاح المنصة المعيارية."
      ],
      "2022|EnMAP launched": [
        "إطلاق EnMAP",
        "دخل قمر ألمانيا فائق الأطياف الخدمة بعد سنوات من التطوير."
      ]
    },
    "products": {
      "Galileo FOC Satellites": [
        "أقمار Galileo التشغيلية",
        "قمر ملاحي",
        "34 قمراً في مدار متوسط الارتفاع (MEO)",
        "العمود الفقري لنظام الملاحة الأوروبي",
        "تولت OHB المقاولة الرئيسية، فيما صنعت SSTL حمولات الملاحة."
      ],
      "SmallGEO Platform": [
        "منصة SmallGEO",
        "منصة معيارية للمدار الثابت (GEO)",
        "فئة 3 أطنان",
        "Hispasat 36W-1 وقمر الترحيل EDRS-C والقمر Heinrich Hertz",
        "يقلل التصميم المعياري زمن الدمج؛ وجاء الطراز Electra بنظام دفع كهربائي بالكامل."
      ],
      "Meteosat Third Generation": [
        "أقمار Meteosat من الجيل الثالث",
        "أرصاد جوية من المدار الثابت (GEO)",
        "ستة أقمار بالتعاون مع Thales Alenia",
        "التنبؤ بالطقس في أوروبا حتى أربعينيات هذا القرن",
        "تُبنى المنصات في بريمن والأجهزة ضمن شراكة أوروبية."
      ],
      "Earth Observation & EnMAP": [
        "رصد الأرض وقمر EnMAP",
        "أقمار رصد علمي",
        "الأقمار الوطنية الألمانية",
        "EnMAP فائق الأطياف منذ 2022 وقمر الطقس القطبي السويدي",
        "يرصد EnMAP التركيب الكيميائي لسطح الأرض من المدار؛ وصنعت OHB Sweden قمر الطقس القطبي."
      ],
      "SARah Reconnaissance": [
        "نظام الاستطلاع SARah",
        "قمر راداري عسكري",
        "منظومة من ثلاثة أقمار",
        "استطلاع الجيش الألماني وخلافة SAR-Lupe",
        "فازت الشركة عام 2013 بالعقد الرئيسي لتطوير الجيل التالي من الاستطلاع الراداري الألماني."
      ]
    }
  },
  "maxar": {
    "history": "يرجع إرث Maxar في تصنيع الأقمار إلى Space Systems/Loral في بالو ألتو وخبرتها الممتدة عقوداً. وظهر اسم Maxar عام 2017 بعد اندماج شركات. وتُعد منصة 1300 من أكثر منصات GEO مبيعاً في التاريخ. وفي 2019 عهدت NASA إلى الشركة بتصنيع أول عنصر لمحطة Gateway القمرية. واشترى صندوق Advent الشركة وحولها إلى ملكية خاصة عام 2023 مقابل نحو 6.4 مليارات دولار. وفي العام نفسه انقسمت إلى وحدة لتصنيع الأقمار في بالو ألتو وأخرى للتصوير في كولورادو. وأُطلقت كوكبة WorldView Legion بدقة 30 سم ابتداءً من 2024، واكتملت الدفعة الأولى عام 2025.",
    "productHistory": "من أقمار GEO العملاقة على منصة 1300 إلى منصة Legion المتوسطة وأقمار أصغر لكوكبات الدفاع.",
    "customers": {
      "NASA": "وكالة NASA",
      "SES and Intelsat": "SES وIntelsat",
      "US defense primes": "المقاولون الرئيسيون للدفاع الأمريكي",
      "Global operators": "مشغّلون حول العالم"
    },
    "missions": {
      "The Gateway Power and Propulsion Element; the lunar station's first piece": "عنصر الطاقة والدفع لمحطة Gateway؛ أول مكوّن للمحطة القمرية",
      "The 30 cm WorldView Legion constellation": "كوكبة WorldView Legion بدقة 30 سم",
      "Dozens of 1300-series satellites in global fleets": "عشرات الأقمار من سلسلة 1300 ضمن الأساطيل العالمية"
    },
    "plans": {
      "Delivering and launching the Gateway PPE": "تسليم وإطلاق عنصر PPE لمحطة Gateway",
      "Selling the 500 bus into imaging and defense markets": "تسويق منصة 500 لأسواق التصوير والدفاع",
      "Raising the production rate of small constellation buses": "زيادة معدل إنتاج منصات الأقمار الصغيرة للكوكبات"
    },
    "milestones": {
      "1957|Palo Alto heritage": [
        "إرث بالو ألتو",
        "تعود جذور المصنع إلى فجر عصر الفضاء وشركة Space Systems/Loral."
      ],
      "2017|The Maxar name": [
        "ظهور اسم Maxar",
        "تأسست الشركة نتيجة اندماج عدة شركات للفضاء والتصوير."
      ],
      "2019|Gateway contract": [
        "عقد Gateway",
        "عهدت NASA إلى الشركة بتصنيع أول عنصر للمحطة القمرية مقابل 375 مليون دولار."
      ],
      "2023|Private and split": [
        "التحول إلى الملكية الخاصة والانقسام",
        "اشترى Advent الشركة مقابل 6.4 مليارات دولار، وأصبح تصنيع الأقمار وحدة مستقلة."
      ],
      "2024|Legion launch": [
        "إطلاق Legion",
        "وصلت أول أقمار WorldView Legion إلى المدار على صاروخ Falcon 9."
      ],
      "2025|Block 1 complete": [
        "اكتمال الدفعة الأولى",
        "أُطلق آخر زوج من أقمار Legion في فبراير، وأصبحت الأقمار الستة تشغيلية."
      ]
    },
    "products": {
      "Maxar 1300 Bus": [
        "منصة Maxar 1300",
        "منصة GEO للاتصالات",
        "أقمار ثقيلة",
        "أساطيل SES وIntelsat ومشغّلين عالميين",
        "من أكثر المنصات استخداماً في التاريخ، بخبرة تمتد عقوداً ونسخ تعمل بالدفع الكهربائي."
      ],
      "Gateway Power & Propulsion Element": [
        "عنصر الطاقة والدفع لمحطة Gateway",
        "مركبة فضائية عالية القدرة بالدفع الكهربائي",
        "محطة Gateway القمرية التابعة لـNASA",
        "أول عنصر في Gateway ضمن برنامج Artemis",
        "مبني على منصة 1300 ومزوّد بدفع كهربائي قوي. وُقّع عقد بقيمة 375 مليون دولار عام 2019."
      ],
      "Maxar 500 & Legion Bus": [
        "منصتا Maxar 500 وLegion",
        "منصة تصوير متوسطة",
        "مدارات أرضية منخفضة ومتوسطة",
        "أقمار WorldView Legion الستة بدقة 30 سم",
        "صُممت لإتاحة ما يصل إلى 15 زيارة تصوير يومياً، وتُطرح الآن أيضاً لقطاع الدفاع."
      ],
      "Small Constellation Buses": [
        "منصات الأقمار الصغيرة للكوكبات",
        "منصة صغيرة للمدار الأرضي المنخفض",
        "كوكبات دفاعية واسعة الانتشار",
        "أقمار تتبع الصواريخ للمقاولين الرئيسيين للدفاع الأمريكي",
        "تصل القدرة الإنتاجية في بالو ألتو إلى منصتين شهرياً، ثم تُرسل المنصات إلى خطوط تجميع الشركاء."
      ]
    }
  },
  "sstl": {
    "history": "في جامعة سري، طرح مارتن سويتينغ فكرة جريئة: تصنيع أقمار باستخدام مكوّنات تجارية عادية. وحلّق القمر UoSAT-1 عام 1981 من ركن في مختبر جامعي، وعمل خمس سنوات بعد العمر التصميمي. وانفصلت الشركة عن الجامعة عام 1985. ومنذ ذلك الحين صنعت أكثر من 70 قمراً لـ22 دولة. وكان القمر GIOVE-A، أول أقمار Galileo، من صنعها. وبين 2010 و2020 سلّمت حمولات الملاحة للأقمار الـ34 من الجيل الأول للنظام. وأصبحت تابعة لـAirbus منذ 2009 مع احتفاظها بهويتها. ومن المفارقات أن Elon Musk امتلك حصة صغيرة فيها عام 2004، ثم اشترتها Airbus لاحقاً.",
    "productHistory": "انتقلت من أقمار جامعية مصغّرة إلى كوكبة مراقبة الكوارث وحمولات Galileo، وصولاً إلى الاتصالات القمرية.",
    "customers": {
      "ESA": "وكالة الفضاء الأوروبية (ESA)",
      "NASA": "وكالة NASA",
      "Governments of 22 countries": "حكومات 22 دولة",
      "OHB (Galileo payloads)": "OHB (حمولات Galileo)"
    },
    "missions": {
      "GIOVE-A: the first Galileo satellite in orbit": "GIOVE-A: أول قمر من Galileo يصل إلى المدار",
      "All 34 first-generation Galileo navigation payloads": "حمولات الملاحة لجميع أقمار Galileo الـ34 من الجيل الأول",
      "Lunar Pathfinder: a lunar comms relay for NASA and ESA": "Lunar Pathfinder: مرحّل اتصالات قمري لـNASA وESA"
    },
    "plans": {
      "Completing and launching Lunar Pathfinder": "استكمال Lunar Pathfinder وإطلاقه",
      "A role in the Moonlight lunar comms and navigation constellation": "المشاركة في كوكبة Moonlight للملاحة والاتصالات القمرية",
      "Eight spacecraft in build for global customers": "ثماني مركبات فضائية قيد التصنيع لعملاء حول العالم"
    },
    "milestones": {
      "1981|UoSAT-1": [
        "القمر الجامعي UoSAT-1",
        "حلّق القمر الجامعي المصنوع من مكوّنات تجارية، وتجاوز عمره التصميمي بخمس سنوات."
      ],
      "1985|Company founded": [
        "تأسيس الشركة",
        "انفصلت عن جامعة سري لتسويق خبرتها في هندسة الأقمار الصغيرة."
      ],
      "2005|GIOVE-A": [
        "قمر الملاحة GIOVE-A",
        "صُنع وأُطلق أول قمر لنظام Galileo الملاحي."
      ],
      "2009|Joining Airbus": [
        "الانضمام إلى Airbus",
        "اشترت Astrium حصة الجامعة، وبقيت الشركة ضمن مجموعة Airbus."
      ],
      "2018|RemoveDEBRIS": [
        "مهمة RemoveDEBRIS",
        "نجحت تجربة إزالة الحطام الفضائي باستخدام شبكة وخطاف."
      ],
      "2020|Galileo deliveries end": [
        "اكتمال تسليم Galileo",
        "شُحنت حمولة الملاحة الرابعة والثلاثون بعد عقد من العمل."
      ]
    },
    "products": {
      "Small Satellite Platforms": [
        "منصات الأقمار الصغيرة",
        "أقمار مصغّرة ومتناهية الصغر",
        "كتلة من 10 إلى 500 كغ",
        "أكثر من 70 مهمة لصالح 22 دولة",
        "استخدام مكوّنات تجارية منخفضة التكلفة مع هندسة مبتكرة غيّر اقتصاديات الوصول إلى الفضاء."
      ],
      "Galileo Navigation Payloads": [
        "حمولات Galileo الملاحية",
        "حمولة ملاحية",
        "34 قمراً تشغيلياً",
        "جميع أقمار Galileo التي بنتها OHB",
        "ساعات ذرية وسلسلة إشارة الملاحة، سُلّمت باستمرار على مدى عقد كامل."
      ],
      "Lunar Pathfinder": [
        "القمر Lunar Pathfinder",
        "قمر مرحّل للاتصالات القمرية",
        "قمر يدور حول القمر",
        "ترحيل البيانات لمهمات الجانب البعيد والقطب الجنوبي للقمر",
        "مشروع مشترك بين NASA وESA، وخطوة تمهيدية لكوكبة اتصالات وملاحة قمرية."
      ],
      "Earth Observation Constellations": [
        "كوكبات رصد الأرض",
        "أقمار تصوير صغيرة",
        "كوكبات متعددة الدول",
        "كوكبة مراقبة الكوارث وعشرات الأقمار الوطنية",
        "أتاحت للدول ذات الميزانيات المحدودة امتلاك أقمارها. ويشمل سجلها أيضاً تجربة RemoveDEBRIS لإزالة الحطام."
      ]
    }
  },
  "reshetnev": {
    "history": "تأسست الشركة عام 1959 فرعاً شرقياً لمكتب تصميم سيرغي كوروليوف. وأنشأ ميخائيل ريشتنيوف مقرها في مدينة كراسنويارسك-26 المغلقة، زيلينوغورسك حالياً. وأسست خلال عقدها الأول عدة فروع لهندسة الأقمار السوفيتية. وصُمم نظام GLONASS العالمي للملاحة هنا. ودخل GLONASS الخدمة عام 1993 مع 12 قمراً. وتصنع الشركة أيضاً أسطول Ekspress الروسي للاتصالات في المدار الثابت. وعلى امتداد تاريخها بنت أكثر من 1,300 قمر ضمن 27 منظومة فضائية. ويعمل لديها نحو 8,500 شخص تحت مظلة Roscosmos.",
    "productHistory": "من أقمار الاتصالات السوفيتية الأولى إلى Glonass-K ومنصتي Ekspress-1000 وEkspress-2000.",
    "customers": {
      "Roscosmos": "وكالة Roscosmos",
      "The Russian state and military": "الدولة والجيش الروسيان",
      "The Russian Satellite Communications Company": "شركة الاتصالات الفضائية الروسية"
    },
    "missions": {
      "Designing and building the entire GLONASS system": "تصميم منظومة GLONASS كاملة وبناؤها",
      "Over 1,300 satellites across six decades": "أكثر من 1,300 قمر عبر ستة عقود",
      "The Ekspress comms fleet and the Gonets constellation": "أسطول اتصالات Ekspress وكوكبة Gonets"
    },
    "plans": {
      "A new GLONASS generation with all-domestic parts": "جيل جديد من GLONASS بمكوّنات محلية بالكامل",
      "The Marathon IoT constellation under the Sfera program": "كوكبة Marathon لإنترنت الأشياء ضمن برنامج Sfera",
      "Continued renewal of the Ekspress fleet": "مواصلة تجديد أسطول Ekspress"
    },
    "milestones": {
      "1959|Founded": [
        "التأسيس",
        "الفرع الشرقي لمكتب كوروليوف في مدينة سيبيرية مغلقة، بقيادة ميخائيل ريشتنيوف."
      ],
      "1966|Design independence": [
        "الاستقلال في التصميم",
        "أصبحت مكتب Applied Mechanics وبدأت إنشاء عائلات أقمارها الخاصة."
      ],
      "1982|GLONASS begins": [
        "بداية GLONASS",
        "أُطلق أول قمر اختباري لمنظومة الملاحة العالمية."
      ],
      "1993|GLONASS operational": [
        "بدء تشغيل GLONASS",
        "دخلت المنظومة الخدمة رسمياً مع 12 قمراً."
      ],
      "2015|Ekspress fleet": [
        "أسطول Ekspress",
        "أكمل القمر Ekspress-AM8 وأقرانه تغطية روسيا في المدار الثابت."
      ],
      "2020|Glonass-K": [
        "قمر Glonass-K",
        "انضم القمر الثالث من جيل K بعمر تشغيلي أطول وإشارات أكثر."
      ]
    },
    "products": {
      "GLONASS Satellites": [
        "أقمار GLONASS",
        "قمر ملاحي",
        "ثلاثة أجيال في المدار المتوسط (MEO)",
        "شبكة من 24 قمراً في ثلاثة مستويات مدارية",
        "يضيف الجيل K عمراً تشغيلياً يصل إلى عشر سنوات وإشارات إضافية على منصة Ekspress-1000K غير المضغوطة."
      ],
      "Ekspress Comsats": [
        "أقمار اتصالات Ekspress",
        "اتصالات في المدار الثابت (GEO)",
        "الأسطول الوطني الروسي",
        "التغطية الروسية وأسواق التصدير",
        "تستخدم منصتي Ekspress-1000 وEkspress-2000؛ واعتمدت سابقاً حمولات أوروبية، أما الآن فبمكوّنات محلية."
      ],
      "Gonets Constellation": [
        "كوكبة Gonets",
        "اتصالات بالتخزين وإعادة الإرسال",
        "مدار أرضي منخفض (LEO)",
        "مراسلات المناطق النائية الروسية منذ 1992",
        "امتداد لأقمار المراسلات العسكرية السوفيتية، مع تكييفها للاستخدام المدني."
      ],
      "Military & Geodesy Satellites": [
        "أقمار عسكرية وجيوديسية",
        "اتصالات عسكرية وقياس جيوديسي",
        "عدة عائلات منذ ستينيات القرن العشرين",
        "عائلة Raduga والمنظومات الحكومية",
        "ستة عقود في قلب أنظمة الاتصالات والقياس الجيوديسي السوفيتية والروسية."
      ]
    }
  },
  "planet": {
    "history": "أسس ثلاثة علماء سابقين في NASA الشركة عام 2010 بفكرة بسيطة: أقمار رخيصة بحجم علبة أحذية، لكن بأعداد كبيرة. وحلّقت أول أقمار Dove عام 2013. وفي 2017 اكتملت التغطية اليومية لليابسة على الأرض، واشترت الشركة أسطول SkySat من Google. وأُدرجت أسهمها في بورصة نيويورك في ديسمبر 2021. وتُصنع الأقمار في قلب سان فرانسيسكو بمعدل يصل إلى 40 قمراً من SuperDove أسبوعياً. وافتُتح مصنع ثانٍ في برلين في سبتمبر 2025. وبحلول أواخر 2025 تحولت الشركة إلى الربحية، وتجاوزت الطلبات المتراكمة 900 مليون دولار في مارس 2026. وأسهم عقد حكومي ألماني بقيمة 240 مليون يورو في هذا التحول.",
    "productHistory": "بدأت بأقمار Dove من فئة 3U، ثم SuperDove، تلتها أقمار Pelican عالية الدقة وTanager فائقة الأطياف على منصة مشتركة.",
    "customers": {
      "The German government and NATO": "الحكومة الألمانية وحلف NATO",
      "US intelligence agencies": "وكالات الاستخبارات الأمريكية",
      "Japan's JSAT": "JSAT اليابانية",
      "Global agriculture and insurance": "قطاعات الزراعة والتأمين حول العالم"
    },
    "missions": {
      "Uninterrupted daily imaging of Earth's landmass since 2017": "تصوير يومي متواصل لليابسة منذ 2017",
      "Tanager: hunting methane leaks with NASA and Carbon Mapper": "Tanager: رصد تسربات الميثان بالتعاون مع NASA وCarbon Mapper",
      "A dedicated ten-Pelican constellation for Japan's JSAT": "كوكبة خاصة من عشرة أقمار Pelican لصالح JSAT اليابانية"
    },
    "plans": {
      "Completing 32 Pelicans and the 30 cm second generation": "استكمال 32 قمراً من Pelican والجيل الثاني بدقة 30 سم",
      "Doubling output with the Berlin factory": "مضاعفة الإنتاج بفضل مصنع برلين",
      "The next-gen Owl constellation on the 2027-2028 horizon": "التحضير لكوكبة Owl من الجيل التالي خلال 2027–2028"
    },
    "milestones": {
      "2010|Founded": [
        "التأسيس",
        "بدأ ثلاثة علماء سابقين في NASA الشركة في سان فرانسيسكو."
      ],
      "2013|First Doves": [
        "أول أقمار Dove",
        "وصلت الأقمار الأولى بحجم علبة الأحذية إلى المدار."
      ],
      "2017|Full daily scan": [
        "اكتمال التصوير اليومي",
        "أُطلق 88 قمراً على صاروخ واحد، واشترت الشركة أسطول SkySat من Google."
      ],
      "2021|Going public": [
        "الإدراج في البورصة",
        "أُدرجت الشركة في بورصة نيويورك تحت الرمز PL."
      ],
      "2025|Golden year": [
        "عام ذهبي",
        "عقود بقيمة 230 مليون دولار مع اليابان و240 مليون يورو مع ألمانيا؛ وافتتاح مصنع برلين وتحقيق أول ربح."
      ],
      "2026|Pelican fleet": [
        "أسطول Pelican",
        "وصل تسعة أقمار Pelican إلى المدار، وتجاوزت الطلبات المتراكمة 900 مليون دولار."
      ]
    },
    "products": {
      "SuperDove": [
        "قمر SuperDove",
        "قمر تصوير CubeSat من فئة 3U",
        "كوكبة تضم نحو 200 قمر",
        "مسح يومي للأرض بدقة 3.7 م منذ 2017",
        "يصل الإنتاج إلى 40 وحدة أسبوعياً. وسُجل عام 2017 إطلاق 88 قمراً على صاروخ واحد."
      ],
      "Pelican": [
        "قمر Pelican",
        "قمر عالي الدقة وسريع المناورة",
        "أسطول مستهدف من 32 قمراً",
        "تسعة أقمار في المدار بحلول مايو 2026، وجيل ثانٍ بدقة 30 سم قيد التطوير",
        "يعالج معالج ذكاء اصطناعي من NVIDIA البيانات في المدار قبل إرسالها إلى الأرض، مع ما يصل إلى 30 زيارة يومية للمناطق متوسطة خطوط العرض."
      ],
      "SkySat": [
        "قمر SkySat",
        "قمر بدقة دون المتر",
        "أسطول من 21 قمراً",
        "تصوير موجّه بدقة 50 سم وتصوير فيديو مداري",
        "يرجع إرثه إلى Skybox؛ اشترته Google ثم باعته إلى Planet عام 2017."
      ],
      "Tanager Hyperspectral": [
        "قمر Tanager فائق الأطياف",
        "قمر فائق الأطياف",
        "أكثر من 400 نطاق طيفي",
        "رصد تسربات الميثان وثاني أكسيد الكربون على مستوى المنشآت منذ 2024",
        "بُني بالتعاون مع مختبر الدفع النفاث التابع لـNASA وتحالف Carbon Mapper، بتكلفة تعادل واحداً من خمسين من تقدير NASA."
      ]
    }
  },
  "york-space": {
    "history": "تأسست York في دنفر عام 2015 على مبدأ بسيط: تصنيع مركبات فضائية معيارية منخفضة التكلفة بدلاً من التصاميم المخصصة الباهظة. وأثبتت منصة S-CLASS جدارتها عام 2019 في مهمة Harbinger التابعة للجيش الأمريكي. واختارتها وكالة تطوير الفضاء في وزارة الدفاع مقاولاً رئيسياً لطبقة Transport Layer إلى جانب Lockheed وNorthrop. ووصلت عشرة أقمار من Tranche 0 إلى المدار عام 2023. وفي سبتمبر 2025 وضعت أول 21 قمراً من Tranche 1 في المدار خلال ساعات، لتكون أول مقاول رئيسي ينجز ذلك. وتبني الشركة 136 قمراً ضمن ثلاث دفعات. وانضمت إلى بورصة نيويورك في يناير 2026 بطرح أولي جمع 629 مليون دولار، ثم اشترت بعد شهرين شركة Orbion لصناعة دافعات البلازما.",
    "productHistory": "تطورت من منصة S-CLASS بكتلة 85 كغ إلى M-CLASS وLX-CLASS المخصصتين لحمولات أثقل.",
    "customers": {
      "The Pentagon's SDA": "وكالة تطوير الفضاء التابعة للبنتاغون (SDA)",
      "The US Space Force": "قوة الفضاء الأمريكية",
      "NASA": "وكالة NASA",
      "The US Army": "الجيش الأمريكي"
    },
    "missions": {
      "Deploying 21 Tranche 1 satellites on one launch; September 2025": "نشر 21 قمراً من Tranche 1 في إطلاق واحد في سبتمبر 2025",
      "Harbinger: proving the commercial bus for the Army in 2019": "Harbinger: إثبات كفاءة المنصة التجارية للجيش عام 2019",
      "The BARD comms satellite for NASA in 2025": "قمر الاتصالات BARD لصالح NASA عام 2025"
    },
    "plans": {
      "Building 62 Tranche 2 Alpha satellites and ten Gammas": "بناء 62 قمراً من Tranche 2 Alpha وعشرة أقمار Gamma",
      "Integrating Orbion thrusters into S-CLASS and M-CLASS lines": "دمج دافعات Orbion في خطوط S-CLASS وM-CLASS",
      "The Tranche 2 launch campaign from 2026 onward": "تنفيذ حملة إطلاق Tranche 2 ابتداءً من 2026"
    },
    "milestones": {
      "2015|Founded": [
        "التأسيس",
        "بدأت الشركة في دنفر بفكرة تصنيع مركبات فضائية معيارية على خطوط إنتاج متسلسلة."
      ],
      "2019|Harbinger": [
        "مهمة Harbinger",
        "حلّقت أول منصة S-CLASS لصالح الجيش الأمريكي وأثبتت صلاحية التصميم."
      ],
      "2023|Tranche 0": [
        "الدفعة الأولى (Tranche 0)",
        "وصلت عشرة أقمار تجريبية لطبقة Transport Layer إلى المدار."
      ],
      "2025|Tranche 1 record": [
        "رقم قياسي لـTranche 1",
        "نُشر 21 قمراً خلال ساعات، لتكون الشركة أول مقاول رئيسي ينجز هذه الخطوة."
      ],
      "2026|IPO": [
        "الطرح العام الأولي",
        "جمع الطرح الأولي في بورصة نيويورك 629 مليون دولار."
      ],
      "2026|Orbion purchase": [
        "الاستحواذ على Orbion",
        "اشترت الشركة مصنّع دافعات البلازما لتعزيز تكامل سلسلة التوريد."
      ]
    },
    "products": {
      "S-CLASS Platform": [
        "منصة S-CLASS",
        "منصة أقمار صغيرة معيارية",
        "فئة حمولة 85 كغ",
        "من مهمة Harbinger عام 2019 إلى أقمار Transport Layer",
        "إنتاج تسلسلي بتكوين ثابت؛ ويضيف العميل حمولته فقط."
      ],
      "SDA Transport Layer Satellites": [
        "أقمار طبقة Transport Layer التابعة لـSDA",
        "قمر اتصالات عسكري",
        "136 قمراً ضمن ثلاث دفعات",
        "Tranche 0 عام 2023؛ و21 قمراً من Tranche 1 في سبتمبر 2025",
        "توفر شبكة ليزرية مترابطة نقل البيانات حول الأرض. بلغت قيمة عقد Tranche 1 نحو 382 مليون دولار لـ42 قمراً، ثم أضيف 62 قمراً في Tranche 2."
      ],
      "M-CLASS & LX-CLASS": [
        "منصتا M-CLASS وLX-CLASS",
        "منصات متوسطة الحجم",
        "حمولات أثقل",
        "مهمات الاستخبارات والمراقبة والاستطلاع والطقس والاتصالات",
        "الفلسفة المعيارية نفسها بحجم أكبر، مع توافق مع طيف واسع من مركبات الإطلاق."
      ],
      "Specialized Government Missions": [
        "مهمات حكومية متخصصة",
        "مركبات فضائية حكومية مخصصة",
        "مهمات تجريبية وفريدة",
        "Dragoon لصالح SDA وBARD لصالح NASA عام 2025",
        "نُفذت خمس مهمات في 2025 وحده، وهو أكثر أعوام الشركة نشاطاً."
      ]
    }
  },
  "astranis": {
    "history": "أسس جون غيدمارك وريان ماكلينكو الشركة عام 2015 بفكرة تخالف السائد: بدلاً من أقمار GEO الضخمة متعددة الأطنان، قمر رخيص بكتلة 400 كغ يخدم دولة أو عميلاً واحداً. وحلّق قمر تجريبي عام 2018. وأُطلق Arcturus لصالح ألاسكا عام 2023؛ وقد حدّ عطل في محرك الألواح الشمسية من الخدمة، لكنه أثبت كفاءة المنصة. وفي ديسمبر 2024 أُطلقت أربعة أقمار Block 2 على صاروخ Falcon 9 مخصص. ويمتد العملاء من بيرو والفلبين إلى تايلاند وتايوان. وفي 2025 اجتازت الشركة عرضاً لموجة Resilient GPS لصالح قوة الفضاء الأمريكية. أما الجيل التالي Omega، ذو القدرة الخماسية، فتبدأ إطلاقاته في 2026.",
    "productHistory": "من الجيل الأول MicroGEO إلى القمر متعدد المهام UtilitySat، ثم Omega بكتلة 600 كغ وسعة تتجاوز 50 غيغابت في الثانية.",
    "customers": {
      "Operators in Alaska, Peru and the Philippines": "مشغّلون في ألاسكا وبيرو والفلبين",
      "Thailand's Thaicom": "Thaicom التايلاندية",
      "The US Space Force": "قوة الفضاء الأمريكية",
      "Taiwan": "تايوان"
    },
    "missions": {
      "Arcturus: the first dedicated small GEO for Alaska": "Arcturus: أول قمر GEO صغير مخصص لألاسكا",
      "Four satellites on one dedicated launch in 2024": "إطلاق أربعة أقمار في مهمة واحدة مخصصة عام 2024",
      "Nexus as a candidate in America's Resilient GPS architecture": "ترشيح Nexus لبنية Resilient GPS الأمريكية"
    },
    "plans": {
      "First Omegas from 2026, scaling toward 24 a year": "إطلاق أول أقمار Omega من 2026، والتوسع نحو 24 قمراً سنوياً",
      "A 2027 Impulse Space mission lifting satellites from LEO to GEO": "مهمة مع Impulse Space عام 2027 لنقل الأقمار من LEO إلى GEO",
      "Competing in the Resilient GPS program": "المنافسة ضمن برنامج Resilient GPS"
    },
    "milestones": {
      "2015|Founded": [
        "التأسيس",
        "أطلق مهندسان شابان فكرة الأقمار الصغيرة للمدار الثابت."
      ],
      "2018|Demo satellite": [
        "قمر تجريبي",
        "أثبتت منصة اختبار صغيرة كفاءة الراديو البرمجي في المدار."
      ],
      "2023|Arcturus": [
        "قمر Arcturus",
        "أُطلق أول قمر MicroGEO لألاسكا؛ وعملت المنصة رغم عطل في الألواح الشمسية."
      ],
      "2024|Block 2": [
        "الجيل Block 2",
        "اتجهت أربعة أقمار إلى المدار على متن Falcon 9 مخصص."
      ],
      "2025|Resilient GPS": [
        "برنامج Resilient GPS",
        "أُجري عرض لموجة ملاحية لصالح قوة الفضاء، وأُبرمت صفقة بقيمة 115 مليون دولار مع تايوان."
      ],
      "2026|The Omega era": [
        "عصر Omega",
        "أُعدت أقمار الجيل الأول من Omega للإطلاق."
      ]
    },
    "products": {
      "MicroGEO": [
        "قمر MicroGEO",
        "قمر اتصالات صغير",
        "نحو 400 كغ؛ مدار ثابت (GEO)",
        "ألاسكا وبيرو والفلبين وتايلاند والمكسيك",
        "يستخدم راديو برمجياً خاصاً لضبط الترددات من المدار. وقد أُطلق ستة أقمار حتى الآن."
      ],
      "UtilitySat": [
        "قمر UtilitySat",
        "قمر متعدد المهام",
        "نطاقات Ka وKu وQ/V",
        "أُطلق عام 2024؛ وأعاق عطل دفع وصوله من مدار الانتقال",
        "منصة متعددة الاستخدامات للمهمات القصيرة وزيادة السعة مؤقتاً. ويستمر العمل على بدائل بعد فقدان أول وحدة."
      ],
      "Omega": [
        "قمر Omega",
        "جيل جديد للمدار الثابت (GEO)",
        "600 كغ؛ أكثر من 50 غيغابت/ثانية",
        "أول إطلاقات من 2026، مع نسخة عسكرية بنطاق X",
        "تستبدل مضخمات الحالة الصلبة أنابيب التفريغ، ويُصنع 70% من القمر داخلياً."
      ],
      "Nexus for Resilient GPS": [
        "Nexus لنظام Resilient GPS",
        "قمر ملاحي صغير",
        "برنامج لقوة الفضاء الأمريكية",
        "طبقة احتياطية للملاحة الأمريكية",
        "اجتاز الراديو البرمجي عرضاً ناجحاً لموجة GPS في مارس 2025."
      ]
    }
  },
  "iceye": {
    "history": "أسس طالبان من جامعة آلتو الشركة عام 2014. وشكك القطاع في إمكانية وضع رادار ذي فتحة اصطناعية (SAR) على قمر تقل كتلته عن 100 كغ. لكن ICEYE-X1 أثبت ذلك في يناير 2018، وكان أيضاً أول قمر تجاري لفنلندا. وفي 2019 حققت الشركة دقة دون المتر، وفي 2020 نفذت أول تصوير راداري بالفيديو. ولا تتأثر الرادارات بالليل أو السحب، ما يجعلها مناسبة لمراقبة الفيضانات والنزاعات. وانضمت الشركة إلى برنامج Copernicus الأوروبي عام 2021. وتبلغ دقة الجيل الرابع 16 سم. وفي أواخر 2025 جمعت تمويلاً عند تقييم 2.4 مليار يورو وأصبحت مورّداً للبيانات إلى NATO. ووصل إنتاجها إلى قمر واحد أسبوعياً.",
    "productHistory": "انتقلت من X1 بدقة عشرة أمتار إلى الجيل الرابع بدقة 16 سم خلال ثمانية أعوام وأربعة أجيال.",
    "customers": {
      "NATO and allied governments": "NATO والحكومات الحليفة",
      "ESA (Copernicus)": "وكالة الفضاء الأوروبية (ESA) عبر Copernicus",
      "Global insurers": "شركات تأمين عالمية",
      "Ukraine and defense programs": "أوكرانيا وبرامج دفاعية"
    },
    "missions": {
      "X1: the world's first small SAR satellite in 2018": "X1: أول قمر راداري صغير في العالم عام 2018",
      "Global flood monitoring for the insurance industry": "مراقبة الفيضانات عالمياً لصالح قطاع التأمين",
      "Battlefield radar data over Ukraine since 2022": "بيانات رادارية لساحات القتال فوق أوكرانيا منذ 2022"
    },
    "plans": {
      "One hundred satellites built a year by late 2027": "إنتاج 100 قمر سنوياً بحلول أواخر 2027",
      "Sub-15-minute revisit with a full Gen4 constellation": "خفض زمن إعادة الزيارة إلى أقل من 15 دقيقة بكوكبة Gen4 كاملة",
      "More sovereign fleets for more governments": "إنشاء أساطيل سيادية إضافية لمزيد من الحكومات"
    },
    "milestones": {
      "2014|Founded": [
        "التأسيس",
        "انفصلت الشركة عن أبحاث الراديو في جامعة آلتو بمدينة إسبو."
      ],
      "2018|X1: breaking impossible": [
        "X1: إثبات المستحيل",
        "أُطلق أول قمر SAR في العالم بكتلة دون 100 كغ، وأول قمر تجاري لفنلندا."
      ],
      "2019|Sub-meter": [
        "دقة دون المتر",
        "التُقطت أول صورة SAR صغيرة بدقة دون المتر في تاريخ قطاع الفضاء التجاري الجديد."
      ],
      "2021|Joining Copernicus": [
        "الانضمام إلى Copernicus",
        "أدخل عقد مع ESA أسطول الأقمار ضمن برنامج رصد البيئة الأوروبي."
      ],
      "2025|A €2.4B valuation": [
        "تقييم بقيمة 2.4 مليار يورو",
        "جُمِع 150 مليون يورو، وأُطلق 62 قمراً، وأصبحت الشركة مورّداً للبيانات إلى NATO."
      ],
      "2026|The 80-satellite mark": [
        "بلوغ نحو 80 قمراً",
        "رفعت رحلات Transporter المنتظمة عدد الأقمار المطلقة إلى نحو 80."
      ]
    },
    "products": {
      "X-band SAR Microsatellites": [
        "أقمار رادارية مصغّرة بنطاق X",
        "رادار ذو فتحة اصطناعية (SAR)",
        "أقل من 100 كغ",
        "نحو 80 قمراً أُطلق منذ 2018",
        "هوائي قابل للنشر ورادار مدمج بكتلة تعادل عُشر الأنظمة التقليدية. وتقل فترة إعادة زيارة المواقع عالمياً عن ست ساعات."
      ],
      "Generation 4": [
        "الجيل الرابع",
        "رادار عالي الدقة",
        "دقة تصل إلى 16 سم",
        "رحلات Transporter منتظمة مع SpaceX منذ 2025",
        "أعلى دقة تجارية متاحة لأقمار SAR الصغيرة. والهدف إنتاج 100 قمر سنوياً بحلول أواخر 2027."
      ],
      "Sovereign Missions": [
        "مهمات سيادية",
        "أقمار وطنية مخصصة",
        "برامج الدفاع الوطنية",
        "أساطيل مخصصة لعدة دول وتوريد بيانات إلى NATO",
        "تشتري الدول أقمارها الرادارية الوطنية، وتتولى ICEYE بناءها وتشغيلها."
      ],
      "Flood & Disaster Analytics": [
        "تحليلات الفيضانات والكوارث",
        "خدمة بيانات",
        "التأمين وإدارة الأزمات",
        "مراقبة مئات أحداث الفيضانات سنوياً لشركات التأمين العالمية",
        "يخترق الرادار الظلام والسحب، ويتيح لشركات التأمين الحصول على خرائط الفيضانات خلال ساعات."
      ]
    }
  },
  "satellogic": {
    "history": "أسس إميليانو كارغيمان وخيراردو ريتشارتي الشركة عام 2010، وبدأت جذورها في بوينس آيرس فيما تشكل التصنيع في مونتيفيديو. ومهّد النموذج الأولي BugSat الطريق عام 2014. وتزن أقمار NewSat نحو 40 كغ وتلتقط صوراً دون المتر بعُشر أسعار المنافسين. وأُدرجت الشركة في Nasdaq عام 2022. وفي العام نفسه حصلت ألبانيا على قمرين يحملان اسمها ضمن نموذج الكوكبة الوطنية المخصصة، ثم مُدّد الاتفاق عام 2026. وأصبح بيع الأقمار مباشرةً نموذجاً جديداً للشركة: اشترت البرتغال قمرين من Mark V، وتسلم عميل دفاعي قمراً NewSat في المدار. وأُطلق القمران NewSats 53 و54 في مارس 2026.",
    "productHistory": "انتقلت من منصة BugSat التجريبية إلى NewSat Mark V بدقة 50 سم، ثم إلى مفهوم كوكبة Merlin الدفاعية.",
    "customers": {
      "The government of Albania": "حكومة ألبانيا",
      "Portugal's CEiiA": "CEiiA البرتغالية",
      "Defense and intelligence customers": "عملاء الدفاع والاستخبارات",
      "Latin American agriculture and governments": "الزراعة والحكومات في أمريكا اللاتينية"
    },
    "missions": {
      "Albania-1 and 2: the world's first national dedicated constellation": "Albania-1 وAlbania-2: أول كوكبة وطنية مخصصة في العالم",
      "Over 50 NewSats on launchers from three continents": "أكثر من 50 قمراً من NewSat أُطلقت على صواريخ من ثلاث قارات",
      "An in-orbit satellite handover to a defense customer in 2026": "تسليم قمر إلى عميل دفاعي أثناء وجوده في المدار عام 2026"
    },
    "plans": {
      "Building the Merlin defense constellation": "بناء كوكبة Merlin الدفاعية",
      "Delivering Portugal's two Mark Vs in 2026": "تسليم قمري Mark V للبرتغال عام 2026",
      "Expanding outright satellite sales to more governments": "توسيع البيع المباشر للأقمار إلى مزيد من الحكومات"
    },
    "milestones": {
      "2010|Founded": [
        "التأسيس",
        "بدأ المشروع رائدَا أعمال أرجنتينيان."
      ],
      "2014|BugSat": [
        "النموذج الأولي BugSat",
        "اختبر النموذج الأولي تقنيات التصوير من المدار."
      ],
      "2016|First NewSats": [
        "أول أقمار NewSat",
        "أرسل خط مونتيفيديو أقماراً تشغيلية إلى المدار."
      ],
      "2022|Nasdaq and Albania": [
        "Nasdaq وألبانيا",
        "أُدرجت الشركة في Nasdaq وأبرمت مع ألبانيا أول صفقة كوكبة وطنية مخصصة في العالم."
      ],
      "2026|In-orbit sales": [
        "بيع أقمار في المدار",
        "سُلّم قمر NewSat في المدار إلى عميل دفاعي، وبِيعت وحدتا Mark V إلى البرتغال."
      ],
      "2026|Merlin unveiled": [
        "الكشف عن Merlin",
        "كُشف عن مفهوم كوكبة دفاعية تعتمد الذكاء الاصطناعي، بالتزامن مع نمو الإيرادات 80%."
      ]
    },
    "products": {
      "NewSat (Aleph-1) Constellation": [
        "كوكبة NewSat (Aleph-1)",
        "قمر تصوير صغير",
        "نحو 40 كغ",
        "أكثر من 50 قمراً على صواريخ صينية وأوروبية وأمريكية",
        "تصوير في النطاقين المرئي وتحت الأحمر، مع فيديو مداري. ويمكن لكل قمر التقاط ما يصل إلى ألف مشهد يومياً."
      ],
      "Constellation-as-a-Service": [
        "الكوكبة بوصفها خدمة",
        "خدمة سيادية",
        "أقمار تحمل اسم العميل",
        "يراقب القمران Albania-1 وAlbania-2 ألبانيا منذ 2022",
        "تمنح الخدمة الحكومات قدرة وطنية على التصوير بالأقمار دون الحاجة إلى بناء برنامج فضائي كامل."
      ],
      "Space Systems Sales": [
        "بيع الأنظمة الفضائية",
        "بيع الأقمار مباشرةً",
        "Mark V بدقة 50 سم",
        "قمران لصالح CEiiA البرتغالية وتسليم قمر في المدار إلى عميل دفاعي",
        "تنتقل الملكية والسيطرة إلى المشتري؛ وبلغت قيمة الصفقة البرتغالية 18 مليون دولار."
      ],
      "Merlin Constellation Concept": [
        "مفهوم كوكبة Merlin",
        "كوكبة دفاعية قائمة على الذكاء الاصطناعي",
        "الجيل التالي",
        "سوق الدفاع والاستخبارات الأمريكية",
        "كُشف عنها عام 2026 مع منتج Aleph Observer للتحليل الذكي للبيانات في المدار."
      ]
    }
  },
  "cast": {
    "history": "تأسست الأكاديمية في 20 فبراير 1968. وبعد عامين بنت أول قمر صيني، Dong Fang Hong-1، فأصبحت الصين خامس دولة تصل إلى عصر الأقمار الصناعية. وهي اليوم المركز الصيني الرئيسي لتصميم المركبات الفضائية وإنتاجها، ويعمل فيها أكثر من عشرة آلاف شخص. وتشكل منصات DFH المدارية أساس أقمار الاتصالات الصينية وطلبات التصدير. كما تصنع مركبات Shenzhou المأهولة ووحدات محطة Tiangong، وأقمار Chang'e القمرية ومهمة Tianwen-1 إلى المريخ. وأنتجت أيضاً حصة كبيرة من أقمار الملاحة Beidou. وتتبع الأكاديمية مجموعة CASC المملوكة للدولة.",
    "productHistory": "من Dong Fang Hong-1 إلى منصتي DFH-4 وDFH-5، ومركبات Shenzhou ومحطة Tiangong والمسابير الكوكبية.",
    "customers": {
      "China's space program": "برنامج الفضاء الصيني",
      "The CASC group": "مجموعة CASC",
      "The Chinese military": "الجيش الصيني",
      "Export customers in Asia, Africa and Latin America": "عملاء تصدير في آسيا وأفريقيا وأمريكا اللاتينية"
    },
    "missions": {
      "Dong Fang Hong-1: China's first satellite in 1970": "Dong Fang Hong-1: أول قمر صيني عام 1970",
      "The Shenzhou fleet and the three-module Tiangong station": "أسطول Shenzhou ومحطة Tiangong ذات الوحدات الثلاث",
      "Chang'e-6: the unprecedented far-side sample return": "Chang'e-6: أول إعادة عينات من الجانب البعيد للقمر"
    },
    "plans": {
      "A new-generation crewed spacecraft for LEO and the Moon": "مركبة مأهولة جديدة للمدار الأرضي المنخفض والقمر",
      "Continued Shenzhou and Tianzhou production for Tiangong": "مواصلة إنتاج Shenzhou وTianzhou لمحطة Tiangong",
      "Future Chang'e probes toward the lunar south pole": "مهمات Chang'e مستقبلية نحو القطب الجنوبي للقمر"
    },
    "milestones": {
      "1968|Founded": [
        "التأسيس",
        "تأسست الأكاديمية في بكين في ذروة سباق الفضاء."
      ],
      "1970|Dong Fang Hong-1": [
        "القمر Dong Fang Hong-1",
        "جعل أول أقمار CAST الصينَ خامس دولة فضائية."
      ],
      "2003|First taikonaut": [
        "أول رائد فضاء صيني",
        "حملت Shenzhou-5 أول مواطن صيني إلى المدار."
      ],
      "2007|The lunar road": [
        "الطريق إلى القمر",
        "أصبح Chang'e-1 أول مسبار صيني يدور حول القمر."
      ],
      "2021|Tiangong": [
        "محطة Tiangong",
        "أرست الوحدة الأساسية Tianhe قاعدة المحطة الوطنية."
      ],
      "2024|The Moon's far side": [
        "الجانب البعيد للقمر",
        "أعاد Chang'e-6 إلى الأرض أول عينات مأخوذة من الجانب البعيد للقمر."
      ]
    },
    "products": {
      "DFH GEO Platforms": [
        "منصات DFH للمدار الثابت",
        "منصة اتصالات",
        "DFH-4 وDFH-5",
        "أقمار الاتصالات الصينية وعملاء تصدير في قارات عدة",
        "منصة معيارية عالية القدرة وطويلة العمر، وتشكل أساس صادرات الصين من الأقمار."
      ],
      "Shenzhou Crewed Spacecraft": [
        "مركبة Shenzhou المأهولة",
        "مركبة فضائية مأهولة",
        "ثلاثة رواد فضاء؛ كتلة 7.8 أطنان",
        "كل الرحلات الصينية المأهولة منذ 2003",
        "تصميم من ثلاث وحدات ينتمي إلى عائلة Soyuz، لكنه أكبر حجماً ومصنوع في الصين."
      ],
      "Tiangong Station Modules": [
        "وحدات محطة Tiangong",
        "وحدات محطة مدارية",
        "محطة من ثلاث وحدات",
        "الوحدة Tianhe ومختبران مداريان منذ 2021",
        "تكامل موائل فضائية للرحلات الطويلة، بحجم يقارب محطة الفضاء الدولية المبكرة."
      ],
      "Lunar & Planetary Probes": [
        "المسابير القمرية والكوكبية",
        "مسابير علمية",
        "Chang'e وTianwen",
        "إعادة عينات قمرية والهبوط على المريخ",
        "من أول مسبار صيني يدور حول القمر عام 2007 إلى إعادة عينات من جانبه البعيد عام 2024."
      ],
      "Beidou Navigation Satellites": [
        "أقمار الملاحة Beidou",
        "أقمار ملاحية",
        "كوكبة عالمية",
        "ملاحة عالمية مستقلة للصين منذ 2020",
        "تتولى CAST الحصة الرئيسية من بناء Beidou-3 بالتعاون مع معاهد أخرى في CASC."
      ]
    }
  },
  "blue-canyon": {
    "history": "تأسست Blue Canyon عام 2008 في لافاييت بولاية كولورادو، وتصنع أقماراً صغيرة كاملة ومكوّنات دقيقة للتحكم بالاتجاه. وقد حلّقت عجلات ردّ الفعل ومتعقّبات النجوم التي تنتجها في مئات المهمات. واشترتها شركة Raytheon الدفاعية أواخر 2020، وأصبحت تابعة لـRTX. ووصل عدد المركبات التي أُطلقت من خطوطها إلى أكثر من 90. وفي يناير 2026 حملت منصتها Saturn-200 مهمة Pandora التابعة لـNASA إلى المدار لدراسة أجواء الكواكب الخارجية. وفي يونيو 2026 أعلنت MDA Space اتفاق الاستحواذ، ثم أكملت شراء Blue Canyon من RTX في 27 نوفمبر 2026. وأعلنت إعادة تسمية الشركة لتعمل باسم MDA Space USA.",
    "productHistory": "تطورت من أقمار CubeSat بحجم 3U إلى أقمار Saturn المصغّرة؛ سبع عائلات من المنصات وأكثر من 3,800 مكوّن حلّق في الفضاء.",
    "customers": {
      "NASA": "وكالة NASA",
      "US Space Force": "قوة الفضاء الأمريكية",
      "National labs and universities": "مختبرات وجامعات وطنية",
      "Commercial operators": "مشغّلون تجاريون"
    },
    "missions": {
      "Pandora: NASA exoplanet atmosphere probe in 2026": "Pandora: مسبار NASA لدراسة أجواء الكواكب الخارجية عام 2026",
      "Dozens of US science and defense CubeSats": "عشرات أقمار CubeSat الأمريكية للعلوم والدفاع",
      "Flight components aboard hundreds of other makers' satellites": "مكوّنات طيران على أقمار مئات المصنّعين الآخرين"
    },
    "plans": {
      "Close the MDA sale by the end of 2026": "أُنجز الاستحواذ في 27 نوفمبر 2026",
      "Scale up attitude-control component production": "توسيع إنتاج مكوّنات التحكم بالاتجاه",
      "Larger buses for defense constellations": "تطوير منصات أكبر لكوكبات الدفاع"
    },
    "milestones": {
      "2008|Founded": [
        "التأسيس",
        "بدأت الشركة في لافاييت بولاية كولورادو، متخصصةً بمكوّنات التحكم بالاتجاه."
      ],
      "2020|Joined Raytheon": [
        "الانضمام إلى Raytheon",
        "استحوذت الشركة الدفاعية الأمريكية على Blue Canyon؛ ثم أصبحت ضمن علامة RTX."
      ],
      "2026|Pandora launch": [
        "إطلاق Pandora",
        "حملت منصة Saturn-200 مهمة NASA لدراسة الكواكب الخارجية؛ وكانت المركبة رقم 87 للشركة."
      ],
      "2026|Wheel production expanded": [
        "توسيع إنتاج العجلات",
        "زادت الشركة الطاقة التصنيعية لعجلات ردّ الفعل."
      ],
      "2026|MDA sale agreed": [
        "إتمام استحواذ MDA",
        "اكتملت الصفقة في 27 نوفمبر 2026 وأُعلن اسم MDA Space USA."
      ]
    },
    "products": {
      "Satellite Buses": [
        "منصات الأقمار الصناعية",
        "من CubeSat إلى قمر مصغّر",
        "سبع عائلات من 3U حتى ESPA-Grande",
        "أُطلق أكثر من 90 مركبة فضائية",
        "توفر توجيهاً بالغ الدقة ضمن أحجام صغيرة. وحملت Saturn-200 أكبر تلسكوب أرسلته الشركة حتى الآن."
      ],
      "Reaction Wheels & Star Trackers": [
        "عجلات ردّ الفعل ومتعقّبات النجوم",
        "مكوّنات التحكم بالاتجاه",
        "أكثر من 3,800 مكوّن حلّق في الفضاء",
        "مئات الأقمار التجارية والحكومية",
        "من أكثر منتجات الشركة مبيعاً؛ وتوسع إنتاج عجلات ردّ الفعل عام 2026."
      ],
      "Control Moment Gyroscopes": [
        "جيروسكوبات التحكم بالعزم",
        "مشغّل للمناورة السريعة",
        "لأقمار التصوير السريعة المناورة",
        "مهمات تتطلب تغيير اتجاه سريعاً",
        "تتيح تغيير الاتجاه أسرع عدة مرات من عجلات ردّ الفعل، فترفع قيمة كل مرور مداري."
      ]
    }
  },
  "gomspace": {
    "history": "بدأ طلبة دكتوراه في جامعة ألبورغ شركة GomSpace عام 2007، واختاروا لها اسماً مستمداً من لقب مازح أطلقوه على أنفسهم. وأصبحت من رواد CubeSat في أوروبا، وتشحن أكثر من 2,000 منتج مؤهل للطيران سنوياً إلى عملاء في أكثر من 60 دولة. وتُتداول أسهمها في Nasdaq Stockholm منذ 2016. وفي 2025 فازت بأكبر طلبية في تاريخها: 18 قمراً خلال 12 شهراً. وفي العام نفسه انضمت إلى اتحاد أوروبي لتطوير أقمار عسكرية في مدارات منخفضة جداً. وحققت في السنة المالية 2025 نمواً بلغ 72% وأول أرباح سنوية. وفي 2026 كُلفت ببرمجيات التحكم بالاتجاه لقمر CubeSat سيهبط على الكويكب Apophis.",
    "productHistory": "انتقلت من أجهزة راديو CubeSat إلى تسليم مجموعات كاملة من عدة أقمار؛ مع خبرة تمتد 19 عاماً في الأقمار النانوية.",
    "customers": {
      "ESA": "وكالة الفضاء الأوروبية (ESA)",
      "Unseenlabs (France)": "Unseenlabs الفرنسية",
      "European Defence Agency": "وكالة الدفاع الأوروبية",
      "Customers in 60+ countries": "عملاء في أكثر من 60 دولة"
    },
    "missions": {
      "Unseenlabs ship-tracking constellation since 2022": "كوكبة Unseenlabs لتعقب السفن منذ 2022",
      "Participant in Blue Origin's project Oasis": "المشاركة في مشروع Oasis التابع لـBlue Origin",
      "Apophis asteroid lander CubeSat for 2029": "قمر CubeSat للهبوط على الكويكب Apophis عام 2029"
    },
    "plans": {
      "Deliver the RF monitoring cluster by mid-2028": "تسليم مجموعة مراقبة الترددات الراديوية بحلول منتصف 2028",
      "Two new Unseenlabs CubeSats in 2027": "قمران جديدان لـUnseenlabs عام 2027",
      "Grow its share of Europe's defense market": "زيادة حصتها في سوق الدفاع الأوروبي"
    },
    "milestones": {
      "2007|Founded": [
        "التأسيس",
        "انبثقت الشركة من جامعة ألبورغ في الدنمارك."
      ],
      "2016|Stock listing": [
        "الإدراج في البورصة",
        "أُدرجت الشركة في Nasdaq Stockholm تحت الرمز GOMX."
      ],
      "2025|Largest order": [
        "أكبر طلبية",
        "18 قمراً بقيمة 19.5 مليون يورو خلال 12 شهراً."
      ],
      "2025|EU defense consortium": [
        "اتحاد دفاعي أوروبي",
        "اختيرت للمشاركة في مفهوم أوروبي لكوكبة عسكرية في مدار منخفض جداً."
      ],
      "2026|First annual profit": [
        "أول ربح سنوي",
        "نمو الإيرادات 72% في 2025 وتحقيق دخل تشغيلي موجب."
      ],
      "2026|Apophis mission": [
        "مهمة Apophis",
        "كُلّفت ببرمجيات التحكم بالاتجاه لقمر CubeSat من مهمة Don Quijote."
      ]
    },
    "products": {
      "CubeSat Platforms": [
        "منصات CubeSat",
        "قمر نانوي معياري",
        "حزم جاهزة للطيران",
        "أسطول Unseenlabs المؤلف من 16 قمراً وعشرات المهمات الأخرى",
        "منصات معيارية مجرّبة تقلل تعقيد الدمج والوقت اللازم لإنجاز المهمة."
      ],
      "Subsystems & Radios": [
        "الأنظمة الفرعية وأجهزة الراديو",
        "مكوّنات مؤهلة للطيران",
        "أكثر من 2,000 منتج سنوياً",
        "عملاء في أكثر من 60 دولة",
        "تُعد أجهزة الراديو وحواسيب الطيران من GomSpace بين الأكثر مبيعاً في سوق CubeSat."
      ],
      "RF Monitoring Clusters": [
        "مجموعات مراقبة RF",
        "كوكبة دفاعية",
        "عقد بقيمة 7.6 ملايين يورو في 2026",
        "التسليم في النصف الأول من 2028 لمراقبة الطيف من المدار",
        "مجموعة أقمار ترصد بيئة الترددات الراديوية للأرض لاستخدامها في الحرب الإلكترونية."
      ]
    }
  },
  "nanoavionics": {
    "history": "انفصلت NanoAvionics عن جامعة فيلنيوس عام 2014. وجعلت منصاتها المعيارية بناء الكوكبات أسرع وأقل تكلفة. واشترت مجموعة Kongsberg النرويجية 77% منها عام 2024. وفي مارس 2025 حلّق أول قمر نرويجي للمراقبة البحرية على منصة MP42 من تصنيعها. وفي أبريل وقّعت عقداً حصرياً لبناء 280 قمراً لكوكبة Meridian للاتصالات، كما ضاعف مصنع جديد في فيلنيوس الطاقة الإنتاجية. وفي أغسطس 2026 كشفت عن عائلة MP42 Gen-2، وعلى رأسها منصة بكتلة 500 كغ لا تخضع لقيود ITAR. وكانت قد بنت أو سلّمت خمس منصات من الجيل الثاني قبل الكشف عنها.",
    "productHistory": "من أقمار CubeSat على منصة M6P إلى MP42D بكتلة 500 كغ؛ اثنا عشر عاماً وجيلان من المنصات.",
    "customers": {
      "Kongsberg and the Norwegian Armed Forces": "Kongsberg والقوات المسلحة النرويجية",
      "SpinLaunch (USA)": "SpinLaunch الأمريكية",
      "Satlantis and SuperSharp": "Satlantis وSuperSharp",
      "NATO defense customers": "عملاء دفاعيون ضمن NATO"
    },
    "missions": {
      "Norway's maritime surveillance constellation since 2025": "كوكبة المراقبة البحرية النرويجية منذ 2025",
      "SuperSharp's thermal infrared telescope on Gen-2": "تلسكوب SuperSharp الحراري تحت الأحمر على منصة Gen-2",
      "The 280-satellite Meridian constellation in work": "العمل على كوكبة Meridian للاتصالات المؤلفة من 280 قمراً"
    },
    "plans": {
      "First Gen-2 launches from late 2026": "بدء إطلاق أقمار Gen-2 في أواخر 2026",
      "Three more Norwegian fleet satellites by early 2027": "إضافة ثلاثة أقمار أخرى للأسطول النرويجي بحلول أوائل 2027",
      "Growth in the NATO defense market": "النمو في سوق الدفاع لدى NATO"
    },
    "milestones": {
      "2014|Founded": [
        "التأسيس",
        "انفصلت الشركة عن جامعة فيلنيوس في ليتوانيا."
      ],
      "2024|Kongsberg ownership": [
        "ملكية Kongsberg",
        "استحوذت المجموعة النرويجية على 77% من الأسهم."
      ],
      "2025|ARVAKER I launch": [
        "إطلاق ARVAKER I",
        "بدأت كوكبة المراقبة البحرية النرويجية باستخدام منصة MP42."
      ],
      "2025|Meridian contract": [
        "عقد Meridian",
        "أصبحت الشركة المصنّع الحصري لـ280 قمراً للاتصالات لصالح SpinLaunch."
      ],
      "2026|Gen-2 MP42": [
        "MP42 من الجيل الثاني",
        "كُشف عن MP42D بكتلة 500 كغ؛ وكانت خمس وحدات قد بُنيت أو سُلّمت بالفعل."
      ]
    },
    "products": {
      "Nanosatellite Buses": [
        "منصات الأقمار النانوية",
        "منصة CubeSat معيارية",
        "عائلتا M6P وM12",
        "عشرات المهمات التجارية والأكاديمية",
        "منصات مدمجة مسبقاً؛ ولا يضيف العميل سوى الحمولة."
      ],
      "MP42 Microsatellite": [
        "القمر المصغّر MP42",
        "منصة للكوكبات",
        "حمولة تصل إلى 100 كغ في Gen-2",
        "كوكبة النرويج البحرية و280 قمراً من Meridian",
        "عماد أكبر طلبيات الشركة، بعمر تشغيلي يصل إلى سبع سنوات."
      ],
      "Gen-2 MP42D": [
        "منصة Gen-2 MP42D",
        "منصة أقمار من فئة 500 كغ",
        "حمولة تصل إلى 250 كغ",
        "أولى الإطلاقات ابتداءً من أواخر 2026",
        "أول منصة أوروبية من فئتها لا تخضع لقيود ITAR، وتستوعب حمولات SAR وSIGINT مع ألواح شمسية بقدرة كيلوواطية."
      ]
    }
  },
  "endurosat": {
    "history": "أسس رايتشو رايتشيف EnduroSat في صوفيا عام 2015 بهدف إنتاج الأقمار بكميات كبيرة كما تُنتج الطائرات المسيّرة. وأصبح EnduroSat One أول CubeSat بلغاري يصل إلى المدار عام 2018. ووصل أكثر من 100 قمر للشركة إلى المدار، وسُلّم أكثر من 200 قمر. وفي مايو 2025 جمعت 43 مليون يورو لتمويل جيلها الثالث. وفي أكتوبر من العام نفسه افتتحت أكبر مصنع فضائي في البلقان بصوفيا، وجمعت 104 ملايين دولار إضافية، مستهدفةً إنتاج قمرين من فئة ESPA يومياً. وفي سبتمبر 2026 تجاوز تقييمها مليار دولار بعد جولة تمويل بقيمة 205 ملايين دولار، لتصبح شركة يونيكورن. ويتوسع خط FRAME نحو أقمار بكتلة خمسة أطنان، مع التخطيط لإنشاء مصنع في الولايات المتحدة.",
    "productHistory": "من أقمار CubeSat بحجم 1U إلى خط FRAME من فئة ESPA؛ والهدف التالي أساطيل تصل كتلتها إلى خمسة أطنان.",
    "customers": {
      "Commercial constellation operators": "مشغّلو الكوكبات التجارية",
      "European and US defense customers": "عملاء الدفاع في أوروبا والولايات المتحدة",
      "Universities and research institutes": "الجامعات ومعاهد البحث",
      "European Innovation Council among investors": "مجلس الابتكار الأوروبي من بين المستثمرين"
    },
    "missions": {
      "EnduroSat One: Bulgaria's first CubeSat in 2018": "EnduroSat One: أول CubeSat بلغاري عام 2018",
      "Over one hundred customer satellites in orbit": "أكثر من 100 قمر لعملاء الشركة في المدار",
      "The FRAME line targeting two satellites a day": "خط FRAME المستهدف إنتاج قمرين يومياً"
    },
    "plans": {
      "A high-volume US factory": "إنشاء مصنع أمريكي للإنتاج واسع النطاق",
      "Standardized satellites up to five tons": "أقمار معيارية تصل كتلتها إلى خمسة أطنان",
      "Driving space data cost below one euro per gigabyte": "خفض تكلفة بيانات الفضاء إلى أقل من يورو واحد لكل غيغابايت"
    },
    "milestones": {
      "2015|Founded": [
        "التأسيس",
        "بدأ رايتشو رايتشيف الشركة في صوفيا."
      ],
      "2018|EnduroSat One": [
        "قمر EnduroSat One",
        "وصل أول CubeSat بلغاري إلى المدار."
      ],
      "2025|Gen3 funding": [
        "تمويل Gen3",
        "جُمِع 43 مليون يورو بقيادة Founders Fund."
      ],
      "2025|Sofia Space Center": [
        "مركز صوفيا الفضائي",
        "افتُتح أكبر مصنع فضائي في البلقان، بالتزامن مع جمع 104 ملايين دولار."
      ],
      "2026|Unicorn status": [
        "صفة يونيكورن",
        "دفعت جولة بقيمة 205 ملايين دولار تقييم الشركة إلى أكثر من مليار دولار."
      ]
    },
    "products": {
      "Software-defined CubeSats": [
        "أقمار CubeSat معرّفة بالبرمجيات",
        "قمر نانوي",
        "من 1U إلى 16U",
        "أكثر من 100 قمر في المدار",
        "تتيح تحديثات البرمجيات من المدار إضافة وظائف جديدة إلى القمر."
      ],
      "FRAME ESPA-class Line": [
        "خط FRAME من فئة ESPA",
        "قمر صغير معياري",
        "حمولة من 70 إلى 300 كغ",
        "خط صوفيا يستهدف إنتاج قمرين يومياً",
        "قابلية تكرار تصنيع بمستوى الطائرات المسيّرة، مع أسعار واضحة وتسليم سريع."
      ],
      "Satellite Subsystems": [
        "الأنظمة الفرعية للأقمار",
        "مكوّنات مؤهلة للطيران",
        "الطاقة والاتصالات والحواسيب المدمجة",
        "عملاء CubeSat حول العالم",
        "تُباع في السوق المفتوحة الوحدات نفسها التي تستخدمها الشركة في خط إنتاجها."
      ]
    }
  },
  "aac-clyde": {
    "history": "تعود جذور الشركة إلى شركتين ناشئتين تأسستا عام 2005: ÅAC Microtec في أوبسالا بالسويد وClyde Space في غلاسكو باسكتلندا. وأنتج اندماجهما عام 2018 الاسم الحالي. وأسهمت Clyde Space منذ زمن في تشغيل أقمار CubeSat حول العالم. واليوم تبني الشركة المنصات والمكوّنات وتبيع بيانات بحرية. وفي 2025 أرسل قمرها YMIR-1 من المدار أول رسالة وفق معيار تبادل البيانات البحرية الجديد. وفي العام نفسه أطلق Sedna-1 خدمة استخبارات بحرية، وسُلّمت أولى محطات الليزر CubeCAT. وفي 2026 وقّعت أكبر عقد في تاريخها لتصنيع حمولات أقمار الطقس القطبية الأوروبية، مع تسليمات تمتد حتى 2035. كما وصل قمرا رصد الأرض VIREON 1 و2 إلى المدار في مارس 2026.",
    "productHistory": "انتقلت من بطاريات وطاقة أقمار CubeSat إلى حمولات تشغيلية لأقمار الطقس الأوروبية، بعد عقدين من مكوّنات الطيران.",
    "customers": {
      "EUMETSAT": "منظمة EUMETSAT",
      "ESA": "وكالة الفضاء الأوروبية (ESA)",
      "UK Space Agency": "وكالة الفضاء البريطانية",
      "The shipping industry": "قطاع الشحن البحري"
    },
    "missions": {
      "YMIR-1: pioneer of the new maritime data standard in 2025": "YMIR-1: رائد معيار تبادل البيانات البحرية الجديد عام 2025",
      "Europe's polar weather payloads into 2035": "حمولات الطقس القطبية الأوروبية حتى 2035",
      "The Sedna and VIREON maritime data fleet": "أسطول البيانات البحرية Sedna وVIREON"
    },
    "plans": {
      "Deliver the first six Sterna sounders by end of 2028": "تسليم أول ستة أجهزة سبر Sterna بحلول نهاية 2028",
      "Launch Sedna-3 and 4 in early 2027": "إطلاق Sedna-3 وSedna-4 في أوائل 2027",
      "The next phase of Europe's maritime intelligence program": "المرحلة التالية من برنامج الاستخبارات البحرية الأوروبي"
    },
    "milestones": {
      "2005|Twin roots": [
        "جذران متوازيان",
        "تأسست Clyde Space في غلاسكو وÅAC Microtec في أوبسالا."
      ],
      "2018|Merger": [
        "الاندماج",
        "اندماج الشركتين؛ وأصبح المقر الرئيسي في أوبسالا والإنتاج في غلاسكو."
      ],
      "2025|YMIR-1": [
        "القمر YMIR-1",
        "أول قمر تشغيلي في العالم وفق معيار تبادل البيانات البحرية الجديد."
      ],
      "2025|Sedna-1 operational": [
        "بدء تشغيل Sedna-1",
        "أطلقت الشركة خدمة الاستخبارات البحرية الخاصة بها."
      ],
      "2026|Sterna contract": [
        "عقد Sterna",
        "أكبر عقد للشركة حتى الآن لحمولات أقمار الطقس القطبية الأوروبية."
      ],
      "2026|VIREON 1 & 2": [
        "VIREON 1 و2",
        "وصل قمرا الشركة لرصد الأرض إلى المدار في رحلة مشاركة واحدة."
      ]
    },
    "products": {
      "CubeSat Platforms & Subsystems": [
        "منصات وأنظمة CubeSat الفرعية",
        "أنظمة الطاقة والبطاريات وإلكترونيات الطيران",
        "خبرة طيران لمئات المهمات",
        "أقمار CubeSat حول العالم منذ العقد الأول من الألفية",
        "تُعد أنظمة الطاقة من Clyde Space من أكثر مكوّنات CubeSat تحليقاً في تاريخ القطاع."
      ],
      "CubeCAT Laser Terminal": [
        "محطة CubeCAT للاتصالات الليزرية",
        "اتصالات بصرية",
        "للأقمار الصناعية الصغيرة",
        "سُلّمت الوحدات الأولى عام 2025",
        "تستبدل وصلات الليزر عالية السرعة الاتصالات الراديوية لإرسال البيانات إلى الأرض."
      ],
      "Space-based Maritime Data": [
        "بيانات بحرية من الفضاء",
        "خدمة بيانات",
        "أسطول YMIR وSedna وVIREON",
        "القمر YMIR-1، أول أقمار معيار التبادل البحري الجديد",
        "تبيع أقمار الشركة بياناتها؛ ويجري بناء Sedna-3 وSedna-4 لإطلاقهما عام 2027."
      ]
    }
  },
  "redwire": {
    "history": "تأسست Redwire في يونيو 2020 باندماج شركات فضاء ذات خبرة، رتّبته AE Industrial Partners. ويقع مقرها في جاكسونفيل بفلوريدا، وتُتداول أسهمها في بورصة نيويورك منذ يناير 2021. ومن أشهر منتجاتها ألواح ROSA الشمسية القابلة للتمدد، وهي الألواح التي زادت قدرة محطة الفضاء الدولية. وأدخل شراء QinetiQ Space البلجيكية عام 2022 إرث أقمار Proba الأوروبية إلى الشركة. كما تضم محفظتها الطباعة ثلاثية الأبعاد والأدوية المصنّعة في الفضاء. وفي يونيو 2025 أتمت شراء Edge Autonomy مقابل 925 مليون دولار ودخلت مجال الطائرات الدفاعية المسيّرة. ومنذ 2026 تنتظم أنشطتها ضمن قطاعين: الفضاء وتقنيات الدفاع.",
    "productHistory": "من ألواح ROSA إلى آليات الالتحام القمرية؛ محفظة بُنيت عبر اندماج اثنتي عشرة شركة.",
    "customers": {
      "NASA": "وكالة NASA",
      "Thales Alenia Space": "شركة Thales Alenia Space",
      "ESA": "وكالة الفضاء الأوروبية (ESA)",
      "The US Army and allies": "الجيش الأمريكي وحلفاؤه"
    },
    "missions": {
      "ROSA arrays boosting the ISS's power": "ألواح ROSA التي زادت قدرة محطة الفضاء الدولية",
      "The docking mechanism for the lunar I-Hab": "آلية الالتحام لوحدة I-Hab القمرية",
      "Dozens of microgravity pharma experiments": "عشرات تجارب الأدوية في الجاذبية الصغرى"
    },
    "plans": {
      "ROSA arrays for Axiom's commercial station": "توفير ألواح ROSA لمحطة Axiom التجارية",
      "Next-gen ROSA and very-low-orbit satellites": "تطوير الجيل التالي من ROSA وأقمار المدار المنخفض جداً",
      "Defense growth with long-range drones": "النمو الدفاعي عبر الطائرات المسيّرة بعيدة المدى"
    },
    "milestones": {
      "2020|Formation": [
        "التأسيس",
        "اندماج Adcole Space وDeep Space Systems، ثم شراء Made In Space بعد ذلك بوقت قصير."
      ],
      "2021|NYSE and ROSA": [
        "الإدراج في NYSE وROSA",
        "أُدرجت الشركة في البورصة واستحوذت على مصنّع الألواح الشمسية القابلة للتمدد."
      ],
      "2022|QinetiQ Space": [
        "شركة QinetiQ Space",
        "اشترت الذراع البلجيكية بما تحمله من إرث أقمار Proba."
      ],
      "2025|Edge Autonomy": [
        "شركة Edge Autonomy",
        "فتح استحواذ بقيمة 925 مليون دولار سوق الطائرات الدفاعية المسيّرة."
      ],
      "2026|Brand unification": [
        "توحيد العلامة",
        "جُمعت الأنشطة كلها تحت قطاعين: الفضاء وتقنيات الدفاع."
      ]
    },
    "products": {
      "Roll-Out Solar Arrays": [
        "ألواح شمسية قابلة للتمدد",
        "توليد الطاقة في الفضاء",
        "من الأقمار الصغيرة حتى محطات الفضاء",
        "محطة الفضاء الدولية؛ وطلبية لمحطة Axiom",
        "تُفتح الألواح مثل السجادة، وهي أخف وأكثر إحكاماً من الألواح ذات المفصلات."
      ],
      "Docking & Berthing Mechanisms": [
        "آليات الالتحام والربط",
        "معدات وصل المركبات الفضائية",
        "المحطات والموائل القمرية",
        "وحدة I-Hab القمرية ومركبة Nyx",
        "تستند إلى إرث الشركة البلجيكي، وتوفر وصلات معيارية للهياكل المأهولة."
      ],
      "In-Space Manufacturing & Pharma": [
        "التصنيع والأدوية في الفضاء",
        "الطباعة ثلاثية الأبعاد وتبلور الأدوية",
        "إرث Made In Space",
        "طابعات محطة الفضاء الدولية وعشرات تجارب الأدوية",
        "انبثقت أول طابعة ثلاثية الأبعاد مدارية من هذه العائلة؛ وأصبحت صناعة الأدوية في الجاذبية الصغرى سوقاً جديدة."
      ]
    }
  },
  "dragonfly-space": {
    "history": "تأسست Dragonfly Aerospace عام 2019 في جنوب أفريقيا، ويقع مقرها في ستيلينبوش. تطور الشركة كاميرات وحمولات تصوير كهروضوئية ومنصات للأقمار الصغيرة، كما تصنع أقمار رصد أرض كاملة. صُنع القمر EOS SAT-1 في منشأة الشركة بجنوب أفريقيا وأُطلق في 3 يناير 2023.",
    "productHistory": "تتدرج محفظة المنتجات من كاميرات التصوير المدمجة إلى الحمولات البصرية ومنصات الأقمار. وأثبت EOS SAT-1 قدرة الشركة على تصنيع مركبة كاملة لرصد الأرض ودمج أنظمتها.",
    "customers": {
      "EOSDA": "شركة EOS Data Analytics (EOSDA)"
    },
    "missions": {
      "EOS SAT-1: the first satellite in EOSDA’s agriculture-focused constellation, manufactured in Stellenbosch and launched on 3 January 2023.": "EOS SAT-1: أول أقمار كوكبة EOSDA المخصصة للزراعة؛ صُنع في ستيلينبوش وأُطلق في 3 يناير 2023."
    },
    "plans": {},
    "milestones": {
      "2019|Founded": [
        "التأسيس",
        "شارك Bryan Dean في تأسيس Dragonfly Aerospace عام 2019."
      ],
      "2023|EOS SAT-1 launch": [
        "إطلاق EOS SAT-1",
        "أُطلق قمر رصد الأرض الذي صنعته الشركة في 3 يناير."
      ]
    },
    "products": {
      "DragonEye Cameras": [
        "كاميرات DragonEye",
        "حمولة تصوير بصري",
        "أقمار صناعية صغيرة",
        "كاميرتان على متن EOS SAT-1",
        "يحمل EOS SAT-1 كاميرتين للتصوير الكهروضوئي من DragonEye تغطيان 11 نطاقاً طيفياً."
      ],
      "Gecko, Mantis & Chameleon Imagers": [
        "مصوّرات Gecko وMantis وChameleon",
        "حمولة تصوير بصري",
        "أقمار صناعية صغيرة",
        "تطبيقات رصد الأرض على الأقمار الصغيرة؛ لم يُفصّل سجل الطيران لكل طراز هنا",
        "تشمل المحفظة مصوّرات RGB ومتعددة وفائقة الأطياف؛ ولا يُنسب سجل طيران محدد لكل طراز دون توثيق مستقل."
      ],
      "Satellite Bus Platforms": [
        "منصات الأقمار الصناعية",
        "منصة صغيرة للمدار الأرضي المنخفض",
        "أقمار صغيرة ومتوسطة",
        "صُنعت وجُمعت بنية EOS SAT-1 في منشأة الشركة في ستيلينبوش",
        "تطور الشركة منصات للأقمار ومركبات تصوير كاملة؛ وصُنعت بنية EOS SAT-1 وجُمعت في منشأتها بجنوب أفريقيا."
      ]
    }
  },
  "simera-sense": {
    "history": "تأسست Simera Sense عام 2018 لتطوير حمولات بصرية متكاملة وحلول تحليل بيانات لرصد الأرض بالأقمار الصناعية. يقع مقرها الرئيسي في لوفان ببلجيكا، ولها منشأة إنتاج في سومرست ويست بجنوب أفريقيا ومكاتب في تولوز وغلاسكو. ويذكر موقع الشركة إطلاق أكثر من 60 حمولة وتمكين أكثر من 100 مهمة لرصد الأرض.",
    "productHistory": "تشمل المحفظة الحالية حمولات xScape50 وxScape100 وxScape200 Dual-Use البصرية، وإلكترونيات التصوير وخدمات معالجة الصور.",
    "customers": {},
    "missions": {
      "Company-reported: more than 60 payloads launched and over 100 Earth-observation missions enabled; individual payload-to-mission links are not listed here.": "بحسب الشركة: أُطلقت أكثر من 60 حمولة ومُكِّن أكثر من 100 مهمة لرصد الأرض؛ ولا تُفصّل الصفحة ربط كل حمولة بمهمة بعينها."
    },
    "plans": {},
    "milestones": {
      "2018|Founded": [
        "التأسيس",
        "تأسست Simera Sense عام 2018."
      ]
    },
    "products": {
      "xScape50": [
        "حمولة xScape50",
        "حمولة تصوير بصري",
        "أقمار نانوية",
        "تصوير واسع الزاوية لرصد الأرض من الأقمار النانوية",
        "حل تصوير واسع الزاوية بحجم 1U؛ وتذكر الشركة دقة مكانية قدرها 30 متراً عند ارتفاع 500 كم."
      ],
      "xScape100": [
        "حمولة xScape100",
        "حمولة تصوير بصري",
        "أقمار نانوية",
        "رصد الأرض من منصات نانوية مدمجة",
        "حمولة بصرية عالية الأداء بحجم 1.5U؛ وتذكر الشركة دقة 4.75 متر عند ارتفاع 500 كم."
      ],
      "xScape200 Dual-Use": [
        "حمولة xScape200 ثنائية الاستخدام",
        "حمولة تصوير بصري",
        "أقمار صناعية صغيرة",
        "عمارات GEOINT موزعة وفق وصف الشركة",
        "حل بصري بصيغة 12U تسوقه الشركة للاستخدامات المدنية والدفاعية."
      ],
      "Imager Electronics": [
        "إلكترونيات التصوير",
        "إلكترونيات منظومة التصوير",
        "أقمار صناعية صغيرة",
        "أنظمة تصوير رصد الأرض؛ ولم تُفصّل مهمات كل منتج",
        "تعرض الشركة إلكترونيات تصوير بدقة 65 ميغابكسل ودعم لثمانية نطاقات طيفية."
      ]
    }
  }
};

    renderSatmakerCompanyArabic._arCopy = SATMAKER_AR_COPY;

    function latinDigits(value) {
      return String(value == null ? "" : value)
        .replace(/[۰-۹]/g, function (c) { return "0123456789"["۰۱۲۳۴۵۶۷۸۹".indexOf(c)]; })
        .replace(/[٠-٩]/g, function (c) { return "0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(c)]; })
        .replace(/٪/g, "%");
    }
    function safeEnglish(value, fallback) {
      var v = latinDigits(value).trim();
      if (!v) return fallback === undefined ? "" : fallback;
      var clean = v.replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g, " ")
        .replace(/[\u200C\u200D\uFEFF]/g, "").replace(/[،؛؟]/g, " ")
        .replace(/\(\s*\)/g, " ").replace(/\s+/g, " ").trim();
      return /[A-Za-z0-9]/.test(clean) ? clean : (fallback === undefined ? "" : fallback);
    }
    function arabicField(value, fallback) {
      var text = String(value == null ? "" : value).trim();
      return text && /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text) && !/[پچژگکی]/.test(text) ? text : (fallback || "");
    }
    function countryArabic(value) {
      return String(value || "").split(/\s*\/\s*/).map(function (part) {
        return COUNTRY_AR[part] || (typeof countryNameAr === "function" ? countryNameAr(part, null) : null) || safeEnglish(part, "غير محدد");
      }).join(" / ");
    }
    function orgTypeArabic(value, fallback) { return ORG_TYPE_AR[value] || arabicField(o.org_type_ar, "") || fallback || "شركة فضائية"; }
    function statusArabic(value) { return STATUS_AR[value] || arabicField(value, "") || "حالة غير محددة"; }
    function productTypeArabic(value) { return PRODUCT_TYPE_AR[value] || "نوع المنتج غير محدد بالعربية حالياً."; }
    function productClassArabic(value) { return PRODUCT_CLASS_AR[value] || "فئة المنتج غير محددة بالعربية حالياً."; }

    var orgTypeStr = orgTypeArabic(o.org_type_en, "جهة فضائية");
    var stClass = "badge-private";
    if ((o.org_type_fa || "").indexOf("دولتی") > -1 || (o.org_type_en || "").indexOf("State") > -1 || (o.org_type_en || "").indexOf("Government") > -1) stClass = "badge-gov";
    var defaultLogoSvg = fallbackLogoDataUri("🛰", "#a3e635");
    var logoSrc = o.logo_data || o.logo || defaultLogoSvg;
    var hasRealLogo = !!(o.logo_data || o.logo);
    var logoBg = o.logo_bg === "light" ? "#fff" : "#000";

    var localizedName = arabicField(o.ar, "شركة فضائية");
    var profileDesc = arabicField(o.ar_d, "") || safeEnglish(o.en_d, "لا يتوفر وصف عربي موثّق لهذا المصنّع حالياً.");
    var makerClass = arabicField(o.maker_class_ar, "") || MAKER_CLASS_AR[o.maker_class_en] || "جهة فضائية";
    var specialty = arabicField(o.specialty_ar, "") || safeEnglish(o.specialty_en, "غير محدد");
    var country = arabicField(o.country_ar, "") || countryArabic(o.country);
    var city = arabicField(o.city_ar, "") || safeEnglish(o.city, "غير محدد");
    var founded = latinDigits(o.founded || "—");
    var flagship = arabicField(o.flagship_product_ar, "") || safeEnglish(o.flagship_product_en, "منتج غير محدد");
    var flagshipOfficial = safeEnglish(o.flagship_product_en, "");
    var flagshipDisplay = flagship;
    if (flagshipOfficial && flagshipOfficial.toLowerCase() !== flagship.toLowerCase()) flagshipDisplay += " (" + flagshipOfficial + ")";
    var flagshipStatus = arabicField(o.flagship_product_status_ar, "") || statusArabic(o.flagship_product_status_en);
    var application = arabicField(o.flagship_product_app_ar, "") || safeEnglish(o.flagship_product_app_en, "");
    var buildRecord = arabicField(o.satellites_built_ar, "") || safeEnglish(o.satellites_built_en, "لا تتوفر معلومات مؤكدة عن سجل التصنيع.");
    var productLines = Array.isArray(o.product_lines_bilingual) ? o.product_lines_bilingual : [];
    var copy = SATMAKER_AR_COPY[o.id] || {};

    // Header follows the Persian dossier structure and order.
    h += '<div class="d-head" style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-inline-end:35px;">';
    h += '<div style="display:flex; gap:10px; align-items:center; flex:1;">';
    h += '<div style="width:48px; height:48px; border-radius:8px; background:' + logoBg + '; border:1px solid var(--line); display:flex; align-items:center; justify-content:center; flex:0 0 auto; overflow:hidden; padding:2px;">';
    h += '<img src="' + esc(logoSrc) + '" alt="' + esc(localizedName) + '"' + (hasRealLogo ? logoZoomAttrs(localizedName) : '') + fallbackImageErrorAttribute(defaultLogoSvg) + ' style="max-width:100%; max-height:100%; object-fit:contain;" /></div>';
    h += '<div><div class="d-kicker">' + esc(safeEnglish(o.en || o.fa, "")) + '</div>';
    h += '<h2 class="d-title d-title-company" style="margin:0;" title="' + esc(localizedName) + '">' + esc(localizedName) + '</h2></div></div>';
    h += '<span class="' + stClass + '" style="padding:3px 10px; border-radius:12px; font-size:10.5px; font-weight:bold; white-space:nowrap;"><bdi>' + esc(orgTypeStr) + '</bdi></span>';
    h += '</div>';
    h += '<div class="d-desc" style="margin-top:6px; line-height:1.6;">' + esc(profileDesc) + '</div>';

    // Three dossier tabs, matching the Persian IDs and order.
    h += '<div class="site-tabs" style="margin-top:10px;">';
    h += '<button class="site-tab-btn active" onclick="switchCompTab(\'overview\', this)">نظرة عامة والتخصص</button>';
    h += '<button class="site-tab-btn" onclick="switchCompTab(\'products\', this)">المنتجات والعملاء</button>';
    h += '<button class="site-tab-btn" onclick="switchCompTab(\'timeline\', this)">الإنجازات والخطط</button>';
    h += '</div>';

    // TAB 1: OVERVIEW
    var mClass = makerClass;
    var spec = specialty;
    h += '<div id="compTabOverview" class="site-tab-content active" style="display:block;">';
    h += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-top:8px; font-size:10.5px;">';
    h += '<div style="background:var(--bg2); border:1px solid var(--line); padding:7px 9px; border-radius:6px;"><b style="color:var(--accent);">الفئة:</b><br><bdi style="color:var(--text);">' + esc(mClass) + '</bdi></div>';
    h += '<div style="background:var(--bg2); border:1px solid var(--line); padding:7px 9px; border-radius:6px;"><b style="color:var(--accent);">التخصص:</b><br><bdi style="color:var(--text);">' + esc(spec) + '</bdi></div>';
    h += '<div style="background:var(--bg2); border:1px solid var(--line); padding:7px 9px; border-radius:6px;"><b>الدولة / المدينة:</b> <bdi>' + esc((country || "—") + " / " + (city || "—")) + '</bdi></div>';
    h += '<div style="background:var(--bg2); border:1px solid var(--line); padding:7px 9px; border-radius:6px;"><b>سنة التأسيس:</b> ' + esc(founded) + '</div>';
    h += '</div>';

    // Sources for newly documented locations and product claims. Other dossiers remain unchanged.
    if (o.location_reviewed_on && o.coordinate_source_url && o.address_source_url) {
      var evidenceIsAr = LANG === "ar", evidenceIsFa = LANG === "fa";
      var locNote = evidenceIsAr ? o.location_note_ar : (evidenceIsFa ? o.location_note_fa : o.location_note_en);
      var evidenceLabel = evidenceIsAr ? "الموقع والمصادر" : (evidenceIsFa ? "موقعیت و منابع" : "Location and sources");
      var addressLabel = evidenceIsAr ? "مصدر العنوان" : (evidenceIsFa ? "منبع نشانی" : "Address source");
      var coordinateLabel = evidenceIsAr ? "مصدر الإحداثيات" : (evidenceIsFa ? "منبع مختصات" : "Coordinate source");
      var claimsLabel = evidenceIsAr ? "مصادر المنتجات والنشاط" : (evidenceIsFa ? "منابع محصول و فعالیت" : "Product and activity sources");
      var checkedLabel = evidenceIsAr ? "تاريخ المراجعة" : (evidenceIsFa ? "تاریخ بررسی" : "Reviewed");
      var links = [[addressLabel, o.address_source_url], [coordinateLabel, o.coordinate_source_url]];
      (Array.isArray(o.evidence_sources) ? o.evidence_sources : []).forEach(function (source, index) {
        links.push([claimsLabel + " " + (index + 1), source.url]);
      });
      h += '<div style="background:var(--bg2);border:1px solid var(--line);border-radius:8px;padding:10px;margin-top:8px;font-size:10.5px;line-height:1.6;">';
      h += '<b style="color:var(--accent);">' + esc(evidenceLabel) + ':</b> ' + esc(locNote || "");
      h += '<div><bdi>' + esc(String(o.lat) + ", " + String(o.lon)) + '</bdi> · ' + esc(checkedLabel) + ': <bdi>' + esc(o.location_reviewed_on) + '</bdi></div>';
      h += '<div style="display:flex;flex-wrap:wrap;gap:5px 12px;">';
      links.forEach(function (link) {
        if (!/^https?:\/\//i.test(String(link[1] || ""))) return;
        h += '<a href="' + esc(link[1]) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent-2);">' + esc(link[0]) + ' ↗</a>';
      });
      if (/openstreetmap\.org/i.test(o.coordinate_source_url)) h += '<span>© OpenStreetMap contributors · ODbL</span>';
      h += '</div></div>';
    }

    // Flagship product box uses the Persian template's card hierarchy.
    var flagP = flagshipDisplay;
    if (flagP) {
      var flagSt = flagshipStatus || "قيد التشغيل";
      var flagApp = application;
      h += '<div style="background:linear-gradient(135deg, #15263a 0%, #090d16 100%); border:1px solid rgba(163, 230, 53, 0.4); border-radius:8px; padding:10px 12px; margin-top:8px;">';
      h += '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">';
      h += '<span style="font-size:12px; font-weight:bold; color:#a3e635;">🛰 المنتج الرئيس: <b><bdi style="color:var(--gold-ink);">' + esc(flagP) + '</bdi></b></span>';
      h += '<span class="badge-gov" style="padding:2px 8px; border-radius:10px; font-size:10px;"><bdi>' + esc(flagSt) + '</bdi></span></div>';
      if (flagApp) h += '<div style="font-size:10.5px; color:var(--accent-tx); margin-top:4px; line-height:1.5;">🎯 <b>الاستخدام الأساسي:</b> <bdi>' + esc(flagApp) + '</bdi></div>';
      h += '</div>';
    }

    var historyText = arabicField(o.history_ar, "") || copy.history || "لا تتوفر نبذة تاريخية عربية لهذا المصنّع حالياً.";
    var productHistory = arabicField(o.product_history_ar, "") || copy.productHistory || "";
    if (productHistory) historyText = historyText ? historyText + " — تطور المنتجات: " + productHistory : productHistory;
    if (historyText) {
      h += '<div style="background:rgba(15, 31, 51, 0.88); border:1px solid rgba(163, 230, 53, 0.3); border-radius:8px; padding:12px; margin-top:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:#a3e635; margin-bottom:6px;">📜 نبذة تاريخية ومكانة صناعية:</div>';
      h += '<div style="font-size:10.5px; color:var(--accent-tx); line-height:1.6;">' + esc(historyText) + '</div></div>';
    }

    var webUrl = o.site || o.website || "";
    if (webUrl) {
      var displayWeb = String(webUrl).replace(/^https?:\/\//, "").replace(/\/$/, "");
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px; font-size:10.5px;">';
      h += '<a href="' + esc(webUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent-2); font-weight:bold; font-family:monospace; text-decoration:none; background:rgba(56,189,248,0.12); padding:5px 12px; border-radius:6px; border:1px solid rgba(56,189,248,0.3); word-break:break-all;">🌐 ' + esc(displayWeb) + ' ↗</a></div>';
    }
    h += '</div>'; // end TAB 1

    // TAB 2: PRODUCTS & CUSTOMERS
    h += '<div id="compTabProducts" class="site-tab-content" style="display:none;">';
    if (productLines.length) {
      h += '<div style="font-size:10.5px; color:var(--muted); margin:8px 0 6px;">🛰 اضغط على خط المنتج لعرض تفاصيله:</div>';
      h += '<div style="display:flex; flex-direction:column; gap:8px;">';
      productLines.forEach(function (pr, idx) {
        var rawName = safeEnglish(pr.name_en, "");
        var productCopy = (copy.products || {})[rawName] || [];
        var isFlagship = Boolean(rawName && flagshipOfficial && rawName.toLowerCase() === flagshipOfficial.toLowerCase());
        var translatedName = arabicField(pr.name_ar, "") || productCopy[0] || (isFlagship ? flagship : "");
        var prName = translatedName || "منتج غير محدد";
        if (translatedName && rawName && translatedName.toLowerCase() !== rawName.toLowerCase()) prName += " (" + rawName + ")";
        var prType = arabicField(pr.type_ar, "") || productCopy[1] || productTypeArabic(pr.type_en || pr.type_fa || "—");
        var prClass = arabicField(pr.class_ar, "") || productCopy[2] || productClassArabic(pr.class_en || pr.class_fa || "—");
        var prSt = arabicField(pr.status_ar, "") || statusArabic(pr.status_en || pr.status_fa);
        var prUsed = arabicField(pr.used_on_ar, "") || productCopy[3] || "معلومات الاستخدام غير متاحة بالعربية حالياً.";
        var prDesc = arabicField(pr.engineering_desc_ar, "") || productCopy[4] || "لا يتوفر وصف هندسي عربي لهذا المنتج حالياً.";
        h += '<details class="acc"' + (idx === 0 ? " open" : "") + ' style="background:linear-gradient(180deg, #0f1f33 0%, #090d16 100%); border:1px solid var(--line); border-radius:8px; overflow:hidden;">';
        h += '<summary style="padding:10px 12px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; user-select:none; background:rgba(255,255,255,0.03);">';
        h += '<div style="font-size:12px; font-weight:bold; color:var(--gold-ink); flex:1; min-width:160px; line-height:1.45;">🛰 <bdi>' + esc(prName) + '</bdi></div>';
        h += '<span style="color:var(--green); font-size:9.5px; font-weight:bold; background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.3); padding:2px 7px; border-radius:12px;"><bdi>' + esc(prSt) + '</bdi></span>';
        h += '<span style="color:var(--muted); font-size:10px; opacity:0.8;">▼</span></summary>';
        h += '<div style="padding:12px; border-top:1px solid rgba(255,255,255,0.08); background:rgba(4,10,18,0.7); color:var(--text); font-size:10.5px; display:flex; flex-direction:column; gap:6px;">';
        h += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">';
        h += '<div style="background:rgba(0,0,0,0.3); padding:6px 8px; border-radius:4px; border:1px solid var(--line);"><b>نوع المنتج:</b><br><bdi style="color:var(--gold-ink);">' + esc(prType) + '</bdi></div>';
        h += '<div style="background:rgba(0,0,0,0.3); padding:6px 8px; border-radius:4px; border:1px solid var(--line);"><b>الفئة:</b><br><bdi style="color:var(--gold-ink);">' + esc(prClass) + '</bdi></div></div>';
        if (prDesc) h += '<div style="background:rgba(15, 31, 51, 0.88); border:1px solid rgba(163,230,53,0.3); border-radius:6px; padding:8px 10px;"><b style="color:#a3e635;">🛠️ الوصف الهندسي:</b> <span style="color:var(--accent-tx);">' + esc(prDesc) + '</span></div>';
        h += '<div style="color:var(--accent-tx); background:linear-gradient(90deg, rgba(78, 201, 216, 0.12) 0%, rgba(0, 125, 145, 0.06) 100%); border:1px solid rgba(78, 201, 216, 0.35); padding:8px 10px; border-radius:6px;">';
        h += '<div style="font-size:11px; font-weight:bold; color:#a3e635; margin-bottom:2px;">🎯 يُستخدم في:</div>';
        h += '<div style="font-size:10.5px;"><bdi>' + esc(prUsed) + '</bdi></div>';
        var cids = pr.customer_ids || [];
        if (cids.length && window.compById) {
          h += '<div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:6px;">';
          cids.forEach(function (cid2) {
            var tc = window.compById(cid2);
            if (!tc) return;
            var customerName = arabicField(tc.ar, "") || safeEnglish(tc.en || tc.fa, "");
            h += '<a href="#" onclick="openDetailById(\'' + esc(cid2) + '\', \'launch\'); return false;" style="color:#2fd4a7; font-size:9.5px; font-weight:bold; text-decoration:none; background:rgba(47,212,167,0.12); border:1px solid rgba(47,212,167,0.35); padding:2px 8px; border-radius:10px; cursor:pointer; white-space:nowrap;">🤝 <bdi>' + esc(customerName) + '</bdi> ↗</a>';
          });
          h += '</div>';
        }
        h += '</div></div></details>';
      });
      h += '</div>';
    } else {
      h += '<div style="background:rgba(255,255,255,0.03); border:1px dashed var(--line); padding:12px; text-align:center; border-radius:6px; color:var(--muted); font-size:11px; margin-top:8px;">لا توجد خطوط منتجات مسجلة.</div>';
    }
    var custs = o.customers_ar && o.customers_ar.length ? o.customers_ar :
      Object.keys(copy.customers || {}).map(function (key) { return copy.customers[key]; });
    if (custs.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--green); margin-bottom:6px;">🤝 العملاء الرئيسيون:</div>';
      h += '<div style="display:flex; gap:5px; flex-wrap:wrap;">';
      custs.forEach(function (cu) { h += '<span style="background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.25); padding:3px 9px; border-radius:10px; font-size:10px; color:var(--text);"><bdi>' + esc(arabicField(cu, "عميل غير محدد")) + '</bdi></span>'; });
      h += '</div></div>';
    }
    h += '</div>'; // end TAB 2

    // TAB 3: TRACK RECORD & FUTURE
    h += '<div id="compTabTimeline" class="site-tab-content" style="display:none;">';
    var built = buildRecord;
    h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px; font-size:10.5px;"><b style="color:#a3e635;">📦 سجل الأقمار والمكوّنات:</b> <bdi style="color:var(--text);">' + esc(built) + '</bdi></div>';
    var mils = o.milestones_ar || o.milestones_en || [];
    if (mils.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--amber); margin-bottom:6px;">🏁 محطات بارزة:</div>';
      h += '<div style="display:flex; flex-direction:column; gap:6px;">';
      mils.forEach(function (ms, idx) {
        var milestoneKey = String(ms.year || "") + "|" + String(ms.title_en || ms.title || "");
        var milestoneCopy = (copy.milestones || {})[milestoneKey] || [];
        var year = latinDigits(ms.year || "");
        var title = arabicField(ms.title_ar, "") || milestoneCopy[0] || "محطة بارزة";
        var detail = arabicField(ms.desc_ar, "") || milestoneCopy[1] || "";
        if (!year && !title && !detail) return;
        h += '<div style="background:rgba(0,0,0,0.18); border-right:3px solid #a3e635; padding:7px 9px; border-radius:5px; font-size:10.5px;">';
        h += '<b style="color:var(--text);"><code style="color:var(--amber); font-family:monospace;"><bdi>' + esc(year) + '</bdi></code> — ' + esc(title) + '</b>';
        if (detail) h += '<div style="color:var(--muted); margin-top:3px; line-height:1.5;">' + esc(detail) + '</div>';
        h += '</div>';
      });
      h += '</div></div>';
    }
    var notable = o.notable_missions_ar && o.notable_missions_ar.length ? o.notable_missions_ar :
      Object.keys(copy.missions || {}).map(function (key) { return copy.missions[key]; });
    if (notable.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--green); margin-bottom:6px;">🎯 المشاريع البارزة:</div>';
      notable.forEach(function (m) { h += '<div style="background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.2); padding:6px; border-radius:4px; font-size:10.5px; color:var(--text); margin-bottom:4px;">🛰 ' + esc(arabicField(m, "مهمة غير محددة")) + '</div>'; });
      h += '</div>';
    }
    var futs = o.future_plans_ar && o.future_plans_ar.length ? o.future_plans_ar :
      Object.keys(copy.plans || {}).map(function (key) { return copy.plans[key]; });
    if (futs.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--accent); margin-bottom:6px;">🚀 الخطط المستقبلية المعلنة:</div>';
      futs.forEach(function (f) { h += '<div style="background:rgba(56,189,248,0.08); border:1px solid rgba(56,189,248,0.2); padding:6px; border-radius:4px; font-size:10.5px; color:var(--text); margin-bottom:4px;">▫️ ' + esc(arabicField(f, "خطة غير محددة")) + '</div>'; });
      h += '</div>';
    }
    h += '</div>'; // end TAB 3

    return h;
  }
  function renderSatmakerDetail(p) {
    if (LANG === "ar") return renderSatmakerCompanyArabic(p);
    var o = p.o || p, h = "";
    var isFa = (typeof LANG !== "undefined" && LANG === "fa");

    var orgTypeStr = isFa ? (o.org_type_fa || o.org_type_en || "شرکت فضایی") : (o.org_type_en || o.org_type_fa || "Space company");
    var stClass = "badge-private";
    if ((o.org_type_fa || "").indexOf("دولتی") > -1 || (o.org_type_en || "").indexOf("State") > -1 || (o.org_type_en || "").indexOf("Government") > -1) stClass = "badge-gov";

    var defaultLogoSvg = fallbackLogoDataUri("🛰", "#a3e635");
    var logoSrc = o.logo_data || o.logo || defaultLogoSvg;
    var hasRealLogo = !!(o.logo_data || o.logo);
    var logoBg = o.logo_bg === "light" ? "#fff" : "#000";

    h += '<div class="d-head" style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-inline-end:35px;">';
    h += '<div style="display:flex; gap:10px; align-items:center; flex:1;">';
    h += '<div style="width:48px; height:48px; border-radius:8px; background:' + logoBg + '; border:1px solid var(--line); display:flex; align-items:center; justify-content:center; flex:0 0 auto; overflow:hidden; padding:2px;">';
    h += '<img src="' + esc(logoSrc) + '" alt="' + esc(name(o)) + '"' + (hasRealLogo ? logoZoomAttrs(name(o)) : '') + fallbackImageErrorAttribute(defaultLogoSvg) + ' style="max-width:100%; max-height:100%; object-fit:contain;" /></div>';
    h += '<div><div class="d-kicker">' + esc(isFa ? (o.en || o.fa) : (o.en || o.fa)) + '</div>';
    h += '<h2 class="d-title d-title-company" style="margin:0;" title="' + esc(name(o)) + '">' + esc(name(o)) + '</h2></div></div>';
    h += '<span class="' + stClass + '" style="padding:3px 10px; border-radius:12px; font-size:10.5px; font-weight:bold; white-space:nowrap;"><bdi>' + esc(orgTypeStr) + '</bdi></span>';
    h += '</div>';
    h += '<div class="d-desc" style="margin-top:6px; line-height:1.6;">' + esc(desc(o)) + '</div>';

    // 3 tabs
    h += '<div class="site-tabs" style="margin-top:10px;">';
    h += '<button class="site-tab-btn active" onclick="switchCompTab(\'overview\', this)">' + (isFa ? "شناسنامه و تخصص" : "Overview & Specialty") + '</button>';
    h += '<button class="site-tab-btn" onclick="switchCompTab(\'products\', this)">' + (isFa ? "محصولات و مشتری‌ها" : "Products & Customers") + '</button>';
    h += '<button class="site-tab-btn" onclick="switchCompTab(\'timeline\', this)">' + (isFa ? "کارنامه و آینده" : "Track Record & Future") + '</button>';
    h += '</div>';

    /* ---- TAB 1: OVERVIEW ---- */
    h += '<div id="compTabOverview" class="site-tab-content active" style="display:block;">';
    var mClass = isFa ? (o.maker_class_fa || o.maker_class_en || "—") : (o.maker_class_en || o.maker_class_fa || "—");
    var spec = isFa ? (o.specialty_fa || o.specialty_en || "—") : (o.specialty_en || o.specialty_fa || "—");
    h += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-top:8px; font-size:10.5px;">';
    h += '<div style="background:var(--bg2); border:1px solid var(--line); padding:7px 9px; border-radius:6px;"><b style="color:var(--accent);">' + (isFa ? "زیرگونه:" : "Class:") + '</b><br><bdi style="color:var(--text);">' + esc(mClass) + '</bdi></div>';
    h += '<div style="background:var(--bg2); border:1px solid var(--line); padding:7px 9px; border-radius:6px;"><b style="color:var(--accent);">' + (isFa ? "حوزهٔ تخصص:" : "Specialty:") + '</b><br><bdi style="color:var(--text);">' + esc(spec) + '</bdi></div>';
    h += '<div style="background:var(--bg2); border:1px solid var(--line); padding:7px 9px; border-radius:6px;"><b>' + (isFa ? "کشور / شهر:" : "Country / City:") + '</b> <bdi>' + esc(isFa ? ((o.country_fa || "—") + " / " + (o.city_fa || "—")) : ((o.country || o.country_fa || "—") + " / " + (o.city || o.city_fa || "—"))) + '</bdi></div>';
    h += '<div style="background:var(--bg2); border:1px solid var(--line); padding:7px 9px; border-radius:6px;"><b>' + (isFa ? "سال تأسیس:" : "Founded:") + '</b> ' + esc(o.founded || "—") + '</div>';
    h += '</div>';

    // Sources for newly documented locations and product claims. Other dossiers remain unchanged.
    if (o.location_reviewed_on && o.coordinate_source_url && o.address_source_url) {
      var evidenceIsAr = LANG === "ar", evidenceIsFa = LANG === "fa";
      var locNote = evidenceIsAr ? o.location_note_ar : (evidenceIsFa ? o.location_note_fa : o.location_note_en);
      var evidenceLabel = evidenceIsAr ? "الموقع والمصادر" : (evidenceIsFa ? "موقعیت و منابع" : "Location and sources");
      var addressLabel = evidenceIsAr ? "مصدر العنوان" : (evidenceIsFa ? "منبع نشانی" : "Address source");
      var coordinateLabel = evidenceIsAr ? "مصدر الإحداثيات" : (evidenceIsFa ? "منبع مختصات" : "Coordinate source");
      var claimsLabel = evidenceIsAr ? "مصادر المنتجات والنشاط" : (evidenceIsFa ? "منابع محصول و فعالیت" : "Product and activity sources");
      var checkedLabel = evidenceIsAr ? "تاريخ المراجعة" : (evidenceIsFa ? "تاریخ بررسی" : "Reviewed");
      var links = [[addressLabel, o.address_source_url], [coordinateLabel, o.coordinate_source_url]];
      (Array.isArray(o.evidence_sources) ? o.evidence_sources : []).forEach(function (source, index) {
        links.push([claimsLabel + " " + (index + 1), source.url]);
      });
      h += '<div style="background:var(--bg2);border:1px solid var(--line);border-radius:8px;padding:10px;margin-top:8px;font-size:10.5px;line-height:1.6;">';
      h += '<b style="color:var(--accent);">' + esc(evidenceLabel) + ':</b> ' + esc(locNote || "");
      h += '<div><bdi>' + esc(String(o.lat) + ", " + String(o.lon)) + '</bdi> · ' + esc(checkedLabel) + ': <bdi>' + esc(o.location_reviewed_on) + '</bdi></div>';
      h += '<div style="display:flex;flex-wrap:wrap;gap:5px 12px;">';
      links.forEach(function (link) {
        if (!/^https?:\/\//i.test(String(link[1] || ""))) return;
        h += '<a href="' + esc(link[1]) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent-2);">' + esc(link[0]) + ' ↗</a>';
      });
      if (/openstreetmap\.org/i.test(o.coordinate_source_url)) h += '<span>© OpenStreetMap contributors · ODbL</span>';
      h += '</div></div>';
    }

    // Flagship product box (dark island → explicit light text only)
    var flagP = isFa ? (o.flagship_product_fa || o.flagship_product_en) : (o.flagship_product_en || o.flagship_product_fa);
    if (flagP) {
      var flagSt = isFa ? (o.flagship_product_status_fa || "عملیاتی") : (o.flagship_product_status_en || "Operational");
      var flagApp = isFa ? (o.flagship_product_app_fa || "") : (o.flagship_product_app_en || "");
      h += '<div style="background:linear-gradient(135deg, #15263a 0%, #090d16 100%); border:1px solid rgba(163, 230, 53, 0.4); border-radius:8px; padding:10px 12px; margin-top:8px;">';
      h += '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">';
      h += '<span style="font-size:12px; font-weight:bold; color:#a3e635;">🛰 ' + (isFa ? "محصول شاخص:" : "Flagship Product:") + ' <b><bdi style="color:var(--gold-ink);">' + esc(flagP) + '</bdi></b></span>';
      h += '<span class="badge-gov" style="padding:2px 8px; border-radius:10px; font-size:10px;"><bdi>' + esc(flagSt) + '</bdi></span></div>';
      if (flagApp) h += '<div style="font-size:10.5px; color:var(--accent-tx); margin-top:4px; line-height:1.5;">🎯 <b>' + (isFa ? "کاربرد اصلی:" : "Primary Use:") + '</b> <bdi>' + esc(flagApp) + '</bdi></div>';
      h += '</div>';
    }

    // History box (dark island → explicit light text)
    var histText = isFa ? (o.history_fa || o.history_en || o.fa_d) : (o.history_en || o.history_fa || o.en_d);
    if (histText) {
      h += '<div style="background:rgba(15, 31, 51, 0.88); border:1px solid rgba(163, 230, 53, 0.3); border-radius:8px; padding:12px; margin-top:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:#a3e635; margin-bottom:6px;">📜 ' + (isFa ? "تاریخچه و جایگاه صنعتی:" : "History & Standing:") + '</div>';
      h += '<div style="font-size:10.5px; color:var(--accent-tx); line-height:1.6;">' + esc(histText) + '</div></div>';
    }

    // Website
    var webUrl = o.site || o.website || "";
    if (webUrl) {
      var displayWeb = String(webUrl).replace(/^https?:\/\//, "").replace(/\/$/, "");
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px; font-size:10.5px;">';
      h += '<a href="' + esc(webUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent-2); font-weight:bold; font-family:monospace; text-decoration:none; background:rgba(56,189,248,0.12); padding:5px 12px; border-radius:6px; border:1px solid rgba(56,189,248,0.3); word-break:break-all;">🌐 ' + esc(displayWeb) + ' ↗</a></div>';
    }
    h += '</div>'; // end TAB 1

    /* ---- TAB 2: PRODUCTS & CUSTOMERS ---- */
    h += '<div id="compTabProducts" class="site-tab-content" style="display:none;">';
    var pl = o.product_lines_bilingual || [];
    if (pl.length) {
      h += '<div style="font-size:10.5px; color:var(--muted); margin:8px 0 6px;">🛰 ' + (isFa ? "برای مشاهدهٔ مشخصات هر خط محصول روی آن کلیک کنید:" : "Click a product line for details:") + '</div>';
      h += '<div style="display:flex; flex-direction:column; gap:8px;">';
      pl.forEach(function (pr, idx) {
        var prName = isFa ? (pr.name_fa || pr.name_en) : (pr.name_en || pr.name_fa);
        var prType = isFa ? (pr.type_fa || pr.type_en || "—") : (pr.type_en || pr.type_fa || "—");
        var prClass = isFa ? (pr.class_fa || pr.class_en || "—") : (pr.class_en || pr.class_fa || "—");
        var prSt = isFa ? (pr.status_fa || "عملیاتی") : (pr.status_en || "Operational");
        var prUsed = isFa ? (pr.used_on_fa || pr.used_on_en || "—") : (pr.used_on_en || pr.used_on_fa || "—");
        var prDesc = isFa ? (pr.engineering_desc_fa || "") : (pr.engineering_desc_en || "");
        h += '<details class="acc"' + (idx === 0 ? " open" : "") + ' style="background:linear-gradient(180deg, #0f1f33 0%, #090d16 100%); border:1px solid var(--line); border-radius:8px; overflow:hidden;">';
        h += '<summary style="padding:10px 12px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; user-select:none; background:rgba(255,255,255,0.03);">';
        h += '<div style="font-size:12px; font-weight:bold; color:var(--gold-ink); flex:1; min-width:160px; line-height:1.45;">🛰 <bdi>' + esc(prName) + '</bdi></div>';
        h += '<span style="color:var(--green); font-size:9.5px; font-weight:bold; background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.3); padding:2px 7px; border-radius:12px;"><bdi>' + esc(prSt) + '</bdi></span>';
        h += '<span style="color:var(--muted); font-size:10px; opacity:0.8;">▼</span></summary>';
        h += '<div style="padding:12px; border-top:1px solid rgba(255,255,255,0.08); background:rgba(4,10,18,0.7); color:var(--text); font-size:10.5px; display:flex; flex-direction:column; gap:6px;">';
        h += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">';
        h += '<div style="background:rgba(0,0,0,0.3); padding:6px 8px; border-radius:4px; border:1px solid var(--line);"><b>' + (isFa ? "نوع محصول:" : "Type:") + '</b><br><bdi style="color:var(--gold-ink);">' + esc(prType) + '</bdi></div>';
        h += '<div style="background:rgba(0,0,0,0.3); padding:6px 8px; border-radius:4px; border:1px solid var(--line);"><b>' + (isFa ? "کلاس / رده:" : "Class:") + '</b><br><bdi style="color:var(--gold-ink);">' + esc(prClass) + '</bdi></div></div>';
        if (prDesc) h += '<div style="background:rgba(15, 31, 51, 0.88); border:1px solid rgba(163,230,53,0.3); border-radius:6px; padding:8px 10px;"><b style="color:#a3e635;">🛠️ ' + (isFa ? "شرح مهندسی:" : "Engineering:") + '</b> <span style="color:var(--accent-tx);">' + esc(prDesc) + '</span></div>';
        h += '<div style="color:var(--accent-tx); background:linear-gradient(90deg, rgba(78, 201, 216, 0.12) 0%, rgba(0, 125, 145, 0.06) 100%); border:1px solid rgba(78, 201, 216, 0.35); padding:8px 10px; border-radius:6px;">';
        h += '<div style="font-size:11px; font-weight:bold; color:#a3e635; margin-bottom:2px;">🎯 ' + (isFa ? "به‌کاررفته در:" : "Used on:") + '</div>';
        h += '<div style="font-size:10.5px;"><bdi>' + esc(prUsed) + '</bdi></div>';
        var cids = pr.customer_ids || [];
        if (cids.length && window.compById) {
          h += '<div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:6px;">';
          cids.forEach(function (cid2) {
            var tc = window.compById(cid2);
            if (!tc) return;
            h += '<a href="#" onclick="openDetailById(\'' + esc(cid2) + '\', \'launch\'); return false;" style="color:#2fd4a7; font-size:9.5px; font-weight:bold; text-decoration:none; background:rgba(47,212,167,0.12); border:1px solid rgba(47,212,167,0.35); padding:2px 8px; border-radius:10px; cursor:pointer; white-space:nowrap;">🤝 <bdi>' + esc(isFa ? (tc.fa || tc.en) : (tc.en || tc.fa)) + '</bdi> ↗</a>';
          });
          h += '</div>';
        }
        h += '</div></div></details>';
      });
      h += '</div>';
    } else {
      h += '<div style="background:rgba(255,255,255,0.03); border:1px dashed var(--line); padding:12px; text-align:center; border-radius:6px; color:var(--muted); font-size:11px; margin-top:8px;">' + (isFa ? "خط محصول ثبت نشده است." : "No product lines recorded.") + '</div>';
    }
    var custs = isFa ? (o.customers_fa || []) : (o.customers_en || o.customers_fa || []);
    if (custs.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--green); margin-bottom:6px;">🤝 ' + (isFa ? "مشتریان اصلی:" : "Key Customers:") + '</div>';
      h += '<div style="display:flex; gap:5px; flex-wrap:wrap;">';
      custs.forEach(function (cu) { h += '<span style="background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.25); padding:3px 9px; border-radius:10px; font-size:10px; color:var(--text);"><bdi>' + esc(cu) + '</bdi></span>'; });
      h += '</div></div>';
    }
    h += '</div>'; // end TAB 2

    /* ---- TAB 3: TRACK RECORD & FUTURE ---- */
    h += '<div id="compTabTimeline" class="site-tab-content" style="display:none;">';
    var built = isFa ? (o.satellites_built_fa || "—") : (o.satellites_built_en || o.satellites_built_fa || "—");
    h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px; font-size:10.5px;"><b style="color:#a3e635;">📦 ' + (isFa ? "کارنامهٔ ساخت:" : "Build Record:") + '</b> <bdi style="color:var(--text);">' + esc(built) + '</bdi></div>';
    var mils = isFa ? (o.milestones_fa || []) : (o.milestones_en || o.milestones_fa || []);
    if (mils.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--amber); margin-bottom:6px;">🏁 ' + (isFa ? "نقاط عطف:" : "Milestones:") + '</div>';
      h += '<div style="display:flex; flex-direction:column; gap:6px;">';
      mils.forEach(function (ms) {
        h += '<div style="background:rgba(0,0,0,0.18); border-right:3px solid #a3e635; padding:7px 9px; border-radius:5px; font-size:10.5px;">';
        h += '<b style="color:var(--text);"><code style="color:var(--amber); font-family:monospace;"><bdi>' + esc(ms.year || "") + '</bdi></code> — ' + esc(ms.title || "") + '</b>';
        if (ms.desc) h += '<div style="color:var(--muted); margin-top:3px; line-height:1.5;">' + esc(ms.desc) + '</div>';
        h += '</div>';
      });
      h += '</div></div>';
    }
    var notable = isFa ? (o.notable_missions_fa || []) : (o.notable_missions_en || o.notable_missions_fa || []);
    if (notable.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--green); margin-bottom:6px;">🎯 ' + (isFa ? "پروژه‌های شاخص:" : "Notable Projects:") + '</div>';
      notable.forEach(function (m) { h += '<div style="background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.2); padding:6px; border-radius:4px; font-size:10.5px; color:var(--text); margin-bottom:4px;">🛰 ' + esc(m) + '</div>'; });
      h += '</div>';
    }
    var futs = isFa ? (o.future_plans_fa || []) : (o.future_plans_en || o.future_plans_fa || []);
    if (futs.length) {
      h += '<div style="background:var(--bg2); border:1px solid var(--line); border-radius:8px; padding:10px; margin-top:8px;">';
      h += '<div style="font-size:11.5px; font-weight:bold; color:var(--accent); margin-bottom:6px;">🚀 ' + (isFa ? "برنامه‌های آینده:" : "Future Plans:") + '</div>';
      futs.forEach(function (f) { h += '<div style="background:rgba(56,189,248,0.08); border:1px solid rgba(56,189,248,0.2); padding:6px; border-radius:4px; font-size:10.5px; color:var(--text); margin-bottom:4px;">▫️ ' + esc(f) + '</div>'; });
      h += '</div>';
    }
    h += '</div>'; // end TAB 3

    return h;
  }
  window.renderSatmakerDetail = renderSatmakerDetail;

  function renderRecoveryVideos(event) {
    var seen = {}, videos = (Array.isArray(event.videos) ? event.videos : []).filter(function (video) {
      if (!validRecoveryVideo(video, event.id) || seen[video.url]) return false;
      seen[video.url] = true; return true;
    });
    if (!videos.length) return "";
    var labels = {
      landing: recoveryUi("تماشای ویدئوی فرود", "Watch landing video", "مشاهدة فيديو الهبوط"),
      recovery: recoveryUi("تماشای عملیات بازیابی", "Watch recovery footage", "مشاهدة لقطات الاستعادة"),
      return_coverage: recoveryUi("تماشای پوشش بازگشت", "Watch return coverage", "مشاهدة تغطية العودة"),
      mission_recap: recoveryUi("تماشای گزارش ویدئویی", "Watch video report", "مشاهدة التقرير المصور")
    };
    var openLabel = recoveryUi("بازشدن در زبانهٔ جدید", "opens in a new tab", "يفتح في علامة تبويب جديدة");
    var sectionLabel = recoveryUi("ویدئوی همین رویداد", "Video of this event", "فيديو مرتبط بهذا الحدث");
    var h = '<section class="recovery-media" aria-label="' + esc(sectionLabel) + '">';
    videos.forEach(function (video) {
      var title = recoveryDisplay(video.title_fa, video.title_en, video.title_ar, "");
      var provider = recoveryDisplay(video.provider_fa, video.provider_en, video.provider_ar, "");
      var label = labels[video.kind] || recoveryUi("گزارش ویدئویی", "Video report", "تقرير مصور");
      h += '<a class="recovery-video-link" href="' + esc(video.url) + '" target="_blank" rel="noopener noreferrer"' +
        ' data-video-id="' + esc(video.id) + '" data-video-kind="' + esc(video.kind) + '" aria-label="' +
        esc(label + ' — ' + title + ' — ' + openLabel) + '">' +
        '<span class="recovery-play" aria-hidden="true">▶</span><span class="recovery-video-copy"><strong>' + esc(label) +
        '</strong><span><bdi>' + esc(title) + '</bdi></span></span><span aria-hidden="true">↗</span></a>' +
        '<div class="recovery-video-meta"><span><bdi>' + esc(provider) + '</bdi></span><span>' +
        recoveryUi("بررسی پیوند: ", "Link checked: ", "تاريخ التحقق من الرابط: ") + esc(recoveryDate(video.verified_on)) + '</span></div>';
    });
    return h + '<p class="recovery-video-note">' +
      recoveryUi("ویدئو در سایت مرجع باز می‌شود. پوشش آرشیوی ممکن است طولانی باشد؛ پخش به شرایط دسترسی سایت مقصد وابسته است.",
        "Opens on the source website. Archived coverage may be long; playback depends on the destination’s access conditions.",
        "يُفتح الفيديو على موقع المصدر. قد تكون المادة الأرشيفية طويلة، ويعتمد تشغيلها على شروط الوصول لدى الموقع المستهدف.") + '</p></section>';
  }

  /* ============ فرودهای پیشِ رو — نمونهٔ آزمایشی روی چند پایگاه ============ */
  function recoveryUpcomingRows(o) {
    if (!UPL.data || !Array.isArray(UPL.data.landings)) return null;
    var sample = UPL.data.sample_site_ids || [];
    if (sample.length && sample.indexOf(o.id) < 0) return null;
    var rows = UPL.data.landings.filter(function (r) { return r.site_id === o.id; });
    rows.sort(function (a, b) {
      if (a.date && b.date) return a.date.localeCompare(b.date);
      if (a.date) return -1;
      if (b.date) return 1;
      return 0;
    });
    return rows;
  }
  function recoveryUpcomingTabButton(o, fa, ar) {
    var rows = recoveryUpcomingRows(o);
    if (rows === null) return "";
    return '<button type="button" id="recoveryUpcomingTab" role="tab" aria-selected="false" aria-controls="recoveryUpcoming" tabindex="-1" data-recovery-tab="upcoming">' +
      recoveryUi("فرودهای پیشِ رو", "Upcoming landings", "حالات الهبوط القادمة") + (rows.length ? " (" + fmtNum(rows.length) + ")" : "") + '</button>';
  }
  function renderRecoveryUpcomingPanel(o, fa, ar) {
    var rows = recoveryUpcomingRows(o);
    if (rows === null) return "";
    var types = {
      asds: recoveryUi("فرود روی شناور دریایی", "Droneship landing", "هبوط على سفينة بحرية"),
      rtls: recoveryUi("فرود زمینی کنار سکوی پرتاب", "Return to launch site", "عودة إلى موقع الإطلاق"),
      runway: recoveryUi("فرود افقی روی باند", "Runway landing", "هبوط على مدرج"),
      parachute: recoveryUi("فرود چتری روی خشکی", "Parachute land landing", "هبوط بالمظلة على اليابسة")
    };
    var statuses = {
      go: recoveryUi("زمان‌بندی قطعی", "Scheduled", "مجدول"),
      tbc: recoveryUi("در انتظار تأیید", "To be confirmed", "بانتظار التأكيد"),
      queued: recoveryUi("در صف — تاریخ نامشخص", "Queued — date TBD", "في قائمة الانتظار — الموعد غير محدد")
    };
    var h = '<section id="recoveryUpcoming" class="recovery-tab-panel" role="tabpanel" aria-labelledby="recoveryUpcomingTab" tabindex="0" hidden>';
    var sourceNote = recoveryDisplay(UPL.data.source_note_fa, UPL.data.source_note_en, UPL.data.source_note_ar, "");
    h += '<div class="recovery-coverage"><div><strong>' + recoveryUi("فرودهای در انتظار", "Pending landings", "حالات الهبوط المنتظرة") + '</strong><span>' +
      recoveryUi("غیرزنده", "Not live", "بيانات غير مباشرة") + '</span></div><p>' + esc(sourceNote) + '</p></div>';
    var fieldDefs = [
      ["mtype", recoveryUi("نوع مأموریت", "Mission type", "نوع المهمة")],
      ["customer", recoveryUi("مشتری و بهره‌بردار", "Customer & operator", "العميل والمشغّل")],
      ["time", recoveryUi("زمان حدودی", "Approximate time", "الوقت التقريبي")],
      ["origin", recoveryUi("مبدأ بازگشت", "Return origin", "موقع الانطلاق")],
      ["booster", recoveryUi("بوستر", "Booster", "المعزّز")],
      ["downrange", recoveryUi("فاصلهٔ محل فرود", "Landing distance", "المسافة إلى موقع الهبوط")]
    ];
    function uplVal(r, key) {
      var value = recoveryDisplay(r[key + "_fa"], r[key + "_en"], r[key + "_ar"], "");
      if (value === "غير متاح" || value === "—") value = "";
      if (value && key === "time") {
        var precision = recoveryDisplay(r.precision_fa, r.precision_en, r.precision_ar, "");
        if (precision && precision !== "غير متاح" && precision !== "—") value += " · " + precision;
      }
      return value;
    }
    var lifted = {}, liftedPartial = {};
    if (rows.length > 1) {
      fieldDefs.forEach(function (field) {
        var values = rows.map(function (row) { return uplVal(row, field[0]); }).filter(Boolean);
        if (values.length < 2) return;
        if (values.every(function (value) { return value === values[0]; })) {
          lifted[field[0]] = values[0]; liftedPartial[field[0]] = values.length < rows.length;
        }
      });
    }
    var shared = (UPL.data.site_shared || {})[o.id];
    var sharedFacts = [];
    if (shared) {
      var tplus = recoveryDisplay(shared.tplus_fa, shared.tplus_en, shared.tplus_ar, "");
      if (tplus && tplus !== "غير متاح" && tplus !== "—") {
        sharedFacts.push('<div><dt>' + recoveryUi("زمان فرود نسبت به پرتاب", "Landing time after liftoff", "الفترة من الإقلاع إلى الهبوط") +
          '</dt><dd>' + esc(tplus) + '</dd></div>');
      }
    }
    fieldDefs.forEach(function (field) {
      if (!lifted[field[0]]) return;
      var label = field[1] + (liftedPartial[field[0]] ? recoveryUi(" (ردیف‌های دارای این داده)", " (rows with this data)", " (في الصفوف التي تتوفر فيها المعلومة)") : "");
      sharedFacts.push('<div><dt>' + label + '</dt><dd>' + esc(lifted[field[0]]) + '</dd></div>');
    });
    if (rows.length && sharedFacts.length) {
      h += '<div class="recovery-section-label">' + recoveryUi("ویژگی‌های مشترک این فهرست", "Shared traits of this list", "سمات مشتركة في هذه القائمة") +
        '</div><dl class="recovery-facts">' + sharedFacts.join("") + '</dl>';
    }
    if (!rows.length) {
      h += '<p class="recovery-description">' + recoveryUi("در پنجرهٔ فعلی داده، فرود برنامه‌ریزی‌شده‌ای برای این محل ثبت نشده است.",
        "No planned landing is recorded for this location in the current data window.",
        "لا توجد عملية هبوط مجدولة لهذا الموقع ضمن الفترة الحالية للبيانات.") + '</p>';
    }
    rows.forEach(function (row) {
      var mission = recoveryDisplay(row.mission_fa, row.mission, row.mission_ar, "");
      var vehicle = recoveryDisplay(row.vehicle_fa, row.vehicle_en, row.vehicle_ar, "");
      var operator = recoveryDisplay(row.operator_fa, row.operator_en, row.operator_ar, "");
      var note = recoveryDisplay(row.note_fa, row.note_en, row.note_ar, "");
      h += '<article class="recovery-event" data-landing-outcome="upcoming">' +
        '<div class="recovery-event-top">' +
        (row.date ? '<time datetime="' + esc(row.date) + '">' + esc(recoveryDate(row.date)) + '</time>' :
          '<span class="recovery-type">' + recoveryUi("در صف", "Queued", "في قائمة الانتظار") + '</span>') + '</div>' +
        '<h3><bdi>' + esc(mission) + '</bdi></h3>' +
        '<p class="recovery-vehicle"><bdi>' + esc(vehicle) + '</bdi> · <bdi>' + esc(operator) + '</bdi></p>' +
        '<div class="recovery-outcomes"><span class="recovery-type">' + esc(types[row.ltype] || recoveryUi("نوع نامشخص", "Type unavailable", "النوع غير متاح")) + '</span>' +
        '<span class="recovery-type">' + esc(statuses[row.status] || recoveryUi("در انتظار تأیید", "To be confirmed", "بانتظار التأكيد")) + '</span></div>';
      if (note && note !== "غير متاح" && note !== "—") h += '<p class="recovery-event-brief"><bdi>' + esc(note) + '</bdi></p>';
      var facts = [];
      fieldDefs.forEach(function (field) {
        if (lifted[field[0]]) return;
        var value = uplVal(row, field[0]);
        if (value) facts.push('<div><dt>' + field[1] + '</dt><dd><bdi>' + esc(value) + '</bdi></dd></div>');
      });
      if (facts.length || row.calendar_url || row.stream_url) {
        h += '<details class="recovery-event-details"><summary><span>' +
          recoveryUi("جزئیات مأموریت و پیوندهای رسمی", "Mission details and official links", "تفاصيل المهمة والروابط الرسمية") +
          '</span><span class="recovery-expand" aria-hidden="true"></span></summary><div class="recovery-event-reading">';
        if (facts.length) h += '<dl class="recovery-facts">' + facts.join("") + '</dl>';
        if (row.calendar_url) {
          h += '<div class="recovery-evidence-heading">' + recoveryUi("گاه‌شمار رسمی", "Official schedule", "الجدول الرسمي") + '</div>' +
            '<div class="recovery-primary-source"><a href="' + esc(row.calendar_url) +
            '" target="_blank" rel="noopener noreferrer" style="font-size:10px; color:var(--accent); border:1px solid var(--line); border-radius:5px; padding:4px 9px; text-decoration:none; display:inline-block;">🗓 ' +
            recoveryUi("صفحهٔ زمان‌بندی اپراتور", "Operator schedule page", "صفحة جدول المشغّل") + ' ↗</a></div>';
        }
        if (row.stream_url) {
          h += '<div class="recovery-evidence-heading">' + recoveryUi("پخش زندهٔ رسمی", "Official live stream", "البث المباشر الرسمي") + '</div>' +
            '<div class="recovery-primary-source">' + recoverySource(row.stream_url,
              recoveryUi("پخش رسمی رویداد", "Official webcast", "البث الرسمي للحدث")) + '</div>';
        }
        h += '</div></details>';
      }
      h += '</article>';
    });
    h += '<p class="recovery-small">' + recoveryUi(
      "تاریخ‌ها از منبع داده می‌آیند و ممکن است جابه‌جا شوند؛ پیش از تماشا منبع رسمی را ببینید. آخرین برداشت: ",
      "Dates come from the data source and may shift; check the official source before watching. Snapshot: ",
      "المواعيد من مصدر البيانات وقد تتغير؛ راجع المصدر الرسمي قبل المتابعة. تاريخ آخر تحديث: ") +
      esc(recoveryDate(UPL.data.updated)) + '</p></section>';
    return h;
  }
  function renderRecoveryDetail(o) {
    var fa = LANG === "fa", ar = LANG === "ar";
    var events = (o.events || []).slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    if (!events.length) return '<div class="recovery-dossier"><p class="recovery-description">' +
      recoveryUi("برای این محل رویداد مستندی ثبت نشده است.", "No documented events are recorded for this location.", "لا توجد أحداث موثقة مسجلة لهذا الموقع.") + '</p></div>';
    var types = {
      booster: recoveryUi("سکوی فرود بوستر", "Booster landing site", "موقع هبوط المعزز"),
      capsule: recoveryUi("محل بازیابی کپسول", "Capsule recovery site", "موقع استعادة الكبسولة"),
      runway: recoveryUi("باند فرود", "Runway", "مدرج هبوط"),
      mixed: recoveryUi("محل کپسول و باند فرود", "Capsule and runway site", "موقع للكبسولة ومدرج هبوط"),
      tower: recoveryUi("برج گرفتن بوستر", "Booster-catch tower", "برج التقاط المعزز"),
      droneship: recoveryUi("شناور فرود دریایی", "Landing droneship", "سفينة هبوط بحرية"),
      splashdown_zone: recoveryUi("منطقهٔ فرود آبی", "Splashdown zone", "منطقة هبوط مائي")
    };
    var basis = {
      utc: recoveryUi("زمان جهانی هماهنگ (UTC)", "UTC", "التوقيت العالمي المنسق (UTC)"),
      australia: recoveryUi("تاریخ محلی استرالیا", "Australian local date", "التاريخ المحلي في أستراليا"),
      japan: recoveryUi("تاریخ محلی ژاپن", "Japanese local date", "التاريخ المحلي في اليابان"),
      us_eastern: recoveryUi("تاریخ منطقهٔ شرقی آمریکا", "U.S. Eastern date", "التاريخ المحلي للمنطقة الشرقية في الولايات المتحدة"),
      china: recoveryUi("تاریخ محلی چین", "Chinese local date", "التاريخ المحلي في الصين"),
      kazakhstan: recoveryUi("تاریخ محلی قزاقستان", "Kazakhstan local date", "التاريخ المحلي في كازاخستان")
    };
    var publishers = {
      "NASA": "ناسا", "JAXA": "وكالة استكشاف الفضاء اليابانية (JAXA)", "JAXA / ISAS": "JAXA / ISAS",
      "Australian Space Agency": "وكالة الفضاء الأسترالية", "U.S. Space Force": "قوة الفضاء الأمريكية",
      "Space.com": "Space.com", "U.S. Air Force": "القوات الجوية الأمريكية", "Rocket Lab": "Rocket Lab",
      "SpaceX": "SpaceX", "CMSA": "وكالة الفضاء المأهول الصينية (CMSA)", "CNSA": "الإدارة الوطنية الصينية للفضاء (CNSA)",
      "China State Council / Xinhua": "مجلس الدولة الصيني / شينخوا", "Ars Technica": "Ars Technica",
      "CNN": "CNN", "Everyday Astronaut": "Everyday Astronaut", "NASASpaceflight.com": "NASASpaceflight.com",
      "Public TV English": "Public TV English", "SpaceNews": "SpaceNews", "Spaceflight Now": "Spaceflight Now",
      "Wikipedia": "ويكيبيديا"
    };
    var publishersFa = {
      "NASA": "ناسا", "JAXA": "سازمان فضایی ژاپن", "JAXA / ISAS": "سازمان فضایی ژاپن",
      "Australian Space Agency": "سازمان فضایی استرالیا", "U.S. Space Force": "نیروی فضایی آمریکا",
      "Space.com": "رسانهٔ اسپیس", "U.S. Air Force": "نیروی هوایی آمریکا", "Rocket Lab": "راکت‌لب",
      "SpaceX": "اسپیس‌ایکس", "CMSA": "برنامهٔ فضایی سرنشین‌دار چین", "CNSA": "سازمان فضایی چین",
      "China State Council / Xinhua": "درگاه دولت چین و شین‌هوا"
    };
    function sourcePublisher(value) {
      if (ar) return publishers[value] || recoverySafeEnglish(value, "المصدر الرسمي");
      if (fa) return publishersFa[value] || recoverySafeEnglish(value, "منبع رویداد");
      return recoverySafeEnglish(value, "Event source");
    }
    var locationName = name(o);
    var city = recoveryDisplay(o.city_fa, o.city, o.city_ar, ar ? "غير محدد" : "—");
    var mobility = recoveryUi("سکوی متحرك", "Mobile platform", "منصة متحركة");
    var reference = recoveryUi("موقعیت مرجع", "Reference location", "موقع مرجعي");
    var notLive = recoveryUi("غیرزنده", "Not live", "بيانات غير مباشرة");
    var latest = events[0];
    var h = '<div class="recovery-dossier"><header class="recovery-header">' +
      '<div class="recovery-heading"><span class="recovery-heading-icon">' + svgRecovery(C.recovery) + '</span><div>' +
      '<div class="d-kicker">' + t("cat_recovery") + '</div><h2 class="d-title">' + esc(locationName) + '</h2>' +
      '<p class="recovery-location">' + esc(city) + '</p></div></div>' +
      '<div class="recovery-tags"><span class="recovery-type">' + esc(types[o.recovery_type] || recoveryUi("نوع نامشخص", "Type unavailable", "النوع غير متاح")) + '</span><span>' +
      (o.mobility === "mobile" ? mobility : reference) + '</span><span>' + notLive + '</span></div></header>' +
      '<div class="recovery-summary"><div><span>' + recoveryUi("رویدادهای این فهرست", "Events in this list", "الأحداث في هذه القائمة") + '</span><strong>' +
      fmtNum(events.length) + '</strong></div><div><span>' + recoveryUi("آخرین رویداد ثبت‌شده", "Latest recorded event", "أحدث حدث مسجل") +
      '</span><strong class="recovery-summary-date">' + esc(recoveryDate(latest.date)) + '</strong></div></div>' +
      '<div class="recovery-tabs" role="tablist" aria-label="' + esc(recoveryUi("اطلاعات محل", "Location details", "تفاصيل الموقع")) + '">' +
      '<button type="button" id="recoveryOverviewTab" role="tab" aria-selected="true" aria-controls="recoveryOverview" data-recovery-tab="overview">' +
      recoveryUi("معرفی محل", "Overview", "نظرة عامة") + '</button>' +
      '<button type="button" id="recoveryHistoryTab" role="tab" aria-selected="false" aria-controls="recoveryHistory" tabindex="-1" data-recovery-tab="history">' +
      recoveryUi("تاریخچهٔ فرود و بازیابی", "Landing & recovery history", "سجل الهبوط والاستعادة") + '</button>' +
      recoveryUpcomingTabButton(o, fa, ar) + '</div>' +
      '<section id="recoveryOverview" class="recovery-tab-panel" role="tabpanel" aria-labelledby="recoveryOverviewTab" tabindex="0">';
    if (o.image) {
      var caption = recoveryDisplay(o.image.caption_fa, o.image.caption_en, o.image.caption_ar, ar ? "صورة للموقع" : "");
      var credit = recoveryDisplay(o.image.credit_fa, o.image.credit_en, o.image.credit_ar, ar ? "" : "");
      h += '<figure class="recovery-hero"><img src="' + esc(o.image.file) + '" alt="' + esc(caption) + '" loading="lazy" decoding="async">' +
        '<figcaption><span class="recovery-hero-caption">' + esc(caption) + '</span><span class="recovery-hero-credit">' +
        recoveryUi("عکس: ", "Photo: ", "الصورة: ") + '<bdi>' + esc(credit) + '</bdi> · <bdi>' + esc(o.image.license || "") + '</bdi>' +
        (o.image.source_url ? ' · ' + recoverySource(o.image.source_url, recoveryUi("منبع تصویر", "Image source", "مصدر الصورة")) : '') +
        '</span></figcaption></figure>';
    }
    var activity = recoveryText(o, "activity");
    if (activity === "غير متاح" || activity === "—") activity = recoveryUi(
      "سابقهٔ مستند؛ وضعیت آمادگی کنونی محل از این فهرست استنباط نمی‌شود.",
      "Documented history; this dossier does not infer current operational readiness.",
      "سجل موثق؛ ولا يستنتج هذا الملف الجاهزية التشغيلية الحالية للمنشأة.");
    h += '<div class="recovery-section-label">' + recoveryUi("شناسنامهٔ محل", "Facility profile", "ملف الموقع") + '</div>' +
      '<p class="recovery-description">' + esc(desc(o)) + '</p><dl class="recovery-facts">' +
      '<div><dt>' + recoveryUi("کشور محل بازگشت", "Return-location country", "بلد موقع العودة") + '</dt><dd>' + esc(recoveryText(o, "country")) + '</dd></div>' +
      '<div><dt>' + recoveryUi("نوع محل", "Facility type", "نوع المنشأة") + '</dt><dd>' + esc(types[o.recovery_type] || recoveryUi("نامشخص", "Unavailable", "غير محدد")) + '</dd></div>' +
      '<div class="recovery-fact-wide"><dt>' + recoveryUi("بهره‌بردار و گروه مرتبط", "Operator / associated teams", "المشغّل والجهات المرتبطة") + '</dt><dd>' + esc(recoveryText(o, "op")) + '</dd></div>' +
      '<div class="recovery-fact-wide"><dt>' + recoveryUi("روش فرود و بازیابی", "Landing and recovery method", "طريقة الهبوط والاستعادة") + '</dt><dd>' + esc(recoveryText(o, "method")) + '</dd></div>' +
      '<div class="recovery-fact-wide"><dt>' + recoveryUi("وضعیت و دامنهٔ اطلاعات", "Status and information scope", "الحالة ونطاق المعلومات") + '</dt><dd>' + esc(activity) + '</dd></div></dl>';
    if (o.mobility === "mobile" && (o.mobility_note_fa || o.mobility_note_en || o.mobility_note_ar)) {
      var mobileNote = recoveryDisplay(o.mobility_note_fa, o.mobility_note_en, o.mobility_note_ar,
        ar ? "تفاصيل الحركة غير متاحة بالعربية." : "");
      h += '<p class="recovery-location-disclosure recovery-mobility-note"><strong>' +
        recoveryUi("این سکو ثابت نیست.", "This platform is not fixed.", "هذه المنصة غير ثابتة.") + '</strong><span>' +
        esc(mobileNote) + '</span></p>';
    }
    h += '<div class="recovery-position"><div class="recovery-section-label">' + recoveryUi("موقعیت و دقت مکانی", "Position & precision", "الموقع والدقة الجغرافية") + '</div><p>' +
      esc(recoveryText(o, "coordinate_note")) + '</p><div class="recovery-position-bottom"><bdi class="recovery-coordinates">' +
      String(o.lat) + ', ' + String(o.lon) + '</bdi>' + recoverySource(o.coordinate_source_url,
      recoveryUi("مرجع موقعیت", "Location reference", "مرجع الموقع")) + '</div>' +
      (o.coordinate_supporting_sources || []).map(function (source) {
        var label = recoveryDisplay(source.fa, source.en, source.ar, ar ? "مرجع إضافي" : "Supporting reference");
        return '<div class="recovery-position-support">' + recoverySource(source.url, label) + '</div>';
      }).join("") +
      (o.coordinate_audit ? '<p class="recovery-position-audit">' + esc(recoveryDisplay(o.coordinate_audit.fa, o.coordinate_audit.en,
        o.coordinate_audit.ar, ar ? "مراجعة مرجعية للموقع." : "")) + '</p>' : '') + '</div>' +
      '<p class="recovery-small">' + recoveryUi(
        "نقطهٔ مرجع، مختصات دقیق تماس یا مرز ایمنی نیست و مجوز ورود به محل محسوب نمی‌شود.",
        "Reference points are not exact touchdown positions, safety boundaries or access permissions.",
        "النقطة المرجعية ليست موضع تماس دقيقاً ولا حدوداً للسلامة، ولا تمنح إذناً بدخول الموقع.") + '</p></section>' +
      '<section id="recoveryHistory" class="recovery-tab-panel" role="tabpanel" aria-labelledby="recoveryHistoryTab" tabindex="0" hidden>';
    (function () {
      var complete = o.history_coverage === "complete";
      var registry = o.landing_registry;
      var chip = complete ? recoveryUi("پوشش کامل", "Complete coverage", "تغطية مكتملة") :
        recoveryUi("در حال تکمیل", "In progress", "قيد الاستكمال");
      var text;
      if (complete && registry) text = recoveryUi(
        "رویدادهای برجسته در خط زمان روایت شده‌اند و فهرست کامل فرودها در انتهای همین زبانه آمده است.",
        "Key events are narrated on the timeline; the complete landing list appears at the end of this tab.",
        "تُروى الأحداث البارزة في الخط الزمني، وترد قائمة الهبوط الكاملة في نهاية علامة التبويب.");
      else if (complete) text = recoveryUi(
        "بر پایهٔ منابع بررسی‌شده، همهٔ بازگشت‌های مداری ثبت‌شدهٔ این محل در همین فهرست آمده‌اند.",
        "Per the reviewed sources, every recorded orbital return at this location is listed here.",
        "وفق المصادر التي تمت مراجعتها، تسجل هذه القائمة جميع عودات المدار الموثقة في هذا الموقع.");
      else if (registry) text = recoveryUi(
        "خط زمان، رویدادهای منتخب را روایت می‌کند و فهرست انتهای زبانه نیز هنوز کامل نیست؛ دامنهٔ آن در همان‌جا اعلام شده است.",
        "The timeline narrates selected events and the list at the end of this tab is itself not yet complete; its scope is stated there.",
        "يسرد الخط الزمني أحداثاً مختارة، كما أن القائمة في نهاية علامة التبويب غير مكتملة؛ ويُذكر نطاقها هناك.");
      else text = recoveryUi("این فهرست منتخب است؛ نه تاریخچهٔ کامل همهٔ فرودهای محل.",
        "Selected, sourced events — not a complete history of this location.",
        "هذه أحداث مختارة موثقة، وليست سجلاً كاملاً لكل عمليات الهبوط في الموقع.");
      h += '<div class="recovery-coverage' + (complete ? ' is-complete' : '') + '"><div><strong>' +
        recoveryUi("رویدادهای مستند", "Documented events", "الأحداث الموثقة") + '</strong><span>' + esc(chip) + '</span></div><p>' + esc(text) + '</p></div>';
    })();
    if (o.coverage_start && o.coverage_end) {
      h += '<p class="recovery-coverage-range">' + recoveryUi("بازهٔ رویدادهای این فهرست: ", "Events in this list: ", "نطاق تواريخ الأحداث: ") +
        esc(recoveryDate(o.coverage_start)) + recoveryUi(" تا ", " to ", " إلى ") + esc(recoveryDate(o.coverage_end)) + '</p>';
    }
    h += '<div class="recovery-timeline">';
    var lastYear = "";
    events.forEach(function (e) {
      var year = e.date.slice(0, 4);
      if (year !== lastYear) {
        var yearLocale = fa ? "fa-IR" : ar ? "ar-u-nu-latn" : "en";
        h += '<div class="recovery-year">' + Number(year).toLocaleString(yearLocale, { useGrouping: false }) + '</div>';
        lastYear = year;
      }
      var eventTitle = fa ? e.fa : recoverySafeEnglish(e.en, "—");
      h += '<article class="recovery-event" data-event-id="' + esc(e.id) + '" data-landing-outcome="' + esc(e.landing_outcome) + '">' +
        '<div class="recovery-event-top"><time datetime="' + esc(e.date) + '">' + esc(recoveryDate(e.date)) + '</time></div>' +
        '<h3><bdi>' + esc(eventTitle) + '</bdi></h3><p class="recovery-vehicle"><bdi>' + esc(recoveryText(e, "vehicle")) + '</bdi></p>';
      if (e.summary_fa || e.summary_en || e.summary_ar) h += '<p class="recovery-event-brief">' + esc(recoveryText(e, "summary")) + '</p>';
      h += '<div class="recovery-outcomes">' + recoveryOutcome(e.landing_outcome, true, e.landing_method) + recoveryOutcome(e.recovery_outcome, false) + '</div>';
      if (e.site_role === "intended_target") {
        var actual = recoveryDisplay(e.actual_location_fa, e.actual_location_en, e.actual_location_ar, ar ? "الموقع الفعلي غير محدد في هذا السجل." : "");
        h += '<p class="recovery-location-disclosure"><strong>' +
          recoveryUi("این محل فقط مقصد برنامه‌ریزی‌شده بود؛ فرود در جای دیگری رخ داد.", "This site was the intended target; touchdown occurred elsewhere.", "كان هذا الموقع الهدف المخطط؛ ولم يحدث الهبوط فيه.") +
          '</strong><span>' + esc(actual) + '</span></p>';
      }
      if (e.recovery_scope_fa || e.recovery_scope_en || e.recovery_scope_ar) {
        var scope = recoveryDisplay(e.recovery_scope_fa, e.recovery_scope_en, e.recovery_scope_ar,
          ar ? "يوضح هذا السجل نطاق نتيجة الاستعادة." : "");
        h += '<p class="recovery-scope-note">' + esc(scope) + '</p>';
      }
      h += '<details class="recovery-event-details"><summary><span>' + recoveryUi("جزئیات و منبع رویداد", "Event details and sources", "تفاصيل الحدث ومصادره") +
        '</span><span class="recovery-expand" aria-hidden="true"></span></summary><div class="recovery-event-reading">';
      [["context", "Mission context", "سياق المهمة"], ["sequence", "Landing & recovery sequence", "تسلسل الهبوط والاستعادة"],
        ["significance", "Outcome & significance", "النتيجة والأهمية"]].forEach(function (part) {
        var value = ar ? recoveryArabicField(e[part[0] + "_ar"]) : recoveryText(e, part[0]);
        if (value) h += '<section class="recovery-story-section"><h4>' + recoveryUi(
          part[0] === "context" ? "زمینهٔ مأموریت" : part[0] === "sequence" ? "روند فرود و بازیابی" : "نتیجه و اهمیت",
          part[1], part[2]) + '</h4><p>' + esc(value) + '</p></section>';
      });
      h += renderRecoveryVideos(e);
      h += '<div class="recovery-evidence"><div class="recovery-evidence-heading">' + recoveryUi("منابع و یادداشت ثبت", "Sources & record notes", "المصادر وملاحظات السجل") +
        '</div><div class="recovery-primary-source">' + recoverySource(e.source_url, (fa ? "گزارش " : ar ? "تقرير " : "") +
          sourcePublisher(e.source_publisher || "") + (fa || ar ? "" : " report")) + '</div>';
      (e.supporting_sources || []).forEach(function (source) {
        var sourceName = recoveryDisplay(source.fa, source.en, source.ar, ar ? "مصدر داعم" : "Supporting source");
        h += '<div class="recovery-supporting-source">' + recoverySource(source.url, sourceName) + '</div>';
      });
      h += '<dl class="recovery-evidence-meta"><div><dt>' + recoveryUi("مبنای تاریخ", "Date basis", "أساس التاريخ") + '</dt><dd>' +
        esc(basis[e.date_basis] || basis.utc) + '</dd></div><div><dt>' + recoveryUi("بررسی ثبت‌شده", "Recorded review", "تاريخ المراجعة المسجل") + '</dt><dd>' +
        esc(recoveryDate(e.verified_on || o.reviewed_on)) + '</dd></div></dl><p class="recovery-record-note">' +
        esc(recoveryText(e, "note")) + '</p></div></div></details></article>';
    });
    h += '</div>' + renderRecoveryRegistry(o) + '<p class="recovery-small">' + recoveryUi(
      "«بازیابی نامشخص» یعنی تأیید مستقل آن در منبع ثبت نشده است؛ نه اینکه بازیابی شکست خورده باشد.",
      "Unverified recovery means a separate confirmation is not recorded in the source; it does not mean recovery failed.",
      "تعني «استعادة غير متحقق منها» أن المصدر لا يسجل تأكيداً مستقلاً، ولا تعني فشل الاستعادة.") +
      '</p></section>' + renderRecoveryUpcomingPanel(o, fa, ar) +
      '<footer class="recovery-footer"><span>' + recoveryUi("آخرین بررسی منابع", "Sources reviewed", "تاريخ مراجعة المصادر") + '</span><span>' +
      esc(recoveryDate(o.reviewed_on)) + '</span></footer></div>';
    return h;
  }
  function renderRecoveryRegistry(o) {
    var reg = o.landing_registry;
    if (!reg || !Array.isArray(reg.entries) || !reg.entries.length) return "";
    var fa = LANG === "fa", ar = LANG === "ar";
    var statusLabels = {
      success: recoveryUi("ناجح", "Success", "ناجح"),
      failure: recoveryUi("ناموفق", "Failed", "فشل"),
      partial: recoveryUi("جزئي", "Partial", "جزئي"),
      no_attempt: recoveryUi("بدون تلاش", "No attempt", "لم تُجر محاولة")
    };
    var rows = "";
    reg.entries.forEach(function (r) {
      var note = recoveryDisplay(r.n_fa, r.n_en, r.n_ar, ar ? "" : "");
      rows += '<tr><td class="recovery-registry-date"><time datetime="' + esc(r.d) + '">' + esc(recoveryDate(r.d)) + '</time></td>' +
        '<td class="recovery-registry-mission"><bdi>' + esc(recoverySafeEnglish(r.m, "—")) + '</bdi>' +
        (r.v ? '<span class="recovery-registry-vehicle"><bdi>' + esc(recoverySafeEnglish(r.v, "")) + '</bdi></span>' : '') +
        (note && note !== "غير متاح" && note !== "—" ? '<span class="recovery-registry-note">' + esc(note) + '</span>' : '') + '</td>' +
        '<td class="recovery-registry-status"><span class="recovery-registry-dot ' + esc(r.o) + '"></span>' +
        esc(statusLabels[r.o] || (ar ? "غير محدد" : recoverySafeEnglish(r.o, "—"))) + '</td></tr>';
    });
    var scope = recoveryDisplay(reg.scope_fa, reg.scope_en, reg.scope_ar, ar ? "نطاق القائمة موضح في المصدر." : "");
    var basis = recoveryDisplay(reg.basis_fa, reg.basis_en, reg.basis_ar, ar ? "التواريخ وفق المصدر." : "");
    return '<details class="recovery-registry"><summary><span>' +
      recoveryUi("فهرست کامل فرودها (" + fmtNum(reg.entries.length) + " مورد)",
        "Full landing list (" + fmtNum(reg.entries.length) + " entries)",
        "قائمة الهبوط الكاملة (" + fmtNum(reg.entries.length) + " عملية)") +
      '</span><span class="recovery-expand" aria-hidden="true"></span></summary><div class="recovery-registry-body">' +
      '<p class="recovery-registry-scope">' + esc(scope) + '</p>' +
      (!reg.complete ? '<p class="recovery-registry-partial">' + recoveryUi(
        "این فهرست هنوز کامل نیست و در گام‌های بعدی تکمیل می‌شود.",
        "This list is not yet complete and will be extended in later steps.",
        "هذه القائمة غير مكتملة بعد، وستُستكمل في مراحل لاحقة.") + '</p>' : '') +
      '<table class="recovery-registry-table"><thead><tr><th>' + recoveryUi("تاریخ", "Date", "التاريخ") + '</th><th>' +
      recoveryUi("مأموریت / وسیله", "Mission / vehicle", "المهمة / المركبة") + '</th><th>' + recoveryUi("نتیجه", "Result", "النتيجة") +
      '</th></tr></thead><tbody>' + rows + '</tbody></table><p class="recovery-registry-basis">' + esc(basis) + '</p>' +
      '<div class="recovery-registry-source">' + recoverySource(reg.source_url, recoveryUi("منبع فهرست", "List source", "مصدر القائمة")) +
      '<span>' + recoveryUi("بررسی پیوند: ", "Checked: ", "تاريخ التحقق من الرابط: ") + esc(recoveryDate(reg.verified_on)) + '</span>' +
      '</div></div></details>';
  }
  function switchRecoveryTab(button) {
    var root = button.closest(".recovery-dossier");
    if (!root) return;
    root.querySelectorAll("[data-recovery-tab]").forEach(function (tab) {
      var selected = tab === button;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      root.querySelector("#" + tab.getAttribute("aria-controls")).hidden = !selected;
    });
  }
  on("#detailBody", "click", function (event) {
    var button = event.target.closest("button[data-recovery-tab]");
    if (button) { event.preventDefault(); switchRecoveryTab(button); }
  });
  on("#detailBody", "keydown", function (event) {
    var button = event.target.closest("button[data-recovery-tab]");
    if (!button || ["ArrowLeft", "ArrowRight", "Home", "End"].indexOf(event.key) < 0) return;
    var tabs = button.parentElement.querySelectorAll("[data-recovery-tab]");
    var next = event.key === "Home" ? tabs[0] : event.key === "End" ? tabs[tabs.length-1] :
      (button === tabs[0] ? tabs[1] : tabs[0]);
    event.preventDefault(); switchRecoveryTab(next); next.focus();
  });


  // Display-only country naming for records whose canonical country is Israel.
  // Organization/company names (e.g. Israel Space Agency) are intentionally preserved.
  function isIsraelCountryRecord(entity) {
    var outer = entity || {};
    var record = outer.o || outer;
    var values = [
      record.country_en, record.country, record.country_iso, record.country_code,
      outer.country_en, outer.country, outer.country_iso, outer.country_code
    ];
    return values.some(function (value) {
      var key = String(value == null ? "" : value).trim().toLowerCase();
      return key === "israel" || key === "il" || key === "isr";
    });
  }

  function isIsraelCountryValue(value) {
    var key = String(value == null ? "" : value).trim().toLowerCase();
    return key === "israel" || key === "اسرائیل" || key === "اسراييل" ||
      key === "إسرائيل" || key === "occupied palestine" || key === "فلسطین اشغالی";
  }

  function applyCountrySpecificDisplay(html, entity) {
    if (!isIsraelCountryRecord(entity)) return html;
    var output = String(html == null ? "" : html);
    var faCountry = "فلسطین اشغالی";
    var enCountry = "Occupied Palestine";
    var arCountry = "فلسطين المحتلة";

    // Change only explicit country references in prose; do not rewrite organization names.
    if (LANG === "fa") {
      output = output.replace(/کشور(?:ِ|\s)+(?:اسرائیل|اسراييل|إسرائيل)/g, faCountry);
      output = output.replace(/(<small\b[^>]*>\s*کشور(?:\s*\/\s*شهر)?\s*<\/small>\s*<b\b[^>]*>)([^<]*)(<\/b>)/g,
        function (match, before, value, after) {
          return isIsraelCountryValue(value) ? before + faCountry + after : match;
        });
      output = output.replace(/(<small\b[^>]*>\s*کشور(?:\s*\/\s*شهر)?\s*<\/small>\s*<bdi\b[^>]*>)([^<]*)(<\/bdi>)/g,
        function (match, before, value, after) {
          var parts = value.split(/\s*\/\s*/);
          if (parts.length > 1 && isIsraelCountryValue(parts[0])) parts[0] = faCountry;
          else if (isIsraelCountryValue(value)) return before + faCountry + after;
          else return match;
          return before + parts.join(" / ") + after;
        });
      output = output.replace(/(<dt\b[^>]*>\s*کشور[^<]*<\/dt>\s*<dd\b[^>]*>)([^<]*)(<\/dd>)/g,
        function (match, before, value, after) {
          return isIsraelCountryValue(value) ? before + faCountry + after : match;
        });
      output = output.replace(/(<b\b[^>]*>\s*کشور\s*\/\s*شهر\s*:\s*<\/b>\s*<bdi\b[^>]*>)([^/<]*)(\s*\/)/g,
        function (match, before, value, slash) {
          return isIsraelCountryValue(value) ? before + faCountry + slash : match;
        });
    } else if (LANG === "en") {
      output = output.replace(/\b(?:the\s+)?country\s+of\s+Israel\b/gi, enCountry);
      output = output.replace(/\b(?:the\s+)?country\s+Israel\b/gi, enCountry);
      output = output.replace(/(<small\b[^>]*>\s*Country(?:\s*\/\s*City)?\s*<\/small>\s*<b\b[^>]*>)([^<]*)(<\/b>)/g,
        function (match, before, value, after) {
          return isIsraelCountryValue(value) ? before + enCountry + after : match;
        });
      output = output.replace(/(<dt\b[^>]*>\s*Country[^<]*<\/dt>\s*<dd\b[^>]*>)([^<]*)(<\/dd>)/g,
        function (match, before, value, after) {
          return isIsraelCountryValue(value) ? before + enCountry + after : match;
        });
    } else if (LANG === "ar") {
      output = output.replace(/دولة\s+(?:إسرائيل|اسرائيل)/g, arCountry);
      output = output.replace(/(<small\b[^>]*>\s*الدولة(?:\s*\/\s*المدينة)?\s*<\/small>\s*<b\b[^>]*>)([^<]*)(<\/b>)/g,
        function (match, before, value, after) {
          return isIsraelCountryValue(value) ? before + arCountry + after : match;
        });
      output = output.replace(/(<dt\b[^>]*>\s*الدولة[^<]*<\/dt>\s*<dd\b[^>]*>)([^<]*)(<\/dd>)/g,
        function (match, before, value, after) {
          return isIsraelCountryValue(value) ? before + arCountry + after : match;
        });
    }
    return output;
  }

  function activeDetailTabId(body) {
    var active = body && body.querySelector(".site-tab-btn.active");
    var match = active && (active.getAttribute("onclick") || "").match(/switchCompTab\(\s*['\"]([^'\"]+)/);
    return match ? match[1] : "";
  }
  function restoreDetailTab(body, tabId) {
    if (!body || !tabId) return;
    var buttons = body.querySelectorAll(".site-tab-btn");
    for (var i = 0; i < buttons.length; i++) {
      var match = (buttons[i].getAttribute("onclick") || "").match(/switchCompTab\(\s*['\"]([^'\"]+)/);
      if (match && match[1] === tabId) { window.switchCompTab(tabId, buttons[i]); return; }
    }
  }
  function verifiedText(obj) {
    if (!obj) return "";
    return String(obj[LANG] || obj.en || obj.fa || "");
  }
  // ORBITA quality pass: verified specialists use the established dossier tab,
  // metrics, card and evidence patterns. Evidence is indexed once, never
  // repeatedly rendered as a long URL/title under the editorial text.
  function renderVerifiedSpecialistProfile(p) {
    var o = p.o, pf = o.orbita_verified_profile;
    if (!pf || !Array.isArray(pf.sections)) return "";
    var role = layerName(pf.profile_type, true);
    var isLab = pf.profile_type === "university_space";
    var atEsaCoordinate = o.coordinate_precision === "esa_published_station_coordinate";
    var tr = function(fa, en, ar) { return LANG === 'fa' ? fa : LANG === 'ar' ? ar : en; };
    var labels = {
      mark:tr("نشان طراحی‌شده KEYBAN؛ لوگوی رسمی نیست", "KEYBAN-designed mark; not an official logo", "رمز صممته KEYBAN؛ ليس شعاراً رسمياً"),
      evidence:tr("منابع و مدارک", "Sources & evidence", "المصادر والأدلة"),
      source:tr("مدرک", "Source", "المصدر"),
      check:tr("آخرین بررسی منابع", "Sources last reviewed", "آخر مراجعة للمصادر"),
      location:tr("موقعیت نقشه تقریبی است", "Map location is approximate", "موقع الخريطة تقريبي"),
      precise:tr("مختصات منتشرشده ESA؛ نه مرز تأسیسات", "ESA-published coordinates; not site boundaries", "إحداثيات نشرتها ESA؛ لا تحدد حدود المنشأة"),
      parent:tr("نهاد مادر", "Parent institution", "المؤسسة الأم"),
      noData:tr("داده مستند کافی برای این تب ثبت نشده است.", "Insufficient sourced data for this tab.", "لا تتوفر بيانات موثقة كافية لهذا التبويب."),
      scope:tr("دامنه و محدودیت شواهد", "Evidence scope and limitations", "نطاق الأدلة وحدودها"),
      editorial:tr("اطلاعات و تحلیل مستند", "Sourced technical overview", "نظرة تقنية مستندة"),
      goHome:tr("وب‌سایت رسمی", "Official website", "الموقع الرسمي")
    };
    var ids = Object.create(null), citedIds = [], byId = Object.create(null);
    (pf.sources || []).forEach(function(src) {
      if (!src || !src.id || !/^https:\/\//.test(src.url || '') || byId[src.id]) return;
      byId[src.id] = src;
    });
    (pf.key_facts || []).forEach(function(fact) {
      (fact.source_ids || []).forEach(function(id) {if (byId[id] && !ids[id]) {ids[id]=true;citedIds.push(id);}});
    });
    (pf.sections || []).forEach(function(sec) {
      (sec.items || []).forEach(function(item) {
        (item.source_ids || []).forEach(function(id) {
          if (byId[id] && !ids[id]) { ids[id] = true; citedIds.push(id); }
        });
      });
    });
    citedIds.forEach(function(id,i){ids[id]=i+1;});
    var html = '<section class="verified-profile verified-profile-v2" data-scope="' + esc(pf.profile_type) + '">';
    var isFourteen = o.orbita_release_note && o.orbita_release_note.batch === 'KEYBAN_14_STEP5';
    var brandIdentifier = String(o.brand_text_identifier || '').slice(0, 8);
    var logoFallbackSvg = fallbackLogoDataUri("🧩", "#38bdf8");
    var logoBg = o.logo_bg === "light" ? "#fff" : (o.logo_bg === "dark" ? "#102637" : "var(--panel-solid)");
    var headerLogo = o.logo ? '<img class="verified-profile-logo" style="background:' + logoBg + ';" src="'+esc(o.logo)+'" alt="'+esc(name(o))+'"'+logoZoomAttrs(name(o))+fallbackImageErrorAttribute(logoFallbackSvg)+' loading="eager" />' :
      (isFourteen && brandIdentifier ? '<span class="verified-brand-identifier" aria-label="'+esc(o.en)+'">'+esc(brandIdentifier)+'</span>' : '<span class="verified-profile-logo-placeholder">◈</span>');
    html += '<header class="verified-profile-head"><div class="verified-profile-logo-wrap" style="background:' + logoBg + ';">' +
      headerLogo +
      '</div><div class="verified-profile-header-text"><p class="d-kicker">'+esc(role)+'</p>' +
      '<h2 class="d-title">'+esc(name(o))+'</h2><p class="d-desc verified-profile-sub">' +
      esc(verifiedText(pf.summary) || desc(o)) + '</p>' +
      (o.logo_kind === 'official_parent_organization_logo' ? '<small class="verified-profile-editorial">'+esc(tr('نشان رسمی سازمان مادر','Official parent-organization logo','الشعار الرسمي للجهة الأم'))+'</small>' : (isFourteen ? '<small class="verified-profile-editorial">'+esc(o.logo ? tr('نشان سازمان مادر','Parent organization emblem','شعار الجهة الأم') :
       tr('شناسه نوشتاری؛ لوگوی رسمی هنوز ثبت نشده','Typographic identifier; official logo not yet provided','معرّف نصّي؛ لم يُدرج الشعار الرسمي بعد'))+'</small>' :
       '<small class="verified-profile-editorial">'+esc(labels.mark)+'</small>')) + '</div></header>';
    html += '<div class="grid2 verified-profile-overview">' +
      '<div class="cell"><small>'+esc(t('country'))+'</small><b>'+esc(LANG==='fa'?(o.country_fa||o.country):LANG==='ar'?(o.country_ar||o.country):o.country)+'</b></div>' +
      '<div class="cell"><small>'+esc(t('city'))+'</small><b>'+esc(LANG==='fa'?(o.city_fa||o.city):LANG==='ar'?(o.city_ar||o.city):o.city)+'</b></div>' +
      ((isLab || isFourteen) && o.parent_institution ? '<div class="cell"><small>'+esc(labels.parent)+'</small><b>'+esc(o.parent_institution)+'</b></div>' : '') +
      '<div class="cell"><small>'+esc(labels.check)+'</small><b>'+esc(pf.verified_on || '—')+'</b></div></div>';
    if (Array.isArray(pf.key_facts) && pf.key_facts.length) {
      html += '<div class="verified-highlights" aria-label="'+esc(labels.editorial)+'">';
      pf.key_facts.forEach(function(fact){
        html += '<div class="verified-highlight"><small>'+esc(verifiedText(fact.label))+'</small><strong dir="auto">'+esc(verifiedText(fact.value))+'</strong>'+
          (fact.note ? '<span>'+esc(verifiedText(fact.note))+'</span>' : '')+ (fact.source_ids || []).filter(function(sid){return byId[sid] && ids[sid];}).map(function(sid){return '<a class="verified-citation" href="'+esc(byId[sid].url)+'" target="_blank" rel="noopener noreferrer" title="'+esc(byId[sid].title)+'">['+ids[sid]+']</a>';}).join('')+'</div>';
      });
      html += '</div>';
    }
    var locationNote = o.coordinate_precision === 'official_published_13m_antenna_1A_not_station_centre' ?
      tr('مختصات آنتن ثبت‌شده NOAA؛ نه مرکز کل مجموعه', 'NOAA-published antenna coordinates; not the complex centre', 'إحداثيات هوائي منشورة من NOAA؛ وليست مركز الموقع') :
      (atEsaCoordinate ? labels.precise : labels.location);
    html += '<p class="verified-location-note">'+esc(locationNote)+'</p>';
    html += '<nav class="site-tabs verified-tabs" role="tablist" aria-label="'+esc(role)+'">';
    pf.sections.forEach(function(sec,i){
      html += '<button class="site-tab-btn verified-tab'+(i===0?' active':'')+'" type="button" role="tab" id="verified-tab-'+i+'" aria-controls="verified-panel-'+i+'" data-verified-index="'+i+'" aria-selected="'+(i===0?'true':'false')+'" tabindex="'+(i===0?'0':'-1')+'">'+esc(verifiedText(sec))+'</button>';
    });
    html += '</nav>';
    pf.sections.forEach(function(sec,i){
      html += '<section class="site-tab-content verified-panel'+(i===0?' active':'')+'" id="verified-panel-'+i+'" aria-labelledby="verified-tab-'+i+'" role="tabpanel" data-verified-panel="'+i+'"'+(i===0?'':' hidden')+'>';
      if (sec.intro && verifiedText(sec.intro)) html += '<p class="verified-section-intro">'+esc(verifiedText(sec.intro))+'</p>';
      (sec.items || []).forEach(function(item,j){
        // Stage-5 provisional entries retain full sourced Persian research; EN/AR
        // have condensed human-edited sections. Older eleven profiles are untouched.
        if (Array.isArray(item.show_langs) && item.show_langs.indexOf(LANG) < 0) return;
        var refs=(item.source_ids || []).filter(function(id){ return byId[id] && ids[id]; });
        var kind=(item.kind||(['identity','technical','missions','operations','history'][i]||'technical'));
        if (!/^(identity|technical|missions|operations|history|caution)$/.test(kind)) kind='technical';
        html += '<article class="verified-claim verified-claim-'+kind+'">' +
          (item.heading ? '<h3 class="verified-claim-heading">'+esc(verifiedText(item.heading))+'</h3>' : '') +
          '<p class="verified-claim-copy">'+esc(verifiedText(item))+'</p>' +
          (refs.length ? '<div class="verified-claim-sources" aria-label="'+esc(labels.evidence)+'">' + refs.map(function(id){
             return '<a class="verified-citation" href="'+esc(byId[id].url)+'" target="_blank" rel="noopener noreferrer" title="'+esc(byId[id].title||labels.source)+'" aria-label="'+esc(labels.source)+' '+ids[id]+': '+esc(byId[id].title||'')+'">['+ids[id]+']</a>';
          }).join('')+'</div>' : '') + '</article>';
      });
      if (!(sec.items || []).length) html+='<p class="verified-empty">'+esc(labels.noData)+'</p>';
      html += '</section>';
    });
    // Research-only scope notes are never shown on added records.
    // The original eleven reference profiles retain their pre-existing layout.
    if (!o.orbita_release_note && !pf.hide_evidence_scope_in_ui && pf.review_scope && verifiedText(pf.review_scope))
      html += '<aside class="verified-scope-note"><b>'+esc(labels.scope)+'</b><p>'+esc(verifiedText(pf.review_scope))+'</p></aside>';
    html += '<footer class="verified-profile-footer"><details class="verified-sources-details"><summary>'+esc(labels.evidence)+' <span class="verified-source-count">'+citedIds.length+'</span></summary><ol class="verified-all-sources">'+
      citedIds.map(function(id){ var src=byId[id];return '<li value="'+ids[id]+'"><a href="'+esc(src.url)+'" target="_blank" rel="noopener noreferrer">'+esc(src.title||src.url)+'</a>'+
        (src.checked_on ? '<small> · '+esc(src.checked_on)+'</small>':'')+'</li>'; }).join('')+'</ol></details>'+
      (/^https:\/\//.test(o.site||'') ? '<a class="verified-home" href="'+esc(o.site)+'" target="_blank" rel="noopener noreferrer">'+esc(labels.goHome)+' ↗</a>' : '') + '</footer></section>';
    return html;
  }
  function bindVerifiedSpecialistTabs() {
    var scope = document.querySelector('#detailBody .verified-profile');
    if (!scope) return;
    var buttons = Array.prototype.slice.call(scope.querySelectorAll('[data-verified-index]'));
    var panels = Array.prototype.slice.call(scope.querySelectorAll('[data-verified-panel]'));
    function activate(button, focus) {
      var id=button.getAttribute('data-verified-index');
      buttons.forEach(function(b) {
        var active=b===button;b.classList.toggle('active',active);
        b.setAttribute('aria-selected', String(active));b.tabIndex=active?0:-1;
      });
      panels.forEach(function(panel) {
        var active=panel.getAttribute('data-verified-panel')===id;
        panel.classList.toggle('active',active);panel.hidden=!active;
      });
      if (focus) button.focus();
    }
    buttons.forEach(function(button,index) {
      button.addEventListener('click',function(){activate(button,false);});
      button.addEventListener('keydown',function(e) {
        var next=index;
        if (e.key==='Home') next=0;
        else if (e.key==='End') next=buttons.length-1;
        else if (e.key==='ArrowRight') next=(index+1)%buttons.length;
        else if (e.key==='ArrowLeft') next=(index+buttons.length-1)%buttons.length;
        else return;
        e.preventDefault();activate(buttons[next],true);
      });
    });
  }
  // Phase D: a combined graph of externally sourced relationships and clearly
  // labelled associations recorded in the RASPEHR mission catalogue.
  // External nodes are NOT geolocated unless they are an existing map entity/site.
  var verifiedRelationGraph = null, verifiedRelationLoadPromise = null;
  var verifiedRelationIndex = null, verifiedRelationIndexPromise = null;
  function loadVerifiedRelationIndex() {
    if (verifiedRelationIndex) return Promise.resolve(verifiedRelationIndex);
    if (window.RASPEHR_RELATIONS_INDEX) { verifiedRelationIndex = window.RASPEHR_RELATIONS_INDEX; return Promise.resolve(verifiedRelationIndex); }
    if (verifiedRelationIndexPromise) return verifiedRelationIndexPromise;
    verifiedRelationIndexPromise = fetch('data/verified_relations_index.json?v=' + (window.ORBITA_APP_V || window.ORBITA_V || '1'), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('Relation index HTTP ' + r.status); return r.json(); })
      .then(function (index) {
        if (!index || index.schema_version !== 1 || !Array.isArray(index.node_ids)) throw new Error('Malformed relation index');
        verifiedRelationIndex = index; window.RASPEHR_RELATIONS_INDEX = index; return index;
      }).catch(function (err) { console.warn('Relation index unavailable:', err); return null; })
      .finally(function () { verifiedRelationIndexPromise = null; });
    return verifiedRelationIndexPromise;
  }
  function validateVerifiedRelationGraph(graph) {
    if (!graph || (graph.schema_version !== 1 && graph.schema_version !== 2) ||
        !Array.isArray(graph.nodes) || !Array.isArray(graph.edges)) throw new Error('Malformed verified graph');
    var ids = Object.create(null), edgeIds = Object.create(null);
    graph.nodes.forEach(function (n) {
      if (!n || !n.id || ids[n.id]) throw new Error('Duplicate graph node');
      ids[n.id] = n;
    });
    graph.edges.forEach(function (e) {
      if (!e || !e.id || edgeIds[e.id] || !ids[e.from_id] || !ids[e.to_id]) throw new Error('Unreferenced graph edge');
      edgeIds[e.id] = true;
      if (e.source_kind === 'catalogue_record') {
        if (!e.source_ref || !e.source_mission_id) throw new Error('Catalogue relation without source record');
      } else if (!/^https:\/\//.test(e.source_url || '')) throw new Error('External relation without HTTPS source');
    });
    return graph;
  }
  function loadVerifiedRelationGraph() {
    if (verifiedRelationGraph) return Promise.resolve(verifiedRelationGraph);
    if (window.RASPEHR_RELATIONS_GRAPH) {
      try { verifiedRelationGraph = validateVerifiedRelationGraph(window.RASPEHR_RELATIONS_GRAPH); return Promise.resolve(verifiedRelationGraph); }
      catch (e) { console.warn('Shared relation graph invalid:', e); }
    }
    if (verifiedRelationLoadPromise) return verifiedRelationLoadPromise;
    verifiedRelationLoadPromise = fetch('data/verified_relations.json?v=' + (window.ORBITA_APP_V || window.ORBITA_V || '1'), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('Verified graph HTTP ' + r.status); return r.json(); })
      .then(function (graph) {
        verifiedRelationGraph = validateVerifiedRelationGraph(graph);
        window.RASPEHR_RELATIONS_GRAPH = verifiedRelationGraph;
        return verifiedRelationGraph;
      }).catch(function (err) {
        // The map and existing dossier must remain usable when the separate graph is missing.
        console.warn('Verified relations unavailable:', err);
        return null;
      }).finally(function () { verifiedRelationLoadPromise = null; });
    return verifiedRelationLoadPromise;
  }
  function graphCopy(key) {
    var words = {
      fa: { title: 'شبکه ارتباطات', roles: 'نقش‌های تخصصی این موجودیت', source: 'منبع رابطه', connected: 'پرونده‌های مرتبط', status: 'روابط مستند و پیوندهای ثبت‌شده؛ هر دو لزوماً به معنی همکاری مستقیم یا مالکیت نیستند', explore: 'بازکردن شناسنامه', evidence: 'منشأ داده', openNetwork: 'مشاهده در شبکه کامل', openMission: 'بازکردن رکورد مأموریت', openSite: 'بازکردن شناسنامه پایگاه', catalogueSource: 'ثبت‌شده در بانک مأموریت‌های کی‌بان', externalSource: 'منبع رسمی/سازمانی' },
      en: { title: 'Relationship network', roles: 'Specialist roles of this entity', source: 'Relationship source', connected: 'Related records', status: 'Documented links and catalogue associations; neither automatically implies direct collaboration or ownership', explore: 'Open dossier', evidence: 'Data provenance', openNetwork: 'Explore full network', openMission: 'Open mission record', openSite: 'Open launch-site dossier', catalogueSource: 'Recorded in the KEYBAN mission catalogue', externalSource: 'Official / institutional source' },
      ar: { title: 'شبكة العلاقات', roles: 'الأدوار المتخصصة لهذا الكيان', source: 'مصدر العلاقة', connected: 'السجلات المرتبطة', status: 'روابط موثقة وارتباطات مسجلة في الفهرس؛ ولا تعني تلقائياً تعاوناً مباشراً أو ملكية', explore: 'فتح الملف', evidence: 'مصدر البيانات', openNetwork: 'استكشاف الشبكة الكاملة', openMission: 'فتح سجل المهمة', openSite: 'فتح ملف موقع الإطلاق', catalogueSource: 'مسجل في فهرس کی‌بان للمهام', externalSource: 'مصدر رسمي / مؤسسي' }
    };
    return (words[LANG] || words.en)[key] || key;
  }
  function graphScopeLabel(scope) {
    var fa = {
      documented:'رابط مستند', flight_documented:'مستند به سابقه پرواز', mission_role:'نقش در مأموریت', historical_project:'پروژه تاریخی', historical_test:'آزمون تاریخی',
      operational_vehicle:'وسیله عملیاتی', operational_role_public:'نقش عملیاتی اعلام‌شده',
      documented_association_not_ownership_claim:'ارتباط مستند؛ نه ادعای مالکیت', single_launch_2026:'یک خدمت پرتاب ثبت‌شده در ۲۰۲۶',
      same_headquarters_campus_no_separate_map_marker:'هم‌مکانی در پردیس؛ نشانگر مستقل ندارد', operational_subfacility_not_independent_site:'زیرتأسیسات عملیاتی؛ نه پایگاه مستقل', documented_parent_organization:'سازمان مادر ثبت‌شده',
      catalogue_operator_field_not_independent_external_verification:'فیلد اپراتور در بانک کی‌بان؛ بدون تأیید مستقل بیرونی',
      catalogue_site_field_not_pad_level_verification:'پایگاه درج‌شده در رکورد؛ نه تأیید سکوی دقیق'
    };
    var en = {
      documented:'Documented link', flight_documented:'Flight-documented', mission_role:'Mission role', historical_project:'Historical project', historical_test:'Historical test',
      operational_vehicle:'Operational vehicle', operational_role_public:'Publicly documented operational role',
      documented_association_not_ownership_claim:'Documented association; not an ownership claim', single_launch_2026:'One recorded launch service in 2026',
      same_headquarters_campus_no_separate_map_marker:'Same headquarters campus; no separate map marker', operational_subfacility_not_independent_site:'Operational subfacility; not an independent site', documented_parent_organization:'Documented parent organization',
      catalogue_operator_field_not_independent_external_verification:'KEYBAN catalogue operator field; not independently verified externally',
      catalogue_site_field_not_pad_level_verification:'Site listed in record; not exact-pad verification'
    };
    var ar = {
      documented:'رابط موثق', flight_documented:'موثق بسجل رحلة', mission_role:'دور في المهمة', historical_project:'مشروع تاريخي', historical_test:'اختبار تاريخي',
      operational_vehicle:'مركبة تشغيلية', operational_role_public:'دور تشغيلي معلن',
      documented_association_not_ownership_claim:'ارتباط موثق؛ وليس ادعاء ملكية', single_launch_2026:'خدمة إطلاق مسجلة واحدة في 2026',
      same_headquarters_campus_no_separate_map_marker:'في الحرم نفسه؛ دون علامة مستقلة', operational_subfacility_not_independent_site:'منشأة فرعية تشغيلية وليست موقعاً مستقلاً', documented_parent_organization:'جهة أم موثقة',
      catalogue_operator_field_not_independent_external_verification:'حقل المشغل في فهرس کی‌بان؛ دون تحقق خارجي مستقل',
      catalogue_site_field_not_pad_level_verification:'الموقع المذكور في السجل؛ وليس تحققاً من المنصة الدقيقة'
    };
    return (LANG === 'fa' ? fa : LANG === 'ar' ? ar : en)[scope] || scope || '';
  }
  // Display name of a relationship-graph node in the active language (nodes carry fa/en/ar).
  function graphNodeName(node) {
    if (!node) return '';
    var order = LANG === 'fa' ? ['fa', 'en', 'ar'] : LANG === 'ar' ? ['ar', 'en', 'fa'] : ['en', 'fa', 'ar'];
    for (var i = 0; i < order.length; i++) { if (node[order[i]]) return String(node[order[i]]); }
    return String(node.name || node.title || node.id || '');
  }
  function graphKindLabel(node) {
    if (!node) return '';
    if (node.kind === 'map_entity') return layerName(node.category, false);
    var words = {
      fa:{mission:'مأموریت',launch_site:'پایگاه پرتاب',product:'محصول',vehicle:'وسیله فضایی',facility:'تأسیسات',service:'خدمت'},
      en:{mission:'Mission',launch_site:'Launch site',product:'Product',vehicle:'Space vehicle',facility:'Facility',service:'Service'},
      ar:{mission:'مهمة',launch_site:'موقع إطلاق',product:'منتج',vehicle:'مركبة فضائية',facility:'منشأة',service:'خدمة'}
    };
    return ((words[LANG] || words.en)[node.kind]) || node.kind;
  }
  function renderVerifiedConnections(p, graph) {
    if (!p || !p.o || !p.o.id || !graph) return '';
    var isSite = p.kind === 'site' || p.cat === 'site';
    var id = isSite ? 'site:' + String(p.o.id) : String(p.o.id), nodes = Object.create(null);
    graph.nodes.forEach(function (node) { nodes[node.id] = node; });
    if (!nodes[id] || (nodes[id].kind !== 'map_entity' && nodes[id].kind !== 'launch_site')) return '';
    var edges = graph.edges.filter(function (edge) { return edge.from_id === id || edge.to_id === id; });
    var roles = (!isSite && p.o.orbita_verified_profile && Array.isArray(p.o.secondary_categories)) ?
      [p.o.cat].concat(p.o.secondary_categories).filter(function (value, index, array) {
        return array.indexOf(value) === index && (value === p.o.cat || value === p.o.orbita_verified_profile.profile_type);
      }) : [];
    if (!edges.length && roles.length < 2) return '';
    var h = '<section class="verified-profile raspehr-verified-network" data-orbita-graph="' + esc(id) + '" style="margin-top:14px">';
    h += '<div class="verified-profile-footer"><strong>' + esc(graphCopy('title')) + '</strong>' +
      '<p class="verified-profile-editorial">' + esc(graphCopy('status')) + '</p>';
    if (!window.RASPEHR_PROFILE_EMBEDDED) h += '<button type="button" class="verified-tab raspehr-network-open" data-orbita-open-network="' + esc(id) + '">' + esc(graphCopy('openNetwork')) + '</button>';
    h += '</div>';
    if (roles.length > 1) {
      h += '<div class="verified-claim"><strong>' + esc(graphCopy('roles')) + '</strong><div class="verified-tabs" style="padding-top:8px">';
      roles.forEach(function (cat) {
        h += '<button type="button" class="verified-tab' + (cat === p.cat ? ' active' : '') + '" data-orbita-role="' + esc(cat) + '" aria-current="' + (cat === p.cat ? 'true' : 'false') + '">' + esc(layerName(cat, true)) + '</button>';
      });
      h += '</div></div>';
    }
    if (edges.length) {
      edges.forEach(function (edge) {
        var otherId = edge.from_id === id ? edge.to_id : edge.from_id;
        var other = nodes[otherId];
        if (!other) return;
        var sourceMarkup = edge.source_kind === 'catalogue_record' ?
          '<span class="raspehr-relation-source-kind catalogue">' + esc(graphCopy('catalogueSource')) + '</span>' +
          (edge.source_mission_id ? ' <button type="button" class="raspehr-relation-source-button" data-orbita-graph-mission="' + esc(edge.source_mission_id) + '">' + esc(graphCopy('openMission')) + '</button>' : '') :
          '<a href="' + esc(edge.source_url) + '" target="_blank" rel="noopener noreferrer">' + esc(graphCopy('source')) + ' ↗</a>';
        h += '<article class="verified-claim raspehr-relation-claim"><div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px">' +
          '<strong>' + esc(graphNodeName(other)) + '</strong>' +
          '<span class="verified-profile-editorial">' + esc(graphKindLabel(other)) + '</span></div>' +
          '<p>' + esc(verifiedText(edge)) + '</p>' +
          '<div class="verified-claim-sources">' + sourceMarkup + ' · ' + esc(graphScopeLabel(edge.scope)) + (edge.checked_on ? ' · ' + esc(edge.checked_on) : '') + '</div>';
        if (other.kind === 'map_entity') {
          h += '<button type="button" class="verified-tab" style="margin-top:8px" data-orbita-graph-entity="' + esc(otherId) + '">' + esc(graphCopy('explore')) + '</button>';
        } else if (other.kind === 'launch_site') {
          h += '<button type="button" class="verified-tab" style="margin-top:8px" data-orbita-graph-site="' + esc(other.site_id || otherId.replace(/^site:/,'')) + '">' + esc(graphCopy('openSite')) + '</button>';
        } else if (other.kind === 'mission' && other.catalogue_id && !window.RASPEHR_PROFILE_EMBEDDED) {
          h += '<button type="button" class="verified-tab" style="margin-top:8px" data-orbita-graph-mission="' + esc(other.catalogue_id) + '">' + esc(graphCopy('openMission')) + '</button>';
        }
        h += '</article>';
      });
    }
    return h + '</section>';
  }
  function mountVerifiedConnections(p, token) {
    if (!p || !p.o || !p.o.id) return;
    var id = (p.kind === 'site' || p.cat === 'site') ? 'site:' + String(p.o.id) : String(p.o.id);
    // A tiny profile index avoids downloading the full relationship graph for
    // dossiers that have no network node; the graph itself is fetched on demand.
    loadVerifiedRelationIndex().then(function (index) {
      if (!index || index.node_ids.indexOf(id) < 0) return null;
      return loadVerifiedRelationGraph();
    }).then(function (graph) {
      if (!graph || token !== openDetail._renderToken) return;
      var panel = document.getElementById('detail'), body = document.getElementById('detailBody');
      if (!panel || !body || !panel.classList.contains('open')) return;
      if (body.querySelector('[data-orbita-graph]')) return;
      var html = renderVerifiedConnections(p, graph);
      if (!html) return;
      var container = document.createElement('div');
      container.innerHTML = html;
      body.appendChild(container.firstChild);
    });
  }
  on('#detailBody', 'click', function (event) {
    var element = event.target.closest('button[data-orbita-graph-entity],button[data-orbita-role],button[data-orbita-graph-site],button[data-orbita-graph-mission],button[data-orbita-open-network]');
    if (!element) return;
    var networkId = element.getAttribute('data-orbita-open-network');
    if (networkId) { if (typeof window.RASPEHR_RELATIONS_OPEN_NODE === 'function') window.RASPEHR_RELATIONS_OPEN_NODE(networkId); return; }
    var missionId = element.getAttribute('data-orbita-graph-mission');
    if (missionId) { if (typeof window.RASPEHR_RELATIONS_OPEN_MISSION === 'function') window.RASPEHR_RELATIONS_OPEN_MISSION(missionId); return; }
    var siteId = element.getAttribute('data-orbita-graph-site');
    if (siteId) { if (typeof window.openDetailById === 'function') window.openDetailById(siteId, 'site'); return; }
    var role = element.getAttribute('data-orbita-role');
    if (role) {
      var scope = document.querySelector('#detailBody [data-orbita-graph]');
      if (!scope) return;
      var nodeId = scope.getAttribute('data-orbita-graph');
      var row = (DATA.companies || []).find(function (r) { return String(r.id) === nodeId; });
      if (!row || [row.cat].concat(row.secondary_categories || []).indexOf(role) < 0) return;
      if (role !== row.cat && (!row.orbita_verified_profile || row.orbita_verified_profile.profile_type !== role)) return;
      openDetail({ kind: 'company', cat: role, o: row });
      return;
    }
    var id = element.getAttribute('data-orbita-graph-entity');
    if (!verifiedRelationGraph) return;
    var target = verifiedRelationGraph.nodes.find(function (node) { return node.id === id && node.kind === 'map_entity'; });
    if (!target || !COMPANY_CATEGORY_FILES[target.category]) return;
    var requestToken = openDetail._renderToken;
    ensureMapCategoryLoaded(target.category).then(function (loaded) {
      if (!loaded || requestToken !== openDetail._renderToken) return;
      var row = (DATA.companies || []).find(function (r) { return String(r.id) === id; });
      if (row) openDetail({kind:'company',cat:target.category,o:row});
    });
  });

  var raspehrStage5LastDetail = null;
  window.KEYBAN_OPEN_DETAIL = function (p) { return openDetail(p); };
  function openDetail(p) {
    window.__KEYBAN_LAST_DETAIL = p;
    if (!p) return;
    // S3: display the role-specific source dossier, not a load-order-dependent copy.
    if (p.o && p.cat && p.o.__raspehr_role_records) {
      var roleVariant = p.o.__raspehr_role_records[p.cat];
      if (roleVariant) {
        var canonicalBase = p.o;
        var roleDossier = Object.assign({}, canonicalBase, roleVariant);
        roleDossier.secondary_categories = (canonicalBase.secondary_categories || []).slice();
        roleDossier.__raspehr_role_records = canonicalBase.__raspehr_role_records;
        p = { kind: p.kind, cat: p.cat, o: roleDossier };
      }
    }
    // Track the canonical dossier that is currently visible; do not copy its body.
    var stage5Source = p.o || p;
    var stage5Kind = p.kind || p.cat || stage5Source.cat || 'company';
    if (stage5Kind !== 'site' && stage5Kind !== 'recovery' && stage5Kind !== 'country') stage5Kind = 'company';
    var stage5Id = stage5Kind === 'country' ? (stage5Source.country_en || stage5Source.en || '') : stage5Source.id;
    if (stage5Id) raspehrStage5LastDetail = {kind:stage5Kind,id:String(stage5Id),
      category:stage5Kind==='company' ? (p.cat || stage5Source.cat || 'agency') : stage5Kind};
    if (!p.o) {
      p = { kind: p.cat || "company", cat: p.cat || "launch", o: p };
    }
    openDetail._renderToken = (openDetail._renderToken || 0) + 1;
    var detailToken = openDetail._renderToken;
    // K3: attach source-scoped analysis only to dossiers that pass evidence gates.
    // The module re-attaches after the asynchronous country/launch re-render.
    if (window.RASPEHR_DOSSIER_ANALYSIS && typeof window.RASPEHR_DOSSIER_ANALYSIS.onProfileOpen === 'function')
      window.RASPEHR_DOSSIER_ANALYSIS.onProfileOpen(p, LANG, detailToken);
    if (window.RaspehrNews) Promise.resolve().then(function () { window.RaspehrNews.mountProfile(p, detailToken); });
    if (p.o && p.o.__orbita_fast_summary) {
      var summaryId = String(p.o.id), summaryCategory = p.cat || p.o.cat;
      var panel = $("#detail"), body = $("#detailBody");
      if (panel && body) {
        panel.classList.add("open");
        body.innerHTML = '<div class="up-empty" role="status">' +
          (LANG === "fa" ? "در حال دریافت شناسنامهٔ کامل…" :
            LANG === "ar" ? "جارٍ تحميل الملف الكامل…" : "Loading full profile…") + '</div>';
      }
      loadCompanyCategory(summaryCategory).then(function (ok) {
        if (detailToken !== openDetail._renderToken) return;
        var full = (DATA.companies || []).find(function (row) { return String(row.id) === summaryId; });
        if (ok && full && !full.__orbita_fast_summary) {
          openDetail({ kind: "company", cat: summaryCategory, o: full });
        } else if (body) {
          body.innerHTML = '<div class="up-empty" role="alert">' +
            (LANG === "fa" ? "دریافت شناسنامه انجام نشد؛ پس از بررسی اتصال دوباره انتخاب کنید." :
              LANG === "ar" ? "تعذر تحميل الملف. يرجى المحاولة مجددًا." :
              "Profile unavailable. Please check your connection and try again.") + '</div>';
        }
      });
      return;
    }
    if (p.o && p.o.id) Promise.resolve().then(function () { mountVerifiedConnections(p, detailToken); });
    var cat = p.cat || (p.o ? p.o.cat : "");
    var kind = p.kind || cat;
    // Stage 3: asynchronously attach the independently verified media gallery.
    // It runs after the synchronous profile renderer and does not modify existing photos.
    if (window.ORBITA_MEDIA_GALLERY && typeof window.ORBITA_MEDIA_GALLERY.onProfileOpen === "function") {
      window.ORBITA_MEDIA_GALLERY.onProfileOpen(p, LANG);
    }

    /* ORBITA custom palette: entity-coded dossier rail (org = teal, site/recovery = gold) */
    var __de = document.getElementById("detail");
    if (__de) __de.setAttribute("data-ent", (cat === "site" || kind === "site" || cat === "recovery" || kind === "recovery") ? "site" : "org");

    if (cat === "recovery" || kind === "recovery") {
      var __legacyRec = function () { $("#detailBody").innerHTML = applyCountrySpecificDisplay(renderRecoveryDetail(p.o), p.o); };
      if (window.KEYBAN_RC && p.o && p.o.id) window.KEYBAN_RC.render($("#detailBody"), p.o, LANG, __legacyRec); else __legacyRec();
      $("#detail").classList.add("open");
      $("#detail").scrollTop = 0;
      return;
    }
    if (cat === "country" || kind === "country" || (p.o && p.o.cat === "country")) {
      var countryBody = $("#detailBody"), countryPanel = $("#detail"), priorCountryTab = activeDetailTabId(countryBody);
      countryBody.innerHTML = applyCountrySpecificDisplay(renderCountryProfile(p), p);
      countryPanel.classList.add("open");
      bindCountryItemClicks();
      var countryDataReady = !!countryProfileFastData;
      if (!countryDataReady) {
        var loadingNote = document.createElement("div");
        loadingNote.className = "up-empty";
        loadingNote.textContent = t("up_loading");
        countryBody.appendChild(loadingNote);
      }
      loadCountryProfileFastData().then(function (ready) {
        if (detailToken !== openDetail._renderToken || !countryPanel.classList.contains("open")) return;
        if (!ready) {
          // Safe backward-compatible fallback if the compact file is missing.
          return ensureCountryProfileData().then(function (results) {
            if (detailToken !== openDetail._renderToken || !countryPanel.classList.contains("open")) return;
            var activeTab = activeDetailTabId(countryBody) || priorCountryTab;
            countryBody.innerHTML = applyCountrySpecificDisplay(renderCountryProfile(p), p);
            restoreDetailTab(countryBody, activeTab);
            if (!results.every(Boolean)) {
              var note = document.createElement('div'); note.className = 'up-empty';
              note.textContent = t('up_loading'); countryBody.appendChild(note);
            }
          });
        }
        var selectedTab = activeDetailTabId(countryBody) || priorCountryTab;
        countryBody.innerHTML = applyCountrySpecificDisplay(renderCountryProfile(p), p);
        restoreDetailTab(countryBody, selectedTab);
        bindCountryItemClicks();
      });
      return;
    }



    // All new domain profiles share one evidenced, localized renderer; legacy dossiers stay unchanged.
    if ((cat === "military" || (p.o && p.o.cat === "military")) && window.KEYBAN_MIL) {
      $("#detailBody").innerHTML = applyCountrySpecificDisplay(window.KEYBAN_MIL.render(p.o || p, LANG), p.o || p);
      $("#detail").classList.add("open"); $("#detail").scrollTop = 0;
      return;
    }
    if (p.o && p.o.orbita_verified_profile &&
        LAYER_CATEGORIES_BY_KEY[cat] && !LAYER_CATEGORIES_BY_KEY[cat].legacy &&
        p.o.orbita_verified_profile.profile_type === cat) {
      $("#detailBody").innerHTML = applyCountrySpecificDisplay(renderVerifiedSpecialistProfile(p), p.o || p);
      $("#detail").classList.add("open");
      $("#detail").scrollTop = 0;
      bindVerifiedSpecialistTabs();
      return;
    }
    if (cat === "satmaker" || (p.o && p.o.cat === "satmaker")) {
      $("#detailBody").innerHTML = applyCountrySpecificDisplay(renderSatmakerDetail(p), p.o || p);
      $("#detail").classList.add("open");
      return;
    }
    if (cat === "propulsion" || (p.o && p.o.cat === "propulsion")) {
      var propulsionBody = $("#detailBody"), propulsionPanel = $("#detail");
      var renderPropulsionOnce = function () {
        if (detailToken !== openDetail._renderToken) return;
        propulsionBody.innerHTML = applyCountrySpecificDisplay(renderPropulsionDetail(p), p.o || p);
        propulsionPanel.classList.add("open"); propulsionPanel.scrollTop = 0;
      };
      if (COMPANY_CATEGORY_STATE.launch !== "ready") {
        // v69: wait for the linked category BEFORE the first paint, so the profile appears once (no old->new swap).
        keybanLoadingProfile(propulsionBody, propulsionPanel);
        keybanRaceLoad("launch").then(renderPropulsionOnce);
      } else renderPropulsionOnce();
      return;
    }
    if (cat === "site" || kind === "site") {
      var __legacySite = function () { $("#detailBody").innerHTML = applyCountrySpecificDisplay(renderSiteDetail(p), p.o || p) + ((p.o || p).id ? '<div data-lpsite="' + esc((p.o || p).id) + '"></div>' : ""); if ((p.o || p).id) lpSiteMount((p.o || p).id, LANG, 0); $("#detail").classList.add("open"); };
      // v70: new launch-site profile (data/spaceports_v2); falls back to the legacy profile when no v2 record exists
      if (window.KEYBAN_SP && (p.o || p).id) { window.KEYBAN_SP.render($("#detailBody"), p.o || p, LANG, __legacySite); $("#detail").classList.add("open"); } else __legacySite();
      return;
    }
    if (cat === "agency" || (p.o && p.o.cat === "agency")) {
      $("#detailBody").innerHTML = applyCountrySpecificDisplay(renderAgencyDetail(p), p.o || p);
      $("#detail").classList.add("open");
      return;
    }
    if (cat === "agency" || cat === "launch" || kind === "company" || kind === "launch") {
      var launchBody = $("#detailBody"), launchPanel = $("#detail");
      var renderLaunchOnce = function () {
        if (detailToken !== openDetail._renderToken) return;
        launchBody.innerHTML = applyCountrySpecificDisplay(renderCompanyDetail(p), p.o || p);
        launchPanel.classList.add("open"); launchPanel.scrollTop = 0;
      };
      if ((cat === "launch" || (p.o && p.o.cat === "launch")) && COMPANY_CATEGORY_STATE.propulsion !== "ready") {
        keybanLoadingProfile(launchBody, launchPanel);
        keybanRaceLoad("propulsion").then(renderLaunchOnce);
      } else renderLaunchOnce();
      return;
    }
    if (p.cat === "propulsion") {
      $("#detailBody").innerHTML = applyCountrySpecificDisplay(renderPropulsionDetail(p), p.o || p);
      $("#detail").classList.add("open");
      return;
    }
    // Reverted back to exact normal rendering for launch and propulsion companies
    var o = p.o, h = "";
    var ic = iconFor(p.cat, o.status || "active").replace(/width="3\d"/, 'width="34"').replace(/height="40"/, 'height="42"');
    h += '<div class="d-head"><div>' + ic + "</div><div>" +
      '<div class="d-kicker">' + esc(t("cat_" + p.cat).replace(/های /, "")) + "</div>" +
      '<h2 class="d-title">' + esc(name(o)) + "</h2></div></div>";
    h += '<div class="d-sub">' + esc(LANG === "fa" ? o.en : o.fa) + "</div>";
    h += '<div class="d-desc">' + esc(desc(o)) + "</div>";
    h += '<div class="grid2">';
    h += cell(t("country"), LANG === "fa" ? (o.country_fa || o.country) : (o.country || o.country_fa));
    h += cell(t("city"), LANG === "fa" ? (o.city_fa || o.city) : (o.city || o.city_fa));
    h += cell(t("founded"), o.founded);
    h += cell(t("website"), o.site && o.site !== "—" ? o.site : "", true);
    if (o.lat && o.lon) {
      h += cell(t("coords"), o.lat.toFixed(4) + ", " + o.lon.toFixed(4), true);
    }
    h += '</div>';
    
    var list = o.products || o.rockets || [];
    if (list.length) {
      h += '<div class="sec-t">' + (p.cat === "propulsion" ? t("products") : t("rockets")) + "</div><div class='chips'>" +
        list.map(function (x) { return '<span class="chip">' + esc(x) + "</span>"; }).join("") + "</div>";
    }
    if (o.en_d || o.fa_d) {
      h += '<details class="acc"><summary>▸ ' + t("en_desc") + '</summary><div class="in"><div class="d-desc en">' +
        esc(LANG === "fa" ? o.en_d : o.fa_d) + "</div></div></details>";
    }
    $("#detailBody").innerHTML = applyCountrySpecificDisplay(h, p.o || p);
    $("#detail").classList.add("open");
  }
  on("#detailClose", "click", function () {
    if (window.ORBITA_MEDIA_GALLERY) window.ORBITA_MEDIA_GALLERY.onPanelClose();
    openDetail._renderToken = (openDetail._renderToken || 0) + 1;
    var d = $("#detail"); if (d) d.classList.remove("open");
    raspehrStage5LastDetail = null;
  });
  // V2.5.4: one shared global-search entry for desktop, mobile and Ctrl+K.
  // On demand, load categories missing from the map (including disabled layers).
  // Only search paths load full category records; default map boot remains fast.
  var rsnavSearchIndexPromise = null;
  var rsnavSearchIndexReady = false;
  function rsnavSearchStatus(message) {
    var el = $("#rsnavSearchStatus");
    if (!el) return;
    el.hidden = !message;
    el.textContent = message || "";
  }
  function rsnavAllSearchData() {
    if (rsnavSearchIndexReady) return Promise.resolve(true);
    if (rsnavSearchIndexPromise) return rsnavSearchIndexPromise;
    rsnavSearchStatus(LANG === 'fa' ? 'در حال جست‌وجو در همه دسته‌ها…' : LANG === 'ar' ? 'جارٍ تحميل جميع الفئات…' : 'Loading all map categories…');
    var tasks = [BOOT_LOADERS.sites(), BOOT_LOADERS.recoveries()].concat(COMPANY_CATEGORY_KEYS.map(loadCompanyCategory));
    rsnavSearchIndexPromise = Promise.allSettled(tasks).then(function (results) {
      var complete = results.every(function (item) { return item.status === 'fulfilled' && item.value === true; });
      rsnavSearchIndexReady = complete;
      rsnavSearchIndexPromise = null;
      rsnavSearchStatus(complete ? '' : (LANG === 'fa' ? 'برخی منابع بارگذاری نشدند؛ نتایج ممکن است کامل نباشند.' : LANG === 'ar' ? 'بعض المصادر غير متاحة؛ النتائج قد تكون ناقصة.' : 'Some sources failed; search results may be incomplete.'));
      clusterMode = null;
      renderMarkers(true);
      renderList();
      return complete;
    }).catch(function (error) {
      rsnavSearchIndexPromise = null;
      rsnavSearchStatus(LANG === 'fa' ? 'خطا در بارگذاری برخی منابع جست‌وجو.' : 'Some search sources could not load.');
      console.warn('[RASPEHR v254] search index',error);
      renderList();
      return false;
    });
    return rsnavSearchIndexPromise;
  }
  window.RASPEHR_GLOBAL_SEARCH = {
    open: function (query) {
      if (countryMapLens) clearCountryMapLens(false,false);
      clusterMode = null;
      openSide(true);
      var input = $("#mapSearch");
      if (input && typeof query === 'string') {
        input.value = query;
        renderMarkers(true);
        renderList();
      }
      return rsnavAllSearchData();
    },
    load: rsnavAllSearchData
  };
  on("#mapSearch", "input", function () {
    if (countryMapLens) clearCountryMapLens(false,false);
    clusterMode = null;
    renderMarkers(); renderList();
    if (this.value.trim().length >= 2) rsnavAllSearchData();
  });

  function openSide(focus) {
    var sb = $("#sidebar"), fab = $("#sideOpen");
    if (!sb) return;
    sb.classList.remove("collapsed");
    if (fab) fab.classList.add("hidden");
    if (focus) { var i = $("#mapSearch"); if (i) i.focus(); }
  }
  function closeSide() {
    var sb = $("#sidebar"), fab = $("#sideOpen");
    if (sb) sb.classList.add("collapsed");
    if (fab) fab.classList.remove("hidden");
  }
  on("#sideOpen", "click", function () { openSide(true); });
  on("#sideClose", "click", function () {
    var i = $("#mapSearch"); if (i) i.value = "";
    clusterMode = null;
    renderMarkers(); renderList(); closeSide();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeSide();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); window.RASPEHR_GLOBAL_SEARCH.open(); }
  });

  /* jump to a launch pad on the world map; falls back to the nearest known site */
  function goToPad(pad) {
    if (!pad || pad.lat == null || pad.lon == null) return false;
    $$(".tab")[0].click();
    setTimeout(function () {
      if (!map) return;
      map.resize();
      map.flyTo({ center: [pad.lon, pad.lat], zoom: 9, duration: 1500 });
      /* Match a documented site only when we are confident: the pad designator
         (e.g. "SLC-4E") must agree, otherwise a neighbouring pad a few km away
         would be shown instead of the real one. */
      var padCode = String(pad.name || "").toUpperCase().replace(/[\s_]/g, "");
      var best = null, bestD = 1e9, exact = null;
      DATA.sites.forEach(function (s) {
        var dx = s.lon - pad.lon, dy = s.lat - pad.lat, d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = s; }
        var sc = String(s.pads || s.en || "").toUpperCase().replace(/[\s_]/g, "");
        if (padCode && sc && (sc.indexOf(padCode) > -1 || padCode.indexOf(sc) > -1) && d < 0.09) exact = s;
      });
      if (exact) {
        openDetail({ kind: "site", cat: "site", o: exact });
      } else if (best && bestD < 0.0004) {        // ~2 km: same pad, different naming
        openDetail({ kind: "site", cat: "site", o: best });
      } else {
        new maplibregl.Popup({ closeButton: true, offset: 12 })
          .setLngLat([pad.lon, pad.lat])
          .setHTML('<b style="font-size:12.5px"><bdi>' + esc(pad.name || "") + "</bdi></b><br>" +
                   '<span style="font-size:11px;opacity:.75"><bdi>' + esc(pad.loc || "") + "</bdi></span>")
          .addTo(map);
      }
    }, 120);
    return true;
  }

  /* ================= next-launch ticker ================= */
  /* Countdown honours the API's net_precision: a to-the-second clock is only
     shown when the launch time is actually known to that resolution. */
  var LNCH = null, lnchTmr = 0;

  /* provider names from the API can be very long; show a compact known label */
  var PROV_SHORT = {
    "China Aerospace Science and Technology Corporation": ["ساسک چین", "CASC"],
    "National Aeronautics and Space Administration": ["ناسا", "NASA"],
    "European Space Agency": ["سازمان فضایی اروپا", "ESA"],
    "Indian Space Research Organization": ["ایسرو", "ISRO"],
    "Japan Aerospace Exploration Agency": ["جاکسا", "JAXA"],
    "Russian Federal Space Agency (ROSCOSMOS)": ["روس‌کاسموس", "Roscosmos"],
    "United Launch Alliance": ["یونایتد لانچ الاینس", "ULA"],
    "Arianespace": ["آریان‌اسپیس", "Arianespace"],
    "Rocket Lab": ["راکت لب", "Rocket Lab"],
    "SpaceX": ["اسپیس‌ایکس", "SpaceX"],
    "Blue Origin": ["بلو اوریجین", "Blue Origin"],
    "Northrop Grumman": ["نورثروپ گرومن", "Northrop Grumman"],
    "Firefly Aerospace": ["فایرفلای", "Firefly"],
    "Galactic Energy": ["گلکتیک انرژی", "Galactic Energy"],
    "LandSpace": ["لند‌اسپیس", "LandSpace"],
    "iSpace": ["آی‌اسپیس", "iSpace"],
    "ExPace": ["اکس‌پیس", "ExPace"]
  };
  function provLabel(n) {
    var s = PROV_SHORT[n];
    if (s) return LANG === "fa" ? s[0] : s[1];
    return n && n.length > 34 ? n.slice(0, 32) + "…" : (n || "");
  }

  function precRank(p) {
    var n = ((p && p.name) || "").toLowerCase();
    if (n.indexOf("second") > -1) return 4;
    if (n.indexOf("minute") > -1) return 3;
    if (n.indexOf("hour") > -1) return 2;
    if (n.indexOf("day") > -1) return 1;
    return 0;                                   // week / month / quarter / year
  }

  function cdText(ms, exact) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600),
        m = Math.floor(s % 3600 / 60), sec = s % 60;
    function two(x) { return fmtNum(String(x).padStart(2, "0")); }
    if (!exact) {
      if (d > 0) return (LANG === "fa" ? "حدود " + fmtNum(d) + " روز دیگر" : "in ~" + d + " days");
      if (h > 0) return (LANG === "fa" ? "حدود " + fmtNum(h) + " ساعت دیگر" : "in ~" + h + " hours");
      return LANG === "fa" ? "به‌زودی" : "soon";
    }
    if (d > 0) return fmtNum(d) + (LANG === "fa" ? " روز " : "d ") + two(h) + ":" + two(m) + ":" + two(sec);
    return two(h) + ":" + two(m) + ":" + two(sec);
  }

  function paintLnch() {
    if (!LNCH) return;
    var bar = $("#lnchBar"); if (!bar) return;
    var left = LNCH.net - Date.now();
    var el = $("#lnchCd"); if (!el) return;
    if (left <= 0) {
      el.textContent = LANG === "fa" ? "در حال پرتاب" : "lifting off";
      el.classList.add("approx");
      return;
    }
    el.textContent = cdText(left, LNCH.exact);
    el.classList.toggle("approx", !LNCH.exact);
    var pv = $("#lnchProv"); if (pv) pv.textContent = provLabel(LNCH.prov);
  }

  function showLnch(l) {
    LNCH = l;
    window.KEYBAN_EVENT_DETAILS = window.KEYBAN_EVENT_DETAILS || {};
    window.KEYBAN_EVENT_DETAILS.launch = {
      name: l.name || "", provider: l.prov || "", epoch: l.net, exact: !!l.exact,
      status: l.status || "", source: l.source || "", video: l.video || ""
    };
    var bar = $("#lnchBar"); if (!bar) return;
    $("#lnchName").textContent = l.name;
    $("#lnchProv").textContent = provLabel(l.prov);
    var live = $("#lnchLive");
    if (l.video) { live.href = l.video; live.hidden = false; } else { live.hidden = true; }
    var nm = $("#lnchName");
    if (nm) {
      nm.classList.toggle("clickable", !!l.pad);
      nm.title = l.pad ? (LANG === "fa" ? "نمایش پایگاه پرتاب روی نقشه" : "Show launch pad on the map") : "";
      nm.onclick = l.pad ? function () { goToPad(l.pad); } : null;
    }
    bar.hidden = false;
    document.body.classList.add("has-lnch");
    paintLnch();
    clearInterval(lnchTmr);
    lnchTmr = setInterval(paintLnch, 1000);
    if (map) setTimeout(function () { map.resize(); }, 60);
    window.dispatchEvent(new Event("resize"));
  }

  function loadNextLaunch() {
    if (window.KEYBAN_EVENTS_HUB_READY) return;
    if (localStorage.getItem("orbita_lnch_off") === "1") return;
    fetch("https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=6&mode=detailed")
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        var now = Date.now();
        var res = (d.results || []).filter(function (l) {
          return l.net && new Date(l.net).getTime() > now - 3600000;
        });
        if (!res.length) return;
        var l = res[0];
        var vids = l.vidURLs || [];
        var vid = null;
        for (var i = 0; i < vids.length; i++) {
          if (vids[i] && vids[i].url) { vid = vids[i].url; break; }
        }
        var pad = l.pad || {}, ploc = pad.location || {};
        showLnch({
          name: l.name || "",
          prov: (l.launch_service_provider && l.launch_service_provider.name) || "",
          net: new Date(l.net).getTime(),
          exact: precRank(l.net_precision) >= 3,          // minute-or-better only
          video: vid,
          source: typeof l.url === "string" ? l.url : "",
          status: (l.status && (l.status.name || l.status.abbrev)) || "",
          pad: (pad.latitude != null && pad.longitude != null) ? {
            name: pad.name || "", loc: ploc.name || "",
            lat: +pad.latitude, lon: +pad.longitude
          } : null
        });
      })
      .catch(function () { /* offline: ticker simply stays hidden */ });
  }

  on("#lnchClose", "click", function () {
    clearInterval(lnchTmr);
    $("#lnchBar").hidden = true;
    document.body.classList.remove("has-lnch");
    localStorage.setItem("orbita_lnch_off", "1");
    if (map) setTimeout(function () { map.resize(); }, 60);
    window.dispatchEvent(new Event("resize"));
  });

  on("#landClose", "click", function () {
    try { if (LND) localStorage.setItem("orbita_lnd_dismissed", LND.key); } catch (e) {}
    hideLandingBar();
  });

  window.addEventListener("error", function (e) {
    var el = $("#mapStatus");
    if (el && el.style.display !== "none") {
      el.style.display = "block";
      el.innerHTML = "خطای اجرا / Runtime error:<br><span style='font-size:11px;direction:ltr;display:block'>" +
        esc(e.message || "") + "</span><br><span style='font-size:11px'>لطفاً صفحه را با Ctrl+F5 رفرش کنید</span>";
    }
  });


  /* ================= orbit (3D) view ================= */
  var orbBooted = false;

  function syncDensityUI() {
    if (!window.ORBITA3D || !ORBITA3D.ready()) return;
    var lvl = ORBITA3D.filters.density, dc = ORBITA3D.densityCounts();
    $$("#densitySeg .seg-b").forEach(function (b) {
      var n = +b.dataset.density;
      b.classList.toggle("active", n === lvl);
      var badge = b.querySelector(".seg-n");
      if (badge) badge.textContent = fmtNum(dc[n] || 0);
    });
  }

  /* ================= pass prediction UI ================= */
  var PASS_CITIES = [], SITE = null, passTmr = 0;

  function loadCities() {
    if (PASS_CITIES.length) return Promise.resolve(PASS_CITIES);
    return fetch("data/cities.json?v=1").then(function (r) { return r.json(); })
      .then(function (d) { PASS_CITIES = d; return d; }).catch(function () { return []; });
  }

  function compass(deg) {
    var k = ["n_n", "n_ne", "n_e", "n_se", "n_s", "n_sw", "n_w", "n_nw"];
    return t(k[Math.round(((deg % 360) + 360) % 360 / 45) % 8]);
  }
  function dayLabel(ms) {
    var d = new Date(ms), n = new Date();
    var a = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var b = new Date(n.getFullYear(), n.getMonth(), n.getDate());
    var diff = Math.round((a - b) / 86400000);
    if (diff === 0) return t("today");
    if (diff === 1) return t("tomorrow");
    var locale = LANG === "fa" ? "fa-IR-u-ca-gregory" : LANG === "ar" ? "ar-u-ca-gregory-nu-latn" : "en-GB";
    return d.toLocaleDateString(locale, { day: "numeric", month: "short" });
  }
  function clockOf(ms) {
    var d = new Date(ms);
    var s = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    return LANG === "fa" ? s.replace(/[0-9]/g, function (c) { return "۰۱۲۳۴۵۶۷۸۹"[+c]; }) : s;
  }
  function durText(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return m ? fmtNum(m) + " " + t("p_min") + (s ? " " + fmtNum(s) + " " + t("p_sec") : "")
             : fmtNum(s) + " " + t("p_sec");
  }

  function renderCityList(q) {
    var box = $("#cityList");
    if (!box) return;
    q = (q || "").trim().toLowerCase();
    var hits = PASS_CITIES.filter(function (c) {
      if (!q) return false;
      return c[0].indexOf(q) > -1 || c[1].toLowerCase().indexOf(q) > -1 ||
             c[2].indexOf(q) > -1 || c[3].toLowerCase().indexOf(q) > -1;
    }).slice(0, 40);
    if (!hits.length) { box.classList.remove("open"); box.innerHTML = ""; return; }
    box.innerHTML = hits.map(function (c, i) {
      return '<div class="ci" data-i="' + PASS_CITIES.indexOf(c) + '"><b>' + esc(LANG === "fa" ? c[0] : c[1]) +
        "</b><small>" + esc(LANG === "fa" ? c[2] : c[3]) + "</small></div>";
    }).join("");
    box.classList.add("open");
    $$("#cityList .ci").forEach(function (el) {
      el.onclick = function () {
        var c = PASS_CITIES[+el.dataset.i];
        SITE = { name: LANG === "fa" ? c[0] : c[1], lat: c[4], lon: c[5], alt: (c[6] || 0) / 1000 };
        $("#cityInput").value = SITE.name;
        box.classList.remove("open");
        runPasses();
      };
    });
  }

  function renderPasses(list, total) {
    var box = $("#passBody");
    if (!box) return;
    var onlyVis = $("#tgVisible").checked;
    if (!list.length) {
      box.innerHTML = '<div class="pass-empty">' + t(onlyVis ? "pass_none_vis" : "pass_none") + "</div>";
      return;
    }
    var h = list.slice(0, 60).map(function (p, i) {
      var col = "#" + (ORBITA3D.classColors[p.cls] || 0xffffff).toString(16).padStart(6, "0");
      var w = Math.max(6, Math.min(100, Math.round(p.maxEl / 90 * 100)));
      return '<div class="pcard" data-id="' + p.id + '" style="--pc:' + col + '">' +
        '<div class="p1"><b><bdi>' + esc(LANG === "fa" ? p.fa : p.en) + "</bdi></b>" +
        (p.visible ? '<span class="eye">' + t("eye") + "</span>" : "") + "</div>" +
        '<div class="p2">' +
        "<span>" + dayLabel(p.rise) + " <b>" + clockOf(p.rise) + "</b></span>" +
        "<span>" + t("p_dur") + " <b>" + durText(p.dur) + "</b></span>" +
        "<span>" + t("p_max") + " <b>" + fmtNum(Math.round(p.maxEl)) + "°</b></span>" +
        "<span>" + compass(p.azRise) + " ← " + compass(p.azSet) + "</span>" +
        "<span>" + t("p_rng") + " <b>" + fmtNum(Math.round(p.range)) + (LANG === "fa" ? " کیلومتر" : " km") + "</b></span>" +
        '</div><div class="bar"><i style="width:' + w + '%"></i></div></div>';
    }).join("");
    h += '<div class="pass-note">' + t("pass_note") + "</div>";
    box.innerHTML = h;
    $$("#passBody .pcard").forEach(function (el) {
      el.onclick = function () { ORBITA3D.selectById(+el.dataset.id); };
    });
    var w = $("#passWhere");
    if (w) {
      w.innerHTML = "<b>" + fmtNum(list.length) + "</b> " + t("pass_found") +
        " · " + t("pass_of") + " <b>" + fmtNum(ORBITA3D.featuredCount()) + "</b> " + t("pass_sats");
    }
  }

  function runPasses() {
    if (!SITE || !window.ORBITA3D || !ORBITA3D.ready()) return;
    var box = $("#passBody");
    box.innerHTML = '<div class="pass-empty">' + t("pass_calc") + "</div>";
    var where = $("#passWhere");
    if (where) {
      where.innerHTML = "<b>" + esc(SITE.name) + "</b> · " +
        fmtNum(Math.abs(SITE.lat).toFixed(2)) + "° " + (SITE.lat >= 0 ? t("n_n") : t("n_s")) + " · " +
        fmtNum(Math.abs(SITE.lon).toFixed(2)) + "° " + (SITE.lon >= 0 ? t("n_e") : t("n_w"));
    }
    clearTimeout(passTmr);
    passTmr = setTimeout(function () {
      var hours = +($("#passHours") || {}).value || 24;
      var all;
      try {
        all = ORBITA3D.predictPasses({ lat: SITE.lat, lon: SITE.lon, alt: SITE.alt || 0, hours: hours, minEl: 10 });
      } catch (e) { all = []; }
      var onlyVis = $("#tgVisible").checked;
      renderPasses(onlyVis ? all.filter(function (p) { return p.visible; }) : all, all.length);
    }, 40);
  }

  function initPassUI() {
    loadCities();
    on("#passBtn", "click", function () {
      var pn = $("#passPanel");
      var open = pn.classList.toggle("open");
      $("#passBtn").classList.toggle("on", open);
      if (open) { loadCities().then(function () { $("#cityInput").focus(); }); }
    });
    on("#passClose", "click", function () {
      $("#passPanel").classList.remove("open");
      $("#passBtn").classList.remove("on");
    });
    var ci = $("#cityInput"), ctm = 0;
    if (ci) {
      ci.oninput = function () {
        clearTimeout(ctm);
        var v = ci.value;
        ctm = setTimeout(function () { loadCities().then(function () { renderCityList(v); }); }, 130);
      };
      ci.onblur = function () { setTimeout(function () { $("#cityList").classList.remove("open"); }, 180); };
    }
    on("#geoBtn", "click", function () {
      if (!navigator.geolocation) { alert(t("geo_err")); return; }
      navigator.geolocation.getCurrentPosition(function (pos) {
        SITE = { name: t("my_loc"), lat: pos.coords.latitude, lon: pos.coords.longitude,
                 alt: (pos.coords.altitude || 0) / 1000 };
        $("#cityInput").value = SITE.name;
        runPasses();
      }, function () { alert(t("geo_err")); }, { timeout: 8000, maximumAge: 600000 });
    });
    on("#tgVisible", "change", runPasses);
    on("#passHours", "change", runPasses);
  }

  function buildOrbLegend() {
    var box = $("#orbLegend");
    if (!box || !window.ORBITA3D || !ORBITA3D.ready()) return;
    var st = ORBITA3D.stats(), keys = ["leo", "sso", "meo", "geo", "heo"], h = "";
    keys.forEach(function (k) {
      var col = "#" + ORBITA3D.classColors[k].toString(16).padStart(6, "0");
      var nm = LANG === "fa" ? ORBITA3D.classFa[k] : ORBITA3D.classEn[k];
      var off = ORBITA3D.filters.cls[k] ? "" : " off";
      h += '<div class="lg-row' + off + '" data-cls="' + k + '">' +
        '<i class="lg-dot" style="background:' + col + ';color:' + col + '"></i>' +
        "<span>" + nm + "</span><span class=\"lg-n\">" + fmtNum(st[k] || 0) + "</span></div>";
    });
    box.innerHTML = h;
    $$("#orbLegend .lg-row").forEach(function (r) {
      r.onclick = function () {
        var k = r.dataset.cls;
        ORBITA3D.filters.cls[k] = !ORBITA3D.filters.cls[k];
        r.classList.toggle("off", !ORBITA3D.filters.cls[k]);
        ORBITA3D.applyFilters();
      };
    });
  }

  function fmtNum(n) {
    var locale = LANG === "fa" ? "fa-IR" : LANG === "ar" ? "ar-u-nu-latn" : "en-US";
    return Number(n).toLocaleString(locale);
  }

  function bootOrbit() {
    if (orbBooted) { ORBITA3D.start(); setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 60); return; }
    orbBooted = true;
    if (typeof THREE === "undefined" || typeof satellite === "undefined") {
      $("#globeLoading").innerHTML = "<span>کتابخانهٔ سه‌بعدی بارگذاری نشد / 3D library failed to load</span>";
      return;
    }
    ORBITA3D.start();
    Promise.all([
      fetch("data/sats.json?v=1").then(function (r) { return r.json(); }),
      fetch("data/sat_featured.json?v=2").then(function (r) { return r.json(); })
    ]).then(function (res) {
      ORBITA3D.load(res[0], res[1]);
      buildOrbLegend();
      syncDensityUI();
      $("#globeLoading").classList.add("hidden");
    }).catch(function (e) {
      $("#globeLoading").innerHTML = "<span>خطا در بارگذاری دادهٔ ماهواره‌ها: " + esc(String(e)) + "</span>";
    });

    var si = $("#satSearch"), tmr = 0;
    if (si) si.oninput = function () { clearTimeout(tmr); tmr = setTimeout(function () { ORBITA3D.applyFilters(); }, 220); };
    $$("#densitySeg .seg-b").forEach(function (b) {
      b.onclick = function () {
        ORBITA3D.setDensity(+b.dataset.density);
        syncDensityUI();
        buildOrbLegend();
      };
    });
    ORBITA3D.onDensityChange = function () { syncDensityUI(); buildOrbLegend(); };
    initPassUI();
    on("#satClose", "click", function () { ORBITA3D.clearSelection(); });
  }

  window.renderAgencyDetail = renderAgencyDetail;
  window.renderPropulsionDetail = renderPropulsionDetail;
  window.openDetail = openDetail;

  /* ================= boot: local map first, core data in parallel, optional data on demand ================= */
  var LAYER_STATE = { sites: "idle", recoveries: "idle" };
  var LAYER_PROMISES = Object.create(null);
  var mapUIRefreshFrame = null;
  function refreshMapUI() {
    // Merge simultaneous layer completions into one DOM and GeoJSON update.
    if (window.RASPEHR_PROFILE_EMBEDDED || mapUIRefreshFrame !== null) return;
    mapUIRefreshFrame = requestAnimationFrame(function () {
      mapUIRefreshFrame = null;
      buildLayerBar(); renderMarkers(); renderList();
    });
  }
  function loadLayer(key, url, assign, after) {
    if (LAYER_STATE[key] === "ready") return Promise.resolve(true);
    if (LAYER_PROMISES[key]) return LAYER_PROMISES[key];
    LAYER_STATE[key] = "loading";
    if (key === "sites") updateLayerChipStatus("site");
    if (key === "recoveries") updateLayerChipStatus("recovery");
    var request = fetch(url)
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) {
        assign(j);
        LAYER_STATE[key] = "ready";
        LAYER_PROMISES[key] = null;
        (after || refreshMapUI)();
        return true;
      })
      .catch(function (e) {
        console.warn("layer " + key + ":", e);
        LAYER_STATE[key] = "error";
        LAYER_PROMISES[key] = null;
        if (key === "sites") updateLayerChipStatus("site");
        if (key === "recoveries") updateLayerChipStatus("recovery");
        setTimeout(function () { if (LAYER_STATE[key] === "error") BOOT_LOADERS[key](); }, 6000);
        return false;
      });
    LAYER_PROMISES[key] = request;
    return request;
  }
  // S3: consolidate company identities, retaining a complete dossier for each loaded role.
  // A legal entity may appear in more than one source category; map pins remain unique by id.
  function mergeCompanyCategoryRows(rows, sourceCategory) {
    var merged = (DATA.companies || []).slice(), indices = Object.create(null);
    merged.forEach(function (c, i) { if (c && c.id != null) indices[String(c.id)] = i; });
    rows.forEach(function (c) {
      if (!c || c.id == null || c.alias_of_id) return;
      var key = String(c.id), index = indices[key];
      var category = sourceCategory || c.cat || '';
      if (index === undefined) {
        var first = Object.assign({}, c);
        if (!first.__orbita_fast_summary && category) first.__raspehr_source_category = category;
        indices[key] = merged.length;
        merged.push(first);
        return;
      }
      var prior = merged[index];
      var priorIsSummary = !!prior.__orbita_fast_summary;
      var nextIsSummary = !!c.__orbita_fast_summary;
      // A summary must never replace full record content, even after an async race.
      var replacePrimary = (priorIsSummary && !nextIsSummary) ||
        (!priorIsSummary && !nextIsSummary && category === c.cat && prior.__raspehr_source_category !== prior.cat);
      var canonical = replacePrimary ? Object.assign({}, c) : Object.assign({}, prior);
      var secondary = [];
      [prior.cat].concat(prior.secondary_categories || [], c.cat, c.secondary_categories || []).forEach(function (role) {
        if (typeof role === 'string' && role && role !== canonical.cat && secondary.indexOf(role) < 0) secondary.push(role);
      });
      canonical.secondary_categories = secondary;
      var roleRecords = Object.assign({}, prior.__raspehr_role_records || {});
      if (!priorIsSummary && prior.__raspehr_source_category && !roleRecords[prior.__raspehr_source_category])
        roleRecords[prior.__raspehr_source_category] = prior;
      if (!nextIsSummary && category) roleRecords[category] = c;
      if (Object.keys(roleRecords).length > 1) canonical.__raspehr_role_records = roleRecords;
      if (!nextIsSummary && replacePrimary) canonical.__raspehr_source_category = category;
      else if (prior.__raspehr_source_category) canonical.__raspehr_source_category = prior.__raspehr_source_category;
      merged[index] = canonical;
    });
    DATA.companies = merged;
  }
  function loadCompanyCategorySummary(category) {
    var file = COMPANY_MAP_SUMMARY_FILES[category];
    if (!file) return loadCompanyCategory(category);
    if (COMPANY_CATEGORY_FULL_READY[category]) return Promise.resolve(true);
    if (COMPANY_MAP_SUMMARY_PROMISES[category]) return COMPANY_MAP_SUMMARY_PROMISES[category];
    COMPANY_CATEGORY_STATE[category] = "loading";
    updateLayerChipStatus(category);
    var request = fetch(file + "?v=" + (window.ORBITA_COMPANIES_V || window.ORBITA_V || "1"))
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (rows) {
        if (!Array.isArray(rows)) throw new Error("Invalid map summary");
        // A rapid click can initiate a full dossier request before this one ends.
        // Never downgrade complete records when that happens.
        if (!COMPANY_CATEGORY_FULL_READY[category]) mergeCompanyCategoryRows(rows, category);
        COMPANY_CATEGORY_STATE[category] = "ready";
        updateLayerChipStatus(category);
        refreshMapUI();
        return true;
      })
      .catch(function (error) {
        console.warn("map summary " + category + ":", error);
        // Older deployments without summary files remain fully functional.
        return loadCompanyCategory(category);
      })
      .finally(function () { COMPANY_MAP_SUMMARY_PROMISES[category] = null; });
    COMPANY_MAP_SUMMARY_PROMISES[category] = request;
    return request;
  }
  // v73: a military base that sits on a launch site is shown INSIDE that launch site's profile (tab + "military" label), not as a second pin.
  window.KEYBAN_MIL_BASE_BY_SITE = window.KEYBAN_MIL_BASE_BY_SITE || {};
  window.KEYBAN_MIL_BASE_BY_ID = window.KEYBAN_MIL_BASE_BY_ID || {};
  function splitMilitaryBases(rows) {
    return rows.filter(function (r) {
      if (r && r.mil_kind === "base" && r.site_id) {
        window.KEYBAN_MIL_BASE_BY_SITE[r.site_id] = r; window.KEYBAN_MIL_BASE_BY_ID[r.id] = r.site_id;
        return false;
      }
      return true;
    });
  }
  function loadCompanyCategory(category, lowPriority) {
    if (!COMPANY_CATEGORY_FILES[category]) return Promise.resolve(false);
    // 'ready' might refer to the map summary; opening details must still fetch
    // the full category once, without performing duplicate requests.
    if (COMPANY_CATEGORY_FULL_READY[category]) return Promise.resolve(true);
    if (COMPANY_CATEGORY_PROMISES[category]) return COMPANY_CATEGORY_PROMISES[category];
    COMPANY_CATEGORY_STATE[category] = "loading";
    updateLayerChipStatus(category);
    var url = COMPANY_CATEGORY_FILES[category] + "?v=" + ((category === "launch" || category === "propulsion") ? (window.ORBITA_COMPANIES_V || window.ORBITA_V || "1") : (window.ORBITA_V || "1"));
    // Background warm-up fetches are hinted as low priority so a user opening a dossier
    // right after page load is never starved of bandwidth by our own idle prefetching.
    var fetchOptions = lowPriority ? { priority: "low" } : undefined;
    var request = fetch(url, fetchOptions)
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (rows) {
        if (!Array.isArray(rows)) throw new Error("Invalid company category data");
        if (category === "military") rows = splitMilitaryBases(rows);
        mergeCompanyCategoryRows(rows, category);
        COMPANY_CATEGORY_FULL_READY[category] = true;
        COMPANY_CATEGORY_STATE[category] = "ready";
        COMPANY_CATEGORY_PROMISES[category] = null;
        refreshMapUI();
        return true;
      })
      .catch(function (e) {
        console.warn("company category " + category + ":", e);
        COMPANY_CATEGORY_STATE[category] = "error";
        COMPANY_CATEGORY_PROMISES[category] = null;
        updateLayerChipStatus(category);
        return false;
      });
    COMPANY_CATEGORY_PROMISES[category] = request;
    return request;
  }
  function ensureMapCategoryLoaded(category) {
    if (COMPANY_CATEGORY_FILES[category]) return loadCompanyCategory(category);
    if (category === "site") return BOOT_LOADERS.sites();
    if (category === "recovery") return BOOT_LOADERS.recoveries();
    return Promise.resolve(true);
  }
  var countryProfileFastData = null;
  var countryProfileFastPromise = null;
  var countryProfileFallbackReady = false;
  var countryProfileFallbackResolved = false;
  function loadCountryProfileFastData() {
    if (countryProfileFastData) return Promise.resolve(true);
    if (countryProfileFastPromise) return countryProfileFastPromise;
    countryProfileFastPromise = fetch('data/country_profile_fast_v1.json?v=20261223-logo-fix')
      .then(function(r) { if (!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(data) {
        if (!data || data.schema_version !== 1 ||
            !Array.isArray(data.companies) || !Array.isArray(data.sites) || !Array.isArray(data.recoveries) ||
            data.companies.length < 300 || data.sites.length < 70 || data.recoveries.length < 15) {
          throw new Error('Invalid country fast-index');
        }
        data.sites = data.sites.filter(function (x) { return !SITE_MERGED[x.id]; });
        countryProfileFastData = data;
        // v73: the fast index predates the military layer -> add a slim projection so country dossiers list those organisations too
        return fetch('data/companies_military.json').then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }).then(function (mil) {
          var keep = ['id','en','fa','ar','country','country_fa','country_ar','country_iso','cat','mil_kind','lat','lon','city','city_fa','city_ar','en_d','fa_d','ar_d','org_type_en','org_type_fa','org_type_ar','logo','logo_data','logo_bg','tier'];
          var have = {}; data.companies.forEach(function (c) { have[c.id] = 1; });
          (mil || []).forEach(function (r) {
            if (!r || !r.id || have[r.id]) return;
            if (r.mil_kind === 'base' && r.site_id) { window.KEYBAN_MIL_BASE_BY_SITE[r.site_id] = r; window.KEYBAN_MIL_BASE_BY_ID[r.id] = r.site_id; return; }
            var o = {}; keep.forEach(function (k) { if (r[k] != null) o[k] = r[k]; });
            o.cat = 'military'; data.companies.push(o);
          });
          return true;
        });
      })
      .catch(function(error) {
        console.warn('[RASPEHR country] fast-index unavailable; using original data:',error);
        return false;
      })
      .finally(function() { countryProfileFastPromise = null; });
    return countryProfileFastPromise;
  }
  function ensureCountryProfileData() {
    return Promise.all([
      BOOT_LOADERS.sites(),
      BOOT_LOADERS.recoveries()
    ].concat(COMPANY_CATEGORY_KEYS.map(loadCompanyCategory))).then(function (results) {
      countryProfileFallbackReady = results.every(Boolean);
      countryProfileFallbackResolved = true;
      return results;
    }).catch(function (error) {
      console.warn('[RASPEHR country] partial fallback data', error);
      countryProfileFallbackResolved = true;
      countryProfileFallbackReady = false;
      return [false];
    });
  }
  // Package A2: Country analytics adapter. All source records are reused from
  // the canonical fast country dossier (fallback: already supported loaders).
  // No new data API, analytics tracker or country rankings are introduced.
  function insightRows() {
    return countryProfileFastData ? countryProfileFastData : {
      companies:canonicalCompanyRecords(),sites:DATA.sites || [],recoveries:DATA.recoveries || []
    };
  }
  function insightCompanyRows(rows) {
    var seen=Object.create(null);
    return rows.filter(function(row){
      if(!row||!row.id||row.alias_of_id||seen[String(row.id)])return false;
      seen[String(row.id)]=true;return true;
    });
  }
  function insightForCountry(country,countryFa) {
    var data=insightRows(), companies=insightCompanyRows(data.companies || [])
      .filter(function(row){return isEntityInCountry(row,country,countryFa);});
    var sites=(data.sites||[]).filter(function(row){return isEntityInCountry(row,country,countryFa);});
    var recoveries=(data.recoveries||[]).filter(function(row){return isEntityInCountry(row,country,countryFa);});
    var counts=Object.create(null);
    COMPANY_CATEGORY_KEYS.forEach(function(k){counts[k]=companies.filter(function(row){return companyBelongsToCategory(row,k);}).length;});
    counts.site=sites.length; counts.recovery=recoveries.length;
    return {total:companies.length+sites.length+recoveries.length,companies:companies.length,
      sites:sites.length,recoveries:recoveries.length,counts:counts,records:{companies:companies,site:sites,recovery:recoveries}};
  }
  function insightCandidates() {
    var data=insightRows(), byCode=Object.create(null);
    var canonical={us:'United States',cn:'China',ru:'Russia',gb:'United Kingdom',ae:'United Arab Emirates',kr:'South Korea',tr:'Turkey',kz:'Kazakhstan',ir:'Iran',il:'Israel'};
    [].concat(data.companies||[],data.sites||[],data.recoveries||[]).forEach(function(row){
      var raw=String(row&&row.country||'').trim();if(!raw)return;
      var enParts=raw.split(/\s*\/\s*/),faParts=String(row.country_fa||'').split(/\s*\/\s*/);
      enParts.forEach(function(part,index){
        var value=part.trim(),lower=value.toLowerCase(),code=FLAG_TABLE_LC[lower]||'';
        if(!value || /^(international|international waters|pacific ocean|african union|europe|other|unknown)$/i.test(value))return;
        if(code==='globe'||code==='eu'||code==='african-union'||code.indexOf('+')>=0)return;
        var id=code||lower,displayName=canonical[code]||value;
        var fa=(faParts.length===enParts.length?faParts[index]:'')||'';
        if(code==='il')fa='فلسطین اشغالی';
        if(!byCode[id])byCode[id]={en:displayName,displayEn:code==='il'?'Occupied Palestine':displayName,fa:fa,code:code};
        if(canonical[code]){byCode[id].en=canonical[code];byCode[id].displayEn=code==='il'?'Occupied Palestine':canonical[code];}
        if(fa && !byCode[id].fa)byCode[id].fa=fa;
      });
    });
    return Object.keys(byCode).map(function(key){return byCode[key];})
      .sort(function(a,b){return a.en.localeCompare(b.en,'en');});
  }
  function clearCountryMapLens(render,restoreSearch) {
    ++countryMapLensSeq;
    countryMapLens=null;
    if (countryMapPriorSearch!==null) {
      var input=document.getElementById('mapSearch');
      if(input && restoreSearch!==false)input.value=countryMapPriorSearch;
      countryMapPriorSearch=null;
    }
    var banner=document.getElementById('raspehrCountryLens');if(banner)banner.remove();
    if(render!==false){clusterMode=null;renderMarkers(true);renderList();}
    // Restore the camera the user had before the country lens zoomed in; otherwise the
    // full unfiltered marker set pops in at the lens's tight framing, which reads as
    // markers jumping/disappearing since most of them sit far outside that viewport.
    if (map && countryMapPriorCamera) {
      var priorCamera = countryMapPriorCamera;
      countryMapPriorCamera = null;
      try { map.flyTo({ center: priorCamera.center, zoom: priorCamera.zoom, duration: 700 }); } catch (e) {}
    } else {
      countryMapPriorCamera = null;
    }
  }
  function showCountryMapLensBanner(lens, count) {
    var old=document.getElementById('raspehrCountryLens');if(old)old.remove();
    var el=document.createElement('div');el.id='raspehrCountryLens';el.className='rcd-lens-banner';
    el.setAttribute('role','status');
    var text=document.createElement('span');text.textContent=(LANG==='en'?'Country map exploration':LANG==='ar'?'استكشاف الدولة على الخريطة':'کاوش کشور روی نقشه')+
      ' · '+lens.display+' · '+layerName(lens.category,false)+' · '+count;
    var back=document.createElement('button');back.type='button';back.textContent=LANG==='en'?'Back to dossier':LANG==='ar'?'العودة إلى الملف':'بازگشت به شناسنامه';
    back.addEventListener('click',function(){var saved=countryMapLens;clearCountryMapLens();if(saved)openDetail({kind:'country',cat:'country',country_en:saved.country,country_fa:saved.countryFa});});
    var close=document.createElement('button');close.type='button';close.className='rcd-lens-close';close.setAttribute('aria-label',LANG==='en'?'Exit exploration':'خروج از کاوش');close.textContent='×';
    close.addEventListener('click',function(){clearCountryMapLens();});
    el.appendChild(text);el.appendChild(back);el.appendChild(close);document.body.appendChild(el);
  }
  function activateCountryMapLens(country,countryFa,display,category) {
    if(!COMPANY_CATEGORY_FILES[category]&&category!=='site'&&category!=='recovery')return Promise.resolve(false);
    if(!country||typeof country!=='string')return Promise.resolve(false);
    if(window.RASPEHR_PROFILE_EMBEDDED){
      try{window.parent.postMessage({channel:'RASPEHR_COUNTRY_A2',type:'focus',country:country,countryFa:countryFa||'',display:display||country,category:category},window.location.origin);return Promise.resolve(true);}
      catch(e){return Promise.resolve(false);}
    }
    var seq=++countryMapLensSeq;
    return Promise.resolve(ensureMapCategoryLoaded(category)).then(function(loaded){
      if(seq!==countryMapLensSeq||loaded===false)return false;
      var input=document.getElementById('mapSearch');
      if(countryMapPriorSearch===null)countryMapPriorSearch=input?input.value:'';
      if(input)input.value='';
      // Remember the camera framing from before this lens zoomed in, so exiting
      // the lens can restore it instead of leaving unrelated world markers to pop
      // into the lens's tight viewport with no transition.
      if(countryMapPriorCamera===null&&map){try{countryMapPriorCamera={center:map.getCenter(),zoom:map.getZoom()};}catch(e){countryMapPriorCamera=null;}}
      countryMapLens={country:country,countryFa:countryFa||'',display:display||country,category:category};
      clusterMode=null;
      var current=filteredPoints();
      renderMarkers(true);renderList();
      showCountryMapLensBanner(countryMapLens,current.length);
      if(map&&current.length){
        var coords=current.map(function(p){return [Number(p.o.lon),Number(p.o.lat)];});
        if(coords.length===1) map.flyTo({center:coords[0],zoom:Math.max(map.getZoom(),5),duration:800});
        else if(window.maplibregl&&window.maplibregl.LngLatBounds){
          var bounds=new window.maplibregl.LngLatBounds();coords.forEach(function(c){bounds.extend(c);});
          map.fitBounds(bounds,{padding:80,maxZoom:6,duration:850});
        }
      }
      // The original dossier remains accessible via the banner, and existing
      // user filters are untouched. Show the existing result list immediately.
      if(window.ORBITA_MEDIA_GALLERY)window.ORBITA_MEDIA_GALLERY.onPanelClose();
      var detail=document.getElementById('detail');if(detail)detail.classList.remove('open');
      openSide(false);
      return true;
    }).catch(function(error){console.warn('[RASPEHR A2] map focus:',error);return false;});
  }
  window.RaspehrCountryInsightsAdapter={
    load:function(){return loadCountryProfileFastData().then(function(ok){
      if(ok)return true;
      return ensureCountryProfileData().then(function(){return countryProfileFallbackReady;});
    });},
    countries:function(){return insightCandidates();},
    stats:function(country,countryFa){return insightForCountry(country,countryFa);},
    source:function(){return countryProfileFastData ? 'data/country_profile_fast_v1.json' : 'فایل‌های داده دسته‌بندی‌شده کی‌بان (fallback)';},
    records:function(country,countryFa,category){
      var d=insightForCountry(country,countryFa),rows=category==='site'||category==='recovery'?d.records[category]:
        d.records.companies.filter(function(row){return companyBelongsToCategory(row,category);});
      return (rows||[]).map(function(row){return {
        id:String(row.id||''),kind:category==='site'||category==='recovery'?category:'company',category:category,
        name:LANG==='fa'?(row.fa||row.en||row.id):LANG==='ar'?(row.ar||row.en||row.fa||row.id):(row.en||row.fa||row.id),
        city:LANG==='fa'?(row.city_fa||row.city||''):(row.city||row.city_fa||''),
        website:(typeof row.site==='string' && /^https?:\/\//i.test(row.site))?row.site:'',
        hasCoords:row.lat!=null&&row.lon!=null&&Number.isFinite(Number(row.lat))&&Number.isFinite(Number(row.lon))
      };});
    },
    openEntity:function(id,kind){if(typeof window.openDetailById==='function')window.openDetailById(id,kind);},
    focus:activateCountryMapLens,
    clearFocus:clearCountryMapLens,
    hasFocus:function(){return !!countryMapLens;}
  };
  // v73: merged launch-site records (child pad -> parent site). The data bot may re-create the child, so the merge is applied at load time.
  var SITE_MERGED = { lc36: "ccsfs", ksc39a: "ccsfs", ksc39b: "ccsfs", pad0a: "wallops" };
  window.KEYBAN_SITE_MERGED = SITE_MERGED;
  function canonSite(id) { return SITE_MERGED[id] || id; }
  window.keybanCanonSite = canonSite;
  function mergeSiteRecords(list) {
    Object.keys(SITE_MERGED).forEach(function (cid) {
      var ci = -1, pi = -1;
      list.forEach(function (x, i) { if (x.id === cid) ci = i; else if (x.id === SITE_MERGED[cid]) pi = i; });
      if (ci < 0) return;
      var c = list[ci], par = pi >= 0 ? list[pi] : null;
      if (par) {
        var pads = String(par.pads || "").split(/\s*,\s*/).filter(Boolean);
        String(c.pads || "").split(/\s*,\s*/).filter(Boolean).forEach(function (n) { if (pads.indexOf(n) < 0) pads.push(n); });
        par.pads = pads.join(", ");
        var rk = (par.rockets || []).slice();
        (c.rockets || []).forEach(function (r) { if (rk.indexOf(r) < 0) rk.push(r); });
        par.rockets = rk;
        if (Array.isArray(par.launches) && Array.isArray(c.launches)) {
          var seen = {}; par.launches.forEach(function (l) { seen[(l.date || "") + "|" + (l.rocket || "")] = 1; });
          c.launches.forEach(function (l) { var k = (l.date || "") + "|" + (l.rocket || ""); if (!seen[k]) { par.launches.push(l); seen[k] = 1; } });
        }
        par.merged_from = (par.merged_from || []).concat([cid]);
      }
      list.splice(ci, 1);
    });
  }
  var BOOT_LOADERS = {
    sites: function () {
      // v70: extra launch sites + pad-level coordinates live in separate files the data bot never rewrites
      var jj = function (u) { return fetch(u).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
      var extraP = Promise.all([jj("data/sites_extra_v70.json?_t=20261225-v70"), jj("data/spaceports_v2/coords.json?_t=20261225-v70")]);
      return extraP.then(function (ex) {
        var extra = ex[0] || [], CO = ex[1] || {};
        return loadLayer("sites", "data/sites.json?v=" + (window.ORBITA_V || "1") + "-v259-stats", function (j) {
          var ids = {}; (j || []).forEach(function (x) { ids[x.id] = 1; });
          DATA.sites = (j || []).concat(extra.filter(function (x) { return x && x.id && !ids[x.id]; }));
          // v73: pads that are part of a larger site are folded into it (one pin, one profile)
          mergeSiteRecords(DATA.sites);
          DATA.sites.forEach(function (x) {
            var c = CO[x.id]; if (!c || c.lat == null || x.coordinates_precision === "operator_published_pad_coordinates") return;
            var dl = (c.lat - x.lat) * 111, dn = (c.lon - x.lon) * 111 * Math.cos(x.lat * Math.PI / 180);
            if (Math.sqrt(dl * dl + dn * dn) > 80) return;   // sanity: never move a pin more than 80 km
            x.lat_before_v70 = x.lat; x.lon_before_v70 = x.lon;
            x.lat = c.lat; x.lon = c.lon; x.coordinates_precision = "pad_" + c.prec; x.coordinate_role = "primary_pad"; x.coordinate_pad_name = c.primary; x.coordinate_source = c.src;
          });
        });
      });
    },
    recoveries: function () {
      return fetch("data/recovery_extra_v71.json?_t=20261226-v71").then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }).then(function (extra) { return loadLayer("recoveries", "data/recovery_sites.json", function (j) {
        var base = j && Array.isArray(j.sites) ? j.sites : [], have = {}; base.forEach(function (x) { have[x.id] = 1; });
        DATA.recoveries = base.concat((extra || []).filter(function (x) { return x && !have[x.id]; })).filter(validRecoverySite);
        if (UPL.data) renderNextLandingAnnouncement();
      }); });
    },
    companies: function () {
      return Promise.all(COMPANY_CATEGORY_KEYS.map(loadCompanyCategory));
    }
  };
  window.retryLayer = function (k) {
    if (k === "companies") return BOOT_LOADERS.companies();
    if (COMPANY_CATEGORY_FILES[k]) return loadCompanyCategory(k);
    if (BOOT_LOADERS[k]) return BOOT_LOADERS[k]();
  };
  // The 3D parent may send the already-fetched canonical row. Hydrate only that
  // row; do not mark its whole category/layer as loaded. Related records still
  // use the original lazy loaders when a visitor follows a cross-link.
  window.RASPEHR_PROFILE_HYDRATE_RECORD = function (kind, category, row) {
    if (!window.RASPEHR_PROFILE_EMBEDDED || !row || typeof row !== "object" || row.id == null) return false;
    var id = String(row.id);
    if (!id || id.length > 180) return false;
    if (kind === "company") {
      if (!COMPANY_CATEGORY_FILES[category]) return false;
      var belongs = row.cat === category || (Array.isArray(row.secondary_categories) && row.secondary_categories.indexOf(category) >= 0);
      if (!belongs) return false;
      var companyIndex = (DATA.companies || []).findIndex(function (item) { return item && String(item.id) === id; });
      if (companyIndex >= 0) DATA.companies[companyIndex] = row;
      else DATA.companies.push(row);
      return true;
    }
    if (kind === "site") {
      DATA.sites = (DATA.sites || []).filter(function (item) { return item && String(item.id) !== id; });
      DATA.sites.push(row);
      return true;
    }
    if (kind === "recovery") {
      DATA.recoveries = (DATA.recoveries || []).filter(function (item) { return item && String(item.id) !== id; });
      DATA.recoveries.push(row);
      return true;
    }
    return false;
  };
  // Stage 05 adapter lives inside the existing app closure, with access to the
  // real MapLibre map, layer filters and canonical dossier renderer.
  if (!window.RASPEHR_PROFILE_EMBEDDED) window.RaspehrStage5MapAdapter = {
    getState: function () {
      var c = map && map.getCenter ? map.getCenter() : {lat:25,lng:20};
      var raw = {
        camera:{lat:c.lat,lon:c.lng,zoom:map && map.getZoom ? map.getZoom():1.9},
        query:($("#mapSearch") || {}).value || '',country:selectedCountryName,
        categories:Object.keys(filters).filter(function (key) {return !!filters[key];}),
        profile:$("#detail") && $("#detail").classList.contains('open') ? raspehrStage5LastDetail : null
      };
      return window.RaspehrStage5State.normalize(raw);
    },
    applyState: function (state) {
      var s=window.RaspehrStage5State.normalize(state);
      var patch={};Object.keys(DEFAULT_MAP_FILTERS).forEach(function (key) {patch[key]=s.categories.indexOf(key)!==-1;});
      setLayerFilters(patch);
      var search=$("#mapSearch");if(search){search.value=s.query;clusterMode=null;renderMarkers();renderList();}
      setSelectedCountry(s.country);
      if(map && map.jumpTo){map.jumpTo({center:[s.camera.lon,s.camera.lat],zoom:s.camera.zoom});}
      var panel=$("#detail");
      if(!s.profile){if(panel)panel.classList.remove('open');raspehrStage5LastDetail=null;
        if(window.ORBITA_MEDIA_GALLERY)window.ORBITA_MEDIA_GALLERY.onPanelClose();return Promise.resolve(true);}
      var p=s.profile;
      if(p.kind==='country'){
        openDetail({kind:'country',cat:'country',country_en:p.id,country_fa:p.id});
        return Promise.resolve(true);
      }
      var layer=p.kind==='company'?p.category:(p.kind==='site'?'sites':'recoveries');
      return Promise.resolve(window.retryLayer(layer)).then(function(ok){
        if(!ok)return false;
        var rows=p.kind==='company'?DATA.companies:(p.kind==='site'?DATA.sites:DATA.recoveries);
        var row=(rows||[]).find(function(r){return r && String(r.id)===p.id;});
        if(!row)return false;
        openDetail({kind:p.kind,cat:p.kind==='company'?(row.cat||p.category):p.kind,o:row});
        return true;
      }).catch(function(e){console.warn('[Stage5] profile sync',e);return false;});
    }
  };
  applyI18n();
  initLogoZoom();
  if (!window.RASPEHR_PROFILE_EMBEDDED) {
    initLayerPanelControls();
    // The original 2D app follows its unmodified boot path.
    initMap(); buildLayerBar(); renderList();
    var initialMapLoads = [];
    if (filters.site) initialMapLoads.push(BOOT_LOADERS.sites());
    if (filters.recovery) initialMapLoads.push(BOOT_LOADERS.recoveries());
    COMPANY_CATEGORY_KEYS.forEach(function (category) {
      if (filters[category]) initialMapLoads.push(loadCompanyCategorySummary(category));
    });
    Promise.all(initialMapLoads).then(function () {
      splashInitialLayersReady = true;
      if (window.performance && performance.mark) performance.mark("keyban-initial-data-ready");
      maybeReleaseSplash();
      // Dossiers and other categories retain their existing on-demand loaders.
      // Do not download all full categories while the user is using the map.
      var backgroundAttempts=0;
      var launchBackground = function () {
        if (map && (!splashReleased || (map.isMoving && map.isMoving())) && ++backgroundAttempts<20) { setTimeout(launchBackground, 1500); return; }
        var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 900); };
        idle(function () { loadNextLaunch(); loadSiteUpcomingData(); }, { timeout: 5000 });
      };
      setTimeout(launchBackground, 1500);
    });
  } else {
    // The dossier iframe renders the *same* original profiles and media, but
    // intentionally skips map controls, a second map renderer, and live API polling.
    // Static upcoming snapshots remain available to the site/recovery dossier tabs.
    loadSiteUpcomingData();
  }
})();
