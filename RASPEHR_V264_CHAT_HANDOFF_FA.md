# هندآف چت — RASPEHR V2.6.4 Stage J

## نسخه مبنا
- مبنا: بسته‌ی یکپارچه `V2.6.3 FGH+I`
- نسخه خروجی این مرحله: **V2.6.4**

## هدف این مرحله
- افزودن آرشیو محلی تصاویر پایگاه‌های پرتاب به رسانهٔ شناسنامه‌ها
- رسیدگی به مشکل قدیمی‌ماندن تاریخ «پرتاب‌های پیش‌رو» و «فرودهای پیش‌رو»

## کارهای انجام‌شده
1. ZIP ارسالی کاربر با نام `پایگاه های پرتاب.zip` بررسی شد.
2. همهٔ 43 پوشهٔ موجود در ZIP با شناسنامه‌های پایگاه‌های پرتاب تطبیق داده شدند.
3. مجموعاً 135 تصویر جدید به بانک رسانهٔ محلی اضافه شد.
4. فایل sidecar تصاویر محلی به‌روزرسانی شد.
5. `media-bank.js` برای نمایش امن تصاویر local archive اصلاح شد.
6. ابزار ingest خودکار `tools/ingest_launch_site_archive.py` ساخته شد.
7. workflowهای refresh جهانی launches/landings برای تشخیص بهتر علت failure اصلاح شدند.
8. مجموعه تست‌های Python و Node با موفقیت اجرا شدند.

## خروجی‌های کلیدی
- تصاویر جدید: `assets/media/raspehr-unified/*.webp`
- sidecar جدید: `data/media/raspehr-unified-images-by-profile-v3.json`
- گزارش ingest: `docs/LAUNCH_SITE_MEDIA_STAGE_J_FA.md`
- manifest ingest: `docs/launch_site_archive_ingest_manifest_stage_j.json`
- ابزار ingest: `tools/ingest_launch_site_archive.py`

## وضعیت پوشش تصاویر پایگاه‌های پرتاب
- کل پایگاه‌های ثبت‌شده در `data/sites.json`: 79
- پایگاه‌های دارای حداقل یک رسانه پس از این مرحله: 69
- پایگاه‌های هنوز فاقد تصویر: 10

## مشکل refresh جهانی
- در بررسی عمومی GitHub Actions مشخص شد failureهای workflows با تاریخ‌های اعلامی کاربر هم‌خوانی داشتند.
- در این مرحله اصلاح workflow و بهبود diagnosability انجام شد.
- برای اثبات رفع کامل، لازم است بسته روی مخزن اعمال و workflowها دوباره اجرا شوند.

## آزمون‌های انجام‌شده
- test_global_launches.py
- test_global_landings.py
- test_live_source_contract.py
- test_refresh_stage_g.py
- upcoming_global.test.cjs
- upcoming-launch-filters.test.cjs
- upcoming-launch-ui.test.cjs
- upcoming_landings.test.cjs
- upcoming-landing-filters.test.cjs
- upcoming-landing-ui.test.cjs

## گام بعدی
1. اعمال بسته روی مخزن/سایت
2. اجرای دستی دو workflow refresh
3. بازبینی تاریخ آخرین به‌روزرسانی در UI
4. در صورت باقی‌ماندن خطا، تحلیل run جدید بر اساس لاگ شفاف‌تر

