"""Apply verified corrections (Dec 2026 review) to data/recovery_sites.json and add new sites to data/recovery_extra_v71.json."""
import json
P='data/recovery_sites.json'
J=json.load(open(P));S={s['id']:s for s in J['sites']}
def src(t,u): return '\nمنبع تکمیلی: '+u if t=='fa' else ('\nAdditional source: '+u if t=='en' else '\nمصدر إضافي: '+u)
def setx(i,**kw):
    for k,v in kw.items(): S[i][k]=v
REV='2026-12-26'

# ---- JRTI
setx('recovery-jrti',
 fa_d='دو شناور با این نام خدمت کرده‌اند: نسل اول در ۲۰۱۵ پس از دو تلاش آسیب دید و کنار رفت؛ نسل دوم ابتدا در اقیانوس آرام و از ۲۰۱۹ در اطلس فرود پذیرفت. آخرین فرود فالکون روی آن ۲۱ آوریل ۲۰۲۶ (مأموریت GPS III SV10) ثبت شده و از آن پس بوستر نمی‌نشاند؛ گزارش‌ها از بازآرایی آن برای پشتیبانی استارشیپ می‌گویند.\n\nدر ۲۴ سپتامبر ۲۰۲۵، ناسا در گزارش پرتاب رصدخانهٔ آیمپ (IMAP) فرود مرحلهٔ اول فالکون ۹ را روی این سکوی شناور در اقیانوس اطلس، در آب‌های مقابل فلوریدا، ثبت کرد.'+src('fa','https://science.nasa.gov/blogs/imap/2025/09/24/first-stage-successfully-lands/'),
 en_d='Two vessels have carried this name: the first was damaged and retired after two 2015 attempts; the second served first in the Pacific, then in the Atlantic from 2019. Its last recorded Falcon landing was on 21 April 2026 (GPS III SV10); it no longer lands boosters, and reports describe it as repurposed to support Starship.\n\nOn 24 September 2025, NASA’s IMAP observatory launch coverage recorded the Falcon 9 first stage landing on Just Read the Instructions in the Atlantic off Florida.'+src('en','https://science.nasa.gov/blogs/imap/2025/09/24/first-stage-successfully-lands/'),
 ar_d='خدمت سفينتان بهذا الاسم: تضررت الأولى بعد محاولتين في 2015 وأُخرجت من الخدمة؛ وعملت الثانية أولاً في المحيط الهادئ ثم في الأطلسي منذ 2019. سُجّل آخر هبوط لـFalcon عليها في 21 أبريل 2026 (GPS III SV10)، ولم تعد تستقبل المعززات، وتشير التقارير إلى إعادة توظيفها لدعم Starship.\n\nفي 24 سبتمبر 2025 وثّقت ناسا ضمن تغطيتها لإطلاق مرصد IMAP هبوط المرحلة الأولى من Falcon 9 على منصة Just Read the Instructions في المحيط الأطلسي قبالة فلوريدا.'+src('ar','https://science.nasa.gov/blogs/imap/2025/09/24/first-stage-successfully-lands/'),
 activity_fa='بازنشسته از فرود فالکون؛ آخرین فرود ثبت‌شده ۲۱ آوریل ۲۰۲۶ و بازآرایی برای پشتیبانی استارشیپ (طبق گزارش‌ها).',
 activity_en='Retired from Falcon landings; last recorded landing 21 April 2026, reportedly repurposed to support Starship.',
 activity_ar='متقاعدة من هبوط Falcon؛ آخر هبوط مسجل 21 أبريل 2026، وأُعيد توظيفها لدعم Starship وفق التقارير.')

# ---- Starbase
setx('recovery-starbase-catch',
 fa_d='محل گرفتن بوستر سوپرهوی با بازوهای دکل. این روش با نشستن روی پایه‌های فرود یا آب‌نشینی مرحلهٔ بالایی فرق دارد: بوستر به‌جای فرود، مستقیم در بازوهای دکل پرتاب گرفته می‌شود و بی‌درنگ برای پرتاب بعدی آماده می‌شود. نخستین گرفتن در ۱۳ اکتبر ۲۰۲۴ (پرواز ۵) انجام شد و گرفتن بوستر دیگر آزمایش یک‌باره نیست؛ آخرین مورد ثبت‌شده در دادهٔ پرتاب‌ها ۲۱ دسامبر ۲۰۲۶ (پرواز ۱۶) است.\n\nاداره هوانوردی فدرال آمریکا در ۱۲ اکتبر ۲۰۲۴ تغییرات مجوز پرواز ۵ را بازنگری کرد و نتیجه گرفت ارزیابی محیط‌زیستی تازه یا تکمیلی لازم نیست. این نتیجهٔ اداری است، نه اندازه‌گیری تجربی پیامدها یا تضمین نبود اثر محیط‌زیستی.'+src('fa','https://www.faa.gov/space/stakeholder_engagement/spacex_starship/activity_archive'),
 en_d='The site where Super Heavy boosters are caught by the launch tower’s arms. Instead of landing on legs, the booster is caught directly at the tower and can be readied for its next flight at once. The first catch was on 13 October 2024 (Flight 5); catches are no longer one-off experiments, and the latest recorded in the launch data is 21 December 2026 (Flight 16).\n\nOn 12 October 2024 the US Federal Aviation Administration reevaluated the Flight 5 licence changes and concluded that no new or supplemental environmental assessment was needed. This is an administrative finding, not measured impacts or a guarantee of no environmental effects.'+src('en','https://www.faa.gov/space/stakeholder_engagement/spacex_starship/activity_archive'),
 ar_d='موقع التقاط معزز Super Heavy بأذرع برج الإطلاق. فبدلاً من الهبوط على قوائم، يُلتقط المعزز مباشرة عند البرج ويمكن تجهيزه لرحلته التالية فوراً. جرى أول التقاط في 13 أكتوبر 2024 (الرحلة 5)، ولم يعد الالتقاط تجربة منفردة؛ وآخر التقاط مسجل في بيانات الإطلاق في 21 ديسمبر 2026 (الرحلة 16).\n\nفي 12 أكتوبر 2024 أعادت إدارة الطيران الفيدرالية الأمريكية تقييم تعديلات ترخيص الرحلة 5 وخلصت إلى عدم الحاجة إلى تقييم بيئي جديد أو تكميلي. هذه خلاصة إدارية، لا قياس للآثار ولا ضمان بانعدام الأثر البيئي.'+src('ar','https://www.faa.gov/space/stakeholder_engagement/spacex_starship/activity_archive'),
 activity_fa='فعال؛ آخرین گرفتن بوستر ثبت‌شده ۲۱ دسامبر ۲۰۲۶ (پرواز ۱۶). آمادگی لحظه‌ای دکل نمایش داده نمی‌شود.',
 activity_en='Active; latest recorded booster catch 21 December 2026 (Flight 16). No live tower-readiness information.',
 activity_ar='نشط؛ آخر التقاط مسجل للمعزز 21 ديسمبر 2026 (الرحلة 16). لا تتوفر معلومات حية عن جاهزية البرج.')

# ---- Kennedy runway
setx('recovery-kennedy-runway', fa='باند فرود شاتل کندی', en='Shuttle Landing Facility (Kennedy)', ar='مرفق هبوط المكوك في كينيدي',
 fa_d='باند ۱۵٬۰۰۰ فوتیِ مرکز فضایی کندی، که به‌عنوان محل اصلی فرود شاتل ساخته شد و و همچنان باند بازگشت فضاپیماهای بالدار است. از ۲۰۱۵ اسپیس فلوریدا آن را برای ناسا اداره می‌کند. آخرین فرود ثبت‌شده، فضاپیمای بدون سرنشین X-37B (OTV-6) در ۱۲ نوامبر ۲۰۲۲ است؛ OTV-7 در ۷ مارس ۲۰۲۵ در وندنبرگ نشست. دریم‌چیسر نیز برای نخستین پروازش مجوز بازگشت در وندنبرگ گرفته، پس این باند فعلاً فقط گاه‌به‌گاه کاربرد دارد.',
 en_d='Kennedy’s 15,000-ft runway, built as the Space Shuttle’s primary landing site and still the home of winged-spacecraft returns. Space Florida has managed it since 2015 under an agreement with NASA. The last recorded landing is the uncrewed X-37B OTV-6 on 12 November 2022; OTV-7 landed at Vandenberg on 7 March 2025, and Dream Chaser has been licensed to land at Vandenberg for its first flight, so use here is currently only occasional.',
 ar_d='مدرج كينيدي بطول 15 ألف قدم، بُني ليكون موقع الهبوط الرئيسي للمكوك الفضائي، وما زال مأوى عودة المركبات المجنّحة. تديره Space Florida منذ 2015 بموجب اتفاق مع ناسا. آخر هبوط مسجل هو لمركبة X-37B غير المأهولة (OTV-6) في 12 نوفمبر 2022؛ وهبطت OTV-7 في فاندنبرغ في 7 مارس 2025، كما حصلت Dream Chaser على ترخيص الهبوط في فاندنبرغ لرحلتها الأولى، لذا فالاستخدام هنا متقطع حالياً.',
 activity_fa='گاه‌به‌گاه؛ آخرین فرود ثبت‌شده ۱۲ نوامبر ۲۰۲۲ (X-37B OTV-6).', activity_en='Occasional; last recorded landing 12 November 2022 (X-37B OTV-6).', activity_ar='متقطع؛ آخر هبوط مسجل 12 نوفمبر 2022 (X-37B OTV-6).')

# ---- LZ-1
setx('recovery-lz1',
 fa_d='نخستین منطقهٔ فرود زمینی بوسترهای فالکون و شاهد نخستین فرود زمینی تاریخ (۲۲ دسامبر ۲۰۱۵). پس از فرود Crew-11 در اوت ۲۰۲۵ این محل رسمی بازنشسته شد، چون اجارهٔ آن تمدید نشد؛ فرودهای زمینی کیپ به سکوی تازه کنار SLC-40 منتقل شد. با این حال، در دادهٔ پرتاب‌ها آخرین فرود، دو بوستر کناری فالکون هوی در ۲ اکتبر ۲۰۲۶ ثبت شده است.\n\nدر ۸ فوریهٔ ۲۰۲۴، مرحلهٔ اول فالکون ۹ پس از پرتاب ماهوارهٔ پِیس به این محل بازگشت. داده‌های پِیس به دانشمندان امکان می‌دهد پراکندگی فیتوپلانکتون‌ها را در اقیانوس‌های جهان هر روز بررسی کنند.'+src('fa','https://science.nasa.gov/blogs/pace/2024/02/08/the-falcon-9-sticks-its-landing/'),
 en_d='The first ground-landing zone for Falcon boosters and the site of the first-ever Falcon landing on land (22 December 2015). It was formally retired after the Crew-11 landing in August 2025 because its lease was not renewed, and Cape ground landings moved to the new pad beside SLC-40. Even so, the launch data record the side boosters of a Falcon Heavy landing here on 2 October 2026.\n\nOn 8 February 2024 the Falcon 9 first stage returned here after launching PACE. The satellite gives scientists a daily view of phytoplankton distribution across the world’s oceans.'+src('en','https://science.nasa.gov/blogs/pace/2024/02/08/the-falcon-9-sticks-its-landing/'),
 ar_d='أول منطقة هبوط أرضي لمعززات Falcon، وموقع أول هبوط أرضي لها (22 ديسمبر 2015). أُنهي العمل بها رسمياً بعد هبوط Crew-11 في أغسطس 2025 لعدم تجديد الإيجار، وانتقلت هبوطات كيب الأرضية إلى المنصة الجديدة بجوار SLC-40. ومع ذلك تسجّل بيانات الإطلاق هبوط المعززين الجانبيين لـFalcon Heavy هنا في 2 أكتوبر 2026.\n\nفي 8 فبراير 2024 عادت المرحلة الأولى من Falcon 9 إلى هنا بعد إطلاق PACE. ويتيح القمر الصناعي للعلماء رصد توزيع العوالق النباتية يومياً.'+src('ar','https://science.nasa.gov/blogs/pace/2024/02/08/the-falcon-9-sticks-its-landing/'),
 activity_fa='بازنشستهٔ رسمی از اوت ۲۰۲۵؛ آخرین فرود در دادهٔ پرتاب‌ها ۲ اکتبر ۲۰۲۶ (فالکون هوی).',
 activity_en='Formally retired from August 2025; latest landing in the launch data is 2 October 2026 (Falcon Heavy).',
 activity_ar='متقاعد رسمياً منذ أغسطس 2025؛ وآخر هبوط في بيانات الإطلاق 2 أكتوبر 2026 (Falcon Heavy).')

# ---- LZ-4 coordinates (pad level from LL2)
setx('recovery-lz4', lat=34.632994, lon=-120.615193, coordinate_precision='pad_level',
 coordinate_note_fa='نقطهٔ سطح سکو از دادهٔ پرتاب‌ها (Launch Library 2)؛ فاصله با نقطهٔ قبلی حدود ۱۸۰ متر بود.',
 coordinate_note_en='Pad-level point from the launch database (Launch Library 2); about 180 m from the previous reference.',
 coordinate_note_ar='نقطة على مستوى المنصة من قاعدة بيانات الإطلاق (Launch Library 2)؛ تبعد نحو 180 م عن المرجع السابق.')

# ---- White Sands
setx('recovery-white-sands',
 fa_d='بندر فضایی وایت سندز محل فرود شاتل کلمبیا در STS-3 (۳۰ مارس ۱۹۸۲) بود، چون باند اصلی ادواردز زیر آب رفته بود. ناسا پس از ۲۰۱۱ آن را به حالت آماده‌به‌کار برد و تابستان ۲۰۱۲ به محدودهٔ موشکی وایت سندز واگذار کرد. این محل در ۷ سپتامبر ۲۰۲۴ دوباره دیده شد: کپسول بوئینگ استارلاینر در آزمایش سرنشین‌دار (CFT) بدون خدمه همین‌جا فرود آمد. پروازِ بعدی (استارلاینر-۱) زودتر از ژانویهٔ ۲۰۲۷ نیست، پس محل فعلاً خفته است.',
 en_d='White Sands Space Harbor hosted Columbia’s landing on STS-3 (30 March 1982), when the main runway at Edwards was flooded. NASA mothballed it after 2011 and handed it to White Sands Missile Range in summer 2012. It returned to use on 7 September 2024, when Boeing’s Starliner landed here uncrewed after its Crew Flight Test. The next flight (Starliner-1) is not before January 2027, so the site is dormant for now.',
 ar_d='استضاف ميناء وايت ساندز الفضائي هبوط المكوك كولومبيا في STS-3 (30 مارس 1982) بعدما غمرت المياه المدرج الرئيسي في إدواردز. أوقفت ناسا العمل به بعد 2011 وسلّمته إلى ميدان وايت ساندز للصواريخ في صيف 2012. وعاد إلى الاستخدام في 7 سبتمبر 2024 حين هبطت كبسولة Starliner من بوينغ هنا دون طاقم بعد رحلتها التجريبية المأهولة. والرحلة التالية (Starliner-1) لن تكون قبل يناير 2027، فالموقع خامل حالياً.')

# ---- Utah
setx('recovery-utah',
 fa_d='محدودهٔ آزمایش و تمرین یوتا (UTTR) گسترده‌ترین محدودهٔ زمینی بازگشت نمونه و کپسول در آمریکاست. کپسول نمونهٔ اسیریس‌رکس با خاک سیارک بنو در ۲۴ سپتامبر ۲۰۲۳ بخش داگ‌وی همین محدوده فرود آمد و نخستین کپسول تجاری واردا (W-1) در ۲۱ فوریهٔ ۲۰۲۴. از آن پس، فرود کپسولی دیگری در دادهٔ ما نیست؛ بازگشت‌های واردا حالا بیشتر در استرالیا (کونیبا) انجام می‌شود.',
 en_d='The Utah Test and Training Range (UTTR) is the largest land range in the US for sample and capsule returns. OSIRIS-REx’s Bennu sample capsule landed on its Dugway portion on 24 September 2023, and Varda’s first commercial capsule (W-1) landed on 21 February 2024. No later capsule landing appears in our data; Varda’s returns now mostly take place in Australia (Koonibba).',
 ar_d='ميدان يوتا للاختبار والتدريب (UTTR) أكبر ميدان بري في الولايات المتحدة لاستعادة العينات والكبسولات. هبطت كبسولة عينة بينو من OSIRIS-REx في جزئه التابع لداغواي في 24 سبتمبر 2023، وهبطت أول كبسولة تجارية لـVarda (W-1) في 21 فبراير 2024. ولا يظهر في بياناتنا هبوط كبسولة لاحق؛ إذ صارت عودات Varda تتم غالباً في أستراليا (كونيبا).')

# ---- Koonibba
setx('recovery-koonibba',
 fa_d='محدودهٔ بازگشت کپسول‌های تجاری واردا در استرالیای جنوبی، با ووومرا فرق دارد. ساوترن لانچ آن را با همکاری مردم بومی کونیبا اداره می‌کند. در ۲۰۲۶ چند کپسول واردا اینجا نشستند؛ از جمله W-5 در ۲۹ ژانویه، W-6 در ۱۹ مه و W-7 در ۵ دسامبر. انتخاب این محل نشان می‌دهد بازگشت تجاری از فضا به محدوده‌ای باز و کم‌جمعیت نیاز دارد.',
 en_d='A commercial return range for Varda capsules in South Australia, distinct from Woomera. Southern Launch operates it with the Koonibba community. In 2026 several Varda capsules landed here, including W-5 on 29 January, W-6 on 19 May and W-7 on 5 December. The choice shows that commercial returns from orbit need open, sparsely populated ground.',
 ar_d='ميدان لعودة كبسولات Varda التجارية في جنوب أستراليا، وهو غير ووميرا. تديره Southern Launch بالتعاون مع مجتمع كونيبا. وفي 2026 هبطت هنا عدة كبسولات لـVarda، منها W-5 في 29 يناير وW-6 في 19 مايو وW-7 في 5 ديسمبر. ويُظهر اختياره أن العودة التجارية من المدار تحتاج أرضاً مفتوحة قليلة السكان.')

# ---- Starship Indian Ocean
setx('recovery-starship-indian', lat=-19.0, lon=107.0, coordinate_source_url='https://en.wikipedia.org/wiki/List_of_Starship_launches', coordinate_precision='representative',
 coordinate_note_fa='نقطهٔ مرجع ناحیهٔ آب‌نشینی پروازهای ۱۰ و ۱۱ (حدود ۱۹ درجهٔ جنوبی و ۱۰۷ درجهٔ شرقی)، نه موقعیت دقیق هر آب‌نشینی.',
 coordinate_note_en='A reference for the Flight 10 and 11 splashdown area (about 19°S, 107°E), not the exact position of each splashdown.',
 coordinate_note_ar='نقطة مرجعية لمنطقة هبوط الرحلتين 10 و11 (نحو 19° جنوباً و107° شرقاً)، وليست موضع كل هبوط بدقة.',
 fa_d='پهنهٔ دورافتاده‌ای در اقیانوس هند، شمال‌غرب استرالیای غربی، که پروازهای آزمایشی استارشیپ در آن آب‌نشینی کنترل‌شدهٔ طبقهٔ بالایی را تمرین می‌کنند. وسیله طبق طراحی بازیابی نمی‌شود؛ هدف، اثبات بازگشت سالم از جو است. از پرواز ۱۴ (۲۸ سپتامبر ۲۰۲۶) آب‌نشینی در شمال اقیانوس آرام نزدیک هاوایی انجام شده و این ناحیه کمتر به کار می‌رود.\n\nدر مارس ۲۰۲۴ اداره هوانوردی فدرال آمریکا ارزیابی زیست‌محیطی مربوط به فرودهای پیشنهادی استارشیپ در اقیانوس هند را منتشر کرد. این سند حداکثر ده عملیات فرود را با تمرکز بر منابع زیستی بررسی می‌کند و به این نتیجه می‌رسد که اقدام پیشنهادی اثر معناداری ایجاد نمی‌کند. این نتیجهٔ ارزیابی پیش از تصمیم است، نه پایش تجربی پیامدهای هر مأموریت.'+src('fa','https://www.faa.gov/media/76836#page=24'),
 en_d='A remote zone in the Indian Ocean, northwest of Western Australia, where Starship test flights rehearse controlled upper-stage splashdowns. By design the vehicle is not recovered; the goal is proving survivable reentry. Since Flight 14 (28 September 2026) the splashdown took place in the North Pacific near Hawaii, so this zone is now used less.\n\nIn March 2024 the US Federal Aviation Administration published an environmental assessment of proposed Starship landings in the Indian Ocean. It examines up to ten landing operations, focusing on biological resources, and concludes the proposed action would not cause significant impacts. That is a pre-decision assessment, not empirical monitoring of each mission’s effects.'+src('en','https://www.faa.gov/media/76836#page=24'),
 ar_d='منطقة نائية في المحيط الهندي شمال غرب أستراليا الغربية تتدرب فيها رحلات Starship التجريبية على الهبوط المائي المتحكَّم به للمرحلة العليا. ولا تُستعاد المركبة بحسب التصميم؛ والهدف إثبات العودة الآمنة عبر الغلاف الجوي. ومنذ الرحلة 14 (28 سبتمبر 2026) جرى الهبوط المائي في شمال المحيط الهادئ قرب هاواي، فصارت هذه المنطقة أقل استخداماً.\n\nفي مارس 2024 نشرت إدارة الطيران الفيدرالية الأمريكية تقييماً بيئياً لعمليات هبوط Starship المقترحة في المحيط الهندي، ويدرس ما يصل إلى عشر عمليات هبوط مع التركيز على الموارد الحيوية، ويخلص إلى أن الإجراء المقترح لن يسبب آثاراً جسيمة. هذا تقييم سابق للقرار، لا رصد تجريبي لآثار كل مهمة.'+src('ar','https://www.faa.gov/media/76836#page=24'),
 activity_fa='گاه‌به‌گاه؛ آخرین آب‌نشینی ثبت‌شده در این ناحیه پرواز ۱۳ (۲۴ ژوئیهٔ ۲۰۲۶).', activity_en='Occasional; last recorded splashdown here was Flight 13 (24 July 2026).', activity_ar='متقطع؛ آخر هبوط مائي مسجل هنا الرحلة 13 (24 يوليو 2026).')

# ---- Jacklyn
setx('recovery-jacklyn',
 activity_fa='گاه‌به‌گاه؛ فرود NG-2 (۱۳ نوامبر ۲۰۲۵) موفق و فرود دوبارهٔ همان بوستر در NG-3 (۱۹ آوریل ۲۰۲۶) موفق بود. طبق گزارش‌ها نیو گلن در ۲۸ مه ۲۰۲۶ در آزمون استاتیک روی LC-36 دچار انفجار شد و پروازِ بعدی زودتر از ژانویهٔ ۲۰۲۷ نیست.',
 activity_en='Occasional; the NG-2 landing (13 November 2025) succeeded, and the reflown booster landed again on NG-3 (19 April 2026). Reports say New Glenn was lost in a static-fire explosion at LC-36 on 28 May 2026, with the next flight not before January 2027.',
 activity_ar='متقطع؛ نجح هبوط NG-2 (13 نوفمبر 2025) ونجح هبوط المعزز نفسه مجدداً في NG-3 (19 أبريل 2026). وتفيد التقارير بتعرض New Glenn لانفجار أثناء اختبار الإشعال الثابت في LC-36 يوم 28 مايو 2026، ولن تكون الرحلة التالية قبل يناير 2027.',
 coordinate_note_fa='مرجع بندر مبدأ، نه موقعیت فرود؛ فرودها در دریا و هر بار در نقطه‌ای دیگر رخ می‌دهد. نقطهٔ بندر هنوز در سطح اسکله تأیید نشده است.',
 coordinate_note_en='A home-port reference, not a landing position; landings occur at sea at a different position each mission. The berth-level point is not yet confirmed.',
 coordinate_note_ar='مرجع لميناء الأصل وليس موضع هبوط؛ فالهبوط يتم في البحر وفي موضع مختلف كل مرة. ولم تُؤكَّد نقطة الرصيف بعد.')

# ---- Dragon gulf / pacific
setx('recovery-dragon-gulf',
 coordinate_note_fa='یک نقطهٔ مرجع برای خلیج مکزیک؛ فرود Demo-2 مقابل پنساکولا و فرود Crew-9 حدود ۴۰۰ کیلومتر شرق‌تر، نزدیک تالاهاسی بود.',
 coordinate_note_en='One reference point for the Gulf; the Demo-2 splashdown was off Pensacola and Crew-9’s about 400 km further east, near Tallahassee.',
 coordinate_note_ar='نقطة مرجعية واحدة للخليج؛ جرى هبوط Demo-2 قبالة بنساكولا وهبوط Crew-9 على بعد نحو 400 كم شرقاً قرب تالاهاسي.')
S['recovery-dragon-pacific']['activity_fa']='فعال؛ بازگشت‌های سرنشین‌دار و (طبق دادهٔ پرتاب‌ها) باری دراگون در این پهنه ادامه دارد. بازگشت باری CRS-35 در نوامبر ۲۰۲۶ ثبت شده است.'
S['recovery-dragon-pacific']['activity_en']='Active; crewed Dragon returns continue here, and per launch data cargo Dragon returns here too. A CRS-35 cargo return in November 2026 is recorded.'
S['recovery-dragon-pacific']['activity_ar']='نشط؛ تتواصل هنا عودة Dragon المأهولة، وتفيد بيانات الإطلاق بعودة Dragon للشحن إلى هنا أيضاً. سُجّلت عودة شحن CRS-35 في نوفمبر 2026.'
for i in ['recovery-jrti','recovery-starbase-catch','recovery-kennedy-runway','recovery-lz1','recovery-lz4','recovery-white-sands','recovery-utah','recovery-koonibba','recovery-starship-indian','recovery-jacklyn','recovery-dragon-gulf','recovery-dragon-pacific']:
    S[i]['reviewed_on']=REV
J['reviewed_on']=REV
json.dump(J,open(P,'w'),ensure_ascii=False,indent=1)
print('ok')
