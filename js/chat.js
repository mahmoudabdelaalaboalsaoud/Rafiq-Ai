/* ---------------- UI rendering ---------------- */
function addRow(role, content){
  if(role === 'bot' && typeof content === 'object') sortListingsAscending(content);   // دايمًا من الأرخص للأغلى
  if(introBlock) introBlock.remove();
  const row = document.createElement('div');
  row.className = 'msg-row ' + role;
  const av = document.createElement('div');
  av.className = 'avatar ' + role;
  av.textContent = role==='bot' ? 'ك' : 'أ';
  const bubble = document.createElement('div');
  bubble.className = 'bubble';

  if(typeof content === 'string'){
    bubble.textContent = content;
  } else {
    bubble.appendChild(document.createTextNode(content.text));
    if(content.card){
      const card = document.createElement('div');
      card.className = 'result-card';
      content.card.forEach(item=>{
        const r = document.createElement('div');
        if(Array.isArray(item)){
          const [k,v] = item;
          r.className = 'result-row';
          r.innerHTML = `<span>${k}</span><b>${v}</b>`;
        } else if(item.rangeHero){
          // بند النطاق — أول حاجة تتعرض في الكارت، بيلخص سعر وعدادات كل الإعلانات المعروضة في نظرة واحدة
          r.className = 'range-hero';
          r.innerHTML = `<div class="range-stat"><span class="range-label">${item.priceLabel}</span><b class="range-value">${item.priceValue}</b></div><div class="range-stat"><span class="range-label">${item.kmLabel}</span><b class="range-value">${item.kmValue}</b></div>`;
        } else if(item.listing){
          // كارت إعلان فردي — كل إعلان حقيقي لوحده بتفاصيله ورابط مصدره تحته مباشرة
          r.className = 'listing-block tier-' + (item.tier || 'unknown') + (item.cheapest ? ' is-cheapest' : '');
          const flagsHtml = item.flags && item.flags.length
            ? `<div class="group-flags">${item.flags.map(f=>`<span class="group-flag flag-${f.kind}">${f.label}</span>`).join('')}</div>`
            : '';
          const cheapestBadge = item.cheapest ? `<span class="cheapest-badge">الأقل سعرًا</span>` : '';
          const sourceHtml = item.source
            ? `<a class="listing-source" href="${item.source.url}" target="_blank" rel="noopener noreferrer">🔗 ${item.source.label}</a>`
            : '';
          const titleHtml = item.title ? `<div class="listing-title">${item.title}</div>` : '';
          r.innerHTML = `${titleHtml}<div class="group-title"><span class="g-val price-lead">${item.price}</span>${cheapestBadge}</div><div class="group-line"><span>الكيلومترات</span><span class="g-val">${item.km}</span></div><div class="group-line"><span>الحالة</span><span class="g-val tier-pill">${item.condition}</span></div><div class="group-line"><span>الفئة</span><span class="g-val">${item.category}</span></div><div class="group-line"><span>الرخصة والمرور</span><span class="g-val">${item.license}</span></div>${flagsHtml}${sourceHtml}`;
        } else {
          // صف "headline" — التقدير الأهم، بيتعرض أكبر وفوق باقي التفاصيل
          r.className = 'result-row headline';
          r.innerHTML = `<span>${item.label}</span><b>${item.value}</b>`;
        }
        card.appendChild(r);
      });
      bubble.appendChild(card);
    }
    if(content.freshness){
      const fr = document.createElement('div');
      fr.className = 'freshness-tag';
      fr.textContent = content.freshness;
      bubble.appendChild(fr);
    }
    if(content.sources && content.sources.length){
      lastSources = content.sources; // نفتكرها عشان لو المستخدم كتب "المصادر" كنص بعد كده
      msgCounter++;
      const btn = document.createElement('button');
      btn.className = 'sources-btn';
      btn.type = 'button';
      btn.textContent = `🔗 المصادر (${content.sources.length})`;
      const panel = document.createElement('div');
      panel.className = 'sources-panel';
      content.sources.forEach(s=>{
        const a = document.createElement('a');
        a.href = s.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.innerHTML = `<span class="src-label">${s.label}</span><span class="src-link">${s.url}</span>`;
        panel.appendChild(a);
      });
      btn.addEventListener('click', ()=>{ panel.classList.toggle('open'); });
      bubble.appendChild(btn);
      bubble.appendChild(panel);
    }
    if(content.note){
      const note = document.createElement('div');
      note.style.cssText = 'margin-top:10px; font-family:var(--display); font-size:.85rem; color:var(--paper); opacity:.85; line-height:1.8;';
      note.textContent = content.note;
      bubble.appendChild(note);
    }
  }
  if(role==='bot' && typeof content !== 'string' && content.card && typeof attachExportBar === 'function') attachExportBar(bubble, content);
  row.appendChild(av); row.appendChild(bubble);
  thread.appendChild(row);
  document.querySelector('main').scrollTop = document.querySelector('main').scrollHeight;
  return row;
}

function addTyping(){
  const row = document.createElement('div');
  row.className = 'msg-row bot';
  row.innerHTML = `<div class="avatar bot">ك</div><div class="bubble typing">بيفكر…</div>`;
  thread.appendChild(row);
  document.querySelector('main').scrollTop = document.querySelector('main').scrollHeight;
  return row;
}

function respondTo(text){
  // لو فيه محادثة متعددة الخطوات شغالة بس الرسالة الجديدة واضح إنها موضوع تاني (عطل/سؤال إجرائي/إلغاء)
  // نلغي المحادثة القديمة بدل ما نبتلع الرسالة غلط كإجابة على سؤال معلّق
  if(flow){
    const n0 = normalize(text);
    const looksLikeCancel = /الغ|انسى|بلاش|رجعني|من الاول/.test(n0);
    const looksLikeOtherIntent = checkLicenseFAQ(text);
    // رسائل ارتباك أو خروج عن الموضوع ("انت عامل ايه"، "مش فاهم") — مش إجابة على السؤال المعلّق،
    // فمينفعش نرجّع نفس السؤال تاني وكأننا مسمعناش، لازم نوضّح إحنا مستنيين ايه بالظبط
    const looksConfused = /عامل ايه|فاهم ايه|مش فاهم|ايه ده|بتقول ايه|انت مين|هو ايه|ليه بتسأل/.test(n0);
    // "منا قلتلك" / "قلت لك" — المستخدم متضايق لأنه حاسس إنه جاوب السؤال ده قبل كده في رسالة سابقة
    // (زي لما يكتب "شيفروليه 2022" الأول، وبعدين "أوبترا" لوحدها، فالبوت ينسى السنة ويسأل عليها تاني).
    // الرد العام لـ looksConfused ("لسه مستني ردّك") مش مناسب هنا لأنه بيوحي إن المستخدم لسه مجاوبش خالص،
    // فده بيزوّد الإحباط بدل ما يوضّح. بدل كده بنعتذر ونوضّح إن المعلومة دي محتاجة تتكرر في نفس الرسالة.
    const looksLikeAlreadyTold = /قلتلك|قلت لك|قلته لك|قلتها|إنت مسمعتش|مش سامعني/.test(n0);
    // أسئلة التغطية ("عندك كام موديل/سنة؟") بتتجاوب والفلو يفضل شغال، واعتراض المستخدم ("شكلك بتفهمش") بيقفل الفلو ويوضّح
    if(typeof agentCoverage === 'function' && !looksLikeCancel){ const cov = agentCoverage(text); if(cov) return cov; }
    if(typeof agentComplaint === 'function' && agentComplaint(text)){ flow = null; return AGENT_FLOW_HELP; }
    if(looksLikeAlreadyTold && !looksLikeCancel && !looksLikeOtherIntent){
      const pending = flow.type==='loan' ? LOAN_STEPS[flow.step].ask : PRICE_STEPS[flow.step].ask;
      return `معلش، مقدرتش ألقط الإجابة دي في رسالة قبل كده. تحب تكتبها تاني هنا لوحدها؟ اللي محتاجه بالظبط: "${pending}"`;
    }
    if(looksConfused && !looksLikeCancel && !looksLikeOtherIntent){
      const pending = flow.type==='loan' ? LOAN_STEPS[flow.step].ask : PRICE_STEPS[flow.step].ask;
      return `أنا لسه مستني ردّك على السؤال ده: "${pending}" — لو عايز تلغي الموضوع، قولّي "بلاش".`;
    }
    if(looksLikeCancel || looksLikeOtherIntent){
      flow = null;
      if(looksLikeCancel) return 'تمام، سيبنا الموضوع ده. اسألني في أي حاجة تانية.';
    }
  }
  // active multi-turn flow takes priority
  if(flow && flow.type==='loan') return agentFlowGuard(handleLoanStep(text));
  if(flow && flow.type==='price') return agentFlowGuard(handlePriceStep(text));

  // كلام عام (تحية/شكر/سؤال عن الإمكانيات) — رد سريع من غير ما يدخل في منطق الموديلات
  const smallTalk = checkSmallTalk(text);
  if(smallTalk) return smallTalk;

  // الوكيل الداخلي: كلام عام ومعلومات ونصايح (بالتشابه مع أمثلة التدريب) قبل الراوتر القديم
  // ذكاء الأسعار الأول (متابعة السياق: أرخص/فابريكا بس/تحت كذا، حكم صفقة بالأرقام، سلّم السنين، قسط آخر عربية)
  // وبعده الوكيل العام (كلام ونصايح) — عشان "اقل سعر" بعد قايمة إعلانات تتفهم فلتر مش سؤال تفاوض
  if(typeof agentInsights === 'function'){ const ins = agentInsights(text); if(ins) return ins; }
  if(typeof agentPreRoute === 'function'){ const ag = agentPreRoute(text); if(ag) return ag; }

  // لو كتب "المصادر" كنص عادي بدل ما يضغط الزرار تحت آخر رد فيه مصادر
  if(/مصادر|روابط الاعلانات|لينكات/.test(normalize(text))){
    if(lastSources && lastSources.length){
      return { text: 'دي روابط المصادر اللي استخدمتها في آخر رد فيه بيانات أسعار:', sources: lastSources };
    }
    return 'لسه معنديش رد فيه مصادر أعرضهالك — اسأل عن سعر موديل وسنة (زي "كورولا 2022")، وهيظهر زرار "🔗 المصادر" تلقائي تحت الرد لو فيه روابط.';
  }

  // "السعر ده كويس ولا لأ؟" — المستخدم عنده رقم معيّن وعايز رأي، مش مجرد استعلام سعر عادي
  const fairness = checkPriceFairness(text);
  if(fairness) return fairness;

  // ذكر موديلين معروفين في نفس الرسالة (زي "كورولا 2022 ولا سيراتو 2022 ايه احسن؟") — نية مقارنة واضحة
  // من غير ما نحتاج كلمة "قارن" صريحة
  const compare = checkCompareModels(text);
  if(compare) return compare;

  // "ايه انسب سيارة في سعر 300 الف" — سؤال مختلف عن "سعر موديل معيّن"، المستخدم مش قاصد موديل بعينه
  // ولازم نتعامل معاه بالبحث في كل الموديلات بدل ما ندخله في فلو "الموديل والماركة ايه؟" ويتوه فيه
  if(isBudgetRecommendationQuery(text)){
    const budgetAnswer = buildBudgetAnswer(text);
    if(budgetAnswer) return budgetAnswer;
  }

  // متابعة غامضة بعد عرض موديلات ماركة معيّنة (زي "اكتر حاجة عندك ايه" بعد ما قلنا موديلات تويوتا)
  const brandExtreme = handleBrandExtremeQuestion(text);
  if(brandExtreme) return brandExtreme;

  // "انصحني بإيه" / "ايه أحسن اختيار" — كارزان مش بس بيعرض أسعار، بيقترح أفضل قيمة لو المستخدم عايز
  if(/انصحن(ي|و)|احسن (اختيار|عربي|سياره)|أفضل (اختيار|عربي|سياره)|توصيني/.test(normalize(text))){
    const m = findKnownModel(text) || lastModel;
    const y = extractYear(text) || lastYear;
    if(!m || !y){
      return 'قولّي الموديل والسنة الأول (زي "كورولا 2022")، وبعدين اسألني "انصحني بإيه" وأديك رأيي في أفضل قيمة من العينة.';
    }
    const listings = getFreshListings(m, y);
    if(!listings || !listings.length){
      return `معنديش إعلانات حقيقية لـ ${m} موديل ${y} أبني عليها اقتراح — البيانات المتاحة دلوقتي تقديرية بس، مش كافية لتوصية موثوقة.`;
    }
    const rec = recommendBest(listings);
    if(!rec) return 'معرفتش أطلع اقتراح واضح من البيانات المتاحة، جرّب تحدد الموديل والسنة تاني.';
    const {best, reasons} = rec;
    return {
      text: `من ${listings.length} إعلان حقيقي لـ ${m} موديل ${y}، رأيي إن أفضل قيمة مقابل السعر هو ده:`,
      card:[
        {headline:true, label:'السعر المقترح', value: fmt(best.price)+' ج.م'},
        ['الكيلومترات', best.km!=null ? fmt(best.km)+' كم' : 'غير محدد'],
        ['الحالة حسب النص', best.note || 'غير مذكورة'],
        ['المصدر', best.source || 'غير محدد'],
      ],
      sources: best.url ? [{label:best.source||'مصدر', url:best.url}] : undefined,
      note: 'ليه ده تحديدًا: ' + reasons.join('، ') + '. ده اقتراح مبدئي من البيانات المتاحة بس — لازم تعاين السيارة بنفسك أو بميكانيكي قبل أي قرار شراء نهائي.'
    };
  }

  // نتأكد الأول إنها مش سؤال إجرائي حتى لو فيها اسم موديل وسنة بالصدفة
  const licEarly = checkLicenseFAQ(text);

  if(!licEarly){
    // كشف مباشر: "كيا سيراتو 2015" في رسالة واحدة → افهم من غير ما تسأل من الأول
    const direct = tryDirectPriceQuery(text);
    if(direct) return direct;

    // متابعة سياقية: "طيب لو 2026" بعد سؤال سعر قبل كده — فيها سنة بس من غير موديل،
    // نفتكر آخر موديل اتكلمنا عليه ونرد فورًا بالتفصيل الكامل، من غير أي سؤال زيادة
    const yOnly = extractYear(text);
    const hasModelWord = findKnownModel(text);
    if(!hasModelWord && yOnly && lastModel){
      return buildPriceAnswer(lastModel, yOnly, extractKm(text));
    }
  }

  const n = normalize(text);
  if(/احسب قسط|عايز احسب قسط/.test(n) || detectTopIntent(text)==='loan') return startLoanFlow();
  if(/سعر عربيتي|تقييم سعر/.test(n) || detectTopIntent(text)==='price') return startPriceFlow();

  const lic = licEarly;
  if(lic) return lic;

  // لو ذكر اسم ماركة بس من غير موديل محدد (زي "عايز تويوتا" أو "عندك كيا ايه")، نقترح موديلاتها المتابعة
  const brandOnly = findBrandOnly(text);
  if(brandOnly && !findKnownModel(text)){
    const models = BRAND_MODELS[brandOnly];
    lastBrand = brandOnly; lastBrandModels = models;
    // لو السنة اتقالت في نفس الرسالة (زي "شيفروليه 2022")، نحفظها ونعترف بيها في الرد
    // بدل ما نرميها ونسأل عليها تاني لما المستخدم يحدد الموديل في رسالة تالية
    const y = extractYear(text);
    if(y){
      pendingYear = y;
      return `من موديلات ${brandOnly} أنا بتابع أسعارها فعليًا: ${models.join('، ')}. قولّي أنهي واحد فيهم وهرد عليك بسعر ${y} على طول.`;
    }
    pendingYear = null;
    return `من موديلات ${brandOnly} أنا بتابع أسعارها فعليًا: ${models.join('، ')}. قولّي أنهي واحد فيهم وسنة كام وهرد عليك بالتفصيل.`;
  }

  // لو ذكر ماركة حقيقية معروفة بس احنا مش بنجمعلها بيانات لسه، نقول كده صراحة بدل رد عام
  const untracked = findUntrackedBrand(text);
  if(untracked){
    return `${untracked} ماركة حقيقية، بس مش من ضمن اللي عندي بيانات أسعار ليها لسه. اسأل عن ماركة تانية، أو قولّي وهسجل طلبك لإضافة ${untracked} قريب.`;
  }

  // فيه سنة واضحة في الرسالة بس مفيش موديل معروف ومفيش آخر موديل نفتكره — نسأل سؤال محدد بدل الرد العام
  // (بدل ما نقول "مش فاهم" وكأننا مسمعناش حاجة خالص، مع إننا فعليًا فهمنا السنة)
  const yDetected = extractYear(text);
  if(yDetected && !findKnownModel(text) && !lastModel){
    return `فاهم إن في سنة ${yDetected}، بس مش عارف الموديل والماركة عن أنهي عربية. قولّي مثلاً "كورولا ${yDetected}" أو "سيراتو ${yDetected}" وهرد عليك فورًا بالتفصيل.`;
  }

  const generic = {
    text:'مش قد فاهم قصدك بالظبط من الرسالة دي. أنا حاليًا كويس في 3 حاجات: حساب قسط شهري، تقييم سعر سيارة (اكتب الموديل والسنة زي "سيراتو 2015")، أو إجراءات ترخيص ونقل ملكية. جرّب تصيغ سؤالك بأي واحدة من دول وهرد عليك أدق.',
  };
  return (typeof agentFallback === 'function') ? agentFallback(text, generic) : generic;
}

function ask(text){
  if(!text.trim()) return;
  addRow('user', text);
  input.value = '';
  sendBtn.disabled = true;
  const typing = addTyping();
  setTimeout(()=>{
    typing.remove();
    const result = respondTo(toWesternDigits(text));
    addRow('bot', result);
    sendBtn.disabled = false;
    input.focus();
  }, 380 + Math.random()*350);
}

sendBtn.addEventListener('click', ()=>ask(input.value));
input.addEventListener('keydown', e=>{ if(e.key==='Enter') ask(input.value); });
clearBtn.addEventListener('click', ()=>{ location.reload(); });

