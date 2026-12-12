/* =========================================================
   محرك محلي بالكامل: تطبيع عربي + نية + حسابات فعلية + حوار متعدد الخطوات
   ========================================================= */
const thread = document.getElementById('thread');
const introBlock = document.getElementById('introBlock');
const input = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');
const clearBtn = document.getElementById('clearBtn');

// بعض المستخدمين بيكتبوا بالأرقام العربية/الفارسية (٠١٢٣٤٥٦٧٨٩ / ۰۱۲۳۴۵۶۷۸۹) من لوحة مفاتيح الموبايل،
// وده كان بيكسر استخراج السنة والكيلومترات لأنهم أرقام مختلفة تمامًا عن 0-9 بالنسبة للـ regex
function toWesternDigits(s){
  return (s||'').replace(/[٠-٩۰-۹]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d) >= 0 ? '٠١٢٣٤٥٦٧٨٩'.indexOf(d) : '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
}
function normalize(s){
  return toWesternDigits(s||'')
    .replace(/[\u064B-\u0652]/g,'')
    .replace(/[إأآا]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
    .replace(/[^\u0600-\u06FF0-9a-zA-Z\s.%]/g,' ')
    .toLowerCase().trim();
}
function firstNumber(s){
  const m = (s||'').replace(/,/g,'').match(/[\d.]+/);
  return m ? parseFloat(m[0]) : null;
}
// تطابق "كلمة كاملة" مش أي جزء من كلمة أطول — لازم عشان كلمة زي "جيب" (ماركة) متتلخبطش
// مع "بتجيب"/"هجيب"/"حجيب" (فعل)؛ نتأكد إن اللي قبل وبعد الكلمة مش حرف أو رقم عربي/إنجليزي
function wordMatch(haystack, needle){
  const esc = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(^|[^\\p{L}\\p{N}])${esc}($|[^\\p{L}\\p{N}])`, 'u');
  return re.test(haystack);
}
function fmt(n){ return Math.round(n).toLocaleString('en-US'); }
// بيحاول يستخرج أحدث تاريخ ISO (YYYY-MM-DD) موجود جوه نص التاريخ الحر للإعلان — سواء كان تاريخ
// صريح، أو تاريخ تقريبي متبوع بشرح ("2026-09-19 تقريبًا (منذ 5 أيام...)")، أو فيه تاريخ نشر
// وتاريخ "آخر تحديث" مع بعض (بناخد الأحدث بينهم لأنه الأصدق في تحديد فعليًا آخر ظهور للإعلان).
// بيرجع null لو مفيش أي تاريخ قابل للاستخراج (إعلانات قديمة من دفعات أول ماكانش فيها تاريخ مسجل).
function parseListingDate(dateStr){
  if(!dateStr) return null;
  // لازم نشيل عبارة "وقت الجمع في YYYY-MM-DD" (اللي بنضيفها كمرجع لحساب التاريخ التقريبي) قبل
  // الاستخراج، وإلا هي نفسها هتتفهم غلط كـ"أحدث تاريخ" وتُخفي التاريخ الحقيقي القديم اللي جنبها
  // في نفس الملاحظة (زي إعلانات موسومة بعلامة ⚠️ لأن تاريخها قديم أصلًا)
  const cleaned = String(dateStr).replace(/وقت (الجمع|التشغيل) في \d{4}-\d{2}-\d{2}/g, '');
  const matches = cleaned.match(/\d{4}-\d{2}-\d{2}/g);
  if(!matches || !matches.length) return null;
  let latest = null;
  for(const ds of matches){
    const [y,mo,da] = ds.split('-').map(Number);
    const d = new Date(y, mo-1, da);
    if(!isNaN(d.getTime()) && (!latest || d>latest)) latest = d;
  }
  return latest;
}
// إعلان "طازج" معناه تاريخه (لو قابل للاستخراج) في حدود آخر 60 يوم من دلوقتي. الإعلانات اللي
// مفيهاش تاريخ مسجل أصلًا (دفعات قديمة قبل ما نبدأ نسجل التاريخ) بنسيبها "طازجة افتراضيًا" —
// لأننا منقدرش نحكم عليها بعمر معين، واستبعادها هيفقد بيانات حقيقية بالغلط.
function isListingFresh(listing, maxDays){
  maxDays = maxDays || 60;
  const d = parseListingDate(listing && listing.date);
  if(!d) return true;
  const diffDays = (Date.now() - d.getTime()) / 86400000;
  return diffDays <= maxDays;
}
// نقطة الدخول الموحّدة لقراءة إعلانات موديل/سنة معيّنين لأي رد شات (سعر، مقارنة، تقييم سعر،
// توصية، ميزانية) — بتفلتر الإعلانات اللي عدّى عليها أكتر من 60 يوم تلقائيًا حسب تاريخ جهاز
// المستخدم الفعلي وقت التشغيل (مش تاريخ ثابت في الكود)، عشان الرد يعكس "السعر دلوقتي" فعليًا.
// لوحة التحكم الإدارية بتقرا REAL_LISTINGS مباشرة من غير الفلتر ده، عشان المدير محتاج يشوف
// ويدير كل الإعلانات (حتى القديمة) مش بس الطازجة.
function getFreshListings(model, year){
  const all = REAL_LISTINGS[model] && REAL_LISTINGS[model][year];
  if(!all) return all;
  return all.filter(l => isListingFresh(l, 60));
}
// النطاقات الرقمية (من - إلى): بتتعرض بترتيب القراءة العربي (الأقل على اليمين والأعلى على الشمال)،
// وكل رقم لوحده معزول LTR عشان أرقامه ميتقلبش جواها (2,350,000 تفضل 2,350,000).
function ltrRange(low, high){ return `<bdi dir="ltr">${low}</bdi> – <bdi dir="ltr">${high}</bdi>`; }

// مسافة التحرير (Levenshtein) — أساس تحمّل الأخطاء الإملائية: "سيراتوو" أو "كورولاا" لازم تتفهم برضه
function editDistance(a, b){
  const dp = Array.from({length:a.length+1}, (_,i)=>[i, ...new Array(b.length).fill(0)]);
  for(let j=0;j<=b.length;j++) dp[0][j]=j;
  for(let i=1;i<=a.length;i++){
    for(let j=1;j<=b.length;j++){
      dp[i][j] = a[i-1]===b[j-1] ? dp[i-1][j-1] : 1+Math.min(dp[i-1][j-1], dp[i-1][j], dp[i][j-1]);
    }
  }
  return dp[a.length][b.length];
}
// تشابه تقريبي: بيسمح بغلطة إملائية أو اتنين حسب طول الكلمة، مش أكتر
function fuzzyMatches(input, target){
  const a = normalize(input), b = normalize(target);
  if(!a || !b) return false;
  // الاحتواء المباشر (زي "توسان" جوه "هيونداي توسان") مقبول بس لو الكلمتين قريبين في الطول،
  // وإلا كلمة قصيرة جدًا زي "انت" ممكن تبقى بالصدفة substring جوه اسم موديل طويل ("بيكانتو") وتديله تطابق غلط
  const minLen = Math.min(a.length, b.length), maxLen = Math.max(a.length, b.length);
  if((a.includes(b) || b.includes(a)) && minLen / maxLen >= 0.5) return true;
  const threshold = b.length >= 6 ? 2 : 1;
  return editDistance(a, b) <= threshold;
}

/* ---------------- flow (multi-turn slot filling) state ---------------- */
let flow = null; // {type:'loan'|'price', step:number, data:{}}
let msgCounter = 0; // معرّف تصاعدي لكل رسالة، مستخدم في عناصر واجهة زي زرار المصادر
// ذاكرة سياق قصيرة: آخر موديل وسنة اتكلمنا عليهم، عشان لو حد قال "طيب لو 2026" بعد سؤال سعر
// يفهم إنه بيقصد نفس العربية بسنة تانية، من غير ما يعيد كل التفاصيل من الأول
let lastModel = null;
let lastYear = null;
let lastSources = null; // آخر قائمة مصادر اتعرضت، عشان لو المستخدم كتب "المصادر" كنص بدل ما يضغط الزرار
// لو حد كتب "شيفروليه 2022" (ماركة+سنة من غير موديل محدد)، بنحفظ السنة هنا عشان لو رد بعد كده بالموديل بس
// ("أوبترا")، نرد عليه فورًا بسعر السنة اللي قالها بالفعل، بدل ما نسأله "سنة الصنع كام؟" وكأننا مسمعناهوش
let pendingYear = null;
// لو عرضنا للمستخدم موديلات ماركة معيّنة (زي "من موديلات تويوتا: كورولا، ياريس...")، بنفتكرها هنا
// عشان لو سأل سؤال متابعة غامض زي "اكتر حاجة عندك ايه" أو "ايه ارخص واحدة فيهم"، نقدر نرد بالسياق
// بدل ما نرجّع رد عام "مش فاهم قصدك" وكأننا نسينا كل الكلام اللي فات
let lastBrand = null;
let lastBrandModels = null;

/* ---------------- 1) LOAN / INSTALLMENT CALCULATOR ---------------- */
const LOAN_STEPS = [
  {key:'price', ask:'تمام، هحسبلك القسط. سعر العربية الإجمالي كام (بالجنيه)؟'},
  {key:'down',  ask:'تمام. المقدّم قد ايه؟ اكتب مبلغ بالجنيه أو نسبة زي 20%'},
  {key:'months',ask:'المدة كام شهر؟ (مثلاً 36 أو 48 أو 60)'},
  {key:'rate',  ask:'الفايدة السنوية % لو عارفها، أو اكتب "مش عارف" وهفترض متوسط تقريبي 27%'}
];
function startLoanFlow(){
  flow = {type:'loan', step:0, data:{}};
  return LOAN_STEPS[0].ask;
}
function handleLoanStep(text){
  const step = LOAN_STEPS[flow.step];
  if(step.key==='down' && /%/.test(text)){
    const pct = firstNumber(text);
    flow.data.down = pct!==null ? (pct/100)*flow.data.price : null;
    flow.data.downIsPercent = true; flow.data.downPct = pct;
  } else if(step.key==='rate' && /مش عارف|معرفش|مش متاكد/.test(normalize(text))){
    flow.data.rate = 27; flow.data.rateAssumed = true;
  } else {
    const n = firstNumber(text);
    flow.data[step.key] = n;
  }
  flow.step++;
  if(flow.step < LOAN_STEPS.length) return LOAN_STEPS[flow.step].ask;

  // all slots filled → compute
  const {price, down, months, rate} = flow.data;
  if(!price || !months){
    flow = null;
    return 'محتاج أرقام واضحة عشان أحسب صح. جرّب اكتب "احسب قسط" من الأول وقولّي الأرقام بالترتيب.';
  }
  const downAmt = down || 0;
  const principal = Math.max(price - downAmt, 0);
  const r = (rate||0)/12/100;
  const n = months;
  const monthly = r===0 ? principal/n : principal * r * Math.pow(1+r,n) / (Math.pow(1+r,n)-1);
  const total = monthly*n + downAmt;
  const interest = total - price;
  const rateAssumed = flow.data.rateAssumed; // لازم تتحفظ قبل ما نصفّر flow، وإلا العلامة دي مستحيل تظهر أبدًا
  flow = null;
  return {
    text: `دي نتيجة الحساب التقديري:`,
    card: [
      ['سعر العربية', fmt(price)+' ج.م'],
      ['المقدّم', fmt(downAmt)+' ج.م'],
      ['المبلغ الممول', fmt(principal)+' ج.م'],
      ['مدة التقسيط', months+' شهر'],
      ['الفايدة السنوية المستخدمة', (rate||0)+'%' + (rateAssumed?' (افتراضية تقريبية)':'')],
      ['القسط الشهري التقريبي', fmt(monthly)+' ج.م'],
      ['إجمالي المدفوع تقريبًا', fmt(total)+' ج.م'],
      ['إجمالي الفايدة تقريبًا', fmt(interest)+' ج.م'],
    ],
    note:'الأرقام تقديرية بحساب فايدة ثابتة مبسّط — شركات التمويل الفعلية بتحسب بطرق مختلفة (فايدة متناقصة، مصاريف إدارية، تأمين)، فالقسط الفعلي ممكن يختلف. اتأكد من العرض الرسمي قبل ما تقرر.'
  };
}

