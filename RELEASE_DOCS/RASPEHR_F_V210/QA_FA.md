# آزمون کیفیت — بسته F / V2.1.0

## آزمون‌های اجراشده و موفق

- `python -m unittest discover -s tools -p test_news_links.py -v`: **۱۰/۱۰** آزمون RSS، تاریخ، شناسه، محدودیت دامنه، حذف پارامترهای رهگیری، تطبیق دقیق نام، عدم تاریخ‌سازی و تحمل قطع خوراک.
- `python -m unittest discover -s tests -p test_related_news_browser.py -v`: **۲/۲** متد تست، شامل ۵ اندازه نمایشگر ۳۲۰، ۳۹۰، ۷۶۸، ۱۲۰۰ و ۱۴۴۰ پیکسل. داده‌های خبری این تست **ساختگی و فقط در مرورگر آزمون** بودند، نه خروجی بانک انتشار.
- `python -m unittest discover -s tools -p 'test_mission_bank*.py' -q`: **۱۴/۱۴** آزمون رگرسیون C/C2.
- `python -m unittest discover -s tools -p test_relations_graph.py -q`: **۱۱/۱۱** آزمون D.
- `python -m unittest discover -s tools -p test_launch_schedule_history.py -q`: **۱۱/۱۱** آزمون E.
- `node tests/relations_integration_contract.test.cjs`: موفق.
- `node --check` روی `assets/js/app.js`، `assets/js/mission-bank-c-v180.js` و `assets/js/raspehr-news.js`: موفق.
- YAML گردش‌کار جدید قابل تجزیه بود؛ اما اجرای واقعی GitHub Actions تأیید نشده است.

## آزمون‌های باز

- واکشی واقعی `https://espash.ir/feed/`: **آزمون نشد** (DNS این محیط نام دامنه را حل نکرد).
- اجرای زمان‌بندی GitHub Actions و مجوز push: تأیید نشده.
- نمایش وب‌سایت Render و iframe واقعی و عملکرد WebGL: تأیید نشده.
- بررسی تحریریه پیشنهادهای واقعی: منتظر اولین دریافت خوراک.

## نتیجه

منطق محلی و رابط با داده آزمایشی کار می‌کنند. ادعای دریافت زنده و پیوند خبرهای واقعی بدون آزمون انتشار مجاز نیست.
