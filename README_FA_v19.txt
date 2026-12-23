بسته تجمیعی کیبان v19 (گام ۳ + ۴ + صفحه ابتدایی سبک + اصلاح کاشی‌ها/المان‌ها/hover)
روی نسخه v11 آپلود شود (فایل‌ها را روی فایل‌های هم‌نام جایگزین کنید). فایل‌ها (۱۳ فایل):
index.html
assets/js/app.js
assets/js/raspehr-splash.js
assets/js/keyban-fx-v1.js
assets/css/keyban-fx-v1.css
assets/brand/splash-worldmap.webp
raspehr-3d/index.html
raspehr-3d/assets/js/globe-engine.js
raspehr-3d/assets/js/entity-stage3-ui.js
raspehr-3d/assets/js/entity-stage4-dossier.js
raspehr-3d/assets/js/stage6-performance.js
raspehr-3d/assets/js/prototype.js
raspehr-3d/assets/css/keyban-3d-fixes-v1.css

تغییرات نسبت به v18 (همه در app.js و index.html):
۱. زیرلایه محلی خشکی/دریا زیر نقشه آنلاین؛ فقط تا زوم ۵٫۵ و فقط وقتی کاشی‌ها ناقص‌اند (بعد از ۳۵۰ms)؛ با کامل شدن کاشی‌ها پنهان می‌شود.
۲. گرم‌کردن زودتر کاشی‌های سطح پایین‌تر (۲۵۰ms به‌جای ۷۰۰ms، از زوم ۲٫۵) و نگه‌داشتن هرم z0..z3 (۸۵ کاشی) در حافظه HTTP؛ حافظه کاشی گوشی‌های ≥۴GB رم از ۲۵۶ به ۳۸۴.
۳. تازه‌سازی المان‌ها: اگر پایان زوم هنوز در حال حرکت بود، با moveend دوباره تلاش می‌کند + بررسی ایمنی در idle.
۴. بودجه ۷ ثانیه برای هر تعویض نقشه: پرده تعویض برداشته و زیرلایه نشان داده می‌شود.
۵. hover کشور: سایه + پر شدن + درخشش + لبه، فیروزه‌ای-سبز (تیره: #22d3a6، روشن: #0b8f83)؛ کشور انتخاب‌شده طلایی.
۶. نسخه app.js در index.html به 20261223-v19 تغییر کرد (برای رد کردن کش).

فایل‌های زیر از نسخه‌های قبل دیگر استفاده نمی‌شوند و می‌توانید حذفشان کنید:
assets/js/keyban-splash-earth.js
assets/brand/splash-earth-day.jpg
assets/brand/splash-earth-night.jpg
assets/brand/splash-earth-clouds.jpg
assets/brand/splash-worldmap.png
