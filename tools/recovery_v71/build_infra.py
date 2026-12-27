import json
W='https://en.wikipedia.org/wiki/'
ASDS=W+'Autonomous_spaceport_drone_ship'
def it(kf,ke,ka,vf,ve,va): return {"k":[kf,ke,ka],"v":[vf,ve,va]}
HP=lambda f,e,a:it('بندر مبدأ','Home port','ميناء الأصل',f,e,a)
inf={
'recovery-ocisly':{'src':[ASDS],'items':[
 HP('بندر لانگ‌بیچ، کالیفرنیا (از تابستان ۲۰۲۱)','Port of Long Beach, California (since mid-2021)','ميناء لونغ بيتش، كاليفورنيا (منذ صيف 2021)'),
 it('پیشینه بندر','Earlier ports','موانئ سابقة','ابتدا جکسونویل، فلوریدا و از دسامبر ۲۰۱۵ تا ۲۰۲۱ بندر کیپ کاناورال؛ سپس برای پرتاب‌های ساحل غربی منتقل شد.','First Jacksonville, Florida, then Port Canaveral from December 2015 until 2021; moved to support West Coast launches.','أولاً جاكسونفيل بفلوريدا ثم ميناء كيب كانافيرال من ديسمبر 2015 حتى 2021؛ ونُقلت لدعم إطلاقات الساحل الغربي.'),
 it('ورود به خدمت','Entered service','دخول الخدمة','اواخر ژوئن ۲۰۱۵','Late June 2015','أواخر يونيو 2015'),
 it('اندازه','Size','الحجم','تقریباً هم‌اندازهٔ JRTI نخست','Nearly identical in size to the original JRTI','مماثلة تقريباً في الحجم لـJRTI الأولى')]},
'recovery-asog':{'src':[ASDS],'items':[
 HP('بندر کیپ کاناورال، فلوریدا','Port Canaveral, Florida','ميناء كيب كانافيرال، فلوريدا'),
 it('پیشینه','Origin','الأصل','ساخته‌شده از شناور ex-Marmac 302؛ تیرماه ۲۰۲۱ از پورت فورشون لوئیزیانا به کیپ کاناورال کشیده شد (۱۵ ژوئیه ۲۰۲۱).','Built from the ex-Marmac 302 barge; towed from Port Fourchon, Louisiana, to Port Canaveral on 15 July 2021.','بُنيت من الصندل ex-Marmac 302؛ سُحبت من بورت فورشون بلويزيانا إلى كيب كانافيرال في 15 يوليو 2021.'),
 it('نخستین فرود','First landing','أول هبوط','۲۹ اوت ۲۰۲۱ (CRS-23)','29 August 2021 (CRS-23)','29 أغسطس 2021 (CRS-23)')]},
'recovery-jrti':{'src':[ASDS],'items':[
 HP('بندر کیپ کاناورال، فلوریدا','Port Canaveral, Florida','ميناء كيب كانافيرال، فلوريدا'),
 it('پیشینه','Origin','الأصل','نسل دوم (ex-Marmac 303) از ۲۰۱۵ در خدمت است؛ نخستین فرود آن ۱۷ ژانویهٔ ۲۰۱۶. در ۲۰۱۹–۲۰۲۰ در بندر کیپ کاناورال بازسازی شد.','The second ship (ex-Marmac 303) entered service in 2015, with its first landing on 17 January 2016; refitted at Port Canaveral in 2019–2020.','السفينة الثانية (ex-Marmac 303) دخلت الخدمة في 2015 وأول هبوط عليها في 17 يناير 2016؛ وجُدّدت في كيب كانافيرال بين 2019 و2020.'),
 it('نقش آینده','Future role','الدور المستقبلي','طبق اعلام ۲۱ آوریل ۲۰۲۶، دیگر فالکون را پشتیبانی نمی‌کند و برای استارشیپ بازآرایی می‌شود.','Announced 21 April 2026: it will no longer support Falcon and will be repurposed for Starship.','أُعلن في 21 أبريل 2026 أنها لن تدعم Falcon بعد الآن وستُعاد تهيئتها لـStarship.'),
 it('عرشهٔ نسل نخست','First ship’s deck','سطح السفينة الأولى','۵۲ × ۹۱ متر (۱۷۰ × ۳۰۰ فوت)','52 × 91 m (170 × 300 ft)','52 × 91 م (170 × 300 قدم)')]},
'recovery-jacklyn':{'src':[W+'Landing_Platform_Vessel_1'],'items':[
 HP('بندر کیپ کاناورال، فلوریدا','Port Canaveral, Florida','ميناء كيب كانافيرال، فلوريدا'),
 it('اندازه','Size','الحجم','طول ۱۱۵٫۹ متر، عرض ۴۵٫۷۲ متر، عمق ۶٫۷۰۶ متر','115.9 m long, 45.72 m beam, 6.706 m deep','الطول 115.9 م والعرض 45.72 م والعمق 6.706 م'),
 it('ساخت','Build','البناء','ساخت رومانی (Damen Mangalia)؛ به آب‌اندازی ژانویهٔ ۲۰۲۴ و ورود به خدمت ۲۰۲۵. با کشتی قدیمی هم‌نام (خریداری ۲۰۱۸، اسقاط ۲۰۲۲) فرق دارد.','Built in Romania (Damen Mangalia), launched January 2024, in service in 2025. A separate vessel from the earlier ship of the same name (bought 2018, scrapped 2022).','بُنيت في رومانيا (Damen Mangalia) ودُشنت في يناير 2024 ودخلت الخدمة في 2025. وهي سفينة مستقلة عن السفينة السابقة بالاسم نفسه (اشتُريت 2018 وفُككت 2022).')]},
'recovery-kennedy-runway':{'src':[],'items':[
 it('باند','Runway','المدرج','۱۵٬۰۰۰ فوت (حدود ۴٫۶ کیلومتر)','15,000 ft (about 4.6 km)','15 ألف قدم (نحو 4.6 كم)'),
 it('متصدی','Operator','المشغّل','اسپیس فلوریدا (از ۲۰۱۵)','Space Florida (since 2015)','Space Florida (منذ 2015)')]},
'recovery-vandenberg-runway':{'src':['https://en.wikipedia.org/wiki/Vandenberg_Space_Force_Base'],'items':[
 it('باند','Runway','المدرج','باند ۱۲/۳۰ به طول ۱۵٬۰۰۰ فوت؛ برای شاتل بلند شد ولی هیچ‌گاه برای آن به کار نرفت.','Runway 12/30, 15,000 ft; lengthened for the Shuttle but never used by it.','المدرج 12/30 بطول 15 ألف قدم؛ مُدّد للمكوك ولم يُستخدم له قط.'),
 it('نخستین کاربرد واقعی','First real use','أول استخدام فعلي','X-37B (OTV-7) در ۷ مارس ۲۰۲۵','X-37B (OTV-7) on 7 March 2025','X-37B (OTV-7) في 7 مارس 2025')]},
'recovery-santa-maria-space-rider':{'src':['https://en.wikipedia.org/wiki/Santa_Maria_Airport_(Azores)'],'items':[
 it('باند','Runway','المدرج','۱۸/۳۶ به طول ۳٬۰۴۸ متر','Runway 18/36, 3,048 m','المدرج 18/36 بطول 3048 م')]},
'recovery-tal-moron':{'src':[W+'Mor%C3%B3n_Air_Base'],'items':[
 it('باند','Runway','المدرج','۳٬۵۹۷ متر','3,597 m','3597 م'),
 it('سابقهٔ نقش','Role since','الدور منذ','محل فرود اضطراری عبوراقیانوسی شاتل از ۱۹۸۴','Shuttle transoceanic abort site since 1984','موقع هبوط طارئ للمكوك عبر المحيط منذ 1984')]},
'recovery-tal-istres':{'src':[W+'Istres-Le_Tub%C3%A9_Air_Base'],'items':[it('باند','Runway','المدرج','حدود ۳٬۷۵۰ متر','About 3,750 m','نحو 3750 م')]},
'recovery-tal-lajes':{'src':[W+'Lajes_Field'],'items':[it('باند','Runway','المدرج','۳٬۳۱۴ متر','3,314 m','3314 م')]},
}
json.dump(inf,open('data/recovery_v71/infra.json','w'),ensure_ascii=False,indent=1)
print(len(inf))
