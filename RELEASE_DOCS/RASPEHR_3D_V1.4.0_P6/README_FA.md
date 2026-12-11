# بسته تجمیعی RASPEHR 3D V1.4.0 (P0–P6)

**این بسته برای نگهداری در روند توسعه آماده شده است؛ هنوز نسخهٔ تأییدشده برای انتشار قطعی نیست.**

این ZIP نسبت به فایل‌های قبلی، مراحل P0–P5 را به همراه مرحله P6 (چینش دکمه‌های مکان و چهار حالت نورپردازی) شامل می‌شود.

محتویات ZIP را در ریشه مخزن GitHub پس از مقایسه نسخه‌های جدیدتر ادغام کنید. به‌خصوص `index.html` و `assets/js/app.js` را پیش از overwrite با main مقایسه کنید. این بسته `media-bank.js` گالری V3.3 را جایگزین نمی‌کند.

دستور آزمون محلی:

```bash
node --test raspehr-3d/tests/lighting_actions_v140.test.cjs raspehr-3d/tests/atlas_controls_p0p1.test.cjs raspehr-3d/tests/p3_sheet_logic.test.cjs raspehr-3d/tests/stage4_bridge.test.cjs raspehr-3d/tests/stage4_embed_asset_policy.test.cjs raspehr-3d/tests/stage4_preload.test.cjs
```

برای Rollback مرحله P6 از بسته `RASPEHR_3D_V1.4.0_ROLLBACK_TO_V1.3.0.zip` استفاده کنید؛ اگر branch آنلاین از V1.3.0 متفاوت است، به جای این بسته از بازگشت Git به Commit قبل از استقرار استفاده کنید.
