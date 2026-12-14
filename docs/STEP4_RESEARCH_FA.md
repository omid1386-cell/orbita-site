# گام چهارم رسپهر: ممیزی پوشش ۱۴ لایه | 2026-12-14

## هدف و حدود
این بسته یک ممیزی مستند و صف بررسی سردبیری است، **نه بسته آماده افزودن نشانگر و نه نسخه منتشرشده**. مبنا آرشیو پنج‌پارته قدیمی (نه آخرین GitHub) است. نتایج فقدان یک بازیگر در نسخه آنلاین را اثبات نمی‌کنند. داده‌های اصلی در این گام تغییر نکرده‌اند.

### آمار واقعی مبنا
- ۳۶۴ شناسنامه شرکت/سازمان در `data/companies.json`؛ ۷۹ پایگاه پرتاب؛ ۲۰ محل بازیابی؛ جمعاً **۴۶۳ رکورد جغرافیایی**.
- **۱۴** لایه بررسی‌شده؛ **14** نامزد پژوهشی برای احتمال افزودن؛ **8** مورد بازبینی رکورد موجود.
- کنترل همه فایل‌های JSON در ریشه دادهٔ مبنا (به‌جز فایل پژوهشی افزودهٔ آزمایشی): بدون تغییر. در خود `data/` ممکن است فایل اضافه پژوهشی باشد؛ فهرست هش خروجی فقط فایل‌های نسخه مبنا را دربرمی‌گیرد.
- **6** شناسه بین فایل‌های تخصصی `companies_*` تکرار شده است. اینها لزوماً تکرار نمایش نقشه نیستند؛ در master شناسه تکراری نیست.

## پوشش به‌تفکیک لایه
| لایه | تعداد در آرشیو | نامزد جدید | بازبینی موجود |
|---|---:|---:|---:|
| پایگاه‌های پرتاب (`launch_sites`) | 79 | 1 | 0 |
| مناطق فرود و بازیابی (`recovery_sites`) | 20 | 0 | 1 |
| سازمان‌ها و نهادهای فضایی (`agency`) | 96 | 0 | 1 |
| شرکت‌ها و ارائه‌دهندگان پرتاب (`launch`) | 68 | 1 | 0 |
| سازندگان سامانه‌های پیشرانش (`propulsion`) | 65 | 0 | 1 |
| سازندگان ماهواره و سامانه‌های فضایی (`satmaker`) | 37 | 1 | 1 |
| قطعات و زیرسامانه‌های ماهواره (`components`) | 17 | 4 | 0 |
| ایستگاه‌های زمینی (`ground_station`) | 39 | 0 | 1 |
| خدمات و شبکه‌های زمینی (`ground_services`) | 12 | 0 | 1 |
| خدمات در مدار (`inspace_services`) | 4 | 3 | 0 |
| مراکز کنترل مأموریت (`mission_control`) | 15 | 1 | 1 |
| سازندگان محموله‌های ماهواره‌ای (`payloads`) | 2 | 1 | 1 |
| مراکز آزمون فضایی (`test_facility`) | 4 | 1 | 0 |
| دانشگاه‌ها و آزمایشگاه‌های فضایی (`university_space`) | 5 | 1 | 0 |

## نامزدهای مستند برای پژوهش و افزودن (بدون مختصات ساختگی)
- **Spaceport Nova Scotia** — launch_sites؛ پایگاه تجاری کانادا در استان نوا اسکوشیا؛ در آرشیو ۷۹ پایگاه موجود دیده نشد. در ۲۰۲۶ ساخت جایگاه اختصاصی Isar شروع شده، نه پرتاب عملیاتی تأییدشده. [منبع](https://maritimelaunch.com/)
- **Maritime Launch Services** — launch؛ شرکت بهره‌بردار زیرساخت Spaceport Nova Scotia است؛ تولیدکنندهٔ مستقیم پرتابگر Spectrum نیست. در فهرست شرکت‌های پرتاب آرشیو وجود ندارد. [منبع](https://www.maritimelaunch.com/news/isar-aerospace-partners-maritime-launch-services-orbital-launch-readiness-nova-scotia)
- **Open Cosmos** — satmaker؛ طراح، سازنده و بهره‌بردار ماهواره‌ها، با خدمت مأموریت یکپارچه OpenOrbit؛ در ۳۷ سازنده ماهواره آرشیو وجود ندارد. [منبع](https://www.open-cosmos.com/about)
- **AZUR SPACE Solar Power GmbH** — components؛ سازنده سلول خورشیدی و مجموعه‌های CIC/SCA فضایی؛ در ۱۷ سازنده قطعه آرشیو دیده نمی‌شود. [منبع](https://www.azurspace.com/en/products/space-products/)
- **Sodern** — components؛ تأمین‌کننده حسگرهای ستاره‌ای Auriga و سایر حسگرهای فضایی؛ نام در فهرست نام شرکت‌های آرشیوی نیست. [منبع](https://sodern.com/en/categories/star-trackers)
- **Dcubed** — components؛ سازنده مکانیزم‌های بازکردن و رهاسازی قطعات فضایی و سازه‌های بازشونده. [منبع](https://dcubed.space/products/)
- **Jena-Optronik** — components؛ سازنده حسگرهای ستاره‌ای ASTRO APS؛ لازم است از نام محصولات و کاربردهای رسمی استفاده شود. [منبع](https://www.jena-optronik.de/products/star-sensors/astro-aps.html)
- **ClearSpace** — inspace_services؛ ارائه‌دهنده خدمات و مأموریت‌های سرویس‌دهی در مدار و حذف زباله فضایی؛ در چهار پرونده این لایه دیده نمی‌شود. [منبع](https://clearspace.today/about)
- **Orbit Fab** — inspace_services؛ توسعه رابط سوخت‌گیری RAFTI و معماری سوخت‌رسانی در مدار؛ خدمات آینده با فعالیت انجام‌شده خلط نشود. [منبع](https://www.orbitfab.com/news/orbit-fab-unveils-raven-shuttle-nest-depot-for-in-space-refueling-network/)
- **Starfish Space** — inspace_services؛ توسعه فضاپیمای خدماتی Otter برای اتصال/خدمات‌رسانی در مدار، با قراردادها و مأموریت‌های آینده. [منبع](https://www.starfishspace.com/press-release/starfish-spaces-first-otter-is-going-to-space/)
- **EUMETSAT Mission Control Centre** — mission_control؛ در دارمشتات مسئول هدایت و کنترل منظومه‌های هواشناسی EUMETSAT است؛ خود EUMETSAT به‌عنوان agency در آرشیو وجود دارد. [منبع](https://www.eumetsat.int/ground-segment)
- **Satrec Initiative** — payloads؛ ارائه‌دهنده ماهواره‌ها و محموله‌های الکترواپتیکی رصد زمین؛ ممکن است لایه satmaker نیز برایش مناسب باشد. [منبع](https://www.satreci.com/page/21)
- **Centre Spatial de Liège (CSL)** — test_facility؛ مرکز آزمایش محیطی و کالیبراسیون اپتیکی تجهیزات فضایی وابسته به دانشگاه لیژ. [منبع](https://www.csl.uliege.be/cms/c_10315920/en/csl-space-tests)
- **Cal Poly CubeSat/PolySat Laboratory** — university_space؛ آزمایشگاه دانشگاهی مربوط به توسعه ماهواره‌های کوچک؛ در پنج رکورد دانشگاهی آرشیو دیده نمی‌شود. [منبع](https://ceng.calpoly.edu/aerospace-engineering/academics/lab-facilities/cubesat-polysat-lab)

## پرونده‌های موجود که باید تکمیل/راستی‌آزمایی شوند
- **Dragon Pacific splashdown zone** (`recovery-dragon-pacific`): وجود محل بازیابی فعلی را بررسی کنیم و از ثبت هر نقطه ثابت به‌عنوان محل قطعی هر فرود جلوگیری کنیم. [منبع](https://www.nasa.gov/news-release/nasas-spacex-crew-12-splashes-down-sets-briefing-to-discuss-mission/)
- **UK Space Agency (UKSA, historical; merged into DSIT in 2026)** (`uksa-uk`): رکورد تاریخی بودن و انتقال وظایف در اول آوریل ۲۰۲۶ را می‌گوید؛ وضعیت وزارتخانه مادر ممکن است طی نوامبر ۲۰۲۶ نیز تغییر کرده باشد. [منبع](https://www.gov.uk/government/publications/uk-space-agency-annual-report-and-accounts-2025-2026/uk-space-agency-annual-report-2025-2026)
- **Rocketdyne** (`rocketdyne`): در آرشیو، تفکیک Rocketdyne و L3Harris RS-25 از پیش درج شده است؛ فروش کنترل تجاری در ۴ اوت ۲۰۲۶ نیازمند کنترل پیوستهٔ تاریخ/مالک است. [منبع](https://investors.l3harris.com/news/news-details/2026/L3Harris-Completes-Sale-of-Majority-Stake-in-Commercial-Space-Propulsion-Power-and-Electronics-Businesses-to-AE-Industrial-Partners/default.aspx)
- **ESA New Norcia Deep Space Station** (`orbita-esa-new-norcia`): در متن فعلی هر دو آنتن DSA 1 و DSA 4 موجودند؛ تنها تکمیل وضعیت عملیاتی DSA 4 در ۱ آوریل ۲۰۲۶ و منابع مربوط بررسی شود. [منبع](https://www.esa.int/articles/about-us/directorates/operations/esa-ground-stations/doubling-esa-s-deep-space-capabilities-at-new-norcia-with-deep-space-antenna-4)
- **SSC Space AB** (`raspehr-gs-ssc-space`): خدمات شبکه زمینی در متن اصلی موجود است و اضافه‌کردن «شرکت جدید» تکراری است؛ فقط ارتباط با ایستگاه‌های SSC و خدمات جدید بازبینی شود. [منبع](https://sscspace.com/services/satellite-ground-stations/)
- **Simera Sense** (`simera-sense`): در پرونده‌ اصلی cat=satmaker است، اما متن خود پرونده آن را متخصص محموله اپتیکی معرفی می‌کند؛ تغییر فیزیکی جایگاه رکورد بدون بررسی لازم نیست. [منبع](https://simera-sense.com/)
- **ICEYE** (`iceye`): عدد تقریبی ۸۰ ماهواره پرتاب‌شده در شناسنامه با اعلامیه جدید شرکت در نوامبر ۲۰۲۶ نیاز به بررسی تاریخ مبنا و به‌روزرسانی دارد. [منبع](https://www.iceye.com/newsroom/press-releases/iceye-launches-four-new-satellites-aboard-bandwagon-5-rideshare-mission)
- **ISRO Master Control Facility — Bhopal** (`raspehr-mc-isro-mcf-bhopal`): در رکورد موجود، هر سه فیلد fa_d، en_d و ar_d خالی‌اند؛ سایت ISRO وظایف کنترل ماهواره‌های زمین‌آهنگ و عملیاتی را مشخص کرده است. [منبع](https://www.isro.gov.in/MCF.html)

## هشدارهای مهم
1. نامزد = **تأیید وجود موضوع و نبود تطابق نام کامل در آرشیو ارسالی**؛ نه تأیید نبود در GitHub فعلی و نه مجوز افزودن خودکار.
2. پایگاه در حال توسعه (مثل Spaceport Nova Scotia) با پایگاه عملیاتی یکسان نیست؛ وضعیت و مختصات باید مستقل تأیید شود.
3. در New Norcia، DSA 4 در متن نسخه مبنا از پیش آمده است؛ یافته جدید تکمیل **تاریخ شروع عملیات** است، نه کشف آنتن گم‌شده.
4. Simera Sense با شناسه موجود `simera-sense` ماهیت محموله‌ساز دارد؛ نباید برای آن رکورد و نشانگر دوم ایجاد شود.
5. شرکت مادر، شرکت تابعه، تأمین‌کننده، مشتری، اپراتور پایگاه و پیمانکار، انواع رابطه یکسان نیستند.
6. نبود `photo_url` یا `coordinate_source_url` در یک رکورد به‌تنهایی اثبات نبود عکس در گالری محلی یا نبود مدرک در اسناد مستقل نیست.
7. برای تصاویر ماهواره‌ای، نماهای سه‌بعدی و UX شناسنامه‌ها هیچ کدی در این گام تغییر داده نشده؛ بسته‌های ۱ تا ۳ محفوظ هستند.

## خروجی‌های قابل استفاده
- `data/raspehr_gap_audit_step4.json`: صف کامل نامزدها/بازبینی‌ها/منابع و قواعد پذیرش؛ فقط پژوهشی.
- `docs/STEP4_EDITORIAL_QUEUE.csv`: صف آماده تقسیم وظایف بین پژوهشگران، با نام/لایه/اولویت/لینک.
- `docs/STEP4_LAYER_METRICS.csv`: آمار عینی کیفیت داده به تفکیک ۱۴ لایه.
- `data/raspehr_stage4_source_hashes.json`: هش فایل‌های تاریخ مبنا.
- `tools/step4_readonly_preflight.py`: مقایسه فقط خواندنی روی هر checkout؛ در صورت تغییر فایل مبنا `BLOCKED` برمی‌گرداند؛ هرگز چیزی کپی یا جایگزین نمی‌کند.
- `QA/STEP4_QA_RESULTS.json`: نتایج آزمون.

## مسیر بعدی
مرحله بعد، **پایلوت تصاویر آرشیوی ۲۰۲۴ و ۲۰۲۵ در ۲D** و بررسی حق استفاده، زمان واقعی اخذ تصاویر، امکان انتخاب/مقایسه نسخه‌ها و هزینه است. سپس جابه‌جایی اختیاری از کره 3D به نمای ماهواره‌ای 2D با حفظ موقعیت و امکان بازگشت. در پایان باید همه بسته‌ها با **آخرین checkout GitHub** ادغام ایمن و آزمون سرتاسری شوند؛ بدون انتشار پیش از پایان مراحل.
