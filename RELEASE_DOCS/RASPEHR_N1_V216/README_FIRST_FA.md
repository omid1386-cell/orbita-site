# ابتدا این فایل را بخوان — V2.1.6

## تفاوت دو فایل ZIP
1. `RASPEHR_N1_LAUNCH_OPERATIONS_V2.1.6_INCREMENTAL_2026-12-11.zip` فقط تغییرات این مرحله نسبت به V2.1.5 است؛ مناسب اعمال **پس از نصب V2.1.5**.
2. `RASPEHR_STAGING_V2.1.6_ALL_FEATURES_LAUNCH_OPERATIONS_2026-12-11.zip` همان بسته تجمیعی قبلی تا V2.1.5 به همراه تغییرات V2.1.6 است؛ فقط یک **patch/staging overlay** است، نه سورس کامل و نه نسخه تأییدشده برای `main` آنلاین.

**هیچ‌یک از دو بسته بدون تطبیق نسخه فعلی GitHub نصب کورکورانه نشوند.**

## نصب دستی
- فقط پس از اطمینان از نسخه مبنا V2.1.5، فایل‌های بسته incremental را در ریشه پروژه قرار دهید (پوشه واسط اضافی وجود ندارد).
- فایل‌های `index.html` و `assets/js/raspehr-launch-operations-v214.js` با آخرین تغییرات مخزن باید merge شوند، نه جایگزینی بدون کنترل.
- فایل جدید `assets/js/raspehr-launch-operations-v216-data.js` باید در هر دو محیط اصلی و iframe پس از V2.1.5 بارگذاری شود.
- داده اصلی `data/sites.json` و بانک تصاویر/گالری **در این بسته تغییر داده نمی‌شوند**.
- اسکریپت کنترل تعارض: `python3 tools/raspehr_n1_preflight_v216.py /path/to/repository` (read-only).
- تست پس از ادغام: `node --test tests/launch-operations-v214.test.cjs tests/launch-operations-v215.test.cjs tests/launch-operations-v216.test.cjs`.

**پوشش ۷۹/۷۹ = حداقل یک گزاره عمومی منبع‌دار برای هر رکورد، نه تکمیل همه فیلدهای فنی یا مجوز عملیاتی امروز.**
