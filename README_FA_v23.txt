نسخه ۲۳ — بسته تجمیعی (شامل همه تغییرات v21 و v22؛ فقط همین نصب شود)
- ۱۴ نشانگر جدید (سبک توپر، رنگ عمیق با حلقه و جزئیات طلایی)، دایره حدود ۲۴ پیکسل (هم‌سطح پین قبلی) و وسط‌چین روی مختصات.
- دایره‌های عددی (گروه‌ها) هم‌رنگ با نشانگرها: عدد سفید و حلقه طلایی.
- همان نمادها در پنل لایه‌ها، راهنما و فهرست‌ها.
- فایل‌های تغییرکرده نسبت به v20: index.html ، assets/js/app.js ، assets/css/app.css ، assets/css/keyban-ui-fixes-v1.css
- بعد از آپلود Ctrl+F5.

نسخه ۲۱ (روی همان مبنای قبلی آپلود شود؛ همه فایل‌های این بسته جایگزین شوند)
- گوشی: دکمه «نمای سه‌بعدی» به ستون ابزارهای نقشه (بالای تمام‌صفحه) منتقل و کوچک شد.
- گوشی: «نمای نقشه» کوچک شد و زیر «مدیریت لایه‌ها» قرار گرفت؛ هم‌پوشانی رفع شد.
- فایل‌های تغییرکرده نسبت به v20: index.html ، assets/js/app.js ، assets/css/keyban-ui-fixes-v1.css
- بعد از آپلود Ctrl+F5.

بسته تجمیعی کیبان v20 (همه تغییرات v19 + بهینه‌سازی سرعت نقشه)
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

تغییرات نسبت به v19 (فقط app.js و شماره نسخه در index.html):
۱. المان‌ها: هنگام زوم دیگر داده المان‌ها بازسازی نمی‌شود؛ اندازه پین‌ها با زوم توسط GPU تغییر می‌کند؛ گروه‌بندی فقط یک بار بعد از توقف زوم؛ لایه کمکی (bridge) هنگام حرکت نقشه نقاشی نمی‌کند.
۲. کاشی‌ها: لایه‌های hover و انتخاب کشور به یک منبع کوچک جدا منتقل شدند (قبلاً کل مرزهای دنیا در هر زوم پردازش می‌شد)؛ منبع کشورها و المان‌ها سطح‌های کمتری می‌سازند؛ زیرلایه موقت یک تصویر واحد است (بدون پردازش worker)؛ گرم‌کردن کاشی‌ها کل صفحه دید را پوشش می‌دهد (نه فقط ۴ کاشی وسط) با حداکثر ۶ درخواست هم‌زمان؛ هرم z0..z2 (۲۱ کاشی).
۳. نقشه‌های پشتیبان: نقشه اصلی همیشه اول؛ هم‌زمان دو پشتیبان زمان‌سنجی می‌شوند و سریع‌ترین انتخاب می‌شود؛ پشتیبانی که در زمان‌سنجی شکست خورده رد می‌شود؛ هر پشتیبان ۶٫۵ ثانیه برای اولین کاشی فرصت دارد.
۴. شماره نسخه app.js: 20261223-v20

فایل‌های زیر از نسخه‌های قبل دیگر استفاده نمی‌شوند و می‌توانید حذفشان کنید:
assets/js/keyban-splash-earth.js
assets/brand/splash-earth-day.jpg
assets/brand/splash-earth-night.jpg
assets/brand/splash-earth-clouds.jpg
assets/brand/splash-worldmap.png
