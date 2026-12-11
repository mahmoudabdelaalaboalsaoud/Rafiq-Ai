/* ---------------- 2) PRICE ESTIMATION ---------------- */
// REAL_LISTINGS: سجلات فعلية مجموعة يدويًا من مواقع سيارات مصرية موثوقة (هتلاقي، دوبيزل، ملك كارز...)
// كل سجل هو إعلان حقيقي واحد بتاريخ جمع معروف — مش أسعار بيع نهائية، دي أسعار طلب/إعلانات.
// أضف هنا أي بيانات جديدة تجمعها يوميًا؛ كل ما السجلات تزيد كل ما التقدير يبقى أدق.
const REAL_LISTINGS = {
  'سيراتو': { // كيا سيراتو — جُمعت 2026-08-21 → 2026-08-24 (2024: جيل K3 الجديد كليًا، مختلف عن Grand Cerato القديم)، ودُمجت دفعة 2026-09-24 لسنوات 2021-2023 (جديدة) و2024 (إضافة)؛ موديل 2025 لسه صفر إعلانات فردية مؤهلة بعد محاولة كاملة — راجع BASE_PRICES
    2015: [
      {price:830000, km:179000, source:'hatla2ee'},
      {price:650000, km:150000, source:'hatla2ee'},
      {price:670000, km:213000, source:'hatla2ee'},
      {price:825000, km:146000, source:'dubizzle'},
      {price:620000, km:140000, source:'malekcars', note:'فبريكا داخلي ورشة أجزاء خارجية، محرك وفتيس ممتاز'},
      {price:650000, km:null, source:'lam7cars', note:'الفئة الثانية؛ فابريكة بمواصفات أمان ورفاهية متكاملة', url:'https://lam7cars.com/listing/kia-cerato-2015-second-category-excellent-condition-gray/', date:'2026-08-24'},
      {price:750000, km:110000, source:'hatla2ee', note:'اول فئة؛ فابريكا بالكامل عدا خدوش بسيطة جدًا', url:'https://eg.hatla2ee.com/en/car/kia/cerato/7272198', date:'2026-08-27'},
      {price:625000, km:213000, source:'hatla2ee', note:'اول فئة؛ فابريكة بالكامل؛ العربية كانت مسروقة ورجعت بشاسيه جديد', url:'https://eg.hatla2ee.com/en/car/kia/cerato/7248758', date:'2026-08-28'},
    ],
    2021: [ // جُمعت 2026-09-24، 4 إعلانات (عينة ناقصة رغم تجاوز الحد الأدنى، بعض حقول الفئة غير معروضة)
      {price:950000, km:200000, source:'dubizzle', note:'جراند سيراتو؛ مستعمل؛ مالك أول؛ فئة أولى؛ فابريكا بالكامل حسب الوصف؛ السيوف، الإسكندرية', url:'https://www.dubizzle.com.eg/ad/%D9%83%D9%8A%D8%A7-%D8%B3%D9%8A%D8%B1%D8%A7%D8%AA%D9%88-2021-ID208919679.html', date:'2026-09-10 تقريبًا (منذ أسبوعين وقت الجمع في 2026-09-24)'},
      {price:900000, km:240000, source:'dubizzle', note:'جراند سيراتو؛ مستعمل؛ فابريكا بالكامل ودون دهانات؛ عين شمس، القاهرة', url:'https://www.dubizzle.com.eg/ad/%D9%83%D9%8A%D8%A7-%D8%B3%D9%8A%D8%B1%D8%A7%D8%AA%D9%88-2021-%D8%AC%D8%B1%D8%A7%D9%86%D8%AF-%D9%81%D8%A7%D8%A8%D8%B1%D9%8A%D9%83%D8%A7-kia-grand-cerato-2021-ID208918206.html', date:'2026-09-10 تقريبًا (منذ أسبوعين وقت الجمع في 2026-09-24)'},
      {price:920000, km:106000, source:'dubizzle', note:'جراند سيراتو؛ مستعمل؛ فابريكا بالكامل؛ صيانات منتظمة؛ الفئة الثانية؛ الدقي، الجيزة؛ قابل للتفاوض', url:'https://www.dubizzle.com.eg/ad/grand-cerato-2021-%D9%81%D8%A7%D8%A8%D8%B1%D9%8A%D9%83%D9%87-ID208906859.html', date:'2026-09-03 تقريبًا (منذ 3 أسابيع وقت الجمع في 2026-09-24)'},
      {price:840000, km:95000, source:'yallamotor', note:'حالة Used؛ الفئة الثانية حسب الوصف؛ حالة ممتازة داخليًا وخارجيًا؛ بلا حوادث حسب الصفحة؛ الجيزة', url:'https://egypt.yallamotor.com/used-cars/kia/cerato/2021/used-kia-cerato-2021-giza-2088650', date:'⚠️ آخر تحديث للصفحة 2026-02-04 — إعلان قديم نسبيًا وقت الجمع في 2026-09-24'},
    ],
    2022: [ // جُمعت 2026-09-24، 7 إعلانات (تجاوزت الحد الأدنى)
      {price:950000, km:98000, source:'hatla2ee', note:'مستخدم؛ فابريكا بالكامل عدا جزء في باب الشنطة؛ مثبت سرعة؛ شاشة؛ كاميرا خلفية؛ حساس خلفي؛ القاهرة', url:'https://eg.hatla2ee.com/ar/car/kia/cerato/7288623', date:'2026-09-20'},
      {price:1300000, km:67000, source:'hatla2ee', note:'مستخدم مستورد؛ مواصفات خليجي؛ أعلى فئة؛ صيانات توكيل؛ فابريكا بالكامل؛ حالة ممتازة؛ 6 أكتوبر', url:'https://eg.hatla2ee.com/ar/car/kia/cerato/7287552', date:'2026-09-19'},
      {price:1025000, km:148000, source:'hatla2ee', note:'⚠️ مانيوال/ديزل كما ورد بالإعلان (قيم غير معتادة لسيراتو، يلزم التحقق من عدم وجود خطأ إدخال)؛ مستخدم؛ فابريكا بالكامل؛ صيانات توكيل؛ فرش جلد جديد؛ رخصة سنتين ونصف؛ 6 أكتوبر', url:'https://eg.hatla2ee.com/ar/car/kia/cerato/7286989', date:'2026-09-18'},
      {price:990000, km:120000, source:'dubizzle', note:'جراند سيراتو؛ مستعمل؛ فئة رابعة Highline؛ فابريكا بالكامل عدا رفرف وإكصدام وجزء من الكبوت؛ دواخل زيرو؛ توكيل واحد؛ العبور، القاهرة', url:'https://www.dubizzle.com.eg/ad/%D9%83%D9%8A%D8%A7-%D8%AC%D8%B1%D8%A7%D9%86%D8%AF-%D8%B3%D9%8A%D8%B1%D8%A7%D8%AA%D9%88-2022-ID209035745.html', date:'2026-09-23 تقريبًا (منذ 17 ساعة وقت الجمع في 2026-09-24)'},
      {price:1020000, km:148000, source:'dubizzle', note:'مستعمل؛ فابريكا بالكامل؛ صيانات توكيل؛ سيارة بيتية؛ فرش جلد جديد؛ رخصة سنتين ونصف؛ 6 أكتوبر، الجيزة؛ تنزيل السعر لسرعة البيع حسب الوصف', url:'https://www.dubizzle.com.eg/ad/%D9%83%D9%8A%D8%A7-%D8%B3%D9%8A%D8%B1%D8%A7%D8%AA%D9%88-2022%D9%81%D8%A7%D8%A8%D8%B1%D9%8A%D9%83%D8%A7-%D8%A8%D8%A7%D9%84%D9%83%D8%A7%D9%85%D9%84-ID208944383.html', date:'2026-09-17 تقريبًا (منذ أسبوع وقت الجمع في 2026-09-24)'},
      {price:1050000, km:83000, source:'dubizzle', note:'مستعمل؛ فابريكا بالكامل؛ رخصة 3 سنوات؛ بطارية وكاوتش جديدان؛ مدينة بني سويف', url:'https://www.dubizzle.com.eg/ad/kia-cerato-2022-2022-ID208938177.html', date:'2026-09-10 تقريبًا (منذ أسبوعين وقت الجمع في 2026-09-24)'},
      {price:1350000, km:22000, source:'yallamotor', note:'⚠️ آخر تحديث للصفحة 2025-03-22 — إعلان قديم جدًا وقت الجمع في 2026-09-24، السعر غير موثوق للمقارنة الحالية؛ جراند سيراتو؛ مستعملة؛ حالة ممتازة من الداخل والخارج؛ دون حوادث؛ تحت الضمان؛ القاهرة الجديدة', url:'https://egypt.yallamotor.com/ar/used-cars/kia/grand-cerato/2022/used-kia-grand-cerato-2022-cairo-1735897', date:'2025-03-22 (تاريخ تحديث الصفحة)'},
    ],
    2023: [ // جُمعت 2026-09-24، إعلانان مؤهلان فقط بعد استبعاد إعلان دوبيزل بسعر 1,350,000 (وُصف بحالة الزيرو رغم خانة Used) — عينة ناقصة
      {price:1100000, km:93000, source:'contactcars', note:'جراند سيراتو؛ مستعملة؛ وارد الكويت؛ سيرفس منتظم؛ جنوط وحساس وشاشة وكاميرا خلفية؛ حماية خارجية وداخلية؛ فيصل، الجيزة', url:'https://www.contactcars.com/ar/used-cars/kia-grand_cerato/8b62745809d7', date:'2026-08-24 تقريبًا (منذ شهر وقت الجمع في 2026-09-24)'},
      {price:1250000, km:49500, source:'opensooq', note:'جراند سيراتو؛ Used؛ مواصفات خليجية وارد الكويت؛ 4 إطارات جديدة؛ سيرفس منتظم؛ بلا حوادث أو خربوش؛ فابريكا بره وجوه؛ رخصة حتى 08/2029؛ مدينة العبور، القاهرة', url:'https://eg.opensooq.com/en/search/286250070', date:'2026-08-28'},
    ],
    2024: [ // تنبيه: ده جيل K3 الجديد، مختلف كليًا عن Grand Cerato القديم (2015 وما قبله) — مش مقارنة عادلة بينهم
      {price:1320000, km:null, source:'lam7cars', note:'جيل K3 الجديد؛ أعلى المواصفات عدا فتحة السقف؛ وارد كوريا فيس ليفت', url:'https://lam7cars.com/listing/kia-cerato-2024-k3-top-specs-no-sunroof-korea-facelift/', date:'2026-08-24'},
      {price:1400000, km:12500, source:'hatla2ee', note:'أوتوماتيك، بنزين؛ الجيزة؛ لا يوجد وصف حالة تفصيلي في الإعلان الأصلي', url:'https://eg.hatla2ee.com/en/car/kia/K3/7268412', date:'2026-08-20'},
      {price:1199000, km:20000, source:'hatla2ee', note:'أوتوماتيك، بنزين؛ التجمع الخامس، القاهرة الجديدة؛ وارد كوريا، أعلى مواصفات كورية، وصف تسويقي عام بدون تفاصيل فنية', url:'https://eg.hatla2ee.com/en/car/kia/K3/7264536', date:'2026-08-13'},
      {price:1330000, km:2900, source:'hatla2ee', note:'أوتوماتيك، بنزين؛ سموحة؛ الفئة الثانية؛ مواصفات خليجية؛ كسر زيرو؛ رخصة سنتين؛ مانع تزحلق، ليد أمامي، تكييف خلفي، حساسات إطارات وخلفية', url:'https://eg.hatla2ee.com/en/car/kia/K3/7208324', date:'2026-08-11'},
      {price:3000000, km:53500, source:'hatla2ee', note:'⚠️ سعر مرتفع بشكل غير معتاد مقارنة ببقية عينة 2024، ربما خطأ إدخال أو مواصفات نادرة؛ الوقود مذكور في الصفحة كـ"هجين قابلة للشحن" (غير شائع لسيراتو، يلزم فحص المستندات)؛ مستخدم؛ أبيض؛ القاهرة', url:'https://eg.hatla2ee.com/ar/car/kia/cerato/7288570', date:'2026-09-20'},
      {price:1230000, km:55000, source:'dubizzle', note:'جراند سيراتو؛ مستعمل؛ خليجي؛ فابريكا بالكامل دون خربوش؛ الفئة الثانية؛ مدينة نصر، القاهرة', url:'https://www.dubizzle.com.eg/ad/%D9%83%D9%8A%D8%A7-%D8%B3%D9%8A%D8%B1%D8%A7%D8%AA%D9%88-2024-kia-grand-cerato-ID208996641.html', date:'2026-09-17 تقريبًا (منذ أسبوع وقت الجمع في 2026-09-24)'},
      {price:1300000, km:4000, source:'dubizzle', note:'سيراتو K3؛ مستعمل؛ فابريكا بالكامل؛ أعلى فئة Highline؛ رخصة سنة باسم المالك؛ 6 أكتوبر، الجيزة؛ الصفحة لا تصفه زيرو أو كسر زيرو', url:'https://www.dubizzle.com.eg/ad/kia-cerato-k3-2024-ID208991911.html', date:'2026-09-17 تقريبًا (منذ أسبوع وقت الجمع في 2026-09-24)'},
    ]
  },
  'كورولا': { // تويوتا كورولا — جُمعت 2026-08-21 → 2026-08-23 (2017 و2023: لم يُعثر على بيانات كافية رغم تجربة 3 مصادر)، ودُمجت دفعة 2026-09-17 لسنوات 2024-2026 (موديل 2027 لسه مفيش عليه مستعمل حقيقي، راجع BASE_PRICES)، ودُمجت دفعة 2026-09-24 لموديل 2020 (استبدال كامل بـ5 إعلانات من 4 مصادر، بعد استبعاد أي إعلان مر عليه أكتر من 60 يوم)
    2015: [
      {price:900000, km:64000, source:'hatla2ee', note:'حالة ممتازة، كسر زيرو، أول يد'},
      {price:850000, km:null, source:'hatla2ee'},
      {price:870000, km:null, source:'hatla2ee'},
      {price:830000, km:110000, source:'hatla2ee'},
      {price:790000, km:135000, source:'hatla2ee'},
      {price:700000, km:136000, source:'hatla2ee', note:'التكييف لا يعمل، رشوش متفرقة'},
      {price:695000, km:190000, source:'hatla2ee'},
      {price:620000, km:null, source:'hatla2ee', note:'رشة كاملة تقريبًا، خبطة خفيفة بالشنطة، لحام بالعتبة'},
      {price:810000, km:190000, source:'hatla2ee', note:'من معرض؛ فابريكة بالكامل عدا اكصدامين', url:'https://eg.hatla2ee.com/en/car/toyota/corolla/7270859', date:'2026-08-25'},
      {price:850000, km:0, source:'hatla2ee', note:'خليجي؛ الوصف يذكر عداد 120 (تناقض مع عمود الكيلومترات)؛ شركة بالكامل معاد حتة بسيطة في باب شمال خلفي', url:'https://eg.hatla2ee.com/en/car/toyota/corolla/7271739', date:'2026-08-26'},
      {price:770000, km:150000, source:'hatla2ee', note:'شركة بالكامل عدا بعض الرشات في الجانبين وراشة شنب', url:'https://eg.hatla2ee.com/en/car/toyota/corolla/7271336', date:'2026-08-26'},
    ],
    2016: [
      {price:600000, km:null, source:'hatla2ee', note:'الحالة غير مذكورة'},
      {price:800000, km:171000, source:'hatla2ee', note:'مالك من السعودية؛ فابريكا بالكامل من الداخل والخارج'},
      {price:625000, km:null, source:'hatla2ee', note:'الحالة غير مذكورة'},
    ],
    2018: [
      {price:800000, km:113000, source:'hatla2ee', note:'راشة خارج بالكامل؛ ملاحظة داخلية حسب الإعلان'},
      {price:1000000, km:162000, source:'hatla2ee', note:'فابريكة دواخل؛ صيانة حديثة وبطارية جديدة'},
      {price:825000, km:137000, source:'hatla2ee', note:'فابريكة دواخل؛ رشة خارجية عدا السقف؛ كاوتش جديد'},
      {price:780000, km:240000, source:'hatla2ee', note:'فابريكة بالكامل؛ عفشة مجددة؛ كبالن تحتاج تغيير'},
    ],
    2019: [
      {price:980000, km:105000, source:'hatla2ee', note:'غير مذكور'},
      {price:1050000, km:167000, source:'hatla2ee', note:'غير مذكور'},
      {price:1050000, km:85000, source:'hatla2ee', note:'بدون حوادث'},
      {price:925000, km:null, source:'lam7cars', note:'الفئة الأولى؛ فابريكة بالكامل؛ صيانة منتظمة', url:'https://lam7cars.com/listing/toyota-corolla-2019-first-category-excellent-condition/', date:'2026-08-24'},
      {price:995000, km:null, source:'lam7cars', note:'الفئة الرابعة؛ فابريكة بالكامل؛ فتحة سقف وبصمة؛ صيانات توكيل', url:'https://lam7cars.com/listing/toyota-corolla-2019-fourth-category-fabrika-low-mileage/', date:'2026-08-24'},
    ],
    2020: [ // استُبدلت دفعة 2026-08-21 القديمة أحادية المصدر بالكامل بدفعة 2026-09-24 من 4 مصادر؛ استُبعد إعلانا يلا موتور اللي آخر تحديث لهم 2025-12-28 و2025-11-07 لتجاوزهم حد 60 يوم من تاريخ الجمع
      {price:980000, km:230000, source:'hatla2ee', note:'مدينة السادات، المنوفية؛ Used Toyota Corolla 2020 For Sale Sadat City', url:'https://eg.hatla2ee.com/en/car/toyota/corolla/7239380', date:'نُشر 2026-07-03؛ آخر تحديث 2026-09-16'},
      {price:1050000, km:130000, source:'dubizzle', note:'من المالك مباشر؛ فابريكا بالكامل عدا رفرف أمامي؛ الفئة الثانية؛ القاهرة الجديدة، القاهرة', url:'https://www.dubizzle.com.eg/ad/toyota-corolla-2020-ID209019719.html', date:'2026-09-19 تقريبًا (منذ 5 أيام وقت الجمع في 2026-09-24)'},
      {price:1080000, km:129000, source:'dubizzle', note:'الفئة الثانية؛ فابريكا بالكامل؛ مدينة بني سويف، بني سويف؛ المعاينة في معرض العالمية', url:'https://www.dubizzle.com.eg/ad/%D8%AA%D9%88%D9%8A%D9%88%D8%AA%D8%A7-%D9%83%D9%88%D8%B1%D9%88%D9%84%D8%A7-%D9%A2%D9%A0%D9%A2%D9%A0-%D8%A7%D9%84%D9%81%D8%A6%D8%A9-%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A%D8%A9-ID208969471.html', date:'2026-09-10 تقريبًا (منذ أسبوعين وقت الجمع في 2026-09-24)'},
      {price:1020000, km:105000, source:'contactcars', note:'خليجي؛ بصمة؛ ناقل CVT؛ محرك 1.6L؛ بنها، القليوبية؛ قابل للتفاوض', url:'https://www.contactcars.com/en/used-cars/toyota-corolla/3ee30637c216', date:'2026-08-30 تقريبًا (منذ 25 يومًا وقت الجمع في 2026-09-24)'},
      {price:1045000, km:93000, source:'yallamotor', note:'الفئة الأولى متعدلة للثانية؛ فابريكا بالكامل عدا اكصدامين؛ صيانات توكيل بالفواتير؛ رخصة سنة؛ القاهرة، المعادي؛ السعر نهائي كاش وغير قابل للتفاوض حسب الوصف', url:'https://egypt.yallamotor.com/used-cars/toyota/corolla/2020/used-toyota-corolla-2020-cairo-2133700', date:'آخر تحديث 2026-08-31'},
    ],
    2021: [
      {price:1250000, km:60000, source:'hatla2ee', note:'غير مذكور'},
      {price:1150000, km:49000, source:'hatla2ee', note:'غير مذكور'},
      {price:1050000, km:135000, source:'hatla2ee', note:'مالك أول وصيانة وكالة'},
      {price:1185000, km:126000, source:'hatla2ee', note:'غير مذكور'},
      {price:900000, km:183000, source:'hatla2ee', note:'غير مذكور'},
      {price:995000, km:178000, source:'Baraka Auto (معرض بركة، القاهرة)', note:'الفئة الثالثة Smart؛ فضي فابريكة سقف ودواخل (رشة حزام نظافة)؛ صيانات توكيل من الزيرو؛ رخصة حتى 12-2026 مرور الشرطة؛ بصمة، عداد ديجيتال، زينون عالي وواطي، حساسات أمامية وخلفية، ليدات أمامية وخلفية، مثبت سرعة وتارة مالتي، جنوط سبور', url:'https://www.facebook.com/share/14onkTUUfig/', date:'2026-09'},
    ],
    2022: [
      {price:1400000, km:85000, source:'hatla2ee', note:'غير مذكور'},
      {price:1100000, km:140000, source:'hatla2ee', note:'غير مذكور'},
      {price:1200000, km:80000, source:'hatla2ee', note:'غير مذكور'},
      {price:1300000, km:15000, source:'hatla2ee', note:'وقود ديزل كما ورد بالإعلان'},
      {price:1100000, km:113000, source:'hatla2ee', note:'غير مذكور'},
      {price:985000, km:95000, source:'hatla2ee', note:'وقود ديزل كما ورد بالإعلان'},
    ],
    2024: [ // جُمعت 2026-09-17، 5 روابط فردية من هتلاقي فقط
      {price:1425000, km:15000, source:'hatla2ee', note:'فئة Smart؛ مالك أول؛ صيانات توكيل؛ رخصة 3 سنوات؛ بدون ملاحظات؛ شاشة وكاميرا', url:'https://eg.hatla2ee.com/ar/car/toyota/corolla/7271411', date:'2026-08-26'},
      {price:1350000, km:69000, source:'hatla2ee', note:'الفئة الثالثة؛ أول مالك؛ فابريكا بالكامل من الداخل والخارج عدا رفرف أمامي تم تغييره في التوكيل؛ شاشة Android ونظام ملاحة؛ فرش جلد', url:'https://eg.hatla2ee.com/ar/car/toyota/corolla/7279050', date:'2026-09-06'},
      {price:1350000, km:58000, source:'hatla2ee', note:'فئة Active؛ مالك أول من الزيرو؛ أغلب الاستخدام سفر؛ البائع ذكر أن السيارة تحتاج للبيع بسبب شراء سيارة بديلة؛ يبدو قابلًا للتفاوض وفق الوصف', url:'https://eg.hatla2ee.com/ar/car/toyota/corolla/7278143', date:'2026-09-11'},
      {price:1350000, km:30000, source:'hatla2ee', note:'الفئة الثانية؛ فابريكا بالكامل؛ صيانات؛ وسائد هوائية وABS؛ حساسات ركن؛ تحكم بالطارة؛ مثبت سرعة؛ شاشة وكاميرا', url:'https://eg.hatla2ee.com/ar/car/toyota/corolla/7274678', date:'2026-09-01'},
      {price:1330000, km:39000, source:'hatla2ee', note:'فئة Smart؛ فئة ثالثة؛ بصمة؛ فابريكا من الداخل والخارج؛ فرش جلد؛ بطارية جديدة؛ صيانات توكيل؛ استبن لم يستخدم', url:'https://eg.hatla2ee.com/ar/car/toyota/corolla/7285415', date:'2026-09-15'},
    ],
    2025: [ // جُمعت 2026-09-17؛ إعلانا الفيوم متشابهان جدًا (سعر/عداد/فئة/لون متطابقة تقريبًا برقمي إعلان مختلفين) وقد يكونا نفس السيارة — أُدرج واحد فقط تفاديًا لتكرار وهمي في المتوسط
      {price:1550000, km:25000, source:'hatla2ee', note:'فئة Elegance؛ حالة مستخدم؛ اللون أزرق داكن؛ فتحة سقف، فرش جلد، شاشة، كاميرا، مثبت سرعة وحساسات', url:'https://eg.hatla2ee.com/ar/car/toyota/corolla/7267662', date:'2026-08-19'},
      {price:1420000, km:100000, source:'hatla2ee', note:'فئة Smart / أعلى فئة مع فتحة سقف؛ فابريكا بالكامل عدا الإكصدام الأمامي؛ صيانة بالشركة حتى 90 ألف كم؛ اللون أبيض', url:'https://eg.hatla2ee.com/ar/car/toyota/corolla/7272827', date:'2026-09-04'},
      {price:1800000, km:1000, source:'hatla2ee', note:'حالة مستخدم؛ اللون أبيض؛ حالة جيدة جدًا مع فرش جلد؛ الفئة غير معروضة بوضوح؛ عداد منخفض جدًا يحتاج فحصًا إضافيًا للتأكد إنه مستعمل فعليًا وليس كسر زيرو', url:'https://eg.hatla2ee.com/ar/car/toyota/corolla/7281426', date:'2026-09-09'},
      {price:1500000, km:27000, source:'hatla2ee', note:'فئة Smart؛ حالة مستخدم؛ اللون Ash gray؛ حالة فابريكا وكاميرا خلفية', url:'https://eg.hatla2ee.com/ar/car/toyota/corolla/7280383', date:'2026-09-08'},
      {price:1650000, km:17000, source:'contactcars', note:'حالة Used؛ فئة غير محددة؛ سيدان؛ اللون رمادي؛ موصوفة بأنها Almost New؛ سعة 1600 سي سي', url:'https://www.contactcars.com/en/used-cars/toyota-corolla/69248f34edc7'},
      {price:1540000, km:49000, source:'contactcars', note:'حالة Used؛ فابريكا من الداخل والخارج؛ تحت الضمان؛ صيانة وكالة؛ مالك أول؛ سيدان؛ اللون أزرق داكن؛ السعر قابل للتفاوض', url:'https://www.contactcars.com/en/used-cars/toyota-corolla/54d0ce840747'},
    ],
    2026: [ // جُمعت 2026-09-17؛ إعلانا الهرم ومكرم عبيد بحالة شبه زيرو (كسر زيرو / "مثل الزيرو") فأسعارهما أقرب لسيارة شبه جديدة
      {price:1660000, km:10000, source:'hatla2ee', note:'فئة Elegance؛ أعلى فئة؛ فابريكا بالكامل؛ صيانات توكيل؛ اللون رمادي؛ الحالة في الصفحة «مستخدم»', url:'https://eg.hatla2ee.com/ar/car/toyota/corolla/7282243', date:'2026-09-10'},
      {price:1650000, km:5000, source:'hatla2ee', note:'فئة Elegance؛ فابريكا بالكامل؛ الحالة موصوفة بأنها «مثل الزيرو»؛ الفئة الخامسة؛ رخصة 3 سنوات؛ اللون فضي؛ 1600 سي سي', url:'https://eg.hatla2ee.com/ar/car/toyota/corolla/7271722', date:'2026-09-01'},
      {price:1580000, km:26000, source:'contactcars', note:'فئة Elegance؛ حالة مستعملة؛ سيدان؛ اللون سماوي؛ 1600 سي سي؛ الإعلان من معرض/وكيل', url:'https://www.contactcars.com/ar/used-cars/toyota-corolla/0adf90d8ff5f'},
      {price:1610000, km:16000, source:'contactcars', note:'فئة Elegance؛ فابريكا بالكامل؛ كسر زيرو؛ في الضمان؛ صيانات توكيل؛ أول مالك؛ رخصة باسم البائع؛ فيلم حماية؛ إطارات وتيل فرامل جديدان', url:'https://www.contactcars.com/ar/used-cars/toyota-corolla/3653563f580d'},
    ]
  },
  'سبورتاج': { // كيا سبورتاج — جُمعت 2026-08-22 → 2026-08-24 (2016 و2021 و2023: لم يُعثر على بيانات كافية رغم تجربة 3-5 مصادر)، ودُمجت دفعة تعميق تفاصيل 2026-09-25 لسنوات 2019 و2020 (روابط فردية حقيقية + حالة دهان وفئة موثّقة بدل رابط تصنيف عام)؛ 2022 لسه على الدفعة القديمة (نفس مشكلة الرابط العام، محتاجة نفس المعالجة لاحقًا)
    2017: [
      {price:1050000, km:150000, source:'hatla2ee', note:'تيربو؛ مالك أول'},
      {price:1340000, km:90000, source:'hatla2ee', note:'فئة Premium'},
      {price:1090000, km:220000, source:'hatla2ee', note:'فئة Premium'},
      {price:1250000, km:51000, source:'hatla2ee', note:'فئة H/L؛ وقود هجين (هايبرد)'},
      {price:1440000, km:14000, source:'hatla2ee', note:'غير مذكور'},
      {price:1260000, km:155000, source:'hatla2ee', note:'غير مذكور'},
      {price:1190000, km:null, source:'lam7cars', note:'فئة توب لاين؛ تيربو؛ دفع رباعي 4WD', url:'https://lam7cars.com/listing/kia-sportage-2017-topline-turbo-4wd-130k-km-white/', date:'2026-08-24'},
    ],
    2018: [
      {price:1230000, km:90000, source:'hatla2ee', note:'خليجي؛ أعلى فئة؛ فابريكة بره وجوه؛ في الضمان'},
      {price:1270000, km:162540, source:'hatla2ee', note:'فئة EX؛ فابريكا برا وجوة؛ بدون فتحة سقف'},
      {price:1250000, km:160000, source:'hatla2ee', note:'فئة GT 4WD؛ رشة إكصدام ورفرف؛ الباقي فابريكة'},
    ],
    2019: [ // استُبدلت دفعة 2026-08-24 القديمة (13 من أصل 14 كانت رابط تصنيف سنوي عام + "الحالة غير مذكورة") بدفعة تعميق 2026-09-25 من روابط فردية حقيقية موثّقة الدهان والفئة؛ الإعلان الوحيد اللي كان أصلًا برابط فردي حقيقي (7272348) اتحفظ
      {price:1450000, km:90000, source:'hatla2ee', note:'من معرض؛ جميع الصيانات بالفواتير، رخصة سنة', url:'https://eg.hatla2ee.com/en/car/kia/sportage/7272348', date:'2026-08-27'},
      {price:1400000, km:125000, source:'dubizzle', note:'فئة توب لاين؛ فابريكا بالكامل؛ حي السفارات، مدينة نصر، القاهرة؛ قابل للتفاوض', url:'https://www.dubizzle.com.eg/en/ad/%D9%83%D9%8A%D8%A7-%D8%B3%D8%A8%D9%88%D8%B1%D8%AA%D8%A7%D8%AC-%D9%85%D9%88%D8%AF%D9%8A%D9%84-%D9%A2%D9%A0%D9%A1%D9%A9-ID207720427.html', date:'2026-09-20 تقريبًا (منذ 5 أيام وقت الجمع في 2026-09-25)'},
      {price:1375000, km:125000, source:'dubizzle', note:'فئة توب لاين / أعلى فئة بصمة؛ فابريكا بالكامل، لا حوادث بحسب الشارات؛ الحي الثالث، دمياط الجديدة؛ قابل للتفاوض', url:'https://www.dubizzle.com.eg/en/ad/%D9%83%D9%8A%D8%A7-%D8%B3%D9%88%D8%B1%D8%AA%D8%A7%D8%AC-2019-%D8%A3%D8%B9%D9%84%D9%89-%D9%81%D8%A6%D8%A9-%D8%A8%D8%B5%D9%85%D8%A9-ID208575490.html', date:'2026-09-18 تقريبًا (منذ أسبوع وقت الجمع في 2026-09-25)'},
      {price:1260000, km:110000, source:'dubizzle', note:'⚠️ عداد 110,000 كم في الملخص و115,000 كم في الوصف (تناقض مسجل كما ورد)؛ تنفس طبيعي 1600؛ فئة هاي لاين؛ فابريكا بالكامل من الداخل والخارج؛ التجمع الأول، القاهرة الجديدة؛ قابل للتفاوض', url:'https://www.dubizzle.com.eg/en/ad/%D9%83%D9%8A%D8%A7-%D8%B3%D8%A8%D9%88%D8%B1%D8%AA%D8%A7%D8%AC-2019-%D8%AA%D9%86%D9%81%D8%B3-%D8%B7%D8%A8%D9%8A%D8%B9%D9%8A-1600-ID208985653.html', date:'2026-09-18 تقريبًا (منذ أسبوع وقت الجمع في 2026-09-25)'},
      {price:1450000, km:200000, source:'dubizzle', note:'فئة توب لاين؛ الدهان غير مذكور صراحة في نص الإعلان (الوصف يقول "فوق الممتازة" فقط)؛ أبو كبير، الشرقية؛ السعر غير معروض كقابل للتفاوض', url:'https://www.dubizzle.com.eg/en/ad/%D9%83%D9%8A%D8%A7-%D8%B3%D9%88%D8%B1%D8%AA%D8%A7%D8%AC-2019-ID204809371.html', date:'2026-09-11 تقريبًا (منذ أسبوعين وقت الجمع في 2026-09-25)'},
      {price:1250000, km:177000, source:'contactcars', note:'فئة 1.6 A/T EX؛ رشة جزئية: إكصدام خلفي، رفرف خلفي يمين، باب أمامي وخلفي يمين؛ التجمع الخامس والقاهرة الجديدة', url:'https://www.contactcars.com/en/used-cars/kia/sportage/bd51f8f21579', date:'2026-09-24 تقريبًا (منذ 17 ساعة وقت الجمع في 2026-09-25)'},
      {price:1250000, km:120000, source:'contactcars', note:'فئة 1.6 A/T Turbo GT 4WD With GPS؛ فابريكا بالكامل («فابريكه بالكامل» حسب الوصف)؛ الحي الشرقي، بورسعيد', url:'https://www.contactcars.com/en/used-cars/kia/sportage/f50a22698476', date:'2026-08-25 تقريبًا (منذ شهر وقت الجمع في 2026-09-25)'},
      {price:1350000, km:220000, source:'contactcars', note:'فئة 1.6 A/T Turbo GT 4WD With GPS؛ الدهان غير مذكور صراحة (الصفحة تحمل وسم Fabrika In&Out فقط)؛ المنصورة، الدقهلية؛ قابل للتفاوض', url:'https://www.contactcars.com/en/used-cars/kia/sportage/aef1d0cf8a1c', date:'2026-08-25 تقريبًا (منذ شهر وقت الجمع في 2026-09-25)'},
      {price:1150000, km:190000, source:'contactcars', note:'⚠️ تناقض فئة: خانة المواصفات 1.6 A/T LX لكن الوصف يذكر أعلى فئة توب لاين؛ رشة جزئية: إكصدام أمامي ورفرف أمامي شمال، والكبوت نظافة؛ شبرا الخيمة، القليوبية', url:'https://www.contactcars.com/en/used-cars/kia/sportage/ccb6338432b8', date:'2026-09-23 تقريبًا (منذ يومين وقت الجمع في 2026-09-25)'},
    ],
    2020: [ // استُبدلت دفعة 2026-08-24 القديمة (10 من أصل 12 كانت رابط تصنيف سنوي عام + "الحالة غير مذكورة") بدفعة تعميق 2026-09-25 من روابط فردية حقيقية موثّقة الدهان والفئة؛ الإعلانان اللي كانا أصلًا برابط فردي حقيقي (7271724 و7272346) اتحفظوا
      {price:1530000, km:75000, source:'hatla2ee', note:'من معرض؛ أعلى فئة؛ فبريكا بالكامل بدون جرام بوهية، كراسي وشنطة كهربائية', url:'https://eg.hatla2ee.com/en/car/kia/sportage/7271724', date:'2026-08-26'},
      {price:1520000, km:105000, source:'hatla2ee', note:'أعلى فئة توب لاين بلاس؛ فابريقة بالكامل، كراسي وشنطة كهرباء', url:'https://eg.hatla2ee.com/en/car/kia/sportage/7272346', date:'2026-08-27'},
      {price:1330000, km:90000, source:'dubizzle', note:'الفئة الثانية (خانة Version تعرض "الشركة")؛ فابريكا بالكامل؛ أرض الجولف، مصر الجديدة', url:'https://www.dubizzle.com.eg/en/ad/%D9%83%D9%8A%D8%A7-%D8%B3%D8%A8%D9%88%D8%B1%D8%AA%D8%A7%D8%AC-2020-%D8%A7%D9%84%D9%81%D8%A6%D9%87-%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A%D9%87-%D9%81%D8%A8%D8%B1%D9%8A%D9%83%D9%87-%D8%B9%D8%AF%D8%A7%D8%AF-%D9%A9%D9%A0-%D8%A7%D9%84%D9%81-%D8%B5%D9%8A%D8%A7%D9%86%D8%A7%D8%AA-%D9%85%D9%86%D8%AA%D8%B8%D9%85%D9%87-ID209063553.html', date:'2026-09-24 تقريبًا (منذ 15 ساعة وقت الجمع في 2026-09-25)'},
      {price:1470000, km:170000, source:'dubizzle', note:'أعلى فئة عدا الكرسي والشنطة (Version 2020)؛ فابريكا حسب الوسم؛ السادس من أكتوبر، الجيزة', url:'https://www.dubizzle.com.eg/en/ad/%D9%83%D9%8A%D8%A7-%D8%B3%D9%88%D8%B1%D8%AA%D8%A7%D8%AC-2020-ID209048586.html', date:'2026-09-22 تقريبًا (منذ 3 أيام وقت الجمع في 2026-09-25)'},
      {price:1500000, km:91000, source:'dubizzle', note:'أعلى فئة؛ الدهان غير مذكور صراحة في نص الإعلان؛ المعادي، القاهرة؛ قابل للتفاوض', url:'https://www.dubizzle.com.eg/en/ad/%D9%83%D9%8A%D8%A7-%D8%B3%D9%88%D8%B1%D8%AA%D8%A7%D8%AC-2020-ID209042080.html', date:'2026-09-25 تقريبًا (منذ 6 ساعات وقت الجمع في 2026-09-25)'},
      {price:1350000, km:120000, source:'dubizzle', note:'الفئة الرابعة؛ فابريكا بالكامل؛ الحي السابع، مدينة نصر؛ قابل للتفاوض', url:'https://www.dubizzle.com.eg/en/ad/%D9%83%D9%8A%D8%A7-%D8%B3%D9%88%D8%B1%D8%AA%D8%A7%D8%AC-2020-ID209062985.html', date:'2026-09-24 تقريبًا (منذ 16 ساعة وقت الجمع في 2026-09-25)'},
      {price:1430000, km:100000, source:'dubizzle', note:'فئة هاي لاين بلاس بانوراما + بصمة؛ فابريكا بالكامل بدون أي دهان؛ رخصة 3 سنين (مرور القاهرة)؛ معاينة بجوار نادي 6 أكتوبر؛ الحي السابع، السادس من أكتوبر؛ قابل للتفاوض', url:'https://www.dubizzle.com.eg/en/ad/kia-sportage-2020-ID209047336.html', date:'2026-09-22 تقريبًا (منذ 3 أيام وقت الجمع في 2026-09-25)'},
      {price:1650000, km:60000, source:'dubizzle', note:'أعلى فئة؛ فابريكا («بدون نقطة بويه» و«كل شيء باللزق الفبريكا» حسب الوصف)؛ الشيخ زايد، الجيزة؛ قابل للتفاوض', url:'https://www.dubizzle.com.eg/en/ad/%D9%83%D9%8A%D8%A7-%D8%B3%D8%A8%D9%88%D8%B1%D8%AA%D8%A7%D8%AC-2020-ID209042636.html', date:'2026-09-22 تقريبًا (منذ 3 أيام وقت الجمع في 2026-09-25)'},
      {price:1500000, km:143000, source:'dubizzle', note:'فئة Top Line؛ الدهان غير مذكور صراحة في نص الإعلان؛ O West Compound، السادس من أكتوبر؛ قابل للتفاوض', url:'https://www.dubizzle.com.eg/en/ad/kia-sportage-2020-ID209035893.html', date:'2026-09-21 تقريبًا (منذ 4 أيام وقت الجمع في 2026-09-25)'},
    ],
    2022: [ // 10 إعلانات — جُمعت 2026-08-24، خليط hatla2ee وcontactcars
      {price:1450000, km:65000, source:'hatla2ee', note:'الحالة غير مذكورة', url:'https://eg.hatla2ee.com/ar/car/kia/sportage/year/2022', date:'2026-08-24'},
      {price:1790000, km:30000, source:'hatla2ee', note:'فابريكا بالكامل', url:'https://eg.hatla2ee.com/ar/car/kia/sportage/year/2022', date:'2026-08-24'},
      {price:1350000, km:0, source:'hatla2ee', note:'فابريكا بالكامل؛ وقود غاز طبيعي كما ورد بالإعلان؛ كسر زيرو تقريبًا', url:'https://eg.hatla2ee.com/ar/car/kia/sportage/year/2022', date:'2026-08-24'},
      {price:1850000, km:90000, source:'contactcars', note:'فابريكا بالكامل؛ الفئة: TL Plus Black Edition', url:'https://www.contactcars.com/ar/used-cars/kia-sportage', date:'2026-08-24'},
      {price:1630000, km:130000, source:'contactcars', note:'كسر زيرو؛ الفئة: TL Plus Black Edition', url:'https://www.contactcars.com/ar/used-cars/kia-sportage', date:'2026-08-24'},
      {price:1775000, km:100000, source:'contactcars', note:'كسر زيرو؛ الفئة: TL Plus Black Edition', url:'https://www.contactcars.com/ar/used-cars/kia-sportage', date:'2026-08-24'},
      {price:1420000, km:120000, source:'contactcars', note:'كسر زيرو؛ الفئة: LX F/O Plus', url:'https://www.contactcars.com/ar/used-cars/kia-sportage', date:'2026-08-24'},
      {price:1430000, km:138000, source:'contactcars', note:'كسر زيرو؛ الفئة: LX F/O Plus', url:'https://www.contactcars.com/ar/used-cars/kia-sportage', date:'2026-08-24'},
      {price:1690000, km:45000, source:'hatla2ee', note:'الحالة غير مذكورة', url:'https://eg.hatla2ee.com/ar/car/kia/sportage/year/2022', date:'2026-08-24'},
      {price:1720000, km:98000, source:'hatla2ee', note:'الحالة غير مذكورة', url:'https://eg.hatla2ee.com/ar/car/kia/sportage/year/2022', date:'2026-08-24'},
    ],
    2025: [ // إعلان من مالك مباشرة عبر lam7cars — 2026-10 (مصدر واحد فقط، عينة صغيرة)
      {price:1875000, km:30000, source:'lam7cars', note:'وكيل؛ فئة هاي لاين؛ فابريكا بالكامل؛ مرور العجوزة؛ إعلان من مالك السيارة مباشرة، تفاوض عند المعاينة', date:'2026-10'},
    ]
  },
  'النترا HD': { // هيونداي إلنترا HD — الجيل القديم اللي لسه بيتصنّع محليًا في مصر بشكل منفصل عن أجيال إلنترا الحديثة (CN7 وغيرها) — مفتاح مستقل عمدًا عشان مايتلخبطش مع بيانات "النترا" العادية — جُمعت 2026-09-15 (مصدر واحد فقط من أوتو هاب / فيسبوك — عينة صغيرة، محتاجة تعميق)
    2024: [
      {price:795000, km:15000, source:'أوتو هاب (فيسبوك)', note:'صيانات توكيل؛ كسر زيرو؛ الفئة الثانية؛ فتحة سقف وشاشة وكاميرا', url:'https://www.facebook.com/share/p/1K6ufq38yQ/', date:'2026-09-15'},
    ]
  },
  'النترا AD': { // هيونداي إلنترا AD — جيل مختلف عن CN7 (اللي غالبية بيانات مفتاح "النترا" العادي بقت ليه) وعن HD القديم — مفتاح مستقل عمدًا عشان مايتلخبطش الجيلين — جُمعت 2026-09-25 عبر 10 مصادر؛ 2021-2024: صفر إعلانات فردية مؤهلة لجيل AD تحديدًا بعد محاولة كاملة (كل النتائج المفتوحة كانت CN7 أو غير محددة الجيل، استُبعدت التزامًا بعدم خلط الأجيال) — راجع "النترا" لبيانات CN7
    2025: [
      {price:970000, km:56000, source:'hatla2ee', note:'مستخدم؛ أعلى فئة؛ صيانة كاملة بالتوكيل؛ فابريكا بالكامل مع رش بابين شمال للتلميع وكسر خفيف داخلي بالفانوس الأمامي؛ 6 أكتوبر، الجيزة؛ قابل للتفاوض عند الفحص أو الاستلام', url:'https://eg.hatla2ee.com/ar/car/hyundai/Elantra-AD/7283563', date:'2026-09-19'},
      {price:1120000, km:30000, source:'hatla2ee', note:'مستخدم؛ أعلى فئة؛ فابريكا بالكامل؛ فتحة سقف وكاميرا خلفية ومثبت سرعة؛ إتاحة تقسيط؛ مدينة نصر، القاهرة؛ التفاوض غير معروض في الصفحة', url:'https://eg.hatla2ee.com/ar/car/hyundai/Elantra-AD/7283243', date:'2026-09-12'},
      {price:1085000, km:50000, source:'hatla2ee', note:'مستخدم؛ أعلى فئة؛ فابريكا بالكامل من الإكصدام للإكصدام حسب الوصف؛ رخصة سنة؛ مدينة نصر، القاهرة؛ التفاوض غير معروض في الصفحة', url:'https://eg.hatla2ee.com/ar/car/hyundai/Elantra-AD/7267459', date:'2026-08-18'},
      {price:1310000, km:26000, source:'contactcars', note:'⚠️ عداد 25,000 كم حسب وصف البائع مقابل 26,000 كم في ملخص المواصفات (تناقض مسجل كما ورد)؛ فئة Topline؛ طبقة حماية وفرش جلد ورخصة سنة؛ مصر الجديدة، القاهرة؛ التفاوض غير معروض في الصفحة', url:'https://www.contactcars.com/ar/used-cars/hyundai-elantra_ad/53c91178e462', date:'2026-08-25 تقريبًا (منذ شهر واحد وقت الجمع في 2026-09-25)'},
    ]
  },
  'النترا': { // هيونداي إلنترا — جُمعت 2026-08-22 → 2026-08-23 (2022 و2023: لم يُعثر على بيانات مطابقة رغم تجربة 3 مصادر)
    2016: [
      {price:690000, km:180000, source:'hatla2ee', note:'غير مذكور'},
      {price:700000, km:166000, source:'hatla2ee', note:'وقود غاز طبيعي كما ورد بالإعلان'},
      {price:580000, km:null, source:'hatla2ee', note:'اللون بني؛ الحالة غير مذكورة'},
    ],
    2017: [
      {price:750000, km:59000, source:'hatla2ee', note:'غير مذكور'},
      {price:799000, km:39350, source:'hatla2ee', note:'غير مذكور'},
      {price:750000, km:177000, source:'hatla2ee', note:'غير مذكور'},
      {price:640000, km:179000, source:'hatla2ee', note:'وقود ديزل كما ورد بالإعلان'},
      {price:700000, km:95000, source:'hatla2ee', note:'غير مذكور'},
      {price:660000, km:297000, source:'hatla2ee', note:'غير مذكور'},
    ],
    2018: [
      {price:910000, km:101000, source:'hatla2ee', note:'فابريكة؛ كل الصيانات؛ فئة إلنترا AD'},
      {price:770000, km:212000, source:'hatla2ee', note:'دواخل فابريكة؛ رش خارجي عدا السقف؛ بدون حوادث'},
      {price:670000, km:170000, source:'hatla2ee', note:'الفئة الثانية؛ الحالة: جميلة؛ أمريكا بره وجوه'},
    ],
    2019: [
      {price:850000, km:150000, source:'hatla2ee', note:'غير مذكور'},
      {price:890000, km:98000, source:'hatla2ee', note:'فئة إلنترا AD؛ الحالة غير مذكورة'},
      {price:815000, km:null, source:'hatla2ee', note:'اللون فضي؛ الحالة غير مذكورة'},
    ],
    2020: [
      {price:850000, km:247000, source:'hatla2ee', note:'فابريكة؛ الرخصة سارية حتى 2028'},
      {price:810000, km:95000, source:'hatla2ee', note:'فابريكا بالكامل؛ شاشة وكاميرا وتحكم طارة'},
      {price:750000, km:120000, source:'hatla2ee', note:'راشة حزام؛ أعلى فئة حسب الإعلان'},
    ],
    2021: [
      {price:775000, km:194000, source:'hatla2ee', note:'غير مذكور'},
      {price:850000, km:85000, source:'hatla2ee', note:'غير مذكور'},
      {price:800000, km:55000, source:'hatla2ee', note:'غير مذكور'},
      {price:725000, km:105000, source:'hatla2ee', note:'غير مذكور'},
      {price:950000, km:8400, source:'hatla2ee', note:'وقود ديزل كما ورد بالإعلان'},
      {price:850000, km:88000, source:'hatla2ee', note:'غير مذكور'},
      {price:1080000, km:95000, source:'hatla2ee', note:'الحالة غير مذكورة', url:'https://eg.hatla2ee.com/en/car/hyundai/elantra/year/2021', date:'2026-08-24'},
      {price:1000000, km:93000, source:'hatla2ee', note:'الحالة غير مذكورة', url:'https://eg.hatla2ee.com/en/car/hyundai/elantra/year/2021', date:'2026-08-24'},
      {price:1200000, km:null, source:'lam7cars', note:'جيل CN7؛ أعلى فئة؛ فابريكا بالكامل', url:'https://lam7cars.com/listing/hyundai-elantra-cn7-2021-100k-km-price-details/', date:'2026-08-24'},
      {price:950000, km:76000, source:'lam7cars', note:'جيل CN7؛ الفئة الثالثة؛ فابريكة', url:'https://lam7cars.com/listing/price-hyundai-elantra-cn7-2021-third-category-factory-76k-km-nasr-city/', date:'2026-08-24'},
      {price:890000, km:57000, source:'lam7cars', note:'جيل CN7؛ الفئة الثالثة؛ فتحة سقف', url:'https://lam7cars.com/listing/hyundai-elantra-cn7-2021-sunroof-low-mileage/', date:'2026-08-24'},
      {price:1200000, km:100000, source:'lam7cars', note:'جيل CN7 (كورية مش محلية)؛ فابريكا؛ أعلى فئة فل أوبشن؛ محدد مسار ورادار حوادث؛ رخصة سنتين مرور الدقهلية؛ إعلان من مالك السيارة مباشرة، تفاوض مباشر معاه', date:'2026-10'},
    ],
    2022: [
      {price:890000, km:null, source:'lam7cars', note:'جيل CN7؛ الفئة الثالثة؛ فابريكة بفرش جلد أحمر', url:'https://lam7cars.com/listing/hyundai-elantra-cn7-2022-used-full-option/', date:'2026-08-24'},
    ],
    2024: [ // جيل CN7 فيس ليفت — N-Line
      {price:1355000, km:null, source:'lam7cars', note:'جيل CN7 فيس ليفت؛ فئة N-Line؛ تيربو', url:'https://lam7cars.com/listing/hyundai-elantra-cn7-n-line-2024-turbo-facelift-2/', date:'2026-08-24'},
      {price:1365000, km:null, source:'lam7cars', note:'جيل CN7 فيس ليفت؛ فئة N-Line؛ تيربو', url:'https://lam7cars.com/listing/hyundai-elantra-cn7-n-line-2024-facelift-turbo-white-new/', date:'2026-08-24'},
    ]
  },
  'صني': { // نيسان صني — جُمعت 2026-08-22 → 2026-08-23، ودُمج معها دفعة 2026-09-18 (هتلاقي/دوبيزل/كونتكت كارز) لسنوات 2021-2025
    2016: [
      {price:440000, km:150000, source:'hatla2ee', note:'غير مذكور'},
      {price:500000, km:197000, source:'hatla2ee', note:'غير مذكور'},
      {price:400000, km:190000, source:'hatla2ee', note:'وقود غاز طبيعي كما ورد بالإعلان'},
    ],
    2017: [
      {price:485000, km:175000, source:'hatla2ee', note:'غير مذكور'},
      {price:500000, km:226000, source:'hatla2ee', note:'غير مذكور'},
      {price:550000, km:103000, source:'hatla2ee', note:'غير مذكور'},
      {price:520000, km:200000, source:'hatla2ee', note:'غير مذكور'},
      {price:510000, km:165000, source:'hatla2ee', note:'غير مذكور'},
    ],
    2018: [
      {price:400000, km:284000, source:'hatla2ee', note:'غير مذكور'},
      {price:540000, km:105000, source:'hatla2ee', note:'وقود غاز طبيعي كما ورد بالإعلان'},
      {price:474000, km:194000, source:'hatla2ee', note:'غير مذكور'},
      {price:460000, km:265000, source:'hatla2ee', note:'فئة EX؛ وقود ديزل كما ورد بالإعلان'},
      {price:485000, km:169999, source:'hatla2ee', note:'غير مذكور'},
      {price:570000, km:89500, source:'hatla2ee', note:'وقود غاز طبيعي كما ورد بالإعلان'},
    ],
    2019: [
      {price:465000, km:null, source:'hatla2ee', note:'وقود غاز طبيعي؛ العداد ظاهر 0 في المصدر'},
      {price:700000, km:45000, source:'hatla2ee', note:'غير مذكور'},
      {price:520000, km:130000, source:'hatla2ee', note:'وقود ديزل كما ورد بالإعلان'},
    ],
    2021: [
      {price:650000, km:85000, source:'hatla2ee', note:'فئة Baseline'},
      {price:600000, km:173000, source:'hatla2ee', note:'غير مذكور'},
      {price:575000, km:150000, source:'hatla2ee', note:'غير مذكور'},
      {price:690000, km:41000, source:'hatla2ee', note:'غير مذكور'},
      {price:550000, km:220000, source:'hatla2ee', note:'فئة Midline'},
      {price:670000, km:61000, source:'hatla2ee', note:'فئة Midline'},
      {price:530000, km:257000, source:'hatla2ee', note:'الحالة غير مذكورة', url:'https://eg.hatla2ee.com/en/car/nissan/sunny/year/2021', date:'2026-08-24'},
      {price:625000, km:125000, source:'hatla2ee', note:'الحالة غير مذكورة', url:'https://eg.hatla2ee.com/en/car/nissan/sunny/year/2021', date:'2026-08-24'},
      {price:600000, km:94000, source:'hatla2ee', note:'فئة: Midline؛ وقود ديزل كما ورد بالإعلان', url:'https://eg.hatla2ee.com/en/car/nissan/sunny/year/2021', date:'2026-08-24'},
      {price:610000, km:95000, source:'hatla2ee', note:'الحالة غير مذكورة', url:'https://eg.hatla2ee.com/en/car/nissan/sunny/year/2021', date:'2026-08-24'},
      {price:570000, km:153000, source:'hatla2ee', note:'صيانات توكيل؛ فابريكا دواخل؛ كابوت مغير في التوكيل بفاتورة وإكصدام خلفي فقط؛ المحرك والفتيس والعفشة بحالة ممتازة', url:'https://eg.hatla2ee.com/en/car/nissan/sunny/7286044', date:'2026-09-16'},
      {price:580000, km:81000, source:'hatla2ee', note:'مالك أول؛ جميع الصيانات بالتوكيل؛ رش أكدامات للنظافة', url:'https://eg.hatla2ee.com/en/car/nissan/sunny/7282860', date:'2026-09-11'},
      {price:577000, km:265000, source:'hatla2ee', note:'فابريكا بره وجوه؛ خبطة في الشنطة تم ردها على البارد؛ بعض الخدوش؛ رخصة شهرين', url:'https://eg.hatla2ee.com/en/car/nissan/sunny/7274953', date:'2026-09-08'},
      {price:600000, km:90000, source:'contactcars', note:'فابريكا بالكامل؛ الفئة الثانية؛ رخصة سنة؛ إطارات بحالة الزيرو؛ لا تحتاج مصاريف', url:'https://www.contactcars.com/en/used-cars/nissan-sunny/f07a2994466d', date:'2026-09-06'},
      {price:600000, km:126000, source:'contactcars', note:'صيانة منتظمة بالكامل في التوكيل؛ رخصة 3 سنوات؛ فابريكا دواخل؛ راشة حزام نظافة؛ حالة ممتازة', url:'https://www.contactcars.com/en/used-cars/nissan-sunny/a0555ad2e0b4', date:'2026-09-04'},
      {price:650000, km:140603, source:'contactcars', note:'الوصف الظاهر يقتصر على Nissan Sunny 2021 Used For Sale دون تفاصيل حالة إضافية', url:'https://www.contactcars.com/en/used-cars/nissan-sunny/40244c5fb180', date:'2026-09-01'},
      {price:550000, km:113000, source:'contactcars', note:'فابريكا دواخل؛ استعمال نظيف؛ صيانة دورية لدى وكيل نيسان؛ جاهز للاستخدام', url:'https://www.contactcars.com/en/used-cars/nissan-sunny/9cd2044d2cfa', date:'2026-08-18'},
    ],
    2022: [
      {price:660000, km:115000, source:'hatla2ee', note:'غير مذكور'},
      {price:630000, km:60000, source:'hatla2ee', note:'فئة Midline'},
      {price:700000, km:125000, source:'hatla2ee', note:'فئة Super Saloon'},
      {price:540000, km:120000, source:'hatla2ee', note:'غير مذكور'},
      {price:680000, km:31310, source:'hatla2ee', note:'فئة Midline'},
      {price:690000, km:80897, source:'hatla2ee', note:'غير مذكور'},
      {price:680000, km:68000, source:'hatla2ee', note:'أعلى فئة؛ جميع الكماليات؛ غير مرشوش داخل/خارج حسب الوصف؛ الاستبن غير مستخدم؛ تفاوض بسيط', url:'https://eg.hatla2ee.com/en/car/nissan/sunny/7271508', date:'2026-08-26'},
      {price:600000, km:90000, source:'hatla2ee', note:'الفئة الثانية؛ فابريكا بالكامل عدا رفرفين؛ صيانات منتظمة ولا تحتاج مصروفات حسب الوصف', url:'https://eg.hatla2ee.com/en/car/nissan/sunny/7274756', date:'2026-09-11'},
      {price:650000, km:165000, source:'hatla2ee', note:'أعلى فئة؛ فابريكا بره وجوه؛ رش إكصدام ورفرف خلفي حسب الوصف', url:'https://eg.hatla2ee.com/en/car/nissan/sunny/7286474', date:'2026-09-17'},
      {price:630000, km:70000, source:'hatla2ee', note:'فابريكا بالكامل؛ صيانة بالتوكيل؛ شارات Factory Paint وAgency Maintained وValid License', url:'https://eg.hatla2ee.com/en/car/nissan/sunny/7271050', date:'2026-08-25'},
      {price:670000, km:79000, source:'hatla2ee', note:'وقود ديزل كما ورد بالإعلان؛ فابريكا بالكامل؛ أول مالك؛ كاوتش جديد؛ رخصة سنة حسب الوصف', url:'https://eg.hatla2ee.com/en/car/nissan/sunny/7278657', date:'2026-09-06'},
      {price:700000, km:95000, source:'contactcars', note:'فابريكا من الداخل والخارج؛ صيانة وكالة؛ مالك أول؛ الوصف يذكر رش جوانب وصدمات خفيفة', url:'https://www.contactcars.com/en/used-cars/nissan-sunny/51d104d66b6d', date:'2026-09-17'},
      {price:620000, km:99000, source:'contactcars', note:'مالك أول؛ حالة ممتازة للموتور والعفشة؛ صيانة منتظمة؛ خبطة بسيطة تم ردها على البارد', url:'https://www.contactcars.com/en/used-cars/nissan-sunny/89f4fc34e6bf', date:'2026-08-19'},
      {price:590000, km:140000, source:'contactcars', note:'فابريكا من الداخل والخارج؛ فئة أولى؛ أوتوماتيك 4 سرعات؛ رخصة سارية سنة ونصف حسب الوصف', url:'https://www.contactcars.com/en/used-cars/nissan-sunny/4d36a1bb23de', date:'2026-09-08'},
    ],
    2023: [
      {price:720000, km:39500, source:'hatla2ee', note:'غير مذكور'},
      {price:700000, km:21000, source:'hatla2ee', note:'وقود ديزل كما ورد بالإعلان'},
      {price:675000, km:65000, source:'hatla2ee', note:'ناقل يدوي'},
      {price:720000, km:38900, source:'hatla2ee', note:'ناقل أوتوماتيك'},
      {price:670000, km:77000, source:'hatla2ee', note:'الفئة الثانية؛ فابريكا بالكامل من الداخل والخارج؛ حالة ممتازة وبدون مصروف حسب الوصف', url:'https://eg.hatla2ee.com/ar/car/nissan/sunny/7264614', date:'2026-08-13'},
      {price:610000, km:104000, source:'hatla2ee', note:'فئة Plus؛ بها غاز طبيعي؛ ملاحظة في دواخل الرفرف الأمامي الشمال وباب السائق وفتح إيرباج؛ باقي السيارة فابريكا', url:'https://eg.hatla2ee.com/ar/car/nissan/sunny/7279469', date:'2026-09-07'},
      {price:600000, km:135000, source:'dubizzle', note:'رش الإكصدام الأمامي والخلفي والرفرف الأمامي الأيمن', url:'https://www.dubizzle.com.eg/ad/nissan-sunny-2023-ID208990048.html', date:'2026-09-16'},
      {price:620000, km:55000, source:'dubizzle', note:'الفئة الثانية؛ موتور وفتيس وعفشة بحالة ممتازة؛ خدوش وخبطة في الباب الأيمن', url:'https://www.dubizzle.com.eg/ad/nissan-sunny-2023-automatic-ID208967515.html', date:'2026-09-13'},
      {price:590000, km:50000, source:'dubizzle', note:'فابريكا بالكامل عدا رفرف وباب نتيجة خبطة؛ دواخل فابريكا', date:'2026-09-04'},
      {price:850000, km:110000, source:'contactcars', note:'وسم Almost New؛ فابريكا دواخل؛ رش رفرف أمامي وجزء من الباب والإكصدام؛ تعارض بين العداد في الوصف (120,000) وخانة المواصفات (110,000)، أُخذت قيمة المواصفات', url:'https://www.contactcars.com/en/used-cars/nissan-sunny/d41482ae3c56', date:'2026-08-18'},
      {price:725000, km:65000, source:'contactcars', note:'فابريكا تقريبًا عدا الإكصدام؛ مالك أول؛ غاز طبيعي يعمل بكفاءة', url:'https://www.contactcars.com/en/used-cars/nissan-sunny/cdee6705c955', date:'2026-08-18'},
    ],
    2024: [ // نيسان صني — جُمعت 2026-09-18
      {price:720000, km:54000, source:'hatla2ee', note:'أعلى فئة؛ فابريكا بالكامل؛ صيانات توكيل؛ الاستبن لم يستخدم', url:'https://eg.hatla2ee.com/en/car/nissan/sunny/7282152', date:'2026-09-10'},
      {price:770000, km:80000, source:'hatla2ee', note:'Super Saloon؛ صيانة كاملة بالتوكيل؛ حالة مميزة وجاهزة للمعاينة', url:'https://eg.hatla2ee.com/en/car/nissan/sunny/7274713', date:'2026-09-01'},
      {price:700000, km:103000, source:'contactcars', note:'فابريكا بره وجوه؛ صيانات توكيل؛ داخل الضمان؛ بطارية وكاوتش جديدان؛ لا تحتاج مصاريف حسب الوصف', url:'https://www.contactcars.com/en/used-cars/nissan-sunny/118e28f2d836', date:'2026-08-30'},
    ],
    2025: [ // نيسان صني — جُمعت 2026-09-18
      {price:710000, km:17000, source:'hatla2ee', note:'الفئة الثانية؛ فابريكا؛ المعاينة في المعمورة', url:'https://eg.hatla2ee.com/en/car/nissan/sunny/7267273', date:'2026-08-18'},
      {price:720000, km:40000, source:'hatla2ee', note:'فابريكا؛ صيانة توكيل', url:'https://eg.hatla2ee.com/en/car/nissan/sunny/7267309', date:'2026-08-18'},
      {price:725000, km:90000, source:'contactcars', note:'Super Saloon بصمة؛ صيانات توكيل؛ فابريكا بالكامل؛ رخصة سنة؛ لا تحتاج مصاريف حسب الوصف', url:'https://www.contactcars.com/en/used-cars/nissan-sunny/8fe3785d759f', date:'2026-08-19'},
    ],
    2026: [ // فئة سوبر صالون أعلى فئة — من معرض بركة، القاهرة — 2026-09 (مصدر واحد فقط، عينة صغيرة)
      {price:795000, km:13000, source:'Baraka Auto (معرض بركة، القاهرة)', note:'أعلى فئة سوبر صالون؛ أسود فابريكة بالكامل عدا رفرف خلفي شمال وإكصدام خلفي في التوكيل؛ صيانات توكيل بالفواتير من الزيرو؛ رخصة سنتين مرور أكتوبر؛ بصمة داخلية وخارجية، جنوط سبور، حساسات خلفية، مرايات ضم كهرباء، كاميرا خلفية، تكييف تاتش وخلفي، تارة مالتي، 4 زجاج كهرباء، 2 إيرباج، فرامل ABS EBD، فوجات', url:'https://www.facebook.com/share/14onkTUUfig/', date:'2026-09'},
    ]
  },
  'اوبترا': { // شيفروليه أوبترا — جُمعت 2026-08-22 / 2026-08-23، ودُمج معها دفعة 2026-09-10 (هتلاقي/كونتكت كارز/يلا موتور/Dubizzle)، ودفعة 2026-09-15 (أوتو هاب / فيسبوك)
    2017: [
      {price:425000, km:null, source:'أوتو هاب (فيسبوك)', note:'لا تحتاج أي مصروف حسب الإعلان؛ الحالة التفصيلية غير مذكورة', url:'https://www.facebook.com/share/p/1Edn27mmhT/', date:'2026-09-15'},
    ],
    2016: [
      {price:430000, km:460000, source:'hatla2ee', note:'غير مذكور'},
      {price:410000, km:null, source:'hatla2ee', note:'العداد ظاهر 0 في المصدر'},
      {price:510000, km:null, source:'hatla2ee', note:'العداد ظاهر 0 في المصدر'},
    ],
    2018: [
      {price:520000, km:115000, source:'hatla2ee', note:'غير مذكور'},
      {price:420000, km:228000, source:'hatla2ee', note:'وقود ديزل كما ورد بالإعلان'},
      {price:460000, km:null, source:'hatla2ee', note:'العداد ظاهر 0 في المصدر'},
      {price:490000, km:150000, source:'hatla2ee', note:'غير مذكور'},
      {price:470000, km:null, source:'hatla2ee', note:'وقود غاز طبيعي؛ العداد ظاهر 0 في المصدر'},
      {price:460000, km:169000, source:'hatla2ee', note:'وقود ديزل كما ورد بالإعلان'},
      {price:470000, km:275000, source:'hatla2ee', note:'مدينة بدر، القاهرة؛ محرك 1600، جنوط اسبور، فابريكا دواخل ورشة برا حزام سقف وشنطة، تكييف يعمل بكفاءة، رخصة سنة', url:'https://eg.hatla2ee.com/ar/car/chevrolet/optra/7279211', date:'2026-09-07'},
      {price:500000, km:296000, source:'contactcars', note:'مدينتي، القاهرة؛ مالك أول، فبريكة بالكامل، صيانات دورية توكيل معتمد، استعمال شخصي', url:'https://www.contactcars.com/ar/used-cars/chevrolet-optra/187ebf0f0d1c'},
      {price:440000, km:240000, source:'contactcars', note:'مدينة نصر، القاهرة؛ فابريكة دواخل، رشة نظافة فقط، تكييف ثلاجة، شاشة وكاميرا خلفية، رخصة سنتين؛ تفاوض بسيط', url:'https://www.contactcars.com/ar/used-cars/chevrolet-optra/07349b7fdce0'},
      {price:490000, km:168000, source:'contactcars', note:'جنوب الجيزة، الجيزة؛ فتحة سقف، طارة مالتي، رخصة 3 شهور، كاوتش جديد، تكييف ثلاجة', url:'https://www.contactcars.com/ar/used-cars/chevrolet-optra/2651bb76b3b8'},
      {price:520000, km:55000, source:'yallamotor', note:'المنصورة؛ هاي لاين، فتحة سقف وجنوط سبورت، كاوتش جديد، فرش جلد فوق الأصلي، صيانات توكيل؛ قابل للتفاوض', url:'https://oman.yallamotor.com/used-cars/chevrolet/optra/2018/used-chevrolet-optra-2018-mansoura-1504228'},
    ],
    2019: [
      {price:585000, km:140000, source:'hatla2ee', note:'غير مذكور'},
      {price:520000, km:142000, source:'hatla2ee', note:'فابريكا بالكامل'},
      {price:540000, km:109000, source:'hatla2ee', note:'غير مذكور'},
      {price:550000, km:250000, source:'hatla2ee', note:'القاهرة، مرور الأميرية؛ فئة Comfort، رخصة 3 سنين، تكييف مجدد بالكامل، فتيس متغير بالضمان، بطارية جديدة، كاوتش جديد، فابريكا دواخل', url:'https://eg.hatla2ee.com/ar/car/chevrolet/optra/7274577', date:'2026-09-03'},
      {price:570000, km:120000, source:'hatla2ee', note:'المحلة الكبرى، الغربية؛ فئة Top Line أعلى فئة، فابريكا، مرفوعة سنة ونصف، كاوتش وبطارية جديدان، استخدام طبيب؛ قابل للتفاوض بعد المعاينة', url:'https://eg.hatla2ee.com/ar/car/chevrolet/optra/7231245', date:'2026-08-07'},
      {price:535000, km:165000, source:'contactcars', note:'6 أكتوبر، الجيزة؛ مغيرة إكصدامين وكبوت في التوكيل، صيانات توكيل بالكامل، رخصة 3 سنين، بطارية جديدة، 2 كاوتش جديد', url:'https://www.contactcars.com/ar/used-cars/chevrolet-optra/13b55bd630b1'},
      {price:485000, km:240000, source:'contactcars', note:'مدينة نصر، القاهرة؛ حالة ممتازة، 4 كاوتش جدد، شاشة أندرويد، عفشة أمامية جديدة، صيانات منتظمة، رخصة سنتين؛ تكة بسيطة في الكرتيرة الشمال دون تأثير على الأداء', url:'https://www.contactcars.com/ar/used-cars/chevrolet-optra/c5ca066cdde7'},
      {price:480000, km:90000, source:'yallamotor', note:'المنصورة؛ فبريكة بره وجوه، أعلى فئة، بدون حوادث، 1600 سي سي', url:'https://egypt.yallamotor.com/ar/used-cars/chevrolet/optra/2019/used-chevrolet-optra-2019-mansoura-1492571'},
      {price:230000, km:200000, source:'yallamotor', note:'القاهرة/الجيزة؛ فابريكة دواخل، راشة بره ما عدا السقف، مكنة ياباني، موتور جديد؛ السعر نهائي غير قابل للتفاوض', url:'https://egypt.yallamotor.com/ar/used-cars/chevrolet/optra/2019/used-chevrolet-optra-2019-cairo-1561119'},
    ],
    2020: [
      {price:490000, km:139000, source:'hatla2ee', note:'الحالة غير مذكورة', url:'https://eg.hatla2ee.com/en/car/chevrolet/optra/year/2020', date:'2026-08-24'},
      {price:585000, km:230000, source:'hatla2ee', note:'الحالة غير مذكورة', url:'https://eg.hatla2ee.com/en/car/chevrolet/optra/year/2020', date:'2026-08-24'},
      {price:560000, km:128000, source:'hatla2ee', note:'الحالة غير مذكورة', url:'https://eg.hatla2ee.com/en/car/chevrolet/optra/year/2020', date:'2026-08-24'},
      {price:550000, km:78000, source:'hatla2ee', note:'الحالة غير مذكورة', url:'https://eg.hatla2ee.com/en/car/chevrolet/optra/year/2020', date:'2026-08-24'},
      {price:550000, km:200000, source:'hatla2ee', note:'الحالة غير مذكورة', url:'https://eg.hatla2ee.com/en/car/chevrolet/optra/year/2020', date:'2026-08-24'},
      {price:610000, km:112000, source:'hatla2ee', note:'مصر الجديدة، القاهرة؛ مستعمل بضمان 90 يوم من معرض (محمد فهمي كارز)، مقدمات منخفضة وتقسيط', url:'https://eg.hatla2ee.com/en/car/chevrolet/optra/7263597', date:'2026-09-10'},
      {price:550000, km:110000, source:'hatla2ee', note:'الهرم، الجيزة؛ فئة Highline أعلى فئة، فابريكا دواخل ورشة خارجية ما عدا السقف، مقدمات تقسيط من 20-30% حسب الحالة', url:'https://eg.hatla2ee.com/en/car/chevrolet/optra/7198334', date:'2026-09-06'},
      {price:580000, km:39000, source:'contactcars', note:'العاشر من رمضان، الشرقية؛ فابريكة بالكامل، بدون جرام بوية، 4 كاوتش جديد، بطارية جديدة، كسوة وأرضية، رخصة حتى بعد سنتين ونصف', url:'https://www.contactcars.com/en/used-cars/chevrolet-optra/859e9829311f'},
      {price:515000, km:113000, source:'contactcars', note:'المقطم، القاهرة؛ فئة Highline، 4 زجاج كهرباء، فتحة سقف، كاوتش إنتاج 2025، صيانة كاملة؛ الوصف يذكر سعراً مطلوباً 510000', url:'https://www.contactcars.com/en/used-cars/chevrolet-optra/dcb2dca3452a'},
      {price:580000, km:195000, source:'contactcars', note:'مصر الجديدة، القاهرة؛ فئة Highline، رش إكصدام أمامي ورفرف يمين والباقي فابريكا، صيانة توكيل، عفشة مجددة، 4 كاوتشات جديدة، رخصة حتى مارس 2029', url:'https://www.contactcars.com/en/used-cars/chevrolet-optra/34d2e8e29bda'},
      {price:850000, km:140000, source:'yallamotor', note:'العاشر من رمضان؛ فئة Highline، حالة ممتازة من الداخل والخارج، مواصفات كورية، بدون حوادث أو عيوب؛ تفاوض متاح للمشتري الجاد', url:'https://egypt.yallamotor.com/used-cars/chevrolet/optra/2020/used-chevrolet-optra-2020-10th-of-ramadan-1580108'},
    ],
    2021: [
      {price:620000, km:70700, source:'hatla2ee', note:'الإسكندرية؛ فابريكا بالكامل ما عدا مرمات في الجانبين، بطارية وكاوتش جديدان، صيانات منتظمة، استبن لم يستخدم، رخصة حتى ديسمبر', url:'https://eg.hatla2ee.com/ar/car/chevrolet/optra/7260568', date:'2026-08-07'},
      {price:520000, km:140000, source:'contactcars', note:'كفر شكر، القليوبية؛ رش في باب خلفي شمال ودوائر رفرفين خلفي مع خبطات بسيطة، غير متهانة، رخصة 3 سنوات', url:'https://www.contactcars.com/ar/used-cars/chevrolet-optra/1bf5e384e9d1'},
      {price:670000, km:54000, source:'contactcars', note:'الإسماعيلية؛ حالة ممتازة، فابريكا بالكامل، كسر زيرو، صيانات توكيل، إطارات جديدة، أول مالك، رخصة باسم البائع', url:'https://www.contactcars.com/ar/used-cars/chevrolet-optra/601c9528f1ba'},
      {price:620000, km:100000, source:'yallamotor', note:'القاهرة، شبرا؛ فئة Highline، فبريكا من الداخل والخارج، كاوتش وبطارية جديدان، رخصة 3 سنوات باسم المالك، لا توجد توكيلات', url:'https://egypt.yallamotor.com/ar/used-cars/chevrolet/optra/2021/used-chevrolet-optra-2021-cairo-1592254'},
    ],
    2022: [
      {price:640000, km:75000, source:'hatla2ee', note:'غير مذكور'},
      {price:660000, km:85385, source:'hatla2ee', note:'غير مذكور'},
      {price:640000, km:128000, source:'hatla2ee', note:'غير مذكور'},
      {price:600000, km:113000, source:'hatla2ee', note:'القاهرة؛ المعاينة مدينتي؛ أعلى فئة، من المالك، رخصة سارية حتى 10/2026، فابريكا من الداخل والخارج عدا مرمات بسيطة في الرفرف الأمامي', url:'https://eg.hatla2ee.com/en/car/chevrolet/optra/7277043', date:'2026-09-04'},
      {price:625000, km:60000, source:'dubizzle', note:'باب اللوق، القاهرة؛ فئة Highline كاملة، فتحة سقف، فابريكا بالكامل، حالة مميزة؛ نقداً أو تقسيطاً', url:'https://www.dubizzle.com.eg/en/ad/شيفروليه-اوبترا-2022-فتحة-سقف-فابريكة-بالكامل-نقدا-وتقسيط-ID208849665.html'},
      {price:650000, km:185000, source:'dubizzle', note:'كورنيش المعادي، القاهرة؛ فئة Highline، فابريكا جوه بالكامل وسقف وشنطة، رشة خارجية بسيطة، صيانات في مواعيدها، كاوتش إنتاج 2026؛ الوصف يذكر إمكانية الفصال', url:'https://www.dubizzle.com.eg/en/ad/chevrolet-optra-2022-شيفروليه-اوبترا-2022-ID208915128.html'},
      {price:630000, km:89000, source:'dubizzle', note:'مدينتي، القاهرة؛ فئة Sedan، فابريكا بالكامل من الداخل والخارج، صيانة توكيل، رخصة سنتان، كل الكماليات وفتحة سقف', url:'https://www.dubizzle.com.eg/en/ad/شيفروليه-اوبترا-2022-ID208876624.html'},
      {price:610000, km:48100, source:'dubizzle', note:'حي الضواحي، بورسعيد؛ أعلى فئة، لون نبيتي، المالك الثاني، بطارية جديدة، طقم كاوتش إنتاج يناير 2026، مرمات بسيطة، موتور وعفشة 10/10', url:'https://www.dubizzle.com.eg/en/ad/شيفروليه-اوبترا-2022-ID208845369.html'},
      {price:640000, km:70000, source:'dubizzle', note:'المهندسين، الجيزة؛ أعلى فئة، حالة فوق الممتازة، فابريكا بالكامل، فرش جلد كامل، تكييف أوتوماتيك، مالك واحد، رخصة سنتين', url:'https://www.dubizzle.com.eg/en/ad/شيفروليه-اوبترا-2022-اعلى-فئة-بحاله-فوق-الممتازه-فابريكة-بالكامل-ID208785149.html'},
      {price:610000, km:130000, source:'contactcars', note:'العجمي، الإسكندرية؛ فئة T/L، فابريكا بره وجوه، كاوتش وبطارية جديدان، صيانة حديثة، تغيير زيت وفلتر الفتيس، رخصة حتى أبريل 2028', url:'https://www.contactcars.com/en/used-cars/chevrolet-optra/a5207f4967b6'},
      {price:580000, km:300000, source:'contactcars', note:'مدينة بدر، القاهرة؛ فابريكا كلها عدا الإكصدام الأمامي', url:'https://www.contactcars.com/en/used-cars/chevrolet-optra/4712f7ca8321'},
      {price:650000, km:160000, source:'contactcars', note:'بنها، القليوبية؛ فئة T/L أعلى فئة، فابريكا بالكامل عدا مرمات بسيطة، فتحة سقف، فرش جلد، صيانات توكيل حتى 90000 كم؛ الوصف يذكر 150000 قابل للزيادة', url:'https://www.contactcars.com/en/used-cars/chevrolet-optra/c70c0e2da4a4'},
    ],
    2026: [ // موديل السنة الحالية تقريبًا — أقرب لسعر زيرو من كونها مستعملة فعليًا
      {price:790000, km:null, source:'lam7cars', note:'فئة توب لاين؛ فابريكا؛ كيلومترات شبه معدومة', url:'https://lam7cars.com/listing/chevrolet-optra-2026-topline-4k-km-white-fabrika/', date:'2026-08-24'},
      {price:695000, km:null, source:'lam7cars', note:'فئة هاي لاين؛ فابريكة؛ حالة الزيرو؛ كاميرا خلفية', url:'https://lam7cars.com/listing/chevrolet-optra-2026-highline-silver-zero/', date:'2026-08-24'},
    ]
  },
  'mg5': { // MG5 — جُمعت 2026-08-22 → 2026-08-24، وتحديث إضافي 2026-09-13 (2016 و2018 و2019: لم يُعثر على بيانات كافية رغم تجربة hatla2ee وdubizzle وcontactcars)، ودفعة 2026-09-15 (أوتو هاب / فيسبوك)، ودفعة 2026-09-20 (تغطية كاملة 2021-2025، استُبعدت 3 إعلانات مكررة كانت موجودة بالفعل)
    2020: [
      {price:650000, km:140000, source:'hatla2ee', note:'غير مذكور'},
      {price:695000, km:92000, source:'hatla2ee', note:'فئة Luxury'},
      {price:600000, km:153000, source:'hatla2ee', note:'فئة Comfort؛ وقود غاز طبيعي كما ورد بالإعلان'},
      {price:680000, km:121000, source:'hatla2ee', note:'فئة Comfort'},
      {price:650000, km:219999, source:'hatla2ee', note:'فئة Comfort؛ وقود غاز طبيعي كما ورد بالإعلان'},
      {price:710000, km:125000, source:'hatla2ee', note:'غير مذكور'},
      {price:685000, km:98000, source:'hatla2ee', note:'فئة Luxury؛ فابريكا بالكامل عدا كبوت وداير رفرف، فتحة سقف، مقاعد جلد كهربائية', url:'https://eg.hatla2ee.com/en/car/moris-garage/mg-5/7280881', date:'2026-09-08'},
      {price:660000, km:117000, source:'contactcars', note:'الفئة غير مذكورة', url:'https://www.contactcars.com/ar/used-cars/mg-5/2da58a04a19c', date:'2026-09 تقريبًا'},
      {price:640000, km:180000, source:'contactcars', note:'فئة Comfort خليجي', url:'https://www.contactcars.com/en/used-cars/mg-5/aa7a3197edf0', date:'2026-09 تقريبًا'},
    ],
    2021: [
      {price:700000, km:123000, source:'contactcars', note:'فئة Luxury؛ في الضمان'},
      {price:620000, km:184000, source:'contactcars', note:'فئة Luxury'},
      {price:750000, km:110000, source:'contactcars', note:'فئة Luxury؛ حالة ممتازة جداً؛ السعر قابل للتفاوض حسب الصفحة', url:'https://www.contactcars.com/en/used-cars/mg-5/239a05daf78e'},
      {price:680000, km:50000, source:'hatla2ee', note:'فابريكا بره وجوا، الفئة الأولى، لا تحتاج مصاريف', url:'https://eg.hatla2ee.com/ar/car/moris-garage/mg-5/7269828', date:'2026-08-28'},
      {price:785000, km:52000, source:'yallamotor', note:'فئة LUX، CVT، فابريكا بالكامل، صيانات توكيل', url:'https://egypt.yallamotor.com/used-cars/mg/5/2021/used-mg-5-2021-giza-2038450', date:'2025-08-01'},
      // دفعة إضافية — جُمعت 2026-09-20
      {price:700000, km:28000, source:'hatla2ee', note:'الفئة الأولى؛ صيانة دورية في التوكيل موثقة بالأوراق', url:'https://eg.hatla2ee.com/ar/car/moris-garage/mg-5/7232538', date:'2026-06-15'},
      {price:710000, km:119000, source:'hatla2ee', note:'MG5 Luxury؛ فابريكا بالكامل؛ جميع الصيانات منجزة؛ رخصة سنتين', url:'https://eg.hatla2ee.com/ar/car/moris-garage/mg-5/7261076', date:'2026-08-07'},
      {price:640000, km:150000, source:'hatla2ee', note:'فابريكا عدا إكصدمين ورفرفين؛ صيانات توكيل بالكامل', url:'https://eg.hatla2ee.com/ar/car/moris-garage/mg-5/7279073', date:'2026-09-06'},
      {price:750000, km:140000, source:'yallamotor', note:'بدون جرام بوية وفق الوصف؛ اللون أزرق', url:'https://egypt.yallamotor.com/used-cars/mg/5/2021/used-mg-5-2021-cairo-1558184'},
      {price:750000, km:55000, source:'yallamotor', note:'مالك أول؛ محافظ عليها؛ دون حوادث أو مشاكل رئيسية؛ صيانة توكيل بالفواتير؛ تحت الضمان حتى 2024-12-30 وفق الوصف؛ قابل للتفاوض', url:'https://egypt.yallamotor.com/used-cars/mg/5/2021/used-mg-5-2021-cairo-1543995'},
    ],
    2022: [
      {price:739000, km:120000, source:'hatla2ee', note:'غير مذكور'},
      {price:660000, km:120000, source:'hatla2ee', note:'فئة Comfort'},
      {price:750000, km:70000, source:'hatla2ee', note:'فئة Luxury'},
      {price:650000, km:79000, source:'hatla2ee', note:'فئة Comfort'},
      {price:675000, km:100000, source:'hatla2ee', note:'غير مذكور'},
      {price:840000, km:44848, source:'hatla2ee', note:'غير مذكور'},
      {price:875000, km:10000, source:'contactcars', note:'فئة Luxury؛ في الضمان'},
      {price:720000, km:53000, source:'contactcars', note:'فئة Comfort؛ فبريكا بالكامل'},
      {price:670000, km:108000, source:'contactcars', note:'فئة Comfort؛ كسر زيرو'},
      {price:695000, km:123000, source:'hatla2ee', note:'فئة Luxury؛ فتحة سقف، صيانات منتظمة بالتوكيل، فابريكا بالكامل', url:'https://eg.hatla2ee.com/en/car/moris-garage/mg-5/7283256', date:'2026-09-12'},
      {price:690000, km:195000, source:'hatla2ee', note:'فابريكا بالكامل ما عدا رفرف وكبوت، شاشة وكاميرا 360', url:'https://eg.hatla2ee.com/en/car/moris-garage/mg-5/7283732', date:'2026-09-13'},
      {price:690000, km:52000, source:'hatla2ee', note:'فئة أولى؛ وقود ديزل كما ورد بالإعلان؛ صيانات بالتوكيل', url:'https://eg.hatla2ee.com/ar/car/moris-garage/mg-5/7270869', date:'2026-08-25'},
      // دفعة إضافية — جُمعت 2026-09-20
      {price:730000, km:100000, source:'hatla2ee', note:'أعلى فئة Luxury؛ فابريكا بالكامل عدا جزء رفرف خلفي؛ الدواخل فابريكا بالكامل', url:'https://eg.hatla2ee.com/ar/car/moris-garage/mg-5/7275017', date:'2026-09-02'},
      {price:675000, km:130000, source:'hatla2ee', note:'فابريكا تقريبًا؛ بطارية وإطارات جديدة؛ مالك أول؛ مرونة بسيطة في السعر', url:'https://eg.hatla2ee.com/ar/car/moris-garage/mg-5/7287918', date:'2026-09-19'},
      {price:775000, km:80000, source:'hatla2ee', note:'MG 5 Luxury؛ فابريكا بالكامل؛ صيانات توكيل بالفواتير؛ رخصة سنة', url:'https://eg.hatla2ee.com/ar/car/moris-garage/mg-5/7287891', date:'2026-09-19'},
      {price:730000, km:105000, source:'hatla2ee', note:'مالك أول؛ صيانات توكيل؛ فابريكا بالكامل عدا دائرة رفرف خلفي؛ صيانة 100 ألف بالفواتير', url:'https://eg.hatla2ee.com/ar/car/moris-garage/mg-5/7280820', date:'2026-09-08'},
      {price:720000, km:53000, source:'contactcars', note:'فابريكا بالكامل؛ صيانات توكيل؛ أول مالك؛ رخصة سنتين ونصف؛ دون رش؛ حالة موتور وفتيس وعفشة ممتازة؛ قابل للتفاوض', url:'https://www.contactcars.com/ar/used-cars/mg-5/c44f7f87fe6a', date:'2026-08 تقريبًا (منذ شهر)'},
    ],
    2023: [
      {price:840000, km:80000, source:'hatla2ee', note:'فئة لاكشيري؛ صيانات توكيل؛ فابريكا بالكامل؛ متاح البدل أو التقسيط', url:'https://eg.hatla2ee.com/en/car/moris-garage/mg-5/7268537', date:'2026-08-20'},
      {price:750000, km:60000, source:'yallamotor', note:'خليجي وارد الإمارات؛ أعلى فئة؛ فتحة سقف وكراسي كهرباء وتسخين', url:'https://egypt.yallamotor.com/ar/used-cars/mg/5/2023/used-mg-5-2023-giza-2061960', date:'2025-10-28'},
      // دفعة إضافية — جُمعت 2026-09-20
      {price:770000, km:72000, source:'contactcars', note:'الفئة الثانية؛ فابريكا بالكامل؛ صيانات توكيل؛ كاوتشات وبطارية جديدة؛ رخصة سارية؛ قابل للتفاوض', url:'https://www.contactcars.com/en/used-cars/mg-5/56a411deaaa9', date:'2026-09 تقريبًا (منذ 17 ساعة)'},
      {price:730000, km:143000, source:'contactcars', note:'خليجي، قطعت 135,500 كم في الكويت وحاليًا 143 ألف؛ جلد؛ فابريكا بالكامل؛ مطلوب نهائيًا', url:'https://www.contactcars.com/en/used-cars/mg-5/3702ecf8791a', date:'2026-08 تقريبًا (منذ شهر)'},
      {price:820000, km:28000, source:'dubizzle', note:'مواصفات خليجي؛ استعمال خفيف جدًا؛ فيلم حماية خارجي؛ جلد بالكامل', url:'https://www.dubizzle.com.eg/ad/%D8%A7%D9%85-%D8%AC%D9%89-%D8%A7%D9%85-%D8%AC%D9%89-5-2023-ID209015372.html', date:'2026-09 تقريبًا (منذ 5 ساعات)'},
    ],
    2024: [
      {price:895000, km:null, source:'lam7cars', note:'أعلى فئة؛ فابريكا بالكامل', url:'https://lam7cars.com/listing/mg5-2024-luxury-burgundy-fabrika-55k-km/', date:'2026-08-24'},
      {price:820000, km:45000, source:'hatla2ee', note:'أعلى فئة، جميع الكماليات، دواخل فبريكة', url:'https://eg.hatla2ee.com/ar/car/moris-garage/mg-5/7279435', date:'2026-09-07'},
      {price:875000, km:58000, source:'hatla2ee', note:'مستعمل بضمان 90 يوم من محمد فهمي كارز', url:'https://eg.hatla2ee.com/en/car/moris-garage/mg-5/7221198', date:'2026-08-09'},
      {price:900000, km:35000, source:'yallamotor', note:'MG5 Luxury، CVT، أعلى فئة، فابريكا بالكامل، السعر نهائي كاش', url:'https://egypt.yallamotor.com/used-cars/mg/5/2024/used-mg-5-2024-cairo-2121344', date:'2026-07-05 تقريبًا'},
      // دفعة إضافية — جُمعت 2026-09-20
      {price:835000, km:140000, source:'hatla2ee', note:'MG5 Luxury؛ كل الخدمات لدى منصور؛ بطارية وإطارات جديدة', url:'https://eg.hatla2ee.com/en/car/moris-garage/mg-5/7283737', date:'2026-09-15'},
      {price:820000, km:45000, source:'dubizzle', note:'أعلى فئة؛ رشة رفرف وباب شنطة نظافة في التوكيل؛ دواخل فابريكا', url:'https://www.dubizzle.com.eg/en/ad/%D8%A7%D9%85-%D8%AC%D9%89-%D8%A7%D9%85-%D8%AC%D9%89-5-2024-%D8%A3%D8%B9%D9%84%D9%8A-%D9%81%D8%A6%D9%87-ID208915664.html', date:'2026-09 تقريبًا (منذ أسبوعين)'},
      {price:860000, km:53000, source:'contactcars', note:'فابريكا بالكامل بره وجوه؛ صيانات توكيل؛ قابل للتفاوض', url:'https://www.contactcars.com/ar/used-cars/mg-5/44723af2ecf8', date:'2026-09 تقريبًا (منذ 10 ساعات)'},
    ],
    2025: [
      {price:860000, km:46000, source:'lam7cars', note:'فئة لاكشري؛ فابريكا بالكامل', url:'https://lam7cars.com/listing/price-mg-5-2025-luxury-factory-46k-km/', date:'2026-08-24'},
      {price:880000, km:30000, source:'hatla2ee', note:'أعلى فئة؛ صيانات توكيل؛ فبريكا بالكامل عدا اكصدام امامى', url:'https://eg.hatla2ee.com/en/car/moris-garage/mg-5/7283539', date:'2026-09-12'},
      // دفعة إضافية — جُمعت 2026-09-20
      {price:875000, km:30000, source:'hatla2ee', note:'أعلى فئة؛ فابريكا بالكامل دواخل وخوارج؛ صيانات توكيل بالفواتير المعتمدة', url:'https://eg.hatla2ee.com/ar/car/moris-garage/mg-5/7284319', date:'2026-09-14'},
      {price:925000, km:14800, source:'hatla2ee', note:'MG 5 Luxury؛ فابريكا بالكامل؛ أسود؛ رخصة حتى 06/2028؛ السعر نهائي وغير قابل للتفاوض', url:'https://eg.hatla2ee.com/ar/car/moris-garage/mg-5/7278525', date:'2026-09-05'},
    ],
    2026: [ // كسر زيرو — أقرب لسعر زيرو من كونها مستعملة فعليًا
      {price:875000, km:30000, source:'أوتو هاب (فيسبوك)', note:'فئة Luxury؛ فابريكا بالكامل؛ صيانات توكيل', url:'https://www.facebook.com/share/p/1C1qBGS6oy/', date:'2026-09-15'},
    ]
  },
  'تيجو 3': { // شيري تيجو 3 — مفتاح مستقل عمدًا لأن تيجو 3 موديل مختلف تمامًا عن تيجو 7 المتابع في مفتاح "تيجو" — جُمعت 2026-09-15 (مصدر واحد فقط من أوتو هاب / فيسبوك — عينة صغيرة، محتاجة تعميق)
    2024: [
      {price:735000, km:50000, source:'أوتو هاب (فيسبوك)', note:'فابريكا بالكامل؛ صيانات توكيل', url:'https://www.facebook.com/share/p/1LF4M1Hazz/', date:'2026-09-15'},
    ]
  },
  'تيجو': { // شيري تيجو 7 — جُمعت 2026-08-22 → 2026-08-23 (2018 و2020: لم يُعثر على بيانات كافية رغم تجربة hatla2ee وdubizzle وcontactcars)
    2021: [
      {price:700000, km:178000, source:'contactcars', note:'فئة Baseline'},
      {price:820000, km:95000, source:'contactcars', note:'الفئة غير محددة'},
      {price:785000, km:110000, source:'contactcars', note:'فئة H/L'},
    ],
    2022: [
      {price:815000, km:133000, source:'contactcars', note:'قابلة للبدل؛ الفئة غير محددة'},
      {price:800000, km:72000, source:'contactcars', note:'فبريكا بالكامل؛ الفئة غير محددة'},
      {price:820000, km:91000, source:'contactcars', note:'فبريكا بالكامل؛ الفئة غير محددة'},
      {price:830000, km:90000, source:'contactcars', note:'الفئة غير محددة'},
      {price:860000, km:23000, source:'contactcars', note:'كسر زيرو؛ الفئة غير محددة'},
      {price:760000, km:null, source:'yallamotor', note:'الفئة والحالة غير مذكورتين في الصفحة المستخرجة', url:'https://egypt.yallamotor.com/used-cars/chery/tiggo-7/yr_2022_2022', date:'2026-08-16'},
      {price:870000, km:null, source:'yallamotor', note:'الفئة والحالة غير مذكورتين في الصفحة المستخرجة', url:'https://egypt.yallamotor.com/used-cars/chery/tiggo-7/yr_2022_2022', date:'2026-08-16'},
    ],
    2023: [
      {price:890000, km:80000, source:'contactcars', note:'فئة 1.5 A/T T-6DCT Highline'},
      {price:880000, km:15000, source:'contactcars', note:'فئة 1.5 A/T T-6DCT Highline'},
      {price:900000, km:48500, source:'contactcars', note:'فئة 1.5 A/T T-6DCT Baseline؛ كسر زيرو'},
    ],
    2024: [ // فئة "Tiggo 7 Pro" من معرض فعلي (سعر معروض في معرض، مش إعلان فردي) — جُمعت 2026-08-23، ومؤكَّدة 2026-09 بنفس السعر والعداد (عرض الأسبوع)
      {price:1100000, km:18000, source:'Baraka Auto (معرض بركة، القاهرة)', note:'أعلى فئة لاكشيري استيراد، ضمان 5 سنوات؛ كسر زيرو، فابريكة بالكامل؛ صيانات توكيل بالفواتير من الزيرو؛ رخصة حتى 2-2027 مرور الشيخ زايد؛ نانو سيراميك إضافي بـ10 آلاف جنيه في التوكيل؛ عرض الأسبوع بدلًا من 1,145,000', url:'https://www.facebook.com/share/14onkTUUfig/', date:'2026-09'},
    ]
  },
  'اكسنت': { // هيونداي أكسنت — جُمعت 2026-08-23 → 2026-08-24 (2018 و2020: لم يُعثر على بيانات كافية رغم تجربة 3 مصادر)؛ دفعة 2026-09-22 لموديل 2015
    2015: [
      {price:610000, km:147000, source:'hatla2ee', note:'مستورد/كوري؛ فابريكا من الداخل والأبواب والسقف والكبوت والشنطة؛ وحدة رفع زجاج؛ Auto Lock؛ فوانيس LED؛ طارة متعددة الوظائف؛ شاشة؛ المالك يقول إنها لا تحتاج صيانات', url:'https://eg.hatla2ee.com/car/hyundai/Accent-RB/7289746', date:'2026-09-22'},
      {price:615000, km:170000, source:'hatla2ee', note:'فابريكا بالكامل دون حوادث؛ فابريكا من الداخل والخارج؛ صيانات منتظمة؛ استعمال جيد؛ اللون بني', url:'https://eg.hatla2ee.com/car/hyundai/Accent-RB/7288604', date:'2026-09-20'},
      {price:570000, km:250000, source:'hatla2ee', note:'فابريكا بالكامل عدا دائرة رفرف خلفي؛ معروض لدى معرض بأسيوط؛ إمكانية تقسيط مباشر بمقدم 40%، وتقسيط شركات حتى 5 سنوات', url:'https://eg.hatla2ee.com/car/hyundai/Accent-RB/7288793', date:'2026-09-21'},
      {price:515000, km:190000, source:'hatla2ee', note:'لون فضي؛ فرش جلد؛ مرايات كهرباء؛ جنوط؛ مكيف؛ الإعلان يذكر تاريخ خدمة موثوقًا دون وصف تفصيلي كامل لحالة الهيكل', url:'https://eg.hatla2ee.com/car/hyundai/Accent-RB/7289796', date:'2026-09-22'},
      {price:580000, km:150000, source:'contactcars', note:'فئة أولى؛ سيدان؛ فابريكا بالكامل دون دهانات وفق الوصف؛ صيانات منتظمة؛ مرايات كهرباء؛ فوج لايت خلفي؛ 4 زجاج كهرباء؛ بلوتوث؛ كتالوجات ومفتاح احتياطي؛ قابل للتفاوض', url:'https://www.contactcars.com/ar/used-cars/hyundai-accent_rb/1c945220c511', date:'2026-09-07 تقريبًا (الأصل: "منذ 15 يومًا" وقت الجمع في 2026-09-22)'},
      {price:620000, km:86000, source:'contactcars', note:'فابريكا بالكامل؛ صيانات توكيل؛ إطارات جديدة؛ تيل فرامل جديد؛ أول مالك؛ رخصة باسم البائع؛ آخر صيانة مايو 2026 (4 إطارات، بوجيهات، زيت وفلتر، تيل أمامي، فلتر بنزين، بطارية)؛ محرك 1600 سي سي 4 سلندر، لون نبيتي (ملاحظة: الإعلان الأصلي وصف شكل الهيكل بـ"هاتشباك"، وهو غالبًا خطأ من المُعلِن لأن أكسنت RB سيدان في السوق المصري — تم تجاهل هذا الوصف تحديدًا)', url:'https://www.contactcars.com/ar/used-cars/hyundai-accent_rb/2293282da1a7', date:'2026-09-19 تقريبًا (الأصل: "منذ 3 أيام" وقت الجمع في 2026-09-22)'},
    ],
    2022: [
      {price:750000, km:63000, source:'hatla2ee', note:'فئة أولى Tinted Glass؛ فابريكا بالكامل برة وجوة؛ صيانة منتظمة بتوكيل غبور؛ قابل للتفاوض البسيط'},
      {price:750000, km:63000, source:'contactcars', note:'نفس الإعلان مؤكَّد من مصدر تاني بنفس السعر والعداد'},
      {price:750000, km:54000, source:'lam7cars', note:'فئة RB؛ فابريكا بالكامل', url:'https://lam7cars.com/listing/hyundai-accent-rb-2022-silver-54k-km-fabrika/', date:'2026-08-24'},
    ],
    2023: [
      {price:790000, km:51000, source:'lam7cars', note:'فئة RB؛ هاي لاين؛ فابريكا بالكامل', url:'https://lam7cars.com/listing/accent-rb-2023-highline-51k-km/', date:'2026-08-24'},
    ],
    2025: [
      {price:910000, km:null, source:'lam7cars', note:'فئة RB؛ الفئة الثانية؛ بكسر الزيرو', url:'https://lam7cars.com/listing/hyundai-accent-rb-2025-5k-km-new-cairo/', date:'2026-08-24'},
    ]
  },
  'فوكس': { // فورد فوكس — جُمعت 2026-08-23 (فولكس فاجن مالهاش موديل اسمه فوكس، ده اسم فورد بس؛ 2020: لم يُعثر على بيانات كافية)
    2018: [
      {price:730000, km:210000, source:'hatla2ee', note:'وقود غاز طبيعي كما ورد بالإعلان'},
      {price:630000, km:147000, source:'hatla2ee', note:'وقود ديزل كما ورد بالإعلان'},
    ]
  },
  'بيجو 301': { // بيجو 301 — جُمعت 2026-08-23 (2018: لم يُعثر على بيانات كافية؛ مفيش سعر زيرو موثّق حاليًا)
    2020: [
      {price:665000, km:54000, source:'hatla2ee', note:'فئة Allure؛ فابريكا بالكامل'},
      {price:630000, km:120000, source:'hatla2ee', note:'الفئة غير مذكورة'},
      {price:580000, km:130000, source:'hatla2ee', note:'فئة Active؛ وقود ديزل كما ورد بالإعلان'},
      {price:700000, km:null, source:'hatla2ee', note:'فئة Allure؛ كسر زيرو؛ وقود ديزل كما ورد بالإعلان'},
      {price:670000, km:60000, source:'contactcars', note:'الفئة غير محددة'},
      {price:650000, km:110000, source:'contactcars', note:'فئة Allure؛ فابريكا بالكامل'},
      {price:510000, km:234617, source:'contactcars', note:'فئة Active؛ الحالة غير مذكورة'},
      {price:600000, km:175000, source:'contactcars', note:'فئة Active؛ ناقل يدوي'},
      {price:480000, km:null, source:'lam7cars', note:'فئة Highline؛ مستعملة', url:'https://lam7cars.com/listing/peugeot-301-2020-highline-black-used/', date:'2026-08-24'},
    ]
  },
  'توسان': { // هيونداي توسان — جُمعت 2026-08-23، ودفعة 2026-09-15 (أوتو هاب / فيسبوك)
    2018: [
      {price:1120000, km:null, source:'dubizzle', note:'منشور منذ 3 أيام وقت البحث', url:'https://www.dubizzle.com.eg/vehicles/cars-for-sale/hyundai/model-tucson/2018/', date:'2026-08-23'},
      {price:1500000, km:180000, source:'contactcars', note:'ناقل أوتوماتيك', url:'https://www.contactcars.com/ar/used-cars/hyundai-tucson/year-2018', date:'2026-08-23'},
    ],
    2020: [
      {price:1545000, km:87000, source:'contactcars', note:'فئة 1.6 T-GDI TLe Topline؛ الحالة غير مذكورة'},
      {price:1165000, km:188000, source:'contactcars', note:'فئة 1.6L GLS TLe؛ فابريكا بالكامل'},
      {price:1425000, km:null, source:'lam7cars', note:'محرك توربو P6؛ داخلية حمراء', url:'https://lam7cars.com/listing/hyundai-tucson-2020-turbo-p6-red-interior-120k-km/', date:'2026-08-24'},
      {price:1250000, km:null, source:'hatla2ee', note:'محرك توربو، أوتوماتيك', url:'https://eg.hatla2ee.com/ar/car/hyundai/Tucson-Turbo/7099820', date:'2026-08'},
    ],
    2021: [
      {price:1470000, km:null, source:'lam7cars', note:'فيس ليفت؛ أعلى فئة؛ فابريكا عدا بعض الأجزاء', url:'https://lam7cars.com/listing/hyundai-tucson-2021-89k-km-price-details/', date:'2026-08-24'},
      {price:1680000, km:null, source:'hatla2ee', note:'أوتوماتيك، حالة ممتازة', url:'https://eg.hatla2ee.com/ar/hyundai/tucson/7094560', date:'2026-08'},
      {price:1590000, km:89000, source:'Baraka Auto (معرض بركة، القاهرة)', note:'فيس ليفت أعلى فئة؛ أبيض فابريكة بالكامل عدا بعض الأجزاء؛ صيانات توكيل كاملة من الزيرو؛ رخصة سنة مرور القاهرة؛ 4 زجاج كهرباء، تارة مالتي، ليدات أمامية وخلفية، فوجات، جنوط سبور، مرايات ضم كهرباء', url:'https://www.facebook.com/share/14onkTUUfig/', date:'2026-09'},
      {price:1420000, km:140000, source:'أوتو هاب (فيسبوك)', note:'الفئة الخامسة؛ فابريكا؛ صيانات توكيل؛ كاوتش جديد', url:'https://www.facebook.com/share/p/19VCDi5Q6v/', date:'2026-09-15'},
    ],
    2022: [
      {price:1320000, km:170000, source:'hatla2ee', note:'غير مذكور', url:'https://eg.hatla2ee.com/ar/car/hyundai/tucson/year/2022', date:'2026-08-23'},
      {price:1640000, km:130000, source:'hatla2ee', note:'فئة Redline', url:'https://eg.hatla2ee.com/ar/car/hyundai/tucson/year/2022', date:'2026-08-23'},
      {price:1900000, km:19000, source:'hatla2ee', note:'كيلومترات قليلة جدًا، قريبة من كسر زيرو', url:'https://eg.hatla2ee.com/ar/car/hyundai/tucson/year/2022', date:'2026-08-23'},
      {price:1725000, km:null, source:'contactcars', note:'غير مذكور', url:'https://www.contactcars.com/ar/used-cars/hyundai-tucson/year-2022', date:'2026-08-23'},
      {price:1700000, km:9500, source:'hatla2ee', note:'فئة Redline؛ كسر زيرو', url:'https://eg.hatla2ee.com/ar/car/hyundai/tucson/year/2022', date:'2026-08'},
      {price:1560000, km:130000, source:'أوتو هاب (فيسبوك)', note:'الفئة الثالثة؛ فابريكا بالكامل؛ صيانات توكيل؛ متاح تقسيط بمقدم 350,000 ج', url:'https://www.facebook.com/share/p/1BYJh9k5F4/', date:'2026-09-15'},
    ],
    2023: [
      {price:1695000, km:null, source:'lam7cars', note:'فئة Limited Edition؛ وارد كوريا', url:'https://lam7cars.com/listing/hyundai-tucson-2023-limited-edition-korean-import-black/', date:'2026-08-24'},
    ],
    2024: [ // إعلانات من السوق المفتوح (OpenSooq) بروابط وتواريخ نشر فعلية — 2026-08-23
      {price:1920000, km:null, source:'opensooq', note:'إعلان في الواسطى، بني سويف', url:'https://eg.opensooq.com/ar/سيارات-ومركبات/سيارات-للبيع/هيونداي/توسان/2024', date:'2026-07-20'},
      {price:1780000, km:null, source:'opensooq', note:'إعلان في السيوف، الإسكندرية', url:'https://eg.opensooq.com/ar/سيارات-ومركبات/سيارات-للبيع/هيونداي/توسان/2024', date:'2026-07-01'},
      {price:1650000, km:null, source:'opensooq', note:'إعلان في الإسماعيلية', url:'https://eg.opensooq.com/ar/سيارات-ومركبات/سيارات-للبيع/هيونداي/توسان/2024', date:'2026-08-21'},
      {price:1900000, km:null, source:'opensooq', note:'إعلان في فيكتوريا، الإسكندرية', url:'https://eg.opensooq.com/ar/سيارات-ومركبات/سيارات-للبيع/هيونداي/توسان/2024', date:'2026-08-15'},
      {price:1500000, km:null, source:'opensooq', note:'إعلان في دمنهور', url:'https://eg.opensooq.com/ar/سيارات-ومركبات/سيارات-للبيع/هيونداي/توسان/2024', date:'2026-08-21'},
      {price:1150000, km:null, source:'opensooq', note:'إعلان في ديروط، أسيوط', url:'https://eg.opensooq.com/ar/سيارات-ومركبات/سيارات-للبيع/هيونداي/توسان/2024', date:'2026-08-23'},
    ]
  },
  'قشقاي': { // نيسان قشقاي — جُمعت 2026-08-23 → 2026-08-24
    2018: [
      {price:750000, km:214000, source:'hatla2ee', note:'غير مذكور'},
      {price:720000, km:264000, source:'hatla2ee', note:'غير مذكور'},
      {price:800000, km:160000, source:'hatla2ee', note:'غير مذكور'},
      {price:775000, km:190000, source:'hatla2ee', note:'وقود ديزل كما ورد بالإعلان'},
      {price:770000, km:145000, source:'contactcars', note:'فئة 1.2 A/T Sport؛ الحالة غير مذكورة'},
      {price:800000, km:186000, source:'contactcars', note:'فئة 1.2 A/T Sport؛ الحالة غير مذكورة'},
      {price:775000, km:145000, source:'contactcars', note:'فئة 1.2 A/T Sport؛ الحالة غير مذكورة'},
      {price:775000, km:140000, source:'contactcars', note:'فئة 1.2 A/T Sport؛ الحالة غير مذكورة'},
    ],
    2019: [
      {price:860000, km:83000, source:'lam7cars', note:'فابريكا بالكامل', url:'https://lam7cars.com/listing/price-nissan-qashqai-2019-factory-83k-km/', date:'2026-08-24'},
      {price:1050000, km:20000, source:'hatla2ee', note:'فابريكا بالكامل، أوتوماتيك', url:'https://eg.hatla2ee.com/ar/car/nissan/qashqai/year/2020', date:'2026-08'},
    ],
    2020: [
      {price:920000, km:101000, source:'hatla2ee', note:'وقود غاز طبيعي كما ورد بالإعلان؛ الحالة غير مذكورة'},
      {price:900000, km:180000, source:'hatla2ee', note:'الحالة غير مذكورة'},
    ],
    2022: [
      {price:1250000, km:48600, source:'hatla2ee', note:'غير مذكور', date:'2026-08-23'},
      {price:1350000, km:67000, source:'hatla2ee', note:'غير مذكور', date:'2026-08-23'},
      {price:1150000, km:120000, source:'dubizzle', note:'ناقل أوتوماتيك', url:'https://www.dubizzle.com.eg/vehicles/cars-for-sale/nissan/model-qashqai/2022/', date:'2026-08-23'},
      {price:1125000, km:130000, source:'Baraka Auto (معرض بركة، القاهرة)', note:'فئة هاي لاين فيس ليفت؛ أبيض فابريكة بالكامل؛ صيانات توكيل بالفواتير من الزيرو؛ رخصة حتى 2-2027 مرور المقطم؛ بصمة داخلية وخارجية، سقف بانوراما، هاند بريك كهرباء، مرايات ضم كهرباء، زينون عالي وواطي، فرش جلد', url:'https://www.facebook.com/share/14onkTUUfig/', date:'2026-09'},
    ]
    // 2024: إعلان واحد فقط قابل للتوثيق (1,325,000 ج.م، كسر زيرو، 40 ألف كم) — أقل من حد الـ3 إعلانات المطلوب، اتسجل هنا كملحوظة بدل إضافته كبيانات رسمية
  },
  'بيكانتو': { // كيا بيكانتو — جُمعت 2026-08-23، ومُحدَّثة 2026-09-09 → 2026-09-10 بموديلات 2000-2009 و2015-2019 و2023 (سعر الزيرو من المصدر غير متسق ومرفوض عمدًا، راجع تعليق BASE_PRICES)
    2004: [
      {price:365000, km:77000, source:'yallamotor', note:'يدوي، أسود، تكييف، باور، سنتر، كاسيت، سبويلر خلفي، مواصفات Kia 158؛ الشاطبي، الإسكندرية؛ الوصف يطلب تقديم أفضل سعر', url:'https://egypt.yallamotor.com/ar/used-cars/kia/picanto/2004/used-kia-picanto-2004-alexandria-1715397?utm_source=used_cars_search', date:'آخر تحديث 2025-01-29'},
    ],
    2005: [
      {price:250000, km:220000, source:'hatla2ee', note:'مانيوال، مالك واحد، فتيس وموتور وشاسيه بحالة ممتازة؛ المعادي، القاهرة؛ غير قابل للتفاوض', url:'https://eg.hatla2ee.com/ar/car/kia/picanto/7275669', date:'2026-09-03'},
      {price:365000, km:177000, source:'contactcars', note:'أوتوماتيك، خليجي، فابريكا دواخل، جنوط سبور؛ كفر الشيخ', url:'https://www.contactcars.com/ar/used-cars/kia/picanto/57852b06fa8c', date:'منذ يوم واحد'},
      {price:270000, km:200000, source:'contactcars', note:'أوتوماتيك، فابريكا بالكامل، عمرة حديثة؛ السيوف، الإسكندرية', url:'https://www.contactcars.com/ar/used-cars/kia/picanto/1138e1fd6465', date:'منذ 5 أيام'},
      {price:275000, km:230000, source:'contactcars', note:'مانيوال، راشة للنظافة، حالة جيدة؛ المعادي، القاهرة', url:'https://www.contactcars.com/ar/used-cars/kia/picanto/a0b9e98ee826', date:'منذ 16 يومًا'},
    ],
    2006: [
      {price:350000, km:170000, source:'dubizzle', note:'يدوي، فابريكا، استعمال أمهات؛ المنتزه، 6 أكتوبر، الجيزة؛ الإعلان موسوم غير متاح، قابل للتفاوض', url:'https://www.dubizzle.com.eg/ad/kia-picanto-2006-ID207174804.html', date:'منذ 7 أشهر'},
      {price:285000, km:197000, source:'dubizzle', note:'يدوي، فابريكا كبوت وشنطة وسقف؛ 6 أكتوبر، الجيزة', url:'https://www.dubizzle.com.eg/ad/kia-picanto-ID208758226.html', date:'منذ 3 أسابيع'},
    ],
    2007: [
      {price:325000, km:300000, source:'contactcars', note:'يدوي، رشة كبوت ورفرف وتريحة؛ الإسماعيلية', url:'https://www.contactcars.com/en/used-cars/kia-picanto/2d314b39c117', date:'منذ شهر تقريبًا'},
      {price:230000, km:98000, source:'yallamotor', note:'يدوي، مالك واحد، سليمة من الحوادث؛ الجيزة؛ تفاوض بسيط', url:'https://bahrain.yallamotor.com/used-cars/kia/picanto/2007/used-kia-picanto-2007-giza-1502341', date:'غير مذكور'},
    ],
    2008: [
      {price:380000, km:135000, source:'dubizzle', note:'يدوي، تكييف وإيرباج، فابريكا بالكامل ما عدا الكبوت والإكصدام؛ سيدي جابر، الإسكندرية', url:'https://www.dubizzle.com.eg/ad/kia-picanto-2008-ID208714946.html', date:'منذ 3 أيام'},
      {price:340000, km:130000, source:'dubizzle', note:'يدوي، فابريكا دواخل، محتاجة شغل بسيط في الصاج؛ جناكليس، الإسكندرية', url:'https://www.dubizzle.com.eg/ad/kia-picanto-2008-ID208907853.html', date:'منذ 3 أيام'},
      {price:389999, km:214000, source:'yallamotor', note:'أوتوماتيك، مالك أول من الزيرو، حالة ممتازة؛ الجيزة', url:'https://egypt.yallamotor.com/ar/used-cars/kia/picanto/2008/used-kia-picanto-2008-giza-1713616', date:'آخر تحديث 2025-01-26'},
    ],
    2009: [
      {price:360000, km:149000, source:'hatla2ee', note:'مانيوال، حالة مستخدم، لون أحمر؛ القاهرة', url:'https://eg.hatla2ee.com/ar/car/kia/picanto/7279420', date:'2026-09-08'},
      {price:200000, km:190000, source:'yallamotor', note:'يدوي، حالة ممتازة، مالك أول، خالية من الحوادث الكبيرة؛ التجمع الخامس، القاهرة؛ السعر ثابت', url:'https://egypt.yallamotor.com/ar/used-cars/kia/picanto/2009/used-kia-picanto-2009-cairo-1717135', date:'آخر تحديث 2025-02-02'},
      {price:360000, km:139000, source:'yallamotor', note:'يدوي، فابريكا بالكامل، رخصة سنتين وربع، بعقد مسجل؛ مصر الجديدة، القاهرة', url:'https://egypt.yallamotor.com/ar/used-cars/kia/picanto/2009/used-kia-picanto-2009-cairo-1591083', date:'غير مذكور'},
    ],
    2015: [
      {price:580000, km:270000, source:'yallamotor', note:'أوتوماتيك، فابريكا براه وجوه، أعلى فئة، فتحة سقف؛ القاهرة', url:'https://egypt.yallamotor.com/used-cars/kia/picanto/2015/used-kia-picanto-2015-cairo-2047987?utm_source=used_cars_search', date:'غير مذكور'},
      {price:585000, km:70000, source:'yallamotor', note:'أوتوماتيك، خليجي، جنوط سبور، كاميرا خلفية؛ الإسكندرية؛ تفاوض بسيط', url:'https://egypt.yallamotor.com/used-cars/kia/picanto/2015/used-kia-picanto-2015-alexandria-1658369?utm_source=used_cars_search', date:'غير مذكور'},
      {price:585000, km:70000, source:'yallamotor', note:'أوتوماتيك، جنوط سبور، كاميرا خلفية، دهان المصنع؛ الإسكندرية؛ قابل للتفاوض', url:'https://egypt.yallamotor.com/used-cars/kia/picanto/2015/used-kia-picanto-2015-alexandria-1654089?utm_source=used_cars_search', date:'غير مذكور'},
      {price:520000, km:71000, source:'yallamotor', note:'أوتوماتيك، الفئة الأولى، فرش جلد، فابريكا دواخل وسقف وشنطة وكبوت؛ ميامي، الإسكندرية', url:'https://egypt.yallamotor.com/used-cars/kia/picanto/2015/used-kia-picanto-2015-alexandria-1593825?utm_source=used_cars_search', date:'غير مذكور'},
      {price:700000, km:102000, source:'yallamotor', note:'أوتوماتيك، متوسطة المواصفات، حالة ممتازة، إطارات جديدة؛ مدينة نصر، القاهرة', url:'https://egypt.yallamotor.com/used-cars/kia/picanto/2015/used-kia-picanto-2015-cairo-1571894?utm_source=used_cars_search', date:'غير مذكور'},
    ],
    2016: [
      {price:650000, km:60000, source:'yallamotor', note:'أوتوماتيك، فابريكا بالكامل، فتحة سقف، جنط مهيبر، فرش جلد؛ طنطا', url:'https://egypt.yallamotor.com/used-cars/kia/picanto/2016/used-kia-picanto-2016-tanta-1706598?utm_source=used_cars_search', date:'آخر تحديث 2025-01-09'},
      {price:575000, km:62000, source:'yallamotor', note:'أوتوماتيك، فئة Mid Option، حالة جيدة؛ الشاطبي، الإسكندرية', url:'https://egypt.yallamotor.com/used-cars/kia/picanto/2016/used-kia-picanto-2016-alexandria-1667088?utm_source=used_cars_search', date:'آخر تحديث 2024-10-04'},
    ],
    2018: [
      {price:640000, km:88000, source:'hatla2ee', note:'ناقل أوتوماتيك، بنزين، من دمياط', date:'2026-08-23'},
      {price:725000, km:70000, source:'yallamotor', note:'أعلى فئة Top، فتحة سقف، فابريكا كلها؛ العاشر من رمضان', url:'https://egypt.yallamotor.com/used-cars/kia/picanto/2018/used-kia-picanto-2018-10th-of-ramadan-1755371?utm_source=used_cars_search', date:'آخر تحديث 2025-05-15'},
    ],
    2019: [
      {price:600000, km:0, source:'hatla2ee', note:'أوتوماتيك، فابريكا بالكامل؛ البحر الأحمر؛ الرقم غير متاح (حجب Cloudflare)', url:'https://eg.hatla2ee.com/ar/car/kia/picanto/7275567', date:'2026-09-03'},
    ],
    2020: [
      {price:700000, km:null, source:'Cartea', note:'التفاصيل الكاملة غير ظاهرة في نتيجة البحث، يُنصح بمراجعة الإعلان قبل الاعتماد عليه', url:'https://egypt.icartea.com/used-cars/kia/picanto/kia-picanto-2020-31018', date:'2026-08-23'},
    ],
    2023: [
      {price:800000, km:120, source:'yallamotor', note:'أوتوماتيك، فئة Top، خليجي؛ القاهرة، الرحاب', url:'https://egypt.yallamotor.com/used-cars/kia/picanto/2023/used-kia-picanto-2023-cairo-1605147', date:'غير مذكور'},
      {price:900000, km:48000, source:'dubizzle', note:'أوتوماتيك، أعلى فئة، فبريكا بالكامل، حالة الزيرو تقريبًا؛ تيجان، زهراء المعادي', url:'https://www.dubizzle.com.eg/ad/%D9%83%D9%8A%D8%A7-%D8%A8%D9%8A%D9%83%D8%A7%D9%86%D8%AA%D9%88-2023-ID208911724.html', date:'منذ 3 أيام'},
      {price:830000, km:7000, source:'Cartea', note:'أوتوماتيك، غاز طبيعي', url:'https://egypt.icartea.com/used-cars/kia/picanto/kia-picanto-2023-00679', date:'غير مذكور'},
    ]
  },
  'كريتا': { // هيونداي كريتا — جُمعت 2026-08-24 → 2026-08-25 (مفيش سعر زيرو موثّق حاليًا)
    2020: [
      {price:980000, km:90000, source:'hatla2ee', note:'الفئة الأولى؛ الحالة غير مذكورة', url:'https://eg.hatla2ee.com/en/car/hyundai/creta/7256352', date:'2026-07-29'},
      {price:950000, km:58250, source:'contactcars', note:'فئة غير محددة؛ قابلة للبدل', url:'https://www.contactcars.com/ar/used-cars/hyundai-creta/year-2020', date:'2026-08'},
    ],
    2022: [
      {price:980000, km:100000, source:'dubizzle', note:'أوتوماتيك، حالة جيدة', url:'https://www.dubizzle.com.eg/en/vehicles/q-hyundai-creta/', date:'2026-08'},
      {price:1150000, km:105000, source:'hatla2ee', note:'وقود غاز طبيعي، أوتوماتيك', url:'https://eg.hatla2ee.com/ar/car/hyundai/creta/year/2022', date:'2026-08'},
    ]
  },
  'تيبو': { // فيات تيبو — جُمعت 2026-08-24 → 2026-08-25
    2020: [
      {price:640000, km:280000, source:'hatla2ee', note:'أعلى فئة؛ السقف فابريكة؛ رشة حزام وكبوت وشنطة؛ ملحوظة في العتب الخلفي', url:'https://eg.hatla2ee.com/en/car/fiat/tipo/7267377', date:'2026-08-24'},
      {price:750000, km:147000, source:'hatla2ee', note:'فابريكا بره وجوه؛ أول مالك؛ صيانات دورية بالتوكيل؛ الحالة ممتازة حسب نص الإعلان', url:'https://eg.hatla2ee.com/en/car/fiat/tipo/7258949', date:'2026-08-09'},
      {price:670000, km:248000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/fiat/tipo/year/2023', date:'2026-08'},
    ],
    2021: [
      {price:715000, km:80000, source:'hatla2ee', note:'مانيوال، فئة pack2', url:'https://eg.hatla2ee.com/ar/car/fiat/tipo/year/2021', date:'2026-08'},
      {price:755000, km:161000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/fiat/tipo/year/2023', date:'2026-08'},
    ],
    2022: [
      {price:785000, km:76000, source:'hatla2ee', note:'تم تغيير الكابوت في التوكيل؛ بحاجة لقواعد ردياتير علوية؛ بها بعض الخدوش؛ أربعة إطارات وبطارية جديدان', url:'https://eg.hatla2ee.com/en/car/fiat/tipo/7256600', date:'2026-07-30'},
      {price:890000, km:55000, source:'lam7cars', note:'ناقل أوتوماتيك؛ فابريكا بالكامل', url:'https://lam7cars.com/listing/fiat-tipo-2022-automatic-fabrika-55k-km/', date:'2026-08-24'},
      {price:782000, km:105000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/fiat/tipo/year/2023', date:'2026-08'},
    ],
    2024: [
      {price:760000, km:12000, source:'lam7cars', note:'ناقل مانوال؛ أعلى فئة؛ فابريكا بالكامل', url:'https://lam7cars.com/listing/fiat-tipo-manual-2024-topline-12k-km-minya/', date:'2026-08-24'},
    ]
  },
  'MG ZS': { // MG ZS — جُمعت 2026-08-24 → 2026-08-25
    2020: [
      {price:730000, km:114000, source:'hatla2ee', note:'بدون حوادث، أوتوماتيك', url:'https://eg.hatla2ee.com/ar/car/moris-garage/zs/year/2022', date:'2026-08'},
    ],
    2022: [
      {price:850000, km:90000, source:'hatla2ee', note:'الحالة غير مذكورة', date:'2026-08-24'},
      {price:880000, km:52000, source:'hatla2ee', note:'فئة Comfort، ديزل', url:'https://eg.hatla2ee.com/ar/car/moris-garage/zs/year/2022', date:'2026-08'},
      {price:930000, km:31000, source:'hatla2ee', note:'فئة Comfort، أوتوماتيك', url:'https://eg.hatla2ee.com/ar/car/moris-garage/zs/year/2022', date:'2026-08'},
      {price:980000, km:null, source:'أوتو هاب (فيسبوك)', note:'كسر زيرو، لم تُرخّص بعد', url:'https://www.facebook.com/share/p/14qqe4wpoCm/', date:'2026-09-15'},
    ],
    2024: [
      {price:825000, km:110000, source:'lam7cars', note:'فئة كمفورت؛ فابريكة بالكامل؛ نفس السعر والعداد بالظبط ظهر تاني في عرض معرض بركة بالقاهرة سبتمبر 2026 (بصمة، Apple CarPlay، فرش جلد بني، زينون، رخصة سنة ونصف مرور التجمع) — على الأرجح نفس العربية بمصدرين', url:'https://lam7cars.com/listing/mg-zs-comfort-2024-110k-km-price-details/', date:'2026-08-24 (مؤكَّد 2026-09)'},
      {price:875000, km:null, source:'lam7cars', note:'فئة كمفورت؛ فابريكة؛ بصمة وفرش جلد؛ حالة الزيرو', url:'https://lam7cars.com/listing/mg-zs-2024-comfort-red-excellent-condition/', date:'2026-08-24'},
      {price:915000, km:30000, source:'hatla2ee', note:'أوتوماتيك، حالة ممتازة', url:'https://eg.hatla2ee.com/ar/car/moris-garage/zs/year/2022', date:'2026-08'},
    ],
    2026: [ // موديل السنة الحالية تقريبًا — أقرب لسعر زيرو من كونها مستعملة فعليًا
      {price:1070000, km:1000, source:'lam7cars', note:'أعلى فئة؛ فابريكا بالكامل؛ كيلومترات شبه معدومة', url:'https://lam7cars.com/listing/mg-zs-2026-1k-km-price-details/', date:'2026-08-24'},
    ]
  },
  'داستر': { // رينو داستر — جُمعت 2026-08-24، وتحديث 2026-09-14 لموديل 2020 (2018/2022: عينة صغيرة، لسه محتاجة تعميق)
    2018: [
      {price:580000, km:null, source:'hatla2ee', note:'الإعلان بعنوان «رينو داستر 2018، ملحق 2019»', url:'https://eg.hatla2ee.com/en/car/renault/duster/7134001', date:'2026-08-24'},
      {price:560000, km:190000, source:'hatla2ee', note:'فئة H/L؛ أوتوماتيك', url:'https://eg.hatla2ee.com/ar/car/renault/duster/year/2018', date:'2026-08'},
      {price:570000, km:180000, source:'hatla2ee', note:'أوتوماتيك، حالة جيدة', url:'https://eg.hatla2ee.com/ar/car/renault/duster/year/2018', date:'2026-08'},
      {price:590000, km:165000, source:'hatla2ee', note:'فئة H/L؛ أوتوماتيك', url:'https://eg.hatla2ee.com/ar/car/renault/duster/year/2018', date:'2026-08'},
    ],
    2020: [
      {price:730000, km:158000, source:'Cartea', note:'الحالة غير مذكورة', url:'https://egypt.icartea.com/en/used-cars/renault/duster/renault-duster-2020-63183', date:'2026-08-24'},
      {price:800000, km:85000, source:'Cartea', note:'الحالة غير مذكورة', url:'https://egypt.icartea.com/en/used-cars/renault/duster/renault-duster-2020-48291', date:'2026-08-24'},
      {price:710000, km:100000, source:'facebook (مجموعات)', note:'فبريكا داخل بالكامل، مرمات بالخارج', url:'https://www.facebook.com/groups/289932442048378/', date:'2026-08'},
      {price:780000, km:null, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/renault/duster/year/2020', date:'2026-08'},
      {price:750000, km:164000, source:'hatla2ee', note:'الفئة الأولى؛ أوتوماتيك، بنزين؛ أول مالك، صيانة منتظمة حتى 160,000؛ فابريكا بالكامل داخل وخارج؛ رخصة حتى سبتمبر 2026؛ تفاوض بسيط', url:'https://eg.hatla2ee.com/en/car/renault/duster/7255723', date:'2026-07-28'},
      {price:760000, km:70000, source:'hatla2ee', note:'أعلى فئة (Signature حسب الوصف)؛ أوتوماتيك، بنزين؛ فابريكا بالكامل؛ صيانات توكيل، 4 كاوتش جديد؛ رخصة سنة؛ ملحوظة: سعر الوصف 795,000 (تعارض مع سعر رأس الصفحة 760,000)', url:'https://eg.hatla2ee.com/en/car/renault/duster/7279269', date:'2026-09-07'},
      {price:697000, km:100000, source:'hatla2ee', note:'الفئة الثانية Dynamic؛ أوتوماتيك، بنزين؛ فابريكا بالكامل؛ أول مالك من الزيرو، بيع مباشر من المالك؛ رخصة حتى مارس 2027؛ فرش جلد طبيعي', url:'https://eg.hatla2ee.com/ar/car/renault/duster/7263106', date:'2026-08-10'},
      {price:750000, km:255000, source:'hatla2ee', note:'فئة Dynamic؛ أوتوماتيك، بنزين؛ فابريكا بالكامل؛ كان فيها مشكلة في الفتيس اتصلحت', url:'https://eg.hatla2ee.com/ar/car/renault/duster/7259210', date:'2026-08-04'},
      {price:695000, km:79000, source:'hatla2ee', note:'فئة Dynamic؛ أوتوماتيك، بنزين؛ رشة بره، دواخل فابريكا؛ رخصة سنتين ونص؛ خبطة بسيطة بالباب الخلفي شمال؛ ملحوظة: سعر الوصف 700,000 مع تفاوض عند المعاينة (تعارض مع سعر رأس الصفحة 695,000)', url:'https://eg.hatla2ee.com/ar/car/renault/duster/7278845', date:'2026-09-06'},
      {price:700000, km:97000, source:'hatla2ee', note:'أوتوماتيك، بنزين؛ عجلات سبائكية، كاميرا خلفية، حساسات، زينون', url:'https://eg.hatla2ee.com/en/car/renault/duster/7264253', date:'2026-08-13'},
      {price:665000, km:128000, source:'contactcars', note:'فئة 1.6 A/T H/L New Shape؛ أعلى فئة؛ السعر قابل للتفاوض حسب الصفحة', url:'https://www.contactcars.com/en/used-cars/renault-duster/df339fbb9349', date:'2026-09 تقريبًا'},
      {price:750000, km:172000, source:'contactcars', note:'فئة 1.6 A/T New Shape؛ أوتوماتيك، بنزين', url:'https://www.contactcars.com/en/used-cars/renault-duster/a507ca364ff2', date:'2026-09 تقريبًا'},
      {price:750000, km:98000, source:'أوتو هاب (فيسبوك)', note:'أعلى فئة؛ فابريكا بالكامل؛ صيانات توكيل', url:'https://www.facebook.com/share/p/1F39uCzCuR/', date:'2026-09-15'},
    ],
    2022: [
      {price:760000, km:143000, source:'hatla2ee', note:'فابريكا بالكامل ما عدا رفرف؛ لون رمادي؛ من معرض One Motors', url:'https://eg.hatla2ee.com/en/car/renault/duster/7266072', date:'2026-08-24'},
      {price:830000, km:99000, source:'hatla2ee', note:'فابريكا بالكامل', url:'https://eg.hatla2ee.com/en/car/renault/duster/page/2', date:'2026-08-24'},
    ],
    2025: [ // فئة H2 أوتوماتيك — من معرض بركة، القاهرة — 2026-09
      {price:945000, km:35000, source:'Baraka Auto (معرض بركة، القاهرة)', note:'فئة H2 أوتوماتيك؛ لون ناردو جراي فابريكا بالكامل ما عدا جنب يمين وإكصدام أمامي؛ صيانات توكيل من الزيرو؛ رخصة سنة ونص مرور أكتوبر؛ جنوط سبور، كاميرا خلفية، حساسات خلفية، ليدات أمامية وخلفية، فوجات، مثبت ومحدد سرعة، فرش جلد', url:'https://www.facebook.com/share/14onkTUUfig/', date:'2026-09'},
    ]
  },
  'سانديرو': { // رينو سانديرو — جُمعت 2026-09-15 (مصدر واحد فقط من أوتو هاب / فيسبوك — عينة صغيرة، محتاجة تعميق)
    2016: [
      {price:495000, km:null, source:'أوتو هاب (فيسبوك)', note:'أوتوماتيك؛ حالة ممتازة', url:'https://www.facebook.com/share/1LUNc4KnnK/', date:'2026-09-15'},
    ]
  },
  'ميجان': { // رينو ميجان — جُمعت 2026-09-12 (18 إعلان متحقق من صفحات فردية كاملة عبر 2019-2025؛ 2024: لا توجد بيانات؛ 2020/2023/2025: عينة أقل من 3)
    2025: [ // عينة ناقصة — إعلانان فقط بعد تجربة 10 مصادر
      {price:1200000, km:28000, source:'hatla2ee', note:'أعلى فئة Highline؛ فابريكا بالكامل؛ رخصة 3 سنين سارية حتى 2028؛ فتحة سقف، Keyless Entry، حساسات وكاميرا خلفية، 6 Airbags', url:'https://eg.hatla2ee.com/ar/car/renault/megane/7263837', date:'2026-08-12'},
      {price:1200000, km:28000, source:'contactcars', note:'يبدو نفس السيارة على مصدر مختلف (نفس السعر والعداد)؛ أعلى فئة Highline، أوتوماتيك Dual Clutch؛ السعر قابل للتفاوض حسب الصفحة', url:'https://www.contactcars.com/ar/used-cars/renault-megane/2554c24ce6f0', date:'منذ شهر واحد'},
    ],
    // 2024: لم يُعثر على أي إعلان مؤهل بعد تجربة 10 مصادر (0 سجلات) — لا يوجد مفتاح سنة هنا عمدًا
    2023: [ // عينة ناقصة — إعلان واحد فقط بعد تجربة 10 مصادر
      {price:980000, km:49000, source:'hatla2ee', note:'فئة Dynamic؛ أوتوماتيك، ديزل؛ مالك أول من الزيرو، استلام من توكيل رينو أبو رواش؛ فابريكا بالكامل بدون خدش؛ كاميرا أمامية وخلفية، بصمة، Start/Stop', url:'https://eg.hatla2ee.com/en/car/renault/megane/7278601', date:'2026-09-05'},
    ],
    2022: [
      {price:725000, km:160000, source:'hatla2ee', note:'فئة تانية؛ أوتوماتيك، بنزين؛ صيانات منتظمة', url:'https://eg.hatla2ee.com/en/car/renault/megane/7280611', date:'2026-09-08'},
      {price:890000, km:125000, source:'hatla2ee', note:'فئة Signature فول أوبشن؛ فابريكا بالكامل؛ موتور 1300 turbo', url:'https://eg.hatla2ee.com/en/car/renault/megane/7274308', date:'2026-08-31'},
      {price:880000, km:76000, source:'contactcars', note:'فئة أولى؛ فابريكا بالكامل بره وجوه؛ صيانات دورية بالتوكيل، تغيير 4 كاوتشات جديدة؛ رخصة سارية', url:'https://www.contactcars.com/en/used-cars/renault-megane/0203f5032744'},
      {price:795000, km:66000, source:'contactcars', note:'رينو ميجان 4؛ الحالة غير مذكورة تفصيليًا', url:'https://www.contactcars.com/en/used-cars/renault-megane/d7cb5ab00f6a'},
      {price:850000, km:76000, source:'ellithy', note:'فئة Dynamic؛ حالة ممتازة صيانات توكيل؛ رخصة سارية لشهر 4؛ كاوتش تويو ياباني؛ بها خبطة بالباب تم إصلاحها بالتوكيل وتغيير رفرف أمامي شمال؛ السعر قابل للتفاوض عند الجدية', url:'https://ellithy.com/en/used-cars/670'},
    ],
    2021: [
      {price:700000, km:250000, source:'hatla2ee', note:'الفئة الأولى؛ أوتوماتيك، بنزين؛ فابريكا بالكامل ماعدا رفرف وإكصدام؛ صيانات توكيل', url:'https://eg.hatla2ee.com/en/car/renault/megane/7266760', date:'2026-08-17'},
      {price:850000, km:92000, source:'hatla2ee', note:'أعلى فئة أناقة أوروبية؛ فابريكا بالكامل؛ حالة ممتازة وجاهزة للفحص', url:'https://eg.hatla2ee.com/en/car/renault/megane/7280150', date:'2026-09-07'},
      {price:730000, km:188000, source:'yallamotor', note:'لم تتعرض لأي حادث من قبل حسب الوصف', url:'https://bahrain.yallamotor.com/used-cars/renault/megane/2021/used-renault-megane-2021-cairo-2127431'},
    ],
    2020: [ // عينة ناقصة — إعلانان فقط بعد تجربة 10 مصادر
      {price:850000, km:80000, source:'hatla2ee', note:'موتور 1600؛ دهان مصنع بالكامل؛ صيانة توكيل؛ رخصة سنتين مرور النزهة', url:'https://eg.hatla2ee.com/en/car/renault/megane/7280045', date:'2026-09-07'},
      {price:820000, km:120000, source:'cartea', note:'الحالة غير مذكورة تفصيليًا', url:'https://egypt.icartea.com/en/used-cars/renault/megane/renault-megane-2020-19674', date:'آخر تحديث 2026-07-16'},
    ],
    2019: [
      {price:665000, km:173000, source:'hatla2ee', note:'رينو ميجان 4؛ فابريكا بره وجوه؛ رخصة 6 شهور معاينة التجمع الأول', url:'https://eg.hatla2ee.com/en/car/renault/megane/7262810', date:'2026-08-10'},
      {price:680000, km:150000, source:'hatla2ee', note:'الفئة الثانية؛ فابريكا بالكامل؛ صيانات منتظمة؛ بصمة خارجية، كاميرا خلفية، سينسور بارك، شاشة أندرويد؛ رخصة سنتان', url:'https://eg.hatla2ee.com/en/car/renault/megane/7282180', date:'2026-09-10'},
      {price:675000, km:110000, source:'hatla2ee', note:'فابريكا برة وجوة؛ صيانة كاملة؛ استخدام خفيف جدًا؛ ديزل', url:'https://eg.hatla2ee.com/en/car/renault/megane/7270411', date:'2026-08-24'},
      {price:665000, km:160000, source:'yallamotor', note:'فابريكا بره وجوه؛ رخصة 6 شهور مرور الدقي؛ أول فئة أوتوماتيك 1600 سي سي', url:'https://uae.yallamotor.com/used-cars/renault/megane/2019/used-renault-megane-2019-cairo-2128734'},
      {price:675000, km:270000, source:'yallamotor', note:'مالك واحد من تاريخ الشراء، خالية من الحوادث حسب الوصف؛ لون Burgundy؛ فئة 1.6L LE؛ تحتاج بعض الصيانة', url:'https://uae.yallamotor.com/used-cars/renault/megane/2019/used-renault-megane-2019-cairo-1500167'},
    ],
  },
  'رينيجيد': { // جيب رينيجيد — جُمعت 2026-08-25 → 2026-08-30 (مفيش سعر زيرو موثّق حاليًا)
    2018: [
      {price:800000, km:225000, source:'hatla2ee', note:'أعلى فئة بانوراما؛ فبريكا بالكامل عدا جزء صغير في باب السائق؛ عداد شرعي حسب الإعلان', url:'https://eg.hatla2ee.com/en/car/jeep/Renegade/7273143', date:'2026-08-29'},
      {price:960000, km:120000, source:'hatla2ee', note:'فئة High Line 4X4؛ فابريكا بالكامل', url:'https://eg.hatla2ee.com/en/car/jeep/Renegade/7270591', date:'2026-08-24'},
      {price:870000, km:141000, source:'hatla2ee', note:'أعلى فئة بانوراما/الفئة الرابعة؛ فابريكة بالكامل عدا ورنيش في الجانبين', url:'https://eg.hatla2ee.com/en/car/jeep/Renegade/7213177', date:'2026-08-28'},
    ],
    2019: [
      {price:1080000, km:65000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/jeep/Renegade', date:'2026-08'},
    ],
    2020: [
      {price:1000000, km:98000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/jeep/Renegade', date:'2026-08'},
    ],
    2021: [
      {price:975000, km:114000, source:'hatla2ee', note:'فئة Premium؛ فبريكا بالكامل عدا رفرف', url:'https://eg.hatla2ee.com/en/car/jeep/Renegade/7238934', date:'2026-06-26'},
      {price:1200000, km:98000, source:'hatla2ee', note:'أعلى فئة فور باي فور بانوراما؛ فبريكه بالكامل', url:'https://eg.hatla2ee.com/en/car/jeep/Renegade/7269537', date:'2026-08-22'},
      {price:930000, km:136000, source:'hatla2ee', note:'الفئة الثانية؛ فابريكه بالكامل', url:'https://eg.hatla2ee.com/en/car/jeep/Renegade/7271552', date:'2026-08-26'},
    ]
  },
  'جراند شيروكي': { // جيب جراند شيروكي — جُمعت 2026-09 (مصدر واحد فقط من معرض بركة، القاهرة — عينة صغيرة، محتاجة تعميق)
    2016: [
      {price:1590000, km:290000, source:'Baraka Auto (معرض بركة، القاهرة)', note:'نفس العربية بالظبط ظهرت قبل كده بسعر 1,625,000 (نفس العداد والمواصفات بالضبط) — السعر اتخفّض لـ1,590,000 في إعلان لاحق؛ أعلى فئة Limited 4x4، مكنة 5700 سي سي؛ أسود فابريكة دواخل، ورشة بالخارج بالكامل عدا السقف؛ صيانات منتظمة من الزيرو؛ رخصة حتى 1-2027 مرور الإسماعيلية؛ بصمة، فتحة سقف، شنطة وكراسي كهرباء، شاشات عرض خلفية، مراقبة النقط العمياء، كاميرا خلفية، زينون عالي وواطي، فرش جلد', url:'https://www.facebook.com/share/14onkTUUfig/', date:'2026-09'},
    ]
  },
  'X70 Plus': { // جيتور X70 Plus — جُمعت 2026-09 (مصدر واحد فقط من معرض بركة، القاهرة — عينة صغيرة، محتاجة تعميق)، ودفعة 2026-09-15 (أوتو هاب / فيسبوك)
    2023: [
      {price:1145000, km:27000, source:'Baraka Auto (معرض بركة، القاهرة)', note:'أعلى فئة لاكشيري استيراد، ضمان الوكيل، 7 كراسي؛ أبيض فابريكة بالكامل عدا باب الشنطة والإكصدام الخلفي في التوكيل؛ صيانات توكيل بالفواتير من الزيرو؛ رخصة حتى 12-2026 مرور أكتوبر؛ بصمة داخلية وخارجية، سقف بانوراما، كرسيين كهرباء، شنطة كهرباء، فرش جلد، شاحن وايرلس، هاند بريك كهرباء، كاميرا خلفية و360، زينون عالي وواطي، تكييف تاتش وخلفي، مثبت سرعة وتارة مالتي، جنوط سبور', url:'https://www.facebook.com/share/14onkTUUfig/', date:'2026-09'},
    ],
    2026: [ // كسر زيرو — أقرب لسعر زيرو من كونها مستعملة فعليًا
      {price:1220000, km:10000, source:'أوتو هاب (فيسبوك)', note:'أعلى فئة؛ كسر زيرو', url:'https://www.facebook.com/share/p/19EkrMgG1b/', date:'2026-09-15'},
    ]
  },
  'F3': { // BYD F3 — جُمعت 2026-09 (مصدر واحد فقط من معرض بركة، القاهرة — عينة صغيرة، محتاجة تعميق)، ودفعة 2026-09-15 (أوتو هاب / فيسبوك)
    2020: [
      {price:545000, km:160000, source:'Baraka Auto (معرض بركة، القاهرة)', note:'مانيوال؛ بني فابريكا بالكامل عدا جزء بسيط في رفرف خلفي شمال؛ صيانات منتظمة من الزيرو؛ رخصة 6 شهور مرور الحوامدية؛ بيع بعقد مسجل؛ جنوط سبور، تكييف خلفي، 4 زجاج كهرباء، 2 إيرباج، فرامل ABS EBD، فوجات، فرش جلد', url:'https://www.facebook.com/share/14onkTUUfig/', date:'2026-09'},
    ],
    2025: [ // كسر زيرو
      {price:595000, km:20000, source:'أوتو هاب (فيسبوك)', note:'كسر زيرو', url:'https://www.facebook.com/share/p/1SkCZfENi7/', date:'2026-09-15'},
    ]
  },
  'كادجار': { // رينو كادجار — جُمعت 2026-09 (مصدر واحد فقط من معرض بركة، القاهرة — عينة صغيرة، محتاجة تعميق)
    2019: [
      {price:775000, km:149000, source:'Baraka Auto (معرض بركة، القاهرة)', note:'فئة Signature، أعلى فئة؛ كحلي فابريكة بالكامل عدا باب الشنطة؛ صيانات منتظمة من الزيرو بالفواتير؛ رخصة سنة ونص مرور المعادي؛ بصمة داخلية وخارجية، سقف بانوراما، فرش جلد بالكامل، كرسي كهرباء، سخانات كراسي، كاميرا خلفية، مرايات ضم كهرباء، ليدات أمامية وخلفية، حساسات أمامية وخلفية، زينون عالي وواطي، فوجات، استبن منزلش', url:'https://www.facebook.com/share/14onkTUUfig/', date:'2026-09'},
    ]
  },
  'فلونس': { // رينو فلونس — جُمعت 2026-09 (مصدر واحد فقط من معرض بركة، القاهرة — عينة صغيرة، محتاجة تعميق)
    2015: [
      {price:495000, km:135000, source:'Baraka Auto (معرض بركة، القاهرة)', note:'أعلى فئة؛ رمادي رشة بالكامل من الخارج عدا السقف؛ صيانات منتظمة من الزيرو؛ رخصة سنة مرور المعادي؛ بصمة، فتحة سقف، حساسات خلفية، ليدات أمامية وخلفية، جنوط سبور', url:'https://www.facebook.com/share/14onkTUUfig/', date:'2026-09'},
    ]
  },
  'لوجان': { // رينو لوجان — جُمعت 2026-09-11 (41 إعلان متحقق من صفحات فردية كاملة عبر 2009-2022؛ 2008: لا توجد بيانات؛ 2012/2014/2016/2021/2022: عينة أقل من 3)
    2022: [
      {price:590000, km:70000, source:'hatla2ee', note:'تاني فئة؛ صيانات توكيل؛ أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/renault/logan/7252600', date:'2026-08-22'},
    ],
    2021: [
      {price:470000, km:200000, source:'hatla2ee', note:'فبريكا بالكامل؛ عزل حراري وطبقة حماية وفرش جلد أمريكي وكاوتش جديد؛ أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/en/car/renault/logan/7276090', date:'2026-09-03'},
    ],
    2020: [
      {price:560000, km:100000, source:'hatla2ee', note:'الفئة الرابعة؛ جنوط سبور وشاشة؛ رخصة 3 سنين؛ أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/en/car/renault/logan/7269855', date:'2026-08-23'},
      {price:525000, km:115000, source:'hatla2ee', note:'حالة ممتازة، صيانة بمركز معتمد للرينو؛ السعر النهائي 525 ألف حسب الوصف؛ أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/en/car/renault/logan/7238135', date:'2026-07-01'},
      {price:500000, km:250000, source:'hatla2ee', note:'الفئة الأولى؛ أول يد فابريكة بالكامل؛ رخصة سارية لأكتوبر؛ أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/en/car/renault/logan/7249557', date:'2026-07-16'},
      {price:450000, km:210000, source:'hatla2ee', note:'مانيوال؛ فابريكا بالكامل؛ موتور وفتيس بحالة جيدة؛ فرش جلد و4 كاوتشات جديدة', url:'https://eg.hatla2ee.com/en/car/renault/logan/7275070', date:'2026-09-02'},
    ],
    2019: [
      {price:530000, km:77000, source:'hatla2ee', note:'صيانة توكيل؛ فابريكا بره وجوه؛ رخصة حتى يونيو 2028؛ السعر قابل للتفاوض؛ أوتوماتيك، ديزل', url:'https://eg.hatla2ee.com/en/car/renault/logan/7269407', date:'2026-08-22'},
      {price:520000, km:64000, source:'hatla2ee', note:'رشة حزام نظافة سقف وكبوت، الباقي فابريكا؛ رخصة سنتين؛ طقم كاوتش ياباني جديد؛ أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/en/car/renault/logan/7278783', date:'2026-09-06'},
      {price:495000, km:137000, source:'yallamotor', note:'فئة E1 A/T؛ طراز أوروبي؛ مالك ثاني؛ خالية من الحوادث حسب الوصف؛ أوتوماتيك، بنزين', url:'https://egypt.yallamotor.com/ar/used-cars/renault/logan/2019/used-renault-logan-2019-cairo-1592101'},
      {price:495000, km:141000, source:'yallamotor', note:'فئة ثانية أوتوماتيك؛ فابريكا بالكامل بدهان المصنع؛ صيانات دورية بالفواتير حتى 140 ألف كم', url:'https://egypt.yallamotor.com/ar/used-cars/renault/logan/2019/used-renault-logan-2019-giza-1630929'},
      {price:450000, km:198000, source:'contactcars', note:'أوتوماتيك، بنزين؛ الحالة غير مذكورة تفصيليًا في الإعلان', url:'https://www.contactcars.com/en/used-cars/renault-logan/8403a71e62cf'},
      {price:410000, km:240000, source:'contactcars', note:'مانيوال حسب العمود (الوصف يذكر أوتوماتك)؛ بنزين؛ الحالة غير مذكورة تفصيليًا', url:'https://www.contactcars.com/en/used-cars/renault-logan/2d5cf39abbd5'},
    ],
    2018: [
      {price:500000, km:195000, source:'hatla2ee', note:'مانيوال؛ راشة رفرف خلفي فقط والباقي فابريكا؛ الفئة التانية؛ طقم سرفيس كامل و4 كاوتشات جديدة', url:'https://eg.hatla2ee.com/en/car/renault/logan/7267307', date:'2026-08-18'},
      {price:490000, km:200000, source:'hatla2ee', note:'فيس ليفت؛ فابريكا بالكامل بره وجوه؛ أوتوماتيك، بنزين؛ قابل للتفاوض البسيط', url:'https://eg.hatla2ee.com/en/car/renault/logan/7268234', date:'2026-08-20'},
      {price:560000, km:67000, source:'hatla2ee', note:'فبريكا بالكامل؛ حالة ممتازة؛ متاح كاش أو تقسيط بنظام المرابحة الإسلامية', url:'https://eg.hatla2ee.com/en/car/renault/logan/7273774', date:'2026-08-30'},
      {price:420000, km:200000, source:'contactcars', note:'مالك أول؛ أوتوماتيك، بنزين؛ الصفحة تعرض السعر كقابل للتفاوض', url:'https://www.contactcars.com/en/used-cars/renault-logan/7213ed475825'},
    ],
    2017: [
      {price:460000, km:197000, source:'hatla2ee', note:'رش جانبين للتجميل، الباقي فابريكا؛ أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/renault/logan/7279051', date:'2026-09-06'},
      {price:320000, km:119000, source:'yallamotor', note:'محرك 1.6 لتر؛ أوتوماتيك، بنزين؛ مواصفات إقليمية، دفع أمامي', url:'https://egypt.yallamotor.com/ar/used-cars/renault/logan/2017/used-renault-logan-2017-cairo-1532583'},
      {price:530000, km:77000, source:'yallamotor', note:'بيع من المالك مباشرة؛ أول مالك؛ صيانات بالتوكيل؛ سليمة من الحوادث، إطارات جديدة', url:'https://egypt.yallamotor.com/ar/used-cars/renault/logan/2017/used-renault-logan-2017-alexandria-1499495'},
      {price:450000, km:314000, source:'yallamotor', note:'4 أبواب 1.6 لتر أوتوماتيك؛ مالك واحد، تاريخ خدمة كامل؛ إطارات جديدة؛ قابل للتفاوض حسب الوصف', url:'https://egypt.yallamotor.com/ar/used-cars/renault/logan/2017/used-renault-logan-2017-alexandria-1625841'},
    ],
    2016: [ // عينة ناقصة — إعلان واحد فقط بعد تجربة 10 مصادر
      {price:350000, km:248000, source:'hatla2ee', note:'مانيوال؛ فبريكه برا وجوا؛ صيانات توكيل لغاية 100 ألف كم', url:'https://eg.hatla2ee.com/en/car/renault/logan/7280579', date:'2026-09-08'},
    ],
    2015: [
      {price:320000, km:209000, source:'hatla2ee', note:'مانيوال؛ فبريكة بالكامل ماعدا إكصدام ورفرف؛ رخصة شهر؛ قابل للتفاوض البسيط بعد المعاينة', url:'https://eg.hatla2ee.com/ar/car/renault/logan/7244620', date:'2026-07-07'},
      {price:385000, km:150000, source:'yallamotor', note:'مانيوال؛ حالة جيدة؛ تم تغيير شورت بلوك مستورد', url:'https://egypt.yallamotor.com/ar/used-cars/renault/logan/2015/used-renault-logan-2015-cairo-1616185'},
      {price:350000, km:125000, source:'yallamotor', note:'نسخة E2 M/T؛ مواصفات أوروبية', url:'https://egypt.yallamotor.com/ar/used-cars/renault/logan/2015/used-renault-logan-2015-giza-1540497'},
    ],
    2014: [ // عينة ناقصة — إعلان واحد فقط بعد تجربة 10 مصادر
      {price:390000, km:210000, source:'hatla2ee', note:'أوتوماتيك؛ جنوط إيطالي مقاس 16؛ شاشة تاتش Apple CarPlay؛ ماتور نيو لوجان مركّب؛ قابل للتفاوض', url:'https://eg.hatla2ee.com/ar/car/renault/logan/7230767', date:'2026-06-11'},
    ],
    2013: [
      {price:400000, km:142000, source:'hatla2ee', note:'أوتوماتيك؛ اعلى فئة؛ رشة خوارج حديثة، الباقي دواخل فابريكا؛ 4 زجاج كهرباء وريموت', url:'https://eg.hatla2ee.com/en/car/renault/logan/7272270', date:'2026-08-27'},
      {price:395000, km:263000, source:'hatla2ee', note:'أوتوماتيك؛ فابريكا بالكامل ماعدا رشة جزء من السقف', url:'https://eg.hatla2ee.com/en/car/renault/logan/7270463', date:'2026-08-24'},
      {price:360000, km:227000, source:'hatla2ee', note:'أوتوماتيك؛ حالة ممتازة؛ صيانات دورية؛ فرش وطارة جلد؛ تفاوض بسيط لسرعة البيع', url:'https://eg.hatla2ee.com/en/car/renault/logan/7259006', date:'2026-08-03'},
      {price:360000, km:150000, source:'contactcars', note:'أوتوماتيك، ديزل؛ الحالة غير مذكورة تفصيليًا', url:'https://www.contactcars.com/en/used-cars/renault-logan/41b68f1b24db'},
    ],
    2012: [ // عينة ناقصة — إعلانان فقط بعد تجربة 10 مصادر
      {price:350000, km:151000, source:'hatla2ee', note:'مانيوال؛ فابريكة دواخل وراشة برة مجددة للنظافة بسبب تكليح الشمس؛ بدون حوادث؛ فرش جلد أمريكي', url:'https://eg.hatla2ee.com/ar/car/renault/logan/7194307', date:'2026-07-09'},
      {price:285000, km:154000, source:'yallamotor', note:'مانيوال؛ اعلى فئة؛ زجاج كهرباء أمامي وخلفي، تكييف، سنتر لوك، 4 كاوتشات جديدة'},
    ],
    2011: [
      {price:270000, km:290000, source:'hatla2ee', note:'مانيوال؛ أول يد؛ دواخل وخوارج فابريكة؛ صيانة بالتوكيل', url:'https://eg.hatla2ee.com/en/car/renault/logan/7246016', date:'2026-07-10'},
      {price:300000, km:107000, source:'hatla2ee', note:'مانيوال؛ استعمال بيتي؛ مالك أول من الزيرو؛ فابريكة دواخل وسقف، بدون حوادث', url:'https://eg.hatla2ee.com/en/car/renault/logan/7257647', date:'2026-08-01'},
      {price:260000, km:343000, source:'hatla2ee', note:'مانيوال؛ فابريكا دواخل؛ راشة برة بابين ورفرفين وإكصدام خلفي؛ موتور مُغيّر بعد 200 ألف كم', url:'https://eg.hatla2ee.com/en/car/renault/logan/7272056', date:'2026-08-27'},
    ],
    2010: [
      {price:249000, km:218000, source:'hatla2ee', note:'مانيوال؛ فابريكه دواخل، رشة حزام بالكامل؛ أول مالك من الزيرو؛ رخصة شهر', url:'https://eg.hatla2ee.com/en/car/renault/logan/7259742', date:'2026-08-05'},
      {price:230000, km:300000, source:'yallamotor', note:'مانيوال؛ تعمل بالغاز أيضًا بحالة جيدة؛ السعر قابل للتفاوض'},
      {price:250000, km:227000, source:'yallamotor', note:'مانيوال؛ راشة داخلي الجنب الشمال؛ ميكانيكا سليمة؛ بدون تكييف حسب الوصف', date:'2026-03-29'},
      {price:300000, km:89000, source:'yallamotor', note:'مانيوال؛ أول مالك؛ صيانات منتظمة بتوكيل رينو بالعبور؛ دواخل فابريكا، بدون حوادث', date:'2025-10-24'},
    ],
    2009: [
      {price:280000, km:0, source:'hatla2ee', note:'مانيوال، ديزل؛ فضي؛ فابريكا بره وجوه ماعدا حزام؛ العداد ظاهر صفر في صفحة الإعلان', url:'https://eg.hatla2ee.com/en/car/renault/logan/7270728', date:'2026-08-30'},
      {price:235000, km:70000, source:'hatla2ee', note:'مانيوال؛ الفئة الثالثة؛ الوصف يذكر عداد 290 ألف شرعي (تعارض مع عمود الكيلومترات المسجل)؛ رخصة سارية حتى 8/2028', url:'https://eg.hatla2ee.com/en/car/renault/logan/7256565', date:'2026-07-30'},
      {price:238000, km:75000, source:'contactcars', note:'مانيوال، هجين حسب العمود؛ نفس نص إعلان هتلاقي 2009 تقريبًا (معاينة باب الشعرية)؛ يبدو نسخة متزامنة من نفس الإعلان', url:'https://www.contactcars.com/ar/used-cars/renault-logan/321cb37bbb06'},
    ],
    // 2008: لم يُعثر على أي إعلان مؤهل بعد تجربة 10 مصادر (0 سجلات) — لا يوجد مفتاح سنة هنا عمدًا
  },
  'انسجنيا': { // أوبل انسجنيا — جُمعت 2026-09 (مصدر واحد فقط من معرض بركة، القاهرة — عينة صغيرة، محتاجة تعميق)
    2016: [
      {price:675000, km:260000, source:'Baraka Auto (معرض بركة، القاهرة)', note:'فئة توب لاين؛ أسود فابريكة بالكامل عدا بعض الأجزاء من الخارج؛ صيانات منتظمة من الزيرو؛ رخصة منتهية مرور أكتوبر؛ بصمة داخلية وخارجية، فتحة سقف، كرسي كهرباء وميموري كراسي، فرش جلد جملي، تارة مالتي، تكييف خلفي، مثبت ومحدد سرعة، كاميرا خلفية، ليدات أمامية وخلفية، جنوط سبور، زينون عالي وواطي', url:'https://www.facebook.com/share/14onkTUUfig/', date:'2026-09'},
    ]
  },
  'سنترا': { // نيسان سنترا — جُمعت 2026-08-25 → 2026-08-30 (مفيش سعر زيرو موثّق حاليًا)
    2017: [
      {price:625000, km:72000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/nissan/sentra', date:'2026-08'},
    ],
    2019: [
      {price:600000, km:163000, source:'hatla2ee', note:'فئة Premium؛ ضمان وكيل، طلاء فابريكة 70% داخلي', url:'https://eg.hatla2ee.com/en/car/nissan/sentra/7268121', date:'2026-08-19'},
      {price:690000, km:110000, source:'hatla2ee', note:'أعلى فئة؛ بصمة؛ فبريكا كلها من الداخل والخارج بدون دهان', url:'https://eg.hatla2ee.com/en/car/nissan/sentra/7270644', date:'2026-08-24'},
      {price:670000, km:121000, source:'hatla2ee', note:'فئة High Line؛ فبريكا بره وجوه ماعدا اكصدام أمامي', url:'https://eg.hatla2ee.com/en/car/nissan/sentra/7266684', date:'2026-08-17'},
    ],
    2022: [
      {price:800000, km:122000, source:'hatla2ee', note:'أول مالك؛ صيانات توكيل، بنزين وغاز', url:'https://eg.hatla2ee.com/en/car/nissan/sentra/7269458', date:'2026-08-22'},
      {price:735000, km:150000, source:'hatla2ee', note:'أول مالك من الزيرو؛ فابريكه بره وجوه، فيها غاز', url:'https://eg.hatla2ee.com/en/car/nissan/sentra/7269004', date:'2026-08-21'},
    ]
  },
  'ليون': { // سيات ليون — جُمعت 2026-08-25 → 2026-08-30
    2020: [
      {price:910000, km:89000, source:'hatla2ee', note:'أعلى فئة beats/style plus؛ راشة بالكامل ماعدا السقف؛ البيع بعقد مسجل', url:'https://eg.hatla2ee.com/en/car/seat/leon/7267341', date:'2026-08-24'},
      {price:1100000, km:112000, source:'hatla2ee', note:'من معرض؛ فئة beats؛ بصمة وبانوراما', url:'https://eg.hatla2ee.com/en/car/seat/leon/7248450', date:'2026-08-17'},
    ],
    2022: [
      {price:1230000, km:100000, source:'hatla2ee', note:'فئة Advance Edition؛ فابريكا بالكامل، صيانات توكيل بالفواتير', url:'https://eg.hatla2ee.com/en/car/seat/leon/7272363', date:'2026-08-27'},
      {price:1450000, km:65000, source:'hatla2ee', note:'فئة A/T FR؛ فابريكا، صيانات توكيل', url:'https://eg.hatla2ee.com/en/car/seat/leon/7267279', date:'2026-08-18'},
      {price:1550000, km:5000, source:'hatla2ee', note:'من معرض؛ فئة FR؛ أعلى فئة، صيانة توكيل', url:'https://eg.hatla2ee.com/en/car/seat/leon/7262226', date:'2026-08-09'},
    ],
    2024: [
      {price:1345000, km:54000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/en/new-car/seat/leon', date:'2026-08'},
      {price:1325000, km:110000, source:'Baraka Auto (معرض بركة، القاهرة)', note:'فئة كوبرا توب لاين؛ رمادي فابريكة بالكامل (رشة حزام نظافة)؛ صيانات منتظمة من الزيرو؛ رخصة سنتين مرور القاهرة؛ بصمة، سقف بانوراما، كرسي كهرباء وميموري كراسي، أوتو بارك، داعم قطنية، فرش جلد، تكييف خلفي، كاميرا خلفية، حساسات أمامية وخلفية، تارة مالتي ومثبت سرعة، ليدات أمامية وخلفية، جنوط سبور، زينون عالي وواطي، شيفتات تارة', url:'https://www.facebook.com/share/14onkTUUfig/', date:'2026-09'},
    ],
    2026: [
      {price:1560000, km:0, source:'hatla2ee', note:'زيرو، أوتوماتيك', url:'https://eg.hatla2ee.com/ar/car/seat/leon', date:'2026-08'},
    ]
  },
  'أريزو': { // شيري أريزو 5 — جُمعت 2026-08-25، ودفعة 2026-09-15 (أوتو هاب / فيسبوك)، ودفعة 2026-09-16 لموديل 2023 تحديدًا (hatla2ee/contactcars/cartea، ملف "63" — إعلان lam7cars السابق و2 إعلان كسر زيرو من dubizzle/yallamotor استُبعدوا عمدًا)
    2020: [
      {price:470000, km:200000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/chery/Arrizo-5/year/2020', date:'2026-08'},
      {price:485000, km:169000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/chery/Arrizo-5/year/2020', date:'2026-08'},
      {price:520000, km:200000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/chery/Arrizo-5/year/2020', date:'2026-08'},
    ],
    2022: [
      {price:500000, km:128000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/chery/Arrizo-5/year/2022', date:'2026-08'},
      {price:550000, km:97000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/chery/Arrizo-5/year/2022', date:'2026-08'},
      {price:630000, km:23000, source:'hatla2ee', note:'أوتوماتيك، غاز طبيعي', url:'https://eg.hatla2ee.com/ar/car/chery/Arrizo-5/year/2022', date:'2026-08'},
      {price:575000, km:25000, source:'أوتو هاب (فيسبوك)', note:'فابريكا بالكامل؛ صيانات توكيل؛ متاح تقسيط بمقدم 150,000 ج', url:'https://www.facebook.com/share/p/1Dfc6rJDYn/', date:'2026-09-15'},
    ],
    2023: [ // إعلان من مالك مباشرة عبر lam7cars — 2026-10
      {price:600000, km:52000, source:'lam7cars', note:'فئة هاي لاين، أعلى فئة؛ فابريكة بره وجوه؛ معمولة عند دكتور نانو؛ كشافات ليد، فتحة سقف، فرش جلد، تكييف تلاجة، شاشة 11 بوصة؛ العتبة ناحية الباب اليمين ورا اتحكت في حجر من برة واترشت عشان الصدأ؛ رخصة أسبوعين مرور السلام؛ صيانات توكيل لحد 30 ألف كم وبعدها عند ASM أحمد مكرم؛ إعلان من مالك السيارة مباشرة', date:'2026-10'},
      {price:645000, km:60000, source:'hatla2ee', note:'فابريكا بالكامل؛ صيانات توكيل؛ رخصة سنة؛ أعلى فئة', url:'https://eg.hatla2ee.com/en/car/chery/Arrizo-5/7282831', date:'2026-09-11'},
      {price:630000, km:60000, source:'hatla2ee', note:'صيانة كاملة بالتوكيل؛ حالة ممتازة جدًا؛ رخصة سارية حتى 2027؛ تعارض بين خانة العداد (60,000) ووصف الإعلان (62,000)، سُجلت قيمة الخانة', url:'https://eg.hatla2ee.com/en/car/chery/Arrizo-5/7283201', date:'2026-09-12'},
      {price:590000, km:62500, source:'hatla2ee', note:'أعلى فئة أوتوماتيك؛ رشة حزام نظافة، كبوت وسقف وشنطة ودواخل فابريكا؛ رخصة سارية سنتين؛ قابل للتفاوض البسيط، مطلوب 590 ألف', url:'https://eg.hatla2ee.com/en/car/chery/Arrizo-5/7277440', date:'2026-09-04'},
      {price:560000, km:170000, source:'contactcars', note:'مدينة السلام، القاهرة؛ الصفحة تعرض Negotiable؛ لا وصف تفصيلي أو تاريخ نشر أو رقم تواصل متاح بالصفحة', url:'https://www.contactcars.com/en/used-cars/chery-arrizo_5/d5f4cd4dc6e0'},
      {price:635000, km:49000, source:'Cartea', note:'لا تفاصيل إضافية (مدينة/تاريخ نشر/وصف) متاحة بالصفحة الفردية', url:'https://egypt.icartea.com/en/used-cars/chery/arrizo5/chery-arrizo-5-2023-31837'},
    ]
  },
  'إليزيه': { // سيتروين إليزيه — جُمعت 2026-08-25 (مفيش سعر زيرو موثّق حاليًا)
    2020: [
      {price:600000, km:137000, source:'hatla2ee', note:'أوتوماتيك، ديزل', url:'https://eg.hatla2ee.com/ar/car/citroen/c-elysee/year/2020', date:'2026-08'},
      {price:620000, km:135000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/citroen/c-elysee/year/2020', date:'2026-08'},
    ],
    2021: [ // فئة كمفورت — من معرض بركة، القاهرة — 2026-09
      {price:625000, km:122000, source:'Baraka Auto (معرض بركة، القاهرة)', note:'فئة كمفورت؛ رمادي فابريكة سقف وشنطة ودواخل (رشة حزام نظافة)؛ صيانات منتظمة من الزيرو؛ رخصة سنة مرور التجمع؛ 4 زجاج كهرباء، 2 إيرباج، فرامل ABS EBD، حساسات خلفية، ليدات أمامية وخلفية، جنوط سبور', url:'https://www.facebook.com/share/14onkTUUfig/', date:'2026-09'},
    ],
    2022: [
      {price:650000, km:104000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/citroen/c-elysee/year/2022', date:'2026-08'},
      {price:700000, km:112000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/citroen/c-elysee/year/2022', date:'2026-08'},
      {price:720000, km:60000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/citroen/c-elysee/year/2022', date:'2026-08'},
      {price:825000, km:0, source:'hatla2ee', note:'زيرو، أوتوماتيك', url:'https://eg.hatla2ee.com/ar/car/citroen/c-elysee/year/2022', date:'2026-08'},
    ]
  },
  'سول': { // كيا سول — جُمعت 2026-08-24 → 2026-08-25 (مفيش سعر زيرو، الموديل مش بيتسوّق جديد في مصر حاليًا)
    2017: [
      {price:950000, km:75000, source:'lam7cars', note:'خليجي وارد الكويت', url:'https://lam7cars.com/listing/kia-soul-2017-gulf-specs-for-quick-sale/', date:'2026-08-24'},
    ],
    2020: [
      {price:1200000, km:250000, source:'hatla2ee', note:'أوتوماتيك، بنزين', url:'https://eg.hatla2ee.com/ar/car/kia/Soul/year/2019', date:'2026-08'},
    ]
  },
  'سيلتوس': { // كيا سيلتوس — جُمعت 2026-08-25
    2025: [
      {price:1455000, km:0, source:'hatla2ee', note:'زيرو، أوتوماتيك', url:'https://eg.hatla2ee.com/ar/car/kia/Seltos', date:'2026-08'},
    ],
    2026: [
      {price:2350000, km:0, source:'hatla2ee', note:'زيرو، أوتوماتيك', url:'https://eg.hatla2ee.com/ar/car/kia/Seltos', date:'2026-08'},
    ]
  },
  'MG HS': { // MG HS — جُمعت 2026-08-29 → 2026-08-30
    2020: [
      {price:980000, km:60000, source:'hatla2ee', note:'فابريكا دواخل، راشة باب للتجريح فقط؛ حالة ممتازة', url:'https://eg.hatla2ee.com/en/car/moris-garage/MG-HS/7267400', date:'2026-08-18'},
    ],
    2021: [
      {price:1100000, km:51000, source:'hatla2ee', note:'أوتوماتيك، غاز طبيعي', url:'https://eg.hatla2ee.com/en/car/moris-garage/MG-HS/7266019', date:'2026-08-16'},
    ],
    2022: [
      {price:1125000, km:75000, source:'dubizzle', note:'فابريكه بالكامل', url:'https://www.dubizzle.com.eg/vehicles/cars-for-sale/mg/model-hs/cityzen/2022/', date:'2026-08'},
      {price:1250000, km:27000, source:'hatla2ee', note:'أوتوماتيك', url:'https://eg.hatla2ee.com/en/car/moris-garage/MG-HS/7265525', date:'2026-08-15'},
      {price:1120000, km:22000, source:'hatla2ee', note:'فئة Premium؛ أول مالك؛ فابريكا بالكامل، صيانات توكيل بالفواتير', url:'https://eg.hatla2ee.com/en/car/moris-garage/MG-HS/7273801', date:'2026-08-30'},
    ],
    2023: [
      {price:1220000, km:49000, source:'hatla2ee', note:'أعلى فئة Premium؛ فابريكه بالكامل، كراسي وشنطة كهرباء', url:'https://eg.hatla2ee.com/en/car/moris-garage/MG-HS/7272673', date:'2026-08-28'},
    ]
  },
  'MG6': { // MG 6 — جُمعت 2026-08-29 → 2026-08-30
    2019: [
      {price:760000, km:112000, source:'hatla2ee', note:'فئة Comfort؛ مالك أول، فرش جلد، راشة باب ورفرف يمين', url:'https://eg.hatla2ee.com/en/car/moris-garage/mg-6/7242482', date:'2026-07-08'},
    ],
    2020: [
      {price:800000, km:75, source:'hatla2ee', note:'أوتوماتيك، غاز طبيعي، كيلومترات شبه معدومة (75 كم مسجّلة بالإعلان)', url:'https://eg.hatla2ee.com/en/car/moris-garage/mg-6', date:'2026-08'},
      {price:790000, km:116000, source:'hatla2ee', note:'فابريكة الطلاء، أوتوماتيك، غاز طبيعي', url:'https://eg.hatla2ee.com/en/car/moris-garage/mg-6', date:'2026-08'},
    ],
    2021: [
      {price:835000, km:140000, source:'hatla2ee', note:'فئة Premium؛ فابريكة الطلاء، أوتوماتيك، غاز طبيعي', url:'https://eg.hatla2ee.com/en/car/moris-garage/mg-6', date:'2026-08'},
      {price:850000, km:57000, source:'hatla2ee', note:'فئة Premium؛ أوتوماتيك، غاز طبيعي', url:'https://eg.hatla2ee.com/en/car/moris-garage/mg-6', date:'2026-08'},
    ],
    2022: [
      {price:880000, km:125000, source:'hatla2ee', note:'من معرض؛ فئة Luxury/Premium؛ فابريكا بالكامل، فرش أحمر', url:'https://eg.hatla2ee.com/en/car/moris-garage/mg-6/7272578', date:'2026-08-28'},
      {price:870000, km:80000, source:'hatla2ee', note:'من معرض؛ فئة Premium؛ فابريكا بالكامل', url:'https://eg.hatla2ee.com/en/car/moris-garage/mg-6/7267183', date:'2026-08-18'},
      {price:865000, km:125000, source:'hatla2ee', note:'من معرض؛ فئة Premium؛ فابريكا بالكامل، فرش أسود', url:'https://eg.hatla2ee.com/en/car/moris-garage/mg-6/7255826', date:'2026-07-28'},
      {price:865000, km:124000, source:'Baraka Auto (معرض بركة، القاهرة)', note:'لاكشيري أعلى فئة؛ رمادي فابريكة بالكامل؛ صيانات توكيل بالفواتير من الزيرو؛ رخصة سنة ونص مرور الأميرية؛ بصمة داخلية وخارجية، فتحة سقف، Apple CarPlay، مرايات ضم كهرباء، كاميرا خلفية، فرش جلد أسود، زينون عالي وواطي، شيفتات تارة، حساسات خلفية، جنوط سبور', url:'https://www.facebook.com/share/14onkTUUfig/', date:'2026-09'},
    ]
  },
  'MG RX5': { // MG RX5 — جُمعت 2026-08-29 → 2026-08-30
    2019: [
      {price:850000, km:98900, source:'hatla2ee', note:'فئة Turbo Comfort؛ حالة ممتازة، صيانات توكيل، بدون حوادث', url:'https://eg.hatla2ee.com/en/car/moris-garage/Rx5/7273474', date:'2026-08-30'},
      {price:879999, km:600000, source:'hatla2ee', note:'فئة Turbo Comfort؛ لا يظهر وصف حالة تفصيلي — كيلومترات مرتفعة جدًا (600 ألف) يُنصح بالتحقق منها مباشرة قبل الاعتماد عليها', url:'https://eg.hatla2ee.com/en/car/moris-garage/Rx5/7260079', date:'2026-08-05'},
      {price:870000, km:100000, source:'hatla2ee', note:'مواصفات غنية (فتحة سقف، مقاعد جلد، شاشة لمس)؛ لا يوجد وصف حادث صريح', url:'https://eg.hatla2ee.com/en/car/moris-garage/Rx5/7258265', date:'2026-08-02'},
    ],
    2020: [
      {price:950000, km:105000, source:'hatla2ee', note:'أوتوماتيك، غاز طبيعي', url:'https://eg.hatla2ee.com/en/car/moris-garage/Rx5', date:'2026-08'},
    ],
    2021: [
      {price:1100000, km:83000, source:'hatla2ee', note:'فئة Premium؛ أوتوماتيك، غاز طبيعي، لون أحمر، من الرحاب القاهرة', url:'https://eg.hatla2ee.com/en/car/moris-garage/Rx5/7266716', date:'2026-08-23'},
      {price:860000, km:null, source:'أوتو هاب (فيسبوك)', note:'فابريكا بالكامل؛ صيانات منتظمة', url:'https://www.facebook.com/share/p/17hEPhRuoH/', date:'2026-09-15'},
    ],
    2022: [
      {price:930000, km:78000, source:'hatla2ee', note:'أوتوماتيك، غاز طبيعي', url:'https://eg.hatla2ee.com/en/car/moris-garage/Rx5', date:'2026-08'},
    ],
    2023: [
      {price:1170000, km:70000, source:'hatla2ee', note:'صيانة توكيل بالكامل؛ لا يوجد وصف حادث صريح', url:'https://eg.hatla2ee.com/en/car/moris-garage/Rx5/7267063', date:'2026-08-24'},
    ],
    2025: [ // فيس ليفت لاكشيري وكيل — من معرض بركة، القاهرة — 2026-09 (مصدر واحد لسه، محتاج تعميق)
      {price:1230000, km:59000, source:'Baraka Auto (معرض بركة، القاهرة)', note:'لاكشيري فيس ليفت وكيل؛ أسود فابريكة بالكامل؛ صيانات توكيل بالفواتير من الزيرو؛ رخصة سنة مرور الشيخ زايد؛ بصمة داخلية وخارجية، سقف بانوراما، كرسيين كهرباء، شنطة كهرباء، فرش جلد، شاحن وايرلس، هاند بريك كهرباء، كاميرا خلفية، زينون، جنوط سبور، استبن منزلش', url:'https://www.facebook.com/share/14onkTUUfig/', date:'2026-09'},
    ]
  },
  'اكسباندر': { // ميتسوبيشي إكسباندر — جُمعت 2026-08-29 → 2026-08-30
    2021: [
      {price:1070000, km:85000, source:'hatla2ee', note:'أوتوماتيك، غاز طبيعي', url:'https://eg.hatla2ee.com/en/car/mitsubishi/Xpander', date:'2026-08'},
      {price:950000, km:null, source:'yallamotor', note:'عرض يلا موتور: سعر ابتدائي 798 شامل الضريبة', url:'https://uae.yallamotor.com/used-cars/mitsubishi/xpander/2021/used-mitsubishi-xpander-2021-giza-2071353', date:'2026-08'},
    ],
    2022: [
      {price:1100000, km:94000, source:'hatla2ee', note:'أوتوماتيك، ديزل', url:'https://eg.hatla2ee.com/en/car/mitsubishi/Xpander/7272999', date:'2026-08-29'},
      {price:920000, km:224728, source:'hatla2ee', note:'فبريكا بالكامل من الداخل، رشة نظافة من الخارج ماعدا شنطة وسقف', url:'https://eg.hatla2ee.com/en/car/mitsubishi/Xpander/7245558', date:'غير ظاهر'},
      {price:920000, km:222500, source:'hatla2ee', note:'فبريكا من الداخل، رشة نظافة ماعدا سقف وشنطة', url:'https://eg.hatla2ee.com/en/car/mitsubishi/Xpander/7245561', date:'2026-07-09'},
    ]
  },
  'لانسر': { // ميتسوبيشي لانسر — جُمعت 2026-10 (مصدر واحد فقط lam7cars — عينة صغيرة، محتاجة تعميق)
    2008: [
      {price:410000, km:null, source:'lam7cars', note:'خليجي 1600 سي سي؛ فابريكا دواخل، بعض مرمات خارجية (خدوش) اتعملت بالكامل ورشة السيارة بالكامل خارجي نظافة؛ كاوتش جديد 2025؛ شاشة تدعم أندرويد وآبل كار بلاي؛ حساسات ركن وكاميرا خلفية؛ رخصة 3 سنين من شهر 5/2026؛ صيانات دورية قبل موعدها؛ طنان، قليوب؛ السعر قابل للتفاوض البسيط عند جدية الشراء؛ إعلان من مالك السيارة مباشرة', date:'2026-10'},
    ]
  },
  'ايدو': { // شانجان إيدو بلس — جُمعت 2026-08-29 → 2026-08-30
    2021: [
      {price:800000, km:50000, source:'hatla2ee', note:'فئة A/T L1؛ العربية بحالتها ولم يتم تغيير أي شيء؛ صيانة بالتوكيل', url:'https://eg.hatla2ee.com/en/car/changan/eado/7226701', date:'2026-06-10'},
    ],
    2022: [
      {price:600000, km:70000, source:'yallamotor', note:'مواصفات أخرى؛ مالك واحد فقط', url:'https://egypt.yallamotor.com/used-cars/changan/eado-plus', date:'2026-08'},
    ]
  },
  'ياريس': { // تويوتا ياريس — جُمعت 2026-08-30 → 2026-08-31
    2015: [
      {price:615000, km:147000, source:'hatla2ee', note:'رشة بالكامل ماعدا السقف؛ حالة الموتور والفتيس جيدة جدًا', url:'https://eg.hatla2ee.com/en/car/toyota/yaris/7270771', date:'2026-08-24'},
      {price:650000, km:120000, source:'hatla2ee', note:'من معرض؛ فابريكا بره وجوه ماعدا أجزاء بسيطة في الجانب الأيمن', url:'https://eg.hatla2ee.com/en/car/toyota/yaris/7268573', date:'2026-08-20'},
    ],
    2017: [
      {price:750000, km:113000, source:'hatla2ee', note:'فبريكا بالكامل ماعدا أجزاء في الرفرفين الأمامي؛ (ملحوظة: بطاقة الإعلان أظهرت 0 كم لكن الوصف النصي ذكر 113 ألف — استخدمنا رقم الوصف)', url:'https://eg.hatla2ee.com/en/car/toyota/yaris/7249244', date:'2026-07-22'},
    ],
    2019: [
      {price:930000, km:100000, source:'hatla2ee', note:'خليجي؛ فابريكا بره وجوه؛ كل الصيانات في التوكيل', url:'https://eg.hatla2ee.com/en/car/toyota/yaris/7267609', date:'2026-08-18'},
    ]
  },
  'كابتيفا': { // شيفروليه كابتيفا — جُمعت 2026-08-30 → 2026-08-31
    2020: [
      {price:760000, km:208000, source:'hatla2ee', note:'فئة Premium 7 راكب؛ فبريكا بالكامل، راشس نظافة وسقف وشنطة', url:'https://eg.hatla2ee.com/en/car/chevrolet/captiva/7273616', date:'2026-08-30'},
    ],
    2021: [
      {price:850000, km:150000, source:'hatla2ee', note:'حالة ممتازة، كل الصيانات في توكيل منصور، قطع غيار أصلية حسب الإعلان', url:'https://eg.hatla2ee.com/en/car/chevrolet/captiva/7271479', date:'2026-08-26'},
    ],
    2023: [
      {price:1030000, km:70000, source:'hatla2ee', note:'أعلى فئة لاكشري 7 راكب؛ فابريكه بالكامل، حالة الزيرو تقريبًا', url:'https://eg.hatla2ee.com/en/car/chevrolet/captiva/7257990', date:'2026-08-01'},
    ]
  },
  'كامري': { // تويوتا كامري — سعر الزيرو في BASE_PRICES (2026-08-31)، وبيانات مستعملة حقيقية أُضيفت من بحث فردي بالإعلانات على مرحلتين (2015–2026 ثم 2000–2014)
    // ⚠️ العينة ناقصة جدًا لكل سنة (أقل من 3 إعلانات موثقة لأي سنة) بسبب صعوبة الوصول لإعلانات فردية مؤهلة في معظم المصادر (No Results / CAPTCHA / Cloudflare / 404 بشكل متكرر) — التفاصيل الكاملة والمصادر التي فشلت موثّقة في ملفي البحث الأصليين
    2022: [
      {price:1250000, km:45000, source:'ellithy', note:'سيدان أبيض لؤلؤي؛ فابريكة بالكامل؛ صيانة دورية في الوكيل؛ فتحة سقف وكاميرا خلفية وجلد طبيعي؛ تقرير فحص 150 نقطة (المحرك 92%، الهيكل 88%، الداخلية 95%)', url:'https://ellithy.developyalla.com/used-cars/3265'},
    ],
    2013: [
      // ملحوظة: عمود الكيلومترات في المصدر الأصلي مسجَّل حرفيًا "145" (رقم غير منطقي لسيارة موديل 2013) — تُرك كما ورد بدل اختراع رقم، يحتاج تحقق يدوي من الإعلان الأصلي
      {price:375000, km:145, source:'3arabyat', note:'حادثة، لكن الموتور والفتيس بحالة سليمة والسيارة دائرة وماشية، والإيرباج سليم؛ رخصة سارية لسنتين', url:'https://3arabyat.com/en/car/used-toyota-camry-2013-75769', date:'2025-11-02'},
    ],
    2010: [
      {price:1050000, km:86000, source:'contactcars', note:'وارد الكويت؛ فابريكا؛ رخصة حتى 2027؛ السعر قابل للتفاوض', url:'https://www.contactcars.com/ar/used-cars/toyota-camry/6afab70e5313'},
    ],
    2009: [
      {price:300000, km:140000, source:'Sayartii', note:'V6؛ فل أوبشن؛ وارد أمريكا؛ أعلى فئة؛ مالك خاص', url:'https://sayartii.com/ar/EG/l/oiv-230/2009-Toyota-Camry-toyota-camry-v6'},
    ],
    2006: [
      {price:175000, km:null, source:'dubizzle', note:'أمريكي؛ رشة جانبين فقط؛ مسطحات ودواخل فابريكة؛ السعر نهائي بدون تفاوض؛ الإعلان غير متاح حاليًا', url:'https://www.dubizzle.com.eg/ad/تيوتا-كامري-2006-ID187612904.html'},
    ]
  },
  'فيرنا': { // هيونداي فيرنا — جُمعت 2026-08-31 (مفيش سعر زيرو حاليًا — الموديل مش من موديلات هيونداي مصر الجديدة دلوقتي؛
             // 2020: اتوثّق فعليًا إن مفيش أي إعلان فردي في هتلاقي/دوبيزل/كونتاكت كارز وقت البحث، مش قصور بحث)
    2018: [
      {price:480000, km:133, source:'hatla2ee', note:'عداد شرعي؛ رشة بره ماعدا السقف والشنطة ونصف الكبوت', url:'https://eg.hatla2ee.com/en/car/hyundai/verna/7260500', date:'2026-08-12'},
      {price:410000, km:180000, source:'hatla2ee', note:'فبريكا بره وجوه بالكامل', url:'https://eg.hatla2ee.com/en/car/hyundai/verna/7268214', date:'2026-08-20'},
      {price:450000, km:180000, source:'hatla2ee', note:'فبريكا بره وجوه؛ جميع الكماليات؛ فرش جلد وأرضية جلد من الزيرو؛ فيها بعض الخدوش؛ غاز طبيعي؛ مالك أول', url:'https://eg.hatla2ee.com/en/car/hyundai/verna/7272229', date:'2026-08-27'},
      {price:350000, km:337000, source:'contactcars', note:'دواخل فابريكا', url:'https://www.contactcars.com/ar/used-cars/hyundai-verna/f196c1d2e01a', date:'منذ شهر تقريبًا (2026-08)'},
    ]
  },
  'سويفت': { // سوزوكي سويفت — جُمعت 2026-08-31 (2018: اتوثّق فعليًا إن الهاتشباك ده مكانش موجود في السوق المصري وقتها،
             // كان اسمه "سويفت ديزاير" (سيدان) بدل، والهاتشباك رجع بشكل رسمي من موديل 2021)
    2021: [
      {price:675000, km:63000, source:'hatla2ee', note:'أعلى فئة بصمة وشاشة؛ رشة نظافة خارجية ماعدا السقف والشنطة، دواخل فابريكة بالكامل؛ مالك أول؛ بعقد مسجل', url:'https://eg.hatla2ee.com/ar/car/suzuki/swift/7273859', date:'2026-08-30'},
      {price:650000, km:105000, source:'hatla2ee', note:'دهان مصنع بالكامل ماعدا اكصدامين؛ 4 كاوتش جديد إنتاج 2026؛ بعقد مسجل', url:'https://eg.hatla2ee.com/ar/car/suzuki/swift/7270565', date:'2026-08-24'},
      {price:665000, km:42000, source:'hatla2ee', note:'فابريكا بالكامل بدون أي دهانات؛ أول فئة؛ وقود غاز طبيعي', url:'https://eg.hatla2ee.com/ar/car/suzuki/swift/7267656', date:'2026-08-19'},
    ]
  },
  'JS3': { // جاك JS3 — جُمعت 2026-09-01 (مفيش سعر زيرو رقمي منشور من الوكيل الرسمي، الموقع بيستخدم "اسأل عن السعر"؛
           // 2019: إعلانين بس اتوثّقوا فعليًا (أقل من حد الـ3)، سُجّلوا برضه للفايدة مع تنبيه العينة الصغيرة التلقائي)
    2019: [
      {price:580000, km:271000, source:'hatla2ee', note:'موديل 2019 jac js3 SUV سيارة (وصف مختصر جدًا في الإعلان الأصلي)', url:'https://eg.hatla2ee.com/en/car/jac/JS3/7245330', date:'2026-07-08'},
      {price:560000, km:79800, source:'contactcars', note:'أول مالك؛ موتور وعفشة بحالة ممتازة وتكييف بحالة ممتازة؛ السعر قابل للتفاوض', url:'https://www.contactcars.com/ar/used-cars/jac-js3/82b4ffa5e346', date:'منذ 16 يومًا وقت الالتقاط (2026-08 تقريبًا)'},
    ],
    2022: [
      {price:680000, km:90000, source:'hatla2ee', note:'صيانات توكيل بالكامل بالفواتير؛ فبريكة بالكامل؛ جميع وسائل الأمان', url:'https://eg.hatla2ee.com/en/car/jac/JS3/7251493', date:'2026-07-20'},
      {price:725000, km:55000, source:'hatla2ee', note:'جميع الكماليات؛ فتحة سقف؛ 6 إيرباج؛ كاميرات 360 درجة؛ بمقدم 255 ألف وتقسيط 3 سنين', url:'https://eg.hatla2ee.com/en/car/jac/JS3/7261762', date:'2026-08-08'},
      {price:750000, km:40000, source:'hatla2ee', note:'فبريكا بره وجوه بالكامل من المالك مباشر', url:'https://eg.hatla2ee.com/en/car/jac/JS3/7236380', date:'2026-06-21'},
    ]
  },
  '3008': { // بيجو 3008 — جُمعت 2026-09-01 (مفيش سعر زيرو رسمي موثّق من موقع الوكيل نفسه)
    2022: [
      {price:1550000, km:84000, source:'hatla2ee', note:'فئة GT Line؛ كل الصيانات في توكيل بيجو، رخصة سارية حتى أكتوبر 2027، حالة ممتازة', url:'https://eg.hatla2ee.com/en/car/peugeot/3008/7232582', date:'2026-06-15'},
      {price:1350000, km:90000, source:'hatla2ee', note:'فبريكة بالكامل؛ صيانة توكيل بالفواتير، كاوتش وبطارية جديدة، السعر شامل العقد المسجل', url:'https://eg.hatla2ee.com/en/car/peugeot/3008/7269394', date:'2026-08-27'},
    ],
    2024: [
      {price:1695000, km:46000, source:'hatla2ee', note:'فئة آلور بلس؛ فابريكا بالكامل، صيانات توكيل', url:'https://eg.hatla2ee.com/en/car/peugeot/3008/7268689', date:'2026-08-20'},
      {price:1550000, km:16000, source:'hatla2ee', note:'صيانات بالتوكيل، فبريكة بالكامل، رخصة سنتين بدون ملحوظة', url:'https://eg.hatla2ee.com/en/car/peugeot/3008/7267006', date:'2026-08-17'},
    ]
  },
  'تيجوان': { // فولكس فاجن تيجوان — جُمعت 2026-09-01 (مفيش سعر زيرو رسمي موثّق من موقع الوكيل نفسه)
    2016: [
      {price:1200000, km:null, source:'contactcars', note:'فبريكة جوه وبره؛ رفع زجاج ملون، مثبت سرعة، مفتاح بانوراما؛ السعر قابل للتفاوض صراحة في الإعلان', url:'https://www.contactcars.com/ar/used-cars/volkswagen-tiguan/84f354161616', date:'منذ شهر وقت الفحص (2026-08 تقريبًا)'},
    ],
    2026: [
      {price:2450000, km:19000, source:'contactcars', note:'فبريكا بالكامل، صيانات توكيل، كسر زيرو', url:'https://www.contactcars.com/ar/used-cars/volkswagen-tiguan/549e98fb9508', date:'منذ شهر وقت الفحص (2026-08 تقريبًا)'},
    ]
  },
  'أوكتافيا': { // سكودا أوكتافيا A8 — جُمعت 2026-09-01 (مفيش سعر زيرو رسمي موثّق؛ 2024: صفر إعلانات فردية اتوثّقت رغم وجود بطاقات فئة)، ودفعة 2026-09-15 (أوتو هاب / فيسبوك)
    2021: [
      {price:1100000, km:249000, source:'hatla2ee', note:'فئة Style؛ فبريكة بره وجوه، رشة الكبوت، تغيير اكصدامين، كاوتش جديد؛ السعر قابل للنقاش البسيط صراحة', url:'https://eg.hatla2ee.com/en/car/skoda/Octavia-A8/7269938', date:'2026-08-29'},
      {price:1150000, km:230000, source:'hatla2ee', note:'الفئة الأولى؛ وصف عام تسويقي بدون تفاصيل فنية محددة', url:'https://eg.hatla2ee.com/en/car/skoda/Octavia-A8/7266298', date:'2026-08-23'},
      {price:1500000, km:74500, source:'hatla2ee', note:'فئة Style Plus؛ أول مالك، فابريكة من الداخل والخارج، حالة ممتازة؛ السعر أعلى سعر', url:'https://eg.hatla2ee.com/en/car/skoda/Octavia-A8/7272978', date:'2026-08-29'},
      {price:1145000, km:null, source:'أوتو هاب (فيسبوك)', note:'فئة Ambition؛ فابريكا بالكامل؛ صيانات توكيل؛ سعر كاش، متاح تقسيط بمقدم 350,000 ج', url:'https://www.facebook.com/share/p/1Buq3xW4AL/', date:'2026-09-15'},
    ]
  },
  'سيفيك': { // هوندا سيفيك — جُمعت 2026-09-01 (مفيش سعر زيرو رسمي موثّق من موقع الوكيل نفسه)
    2012: [
      {price:700000, km:240000, source:'hatla2ee', note:'كل الصيانات في التوكيل، مش راشة أي حاجة، رخصة سنة', url:'https://eg.hatla2ee.com/en/car/honda/civic/7239251', date:'2026-06-26'},
    ],
    2019: [
      {price:1175000, km:93000, source:'hatla2ee', note:'أعلى فئة VTi، شاشة كاملة، جنط 19، مفيش قطع ولا تعديل، الحاجات الأصلية موجودة', url:'https://eg.hatla2ee.com/en/car/honda/civic/7274355', date:'2026-08-31'},
    ]
  },
  'جولين': { // هافال جولين (جريت وول) — جُمعت 2026-09-01 (سعر الزيرو الرسمي أُضيف لاحقًا في BASE_PRICES بتاريخ 2026-09-08؛ 2021: صفر إعلانات فردية اتوثّقت)
    2022: [
      {price:925000, km:24000, source:'hatla2ee', note:'الفئة الثانية؛ أول مالك، صيانات توكيل، بها بعض الخرابيش للركن في الشارع، استعمال خفيف', url:'https://eg.hatla2ee.com/en/car/haval/Jolion/7247317', date:'2026-07-12'},
      {price:1050000, km:41000, source:'hatla2ee', note:'الفئة الثالثة؛ فتحة سقف، صيانات توكيل، رخصة وتأمين شامل حتى أكتوبر 2026', url:'https://eg.hatla2ee.com/en/car/haval/Jolion/7268996', date:'2026-08-21'},
      {price:1100000, km:85000, source:'hatla2ee', note:'أعلى فئة خليجي؛ فابريكا جوا وبرا بالكامل', url:'https://eg.hatla2ee.com/en/car/haval/Jolion/7274114', date:'2026-08-31'},
    ]
  },
  'سورينتو': { // كيا سورينتو — جُمعت 2026-08-30
    2024: [
      {price:2800000, km:22000, source:'hatla2ee', note:'فئة Turbo؛ أعلى فئة، فابريكا بالكامل، كسر زيرو، جنوط 20 من كوريا', url:'https://eg.hatla2ee.com/en/car/kia/sorento/7267230', date:'2026-08-18'},
    ],
    2025: [
      {price:3100000, km:11000, source:'hatla2ee', note:'كسر زيرو، فابريكا بالكامل', url:'https://eg.hatla2ee.com/en/car/kia/sorento/7271558', date:'2026-08-26'},
      {price:2790000, km:12000, source:'lam7cars', note:'وارد كوريا (النسخة الكورية)؛ فئة سيجنتشر 50 أوبشن؛ زيرو بدون أي ملاحظة؛ 7 مقاعد استوك من المصنع؛ تكييف الصف الثالث شغال؛ عتب أصلي من كوريا، حامل جنط، زجاج ملون، ستائر متحركة؛ لسه ما اترخصتش في مصر — سعر تجاري لسرعة التنفيذ، والبائع يتكفل بترخيصها 3 سنين ومثبت العتب والستاير والزجاج الملون في الرخصة على حسابه؛ إعلان من مالك السيارة مباشرة', date:'2026-10'},
    ]
  },
  'كارنيفال': { // كيا كارنيفال — جُمعت 2026-08-30
    2025: [
      {price:2950000, km:33000, source:'hatla2ee', note:'فئة Turbo', url:'https://eg.hatla2ee.com/en/car/kia/carnival/7272103', date:'2026-08-27'},
    ]
  },
  'إرتيجا': { // سوزوكي إرتيجا — جُمعت 2026-08-30
    2015: [
      {price:620000, km:170000, source:'hatla2ee', note:'فبريكه برا وجوا ماعدا خبطة بالشنطة معمولة على البارد بدون رش، ورشة اكصدام أمامي وخلفي', url:'https://eg.hatla2ee.com/en/car/suzuki/ertiga/7255818', date:'2026-07-28'},
    ],
    2021: [
      {price:850000, km:220000, source:'hatla2ee', note:'فئة GLX؛ فبريكة بالكامل بدون جرام بويه، كاوتش وزيوت جديدة بالفواتير', url:'https://eg.hatla2ee.com/en/car/suzuki/ertiga/7264686', date:'2026-08-13'},
    ]
  },
  'فورتشنر': { // تويوتا فورتشنر — جُمعت 2026-08-30
    2013: [
      {price:1770000, km:120000, source:'hatla2ee', note:'من معرض؛ فئة Premium؛ 4 سلندر 2700 سي سي؛ فابريكة بالكامل', url:'https://eg.hatla2ee.com/en/car/toyota/fortuner/7218209', date:'2026-07-30'},
    ],
    2023: [
      {price:2800000, km:107000, source:'hatla2ee', note:'فئة SMART؛ فابريكا بالكامل، أول مالك؛ كاوتش جديد بالوكيل', url:'https://eg.hatla2ee.com/en/car/toyota/fortuner/7270530', date:'2026-08-30'},
    ]
  },
  'سونج بلس': { // BYD Song Plus — جُمعت 2026-08-30 (مفيش سعر زيرو موثّق حاليًا)
    2025: [
      {price:1580000, km:16000, source:'hatla2ee', note:'فئة Premium؛ فابريكا بالكامل، حالة ممتازة، صيانات توكيل، ضمان BYD الأصلي', url:'https://eg.hatla2ee.com/en/car/byd/Song-Plus/7270511', date:'2026-08-24'},
    ]
  },
  'اكس تريل': { // نيسان إكس تريل — جُمعت 2026-08-30
    2007: [
      {price:470000, km:277000, source:'hatla2ee', note:'من معرض؛ الحالة غير مذكورة', url:'https://eg.hatla2ee.com/en/car/nissan/x-Trail/7256164', date:'2026-08-30'},
    ],
    2015: [
      {price:750000, km:150000, source:'hatla2ee', note:'دفع رباعي اختياري؛ يحتاج شورت بلوك (مراعى في السعر)؛ رشة خارجية كاملة ماعدا السقف، الدواخل فابريقة بدون حوادث', url:'https://eg.hatla2ee.com/en/car/nissan/x-Trail/7258715', date:'غير ظاهر'},
    ]
  },
  'أفيو': { // شيفروليه أفيو — جُمعت 2026-08-30 (مفيش سعر زيرو، الموديل مش بيتسوّق جديد في مصر حاليًا)
    2013: [
      {price:299000, km:210000, source:'hatla2ee', note:'فئة Turbo؛ ناقل مانيوال؛ دواخل فبريكة، سقف فبريكة، راشة حزام فقط', url:'https://eg.hatla2ee.com/en/car/chevrolet/aveo/7265781', date:'2026-08-15'},
    ]
  },
  'H6': { // هافال H6 — جُمعت 2026-09-13 (سعر الزيرو الرسمي موجود في BASE_PRICES؛ عينة محدودة جدًا: 2022 له سجل واحد فقط موثّق، وسنوات 2019-2021 و2023-2024 صفر إعلانات فردية موثّقة بعد تجربة hatla2ee وdubizzle وcontactcars وyallamotor وopensooq وlam7cars وcartea وusell وarabawy وellithy)
    2022: [
      {price:995000, km:160000, source:'hatla2ee', note:'هافال h6 موديل 2022 اعلى فئه عداد 160 الف صيانات توكيل كلها فبريكة بالكامل رخصة سنة', url:'https://eg.hatla2ee.com/en/car/haval/haval-h6/7279267', date:'2026-09-07'},
    ]
  },
  '5008': { // بيجو 5008 — جُمعت 2026-09-15 (مصدر واحد فقط من أوتو هاب / فيسبوك — عينة صغيرة، محتاجة تعميق)
    2019: [
      {price:950000, km:130000, source:'أوتو هاب (فيسبوك)', note:'صيانات منتظمة؛ متاح تقسيط بمقدم 300,000 ج', url:'https://www.facebook.com/share/p/1JBb8hubRC/', date:'2026-09-15'},
    ]
  },
  'كودياك': { // سكودا كودياك — جُمعت 2026-09-15 (مصدر واحد فقط من أوتو هاب / فيسبوك — عينة صغيرة، محتاجة تعميق)
    2024: [
      {price:1950000, km:80000, source:'أوتو هاب (فيسبوك)', note:'فئة Ambition؛ صيانات توكيل؛ ضمان الوكيل', url:'https://www.facebook.com/share/p/1EFnfYLY5v/', date:'2026-09-15'},
    ]
  },
  'داشينج': { // جيتور داشينج — جُمعت 2026-09-15 (مصدر واحد فقط من أوتو هاب / فيسبوك — عينة صغيرة، محتاجة تعميق)
    2026: [
      {price:1275000, km:20000, source:'أوتو هاب (فيسبوك)', note:'أعلى فئة؛ كسر زيرو؛ طبقة حماية بالضمان', url:'https://www.facebook.com/share/p/1C9DcGw5Ei/', date:'2026-09-15'},
    ]
  },
  'تيفولي': { // سانج يونج تيفولي — جُمعت 2026-09-18/19/20 (2024 و2025: صفر إعلانات مستعملة فردية مؤهلة بعد فحص كل المصادر، فلا يوجد قسم لهما)
    2020: [
      {price:775000, km:175000, source:'hatla2ee', note:'فئة XLV؛ مستخدم؛ فابريكا بالكامل حسب الوصف؛ أزرق داكن', url:'https://eg.hatla2ee.com/ar/car/ssang-yong/Tivoli-XLV/7283874', date:'2026-09-13'},
      {price:650000, km:68000, source:'contactcars', note:'فئة 1.6 A/T XLV Comfort؛ حادثة بسيطة في الجانب الأيسر أُصلحت في مركز صيانة معتمد؛ فتحة سقف، بصمة، تكييف؛ ترخيص بعد الحادث', url:'https://www.contactcars.com/ar/used-cars/ssangyong-tivoli/fc9f0d0fbbe3', date:'2026-08-31'},
    ],
    2023: [ // عينة ناقصة — إعلانان فقط، أقل من الحد الأدنى 3
      {price:1300000, km:55000, source:'contactcars', note:'مواصفات خليجي؛ SUV؛ محرك 1.6 بنزين وناقل أوتوماتيك 6 سرعات وتجهيزات متعددة؛ قابل للتفاوض', url:'https://www.contactcars.com/ar/used-cars/ssangyong-tivoli/b0d4eacb6fb5', date:'2026-09 تقريبًا (منذ 8 أيام)'},
      {price:1000050, km:76000, source:'contactcars', note:'فابريكا بالكامل؛ صيانات توكيل؛ إطارات جديدة؛ أول مالك؛ تأمين ورخصة 3 سنوات بحسب الصفحة', url:'https://www.contactcars.com/ar/used-cars/ssangyong-tivoli/80d4dc33d82d', date:'2026-09 تقريبًا (منذ 12 يومًا)'},
    ],
    2022: [ // عينة ناقصة جدًا — إعلان واحد فقط، والإعلان نفسه غير متاح حاليًا وفق الصفحة، فالرقم مرجعي لا يمثل مخزونًا نشطًا
      {price:970000, km:48000, source:'yallamotor', note:'أعلى فئة كوري؛ فابريكا بالكامل؛ جميع الصيانات بالتوكيل؛ السعر كاش؛ الإعلان غير متاح حاليًا وفق الصفحة (آخر تحديث 2025-06-25)', url:'https://egypt.yallamotor.com/ar/used-cars/ssang-yong/tivoli/2022/used-ssang-yong-tivoli-2022-cairo-1769661'},
    ],
    2021: [
      {price:1100000, km:20000, source:'hatla2ee', note:'فئة XLV Comfort؛ فابريكا بالكامل', url:'https://eg.hatla2ee.com/en/car/ssang-yong/Tivoli-XLV/7242607', date:'2026-07-02'},
      {price:895000, km:108000, source:'hatla2ee', note:'أعلى فئة؛ فابريكا بالكامل؛ صيانات توكيل', url:'https://eg.hatla2ee.com/en/car/ssang-yong/Tivoli-XLV/7278473', date:'2026-09-05'},
      {price:880000, km:112000, source:'hatla2ee', note:'أعلى فئة؛ فابريكا بالكامل؛ حالة ممتازة وجاهزة للفحص؛ كاش أو تقسيط', url:'https://eg.hatla2ee.com/en/car/ssang-yong/Tivoli-XLV/7275408', date:'2026-09-02'},
      {price:900000, km:40000, source:'dubizzle', note:'مالك أول؛ فئة ثانية؛ صيانة توكيل بالكامل؛ صيانة كبيرة عند 40 ألف؛ بطارية وإطارات جديدة؛ الأوراق متاحة؛ قابل للتفاوض', url:'https://www.dubizzle.com.eg/en/ad/%D8%B3%D8%A7%D9%86%D8%AC-%D9%8A%D9%86%D8%BA-%D8%AA%D9%8A%D9%81%D9%88%D9%84%D9%89-%D8%A5%D9%83%D8%B3-%D8%A5%D9%84-%D9%81%D9%8A-2021-ID208795808.html', date:'2026-09 تقريبًا (منذ 4 أسابيع)'},
    ]
  }
};

// جدول أسعار "زيرو" (سيارات جديدة) — بيانات حقيقية موثّقة من الوكلاء الرسميين، بتُستخدم كمرجع إهلاك لو مفيش إعلانات مستعملة حقيقية بعد
// كل سطر معلَّم بالمصدر والتاريخ عشان تعرف امتى آخر تحديث، لأن أسعار الوكلاء بتتغير كل كام شهر
const BASE_PRICES = {
  'كورولا':  {price:1280000, source:'Toyota Egypt / موديل 2027 (فئة Active)؛ عروض معارض الزيرو المتحققة وصلت حتى 1,720,000 للفئات الأعلى', date:'2026-09-17'}, // تراجعت أول 1.28م من قائمة طرح 2027، بعد ما كانت 1.3م لموديل 2026 (Comfort لوحدها كانت 1,380,000)
  'سبورتاج': {price:1800000, source:'EIT (وكيل كيا الرسمي)', date:'2026-04'},       // فئة LX الأساسية، فيس ليفت
  'النترا':  {price:1020000, source:'هتلاقي / هيونداي مصر الوكيل الرسمي (فئة Smart)', date:'2026-08 تقريبًا (التاريخ الدقيق غير ظاهر بالمصدر)'},
  'صني':     {price:665000,  source:'هتلاقي / نيسان مصر الوكيل الرسمي (فئة Baseline مانيوال)', date:'2026-07-27'},
  'اوبترا':  {price:765000,  source:'هتلاقي / شيفروليه مصر الوكيل الرسمي (فئة LS أوتوماتيك)', date:'2026-08 تقريبًا (التاريخ الدقيق غير ظاهر بالمصدر)'},
  'mg5':     {price:874990,  source:'هتلاقي / MG مصر الوكيل الرسمي (فئة Standard أوتوماتيك)', date:'2026-08 تقريبًا (التاريخ الدقيق غير ظاهر بالمصدر)'},
  'اكسنت':   {price:729900,  source:'هتلاقي / هيونداي مصر الوكيل الرسمي (فئة GL أوتوماتيك)', date:'2026-08 تقريبًا (التاريخ الدقيق غير ظاهر بالمصدر)'},
  'تيجو':    {price:1070000, source:'كونتكت كارز / شيري مصر الوكيل الرسمي — ملحوظة: ده سعر تيجو 7 فئة Luxury تحديدًا، مش متوسط عام لكل تشكيلة تيجو', date:'2026-08 تقريبًا (التاريخ الدقيق غير ظاهر بالمصدر)'},
  'توسان':   {price:1775000, source:'Hatla2ee (السعر الرسمي المعلن)', date:'2026-07-20'}, // فئة أساسية 1600 سي سي (المدى الكامل معلن حتى 2,375,000 لأعلى فئة)
  'قشقاي':   {price:1140000, source:'كونتكت كارز (فئة Accenta، الأساسية)', date:'2026-08'}, // فئة N-Connecta الأعلى بسعر 1,499,000
  'تيبو':    {price:769900, source:'ContactCars + مصراوي (خبر عودة تيبو مانيوال للسوق المصري)', date:'2026-07-20'}, // فئة مانيوال 2026 — أساسية
  'MG ZS':   {price:1075000, source:'Hatla2ee (موقع MG مصر الرسمي)', date:'2026-04-29'}, // الفئة الوحيدة الظاهرة في صفحة السعر لموديل 2026
  'داستر':   {price:1250000, source:'هتلاقي (فئة Zen، الأساسية)', date:'2026-08'}, // فئة Intens الأعلى بسعر 1,295,000
  'ليون':    {price:1500000, source:'هتلاقي (سيات مصر، السعر الرسمي)', date:'2026-08'},
  'أريزو':   {price:655000, source:'هتلاقي (فئة Baseline، الأساسية)', date:'2026-08'}, // فئة AT/Baseline الأعلى بسعر 725,000
  'سيلتوس':  {price:1350000, source:'كونتكت كارز (فئة EX، الأساسية)', date:'2026-08'}, // فئة Highline Turbo الأعلى بسعر 1,500,000
  'MG HS':   {price:1525000, source:'هتلاقي (موقع MG مصر الرسمي، فئة Luxury بنزين)', date:'2026-08-30'}, // فئة HEV هجين بسعر 1,625,000، وأعلى فئة RX5 Plus الفيس ليفت الجديدة بـ1,450,000
  'MG6':     {price:1280000, source:'هتلاقي (موقع MG مصر الرسمي، A/T LUX)', date:'2026-08-30'}, // فئة LUX فرش أحمر بسعر 1,300,000 (نفس الفئة، لون مختلف)
  'MG RX5':  {price:1450000, source:'هتلاقي (موقع MG مصر الرسمي، فئة Luxury)', date:'2026-08'},
  'اكسباندر':{price:1400000, source:'هتلاقي (ميتسوبيشي مصر الرسمي)', date:'2026-08'},
  'ايدو':    {price:1049000, source:'هتلاقي (شانجان مصر الرسمي، فئة Elite)', date:'2026-08'}, // فئة Premium بـ1,100,000 وFlagship بـ1,200,000
  'كابتيفا': {price:1150000, source:'هتلاقي (شيفروليه مصر الرسمي، فئة LV3)', date:'2026-08-30'},
  'سورينتو': {price:3549900, source:'هتلاقي (كيا مصر الرسمي، فئة Topline)', date:'2026-08-30'},
  'كارنيفال':{price:3849900, source:'هتلاقي (كيا مصر الرسمي، فئة Top Line)', date:'2026-08-30'},
  'إرتيجا':  {price:1185000, source:'هتلاقي (سوزوكي مصر الرسمي)', date:'2026-08-30'},
  'فورتشنر': {price:3700000, source:'هتلاقي (تويوتا مصر الرسمي، فئة Sport)', date:'2026-08-30'},
  'اكس تريل':{price:2279990, source:'هتلاقي (نيسان مصر الرسمي، فئة N-Terk هجين)', date:'2026-08-30'},
  // راف فور: سعر زيرو موثّق 6,550,000 ج.م (فئة Full Option)؛ محاولة جمع كاملة لبيانات مستعملة حقيقية بتاريخ 2026-09-14 لموديلات 2019 إلى 2025 (ملف "58") رجّعت صفر إعلانات فردية موثّقة لكل السنوات من غير استثناء، بعد تجربة hatla2ee وdubizzle وcontactcars وyallamotor وlam7cars وcartea وopensooq وusell وarabawy وellithy — لسه مفيش REAL_LISTINGS للموديل ده؛ الرقم مرتفع جدًا فحاسب أخطاء الكتابة قبل الاعتماد عليه
  'راف فور': {price:6550000, source:'هتلاقي (تويوتا مصر الرسمي، فئة Full Option)', date:'2026-08-30'},
  'كامري':   {price:7400000, source:'هتلاقي (تويوتا مصر الرسمي، فئة High Line)', date:'2026-08-31'},
  'سويفت':   {price:875000, source:'كونتكت كارز / هتلاقي (فئة GLX Single Tone، موديل 2026)', date:'2026-08-31'}, // فئة GLX Two Tones/Screen أعلى بسعر 900,000-905,000
  'جولين':   {price:985000, source:'GWM Haval مصر / CB Auto (Jolion CKD، فئة 1.5T 7DCT Standard، موديل MY2027)', date:'2026-09-08'}, // فئة Deluxe بسعر 1,035,000، وHigh Deluxe بسعر 1,135,000
  'H6':      {price:1300000, source:'GWM Haval مصر / CB Auto (فئة 1.5T 7DCT Platinum، موديل MY2026)', date:'2026-09-08'}, // فئة Ultra الأعلى بسعر 1,490,000
  'H7':      {price:1725000, source:'GWM Haval مصر / CB Auto (فئة 1.5T 2DHT HEV Ultra "Black Edition"، هجين، موديل MY2027)', date:'2026-09-08'}, // الفئة الوحيدة الظاهرة في قائمة الأسعار
  'V7':      {price:1825000, source:'GWM Haval مصر / CB Auto (فئة 1.5T 2DHT HEV FWD Ultra، هجين، موديل MY2027)', date:'2026-09-08'}, // فئة PHEV AWD Ultra (دفع رباعي) الأعلى بسعر 2,100,000
  // أكتيون (KGM / سانج يونج): سعر معرض "الرواد أوتو جروب" وقت الإعلان، بعد خصم — السعر الأصلي قبل الخصم كان 1,925,000
  // فئة Topline بعد الخصم 2,025,000 (الأصلي 2,125,000 قبله). فيه كمان كاش باك إضافي 145,000 جنيه خلال أيام المعرض بس — عرض مؤقت، مش سعر دائم، والرقمين هنا هما سعر البيع المعلن مباشرة (مش شامل الكاش باك)
  'أكتيون':  {price:1825000, source:'الرواد أوتو جروب (وكيل، فئة Highline بعد خصم عرض المعرض)', date:'2026-09'},
  // فيرنا: مفيش سعر زيرو حاليًا — الموديل مش من ضمن موديلات هيونداي مصر الجديدة المعروضة وقت البحث (2026-08-31)
  // بيكانتو: تم العثور على "سعر زيرو" لكنه غير متسق كليًا (نطاق من 46,772 لـ701,755 جنيه) — رقم غير منطقي، اتشال عمدًا لحد ما يتوثّق من مصدر رسمي فعلي
  // كريتا، سول، إليزيه، رينيجيد، سنترا: تم البحث ولم يُعثر على سعر زيرو مصري موثوق حاليًا لأي منهم — اتشالوا عمدًا
  'سيراتو':  800000, // غير موثّق — كيا سيراتو (Grand Cerato) توقف إنتاجها في مصر واستُبدلت بـ K4، الرقم ده مرجع تاريخي تقريبي فقط
  // لوجان وفوكس وبيجو 301: تم البحث عنها فعليًا (2026-08) ولم يُعثر على سعر زيرو موثوق من مصدر رسمي — اتشالوا من هنا عمدًا
  // بدل ما نستخدم رقم قديم مش موثوق. البحث يتكرر لاحقًا لحد ما نلاقي مصدر موثوق.
};
