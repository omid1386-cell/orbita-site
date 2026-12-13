# راهنمای نصب/اعمال — RASPEHR V2.6.4 Stage J

## اگر بسته FULL را دارید
محتوای بسته را روی ریشهٔ پروژه جایگزین کنید و commit/push بگیرید.

## اگر بسته ONLY_CHANGES را دارید
فقط فایل‌ها و پوشه‌های موجود در آن را روی پروژهٔ فعلی merge/replace کنید.

## بعد از اعمال فایل‌ها
1. سایت را یک‌بار محلی یا روی هاست بالا بیاورید.
2. چند شناسنامهٔ پایگاه پرتاب را باز کنید و گالری رسانه را چک کنید.
3. در GitHub Actions دو workflow زیر را یک‌بار دستی اجرا کنید:
   - refresh-global-launches-120-days
   - refresh-global-landings-120-days
4. بعد از موفقیت، وضعیت UI بخش‌های پرتاب‌ها و فرودهای پیش‌رو را بازبینی کنید.

## فایل ابزار ingest
برای ingest آرشیوهای مشابه بعدی:
```bash
python tools/ingest_launch_site_archive.py "/path/to/archive.zip"
```
این دستور تصاویر را به WebP تبدیل و sidecar را به‌روزرسانی می‌کند.

