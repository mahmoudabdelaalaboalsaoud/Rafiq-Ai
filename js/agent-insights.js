/* ====================== ذكاء الأسعار (المرحلة 2) ======================
   ده الجزء اللي بيخلّي الوكيل خبير أسعار حقيقي مش بس بيفهم كلام:
   • متابعة السياق: "ارخص واحدة" / "فابريكا بس" / "تحت 1.2 مليون" / "اقل كيلومترات" على آخر موديل وسنة اتكلمنا عنهم.
   • حكم صفقة بالأرقام: "1,250,000 كويس؟" → ترتيب السعر وسط الإعلانات + مقارنة بعربيات بنفس العداد + هدف تفاوض.
   • سلّم السنين: الفرق بين سنة وسنة (بالوسيط) من الإعلانات الحقيقية.
   • قسط العربية اللي لسه بنتكلم عنها بضغطة، ومتابعة "وبالنسبة لسيراتو؟" بنفس السنة.
   كل رقم بيطلع من إعلاناتك الحديثة (أقل من 60 يوم) ومعاه حجم العينة، ولو العينة صغيرة بيقول كده صراحة. */
const AGENT_CTX = {km:null, budget:null, usage:null, pendingVal:null, pair:null};
(function(){
  if(typeof buildPriceAnswer === 'function'){
    const orig = buildPriceAnswer;
    buildPriceAnswer = function(model, year, km){ AGENT_CTX.km = km || null; return orig.apply(this, arguments); };
  }
})();

const AGENT_YEAR_RE = /(?:^|\D)(19[89]\d|20[0-3]\d)(?:\D|$)/;
function agentYearOf(text){ const m = toWesternDigits(text).match(AGENT_YEAR_RE); return m ? Number(m[1]) : null; }

// مبلغ بالجنيه من كلام حر: "1,250,000" / "850 الف" / "1.2 مليون" / "مليون ونص" / "تحت مليون"
function agentMoney(text){
  // الأرقام اللي فيها فواصل آلاف (1,150,000) لازم تتنضف قبل normalize، لأنه بيحوّل الفاصلة لمسافة
  let n = normalize(toWesternDigits(String(text)).replace(/(\d)[,\u066C\u060C](?=\d{3}(?!\d))/g, '$1').replace(/(\d)[,\u066C\u060C](?=\d{3}(?!\d))/g, '$1'));
  // نقط كفاصل آلاف: 1.150.000 أو 850.000 (لكن مش 1.2 مليون)
  if(!/مليون/.test(n)) n = n.replace(/(\d{1,3})(?:\.(\d{3}))+(?!\d)/g, (s)=>s.replace(/\./g, ''));
  let m = n.match(/(\d+(?:\.\d+)?)\s*مليون/);
  if(m){
    let v = parseFloat(m[1]) * 1e6;
    if(/مليون\s*و?\s*نص/.test(n)) v += 5e5; else if(/مليون\s*و?\s*ربع/.test(n)) v += 2.5e5;
    else { const k = n.match(/مليون\s*و?\s*(\d+(?:\.\d+)?)\s*الف/); if(k) v += parseFloat(k[1]) * 1000; }
    return v;
  }
  if(/مليونين/.test(n)) return 2e6;
  m = n.match(/(?:^|\s)(?:ال)?(مليون)(?:\s*و?\s*(نص|ربع))?/);   // "مليون" و"المليون"
  if(m){
    let v = 1e6 + (m[2]==='نص' ? 5e5 : m[2]==='ربع' ? 2.5e5 : 0);
    const k = n.match(/مليون\s*و?\s*(\d+(?:\.\d+)?)\s*الف/); if(k) v += parseFloat(k[1]) * 1000;
    return v;
  }
  m = n.match(/(\d+(?:\.\d+)?)\s*الف(?![\u0621-\u064A])/);
  if(m) return parseFloat(m[1]) * 1000;
  m = n.match(/(?:^|\D)(\d{5,8})(?:\D|$)/);
  if(m) return parseInt(m[1]);
  return null;
}
// بيشيل جمل الكيلومترات والسنة من النص عشان رقم العداد مايتفهمش كسعر
function agentStripKmYear(text){
  return toWesternDigits(text)
    .replace(/\d+(?:[.,]\d+)?\s*(?:الف|ألف)?\s*(?:كم|كيلو|كيلومتر)\S*/g, ' ')
    .replace(/(?:^|\D)(?:19[89]\d|20[0-3]\d)(?=\D|$)/g, ' ');
}
function agentKmLimit(text){
  const n = toWesternDigits(normalize(text)).replace(/(\d),(\d{3})/g, '$1$2');
  const m = n.match(/(?:تحت|اقل من|لحد|مش اكتر من|اقصاه|مايزيدش عن)\s*(\d+(?:\.\d+)?)\s*(الف)?\s*(?:كم|كيلو|كيلومتر)/);
  if(!m) return null;
  let v = parseFloat(m[1]); if(m[2] || v < 1000) v *= 1000;
  return v;
}
function agentMedian(arr){ const s = [...arr].sort((a, b)=>a-b), k = s.length; return k % 2 ? s[(k-1)/2] : (s[k/2-1] + s[k/2]) / 2; }
function agentContextModel(text){ const all = findAllKnownModels(text); return all.length ? all[0] : lastModel; }

/* ---------- 1) متابعة على آخر قايمة إعلانات: أرخص / أقل كيلومترات / فابريكا بس / تحت كذا ---------- */
function agentListFollowUp(text){
  if(!lastModel || !lastYear) return null;
  const n = normalize(text);
  const models = findAllKnownModels(text);
  if(models.length && !models.includes(lastModel)) return null;           // موديل تاني = سؤال جديد
  const y = agentYearOf(text);
  if(y && y !== lastYear) return null;                                    // سنة تانية صريحة = سؤال جديد
  if(/بكام|كام سعر|كويس|حلو|غالي|رخيص(?!ه)|يستاهل|معقول|صفقه|فرصه/.test(n)) return null;   // ده حكم صفقة مش فلتر

  const wantsCheap = /ارخص|اقل سعر|الاقل سعر|الارخص/.test(n);
  const wantsPricey = /اغلي|اعلي سعر|الاغلي/.test(n);
  const wantsLowKm = /اقل (كيلومترات|عداد|كيلو|كم)|عداد اقل|كيلومترات (اقل|قليله)|الاقل (عداد|كيلو|كيلومترات|كم)/.test(n);
  const wantsNewest = /احدث اعلان|اخر اعلان|الاحدث|اخر ما اتنزل/.test(n);
  const wantsFactory = /فابريكا|من غير (دهان|رش)|مش (مرشوش|مدهون)|مفيهاش (رش|دهان)/.test(n) && /بس|فقط|اللي|عايز|هات|وريني|ورني|اظهر|بالكامل/.test(n) && !/يعني|ايه الفرق|ازاي/.test(n);
  const wantsNegotiable = /قابل(ه)? للتفاوض|بتتفاصل|يتفاصل فيه/.test(n);
  const kmCap = agentKmLimit(text);
  const priceCap = /(تحت|اقل من|لحد|مش اكتر من|في حدود|ميزانيتي|مايزيدش عن)/.test(n) ? agentMoney(agentStripKmYear(text)) : null;
  if(!(wantsCheap || wantsPricey || wantsLowKm || wantsNewest || wantsFactory || wantsNegotiable || kmCap || priceCap)) return null;

  const all = getFreshListings(lastModel, lastYear) || [];
  if(!all.length) return null;
  let arr = all.map(x=>({...x, tier: classifyCondition(x.note)}));
  const tags = [];
  if(wantsFactory){ arr = arr.filter(x=>x.tier === 'excellent'); tags.push('فابريكا بالكامل بس'); }
  if(wantsNegotiable){ arr = arr.filter(x=>isNegotiable(x.note)); tags.push('قابل للتفاوض'); }
  if(kmCap){ arr = arr.filter(x=>x.km != null && x.km <= kmCap); tags.push('عداد لحد ' + fmt(kmCap) + ' كم'); }
  if(priceCap){ arr = arr.filter(x=>x.price <= priceCap); tags.push('سعر لحد ' + fmt(priceCap) + ' ج.م'); }
  if(!arr.length){
    return `مفيش إعلان حديث لـ ${lastModel} موديل ${lastYear} بيحقق الشرط ده (${tags.join(' + ')}) من أصل ${all.length} إعلان عندي. جرّب تخفف الشرط، أو اسأل عن سنة تانية.`;
  }
  let sortLabel = null;
  const nTop = (n.match(/(?:ارخص|اغلي|احدث|اقل|اول|افضل)\s*(\d{1,2})(?!\d)/) || [])[1];
  if(wantsCheap){ arr.sort((a, b)=>a.price - b.price); sortLabel = 'الأرخص'; }
  else if(wantsPricey){ arr.sort((a, b)=>b.price - a.price); sortLabel = 'الأغلى'; }
  else if(wantsLowKm){ arr.sort((a, b)=>(a.km==null ? 1e12 : a.km) - (b.km==null ? 1e12 : b.km)); sortLabel = 'الأقل كيلومترات'; }
  else if(wantsNewest){ arr.sort((a, b)=>(Date.parse(b.date)||0) - (Date.parse(a.date)||0)); sortLabel = 'الأحدث'; }
  else arr.sort((a, b)=>a.price - b.price);
  const limit = nTop ? Number(nTop) : (sortLabel ? 3 : 6);
  const shown = arr.slice(0, limit);
  const rows = shown.map((x, i)=>{ const r = buildListingRows([x], lastModel, lastYear)[0]; r.cheapest = (sortLabel === 'الأرخص' && i === 0 && shown.length > 1); return r; });
  const head = [sortLabel ? `${sortLabel} ${shown.length}` : `${arr.length} إعلان`, ...tags].join(' + ');
  const a = analyzeListings(shown);
  return {
    text: `من ${all.length} إعلان حديث لـ ${lastModel} موديل ${lastYear}، ده اللي طلبته (${head}):`,
    card: rows,
    keepOrder: !!(wantsLowKm || wantsNewest || wantsPricey),   // الترتيب اللي المستخدم طلبه (مش بالسعر)
    freshness: a.latestDate ? `أحدث بيانات في الإعلانات بتاريخ ${formatArabicDate(a.latestDate)}` : null,
    sources: a.sources.length ? a.sources : undefined,
    note: 'دي أسعار عرض من إعلانات حقيقية (مش أسعار بيع نهائية). لو عايز تغيّر الشرط قولّي، أو اسأل «انصحني بإيه» وأقولك أفضل قيمة.'
  };
}

/* ---------- 2) حكم صفقة بالأرقام ---------- */
function agentDealVerdict(text){
  const n = normalize(text);
  if(!/كويس|حلو|غالي|رخيص(?!ه)|مناسب|يستاهل|مبالغ|عادل|مظبوط|معقول|صفقه|فرصه|اخدها|اشتريها|ينفع اخدها/.test(n)) return null;
  const price = agentMoney(agentStripKmYear(text));
  if(!price || price < 30000) return null;
  if(isBudgetRecommendationQuery(text)) return null;
  const model = agentContextModel(text), year = agentYearOf(text) || lastYear;
  if(!model || !year) return null;
  const listings = getFreshListings(model, year);
  if(!listings || !listings.length) return null;
  lastModel = model; lastYear = year;
  const a = analyzeListings(listings);
  const km = extractKm(text) || null;
  const cheaperThan = Math.round(listings.filter(l=>l.price > price).length / a.n * 100);
  const tiny = a.n < 3;   // إعلان أو اتنين مش كفاية لحكم أو ترتيب مئوي
  let level;
  if(tiny) level = 'مفيش عينة كافية للحكم (فيه ' + (a.n === 1 ? 'إعلان واحد' : 'إعلانين') + ' بس)';
  else if(cheaperThan >= 75) level = 'سعر ممتاز: أرخص من أغلب الإعلانات';
  else if(cheaperThan >= 50) level = 'سعر كويس: في النص الأرخص من السوق';
  else if(cheaperThan >= 25) level = 'سعر متوسط: قريب من النص الأغلى في السوق';
  else level = 'سعر عالي: أغلى من أغلب الإعلانات';
  const rows = [
    {headline:true, label:'السعر اللي سألت عنه', value: fmt(price) + ' ج.م'},
    ['حكم السعر', level],
    ...(tiny ? [] : [['ترتيبه وسط ' + a.n + ' إعلان', `أرخص من ${cheaperThan}% من الإعلانات`]]),
    ['نطاق الأسعار في العينة', ltrRange(fmt(a.min), fmt(a.max)) + ' ج.م'],
    ['الوسيط (نص العينة)', fmt(a.median) + ' ج.م']
  ];
  let target = a.median, kmNote = '';
  if(km){
    const withKm = listings.filter(l=>l.km != null);
    if(withKm.length >= 3){
      const near = [...withKm].sort((x, y2)=>Math.abs(x.km - km) - Math.abs(y2.km - km)).slice(0, 3);
      const nearAvg = near.reduce((s, l)=>s + l.price, 0) / near.length;
      const diff = Math.round((price - nearAvg) / nearAvg * 100);
      rows.push(['متوسط أقرب 3 إعلانات بعداد قريب من ' + fmt(km) + ' كم', fmt(nearAvg) + ' ج.م']);
      kmNote = diff > 0 ? ` بالنسبة لعربيات بعداد قريب من عدادك، سعرك أعلى بحوالي ${diff}%.` : diff < 0 ? ` بالنسبة لعربيات بعداد قريب من عدادك، سعرك أقل بحوالي ${Math.abs(diff)}%.` : ' سعرك قريب جدًا من عربيات بعداد مشابه.';
      target = nearAvg;
    }
  }
  if(!tiny && price > target * 1.03){ rows.push(['هدف تفاوض منطقي', 'لحد حوالي ' + fmt(Math.round(target / 1000) * 1000) + ' ج.م']); }
  const small = a.n < 3 ? ` العينة صغيرة (${a.n} إعلان) فالحكم مؤشر عام مش أكتر.` : '';
  return {
    text: `قارنت ${fmt(price)} ج.م بـ ${a.n} إعلان حقيقي حديث لـ ${model} موديل ${year}:`,
    card: rows,
    sources: a.sources.length ? a.sources : undefined,
    note: kmNote + small + ' المقارنة بأسعار العرض في إعلانات حقيقية، مش أسعار بيع نهائية، والمعاينة الفعلية (الدهان والحالة) بتفرق في السعر العادل.'
  };
}

/* ---------- 3) سلّم السنين ---------- */
function agentYearLadder(text){
  const n = normalize(text);
  if(!/الفرق (بين|ما بين)|فرق (السنه|السنين)|بين (سنه|سنين)|السنين|كل سنه|اهلاك|بتنزل كام|بتفرق/.test(n)) return null;
  const models = findAllKnownModels(text);
  if(models.length >= 2) return null;                                       // مقارنة موديلين مش سلم سنين
  const model = models[0] || lastModel;
  if(!model || !REAL_LISTINGS[model]) return null;
  const stats = [];
  Object.keys(REAL_LISTINGS[model]).forEach(y=>{
    const l = getFreshListings(model, Number(y)) || [];
    if(l.length){
      const kms = l.map(x=>x.km).filter(k=>k != null);
      stats.push({year:Number(y), n:l.length, median:agentMedian(l.map(x=>x.price)), km: kms.length ? Math.round(kms.reduce((s, k)=>s + k, 0) / kms.length) : null});
    }
  });
  stats.sort((a, b)=>b.year - a.year);
  if(stats.length < 2) return `معنديش إعلانات حديثة كفاية لـ ${model} في أكتر من سنة عشان أقارن بينهم (محتاج سنتين على الأقل). عندي: ${stats.map(s=>s.year + ' (' + s.n + ')').join('، ') || 'ولا سنة'}.`;
  lastModel = model;
  const rows = stats.map(s=>[`${s.year} — ${s.n === 1 ? 'إعلان واحد' : s.n + ' إعلان'}${s.km != null ? ' — عداد متوسط ' + fmt(s.km) + ' كم' : ''}`, fmt(s.median) + ' ج.م']);
  const asked = Array.from(new Set((toWesternDigits(text).match(/(?:19[89]\d|20[0-3]\d)/g) || []).map(Number)));
  const head = [];
  let note = '';
  if(asked.length >= 2){
    const hi = Math.max(...asked), lo = Math.min(...asked);
    const sHi = stats.find(s=>s.year === hi), sLo = stats.find(s=>s.year === lo);
    if(sHi && sLo){
      const d = sHi.median - sLo.median, pct = Math.round(d / sHi.median * 100);
      head.push({headline:true, label:`فرق الوسيط بين ${hi} و${lo}`, value: fmt(Math.abs(d)) + ' ج.م (' + Math.abs(pct) + '%)'});
    } else note = `مفيش إعلانات حديثة كفاية لسنة ${!sHi ? hi : lo}، فعرضتلك السنين اللي عندي. `;
  } else {
    const steps = [];
    for(let i = 0; i < stats.length - 1; i++){ if(stats[i].year - stats[i+1].year === 1) steps.push((stats[i].median - stats[i+1].median) / stats[i].median * 100); }
    if(steps.length){
      const avg = Math.round(steps.reduce((s, v)=>s + v, 0) / steps.length);
      note = avg >= 3
        ? `في المتوسط، كل سنة أحدث بتزيد حوالي ${avg}% عن اللي قبلها (من ${steps.length} مقارنة بين سنين متتالية). `
        : `الفرق بين السنين المتتالية في العينة صغير ومش منتظم (متوسطه حوالي ${Math.abs(avg)}%)، غالبًا بسبب اختلاف الفئات والعدادات وصغر العينة، فمينفعش أطلّع نسبة إهلاك ثابتة بثقة. `;
    }
  }
  return {
    text: `الوسيط لأسعار ${model} حسب السنة (من إعلانات حقيقية حديثة):`,
    card: [...head, ...rows],
    note: note + 'ده وسيط أسعار العرض في العينة، والفرق بيتأثر بالفئة والعداد والحالة. السنين اللي فيها إعلان واحد بس مؤشر ضعيف.'
  };
}

/* ---------- 4) قسط العربية اللي بنتكلم عنها / متابعة بموديل تاني بنفس السنة ---------- */
function agentContextActions(text){
  const n = normalize(text);
  if(lastModel && lastYear && /(قسط|اقسط|تقسيط)\s*(ها|ه|دي|ده|العربيه دي|الموديل ده)\b|(قسطها|اقسطها|اقسط دي)/.test(n)){
    const price = agentMoney(agentStripKmYear(text));
    const l = getFreshListings(lastModel, lastYear) || [];
    const base = price || (l.length ? agentMedian(l.map(x=>x.price)) : null);
    if(base){
      flow = {type:'loan', step:1, data:{price: Math.round(base)}};
      return `تمام، هحسب القسط على ${fmt(base)} ج.م ${price ? '' : `(وسيط ${lastModel} ${lastYear} من الإعلانات)`}. ${LOAN_STEPS[1].ask}`;
    }    return startLoanFlow();   // مفيش سعر حديث نبني عليه: نبدأ حساب القسط العادي ونسأله عن السعر
  }
  // "وسيراتو؟" / "طب كورولا" بعد سؤال سعر: نفس السنة اللي كنا بنتكلم عنها
  const words = n.split(/\s+/).filter(Boolean);
  const models = findAllKnownModels(text);
  if(lastYear && models.length === 1 && !agentYearOf(text) && words.length <= 5 && /^(و|طب|طيب|لو|وبالنسبه|ماشي)/.test(words[0]) && !/كويس|حلو|غالي|قسط|فرق|قارن/.test(n)){
    return buildPriceAnswer(models[0], lastYear, AGENT_CTX.km);
  }
  return null;
}

function agentInsights(text){
  return agentFrameRoute(text) || agentCoverage(text) || agentContextActions(text) || agentDealVerdict(text) || agentYearLadder(text) || agentListFollowUp(text);
}

/* ---------- 0) أسئلة التغطية: "عندك كام موديل/سنة للسيراتو؟" و"عندك كام إعلان؟" ---------- */
function agentCoverage(text){
  const n = normalize(text);
  if(!/(?:كم|كام)/.test(n)) return null;
  if(!/(?:عندك|عندكم|عندكوا|معاك|متاح|متوفر|موجود|بتغطي|بتعرض)/.test(n)) return null;
  if(/بكام|سعر|قسط|اشتري|ميزانيه|مليون|جنيه/.test(n)) return null;      // ده سؤال سعر مش سؤال تغطية
  const model = findAllKnownModels(text)[0] || (flow && flow.data && flow.data.model) || lastModel || null;
  if(model && REAL_LISTINGS[model]){
    const rows = [];
    let total = 0;
    Object.keys(REAL_LISTINGS[model]).map(Number).sort((a, b)=>b - a).forEach(y=>{
      const l = getFreshListings(model, y) || [];
      if(l.length){ total += l.length; rows.push([`${y}`, `${l.length === 1 ? 'إعلان واحد' : l.length + ' إعلان'} — وسيط ${fmt(agentMedian(l.map(x=>x.price)))} ج.م`]); }
    });
    if(!rows.length) return `معنديش دلوقتي إعلانات حديثة (أقل من 60 يوم) لـ ${model}. اتعمل عليه إعلانات قبل كده بس عدّى عليها وقت طويل، فمش هعرضلك أرقام قديمة.`;
    return {
      text: `عندي ${total === 1 ? 'إعلان واحد' : total + ' إعلان'} حقيقي حديث لـ ${model} في ${rows.length === 1 ? 'سنة واحدة' : rows.length + ' سنين'}:`,
      card: rows,
      note: `اكتب السنة اللي تهمك (مثلًا «${model} ${Math.max(...rows.map(r=>Number(r[0])))}») وأجيبلك كل الإعلانات ورينج الأسعار والعدادات.`
    };
  }
  // سؤال عام: كام إعلان وكام موديل في الموقع كله
  const per = [];
  let total = 0;
  Object.keys(REAL_LISTINGS).forEach(m=>{
    let c = 0;
    Object.keys(REAL_LISTINGS[m]).forEach(y=>{ c += (getFreshListings(m, Number(y)) || []).length; });
    if(c){ per.push([m, c]); total += c; }
  });
  per.sort((a, b)=>b[1] - a[1]);
  return {
    text: `عندي دلوقتي ${total} إعلان حقيقي حديث (أقل من 60 يوم) في ${per.length} موديل. أكتر الموديلات إعلانات:`,
    card: per.slice(0, 8).map(([m, c])=>[m, c + ' إعلان']),
    note: 'اكتب الموديل والسنة (زي «كورولا 2022»)، أو اسأل «عندك كام سنة للسيراتو؟»، وأجيبلك التفاصيل.'
  };
}

// اعتراض أو إحباط من المستخدم ("شكلك بتفهمش") — مينفعش نرد عليه بنفس السؤال تاني
function agentComplaint(text){
  const n = normalize(text);
  return /بتفهمش|مش بتفهم|مش فاهمني|شكلك (?:مش|بتفهم)|غبي|بتهرج|ردك (?:سيء|غلط)|كلامك غلط|ده غلط|مش ده اللي|ايه الهبل|انت ايه|مفيش فايده/.test(n);
}
const AGENT_FLOW_HELP = 'معلش، يمكن أنا اللي مفهمتش قصدك. اكتب طلبك في رسالة واحدة كاملة، زي:\n• «سيراتو 2015 عداد 90 الف» لسعر عربية\n• «عندك كام سنة للسيراتو؟» لمعرفة المتاح\n• «معايا 500 الف اشتري ايه» لاقتراحات\n• «احسب قسط» للتقسيط';

// بيمنع الفلو من تكرار نفس السؤال للأبد: بعد تكرار تاني بنقفل الفلو ونوضّح بدل ما نلف في دايرة
function agentFlowGuard(reply){
  if(!flow) return reply;
  if(typeof reply === 'string' && reply === flow._last){
    flow._fails = (flow._fails || 0) + 1;
    if(flow._fails >= 2){ flow = null; return AGENT_FLOW_HELP; }
  } else { flow._fails = 0; }
  if(flow) flow._last = typeof reply === 'string' ? reply : null;
  return reply;
}

// تلميح بالسنين المتاحة (من الإعلانات الحديثة) جنب سؤال "سنة الصنع كام؟"، عشان المستخدم يختار من اللي عندي فعلًا
function agentYearsHint(model){
  try{
    if(!REAL_LISTINGS[model]) return '';
    const ys = [];
    Object.keys(REAL_LISTINGS[model]).map(Number).sort((a, b)=>b - a).forEach(y=>{
      const c = (getFreshListings(model, y) || []).length;
      if(c) ys.push(`${y} (${c})`);
    });
    return ys.length ? `\n(المتاح عندي إعلانات حديثة لسنين: ${ys.join('، ')})` : '';
  }catch(e){ return ''; }
}

