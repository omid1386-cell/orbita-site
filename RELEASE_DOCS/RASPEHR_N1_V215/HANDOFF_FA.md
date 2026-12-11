# گزارش گام دوم اولویت اول: پایگاه‌های پرتاب — V2.1.5

**تاریخ:** ۲۰ آذر ۱۴۰۵ / ۱۱ دسامبر ۲۰۲۶

## شرح مأموریت
در ادامه V2.1.4، بررسی ۷۱ پایگاهِ فاقد جزئیات منبع‌دار آغاز شد. در این نوبت **۳۰ پایگاه** با **۴۹ گزاره جدید** از منابع قابل ردیابی تکمیل شدند. **۴۱ پایگاه** برای ادامه ممیزی باقی ماندند. این مرحله را نباید به‌عنوان تکمیل ۷۱ پایگاه گزارش کرد.

## پوشش واقعی
| شاخص | مقدار |
|---|---:|
| کل پایگاه‌ها در بانک رسپهر | ۷۹ |
| پایگاه‌های مرحله V2.1.4 دارای جزئیات منابع‌دار | ۸ |
| پایگاه‌های جدید در V2.1.5 | ۳۰ |
| مجموع دارای جزئیات منابع‌دار | ۳۸ |
| پایگاه‌های فاقد این سطح مستندات | ۴۱ |
| گزاره‌های جدید این مرحله | ۴۹ |
| گزاره‌های قدیمیِ مرحله پیشین | ۱۷ |
| مجموع گزاره‌های مستند تکمیلی | ۶۶ |

## پایگاه‌های این مرحله
`ccsfs`, `starbase`, `kodiak`, `spaceportamerica`, `kwajalein`, `lc36`, `vandenberg-slc6`, `stennis`, `white-sands`, `andoya`, `esrange`, `saxavord`, `sutherland`, `elarenosillo`, `cornwall`, `tanegashima`, `uchinoura`, `kii`, `naro`, `taiki`, `thumba`, `kulasekarapattinam`, `hainan-commercial`, `alcantara`, `bowen`, `arnhem`, `koonibba`, `whalersway`, `woomera`, `jeju`

## روش کیفیت
- هر گزاره جدید با شناسه پایگاه، دسته عملکرد، بلوغ ادعا، URL دقیق منبع، تاریخ بررسی و ترجمه‌های سه زبان نگهداری می‌شود.
- «در دست ساخت»، «برنامه اعلام‌شده»، «کاربری تاریخی» و «مرکز آزمون» به جای فرض آمادگی عملیاتی نشان داده می‌شوند.
- ایستگاه‌های آزمایش و ردیابی مانند استنیس، وایت‌سندز و ججو عمداً با نقش درست خود معرفی شده‌اند.
- فهرست ۷۹ رکورد اصلی و چک‌لیست زیرساخت قدیمی حفظ می‌شود و با اطلاعات جدید ادغام/بازنویسی نمی‌شود.

## نمونه منابع
- SpaceX: https://new.spacex.com/vehicles/starship
- NASA Stennis: https://www.nasa.gov/stennis/engineering-and-test-directorate/test-complex/
- JAXA Uchinoura: https://www.isas.jaxa.jp/en/about/facilities/uchinoura.html
- ISRO SSLV: https://www.isro.gov.in/Foundation_Stone_Laid_for_Launch_Pad_at_SSLV_Launch_Complex.html
- KARI Naro: https://www.kari.re.kr/eng/contents/183
- SSC Esrange: https://sscspace.com/news/sscspace-firefly-meet-next-critical-milestone-for-orbital-launch-from-esrange/
- FAA Alaska: https://www.faa.gov/space/spaceports_by_state
- Gilmour Bowen: https://www.gspace.com/launch
- Southern Launch Koonibba: https://www.southernlaunch.space/koonibba-test-range

فهرست کامل ۴۹ گزاره و URLها در `EVIDENCE_49_SOURCE_REGISTER.csv` است.

## فایل‌های اجرایی تغییرکرده
1. `assets/js/raspehr-launch-operations-v215-data.js` (جدید: داده‌های مستند تکمیلی)
2. `assets/js/raspehr-launch-operations-v214.js` (ادغام داده‌ها در زمان نمایش + نمایش وضعیت گزاره)
3. `assets/css/raspehr-launch-operations-v214.css` (رنگ برچسب‌ها در هر دو تم)
4. `index.html` (بارگذاری داده جدید در نمایش عادی و شناسنامه داخل iframe)
5. `tests/launch-operations-v215.test.cjs` (آزمون جدید)
6. `tools/raspehr_n1_preflight_v215.py` (ابزار بررسی تعارض بدون تغییر فایل)
7. مستندات این مرحله.

## محدودیت‌ها
- ۴۱ پایگاه هنوز بدون مستندات فیلدی تکمیلی هستند؛ به‌ویژه برخی مکان‌ها و طرح‌های کم‌شفافیت به بازبینی دقیق‌تر نیاز دارند.
- وضعیت «فعال» در رکورد قدیمی الزاماً به معنی عملیات مداری جاری نیست. قابلیت جدید این فرض را در سطح **هر گزاره** روشن می‌کند ولی برچسب اصلی رکوردهای قبلی را عوض نمی‌کند.
- بسته و تصاویر QA در اجرای محلی بررسی شدند؛ روی GitHub/Render انتشار نیافتند.
- بدون دریافت آخرین کد مخزن، هنوز نمی‌توان تعارض‌نداشتن نصب مستقیم روی `main` را تضمین کرد.

## گام بعدی
تکمیل ۴۱ پایگاه در چند نوبت ممیزی منبع‌دار و سپس رفتن به اولویت دوم منتخب کاربر (گسترش ایستگاه‌های زمینی). با وجود آماده بودن پیاده‌سازی، از برچسب «پوشش جامع ۷۹ پایگاه» تا پایان منابع تکمیلی استفاده نشود.
