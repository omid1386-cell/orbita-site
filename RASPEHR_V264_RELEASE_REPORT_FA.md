# گزارش انتشار RASPEHR V2.6.4 — مرحله J

## خلاصه
این نسخه بر دو محور متمرکز است:
1. **غنی‌سازی رسانه‌ای پایگاه‌های پرتاب** با استفاده از آرشیو محلی ارسالی کاربر.
2. **اصلاح بسته به‌روزرسانی پرتاب‌ها و فرودهای پیش‌رو** برای برطرف‌کردن گیرکردن تاریخ آخرین به‌روزرسانی در سایت و شفاف‌تر شدن رفتار GitHub Actions.

## تغییرات اصلی
### 1) ادغام آرشیو محلی پایگاه‌های پرتاب
- فایل ورودی کاربر: `پایگاه های پرتاب.zip`
- تعداد پوشه‌های پایگاه که با ساختار سایت تطبیق خوردند: **43**
- تعداد تصاویر جدید افزوده‌شده به بانک رسانه محلی: **135**
- تعداد فایل WebP تولید و ذخیره‌شده در مخزن: **135**
- تعداد پوشه‌های بدون تطبیق: **0**
- پس از این مرحله، از **79** پایگاه پرتاب موجود در `data/sites.json`، تعداد **69** پایگاه حداقل یک رسانه محلی دارند و **10** پایگاه هنوز فاقد تصویر هستند.

### 2) اصلاح بارگذاری رسانه‌های محلی در UI
- فایل `assets/js/media-bank.js` اصلاح شد تا تصاویر **آرشیو محلی** (`local_archive`) که به‌صورت آفلاین و کنترل‌شده وارد پروژه می‌شوند، در گالری رسانه قابل‌نمایش باشند.
- برای تصاویر محلیِ ingest‌شده، متادیتای پیش‌فرض بازبینی/اعتبارسنجی نیز در خود کد در نظر گرفته شد تا نمایش آن‌ها پایدار باشد.

### 3) افزودن ابزار ingest خودکار برای آرشیوهای بعدی
- ابزار جدید: `tools/ingest_launch_site_archive.py`
- این ابزار می‌تواند یک ZIP مشابه را بخواند، تصاویر را به WebP تبدیل کند، در `assets/media/raspehr-unified/` ذخیره کند، sidecar را به‌روزرسانی کند و manifest/گزارش خروجی بسازد.

### 4) اصلاح بسته refresh پرتاب‌ها و فرودهای پیش‌رو
- گردش‌کارهای زیر در بسته به‌روزشده موجودند:
  - `.github/workflows/refresh-global-launches.yml`
  - `.github/workflows/refresh-global-landings.yml`
- در این دو گردش‌کار، مرحله‌ی **گزارش سن snapshot** دیگر با شکستِ job، علت اصلی خطا را پنهان نمی‌کند (`|| true`).
- بنابراین پس از استقرار این بسته، اگر refresh دوباره fail شود، تشخیص «اولین مرحلهٔ خراب‌شده» در GitHub Actions واضح‌تر خواهد بود.
- این بسته همچنین نسخه‌های جدید اکشن‌ها (`actions/checkout@v5` و `actions/setup-python@v6`) را در خود دارد؛ در نتیجه اگر مخزن فعلی هنوز بر پایه نسخه‌های قدیمی‌تر باشد، با آپلود این بسته آن قسمت هم اصلاح می‌شود.

## فایل‌های جدید/تغییریافتهٔ مهم
- `.github/workflows/refresh-global-launches.yml`
- `.github/workflows/refresh-global-landings.yml`
- `assets/js/media-bank.js`
- `data/media/raspehr-unified-images-by-profile-v3.json`
- `assets/media/raspehr-unified/*.webp` (135 فایل جدید)
- `tools/ingest_launch_site_archive.py`
- `docs/launch_site_archive_ingest_manifest_stage_j.json`
- `docs/LAUNCH_SITE_MEDIA_STAGE_J_FA.md`

## آزمون‌ها
موارد زیر در محیط کاری اجرا و pass شدند:
- `python -m unittest discover -s tools -p 'test_global_launches.py' -v`
- `python -m unittest discover -s tools -p 'test_global_landings.py' -v`
- `python -m unittest discover -s tools -p 'test_live_source_contract.py' -v`
- `python -m unittest discover -s tools -p 'test_refresh_stage_g.py' -v`
- `node tests/upcoming_global.test.cjs`
- `node tests/upcoming-launch-filters.test.cjs`
- `node tests/upcoming-launch-ui.test.cjs`
- `node tests/upcoming_landings.test.cjs`
- `node tests/upcoming-landing-filters.test.cjs`
- `node tests/upcoming-landing-ui.test.cjs`
- بررسی نحوی: `node -c assets/js/media-bank.js`

## محدودیت‌ها و نکات
- در محیط CAAS امکان اجرای live refresh روی LL2 وجود نداشت (محدودیت DNS/خروجی شبکه)، بنابراین تأیید نهاییِ رفع مشکل تاریخ‌ها نیازمند آپلود بسته در مخزن و اجرای دوباره workflowها روی GitHub است.
- با این حال، وضعیت عمومی GitHub Actions بررسی شد و الگوی failure با همان تاریخ‌های اعلام‌شده از سوی کاربر سازگار بود؛ بنابراین اصلاحات workflow و بسته refresh دقیقاً روی همان ناحیه اعمال شده‌اند.

## گام بعدی پیشنهادی
1. این بسته را روی مخزن/هاست فعلی اعمال کنید.
2. یک‌بار هر دو workflow زیر را به‌صورت دستی اجرا کنید:
   - `refresh-global-launches-120-days`
   - `refresh-global-landings-120-days`
3. پس از اولین اجرای موفق، تاریخ‌های آخرین به‌روزرسانی در UI باید از 7 و 10 دسامبر جلوتر بروند.
4. اگر هنوز failure باقی بود، همان run جدید لاگ دقیق‌تری خواهد داشت و می‌توان مرحلهٔ خراب‌شده را سریع‌تر pinpoint کرد.

## پایگاه‌های هنوز فاقد تصویر
- پایگاه تجاری فضایی پیشنهادی کیپینی (محدوده مطالعه)
- محدوده آزمون متحرک راکت در تالاب ایپه (CSTP)
- میدان مدرسه پیاده‌نظام ایزیولو (محل آزمون میدانی Nakuja)
- محدوده تاریخی راکت کاوشی رقان
- میدان تاریخی شابا نورث / کاپانی تونئو (OTRAG)
- میدان آزمون تاریخی تاویوا / واحه سبها (OTRAG)
- محدوده تاریخی پرتاب راکت کاوشی نواذیبو
- میدان آزمون راکت جیوپِنگ
- میدان موشکی سونمیانی
- پایگاه فضایی پیشنهادی بایک
