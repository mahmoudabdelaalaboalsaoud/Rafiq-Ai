function baseOf(model){
  const b = BASE_PRICES[model];
  if(b==null) return null;
  return typeof b === 'object' ? b.price : b;
}
function baseIsVerified(model){
  return typeof BASE_PRICES[model] === 'object';
}

// يقرأ نص الملاحظة الحرة ويحدد تصنيف حالة الدهان تحديدًا. "الدهان" هنا معناه فابريكا بالكامل، أو فابريكا
// دواخل مع راشة برة على جزء بسيط (باب/رفرف/حزام نظافة/سقف/شنطة/كبوت)، أو رد على البارد، أو ورنيش —
// دي كلها أشكال دهان جزئي طبيعي وشائع (fair)، مختلفة عن مؤشرات أقوى زي حادث أو لحام أو رد على اللحم/النار (attention)
function classifyCondition(note){
  if(!note) return 'unknown';
  const n = normalize(note);
  // ---- النفي: "بدون/من غير/مفيش/ولا/مش ... دهان/رش/بوهية/حادث/تغيير/لحام..." بتنفي حصول الشيء صراحة، ومنها كمان الصيغ
  // المصرية زي "من غير ولا جرام بوهية" و"مفيش ولا نقطة بوية" و"مش مرشوشة". لازم نشيلها قبل ما ندوّر على مؤشرات
  // الدهان والحوادث، وإلا هنفهم عكس المعنى تمامًا (فابريكا بدون حوادث تطلع "فيها ملاحظات")
  const NEG = '(?:^|\\s)و?(?:بدون|من غير|مفيش|مفيهاش|مافيش|مافيهاش|ما فيها|ما فيه|لا يوجد|لايوجد|لا توجد|خالي من|خاليه من|سليم من|سليمه من|بلا|دون|ولا|مش|لا)';
  const FILL = '(?:\\s+(?:ولا|اي|ايه|واحد|واحده|جرام|نقطه|حته|ذره|اثر|اي حاجه))*\\s*';
  const PAINT = '(?:دهان\\S*|رشه|رشات|رش|راشه|راش|مرشوش\\S*|بوهيه|بويه|صبغ\\S*)';
  const ISSUE = '(?:ال)?(?:' + PAINT.slice(3, -1) + '|تغيير|لحامات|لحام|خبطه|خبطات|خبط|حادثه|حوادث|حادث|ضرب\\S*|مضروب\\S*|ملحوظ\\S*|ملاحظات|عيوب|عيب|سمكره|تصليح\\S*|اصلاح\\S*)';
  const nClean0 = n.replace(/(?:رادار|منع|تجنب|تفادي|تفادى|نظام|حساس|تحذير)\s+(?:ال)?(?:حادث|حوادث|تصادم)/g, ' ').replace(new RegExp(NEG + FILL + ISSUE, 'g'), ' ');
  // دهان المصنع/الوكالة/الأصلي = فابريكا (مش دهان إضافي)
  const factoryPaintRe = /(?:ب|ال)?دهان\s*(?:ال)?(?:مصنع|وكاله|شركه|اصل\S*)/;
  const nClean = nClean0.replace(new RegExp(factoryPaintRe.source, 'g'), ' ');
  const noPaintClaim = new RegExp(NEG + FILL + '(?:ال)?' + PAINT).test(n);
  const looksFullFactory = /فابريك|فبريك|فابريق/.test(n) || noPaintClaim || factoryPaintRe.test(n);

  const words = nClean.split(/\s+/).filter(Boolean);
  // كلمات الرش على مستوى الكلمة (مش أي حروف): "ورشة التوكيل" مش رش، لكن "جوه ورش بره" = رش
  const hasSpray = words.some(w=>{
    const s = w.replace(/^(?:بال|ال|ب|ل|ف)/, '');
    return s === 'ورش' || /^(?:رش|راش|مرشوش|وراش)/.test(s);
  }) || /ورشه[^؛.،]{0,12}(?:اجزاء|خارج|بودي|جسم|هيكل|دهان|باب|رفرف|كبوت|سقف|جانب)/.test(nClean);   // "ورشة أجزاء خارجية" = شغل دهان، لكن "ورشة التوكيل" = صيانة
  const hasPaintWord = hasSpray || /دهان|بوهيه|بويه|صبغ/.test(nClean);
  const BODY = '(?:باب|ابواب|رفرف|حزام|سقف|شنطه|كبوت|كابوت|جانب|جنب|صدام|كصدام|ربع|عمود)';
  // دهان جزئي بسيط وطبيعي — جزء واحد بس (باب/رفرف/حزام/سقف/شنطة/كبوت/جانب)، أو ورنيش، أو رد على البارد
  const looksMinorPartial = (hasSpray && new RegExp('(?:^|\\s)(?:بال|ال|ب|ل|ف|و)?(?:رش|راش)\\S*[^؛.،]{0,12}' + BODY).test(nClean))
    || /ورنيش/.test(nClean)
    || /(?:رد|رده)[^؛.،]{0,10}(?:علي|على) البارد/.test(nClean);
  // مؤشرات أشد: حادث، لحام، رد على اللحم أو النار، تغيير جزء من الهيكل ("تغيير الزيت" مش منهم)
  const looksMajorWorked = /حادث|حوادث|لحام|مضروب|(?:رد|رده)[^؛.،]{0,10}(?:علي|على) (?:اللحم|النار)/.test(nClean)
    || new RegExp('تغيير[^؛.،]{0,14}(?:باب|ابواب|رفرف|كبوت|كابوت|سقف|شنطه|جنب|جانب|صدام|كصدام|ربع|عمود|هيكل|شاسيه|بودي)').test(nClean)
    || new RegExp(BODY + '[^؛.،]{0,14}(?:متغير|اتغير|مغير|تغيير)').test(nClean);
  const looksGenericWorked = hasPaintWord || /خبط/.test(nClean);

  // "فابريكا بالكامل عدا أكصدام/رفرف..." = الأجزاء المستثناة اتدهنت، فمينفعش نعتبرها فابريكا كاملة (excellent)
  const hasExceptPart = /(?:^|\s)(?:عدا|ماعدا|ما عدا|باستثناء|الا)\s[^؛.،]{0,30}(?:كصدام|صدام|رفرف|باب|ابواب|كبوت|سقف|جنب|جانب|حزام|ربع|عمود)/.test(nClean);
  if(looksMajorWorked) return 'attention';
  if(looksFullFactory && (looksMinorPartial || looksGenericWorked || hasExceptPart)) return 'fair';
  if(looksFullFactory) return 'excellent';
  if(looksMinorPartial) return 'fair';
  if(looksGenericWorked) return 'attention';
  return 'unknown';
}
// يحاول يلقط اسم الفئة زي ما اتكتب حرفيًا في نص الإعلان الأصلي (زي "الفئة الثانية" أو "فئة EX" أو "الفئة: توب لاين")
// — بيدور على كلمة "فئة" في النص الأصلي (قبل normalize) عشان يحافظ على الحروف الإنجليزية والتشكيل زي ما هي مكتوبة
function extractCategoryFromNote(note){
  if(!note) return null;
  const m = note.match(/(?:الفئة|فئة)\s*:?\s*([^؛,.،]+)/);
  if(!m) return null;
  const val = m[1].trim().replace(/\s+/g,' ');
  if(!val) return null;
  return 'فئة ' + val;
}
// يلقط تفاصيل الرخصة (مدتها أو تاريخ سريانها) وجهة المرور المذكورة في نص الإعلان، عشان تتعرض في
// خانة مستقلة "الرخصة والمرور" — بيدور على أول جملة تبدأ بـ"رخصة"، وبيضيف ذكر "مرور ..." لو مش داخل
// في نفس الجملة أصلاً (زي "رخصة سنتين. مرور الدقي" بدل "رخصة سنتين مرور الدقي" في نفس الجملة)
function extractLicenseFromNote(note){
  if(!note) return null;
  const parts = [];
  const licMatch = note.match(/(?:الرخصة|رخصة)\s*:?\s*[^؛.،]+/);
  if(licMatch) parts.push(licMatch[0].trim().replace(/\s+/g,' '));
  const murorMatch = note.match(/مرور\s+[^؛.،]+/);
  if(murorMatch && (!licMatch || !licMatch[0].includes(murorMatch[0]))){
    parts.push(murorMatch[0].trim().replace(/\s+/g,' '));
  }
  if(!parts.length) return null;
  return parts.join('؛ ');
}
// بيلقط لو الإعلان بيقول صراحة إن السعر قابل للتفاوض — معلومة مهمة للمشتري بتضيع وسط النص لو محدش نبّه عليها
function isNegotiable(note){
  if(!note) return false;
  const n = normalize(note);
  // مهم: "غير قابل للتفاوض" فيها نص "للتفاوض" برضه، فلازم نستبعد صيغة النفي الأول وإلا هنقول العكس بالظبط
  if(/غير قابل للتفاوض|مش قابل للتفاوض|بدون تفاوض|غير قابله للتفاوض/.test(n)) return false;
  return /للتفاوض|قابل للنقاش|السعر قابل/.test(n);
}
// عكس التفاوض: إعلانات بتقول صراحة إن السعر نهائي وغير قابل للتفاوض (زي "أعلى سعر" أو "الجادين فقط")
function isFirmPrice(note){
  if(!note) return false;
  const n = normalize(note);
  if(isNegotiable(note)) return false; // لو فيه إشارة تفاوض صريحة فعليًا، متتقالش الاتنين مع بعض
  return /اعلي سعر|السعر نهائي|غير قابل للتفاوض|مش قابل للتفاوض|الجادين فقط/.test(n);
}
// يحاول يلقط اسم الفئة/التريم من الملاحظة لو موجود، عشان نعرف نفرّق فروق السعر الجاية من الفئة مش بس من الحالة
const TRIM_HINTS = [
  'turbo gt 4wd with gps','turbo gt 4wd','gt 4wd','gt','tl plus black edition','black edition',
  'lx f/o plus','lx fwd','lx','توب لاين بلاس','توب لاين','top line','fulloption','فل اوبشن','فل أوبشن','full option',
  'highline','هاي لاين','standard','luxury','comfort','ex','active','ls','smart','baseline','جميع الكماليات',
  'مواصفات اوروبية','مواصفات خليجية','مواصفات كورية','فئة اولى','فئة متوسطة'
];
// روابط عامة للمواقع الشائعة — تُستخدم كبديل لما مفيش رابط إعلان مباشر محفوظ لبيانات قديمة
const SOURCE_HOME = {
  'hatla2ee': 'https://eg.hatla2ee.com/ar/',
  'dubizzle': 'https://www.dubizzle.com.eg/vehicles/cars-for-sale/',
  'contactcars': 'https://www.contactcars.com/ar/used-cars',
  'yallamotor': 'https://egypt.yallamotor.com/ar/used-cars',
  'malekcars': 'https://malekcars.com/',
  'opensooq': 'https://eg.opensooq.com/ar/',
  'Cartea': 'https://egypt.icartea.com/',
  'lam7cars': 'https://lam7cars.com/',
  'ellithy': 'https://ellithy.com/used-cars/',
};
function extractTrim(note){
  if(!note) return null;
  const n = normalize(note);
  for(const t of TRIM_HINTS){ if(n.includes(normalize(t))) return t; }
  return null;
}
function analyzeListings(arr){
  const tagged = arr.map(x => ({...x, tier: classifyCondition(x.note), trim: extractTrim(x.note)}));
  const prices = tagged.map(x=>x.price).sort((a,b)=>a-b);
  const n = prices.length;
  const min = prices[0], max = prices[n-1];
  const median = n%2 ? prices[(n-1)/2] : (prices[n/2-1]+prices[n/2])/2;
  const kms = tagged.map(x=>x.km).filter(k=>k!=null);
  const kmRange = kms.length ? [Math.min(...kms), Math.max(...kms)] : null;

  const tierGroups = {};
  tagged.forEach(x=>{ (tierGroups[x.tier] = tierGroups[x.tier]||[]).push(x.price); });
  const tierStats = {};
  for(const t in tierGroups){
    const p = tierGroups[t];
    tierStats[t] = { n:p.length, avg: p.reduce((a,b)=>a+b,0)/p.length, min:Math.min(...p), max:Math.max(...p) };
  }

  const trimGroups = {};
  tagged.forEach(x=>{ if(x.trim) (trimGroups[x.trim] = trimGroups[x.trim]||[]).push(x.price); });
  const trimStats = {};
  for(const t in trimGroups){
    const p = trimGroups[t];
    trimStats[t] = { n:p.length, avg: p.reduce((a,b)=>a+b,0)/p.length };
  }

  // روابط المصادر (لو متوفرة) — نجمعها من غير تكرار عشان زرار "المصادر" في الرد
  const seenUrls = new Set();
  const sources = [];
  tagged.forEach(x=>{
    if(x.url && !seenUrls.has(x.url)){
      seenUrls.add(x.url);
      sources.push({label:'مشاهدة الإعلان على '+(x.source||'المصدر'), url:x.url});
    }
  });
  // لو مفيش رابط إعلان مباشر محفوظ (بيانات قديمة قبل ما نبدأ نسجّل روابط)، بس عارفين اسم الموقع،
  // نديله رابط عام للموقع نفسه بدل ما الزرار يختفي خالص من غير أي تفسير للمستخدم
  const namedNoUrl = new Set();
  tagged.forEach(x=>{ if(!x.url && x.source && SOURCE_HOME[x.source]) namedNoUrl.add(x.source); });
  namedNoUrl.forEach(s=>{
    const home = SOURCE_HOME[s];
    if(!seenUrls.has(home)){ seenUrls.add(home); sources.push({label: 'مشاهدة إعلانات '+s+' (بحث عام)', url: home}); }
  });
  // تاريخ أحدث بيانات في العينة (لو الإعلانات فيها تاريخ جمع/تحقق مسجَّل)
  const dates = tagged.map(x=>x.date).filter(Boolean).sort();
  const latestDate = dates.length ? dates[dates.length-1] : null;

  return {min, max, median, n, kmRange, tierStats, trimStats, sources, latestDate};
}
function formatArabicDate(iso){
  const parts = (iso||'').split('-').map(Number);
  if(parts.length<3) return iso;
  const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  return `${parts[2]} ${months[parts[1]-1]} ${parts[0]}`;
}
const TIER_LABELS = {excellent:'دهان فابريكا بالكامل', fair:'دهان فابريكا جزئي؛ فيها ملاحظات (رش/تغيير)', attention:'فيها ملاحظات دهان (رش/تغيير/غيره)', unknown:'حالة الدهان غير مذكورة بالإعلان'};

const PRICE_STEPS = [
  {key:'model', ask:'الموديل والماركة ايه؟ (مثلاً كورولا، النترا، سيراتو…)'},
  {key:'year',  ask:'سنة الصنع كام؟'}
];
function startPriceFlow(){
  flow = {type:'price', step:0, data:{}};
  return PRICE_STEPS[0].ask;
}
// كتالوج بالموديلات المعروفة كلها — حتى اللي لسه معندهاش سعر موثّق (زي لوجان وفوكس وبيجو 301)
// عشان النظام "يعرفها" ويقول بصراحة "معنديش بيانات" بدل ما يعتبرها كلام مش مفهوم خالص
const KNOWN_MODELS = ['كورولا','سبورتاج','النترا','النترا hd','الانترا hd','elantra hd','hyundai elantra hd','النترا ad','الانترا ad','elantra ad','hyundai elantra ad','صني','اوبترا','سيراتو','mg5','ام جي 5','لوجان','اكسنت','تيجو','تيجو 3','tiggo 3','شيري تيجو 3','فوكس','بيجو 301','توسان','قشقاي','بيكانتو','كريتا','تيبو','mg zs','ام جي zs','داستر','رينيجيد','جراند شيروكي','شيروكي','grand cherokee','سنترا','ليون','أريزو','اريزو','إليزيه','اليزيه','سول','سيلتوس','mg hs','ام جي hs','mg6','mg 6','ام جي 6','mg rx5','ام جي rx5','اكسباندر','xpander','ايدو','eado','ايدو بلس','ياريس','كابتيفا','سورينتو','كارنيفال','إرتيجا','ارتيجا','فورتشنر','سونج بلس','song plus','اكس تريل','xtrail','x-trail','أفيو','افيو','راف فور','rav4','كامري','camry','فيرنا','verna','سويفت','swift','js3','جاك js3','3008','بيجو 3008','5008','بيجو 5008','peugeot 5008','تيجوان','tiguan','أوكتافيا','اوكتافيا','octavia','كودياك','kodiaq','سكودا كودياك','skoda kodiaq','سيفيك','civic','جولين','jolion','هافال جولين','x70 plus','جيتور x70','x70','f3','byd f3','كادجار','فلونس','ميجان','سانديرو','sandero','انسجنيا','اوبل انسجنيا','لانسر','h6','h7','v7','أكتيون','اكتيون','actyon','داشينج','dashing','جيتور داشينج','jetour dashing','تيفولي','tivoli','سانج يونج تيفولي','ssangyong tivoli'];
// تطابيق لأسماء بديلة بترجع لنفس مفتاح البيانات الأساسي (مهم للموديلات اللي اسمها رقم/حرف قصير زي "MG6" عشان محدش يتلخبط مع سنين تانية)
const MODEL_ALIASES = {'sandero':'سانديرو', 'ام جي 5':'mg5', 'mg 5':'mg5', 'ام جي 6':'MG6', 'mg 6':'MG6', 'mg6':'MG6', 'ام جي hs':'MG HS', 'mg hs':'MG HS', 'ام جي rx5':'MG RX5', 'mg rx5':'MG RX5', 'xpander':'اكسباندر', 'eado':'ايدو', 'ايدو بلس':'ايدو', 'شيروكي':'جراند شيروكي', 'grand cherokee':'جراند شيروكي', 'x70 plus':'X70 Plus', 'جيتور x70':'X70 Plus', 'x70':'X70 Plus', 'f3':'F3', 'byd f3':'F3', 'اوبل انسجنيا':'انسجنيا', 'h6':'H6', 'h7':'H7', 'v7':'V7', 'اكتيون':'أكتيون', 'actyon':'أكتيون', 'النترا hd':'النترا HD', 'الانترا hd':'النترا HD', 'elantra hd':'النترا HD', 'hyundai elantra hd':'النترا HD', 'النترا ad':'النترا AD', 'الانترا ad':'النترا AD', 'elantra ad':'النترا AD', 'hyundai elantra ad':'النترا AD', 'tiggo 3':'تيجو 3', 'شيري تيجو 3':'تيجو 3', 'بيجو 5008':'5008', 'peugeot 5008':'5008', 'kodiaq':'كودياك', 'سكودا كودياك':'كودياك', 'skoda kodiaq':'كودياك', 'dashing':'داشينج', 'جيتور داشينج':'داشينج', 'jetour dashing':'داشينج', 'tivoli':'تيفولي', 'سانج يونج تيفولي':'تيفولي', 'ssangyong tivoli':'تيفولي'};
// ماركات حقيقية شائعة في السوق المصري بس لسه مش من ضمن الموديلات اللي بنجمع بيانات حقيقية ليها —
// عشان الرد يبقى صادق ومحدد ("عارف الماركة، بس مش متابعها") بدل رد عام "مش فاهم قصدك"
const UNTRACKED_BRANDS = ['مرسيدس','بي ام دبليو','بي إم دبليو','سانج يونج','جيلي','ميني كوبر','كايي','ديبال','ام جي جي تي'];
// خريطة ماركة → موديلاتها المتابعة عندنا. لو حد كتب اسم الماركة بس من غير موديل محدد (زي "عايز تويوتا" أو "عندك كيا ايه؟")
// نقترحله الموديلات المتاحة بدل رد عام "مش فاهم قصدك"
const BRAND_MODELS = {
  'تويوتا': ['كورولا','ياريس','فورتشنر','راف فور','كامري'],
  'كيا': ['سبورتاج','سيراتو','بيكانتو','سيلتوس','سورينتو','كارنيفال','سول'],
  'ام جي': ['MG5','MG ZS','MG HS','MG6','MG RX5'],
  'هيونداي': ['إلنترا','إلنترا HD','إلنترا AD','توسان','كريتا','فيرنا','اكسنت'],
  'نيسان': ['صني','قشقاي','سنترا','إكس تريل'],
  'شيفروليه': ['أوبترا','كابتيفا','أفيو'],
  'شيري': ['تيجو 7','تيجو 3','أريزو 5'],
  'سوزوكي': ['إرتيجا','سويفت'],
  'رينو': ['داستر','لوجان','كادجار','فلونس','ميجان','سانديرو'],
  'فيات': ['تيبو'],
  'سيات': ['ليون'],
  'سيتروين': ['إليزيه'],
  'جيب': ['رينيجيد','جراند شيروكي'],
  'ميتسوبيشي': ['إكسباندر','لانسر'],
  'شانجان': ['إيدو'],
  'فورد': ['فوكس'],
  'بيجو': ['بيجو 301','3008','5008','بيجو 508'],
  'جاك': ['JS3'],
  'فولكس فاجن': ['تيجوان','تايرون'],
  'سكودا': ['أوكتافيا','كودياك'],
  'هوندا': ['سيفيك'],
  'جريت وول': ['جولين','H6','H7','V7'],
  'هافال': ['جولين','H6','H7','V7'],
  'كي جي ام': ['أكتيون'],
  'سانج يونج': ['أكتيون','تيفولي'],
  'بي واي دي': ['سونج بلس','F3'],
  'جيتور': ['X70 Plus','داشينج'],
  'أوبل': ['انسجنيا'],
};
function findBrandOnly(text){
  const n = normalize(text);
  for(const b in BRAND_MODELS){ if(wordMatch(n, normalize(b))) return b; }
  return null;
}
function findUntrackedBrand(text){
  const n = normalize(text);
  for(const b of UNTRACKED_BRANDS){ if(wordMatch(n, normalize(b))) return b; }
  return null;
}
// يلاقي اسم الماركة اللي بتتبع منها موديل معيّن (زي "تويوتا" لـ"كورولا")، عشان نقدر نبني عنوان كامل
// فوق كل كارت إعلان (زي "تويوتا كورولا 2022")، مش بس اسم الموديل لوحده من غير ماركة
function brandOfModel(model){
  for(const b in BRAND_MODELS){ if(BRAND_MODELS[b].includes(model)) return b; }
  const nm = normalize(model);
  for(const b in BRAND_MODELS){ if(BRAND_MODELS[b].some(d=>normalize(d) === nm || (findKnownModel(d) || d) === model)) return b; }
  return null;
}

// المفتاح الرسمي للموديل: لو فيه مفتاح في البيانات (REAL_LISTINGS) اسمه بعد التطبيع زي الاسم ده، نرجّعه هو (أريزو/اريزو = نفس الموديل)
let CANON_MODEL_MAP = null;
function canonModel(name){
  if(!CANON_MODEL_MAP || CANON_MODEL_MAP._n !== Object.keys(REAL_LISTINGS).length){
    CANON_MODEL_MAP = {_n: Object.keys(REAL_LISTINGS).length};
    [Object.keys(BASE_PRICES), KNOWN_MODELS.map(k=>MODEL_ALIASES[k] || k), Object.keys(REAL_LISTINGS)].forEach(list=>{ list.forEach(k=>{ CANON_MODEL_MAP[normalize(k)] = k; }); });   // الأخيرة (REAL_LISTINGS) بتكسب
  }
  return CANON_MODEL_MAP[normalize(name)] || name;
}
// كلمات الماركات (شيري، تويوتا...) مش موديلات: مانسمحش للمطابقة التقريبية تلصقها بموديل (شيري ≠ شيروكي)
let BRAND_WORD_SET = null;
function isBrandWord(w){
  if(!BRAND_WORD_SET){
    BRAND_WORD_SET = new Set();
    const add = (b)=>{ const nb = normalize(b); BRAND_WORD_SET.add(nb); nb.split(/\s+/).forEach(x=>{ if(x.length >= 3) BRAND_WORD_SET.add(x); }); };
    Object.keys(BRAND_MODELS).forEach(add);
    UNTRACKED_BRANDS.forEach(add);
    ['رينول','رينولت','وينو','شيفرليه','هيوندا','مرسديس','تيوتا','بيام'].forEach(add);
  }
  const nw = normalize(w).replace(/^(?:ال|وال|بال|لل)(?=.{3,})/, '');
  return BRAND_WORD_SET.has(normalize(w)) || BRAND_WORD_SET.has(nw);
}

function findKnownModel(text){
  const n = normalize(text).replace(/(?:^|\s)(?:ال)?(?:مليون|مليونين|مليار)\S*/g, ' ');   // "1.2 مليون" مش موديل "ليون"
  for(const key in REAL_LISTINGS){ if(n.includes(normalize(key))) return key; }
  for(const key in BASE_PRICES){ if(n.includes(normalize(key))) return canonModel(key); }
  for(const key of KNOWN_MODELS){ if(n.includes(normalize(key))) return canonModel(MODEL_ALIASES[key] || key); }
  // مفيش تطابق مباشر — نجرّب تشابه تقريبي يتحمّل غلطة إملائية أو اتنين (زي "سيراتوو" أو "كورولاا").
  // بعد ما زاد عدد الموديلات (30+ دلوقتي)، بقى فيه احتمال تصادم بين اسمين متقاربين (زي "تيبو" و"تيجو" — بعدهم حرف واحد بس).
  // عشان كده مبنرجعش أول تطابق تقريبي بالصدفة؛ بنحسب أقرب تطابق فعليًا (أقل مسافة تحرير نسبيًا لطول الكلمة) من كل الاحتمالات.
  const allKeys = Array.from(new Set([...Object.keys(REAL_LISTINGS), ...Object.keys(BASE_PRICES), ...KNOWN_MODELS]));
  const words = n.split(/\s+/).filter(w=>w.length>=3 && !isBrandWord(w) && !/^\d+$/.test(w));   // الأرقام مش بتتطابق تقريبيًا (300 ≠ 3008)
  let bestKey = null, bestDist = Infinity;
  for(const key of allKeys){
    const nk = normalize(key);
    for(const w of words){
      if(!fuzzyMatches(w, key)) continue;
      const d = editDistance(w, nk) / Math.max(w.length, nk.length); // نسبي لطول الكلمة عشان مقارنة عادلة بين أسماء مختلفة الطول
      if(d < bestDist){ bestDist = d; bestKey = key; }
    }
  }
  return bestKey ? canonModel(MODEL_ALIASES[bestKey] || bestKey) : null;
}
// بيرجع كل الموديلات المذكورة في نفس الرسالة (مش أول واحد بس زي findKnownModel) — أساس فهم
// أسئلة المقارنة ("كورولا 2022 ولا سيراتو 2022 ايه احسن؟") من غير ما نحتاج المستخدم يسأل عن كل موديل لوحده
function findAllKnownModels(text){
  const n = normalize(text).replace(/(?:^|\s)(?:ال)?(?:مليون|مليونين|مليار)\S*/g, ' ');
  const raw = []; // كل التطابقات الخام قبل الفلترة: {key, resolved, pos, len}
  const consider = (key) => {
    const nk = normalize(key);
    const pos = n.indexOf(nk);
    if(pos < 0) return;
    raw.push({resolved: canonModel(MODEL_ALIASES[key] || key), pos, len: nk.length});
  };
  for(const key in REAL_LISTINGS) consider(key);
  for(const key in BASE_PRICES) consider(key);
  for(const key of KNOWN_MODELS) consider(key);

  // امسح أي تطابق "فرعي" وقع بالكامل جوه تطابق أطول بيغطي نفس المكان في النص (زي "النترا" جوه
  // "النترا AD" أو "النترا HD") — من غيره هيتفهم غلط إنهم موديلين مختلفين اتقالوا في نفس الجملة
  // ويشغّل مقارنة مش مقصودة
  const filtered = raw.filter(a => !raw.some(b => b!==a && b.pos<=a.pos && (b.pos+b.len)>=(a.pos+a.len) && b.len>a.len));

  const found = [];
  for(const m of filtered){ if(!found.some(f=>f.model===m.resolved)) found.push({model:m.resolved, pos:m.pos}); }
  return found.sort((a,b)=>a.pos-b.pos).map(f=>f.model);
}
function extractYear(text){
  const n = normalize(text);
  // ردود لفظية شائعة بدل رقم صريح — لو حد قال "زيرو" أو "جديدة" أو "حديثة" أو "احدث سنة"،
  // ده معناه عايز أحدث سنة موجودة (عمليًا سنة النهاردة)، مش إنه هيفضل يتجاهل السؤال ونلف في حلقة بلا نهاية
  if(n.includes('زيرو') || n.includes('صفر') || n.includes('جديد') || n.includes('حديث') || n.includes('احدث')) return new Date().getFullYear();
  const m = (text||'').match(/(19|20)\d{2}/);
  if(m) return parseInt(m[0]);
  // دعم الصيغة المختصرة اللي الناس بتستخدمها فعليًا زي "كورولا 22" يعني موديل 2022
  const m2 = (text||'').match(/\b(\d{2})\b/);
  if(m2){
    const yy = parseInt(m2[1]);
    if(yy <= 30) return 2000 + yy; // مدى منطقي لموديلات حديثة (٢٠٠٠-٢٠٣٠)
    if(yy >= 90) return 1900 + yy; // لو حد كتب "٩٥" مثلاً لموديل قديم
  }
  return null;
}
// كشف مباشر: لو حد كتب "كيا سيراتو 2015" في رسالة واحدة، افهم قصده ورد فورًا بالتفصيل الكامل من غير أي سؤال إضافي
function tryDirectPriceQuery(text){
  const model = findKnownModel(text);
  const year = extractYear(text);
  const km = extractKm(text);
  // موديل اتلقط بالتقريب بس (مش مكتوب فعلًا) جوه جملة طويلة من غير أي كلمة سعر = غالبًا كلام تاني خالص،
  // فمندخلوش في فلو الأسعار بالغلط (زي "هو انتوا بتشتغلوا ازاي" اللي كانت بتتفهم "النترا")
  if(model && findAllKnownModels(text).length === 0){
    const nn = normalize(text);
    if(nn.split(/\s+/).filter(Boolean).length > 3 && !/سعر|بكام|كام|اسعار|قيمه|يستاهل/.test(nn)) return null;
  }
  if(model && year){
    pendingYear = null; // اتحددت السنة صريح في نفس الرسالة، مفيش داعي لأي سنة معلّقة من قبل
    return buildPriceAnswer(model, year, km);
  }
  if(model && !year){
    // لو كان فيه سنة اتقالت قبل كده (مثلاً في رسالة "شيفروليه 2022" قبل ما نعرف الموديل بالظبط)،
    // نستخدمها على طول من غير ما نسأل تاني
    if(pendingYear){
      const y = pendingYear;
      pendingYear = null;
      return buildPriceAnswer(model, y, km);
    }
    flow = {type:'price', step:1, data:{model, km}};
    return `تمام، ${model}. ` + PRICE_STEPS[1].ask + agentYearsHint(model);
  }
  return null;
}
// يعرض كل إعلان حقيقي لوحده كارت مستقل (مش مجمّع في فئات) — أوضح للمستخدم إنه شايف إعلانات فعلية
// وليها روابط حقيقية، مش تصنيف آلي مجمّع بيضيّع تفاصيل كل إعلان على حدة

// ---- حالة الدهان "زي ما هي في الإعلان": بنطلّع الجزء اللي بيتكلم عن الدهان/الفابريكا من الملاحظة بنصه،
// وبنختصره بس لو طويل من غير داعي. لو الإعلان ماتكلمش عن الدهان خالص بنرجع null.
function agentHasPaintWord(n){
  if(/كسر\s+زيرو|بدون\s+(?:اي\s+)?(?:رش|دهان)|مفيش\s+(?:رش|دهان)|مفيهاش\s+(?:رش|دهان)/.test(n)) return true;
  return n.split(/\s+/).some(w=>{
    // "رش" كلمة قصيرة: مانشيلش منها حرف الواو (عشان "ورشة" مش "و + رشة")، وبنقبل بس ال/ب/ل قدامها
    const short = w.replace(/^(?:وال|بال|ال|ب|ل)(?=.{2,})/, '');
    if(short === 'رش' || short === 'رشه' || short === 'رشات' || short === 'رشتين') return true;
    const stem = w.replace(/^(?:وال|بال|ال|و|ب|ل)(?=.{2,})/, '');
    return stem.startsWith('فابريك') || stem.startsWith('فبريك') || stem.startsWith('مرشوش') || stem.startsWith('دهان') || stem.startsWith('مدهون') || stem.startsWith('صبغ') || stem.startsWith('طلاء') || stem.startsWith('بوه') || stem.startsWith('بوي') || w === 'ورش';
  });
}
function shortenPhrase(txt, max){
  txt = String(txt).replace(/\s+/g, ' ').replace(/^[\s،,:؛\-–]+|[\s،,:؛\-–]+$/g, '');
  if(txt.length <= max) return txt;
  const cut = txt.slice(0, max - 1);
  const sp = Math.max(cut.lastIndexOf(' '), cut.lastIndexOf('،'));
  return (sp > max * 0.55 ? cut.slice(0, sp) : cut).replace(/[\s،,]+$/, '') + '…';
}
function paintPhrase(note, max){
  max = max || 64;
  const raw = String(note || '').trim();
  if(!raw) return null;
  const segs = raw.split(/[؛;\n|•]+/).map(s=>s.trim()).filter(Boolean);
  let hits = segs.filter(s=>agentHasPaintWord(normalize(s)));
  if(!hits.length) hits = segs.filter(s=>/حادث|حوادث|خبط|لحام|ساقط|تعديل|ضرب/.test(normalize(s)));
  if(!hits.length) return null;
  // جملة طويلة فيها كلام تاني: ناخد بس الأجزاء اللي فيها كلمة الدهان
  hits = hits.map(s=>{
    // لو الجزء فيه فواصل وكلام تاني (صيانة، رخصة...) نسيب بس الأجزاء اللي بتتكلم عن الدهان
    const parts = s.split(/\s*[،,]\s*/).filter(Boolean);
    if(parts.length < 2) return s;
    const sel = parts.filter(p=>agentHasPaintWord(normalize(p)));
    return sel.length ? sel.join('، ') : s;
  });
  return shortenPhrase(hits.slice(0, 2).join('، '), max);
}


// ترتيب إعلانات أي رد من الأرخص للأغلى (إلا لو الرد نفسه طلب ترتيب تاني صراحة، زي "أقل كيلومترات")
function sortListingsAscending(content){
  if(!content || typeof content !== 'object' || !Array.isArray(content.card) || content.keepOrder) return content;
  const pos = [], items = [];
  content.card.forEach((c, i)=>{ if(c && c.listing){ pos.push(i); items.push(c); } });
  if(items.length < 2) return content;
  const val = (c)=> c.priceNum != null ? c.priceNum : (Number(toWesternDigits(String(c.price || '')).replace(/[^\d]/g, '')) || 0);
  const sorted = [...items].sort((a, b)=>val(a) - val(b));
  pos.forEach((p, k)=>{ content.card[p] = sorted[k]; });
  items.forEach(c=>{ c.cheapest = false; });
  sorted[0].cheapest = true;
  return content;
}

function buildListingRows(listings, model, year){
  const tagged = listings.map(x => ({...x, tier: classifyCondition(x.note)}));
  const sorted = [...tagged].sort((a,b)=>a.price-b.price);
  const brand = model ? brandOfModel(model) : null;

  return sorted.map((x, idx) => {
    const flags = [];
    if(isNegotiable(x.note)) flags.push({label:'قابل للتفاوض', kind:'negotiable'});
    if(isFirmPrice(x.note)) flags.push({label:'سعر نهائي', kind:'firm'});

    // رابط الإعلان نفسه لو محفوظ، وإلا رابط الموقع العام كبديل عشان الزرار/الرابط ميختفيش خالص
    let source = null;
    if(x.url){ source = {label:'مشاهدة الإعلان على '+(x.source||'المصدر'), url:x.url}; }
    else if(x.source && SOURCE_HOME[x.source]){ source = {label:'مشاهدة إعلانات '+(x.source||'المصدر')+' (بحث عام)', url:SOURCE_HOME[x.source]}; }

    // خانة الحالة بتركّز على حالة الدهان تحديدًا بس (فابريكا بالكامل / دهان جزئي / فيها ملاحظات) —
    // الفئة والرخصة/المرور بقوا خانتين مستقلتين لوحدهم، بدل ما يتزنقوا جوه نص خانة الحالة
    const category = extractCategoryFromNote(x.note);
    const license = extractLicenseFromNote(x.note);
    // عنوان فوق كل كارت (زي "تويوتا كورولا 2022 الفئة الثالثة") — بيجمع الماركة والموديل والسنة،
    // وبيضيف اسم الفئة في الآخر لو مذكور عشان يبان العنوان مميز عن باقي الإعلانات في نفس الكارت
    const title = [brand, model, year, category].filter(Boolean).join(' ');
    return {
      listing: true,
      tier: x.tier,
      title,
      km: x.km!=null ? fmt(x.km)+' كم' : 'غير محدد',
      condition: paintPhrase(x.note) || (x.tier === 'unknown' ? 'الدهان غير مذكور' : TIER_LABELS[x.tier]),
      category: category || 'الفئة غير مذكورة',
      priceNum: x.price,
      kmNum: x.km != null ? x.km : null,
      categoryRaw: category || '',
      sourceName: x.source || '',
      license: license || 'غير مذكورة',
      price: fmt(x.price)+' ج.م',
      flags,
      cheapest: idx===0 && sorted.length>1,
      source
    };
  });
}
// يحسب "أفضل قيمة مقابل السعر" من عينة إعلانات حقيقية — مش أرخص سعر بالضرورة، لكن أفضل توازن بين
// السعر والكيلومترات والحالة. مقصود يكون اقتراح مبدئي يساعدك تبدأ بيه، مش قرار نهائي بديل عن معاينتك بنفسك.
function recommendBest(listings){
  const tagged = listings.map(x => ({...x, tier: classifyCondition(x.note)}));
  const prices = tagged.map(x=>x.price);
  const kms = tagged.map(x=>x.km).filter(k=>k!=null);
  const minP = Math.min(...prices), maxP = Math.max(...prices);
  const minK = kms.length ? Math.min(...kms) : null, maxK = kms.length ? Math.max(...kms) : null;
  const tierScore = {excellent:1, fair:0.6, unknown:0.4, attention:0.1};

  let best = null, bestScore = -Infinity;
  tagged.forEach(x=>{
    const priceScore = maxP===minP ? 0.5 : 1 - (x.price - minP)/(maxP - minP); // أرخص = أعلى نقاط
    const kmScore = (x.km==null || minK==null || maxK===minK) ? 0.5 : 1 - (x.km - minK)/(maxK - minK); // أقل كيلومترات = أعلى نقاط
    const condScore = tierScore[x.tier] ?? 0.4;
    const score = priceScore*0.35 + kmScore*0.3 + condScore*0.35;
    if(score > bestScore){ bestScore = score; best = x; }
  });
  if(!best) return null;

  const reasons = [];
  if(best.price <= minP*1.03) reasons.push('من أرخص الأسعار في العينة');
  if(best.km!=null && minK!=null && best.km <= minK*1.15) reasons.push('كيلومترات قليلة نسبيًا');
  if(best.tier==='excellent') reasons.push('حالة سليمة/فابريكة حسب النص');
  if(!reasons.length) reasons.push('أفضل توازن عام بين السعر والكيلومترات والحالة في العينة');

  return {best, reasons};
}
// سؤال متابعة غامض بعد ما عرضنا موديلات ماركة (زي "اكتر حاجة عندك ايه" أو "ايه ارخص واحدة فيهم")
// — المستخدم مش بيسمّي موديل، فبنستخدم آخر قائمة موديلات ماركة اتعرضت ونقارن بالسعر الرسمي (زيرو) بينهم
function handleBrandExtremeQuestion(text){
  if(!lastBrandModels || !lastBrandModels.length) return null;
  const n = normalize(text);
  const wantsMost = /اكتر حاجه|اكثر حاجه|اغلى|الاعلى سعر|اعلى سعر/.test(n);
  const wantsLeast = /ارخص|اقل سعر|الاقل سعر/.test(n);
  if(!wantsMost && !wantsLeast) return null;
  const priced = lastBrandModels
    .map(m => ({model:m, price:baseOf(m), verified:baseIsVerified(m)}))
    .filter(x => x.price != null);
  if(!priced.length){
    return `معنديش أسعار رسمية موثّقة لأي موديل من موديلات ${lastBrand} أقارن بيها لسه.`;
  }
  priced.sort((a,b) => wantsMost ? b.price-a.price : a.price-b.price);
  const top = priced[0];
  const label = wantsMost ? 'أغلى' : 'أرخص';
  return `${label} موديل عندي من ${lastBrand} بالسعر الرسمي الحالي (وهو جديد) هو ${top.model}، بحوالي ${fmt(top.price)} ج.م${top.verified?' ✓ موثّق':' — غير موثّق بمصدر حديث'}. لو عايز سعره مستعمل، قولّي سنة الصنع.`;
}
function buildPriceAnswer(model, year, km){
  lastModel = model; lastYear = year; // نفتكرها للسؤال الجاي لو كان متابعة سريعة زي "طيب لو 2026"

  // سنة أبعد من موديل السنة الجاية (يعني فرق سنتين أو أكتر) — دي فعلًا لسه ما نزلتش السوق ولا حتى بسعر زيرو.
  // موديل السنة الجاية نفسه (nowYear+1) عادي يتباع في مصر قبل نهاية السنة الحالية، فمينفعش نرفضه زي سنة بعيدة فعلاً.
  const nowYear = new Date().getFullYear();
  if(year && year > nowYear + 1){
    return `موديل ${year} لسه ما نزلش السوق المصري (إحنا في ${nowYear})، فمفيش بيانات سعر ليه خالص لسه. جرّب سنة موجودة فعليًا في السوق دلوقتي.`;
  }

  const rawListings = REAL_LISTINGS[model] && REAL_LISTINGS[model][year];
  const listings = getFreshListings(model, year);
  // فيه إعلانات فعلية لنفس الموديل والسنة، بس كلها عدّى عليها أكتر من 60 يوم — نقول كده صراحة
  // بدل ما نتصرف وكأن مفيش بيانات خالص (ده مختلف عن "معنديش بيانات" اللي بيوديك لسعر تقديري عام)
  if(rawListings && rawListings.length && (!listings || !listings.length)){
    return `عندي ${rawListings.length} إعلان لـ ${model} موديل ${year}، بس كلهم عدّى عليهم أكتر من 60 يوم، فمش هعتمد عليهم كسعر دلوقتي (ممكن يبقوا اتباعوا أو السعر يبقى اتغيّر). قولّي وهسجّل طلب تحديث للموديل ده، أو جرّب سنة قريبة.`;
  }
  if(listings && listings.length){
    const a = analyzeListings(listings);
    const listingRows = buildListingRows(listings, model, year);

    // لو المستخدم ذكر كيلومترات فعلية، نضيف صف مقارنة إضافي بأقرب إعلانات في نفس مدى الكيلومترات
    let kmRow = null, kmNote = '';
    if(km){
      const withKm = listings.filter(l=>l.km!=null);
      if(withKm.length>=2){
        const sorted = [...withKm].sort((x,y)=>Math.abs(x.km-km)-Math.abs(y.km-km));
        const nearest = sorted.slice(0, Math.min(3, sorted.length));
        const nearAvg = nearest.reduce((s,l)=>s+l.price,0)/nearest.length;
        kmRow = ['أقرب سعر لعربيات بنفس كيلومتراتك تقريبًا ('+fmt(km)+' كم)', fmt(nearAvg)+' ج.م'];
        kmNote = ` بما إنك قلت الكيلومترات حوالي ${fmt(km)}، أقرب ${nearest.length} إعلان في العينة بنفس المدى متوسطهم ${fmt(nearAvg)} ج.م.`;
      }
    }

    const smallOverall = a.n <= 3 ? ` العينة الإجمالية لسه صغيرة (${a.n} إعلان)، فخد الأرقام دي كمؤشر عام.` : '';
    const freshness = a.latestDate ? `أحدث بيانات في الإعلانات بتاريخ ${formatArabicDate(a.latestDate)}` : null;

    // بند "النطاق" ده أول حاجة تتعرض في الكارت — سعر وعدادات الإعلانات المعروضة كلها في نظرة واحدة سريعة،
    // قبل ما ننزل لتفاصيل كل إعلان لوحده
    const rangeHero = {
      rangeHero: true,
      priceLabel: 'رينج الأسعار في الإعلانات المعروضة',
      priceValue: ltrRange(fmt(a.min), fmt(a.max)) + ' ج.م',
      kmLabel: 'رينج العدادات في نفس الإعلانات',
      kmValue: a.kmRange ? (ltrRange(fmt(a.kmRange[0]), fmt(a.kmRange[1])) + ' كم') : 'غير محددة بالإعلانات',
      min: a.min, max: a.max, kmRange: a.kmRange || null
    };

    return {
      meta: {model, year, brand: brandOfModel(model), n: a.n},
      text: `لقيت ${a.n} إعلان حقيقي لـ ${model} موديل ${year}:`,
      card:[
        rangeHero,
        ...listingRows,
        ...(kmRow ? [kmRow] : []),
      ],
      freshness,
      sources: a.sources.length ? a.sources : undefined,
      note: kmNote + smallOverall + ' دي أسعار عرض من إعلانات حقيقية (مش أسعار بيع نهائية)، قولّي "انصحني بإيه" لو عايز رأيي في أفضل قيمة من العينة دي.'
    };
  }

  const base = baseOf(model);
  const verified = baseIsVerified(model);
  const currentYear = new Date().getFullYear();
  const age = Math.max(currentYear - (year||currentYear), 0);

  // مفيش أي مرجع سعر خالص للموديل ده لنفس السنة المطلوبة — أصدق رد هو إني أقول كده صراحة بدل ما أخترع رقم
  if(base==null){
    // لو عندنا بيانات حقيقية لسنين تانية من نفس الموديل، الرد لازم يعكس كده — مينفعش نقول "معنديش أي بيانات خالص"
    // وكأن الموديل مجهول تمامًا، مع إننا فعليًا عندنا بيانات حقيقية عنه لسنين تانية
    const otherYears = REAL_LISTINGS[model] ? Object.keys(REAL_LISTINGS[model]).map(Number).sort((a,b)=>a-b) : [];
    if(otherYears.length){
      return `معنديش بيانات لـ ${model} موديل ${year} تحديدًا، بس عندي بيانات حقيقية لنفس الموديل في سنين تانية: ${otherYears.join('، ')}. جرّب واحدة منهم، أو قولّي وهسجل طلب بحث لسنة ${year}.`;
    }
    return `مش عندي أي بيانات لـ "${model}" لسه، فمش هخمّن رقم غلط. جرّب موديل عندي بيانات حقيقية له زي كورولا 2015 أو سيراتو 2015، أو قولّي وهسجّله كطلب بحث قادم.`;
  }

  // فيه سعر زيرو بس السيارة قديمة جدًا (فجوة زمنية كبيرة) — الفورمولا هنا غير موثوقة، أقول كده بصراحة
  if(age > 6){
    return {
      text: `اللي عندي لـ ${model} هو السعر الرسمي الحالي وهي جديدة بس — ${fmt(base)} ج.م${verified?` (${BASE_PRICES[model].source}, ${BASE_PRICES[model].date})`:''}. لسيارة عمرها ${age} سنة، أي حساب إهلاك بسيط هيكون غير دقيق، لأن السيارات بتتغير جيل كامل وتصميم وسعر مش بخطوة ثابتة كل سنة.`,
      note:'بصراحة، أفضل حاجة دلوقتي إنك تشوف إعلانات فعلية على هتلاقي أو دوبيزل لنفس السنة بدل ما تعتمد على تقدير حسابي مني. أنا هسجّل طلبك وهضيف بيانات حقيقية لـ' + ` ${model} ${year} في أقرب تحديث.`
    };
  }

  // موديل السنة الحالية أو اللي قبلها — دي أصلًا مش "سيارة مستعملة ناقصها بيانات"، دي عربية جديدة عمليًا.
  // غياب سوق مستعمل ليها طبيعي جدًا مش نقص، فالرسالة لازم تعكس كده بدل ما تتكلم عن "غياب بيانات مستعملة"
  if(age <= 1){
    return {
      text: `معنديش إعلانات مستعملة حديثة لـ ${model} موديل ${year} دلوقتي. (موديل ${year} ممكن يتباع مستعمل كمان، بس مش متجمّع عندي.) ${agentYearsHint(model).replace(/^\n/, '')} السعر الرسمي الحالي للجديدة كمرجع:`,
      card:[
        {headline:true, label:'السعر الرسمي الحالي (جديدة)', value: fmt(base)+' ج.م' + (verified?' ✓ موثّق':' — غير موثّق بمصدر')},
      ],
      note: verified
        ? `المصدر: ${BASE_PRICES[model].source}، ${BASE_PRICES[model].date}. لو لقيت عربية "مستعملة" بنفس الموديل والسنة دي بسعر أقل بكتير من الرقم ده، يبقى محتاج تتأكد من سبب الفرق (كسر زيرو حقيقي، فئة أقل، أو حاجة في السيارة نفسها).`
        : '⚠️ ده رقم غير موثّق بمصدر رسمي حديث — خده كتقريب بعيد مش أكتر.'
    };
  }

  let value = base * Math.pow(0.90, Math.min(age,1));
  if(age>1) value = value * Math.pow(0.93, age-1);
  const low = value*0.90, high = value*1.10; // نطاق أوسع شوية لتغطية اختلاف الفئة والحالة من غير سؤال المستخدم عنهم
  return {
    text: `مفيش لسه إعلانات مستعملة حقيقية مجمّعة لـ ${model} موديل ${year}، فده تقدير مبني على السعر الرسمي الحالي${verified?` (${BASE_PRICES[model].source}, ${BASE_PRICES[model].date})`:''} مع معادلة إهلاك تقريبية (النطاق واسع عمدًا لأنه مش مبني على فئات أو حالات حقيقية):`,
    card:[
      ['السعر الأساسي المرجعي (جديدة)', fmt(base)+' ج.م' + (verified?' ✓ موثّق':' — غير موثّق بمصدر')],
      ['عمر السيارة', age+' سنة'],
      {headline:true, label:'نطاق السعر التقريبي (كل الفئات والحالات)', value: ltrRange(fmt(low), fmt(high))+' ج.م'},
    ],
    note: verified
      ? '⚠️ ده تقدير حسابي، دقته أقل من الموديلات اللي عندها إعلانات مستعملة حقيقية زي كورولا وسيراتو 2015 — بس على الأقل السعر الأساسي هنا موثّق من مصدر رسمي.'
      : '⚠️ ده تقدير حسابي من رقم أساسي غير موثّق بمصدر حقيقي حديث — خده كتقريب بعيد جدًا مش أكتر، لحد ما أجيب بيانات فعلية للموديل ده.'
  };
}
function extractCondition(text){
  const n = normalize(text);
  if(n.includes('ممتاز')) return 'excellent';
  if(n.includes('متوسط')) return 'fair';
  if(n.includes('جيد')) return 'good';
  return null;
}
// يحاول يلقط رقم كيلومترات من كلام حر ("ماشية 150 الف" أو "120000 كم" أو "120,000 كم" أو "80k") — مش سؤال إجباري، بس بيتلقط لو المستخدم ذكره من نفسه
function extractKm(text){
  // فاصلة الآلاف ("120,000 كم") كانت بتكسر مطابقة الأرقام لأنها بتقطع سلسلة الأرقام المتصلة
  const n = normalize(text).replace(/(\d),(\d{3})/g, '$1$2');
  // لازم negative lookahead بعد "الف"/"كم" يمنع الكلمة من إنها تكون بداية كلمة تانية أطول
  // (زي "الفئة" اللي بعد normalize بتبقى "الفيه" وتبدأ بنفس حروف "الف" — من غير الشرط ده كان
  // بيتفهم إنها "الف" (ألف/ثلاث أصفار) غلط ويطلع رقم كيلومترات وهمي من رقم سنة الموديل)
  let m = n.match(/(\d+)\s*(الف|ألف)(?![\u0621-\u064A])\s*(كم|كيلو)?/);
  if(m) return parseInt(m[1]) * 1000;
  m = n.match(/(\d{4,6})\s*(كم(?![\u0621-\u064A])|كيلومتر)/);
  if(m) return parseInt(m[1]);
  // اختصار إنجليزي شائع عند بعض الشباب ("80k" أو "80 k" يعني 80 ألف كيلومتر)
  m = n.match(/\b(\d{1,3})\s*k\b/);
  if(m) return parseInt(m[1]) * 1000;
  return null;
}
// يحاول يلقط ميزانية/سعر مستهدف من كلام حر ("سعر 600 الف"، "ميزانيتي 450000"، "في حدود 300 الف جنيه")
// — ده مختلف عن extractKm (كيلومترات) وextractYear (سنة)، ده رقم فلوس المستخدم عايز يشتري بيه
function extractBudget(text){
  const n = normalize(text).replace(/(\d),(\d{3})/g, '$1$2');
  // نفس تصحيح extractKm: منع "الف" من إنها تتقرا غلط جوه كلمة أطول زي "الفئة"
  let m = n.match(/(\d+(?:\.\d+)?)\s*(الف|ألف)(?![\u0621-\u064A])/);
  if(m) return parseFloat(m[1]) * 1000;
  // رقم صريح كبير (يعني اتكتب كامل من غير "الف") — بنشترط 5 خانات فأكتر عشان ما نلخبطش مع سنة موديل زي "2022"
  m = n.match(/\b(\d{5,8})\b/);
  if(m) return parseInt(m[1]);
  return null;
}
// سؤال "ايه انسب سيارة في سعر/ميزانية كذا؟" مختلف تمامًا عن سؤال "سعر موديل معيّن" — هنا المستخدم
// مش قاصد موديل بعينه، وعايز نقترحله من كل الموديلات اللي عندنا بيانات حقيقية عنها قريبة من رقمه
function isBudgetRecommendationQuery(text){
  const n = normalize(text);
  const wantsRecommendation = /انسب|افضل|احسن|توصيني|رشحلي|اقترح/.test(n);
  const mentionsCar = /سياره|عربيه|موديل/.test(n);
  return wantsRecommendation && mentionsCar && extractBudget(text) != null;
}
// بيدور في كل الموديلات والسنين المتاحة (مش موديل واحد بس) على إعلانات حقيقية قريبة من الميزانية،
// ولو مالقاش حاجة قريبة كفاية بيوسّع هامش البحث تلقائيًا بدل ما يرجع "مفيش نتائج" على طول
function findListingsNearBudget(budget, tolerance){
  const matches = [];
  for(const model in REAL_LISTINGS){
    for(const year in REAL_LISTINGS[model]){
      for(const l of getFreshListings(model, year) || []){
        if(Math.abs(l.price - budget) <= budget*tolerance){
          matches.push({...l, model, year:Number(year)});
        }
      }
    }
  }
  matches.sort((a,b)=>Math.abs(a.price-budget)-Math.abs(b.price-budget));
  return matches;
}
function buildBudgetAnswer(text){
  const budget = extractBudget(text);
  if(budget == null) return null;
  let tolerance = 0.15;
  let matches = findListingsNearBudget(budget, tolerance);
  if(!matches.length){ tolerance = 0.30; matches = findListingsNearBudget(budget, tolerance); }
  if(!matches.length){
    return `مالقيتش في العينة الحقيقية اللي عندي أي إعلان قريب من ${fmt(budget)} ج.م حتى بهامش أوسع. جرّب تقولّي موديل معيّن (زي كورولا أو بيكانتو) وهقولّك أقرب سنة تناسب الميزانية دي.`;
  }
  const top = matches.slice(0, 6);
  const card = top.map(l => [
    `${l.model} ${l.year}`,
    fmt(l.price)+' ج.م' + (l.km!=null ? ` — ${fmt(l.km)} كم` : '') + (l.source ? ` (${l.source})` : '')
  ]);
  const seenUrls = new Set(); const sources = [];
  top.forEach(l=>{ if(l.url && !seenUrls.has(l.url)){ seenUrls.add(l.url); sources.push({label:`${l.model} ${l.year} — ${l.source||'مصدر'}`, url:l.url}); } });
  return {
    text: `في حدود ${fmt(budget)} ج.م، دي أقرب ${top.length} إعلانات حقيقية عندي من موديلات مختلفة:`,
    card,
    sources: sources.length ? sources : undefined,
    note: (tolerance>0.15 ? `وسّعت هامش البحث شوية لأنه ما كانش فيه عدد كافي قريب جدًا من ${fmt(budget)} ج.م بالظبط. ` : '') + 'دي أسعار عرض من إعلانات حقيقية مش أسعار بيع نهائية. لو عايز تفاصيل أدق، قولّي موديل وسنة معيّنين من القايمة دي.'
  };
}
// سؤال "السعر ده كويس ولا لأ؟" — مختلف عن سؤال "سعر الموديل قد ايه؟" العادي، لأن المستخدم هنا
// عنده رقم معيّن في دماغه (سعر شافه في إعلان أو اتفق عليه) وعايز رأي: ده غالي، رخيص، ولا عادل؟
// بنرجع null لو أي عنصر من التلاتة (موديل/سنة/سعر) ناقص أو مفيش عينة حقيقية نقارن بيها، عشان
// المسارات التانية (buildPriceAnswer العادي) تكمل الرد من غير ما نبتلع الرسالة غلط.
function checkPriceFairness(text){
  const n = normalize(text);
  const wantsVerdict = /كويس|حلو|غالي|رخيص|مناسب|يستاهل|مبالغ|عادل|زياده|زيادة|مظبوط|مضبوط|غلا|رخص|كتير عليها|قليل عليها/.test(n);
  if(!wantsVerdict) return null;
  const model = findKnownModel(text) || lastModel;
  const year = extractYear(text) || lastYear;
  const price = extractBudget(text);
  if(!model || !year) return null;
  const listings = getFreshListings(model, year);
  if(!listings || !listings.length) return null;
  const a = analyzeListings(listings);

  // قال "السعر ده كويس؟" من غير ما يذكر رقم صريح — غالبًا قاصد آخر سعر/رينج عرضناه، مش سؤال جديد
  // من الصفر. لازم نستخدم السياق (آخر موديل وسنة) بدل ما نسيبه يقع في فلو "الموديل والماركة ايه؟"
  // اللي بيتجاهل إننا أصلًا عارفين عن أنهي عربية بيتكلم
  if(price==null){
    lastModel = model; lastYear = year;
    return {
      text: `تقصد سعر ${model} موديل ${year}؟`,
      card:[
        ['النطاق الحقيقي عندي (من '+a.n+' إعلان)', ltrRange(fmt(a.min), fmt(a.max))+' ج.م'],
        ['الوسيط (نص العينة)', fmt(a.median)+' ج.م'],
      ],
      note: 'قولّي رقم السعر اللي في بالك بالظبط (مثلاً "900 الف كويس؟") وهقولّك رأيي فيه بدقة.'
    };
  }

  let verdict;
  if(price < a.min){
    verdict = 'أقل من كل الإعلانات الحقيقية اللي عندي في العينة دي — يستاهل تتأكد من سبب انخفاضه (حادث كبير، أوراق ناقصة، أو فرصة حقيقية).';
  } else if(price <= a.median){
    verdict = 'في النص الأرخص من العينة — سعر كويس نسبيًا مقارنة بالسوق المتاح عندي.';
  } else if(price <= a.max){
    verdict = 'في النص الأغلى من العينة، لكن لسه جوه نطاق السوق الحقيقي.';
  } else {
    verdict = 'أعلى من كل الإعلانات الحقيقية اللي عندي — يستاهل تتفاوض أو تدوّر على بديل أرخص.';
  }
  lastModel = model; lastYear = year;
  return {
    text: `سألتني عن سعر ${fmt(price)} ج.م لـ ${model} موديل ${year} — قارنته بـ${a.n} إعلان حقيقي عندي:`,
    card:[
      {headline:true, label:'السعر اللي سألت عنه', value: fmt(price)+' ج.م'},
      ['نطاق الأسعار الحقيقي في العينة', ltrRange(fmt(a.min), fmt(a.max))+' ج.م'],
      ['الوسيط (نص العينة)', fmt(a.median)+' ج.م'],
    ],
    sources: a.sources && a.sources.length ? a.sources : undefined,
    note: verdict + ' (دي مقارنة بعينة إعلانات محدودة، مش تقييم رسمي نهائي — المعاينة الفعلية بتفرق.)'
  };
}
// سؤال مقارنة بين موديلين ("كورولا 2022 ولا سيراتو 2022 ايه احسن؟") — لقاء موديلين معروفين في نفس
// الرسالة كافي كإشارة على نية المقارنة، من غير ما نشترط كلمة "قارن" صريحة (الناس نادرًا بتستخدمها فعليًا)
function checkCompareModels(text){
  const models = findAllKnownModels(text);
  if(models.length < 2) return null;
  const [m1, m2] = models;
  const year = extractYear(text) || lastYear;
  if(!year){
    return `عايز أقارن بين ${m1} و${m2}، بس محتاج أعرف السنة الأول (زي "${m1} و${m2} موديل 2022"). قولّيها وهرد عليك بالتفصيل.`;
  }
  const sideOf = (model) => {
    const listings = getFreshListings(model, year);
    if(listings && listings.length){
      const a = analyzeListings(listings);
      return {model, has:true, n:a.n, min:a.min, max:a.max, mid:(a.min+a.max)/2};
    }
    const base = baseOf(model);
    return {model, has:false, base, verified: base!=null ? baseIsVerified(model) : false};
  };
  const s1 = sideOf(m1), s2 = sideOf(m2);
  lastModel = m2; lastYear = year;

  const rows = [s1, s2].map(s=>{
    if(s.has) return [`${s.model} ${year} — نطاق السعر (${s.n} إعلان حقيقي)`, ltrRange(fmt(s.min), fmt(s.max))+' ج.م'];
    if(s.base!=null) return [`${s.model} ${year} — مفيش إعلانات مستعملة حقيقية، السعر الرسمي (جديدة)`, fmt(s.base)+' ج.م'+(s.verified?' ✓ موثّق':' — غير موثّق')];
    return [`${s.model} ${year}`, 'معنديش أي بيانات سعر ليه لسه'];
  });

  let verdict = '';
  if(s1.has && s2.has){
    const cheaper = s1.mid <= s2.mid ? s1.model : s2.model;
    verdict = ` بشكل عام، ${cheaper} أرخص في المتوسط بين الاتنين من عينة الإعلانات الحقيقية.`;
  } else if(s1.has !== s2.has){
    verdict = ` عندي عينة إعلانات حقيقية لـ${s1.has?s1.model:s2.model} بس، مش لـ${s1.has?s2.model:s1.model} في نفس السنة، فالمقارنة هنا تقريبية.`;
  }

  return {
    text: `مقارنة ${m1} و${m2} موديل ${year}:`,
    card: rows,
    note: `دي مقارنة مبدئية من البيانات المتاحة.${verdict} لو عايز تفاصيل كل موديل لوحده بالإعلانات الفردية، اسأل عنه لوحده (زي "${m1} ${year}").`
  };
}
// ردود بتدل إن المستخدم مش قاصد تحديد حاجة معيّنة ("اي موديل"، "مش مهم") — لازم نتعامل معاها
// غير سؤال المستخدم نفس السؤال تاني، وإلا هنلف في حلقة بلا نهاية زي لما حد يقول "اي عام" ونرجع نسأل "سنة الصنع كام؟"
function looksLikeAnyAnswer(text){
  const n = normalize(text);
  return /^(اي|أي)\s|مش مهم|مش محدد|مفيش تحديد|اي حاجه|مايهمش|لا يهم|زي ما تحب|ماعنديش تحديد/.test(n);
}
// كلمات بتدل إن المستخدم بيصحّح حاجة قالها قبل كده ("لأ مش كورولا، سيراتو") مش بيجاوب سؤال جديد
function looksLikeCorrection(text){
  const n = normalize(text);
  // \b مش موثوق فيها مع العربي في JS (بتعتبر الحروف العربية مش "حروف كلمة")، فبنتأكد بمسافة أو نهاية النص بدلها
  return /^(لا|مش|غلط|قصدي|اقصد|بدل|اسف)(\s|$)/.test(n) || /مش قصدي|مش كده|غلطت|اقصد ان/.test(n);
}
function handlePriceStep(text){
  const step = PRICE_STEPS[flow.step];
  const correcting = looksLikeCorrection(text);

  // ردود زي "اي موديل" أو "اي عام" مش إجابة فعلية على السؤال — لازم نتصرف بدل ما نخزّنها كموديل حرفي غلط
  // أو نفضل نكرر نفس السؤال للأبد (زي ما حصل لما حد قال "اي عام" ورجعنا نسأل "سنة الصنع كام؟" تاني وتاني)
  if(step.key==='model' && flow.data.model==null && looksLikeAnyAnswer(text)){
    flow = null;
    return 'محتاج على الأقل اسم موديل واحد عشان أدوّر في بيانات حقيقية (زي "كورولا" أو "بيكانتو") — لو مش قاصد موديل معيّن وعايز اقتراح بميزانية، قولّي مثلاً "انسب عربية في سعر 300 الف" وهدوّرلك في كل الموديلات.';
  }
  if(step.key==='year' && flow.data.year==null && looksLikeAnyAnswer(text)){
    // نختارله أحدث سنة عندنا بيانات حقيقية ليها لنفس الموديل بدل ما نسأل من غير فايدة
    const years = REAL_LISTINGS[flow.data.model] ? Object.keys(REAL_LISTINGS[flow.data.model]).map(Number) : [];
    if(years.length){
      flow.data.year = Math.max(...years);
    } else {
      const m = flow.data.model; flow = null;
      return `معنديش إعلانات حقيقية مصنّفة بسنين لـ "${m}" أختارلك منها تلقائي. قولّي سنة رقمية معيّنة (زي 2019) عشان أقدر أدورلك.`;
    }
  }

  // الرد على سؤال "الموديل والماركة ايه؟" بمبلغ ("2 مليون 300 الف") معناه إنه بيسأل بميزانية مش بيجاوب بموديل:
  // نقفل فلو الموديل ونحوّله لمستشار الميزانية، بدل ما نحفظ المبلغ كاسم موديل ونسأل "سنة الصنع كام؟"
  if(step.key==='model' && flow.data.model==null && !findKnownModel(text) && typeof agentBudgetFrom === 'function' && typeof agentBudgetAdvisor === 'function'){
    const bud = agentBudgetFrom(text);
    if(bud && bud >= 100000){
      flow = null;
      const adv = agentBudgetAdvisor('ايه افضل عربية في ' + text);
      if(adv) return adv;
    }
  }

  if(step.key==='model' && (flow.data.model==null || correcting)){
    const m = findKnownModel(text);
    if(m || flow.data.model==null) flow.data.model = m || text.replace(/^(لا|لأ|مش|غلط|قصدي|اقصد|بدل|آسف|اسف)\s*/,'').trim();
  } else if(step.key==='year' && (flow.data.year==null || correcting)){
    const y = extractYear(text) || firstNumber(text);
    if(y || flow.data.year==null) flow.data.year = y;
  }
  // نلقط أي معلومة زيادة اتقالت في نفس الرسالة حتى لو مكنش ده سؤالنا (موديل+سنة مع بعض، أو كيلومترات)
  if(flow.data.model==null || correcting){ const m = findKnownModel(text); if(m) flow.data.model = m; }
  if(flow.data.year==null || correcting){ const y = extractYear(text); if(y) flow.data.year = y; }
  if(flow.data.km==null){ const k = extractKm(text); if(k) flow.data.km = k; }

  const next = PRICE_STEPS.findIndex(s => flow.data[s.key]==null);
  if(next !== -1){ flow.step = next; return (correcting ? 'تمام، صححتها. ' : '') + PRICE_STEPS[next].ask; }

  const {model, year, km} = flow.data;
  flow = null;
  return buildPriceAnswer(model, year, km);
}

/* ---------------- 3) LICENSING / PAPERWORK GUIDANCE ---------------- */
const LICENSE_FAQ = [
  {kws:['نقل ملكيه','تحويل ملكيه','استماره باسمي','تسجيل العربيه باسمي'], answer:'خطوات نقل الملكية عمومًا: عقد بيع موثّق بين البائع والمشتري، التأكد إن السيارة مش عليها مخالفات أو رهن، التوجه لإدارة المرور المختصة بالأوراق والفحص الفني، سداد الرسوم المقررة، واستلام رخصة جديدة باسم المالك الجديد. الإجراءات والرسوم بتتحدث بقرارات المرور، فراجع آخر تحديث رسمي قبل الذهاب.'},
  {kws:['تجديد رخصه','رخصه انتهت','الرخصه خلصت','رخصتي خلصت'], answer:'تجديد رخصة السيارة عادة يحتاج: الفحص الدوري الفني، سداد الرسوم والمخالفات لو موجودة، وتقديم الطلب بمكتب المرور أو المنصة الرقمية المتاحة. المدة والرسوم بتختلف حسب نوع المركبة.'},
  {kws:['فحص دوري','فحص فني','فحص شامل'], answer:'الفحص الدوري بيغطي عادة: الفرامل، الإضاءة، العادم والانبعاثات، وحالة الإطارات والهيكل العام. لازم يتم في مركز فحص معتمد قبل تجديد الرخصة.'},
  {kws:['جمارك','عربيه مستورده'], answer:'الجمارك على السيارات المستوردة بتتحدد حسب فئة السيارة وسعة المحرك وسنة الصنع، والنسب بتتغير بقرارات حكومية دورية. الأفضل تراجع مصلحة الجمارك المصرية مباشرة أو مكتب تخليص جمركي معتمد للأرقام الحالية بالظبط.'},
];
function checkLicenseFAQ(text){
  const n = normalize(text);
  for(const f of LICENSE_FAQ){
    if(f.kws.some(k=>n.includes(normalize(k)))) return f.answer;
  }
  return null;
}

/* ---------------- top-level intent router ---------------- */
function detectTopIntent(text){
  const n = normalize(text);
  if(/قسط|تقسيط|تمويل|فايده سنويه|احسب قسط/.test(n)) return 'loan';
  // "بكام" و"قد ايه" من أكتر الصيغ اللي الناس بتسأل بيها عن السعر في العامية المصرية،
  // وكانوا مش متغطين قبل كده إلا لو اتقالوا مع "تقريبا" أو "سعر" صريحة
  if(/سعر|يستاهل كام|قيمه تقريبيه|بكام|قد ايه|كام سعر|غالي|رخيص|مبالغ فيه|مظبوط السعر|مضبوط السعر/.test(n)) return 'price';
  if(/نقل ملكيه|تجديد رخصه|فحص دوري|جمارك|رخصه انتهت|فحص فني/.test(n)) return 'license';
  return null;
}

/* ---------------- كلام عام: تحية، شكر، سؤال عن الإمكانيات ---------------- */
const SMALL_TALK = [
  {kws:['شكرا','متشكر','تسلم','يعطيك العافيه','مشكور'], answer:'العفو، تحت أمرك في أي وقت 🚗'},
  // "السلام عليكم" ليها رد التحية الإسلامية المتعارف عليه ("وعليكم السلام") قبل أي حاجة تانية —
  // مكنش كافي إن البوت يقفز على الترحيب العام من غير ما يرد على التحية الأول، ده حسّاس ثقافيًا
  {kws:['السلام عليكم'], answer:'وعليكم السلام ورحمة الله وبركاته! تقدر تسألني عن حساب قسط، تقييم سعر سيارة (زي "كورولا 2018")، أو إجراءات ترخيص ونقل ملكية.'},
  {kws:['مرحبا','اهلا','اهلا بيك','هاي','ازيك','صباح الخير','مساء الخير'], answer:'أهلًا بيك! تقدر تسألني عن حساب قسط، تقييم سعر سيارة (زي "كورولا 2018")، أو إجراءات ترخيص ونقل ملكية.'},
  {kws:['تقدر تعمل ايه','امكانياتك ايه','بتعمل ايه','مين انت','انت مين','من انت','منت مين'], answer:'أنا كارزان — مساعد السيارات الذكي: بساعدك تعرف اسعار العربيات في مصر وأنصحك بأفضل اختيار (سعر مقابل قيمة).'},
  {kws:['باي','مع السلامه','تصبح على خير','تصبحي على خير','يسعد مساك','في امان الله'], answer:'تحت أمرك في أي وقت، مع السلامة 🚗'},
];
function checkSmallTalk(text){
  const n = normalize(text);
  for(const s of SMALL_TALK){ if(s.kws.some(k=>wordMatch(n, normalize(k)))) return s.answer; }  // كلمة كاملة: "باي" متتلخبطش مع "موبايل"
  return null;
}

