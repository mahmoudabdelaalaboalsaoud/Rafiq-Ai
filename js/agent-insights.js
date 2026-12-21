/* ====================== ذكاء الأسعار (المرحلة 2) ======================
   ده الجزء اللي بيخلّي الوكيل خبير أسعار حقيقي مش بس بيفهم كلام:
   • متابعة السياق: "ارخص واحدة" / "فابريكا بس" / "تحت 1.2 مليون" / "اقل كيلومترات" على آخر موديل وسنة اتكلمنا عنهم.
   • حكم صفقة بالأرقام: "1,250,000 كويس؟" → ترتيب السعر وسط الإعلانات + مقارنة بعربيات بنفس العداد + هدف تفاوض.
   • سلّم السنين: الفرق بين سنة وسنة (بالوسيط) من الإعلانات الحقيقية.
   • قسط العربية اللي لسه بنتكلم عنها بضغطة، ومتابعة "وبالنسبة لسيراتو؟" بنفس السنة.
   كل رقم بيطلع من إعلاناتك الحديثة (أقل من 60 يوم) ومعاه حجم العينة، ولو العينة صغيرة بيقول كده صراحة. */
const AGENT_CTX = {km:null, budget:null, usage:null};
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
    else { const k = n.match(/مليون\s*و\s*(\d+(?:\.\d+)?)\s*الف/); if(k) v += parseFloat(k[1]) * 1000; }
    return v;
  }
  if(/مليونين/.test(n)) return 2e6;
  m = n.match(/(?:^|\s)(مليون)(?:\s*و?\s*(نص|ربع))?/);
  if(m){
    let v = 1e6 + (m[2]==='نص' ? 5e5 : m[2]==='ربع' ? 2.5e5 : 0);
    const k = n.match(/مليون\s*و\s*(\d+(?:\.\d+)?)\s*الف/); if(k) v += parseFloat(k[1]) * 1000;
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
  return agentBudgetAdvisor(text) || agentCoverage(text) || agentContextActions(text) || agentDealVerdict(text) || agentYearLadder(text) || agentListFollowUp(text);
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

/* ====================== مستشار الميزانية: "معايا 800 ألف، أجيب إيه؟ وتستحمل سفر؟" ======================
   مهم: معنديش سجل أعطال لأي موديل، فمش بحكم على "الأكثر تحمّلًا" من عندي. اللي بعمله ترتيب شفاف بمعايير
   معروفة ومكتوبة جنب النتيجة: توافر الموديل في السوق (عدد الإعلانات)، العداد، سنة الصنع، حالة الدهان المذكورة،
   وحجم/فئة العربية (الأكبر والأثقل غالبًا أريح وأثبت على الطريق). كله من إعلانات حقيقية حديثة. */
const AGENT_CAR_CLASS_RAW = {
  '3008':['suv','compact'],'5008':['suv','mid'],'سيراتو':['sedan','compact'],'كورولا':['sedan','compact'],'سبورتاج':['suv','compact'],
  'النترا':['sedan','compact'],'النترا HD':['sedan','compact'],'النترا AD':['sedan','compact'],'صني':['sedan','sub'],'اوبترا':['sedan','compact'],
  'mg5':['sedan','compact'],'تيجو 3':['suv','sub'],'تيجو':['suv','compact'],'اكسنت':['sedan','sub'],'فوكس':['sedan','compact'],'بيجو 301':['sedan','sub'],
  'توسان':['suv','compact'],'قشقاي':['suv','compact'],'بيكانتو':['hatch','micro'],'كريتا':['suv','sub'],'تيبو':['sedan','compact'],'MG ZS':['suv','sub'],
  'داستر':['suv','compact'],'سانديرو':['hatch','sub'],'ميجان':['sedan','compact'],'رينيجيد':['suv','sub'],'جراند شيروكي':['suv','large'],
  'X70 Plus':['suv','compact'],'F3':['sedan','compact'],'كادجار':['suv','compact'],'فلونس':['sedan','compact'],'لوجان':['sedan','sub'],
  'انسجنيا':['sedan','mid'],'سنترا':['sedan','compact'],'ليون':['hatch','compact'],'أريزو':['sedan','compact'],'إليزيه':['sedan','sub'],
  'سول':['hatch','sub'],'سيلتوس':['suv','sub'],'MG HS':['suv','compact'],'MG6':['sedan','mid'],'MG RX5':['suv','compact'],'اكسباندر':['mpv','compact'],
  'لانسر':['sedan','compact'],'ايدو':['sedan','compact'],'ياريس':['hatch','sub'],'كابتيفا':['suv','mid'],'كامري':['sedan','mid'],'فيرنا':['sedan','sub'],
  'سويفت':['hatch','sub'],'JS3':['suv','sub'],'تيجوان':['suv','compact'],'أوكتافيا':['sedan','compact'],'سيفيك':['sedan','compact'],'جولين':['suv','sub'],
  'سورينتو':['suv','mid'],'كارنيفال':['mpv','large'],'إرتيجا':['mpv','compact'],'فورتشنر':['suv','mid'],'سونج بلس':['suv','compact'],
  'اكس تريل':['suv','compact'],'أفيو':['sedan','sub'],'H6':['suv','compact'],'كودياك':['suv','mid'],'تيفولي':['suv','sub'],'تايرون':['suv','mid'],
  'كولراي':['suv','sub'],'C180':['sedan','compact'],'بيجو 508':['sedan','mid'],'راف فور':['suv','compact']
};
let AGENT_CAR_CLASS_N = null;
function agentCarClass(model){
  if(!AGENT_CAR_CLASS_N){ AGENT_CAR_CLASS_N = {}; Object.keys(AGENT_CAR_CLASS_RAW).forEach(k=>{ AGENT_CAR_CLASS_N[normalize(k)] = AGENT_CAR_CLASS_RAW[k]; }); }
  return AGENT_CAR_CLASS_N[normalize(model)] || null;
}
function agentClassLabel(c){
  if(!c) return '';
  const body = {sedan:'سيدان', suv:'SUV', hatch:'هاتشباك', mpv:'عائلية 7 راكب'}[c[0]];
  const size = {micro:'صغيرة جدًا', sub:'صغيرة', compact:'كومباكت', mid:'متوسطة', large:'كبيرة'}[c[1]];
  return c[0] === 'mpv' ? body : `${body} ${size}`;
}
const AGENT_CLAMP = (v)=>Math.max(0, Math.min(1, v));

function agentUsageOf(text){
  const n = normalize(text);
  return {
    travel: /سفر|مسافر|رحل|سفريات|طريق|ساحل|اسكندريه|الغردقه|شرم|اسوان|صعيد|مشاوير طويله|ضهر/.test(n),
    family: /عيله|اسره|اولاد|اطفال|ولاد|7 (?:افراد|راكب|كراسي)|سبع/.test(n),
    city: /زحمه|يومي|داخل البلد|مشوار الشغل/.test(n)
  };
}

// بيجمّع الإعلانات الحديثة في نطاق الميزانية حسب الموديل ويرتّبهم بمعايير معلنة
function agentRankModels(budget, usage){
  let lo = 0.7;
  const collect = (low)=>{
    const by = {};
    for(const m in REAL_LISTINGS){
      for(const y in REAL_LISTINGS[m]){
        (getFreshListings(m, Number(y)) || []).forEach(l=>{
          if(l.price <= budget * 1.03 && l.price >= budget * low){
            (by[m] = by[m] || []).push({...l, year:Number(y), tier:classifyCondition(l.note)});
          }
        });
      }
    }
    return by;
  };
  let by = collect(lo);
  if(Object.keys(by).filter(m=>by[m].length >= 2).length < 3){ lo = 0.45; by = collect(lo); }
  const ranked = [];
  Object.keys(by).forEach(m=>{
    const arr = by[m];
    if(arr.length < 2 && Object.keys(by).length > 3) return;       // موديل بإعلان واحد بس مش كفاية للترشيح لو فيه بدائل
    const kms = arr.map(x=>x.km).filter(k=>k != null);
    const medKm = kms.length ? agentMedian(kms) : null;
    const medYear = agentMedian(arr.map(x=>x.year));
    const share = (t)=>arr.filter(x=>x.tier === t).length / arr.length;
    const cond = share('excellent') + 0.6 * share('fair') + 0.35 * share('unknown');
    const cls = agentCarClass(m);
    const travelF = cls ? ({large:1, mid:1, compact:0.85, sub:0.6, micro:0.3}[cls[1]] * (cls[0] === 'hatch' ? 0.85 : 1)) : 0.6;
    const familyF = cls ? (cls[0] === 'mpv' ? 1 : cls[0] === 'suv' ? ({mid:0.95, large:1, compact:0.8, sub:0.6}[cls[1]] || 0.6) : cls[0] === 'sedan' ? 0.6 : 0.3) : 0.5;
    const a = AGENT_CLAMP(arr.length / 8), k = medKm == null ? 0.4 : AGENT_CLAMP((200000 - medKm) / 170000), y = AGENT_CLAMP((medYear - 2012) / 13);
    let score;
    if(usage.travel) score = 0.25 * travelF + 0.25 * k + 0.15 * y + 0.20 * cond + 0.15 * a;
    else if(usage.family) score = 0.35 * familyF + 0.20 * k + 0.15 * y + 0.15 * cond + 0.15 * a;
    else score = 0.30 * k + 0.20 * y + 0.25 * cond + 0.25 * a;
    ranked.push({model:m, n:arr.length, arr, medKm, medYear:Math.round(medYear), cond, cls, score,
      pmin:Math.min(...arr.map(x=>x.price)), pmax:Math.max(...arr.map(x=>x.price)),
      years:Array.from(new Set(arr.map(x=>x.year))).sort((p, q)=>q - p), exShare:Math.round(share('excellent') * 100)});
  });
  ranked.sort((p, q)=>q.score - p.score || p.pmin - q.pmin);
  return {ranked, lo};
}

function agentBudgetAdvisor(text){
  const n = normalize(text);
  if(findAllKnownModels(text).length) return null;                        // موديل محدد = سؤال سعر/حكم صفقة
  let budget = agentMoney(agentStripKmYear(text));
  const hasWords = /عربي|سياره|نوع|موديل|اشتري|اجيب|هجيب|يجيب|اختار|رشح|تنصح/.test(n);
  const followUp = !budget && AGENT_CTX.budget && /(?:المبلغ|الميزانيه|ميزانيتي|الفلوس)\s*(?:ده|دي|دا|دول)?|في حدود المبلغ/.test(n) && /احسن|افضل|انسب|موديل|نوع|ترشح|تنصح/.test(n);
  if(followUp) budget = AGENT_CTX.budget;
  if(!budget || budget < 100000 || budget > 20000000) return null;
  const hasBudgetPhrase = followUp || /معايا|معايه|ميزانيت|حدود|مبلغ|عندي|بمبلغ|ب\s*\d|اشتري ب|اجيب ب/.test(n);
  const wantsAdvice = /اشتري|اجيب|هجيب|يجيب|نوع|موديل|احسن|افضل|انسب|كويس|تنصح|ترشح|رشح|مناسب|ايه|عايز|عاوز|محتاج|نفسي|ناوي|هشتري|ابغي/.test(n);
  if(!(hasWords && hasBudgetPhrase && wantsAdvice) && !followUp) return null;
  if(/قسط|اقسط|تقسيط|بكام|سعر/.test(n) && !/نوع|موديل|احسن|افضل/.test(n)) return null;

  AGENT_CTX.budget = budget;
  const usage = agentUsageOf(text);
  if(usage.travel || usage.family || usage.city) AGENT_CTX.usage = usage; else if(followUp && AGENT_CTX.usage) Object.assign(usage, AGENT_CTX.usage);
  const {ranked, lo} = agentRankModels(budget, usage);
  if(!ranked.length){
    return `معنديش إعلانات حديثة قريبة من ${fmt(budget)} ج.م. جرّب ميزانية أعلى شوية، أو اسأل عن موديل معين وأقولك رينج أسعاره.`;
  }
  const top = ranked.slice(0, 3);
  const purpose = usage.travel ? 'للسفر' : usage.family ? 'للعيلة' : 'كقيمة';
  const rows = [];
  rows.push({headline:true, label:`أفضل ترشيح ${purpose} في حدود ${fmt(budget)} ج.م`, value:`${top[0].model}${top[0].cls ? ' (' + agentClassLabel(top[0].cls) + ')' : ''}`});
  top.forEach((r, i)=>{
    const bits = [`${r.n} إعلان`, `${r.years.length === 1 ? 'موديل ' + r.years[0] : 'موديلات ' + r.years.join('/')}`, `${fmt(r.pmin)}${r.pmin === r.pmax ? '' : ' – ' + fmt(r.pmax)} ج.م`];
    if(r.medKm != null) bits.push(`عداد متوسط ${fmt(Math.round(r.medKm / 1000) * 1000)} كم`);
    if(r.exShare) bits.push(`${r.exShare}% فابريكا بالكامل`);
    rows.push([`${i + 1}) ${r.model}`, bits.join(' · ')]);
  });
  // أفضل إعلانات من أول موديلين (عداد أقل + دهان أحسن + أحدث)
  const pickAds = [];
  top.slice(0, 2).forEach((r, i)=>{
    const tierRank = {excellent:0, fair:1, unknown:2, attention:3};
    const best = [...r.arr].sort((p, q)=>(tierRank[p.tier] - tierRank[q.tier]) || ((p.km == null ? 1e9 : p.km) - (q.km == null ? 1e9 : q.km)) || (q.year - p.year));
    pickAds.push(...best.slice(0, i === 0 ? 2 : 1).map(x=>({ad:x, model:r.model})));
  });
  pickAds.forEach(({ad, model})=>{ const row = buildListingRows([ad], model, ad.year)[0]; rows.push(row); });
  const crit = usage.travel
    ? 'معايير الترتيب: حجم/فئة العربية (الأكبر أريح على الطريق)، العداد، السنة، حالة الدهان المذكورة، وتوافر الموديل في السوق.'
    : usage.family ? 'معايير الترتيب: المساحة والفئة، العداد، السنة، حالة الدهان المذكورة، وتوافر الموديل.' : 'معايير الترتيب: العداد، السنة، حالة الدهان المذكورة، وتوافر الموديل في السوق.';
  const honest = 'معنديش سجل أعطال لأي موديل، فده ترتيب بالأرقام دي مش حكم على الأعطال؛ اسأل ناس بتملك نفس العربية واعمل فحص كمبيوتر.';
  const travelTip = usage.travel ? ' قبل أي سفر: افحص الكاوتش (وعمره) والفرامل والتبريد والزيت والبطارية والتكييف، وجرّب العربية 20-30 دقيقة على طريق سريع.' : '';
  return {
    text: `في حدود ${fmt(budget)} ج.م${lo < 0.7 ? ' (وسّعت البحث لأسعار أقل شوية عشان أرشح من اختيارات أكتر)' : ''}، ده أنسب ${top.length === 1 ? 'موديل' : top.length + ' موديلات'} ${purpose} من إعلانات حقيقية حديثة:`,
    card: rows,
    keepOrder: false,
    note: `${crit} ${honest}${travelTip}`
  };
}
