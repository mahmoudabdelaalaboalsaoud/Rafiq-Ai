/* ====================== عقل الوكيل الداخلي (من غير أي API) ======================
   بيفهم الجملة بالتشابه مع أمثلة التدريب (TF-IDF + كلمات + أزواج كلمات + مقاطع حروف تتحمل الأخطاء الإملائية)،
   وبعدين يرد بمعلومة، أو يشغّل أداة من أدوات الموقع (الأسعار، القسط، الميزانية، المقارنة).
   بيتعلم من: agent-data.js + اللي بتعلّمه من لوحة التحكم (محفوظ في الموبايل) — ومفيش بيانات بتخرج لأي خدمة خارجية. */
const AGENT_STORE = {unanswered:'carzan_agent_unanswered', custom:'carzan_agent_custom'};
const AGENT_T_HIGH = 0.55, AGENT_T_MED = 0.42, AGENT_T_LOW = 0.30, AGENT_MARGIN = 0.07;

function agentLoad(key, def){ try{ const v = JSON.parse(localStorage.getItem(key)); return v==null ? def : v; }catch(e){ return def; } }
function agentSave(key, val){ try{ localStorage.setItem(key, JSON.stringify(val)); return true; }catch(e){ return false; } }
function agentCustom(){ const c = agentLoad(AGENT_STORE.custom, null) || {}; return {examples:c.examples||[], qa:c.qa||[]}; }

// كل النوايا: الأساسية + الأسئلة والأجوبة اللي اتضافت من لوحة التحكم
function agentAllIntents(){
  const all = {};
  Object.keys(AGENT_INTENTS).forEach(id=>{ const d = AGENT_INTENTS[id]; all[id] = {kind:d.kind, label:d.label, action:d.action, answers:d.answers||[], examples:d.examples.slice()}; });
  const c = agentCustom();
  c.examples.forEach(e=>{ if(all[e.intent] && e.text) all[e.intent].examples.push(e.text); });
  c.qa.forEach(q=>{ if(q.q && q.a) all['qa:'+q.id] = {kind:'knowledge', label:'معلومة أضفتها', answers:[q.a], examples:[q.q]}; });
  return all;
}

// توحيد المرادفات والأخطاء الإملائية الشائعة قبل استخراج الخصائص، عشان "سياره/كار/مركبه" و"بكم/بكام" و"الاسعتر/الاسعار"
// يتفهموا زي بعض. بتتطبق على أمثلة التدريب وعلى كلام المستخدم بنفس الطريقة.
const AGENT_PHRASE_SYN = [[/قد ايه|قدايه|بكم/g, 'كام'], [/ايه الطريقه|اي طريقه|كيف/g, 'ازاي'], [/غاز طبيعي/g, 'غاز'], [/دبل كلتش/g, 'dct']];
const AGENT_WORD_SYN = {
  'سياره':'عربيه','سيارات':'عربيه','عربيات':'عربيه','كار':'عربيه','مركبه':'عربيه','عربيتي':'عربيه','عربيتك':'عربيه',
  'اسعار':'سعر','اسعتر':'سعر','الاسعتر':'سعر','تمن':'سعر','ثمن':'سعر','سعرها':'سعر','اسعارها':'سعر',
  'اتاكد':'تاكد','اتأكد':'تاكد','اتاكدت':'تاكد','متاكد':'تاكد',
  'معاينه':'عاين','اعاين':'عاين','عاين':'عاين','اعاينها':'عاين','معاينتها':'عاين','نعاين':'عاين',
  'افحص':'فحص','تفحص':'فحص','فحصها':'فحص','افحصها':'فحص','يفحص':'فحص',
  'افاصل':'فصال','اتفاصل':'فصال','تفاوض':'فصال','اتفاوض':'فصال','اساوم':'فصال','مساومه':'فصال','يفاصل':'فصال','فاصل':'فصال','التفاوض':'فصال',
  'ينصبوا':'نصب','اتنصب':'نصب','انصب':'نصب','نصابين':'نصب','نصاب':'نصب','النصب':'نصب','ينصب':'نصب','يضحكوا':'نصب',
  'مستعمله':'مستعمل','يوزد':'مستعمل','استعمال':'مستعمل',
  'جديده':'زيرو','جديد':'زيرو',
  'اقساط':'قسط','تقسيط':'قسط','اقسط':'قسط','بالقسط':'قسط','التقسيط':'قسط','تمويل':'قسط','اقسطها':'قسط',
  'حادثه':'حادث','حوادث':'حادث','اتخبطت':'حادث','خبطه':'حادث','خبطات':'حادث','مضروبه':'حادث','مضروب':'حادث','اتخبطت':'حادث','اتصدمت':'حادث','عملت حادثه':'حادث',
  'كيلومترات':'عداد','كيلومتر':'عداد','كيلومتراتها':'عداد','عدادها':'عداد','العداد':'عداد',
  'متصبغه':'مدهون','متدهنه':'مدهون','مدهونه':'مدهون','مرشوشه':'مدهون','مرشوش':'مدهون','متصبغ':'مدهون','متدهن':'مدهون','صبغ':'مدهون',
  'اوتوماتيك':'اوتوماتيك','اتوماتيك':'اوتوماتيك','أوتوماتيك':'اوتوماتيك','اوتو':'اوتوماتيك','مانيوال':'مانيوال','يدوي':'مانيوال',
  'الغاز':'غاز','الكاوتش':'كاوتش','الاطارات':'كاوتش','اطارات':'كاوتش','اطار':'كاوتش','تيربو':'تيربو','التيربو':'تيربو',
  'بيبوظ':'يبوظ','بتبوظ':'يبوظ','يتبوظ':'يبوظ','بتعطل':'يبوظ','بيعطل':'يبوظ','اعطال':'يبوظ','عطل':'يبوظ',
  'يخفض':'يقل','ينزل':'يقل','تنزل':'يقل','يقل':'يقل','اخفض':'يقل','تخفيض':'يقل','خصم':'يقل',
  'هتنزل':'هترخص','هترخص':'هترخص','هتبقي':'هتبقى',
  'شكرا':'شكر','متشكر':'شكر','ميرسي':'شكر','مشكور':'شكر','تسلم':'شكر','جزاك':'شكر','ممتن':'شكر',
  'اهلا':'اهلا','مرحبا':'اهلا','هلا':'اهلا','اهلين':'اهلا','هاي':'اهلا'
};
function agentSyn(n){
  AGENT_PHRASE_SYN.forEach(([re, to])=>{ n = n.replace(re, to); });
  return n.split(/\s+/).filter(Boolean).map(w=>AGENT_WORD_SYN[w] || w).join(' ');
}

function agentFeatures(text){
  const n = agentSyn(normalize(text));
  const words = n.split(/\s+/).filter(Boolean).map(w=>w.replace(/^(وال|بال|كال|لل|ال)(?=.{2,})/, '')).filter(Boolean);
  const f = {};
  const add = (k, w)=>{ f[k] = (f[k]||0) + w; };
  words.forEach((w, i)=>{
    add('w:'+w, 1);
    if(i > 0) add('b:'+words[i-1]+'_'+w, 1);
    if(w.length >= 3){ const p = '#'+w+'#'; for(let j=0; j<=p.length-3; j++) add('c:'+p.slice(j, j+3), .45); }
  });
  return f;
}

let AGENT_INDEX = null;
function agentBuildIndex(){
  const intents = agentAllIntents();
  const rows = [];
  Object.keys(intents).forEach(id=> intents[id].examples.forEach(t=>{ const f = agentFeatures(t); if(Object.keys(f).length) rows.push({intent:id, text:t, f}); }));
  const df = {};
  rows.forEach(r=> Object.keys(r.f).forEach(k=>{ df[k] = (df[k]||0) + 1; }));
  const N = rows.length, idf = {};
  Object.keys(df).forEach(k=>{ idf[k] = Math.log((N+1)/(df[k]+1)) + 1; });
  const idfUnknown = Math.log(N + 1) + 1;
  // الكلمات/المقاطع اللي الوكيل ماشافهاش في التدريب بتدخل في الحساب (بتخفّض الثقة)، عشان جملة غريبة ماتتمسكش بالغلط
  const vec = (f)=>{
    const v = {}; let norm = 0, known = 0;
    Object.keys(f).forEach(k=>{
      const isKnown = idf[k] !== undefined;
      const x = (1 + Math.log(f[k])) * (isKnown ? idf[k] : idfUnknown);
      norm += x*x;
      if(isKnown){ v[k] = x; known++; }
    });
    norm = Math.sqrt(norm) || 1;
    Object.keys(v).forEach(k=>{ v[k] /= norm; });
    return known ? v : {};
  };
  rows.forEach(r=>{ r.v = vec(r.f); });
  const cues = {}, cueWords = new Set();
  Object.keys(AGENT_CUES).forEach(id=>{ cues[id] = AGENT_CUES[id].map(([c, w])=>{ const nc = normalize(c); nc.split(/\s+/).forEach(x=>{ if(x.length>=2) cueWords.add(x); }); return [nc, w]; }); });
  AGENT_INDEX = {intents, rows, vec, idf, cues, cueWords};
}

// الكلمة الدالّة لازم تبدأ عند بداية كلمة (مع سوابق عربية شائعة)، والقصيرة (≤3 حروف) لازم تطابق الكلمة كلها
const AGENT_CUE_CACHE = {};
function agentCueHit(n, cue){
  let re = AGENT_CUE_CACHE[cue];
  if(!re){
    const esc = cue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const short = cue.replace(/\s/g, '').length <= 3;
    re = short ? new RegExp('(?:^|\\s)(?:وال|بال|كال|لل|ال|و|ب|ل|ك|ف)?' + esc + '(?=\\s|$)')
               : new RegExp('(?:^|\\s)(?:[وبلكفهحامتين]{0,2}|وال|بال|كال|لل|ال)' + esc);
    AGENT_CUE_CACHE[cue] = re;
  }
  return re.test(n);
}

// بيرجّع قايمة نوايا مرتبة بالتشابه: [{intent, score, example}]
function agentClassify(text){
  if(!AGENT_INDEX) agentBuildIndex();
  const q = AGENT_INDEX.vec(agentFeatures(text));
  if(!Object.keys(q).length) return [];
  const best = {};
  AGENT_INDEX.rows.forEach(r=>{
    let s = 0;
    for(const k in q){ if(r.v[k]) s += q[k] * r.v[k]; }
    if(!best[r.intent] || s > best[r.intent].score) best[r.intent] = {intent:r.intent, score:s, example:r.text};
  });
  // الكلمات الدالّة: noisy-or على أوزان الكلمات الموجودة في الجملة
  const n = normalize(text);
  Object.keys(AGENT_INDEX.cues).forEach(id=>{
    if(!AGENT_INDEX.intents[id]) return;
    let miss = 1;
    AGENT_INDEX.cues[id].forEach(([c, w])=>{ if(c && agentCueHit(n, c)) miss *= (1 - w); });
    const s = 1 - miss;
    if(s > 0){
      if(!best[id]) best[id] = {intent:id, score:0, example:AGENT_INDEX.intents[id].examples[0]};
      if(s > best[id].score) best[id].score = s;
    }
  });
  return Object.values(best).sort((a, b)=> b.score - a.score);
}

const AGENT_FILLER = new Set(['بالظبط','يعني','كده','دلوقتي','النهارده','طيب','ياريت','سمحت','معلش','باشا','كبير','غالي','معلم','استاذ','صاحبي','حبيبي','برضه','اصلا','فعلا','خالص','جدا','اوي','قوي','حاجه','حاجة','بس','كارزان']);
// نسبة الكلمات في الجملة اللي الوكيل مايعرفهاش خالص (لا ككلمة ولا بمقاطعها): بتمنعه يرد بثقة على موضوع غريب
function agentUnknownRatio(text){
  const words = normalize(text).split(/\s+/).filter(w=>w.length >= 3 && !AGENT_FILLER.has(w)).map(w=>w.replace(/^(وال|بال|كال|لل|ال)(?=.{2,})/, ''));
  if(!words.length) return 0;
  const idf = AGENT_INDEX.idf; let unk = 0;
  words.forEach(w=>{
    if(idf['w:'+w] !== undefined) return;
    for(const cw of AGENT_INDEX.cueWords){ if(cw.length >= 3 && w.includes(cw)) return; }   // الكلمة بتحتوي كلمة دالّة (مش العكس، عشان "دوري" ماتتعرفش من "دوريه")
    if(w.length <= 4){ unk++; return; }   // كلمة قصيرة مش معروفة بالاسم: مفيش "تقريب بالحروف" (عشان "دوري" ماتتفهمش من حروف كلمات تانية)
    const p = '#'+w+'#'; let tot = 0, hit = 0;
    for(let j=0; j<=p.length-3; j++){ tot++; if(idf['c:'+p.slice(j, j+3)] !== undefined) hit++; }
    if(!tot || hit/tot < 0.8) unk++;
  });
  return unk / words.length;
}

const agentMem = {pending:null, lastAnswer:{}};
function agentPick(id){
  const arr = (AGENT_INDEX.intents[id] && AGENT_INDEX.intents[id].answers) || [];
  if(!arr.length) return null;
  let pick = arr[Math.floor(Math.random()*arr.length)];
  if(arr.length > 1 && pick === agentMem.lastAnswer[id]) pick = arr[(arr.indexOf(pick)+1) % arr.length];
  agentMem.lastAnswer[id] = pick;
  return pick;
}

// تشغيل أداة من أدوات الموقع
function agentRunAction(id, text){
  const act = AGENT_INDEX.intents[id].action;
  const m = findKnownModel(text) || null, y = extractYear(text);
  if(act === 'loan') return startLoanFlow();
  if(act === 'price'){
    if(m && y) return buildPriceAnswer(m, y, extractKm(text));
    if(m){ flow = {type:'price', step:1, data:{model:m}}; return PRICE_STEPS[1].ask + agentYearsHint(m); }
    return startPriceFlow();
  }
  if(act === 'budget'){
    if(extractBudget(text)){ const a = buildBudgetAnswer(text); if(a) return a; }
    return 'قولّي ميزانيتك (مثلًا: «عايز عربية في حدود 500 الف») وأدوّرلك في كل الموديلات اللي عندي على إعلانات حقيقية في السعر ده.';
  }
  if(act === 'compare'){
    return checkCompareModels(text) || 'قولّي عربيتين وسنة كل واحدة، زي «كورولا 2022 ولا سيراتو 2022 ايه احسن؟» وأقارنلك بينهم من الإعلانات الحقيقية.';
  }
  return null;
}

function agentAnswer(id, text){
  if(AGENT_INDEX.intents[id].kind === 'action') return agentRunAction(id, text);
  return agentPick(id);
}

const AGENT_YES = /^(اه|ايوه|ايوا|ايوة|اها|اكيد|بالظبط|ايو|اي|نعم|صح|تمام|اه يا|اه قصدي)(\s|$)/;
// قبل الراوتر القديم: كلام عام + معلومات (بس لما الثقة عالية وواضح إنها مش سؤال سعر لموديل وسنة)
function agentPreRoute(text){
  if(!AGENT_INDEX) agentBuildIndex();
  const n = normalize(text);
  if(agentMem.pending){
    const p = agentMem.pending; agentMem.pending = null;
    if(AGENT_YES.test(n) && AGENT_INDEX.intents[p]) return agentAnswer(p, text);
  }
  // موديل + سنة صريحة (رقم) = سؤال سعر، الراوتر القديم هو اللي بيتعامل معاه. (مش بنعتمد على "جديد/زيرو" عشان يتلخبطوا مع الأسئلة العامة)
  const mdl = findAllKnownModels(text).length > 0;
  if(mdl && /(?:^|\D)(?:19[89]\d|20[0-3]\d)(?:\D|$)/.test(n)) return null;
  if(mdl && /بكام|كام سعر|سعر|اسعار/.test(n)) return null;
  const r = agentClassify(text);
  if(!r.length) return null;
  const top = r[0], second = r[1] || {score:0};
  const kind = AGENT_INDEX.intents[top.intent].kind;
  if(kind === 'action'){
    // ميزانية برقم صريح ("معايا 500 الف اشتري ايه"): الوكيل بيمسكها بدل ما الراوتر القديم يفهم الرقم كاسم موديل بالغلط
    const act = AGENT_INDEX.intents[top.intent].action;
    if(act === 'budget' && top.score >= AGENT_T_HIGH && top.score - second.score >= AGENT_MARGIN && extractBudget(text) && !findAllKnownModels(text).length) return agentRunAction(top.intent, text);
    return null;
  }
  const unkMax = kind === 'small' ? 0.3 : 0.4;
  if(top.score >= AGENT_T_HIGH && top.score - second.score >= AGENT_MARGIN && agentUnknownRatio(text) <= unkMax) return agentAnswer(top.intent, text);
  return null;
}

function agentLogUnanswered(text, guess){
  const list = agentLoad(AGENT_STORE.unanswered, []);
  if(list.some(x=>x.t === text)) return;
  list.unshift({t:text, ts:Date.now(), guess:guess || null});
  agentSave(AGENT_STORE.unanswered, list.slice(0, 100));
}

// بدل رد "مش فاهم": بنحاول الأول نفهم بالتشابه، وإلا نسأل بذكاء ونسجّل السؤال عشان نتعلّمه
function agentFallback(text, generic){
  if(!AGENT_INDEX) agentBuildIndex();
  const r = agentClassify(text);
  if(r.length){
    const top = r[0], def = AGENT_INDEX.intents[top.intent];
    if(top.score >= AGENT_T_MED){
      const a = agentAnswer(top.intent, text);
      if(a) return a;
    }
    if(top.score >= AGENT_T_LOW && def.kind !== 'action'){
      agentMem.pending = top.intent;
      agentLogUnanswered(text, top.intent);
      return `مش متأكد إني فهمتك صح. قصدك سؤال زي: «${top.example}»؟ لو أيوه قولّي «أيوه» وأجاوبك.`;
    }
    if(top.score >= AGENT_T_LOW && def.kind === 'action'){
      agentLogUnanswered(text, top.intent);
      return `يمكن تقصد «${def.label}»؟ لو آه، اكتب طلبك بتفصيل أكتر (زي الموديل والسنة أو المبلغ) وأنا أكمل معاك.`;
    }
  }
  agentLogUnanswered(text, null);
  return generic;
}

// يتنادى بعد أي تعديل في التدريب عشان الوكيل يتعلّم فورًا
function agentReload(){ AGENT_INDEX = null; agentBuildIndex(); }
