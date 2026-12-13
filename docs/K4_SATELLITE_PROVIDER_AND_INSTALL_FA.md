# راهنمای فنی K4 — نمای ماهواره‌ای اختیاری رسپهر

## تصمیم سرویس
- سرویس پیاده‌سازی‌شده: Esri World Imagery به‌همراه ArcGIS Imagery Labels.
- دلیل انتخاب: نمونه رسمی Esri برای استفاده از World Imagery و لایه برچسب‌ها در MapLibre GL JS موجود است؛ قیمت‌گذاری فعلی ArcGIS Location Platform برای Basemap Tiles شامل ۲ میلیون tile رایگان در ماه و سپس ۰٫۱۵ دلار به‌ازای هر ۱۰۰۰ tile است.
- MapTiler و Mapbox در این مرحله به‌عنوان گزینه‌های جایگزین بررسی‌شده‌اند، اما provider فعال کد K4 فعلاً Esri است.

## نیازمندی قبل از فعال‌سازی عملیاتی
1. یک حساب ArcGIS Location Platform ایجاد کنید.
2. یک API key برای **Public application** بسازید و privilege زیر را به آن بدهید. نمونه رسمی Esri برای ترکیب World Imagery و لایه برچسب‌های Static Basemap Tiles در MapLibre همین دسترسی را مشخص می‌کند:
   - `premium:user:staticbasemaptiles`
3. کلید را با HTTP referrer restriction محدود کنید؛ دامنه تست `https://orbita-site.onrender.com` و دامنه نهایی رسپهر را مجاز کنید. Esri توصیه می‌کند کلید عمومی فقط privilegeهای ضروری داشته باشد و referrerهای مجاز آن محدود شوند.
4. برای کلید، دسترسی Basemap/World Imagery را فعال کنید و سهمیه/هشدار مصرف تعیین کنید.
5. مقدار `apiKey` را در `assets/js/raspehr-satellite-config.js` قرار دهید.

این کلید در مرورگر قابل مشاهده خواهد بود و باید آن را یک **public application key** در نظر گرفت، نه secret. برای توسعه، کلید را در مخزن GitHub قرار ندهید؛ از کلید staging جداگانه استفاده کنید. برای نسخه production نیز فقط کلیدی را deploy کنید که privilege آن به همین سرویس محدود، referrerهای آن به دامنه‌های مجاز محدود و مصرف آن در داشبورد مانیتور شود. کلید عمومی نباید به داده خصوصی یا محرمانه دسترسی داشته باشد. Esri توصیه می‌کند برای staging و production کلیدهای جداگانه با referrerهای جدا ساخته شوند. کلیدهای Esri حداکثر تا یک سال اعتبار دارند و پیش‌فرض معمولاً سه ماه است؛ زمان انقضا و چرخش کلید را در برنامه نگهداری قرار دهید.

## رفتار رابط
- گزینه‌ها فقط پس از zoom برابر یا بیشتر از 5.5 ظاهر می‌شوند.
- کاربر خودش بین «نقشه عادی» و «ماهواره‌ای» انتخاب می‌کند؛ در شروع صفحه همیشه نقشه عادی فعال است.
- اگر کاربر ماهواره‌ای را انتخاب کند و سپس zoom را کم کند، حالت ماهواره‌ای باقی می‌ماند و کنترل نیز باقی می‌ماند تا کاربر بتواند به نقشه عادی برگردد.
- اگر API key تنظیم نشده باشد، گزینه ماهواره‌ای غیرفعال و دلیل آن به کاربر اعلام می‌شود.
- اگر نقشه به حالت local/offline fallback برود، گزینه ماهواره‌ای غیرفعال می‌شود.
- با تعویض پوسته/نقشه پایه، انتخاب کاربر تا وقتی همان صفحه باز است حفظ و لایه‌های ماهواره‌ای روی style جدید دوباره نصب می‌شوند.
- خروج از ماهواره‌ای، منابع raster خارجی را حذف و visibility لایه‌های پایه را به مقدار اولیه بازمی‌گرداند.
- نشانگرها، ۱۴ لایه اطلاعاتی، خوشه‌ها و تعامل کشورها حفظ می‌شوند.

## فایل‌های پیاده‌سازی
- `assets/js/raspehr-satellite-config.js`
- `assets/js/raspehr-satellite-map-v268.js`
- `assets/css/raspehr-satellite-map-v268.css`
- `index.html`

## منابع رسمی
- Esri MapLibre integration: https://developers.arcgis.com/maplibre-gl-js/maps/display-multiple-basemap-layers/
- Esri World Imagery tiles: https://developers.arcgis.com/rest/basemap-styles/arcgis-imagery-webmap-get/
- ArcGIS Basemap Styles: https://developers.arcgis.com/rest/basemap-styles/
- ArcGIS pricing: https://developers.arcgis.com/pricing/
- MapTiler pricing: https://www.maptiler.com/cloud/pricing/
- MapTiler terms: https://www.maptiler.com/terms/cloud/
- Mapbox Satellite: https://docs.mapbox.com/data/tilesets/reference/mapbox-satellite/
- Mapbox pricing: https://www.mapbox.com/pricing

## محدودیت آزمون فعلی
در محیط ساخت این مرحله اتصال شبکه/DNS به tile provider در دسترس نبود و API key واقعی نیز در اختیار پروژه قرار نگرفته است. بنابراین کنترل UI، منطق MapLibre، حفظ لایه‌ها و بازگشت به نقشه عادی با mock آزموده می‌شود؛ کیفیت واقعی تصویر در ۸ تا ۱۲ پایگاه و بارگذاری زنده باید پس از تنظیم کلید Esri انجام شود. این محدودیت به‌صراحت در گزارش انتشار ثبت شده است.
