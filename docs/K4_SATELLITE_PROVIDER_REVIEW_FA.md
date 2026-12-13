# بررسی و انتخاب سرویس تصاویر ماهواره‌ای برای رسپهر — گام K4

تاریخ بررسی مجدد: ۱۳ دسامبر ۲۰۲۶

## نتیجه اجرایی
برای نخستین اتصال عملیاتی رسپهر، **Esri World Imagery + ArcGIS Imagery Labels** انتخاب شد. این انتخاب به معنی برنده قطعی از نظر وضوح تصویر در تمام نقاط جهان نیست؛ انتخاب فعلی بر پایه سازگاری رسمی با MapLibre، مدل قیمت‌گذاری شفاف‌تر برای tile requests، امکان ساخت API key مخصوص Public application و وجود لایه برچسب جداگانه انجام شده است.

کیفیت واقعی تصاویر باید پس از دریافت کلید معتبر و اجرای آزمون side-by-side در ۸ تا ۱۲ پایگاه از چند قاره ارزیابی شود. تا پیش از آن، Esri «گزینه نخست برای اتصال» است، نه «برنده قطعی کیفیت».

## مقایسه سرویس‌ها

### 1. Esri World Imagery — گزینه نخست برای اتصال فعلی
- نمونه رسمی Esri، استفاده از World Imagery و لایه `arcgis/imagery/labels` را در MapLibre GL JS نشان می‌دهد.
- برای استفاده از World Imagery و Static Basemap Tiles باید API key مربوط به ArcGIS Location Platform در اختیار برنامه باشد.
- برای کلید Public application، دسترسی‌های مورد نیاز این پیاده‌سازی عبارت‌اند از:
  - `premium:user:staticbasemaptiles`
- قیمت فعلی ArcGIS Location Platform برای Basemap Tiles: **۲ میلیون tile در ماه رایگان؛ پس از آن ۰٫۱۵ دلار به‌ازای هر ۱۰۰۰ tile**.
- انتساب Esri و تأمین‌کنندگان داده باید نمایش داده شود. در کد، attribution برای هر دو منبع raster تنظیم شده است.
- برای کلید عمومی باید referrerهای مجاز محدود شوند و فقط privilegeهای مورد نیاز فعال باشند.

### 2. MapTiler Satellite / Satellite Hybrid — نامزد جایگزین برای آزمون کیفیت
- Satellite Hybrid تصاویر را با برچسب‌ها، جاده‌ها و مرزها ترکیب می‌کند.
- سازگاری با MapLibre و استفاده از raster/XYZ tileها مستند شده است.
- طرح Free برای استفاده غیرتجاری و تحقیق‌وتوسعه تعریف شده؛ طرح Flex در صفحه قیمت فعلی **۳۰ دلار در ماه** است و **۵۰۰ هزار API request در ماه** دارد؛ درخواست اضافه **۰٫۱۵ دلار به‌ازای هر ۱۰۰۰ درخواست** است.
- شرایط Cloud نمایش محتوا به کاربران نهایی از طریق برنامه را می‌پذیرد، اما درباره دسترسی عمومی، proxy و server-side caching محدودیت‌هایی دارد. به‌ویژه proxy نیازمند توافق کتبی و هزینه جداگانه است؛ cache موقت مرورگر برای همان کاربر مجاز است.
- چون رسپهر یک وب‌اپ عمومی است، پیش از انتخاب نهایی MapTiler باید از خود شرکت تأیید کتبی گرفته شود که مدل استقرار عمومی و طرح انتخابی دقیقاً مجاز است.

### 3. Mapbox Satellite — گزینه سوم برای مقایسه
- موزاییک جهانی تصاویر ماهواره‌ای/هوایی دارد و به‌صورت raster source قابل استفاده است.
- مستند رسمی، پوشش جهانی تا zoom 16 با وضوح حدود ۱ تا ۲ متر، پوشش منطقه‌ای تا zoom 18 با وضوح ۰٫۶ تا ۰٫۳ متر و پوشش منتخب تا zoom 21+ با وضوح ۷٫۵ سانتی‌متر و بهتر را اعلام می‌کند.
- در zoomهای بالا، پوشش هوایی Vexcel بیشتر در آمریکای شمالی و برخی مناطق اروپا و چند کشور دیگر است؛ بنابراین وضوح بالا را نباید برای همه پایگاه‌های آسیا، آفریقا و خاورمیانه فرض کرد.
- به‌روزرسانی تصاویر زمان‌بندی ثابت ندارد.
- قیمت فعلی Raster Tiles API: تا **۷۵۰ هزار tile در ماه رایگان**؛ سپس **۰٫۲۵ دلار به‌ازای هر ۱۰۰۰ tile** در بازه نخست پولی، با نرخ‌های پایین‌تر در حجم‌های بالاتر.
- attribution Mapbox الزامی است.

## چرا فعلاً Esri انتخاب شد؟
1. نمونه رسمی اتصال مستقیم World Imagery و لایه برچسب‌ها در MapLibre وجود دارد.
2. قیمت Basemap Tiles روشن است و سهمیه رایگان ماهانه ۲ میلیون tile دارد.
3. API key مخصوص برنامه عمومی و محدودیت referrer به‌صورت رسمی پشتیبانی می‌شود.
4. می‌توان تصویر ماهواره‌ای و برچسب‌ها را به‌صورت دو منبع raster جداگانه روی نقشه موجود افزود، بدون جایگزین‌کردن کل MapLibre style و بدون حذف لایه‌های رسپهر.

## آزمون کیفیتی که هنوز باقی مانده
پس از تنظیم API key باید روی ۸ تا ۱۲ پایگاه از آمریکای شمالی، آمریکای جنوبی، اروپا، هند، شرق آسیا، خاورمیانه و آفریقا این موارد مقایسه شوند:
- وضوح واقعی در زوم‌های مورد استفاده؛
- تاریخ برداشت تصویر، در صورت ارائه metadata؛
- پوشش ابر و کیفیت بصری؛
- قابل تشخیص بودن سکوها، باندها و تأسیسات عمومی پایگاه؛
- سرعت بارگذاری و تعداد tile request؛
- صحت attribution و هزینه واقعی مصرف.

## منابع رسمی
- Esri MapLibre: https://developers.arcgis.com/maplibre-gl-js/maps/display-multiple-basemap-layers/
- Esri World Imagery: https://developers.arcgis.com/rest/basemap-styles/arcgis-imagery-webmap-get/
- Esri Static Basemap Tiles: https://developers.arcgis.com/rest/static-basemap-tiles/
- ArcGIS Location Platform pricing: https://developers.arcgis.com/pricing/
- Esri API key tutorial (Location Platform): https://developers.arcgis.com/documentation/security-and-authentication/api-key-authentication/tutorials/create-an-api-key/location-platform/
- Esri referrer security: https://developers.arcgis.com/documentation/security-and-authentication/faq/
- MapTiler pricing: https://www.maptiler.com/cloud/pricing/
- MapTiler Cloud terms: https://www.maptiler.com/terms/cloud/
- Mapbox Satellite: https://docs.mapbox.com/data/tilesets/reference/mapbox-satellite/
- Mapbox pricing: https://www.mapbox.com/pricing

## محدودیت این گام
در محیط ساخت K4 دسترسی شبکه/DNS به tile provider برقرار نبود و API key واقعی در اختیار پروژه قرار نگرفت. بنابراین آزمون زنده کیفیت/تازگی تصاویر Esri انجام نشده است. کنترل UI، مدیریت منابع/layers، بازگشت به نقشه عادی و خطای provider با Chromium و mock آزموده شده‌اند. برای تکمیل آزمون تصویری زنده، کلید محدودشده لازم است.
