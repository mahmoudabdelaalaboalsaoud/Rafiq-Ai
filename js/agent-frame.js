/* ====================== المرحلة 4: الفهم المنظّم للسؤال (Query Frame) + معالجات الأسئلة المركّبة ======================
   بدل ما كل سؤال يتفهم بكلمة مفتاحية، بنفكّك الجملة لخانات: موديلات/ماركات/دولة المنشأ/ميزانية (تحت أو في حدود)/
   ناقل الحركة/نوع الجسم/استخدام (سفر، عيلة)/سيارة جديدة، وبعدين نشغّل المعالج المناسب على بياناتك الحقيقية:
   تقييم بعداد وحالة، مقارنة وحيرة بين موديلين، أسعار ماركة، سيارة جديدة، المفاضلة بين الكوري والياباني والصيني،
   ومستشار الميزانية بفلاتر. كل رقم من إعلانات حديثة، وأي حاجة معنديش بيانات عنها بقولها صراحة. */

/* ---------- قواميس ---------- */
const AGENT_ORIGIN_BRANDS = {
  korean:['هيونداي','كيا','سانج يونج','كي جي ام','جينيسيس'],
  japanese:['تويوتا','نيسان','هوندا','ميتسوبيشي','سوزوكي','مازدا','سوبارو','دايهاتسو','لكزس'],
  chinese:['شيري','ام جي','جيلي','بي واي دي','جاك','شانجان','هافال','جريت وول','جيتور','كايي','ديبال'],
  european:['فولكس فاجن','سكودا','اودي','بي ام دبليو','بي إم دبليو','مرسيدس','أوبل','رينو','بيجو','سيتروين','فيات','سيات','ميني كوبر'],
  american:['شيفروليه','فورد','جيب']
};
const AGENT_ORIGIN_LABEL = {korean:'كورية', japanese:'يابانية', chinese:'صينية', european:'أوروبية', american:'أمريكية'};
const AGENT_BRAND_ALIAS = {'وينو':'رينو','رينول':'رينو','رينولت':'رينو','رينوه':'رينو','تيوتا':'تويوتا','هيوندا':'هيونداي','هونداي':'هيونداي','بي ام':'بي ام دبليو','bmw':'بي ام دبليو','بيام':'بي ام دبليو','مرسديس':'مرسيدس','متسوبيشي':'ميتسوبيشي','شيفرليه':'شيفروليه','شفروليه':'شيفروليه'};
const AGENT_MODEL_ALIAS = {'كارنفال':'كارنيفال','كرنفال':'كارنيفال','كارنيفال':'كارنيفال','سورنتو':'سورينتو','سبورتج':'سبورتاج','اريزو 5':'أريزو','أريزو 5':'أريزو'};

function agentOriginOfBrand(brand){
  if(!brand) return null;
  const nb = normalize(brand);
  for(const o in AGENT_ORIGIN_BRANDS){ if(AGENT_ORIGIN_BRANDS[o].some(b=>normalize(b) === nb)) return o; }
  return null;
}
function agentOriginsIn(n){
  const o = [];
  if(/كوري|كوريه|كوريا|كورى/.test(n)) o.push('korean');
  if(/ياباني|يابانيه|اليابان|يابانى/.test(n)) o.push('japanese');
  if(/صيني|صينيه|الصين|صينى/.test(n)) o.push('chinese');
  if(/اوروبي|اوربي|اوروبا|الماني|المانيا|فرنسي|فرنساوي|ايطالي/.test(n)) o.push('european');
  if(/امريكي|امريكاني|امريكا/.test(n)) o.push('american');
  return o;
}
function agentBrandsIn(text){
  const n = normalize(text);
  const out = [];
  const add = (b)=>{ if(b && !out.includes(b)) out.push(b); };
  const has = (term)=>{ const t = normalize(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return new RegExp('(?:^|\\s)(?:ال|وال|بال|لل|و|ب|ل)?' + t + '(?=\\s|$)').test(n); };   // "الرينو" و"للرينو" و"بالرينو"
  Object.keys(AGENT_BRAND_ALIAS).forEach(a=>{ if(has(a)) add(AGENT_BRAND_ALIAS[a]); });
  for(const b in BRAND_MODELS){ if(has(b)) add(b); }
  if(typeof UNTRACKED_BRANDS !== 'undefined') UNTRACKED_BRANDS.forEach(b=>{ if(has(b)) add(b); });
  ['اودي','مازدا','سوبارو','دايهاتسو','لكزس','جينيسيس'].forEach(b=>{ if(has(b)) add(b); });
  return out;
}
function agentBrandOf(model){
  let b = brandOfModel(model);
  if(!b && typeof shareBrandOf === 'function') b = shareBrandOf({model});
  return b || null;
}
function agentTransOf(note){
  const n = normalize(note || '');
  if(/اوتوماتيك|اتوماتيك|اوتماتيك|(?:^|\s)اوتو(?:\s|$)|cvt|dct|دبل كلتش|تيبترونيك/.test(n)) return 'auto';
  if(/مانيوال|مانوال|يدوي|جير عادي/.test(n)) return 'manual';
  return null;
}
function agentBudgetFrom(text){
  const b = agentMoney(agentStripKmYear(text));
  if(b) return b;
  const n = toWesternDigits(normalize(text));
  // "معايا 450" = 450 ألف، و"في سعر 2200" = 2.2 مليون (رقم من 3-4 خانات بعد كلمة ميزانية/سعر، مش سنة)
  const strong = n.match(/(?:معايا|معايه|ميزانيتي|ميزانيه|حدود|تحت|اقل من|لحد|بمبلغ|عندي|مبلغ)\s*(\d{3,4})(?!\d)/);
  if(strong){ const v = parseInt(strong[1]); if(v >= 100 && v <= 9999) return v * 1000; }
  const weak = n.match(/(?:في سعر|بسعر|سعر|في|ب)\s*(\d{3,4})(?!\d)(?!\s*(?:كم|كيلو))/);
  if(weak){ const v = parseInt(weak[1]); if(v >= 100 && v <= 9999 && !(v >= 1980 && v <= 2035)) return v * 1000; }
  return null;
}

// كل موديل اتذكر في الجملة مع السنة اللي جنبه (لو فيه): [{model, year}] بترتيب ظهورهم
function agentModelMentions(text){
  const n = normalize(toWesternDigits(text)).replace(/(?:^|\s)(?:ال)?(?:مليون|مليونين|مليار)\S*/g, ' ');
  const found = [];
  const push = (model, token)=>{
    const k = normalize(token); if(k.length < 3) return;
    let from = 0, idx;
    while((idx = n.indexOf(k, from)) >= 0){
      const before = n[idx - 1], after = n[idx + k.length];
      const okB = !before || !/[\u0621-\u064A\w]/.test(before) || /^(?:ال|و|ب|ل)$/.test(n.slice(Math.max(0, idx - 2), idx)) || /[وبل]/.test(before);
      const okA = !after || !/[\u0621-\u064A\w]/.test(after) || /[هةيا]/.test(after);
      if(okB && okA){ found.push({model, idx, end: idx + k.length}); break; }
      from = idx + 1;
    }
  };
  Object.keys(REAL_LISTINGS).forEach(key=>push(key, key));
  Object.keys(AGENT_MODEL_ALIAS).forEach(al=>{ const key = AGENT_MODEL_ALIAS[al]; if(REAL_LISTINGS[key]) push(key, al); });
  // نشيل الموديل اللي جوه موديل أطول (تيجو جوه تيجو 7)
  const keep = found.filter(a=>!found.some(b=>b !== a && b.idx <= a.idx && b.end >= a.end && (b.end - b.idx) > (a.end - a.idx)));
  const uniq = [];
  keep.sort((a, b)=>a.idx - b.idx).forEach(a=>{ if(!uniq.some(u=>u.model === a.model)) uniq.push(a); });
  const years = [];
  const re = /(?:^|\D)(19[89]\d|20[0-3]\d)(?=\D|$)/g; let m;
  while((m = re.exec(n))){ years.push({y:Number(m[1]), idx:m.index + (m[0].length - 4)}); }
  return uniq.map(a=>{
    let best = null, bd = 1e9;
    years.forEach(y=>{ const d = y.idx >= a.end ? y.idx - a.end : (a.idx - (y.idx + 4)) + 6; if(d >= 0 && d < bd && d <= 22){ bd = d; best = y.y; } });
    return {model:a.model, year:best, idx:a.idx};
  });
}
// ماركة غير متابعة (زي BMW X3 2024): [{brand, name, year}]
function agentUntrackedMentions(text){
  const out = [];
  const t = toWesternDigits(text);
  const brands = agentBrandsIn(text).filter(b=>typeof UNTRACKED_BRANDS !== 'undefined' && UNTRACKED_BRANDS.some(u=>normalize(u) === normalize(b)));
  brands.forEach(b=>{
    const m = t.match(/\b([A-Za-z]{1,3}\s?\d{1,3}[A-Za-z]?)\b/);
    const y = (t.match(/(?:^|\D)(19[89]\d|20[0-3]\d)(?=\D|$)/) || [])[1];
    const label = b === 'بي ام دبليو' || b === 'بي إم دبليو' ? 'BMW' : b;
    out.push({brand:b, name: [label, m ? m[1].replace(/\s/g, '').toUpperCase() : ''].filter(Boolean).join(' '), year: y ? Number(y) : null});
  });
  return out;
}

function agentFrame(text){
  const n = normalize(toWesternDigits(text));
  const frame = {n, text};
  frame.models = agentModelMentions(text);
  frame.brands = agentBrandsIn(text);
  frame.origins = agentOriginsIn(n);
  frame.trans = /اوتوماتيك|اتوماتيك|اوتماتيك|(?:^|\s)اوتو(?:\s|$)|automatic/.test(n) ? 'auto' : /مانيوال|مانوال|يدوي|manual/.test(n) ? 'manual' : null;
  frame.body = /سيدان/.test(n) ? 'sedan' : /suv|اس يو في|(?:^|\s)جيب(?:\s|$)|كروس|دفع رباعي/.test(n) ? 'suv' : /هاتشباك|هاتش/.test(n) ? 'hatch' : /عائلي|عايليه|7 راكب|سبع كراسي|ميني فان|فان(?:\s|$)/.test(n) ? 'mpv' : null;
  frame.budget = agentBudgetFrom(text);
  frame.under = /تحت|اقل من|لحد|مش اكتر|مايزيدش|ماتزيدش|اقصاه|مش اعلي|مش اعلى/.test(n);
  frame.isNew = /(?:^|\s)(?:ال)?جديد(?:ه|ة)?(?:\s|$)|زيرو|0 كم|موديل السنه/.test(n);
  frame.compare = /(?:^|\s)(?:ولا|ام|او)\s|محتار|اختار|قارن|الفرق|مقارنه|احسن|افضل/.test(n);
  frame.usage = agentUsageOf(text);
  frame.priceWords = /بكام|بكم|سعر|اسعار|كام|كم|تسوي|تساوي|قيمه/.test(n);
  return frame;
}

/* ---------- أدوات إحصاء ---------- */
function agentStats(arr){
  const prices = arr.map(x=>x.price), kms = arr.map(x=>x.km).filter(k=>k != null);
  return {n:arr.length, min:Math.min(...prices), max:Math.max(...prices), med:agentMedian(prices), medKm: kms.length ? agentMedian(kms) : null};
}
function agentBestYear(model){
  let best = null, bn = 0;
  Object.keys(REAL_LISTINGS[model] || {}).forEach(y=>{ const c = (getFreshListings(model, Number(y)) || []).length; if(c > bn){ bn = c; best = Number(y); } });
  return best;
}
const AGENT_RANGE = (a)=> a.min === a.max ? `${fmt(a.min)} ج.م` : `${fmt(a.min)} – ${fmt(a.max)} ج.م`;

/* ---------- 1) تقييم بعداد وحالة: "لو واحدة عدادها 80 ألف وفابريكا تسوي كام؟" ---------- */
function agentValuation(text, f, forced){
  const km = forced ? forced.km : extractKm(text);
  if(!km) return null;
  const n = f.n;
  if(!forced){
    if(!/تسوي|تساوي|سعرها|بكام|بكم|قيمتها|ثمنها|كام|كم سعر/.test(n)) return null;
    if(/معايا|معايه|ميزانيت|اشتري ايه|اجيب ايه/.test(n)) return null;
  }
  const tier = forced ? forced.tier : (/فابريكا|فبريكا|من غير (?:رش|دهان)|بدون (?:رش|دهان)|مش (?:مرشوش|مدهون)/.test(n) ? 'excellent' : /رش جزئي|مرشوش/.test(n) ? 'fair' : null);
  const mm = f.models[0];
  const model = mm ? mm.model : lastModel;
  const year = (mm && mm.year) || agentYearOf(text) || lastYear;
  if(!model || !year){
    AGENT_CTX.pendingVal = {km, tier};
    return `تمام، بعداد ${fmt(km)} كم${tier === 'excellent' ? ' وفابريكا بالكامل' : ''}. قولّي أنهي موديل وسنة (مثلًا «كورولا 2022») وأقدّرلك السعر من الإعلانات الحقيقية.`;
  }
  AGENT_CTX.pendingVal = null;
  const all = (getFreshListings(model, year) || []).map(x=>({...x, tier:classifyCondition(x.note)}));
  if(!all.length) return `معنديش إعلانات حديثة لـ ${model} موديل ${year} عشان أقدّر منها. جرّب سنة تانية قريبة، أو اسأل «عندك كام سنة لـ ${model}؟».`;
  lastModel = model; lastYear = year;
  const withKm = all.filter(x=>x.km != null);
  const pool = withKm.length >= 3 ? withKm : all;
  const byKm = [...pool].sort((a, b)=>Math.abs((a.km == null ? km : a.km) - km) - Math.abs((b.km == null ? km : b.km) - km));
  let near = byKm.slice(0, Math.min(5, byKm.length));
  let basis = `${near.length} إعلان بعداد قريب من ${fmt(km)} كم`;
  if(tier){
    const sub = near.filter(x=>x.tier === tier);
    const subAll = all.filter(x=>x.tier === tier);
    if(sub.length >= 2){ near = sub; basis = `${sub.length} إعلان بعداد قريب وحالة دهان مشابهة`; }
    else if(subAll.length >= 2){ near = subAll; basis = `${subAll.length} إعلان بنفس حالة الدهان (بغض النظر عن العداد)`; }
  }
  const st = agentStats(near);
  const tiny = near.length < 3;
  const lo = tiny ? st.min : Math.round(agentMedian(near.map(x=>x.price).filter((p, i, a)=>p <= agentMedian(a))) / 1000) * 1000;
  const hi = tiny ? st.max : Math.round(agentMedian(near.map(x=>x.price).filter((p, i, a)=>p >= agentMedian(a))) / 1000) * 1000;
  const rows = [
    {headline:true, label:`تقدير ${model} ${year} بعداد ${fmt(km)} كم${tier === 'excellent' ? ' وفابريكا بالكامل' : tier === 'fair' ? ' ورش جزئي' : ''}`, value: lo === hi ? `${fmt(lo)} ج.م` : `${fmt(lo)} – ${fmt(hi)} ج.م`},
    ['اعتمدت على', basis],
    ['الوسيط', `${fmt(Math.round(st.med / 1000) * 1000)} ج.م`]
  ];
  near.slice(0, 3).forEach(x=>rows.push(buildListingRows([x], model, year)[0]));
  const fact = all.filter(x=>x.tier === 'excellent'), non = all.filter(x=>x.tier !== 'excellent' && x.tier !== 'attention');
  let tierNote = '';
  if(tier === 'excellent' && fact.length >= 2 && non.length >= 2){
    const d = Math.round((agentMedian(fact.map(x=>x.price)) - agentMedian(non.map(x=>x.price))) / 1000) * 1000;
    tierNote = d > 0 ? ` في العينة، الفابريكا بالكامل أغلى من غيرها بوسيط حوالي ${fmt(d)} ج.م.` : d < 0 ? ` في العينة، الفابريكا بالكامل مش أغلى من غيرها (الفرق ${fmt(Math.abs(d))} ج.م)، فالعينة صغيرة ومختلفة الفئات.` : '';
  }
  return {
    text: `قدّرتلك السعر من إعلانات ${model} موديل ${year} الحديثة:`,
    card: rows,
    note: `${tiny ? `العينة صغيرة (${near.length} إعلان) فالتقدير مؤشر عام. ` : ''}التقدير من أسعار عرض مش أسعار بيع، والسعر الحقيقي بيتحدد بالمعاينة والتفاوض.${tierNote}`
  };
}

/* ---------- 2) مقارنة وحيرة بين موديلين ---------- */
const AGENT_CLASS_TRAITS = {
  'mpv-large':{pros:['مساحة وعدد مقاعد أكبر (7-8)','دخول وخروج أسهل للعيلة','شنطة وتجهيز عائلي'], cons:['أطول وأثقل في الركنة والزحمة','قيادتها أقل إحساسًا بالسيارة العادية']},
  'mpv-compact':{pros:['7 مقاعد بتكلفة أقل','عملية للعيلة'], cons:['أداء أبسط على الطريق السريع']},
  'suv-mid':{pros:['ارتفاع عن الأرض وإحساس بالثبات','شكل وتجهيزات غالبًا أغنى','مناسبة للسفر'], cons:['استهلاك وصيانة غالبًا أعلى من الأصغر']},
  'suv-large':{pros:['مساحة وقوة وثبات','مريحة جدًا في السفر'], cons:['استهلاك وصيانة وتأمين أغلى']},
  'suv-compact':{pros:['توازن بين المساحة والاقتصاد','ارتفاع مناسب للشوارع'], cons:['مقاعد 5 غالبًا']},
  'suv-sub':{pros:['اقتصادية وسهلة في الركنة','ارتفاع مناسب'], cons:['مساحة أقل وأداء أبسط على الطريق']},
  'sedan-mid':{pros:['راحة وثبات على الطريق','تجهيزات أعلى'], cons:['أغلى في الصيانة والتأمين']},
  'sedan-compact':{pros:['تكلفة تشغيل أقل غالبًا','ثبات كويس على الطريق'], cons:['ارتفاع ومساحة أقل من الـSUV']},
  'sedan-sub':{pros:['اقتصادية وسهلة في الزحمة والركنة'], cons:['مساحة وراحة أقل في السفر']},
  'hatch-sub':{pros:['عملية في المدينة'], cons:['راحة وثبات أقل في السفر الطويل']},
  'hatch-micro':{pros:['اقتصادية جدًا للمدينة'], cons:['مش مناسبة لسفر طويل أو عيلة كبيرة']},
  'hatch-compact':{pros:['حيوية وعملية'], cons:['مساحة محدودة']}
};
function agentClassKey(model){ const c = agentCarClass(model); return c ? `${c[0]}-${c[1]}` : null; }

function agentModelLine(model, year){
  const y = year || agentBestYear(model);
  const arr = y ? (getFreshListings(model, y) || []) : [];
  if(!arr.length) return {row:[`${model}${y ? ' ' + y : ''}`, 'معنديش إعلانات حديثة ليها'], has:false, model, year:y};
  const s = agentStats(arr);
  return {row:[`${model} ${y}`, `${s.n} إعلان · ${AGENT_RANGE(s)} · وسيط ${fmt(Math.round(s.med / 1000) * 1000)}${s.medKm != null ? ' · عداد متوسط ' + fmt(Math.round(s.medKm / 1000) * 1000) + ' كم' : ''}`], has:true, model, year:y, stats:s};
}
function agentDecide(a, b, usage){
  const ka = agentClassKey(a.model), kb = agentClassKey(b.model);
  const ta = AGENT_CLASS_TRAITS[ka], tb = AGENT_CLASS_TRAITS[kb];
  const out = [];
  const la = agentClassLabel(agentCarClass(a.model)), lb = agentClassLabel(agentCarClass(b.model));
  if(ta && tb){
    out.push(`${a.model} (${la}): ${ta.pros.slice(0, 2).join('، ')}. ${ta.cons[0] ? 'لكن ' + ta.cons[0] + '.' : ''}`);
    out.push(`${b.model} (${lb}): ${tb.pros.slice(0, 2).join('، ')}. ${tb.cons[0] ? 'لكن ' + tb.cons[0] + '.' : ''}`);
  }
  let verdict = '';
  const fam = (m)=>{ const c = agentCarClass(m); return !c ? 0.5 : c[0] === 'mpv' ? 1 : c[0] === 'suv' ? ({large:1, mid:0.95, compact:0.8, sub:0.6}[c[1]] || 0.6) : c[0] === 'sedan' ? 0.6 : 0.3; };
  const trv = (m)=>{ const c = agentCarClass(m); return !c ? 0.6 : ({large:1, mid:1, compact:0.85, sub:0.6, micro:0.3}[c[1]] * (c[0] === 'hatch' ? 0.85 : 1)); };
  if(usage.family && fam(a.model) !== fam(b.model)) verdict = `للعيلة الكبيرة: ${fam(a.model) > fam(b.model) ? a.model : b.model} أنسب (مساحة ومقاعد).`;
  else if(usage.travel && trv(a.model) !== trv(b.model)) verdict = `للسفر: ${trv(a.model) > trv(b.model) ? a.model : b.model} أريح غالبًا (حجم وثبات).`;
  else if(usage.city) verdict = 'للمدينة والزحمة: الأصغر والأخف أسهل وأوفر.';
  if(a.has && b.has){
    const cheaper = a.stats.med <= b.stats.med ? a : b, pricier = cheaper === a ? b : a;
    out.push(`من حيث السعر في بياناتي: ${cheaper.model} ${cheaper.year} أرخص من ${pricier.model} ${pricier.year} بوسيط حوالي ${fmt(Math.round((pricier.stats.med - cheaper.stats.med) / 1000) * 1000)} ج.م (موديلات مختلفة، فالمقارنة تقريبية).`);
  }
  return {points: out, verdict};
}
function agentCompareModels(text, f){
  const un = agentUntrackedMentions(text);
  const ms = f.models;
  if(!((ms.length >= 2) || (ms.length >= 1 && un.length >= 1))) return null;
  if(!f.compare && !/اختار|محتار|الفرق|بين/.test(f.n)) return null;
  const lines = ms.slice(0, 3).map(m=>agentModelLine(m.model, m.year));
  const card = lines.map(l=>l.row);
  un.forEach(u=>card.push([`${u.name}${u.year ? ' ' + u.year : ''}`, `ماركة مش بتابع إعلاناتها، فمعنديش أسعار ليها`]));
  const usage = Object.assign({}, f.usage);
  let note = '', decision = null;
  if(lines.length >= 2){
    decision = agentDecide(lines[0], lines[1], usage);
    AGENT_CTX.pair = [lines[0].model, lines[1].model];
    note = decision.points.join(' ') + (decision.verdict ? ' ' + decision.verdict : ' قولّي هتستخدمها في إيه (عيلة كبيرة؟ سفر؟ مدينة؟) وأرجّحلك.');
  } else if(lines.length === 1 && un.length){
    note = `ماعنديش إعلانات ${un[0].name}، فمش هقدر أقارن الأسعار. ده اللي عندي عن ${lines[0].model}، ولو عايز مقارنة فعلية اسأل عن سعر ${un[0].name} من التوكيل أو المنصات.`;
  }
  return {text: 'ده اللي عندي من إعلانات حقيقية حديثة:', card, note: note + ' معنديش سجل أعطال لأي موديل، فالمقارنة بالسعر والفئة والأرقام اللي في الإعلانات.'};
}
// متابعة بعد "محتار بين X وY": المستخدم بيقول استخدامه ("عيلة 6 أفراد") فنرجّح
function agentPairFollowUp(text, f){
  if(!AGENT_CTX.pair) return null;
  const u = f.usage;
  if(!(u.family || u.travel || u.city)) return null;
  const [a, b] = AGENT_CTX.pair.map(m=>agentModelLine(m, null));
  const d = agentDecide(a, b, u);
  AGENT_CTX.pair = null;
  return `حسب استخدامك: ${d.verdict || 'الفرق بينهم محدود في الاستخدام ده، والأهم الحالة والعداد والفئة للإعلان نفسه.'} ${d.points.join(' ')} (من غير سجل أعطال، فاعمل فحص كمبيوتر للعربية اللي هتختارها).`;
}

/* ---------- 3) أسعار ماركة كاملة: "الرينو أسعارها كام؟" ---------- */
function agentBrandOverview(text, f){
  if(f.models.length || !f.brands.length || f.budget) return null;
  const bare = f.n.split(/\s+/).filter(Boolean).length <= 3;           // الماركة لوحدها ("شيري" أو "عربيات كيا")
  if(!f.priceWords && !bare && !/عندك|ايه|موديلات|عربيات/.test(f.n)) return null;
  const brand = f.brands[0];
  const isTracked = !!BRAND_MODELS[brand];
  if(!isTracked) return `معنديش إعلانات لماركة ${brand} (مش من الماركات اللي بتابعها). اسأل عن موديل من الماركات المتابعة، أو اكتب «عندك كام إعلان؟» وأقولك المتاح.`;
  const rows = [];
  const seen = new Set();
  BRAND_MODELS[brand].forEach(d=>{
    const key = findKnownModel(d) || d;
    if(seen.has(key) || !REAL_LISTINGS[key]) return; seen.add(key);
    let all = [];
    Object.keys(REAL_LISTINGS[key]).forEach(y=>(getFreshListings(key, Number(y)) || []).forEach(l=>all.push({...l, year:Number(y)})));
    if(!all.length) return;
    const s = agentStats(all), ys = all.map(x=>x.year);
    rows.push({key, min:s.min, row:[key, `${s.n} إعلان · موديلات ${Math.min(...ys)}${Math.min(...ys) === Math.max(...ys) ? '' : '–' + Math.max(...ys)} · ${AGENT_RANGE(s)}`]});
  });
  if(!rows.length) return `معنديش إعلانات حديثة (أقل من 60 يوم) لموديلات ${brand} دلوقتي.`;
  rows.sort((a, b)=>a.min - b.min);
  lastModel = null;
  return {text: `${brand}: عندي إعلانات حديثة لـ ${rows.length} موديل (مرتبين من الأرخص):`, card: rows.map(r=>r.row), note: 'اكتب اسم الموديل والسنة (زي «' + rows[0].key + ' 2022») وأجيبلك كل الإعلانات ورينج العدادات.'};
}

/* ---------- 4) سيارة جديدة (زيرو) ---------- */
function agentNewCar(text, f){
  if(!f.isNew || !f.priceWords) return null;
  if(!f.models.length && !f.brands.length) return null;
  const mm = f.models[0];
  const head = 'معنديش قايمة أسعار الزيرو الرسمية، لأنها بتتغير بقرارات التوكيل والسوق، فمش هقولك رقم من عندي. الأدق تسأل التوكيل أو صفحاته الرسمية.';
  if(mm){
    const years = Object.keys(REAL_LISTINGS[mm.model] || {}).map(Number).sort((a, b)=>b - a);
    const rows = [];
    years.forEach(y=>{ if(rows.length >= 3) return; const l = getFreshListings(mm.model, y) || []; if(l.length){ const s = agentStats(l); rows.push([`${mm.model} ${y}`, `${s.n} إعلان مستعمل · ${AGENT_RANGE(s)}${s.medKm != null ? ' · عداد متوسط ' + fmt(Math.round(s.medKm / 1000) * 1000) + ' كم' : ''}`]); } });
    if(rows.length) return {text: `${head} ده أحدث ما عندي من إعلانات ${mm.model} المستعملة:`, card: rows, note: 'العربية المستعملة بسنة حديثة وعداد قليل ممكن تكون بديل أوفر من الزيرو، بس لازم معاينة وفحص.'};
    return `${head} ومعنديش إعلانات حديثة لـ ${mm.model} مستعملة دلوقتي.`;
  }
  return `${head} لو تحب اسأل عن موديل معين وأوريك أحدث الإعلانات المستعملة له.`;
}

/* ---------- 5) كوري ولا ياباني ولا صيني: إرشاد + أرقام السوق من بياناتك ---------- */
function agentOriginStats(origins){
  const stats = {};
  origins.forEach(o=>{ stats[o] = {n:0, prices:[], kms:[], models:new Set()}; });
  for(const m in REAL_LISTINGS){
    const brand = agentBrandOf(m), o = agentOriginOfBrand(brand);
    if(!o || !stats[o]) continue;
    for(const y in REAL_LISTINGS[m]){
      (getFreshListings(m, Number(y)) || []).forEach(l=>{ stats[o].n++; stats[o].prices.push(l.price); if(l.km != null) stats[o].kms.push(l.km); stats[o].models.add(m); });
    }
  }
  return stats;
}
function agentOriginGuide(text, f){
  if(f.budget && f.origins.length) return null;                       // ميزانية + دولة = مستشار الميزانية بفلتر
  const compareLike = f.origins.length >= 2 || (f.origins.length === 1 && /(?:احسن|افضل|ايه الفرق|مقارنه|علي حسب|على حسب)/.test(f.n) && /(?:ولا|ام|او|الفرق)/.test(f.n));
  if(!compareLike) return null;
  const origins = f.origins.length >= 2 ? f.origins : ['korean', 'japanese', 'chinese'];
  const st = agentOriginStats(origins);
  const card = origins.map(o=>{
    const s = st[o];
    return [AGENT_ORIGIN_LABEL[o], s.n ? `${s.n} إعلان حديث · ${s.models.size} موديل · وسيط ${fmt(Math.round(agentMedian(s.prices) / 1000) * 1000)} ج.م${s.kms.length ? ' · عداد متوسط ' + fmt(Math.round(agentMedian(s.kms) / 1000) * 1000) + ' كم' : ''}` : 'مفيش إعلانات حديثة عندي'];
  });
  const T = {
    japanese:'اليابانية: غالبًا سمعتها قوية في التحمّل وإعادة البيع، وأسعارها غالبًا أعلى لنفس الفئة.',
    korean:'الكورية: تجهيزات كتير وأسعار منافسة وتوكيلات نشطة، وتحمّلها كويس عادة.',
    chinese:'الصينية: إمكانيات وتجهيزات كتير بسعر أقل، لكن تاريخ قطع الغيار وإعادة البيع أقل، وبيختلف جدًا من ماركة لماركة.',
    european:'الأوروبية: قيادة وثبات أفضل غالبًا، لكن الصيانة وقطع الغيار أغلى.',
    american:'الأمريكية: غالبًا مساحات وقوة، واستهلاك وصيانة أعلى وقطع غيار أقل انتشارًا.'
  };
  return {
    text: 'مفيش دولة أفضل بالمطلق، دي على حسب أولوياتك. الخلاصة العامة (والاستثناءات كتير):',
    card,
    note: `${origins.map(o=>T[o]).join(' ')} الأهم من بلد المنشأ: توافر التوكيل وقطع الغيار، وحالة العربية نفسها وسجل صيانتها. الأرقام فوق من إعلاناتك الحديثة (حضور السوق مش جودة). قولّي ميزانيتك واستخدامك (مثلًا «أفضل كورية في 900 ألف») وأرتّبلك الاختيارات.`
  };
}

/* ---------- 6) مستشار الميزانية بفلاتر (دولة/فتيس/نوع/سفر/عيلة/تحت كذا) ---------- */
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
    family: /عيله|اسره|اولاد|اطفال|ولاد|7 (?:افراد|راكب|كراسي)|سبع|افراد/.test(n),
    city: /زحمه|يومي|داخل البلد|مشوار الشغل/.test(n)
  };
}

function agentRankModels(budget, usage, filters){
  filters = filters || {};
  let lo = filters.under ? 0.5 : 0.7;
  const keepModel = (m)=>{
    if(filters.origins && filters.origins.length){
      const o = agentOriginOfBrand(agentBrandOf(m));
      if(!o || !filters.origins.includes(o)) return false;
    }
    if(filters.body){ const c = agentCarClass(m); if(!c || c[0] !== filters.body) return false; }
    return true;
  };
  const collect = (low, useTrans)=>{
    const by = {};
    for(const m in REAL_LISTINGS){
      if(!keepModel(m)) continue;
      for(const y in REAL_LISTINGS[m]){
        (getFreshListings(m, Number(y)) || []).forEach(l=>{
          if(l.price > budget * (filters.under ? 1.0 : 1.03) || l.price < budget * low) return;
          if(useTrans && filters.trans && agentTransOf(l.note) !== filters.trans) return;
          (by[m] = by[m] || []).push({...l, year:Number(y), tier:classifyCondition(l.note)});
        });
      }
    }
    return by;
  };
  let by = collect(lo, true);
  let transNote = null;
  if(filters.trans){
    const total = Object.values(collect(lo, false)).reduce((s, a)=>s + a.length, 0);
    const matched = Object.values(by).reduce((s, a)=>s + a.length, 0);
    if(matched < 2 && total){
      by = collect(lo, false);
      transNote = `فيه ${total} إعلان في نطاقك، لكن ${matched ? 'بس ' + matched : 'مفيش'} منهم ذكروا إن ناقل الحركة ${filters.trans === 'auto' ? 'أوتوماتيك' : 'مانيوال'}، والباقي ماذكرش النوع. فعرضتلك كل المتاح، وتأكد من الفتيس مع البايع.`;
    }
  }
  if(Object.keys(by).filter(m=>by[m].length >= 2).length < 3){ lo = 0.45; by = collect(lo, !transNote); }
  const ranked = [];
  // لو فيه 3 موديلات أو أكتر عندهم 3 إعلانات فأكتر، منرشحش موديل بإعلانين بس (عينة ضعيفة)
  const minN = Object.values(by).filter(a=>a.length >= 3).length >= 3 ? 3 : 2;
  Object.keys(by).forEach(m=>{
    const arr = by[m];
    if(arr.length < minN && Object.keys(by).length > 3) return;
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
    else score = 0.20 * k + 0.20 * y + 0.20 * cond + 0.15 * a + 0.25 * travelF;
    // قربه من الميزانية: اللي بيتكلم عن 2.2 مليون مش عايز عربية بنص السعر (وزن 15% عشان ماتسيطرش على باقي المعايير)
    const prox = AGENT_CLAMP(1 - Math.abs(1 - agentMedian(arr.map(x=>x.price)) / budget) / 0.5);
    score = 0.85 * score + 0.15 * prox;
    ranked.push({model:m, n:arr.length, arr, medKm, medYear:Math.round(medYear), cls, score, brand:agentBrandOf(m),
      pmin:Math.min(...arr.map(x=>x.price)), pmax:Math.max(...arr.map(x=>x.price)),
      years:Array.from(new Set(arr.map(x=>x.year))).sort((p, q)=>q - p), exShare:Math.round(share('excellent') * 100)});
  });
  ranked.sort((p, q)=>q.score - p.score || p.pmin - q.pmin);
  return {ranked, lo, transNote};
}

function agentBudgetAdvisor(text, f){
  f = f || agentFrame(text);
  const n = f.n;
  if(f.models.length) return null;
  let budget = f.budget;
  const hasWords = /عربي|سياره|نوع|موديل|اشتري|اجيب|هجيب|يجيب|اختار|رشح|تنصح|كوري|ياباني|صيني|اوتوماتيك/.test(n);
  const followUp = !budget && AGENT_CTX.budget && /(?:المبلغ|الميزانيه|ميزانيتي|الفلوس)\s*(?:ده|دي|دا|دول)?|في حدود المبلغ/.test(n) && /احسن|افضل|انسب|موديل|نوع|ترشح|تنصح/.test(n);
  if(followUp) budget = AGENT_CTX.budget;
  if(!budget || budget < 100000 || budget > 20000000) return null;
  const wantsAdvice = /اشتري|اجيب|هجيب|يجيب|نوع|موديل|احسن|افضل|انسب|كويس|تنصح|ترشح|رشح|مناسب|ايه|عايز|عاوز|محتاج|نفسي|ناوي|هشتري|ابغي/.test(n);
  if(!(hasWords && wantsAdvice) && !followUp) return null;
  if(/قسط|اقسط|تقسيط|بكام|سعر/.test(n) && !/نوع|موديل|احسن|افضل/.test(n)) return null;

  AGENT_CTX.budget = budget;
  const usage = f.usage;
  if(usage.travel || usage.family || usage.city) AGENT_CTX.usage = usage; else if(followUp && AGENT_CTX.usage) Object.assign(usage, AGENT_CTX.usage);
  const filters = {origins:f.origins, trans:f.trans, body:f.body, under:f.under};
  const {ranked, lo, transNote} = agentRankModels(budget, usage, filters);
  const labelBits = [f.origins.length ? f.origins.map(o=>AGENT_ORIGIN_LABEL[o]).join(' / ') : '', f.body ? ({sedan:'سيدان', suv:'SUV', hatch:'هاتشباك', mpv:'عائلية'}[f.body]) : '', f.trans ? (f.trans === 'auto' ? 'أوتوماتيك' : 'مانيوال') : ''].filter(Boolean).join(' ');
  if(!ranked.length){
    return `معنديش إعلانات حديثة ${labelBits ? '(' + labelBits + ') ' : ''}${f.under ? 'تحت' : 'قريبة من'} ${fmt(budget)} ج.م. جرّب ميزانية أعلى شوية أو شيل شرط من الشروط، وأنا أدوّرلك تاني.`;
  }
  const top = ranked.slice(0, 3);
  const purpose = usage.travel ? 'للسفر' : usage.family ? 'للعيلة' : 'كقيمة';
  const rows = [];
  rows.push({headline:true, label:`أفضل ترشيح ${purpose}${labelBits ? ' (' + labelBits + ')' : ''} ${f.under ? 'تحت' : 'في حدود'} ${fmt(budget)} ج.م`, value:`${top[0].model}${top[0].cls ? ' (' + agentClassLabel(top[0].cls) + ')' : ''}`});
  top.forEach((r, i)=>{
    const bits = [`${r.n} إعلان`, `${r.years.length === 1 ? 'موديل ' + r.years[0] : 'موديلات ' + r.years.join('/')}`, `${fmt(r.pmin)}${r.pmin === r.pmax ? '' : ' – ' + fmt(r.pmax)} ج.م`];
    if(r.medKm != null) bits.push(`عداد متوسط ${fmt(Math.round(r.medKm / 1000) * 1000)} كم`);
    if(r.exShare) bits.push(`${r.exShare}% فابريكا بالكامل`);
    rows.push([`${i + 1}) ${r.model}${r.brand ? ' (' + r.brand + ')' : ''}`, bits.join(' · ')]);
  });
  const pickAds = [];
  top.slice(0, 2).forEach((r, i)=>{
    const tierRank = {excellent:0, fair:1, unknown:2, attention:3};
    const best = [...r.arr].sort((p, q)=>(tierRank[p.tier] - tierRank[q.tier]) || ((p.km == null ? 1e9 : p.km) - (q.km == null ? 1e9 : q.km)) || (q.year - p.year));
    pickAds.push(...best.slice(0, i === 0 ? 2 : 1).map(x=>({ad:x, model:r.model})));
  });
  pickAds.forEach(({ad, model})=>{ rows.push(buildListingRows([ad], model, ad.year)[0]); });
  const crit = usage.travel
    ? 'معايير الترتيب: حجم/فئة العربية (الأكبر أريح على الطريق)، العداد، السنة، حالة الدهان المذكورة، وتوافر الموديل في السوق.'
    : usage.family ? 'معايير الترتيب: المساحة والفئة، العداد، السنة، حالة الدهان المذكورة، وتوافر الموديل.' : 'معايير الترتيب: العداد، السنة، حالة الدهان المذكورة، توافر الموديل في السوق، وحجم/فئة العربية.';
  const honest = 'معنديش سجل أعطال لأي موديل، فده ترتيب بالأرقام دي مش حكم على الأعطال؛ اسأل ناس بتملك نفس العربية واعمل فحص كمبيوتر.';
  const travelTip = usage.travel ? ' قبل أي سفر: افحص الكاوتش (وعمره) والفرامل والتبريد والزيت والبطارية والتكييف، وجرّب العربية 20-30 دقيقة على طريق سريع.' : '';
  return {
    text: `${f.under ? 'تحت' : 'في حدود'} ${fmt(budget)} ج.م${lo < (f.under ? 0.5 : 0.7) ? ' (وسّعت البحث لأسعار أقل شوية عشان أرشح من اختيارات أكتر)' : ''}، ده أنسب ${top.length === 1 ? 'موديل' : top.length + ' موديلات'} ${purpose}${labelBits ? ' ' + labelBits : ''} من إعلانات حقيقية حديثة:`,
    card: rows,
    note: `${transNote ? transNote + ' ' : ''}${crit} ${honest}${travelTip}`
  };
}

/* ---------- الراوتر: بيجرّب المعالجات بالترتيب ---------- */
function agentFrameRoute(text){
  const f = agentFrame(text);
  // رد على سؤال معلّق: "قصدك أنهي موديل؟" ← المستخدم كتب الموديل والسنة
  if(AGENT_CTX.pendingVal && f.models.length){
    const mm = f.models[0];
    return agentValuation(text, f, {km:AGENT_CTX.pendingVal.km, tier:AGENT_CTX.pendingVal.tier});
  }
  return agentPairFollowUp(text, f)
    || agentValuation(text, f)
    || agentCompareModels(text, f)
    || agentNewCar(text, f)
    || agentOriginGuide(text, f)
    || agentBrandOverview(text, f)
    || agentBudgetAdvisor(text, f);
}
