/* ====================== لوحة تدريب الوكيل (للأدمن) ======================
   - بتعرض الأسئلة اللي الوكيل ماقدرش يفهمها وتخليك تعلّمه بضغطة.
   - بتضيف معلومة جديدة (سؤال + رد) يستخدمها الوكيل فورًا.
   - بتصدّر التدريب كـ JSON عشان يتضاف لملف agent-data.js ويبقى دايم لكل الزوار.
   التدريب هنا بيتحفظ على الجهاز ده بس (localStorage)، مفيش بيانات بتتبعت لأي مكان. */
const agentUnList = document.getElementById('agentUnList');
const agentTrainBox = document.getElementById('agentTrainBox');
const agentTrainReport = document.getElementById('agentTrainReport');
function agentReport(msg, isErr){ agentTrainReport.textContent = msg; agentTrainReport.classList.toggle('is-error', !!isErr); }

function agentIntentOptions(){
  const all = agentAllIntents();
  const groups = {small:'كلام عام', knowledge:'معلومات ونصايح', action:'أدوات الموقع'};
  let html = '<option value="">اختار النية…</option>';
  ['small','knowledge','action'].forEach(kind=>{
    html += `<optgroup label="${groups[kind]}">`;
    Object.keys(all).filter(id=>all[id].kind===kind && !id.startsWith('qa:')).forEach(id=>{ html += `<option value="${id}">${all[id].label}</option>`; });
    html += '</optgroup>';
  });
  html += '<optgroup label="رد جديد"><option value="__new__">✍️ أكتب له رد جديد</option></optgroup>';
  return html;
}

function agentRenderUnanswered(){
  const list = agentLoad(AGENT_STORE.unanswered, []);
  if(!list.length){ agentUnList.innerHTML = '<div class="agent-train-sub">مفيش أسئلة مستنية دلوقتي 👌 كل ما حد يسأل حاجة الوكيل ماقدرش يفهمها هتظهر هنا.</div>'; return; }
  const opts = agentIntentOptions();
  agentUnList.innerHTML = '';
  list.slice(0, 20).forEach((item, idx)=>{
    const div = document.createElement('div'); div.className = 'agent-un-item';
    const t = document.createElement('div'); t.className = 'agent-un-text'; t.textContent = item.t;
    const row = document.createElement('div'); row.className = 'agent-un-row';
    const sel = document.createElement('select'); sel.innerHTML = opts;
    if(item.guess && AGENT_INDEX && AGENT_INDEX.intents[item.guess]) sel.value = item.guess;
    const teach = document.createElement('button'); teach.type = 'button'; teach.className = 'admin-btn admin-btn-primary'; teach.textContent = 'علّمه ✓';
    const skip = document.createElement('button'); skip.type = 'button'; skip.className = 'admin-btn'; skip.textContent = '✕';
    teach.addEventListener('click', ()=>{
      const intent = sel.value;
      if(!intent){ agentReport('اختار النية الأول.', true); return; }
      const c = agentCustom();
      if(intent === '__new__'){
        const ans = prompt('اكتب الرد اللي عايز الوكيل يقوله على السؤال ده:');
        if(!ans || !ans.trim()) return;
        c.qa.push({id: Date.now().toString(36), q: item.t, a: ans.trim()});
      } else {
        c.examples.push({intent, text: item.t});
      }
      agentSave(AGENT_STORE.custom, c);
      agentDropUnanswered(item.t);
      agentReload(); agentRenderUnanswered();
      agentReport('تمام، اتعلّم ✓ جرّب تسأله نفس السؤال دلوقتي.');
    });
    skip.addEventListener('click', ()=>{ agentDropUnanswered(item.t); agentRenderUnanswered(); });
    row.append(sel, teach, skip);
    div.append(t, row);
    agentUnList.appendChild(div);
  });
  if(list.length > 20){ const more = document.createElement('div'); more.className = 'agent-train-sub'; more.textContent = `+ ${list.length - 20} سؤال تاني مستني.`; agentUnList.appendChild(more); }
}
function agentDropUnanswered(text){ agentSave(AGENT_STORE.unanswered, agentLoad(AGENT_STORE.unanswered, []).filter(x=>x.t !== text)); }

document.getElementById('agentQaAdd').addEventListener('click', ()=>{
  const q = document.getElementById('agentQaQ'), a = document.getElementById('agentQaA');
  if(!q.value.trim() || !a.value.trim()){ agentReport('اكتب السؤال والرد الاتنين.', true); return; }
  const c = agentCustom();
  c.qa.push({id: Date.now().toString(36), q: q.value.trim(), a: a.value.trim()});
  agentSave(AGENT_STORE.custom, c);
  agentReload();
  q.value = ''; a.value = '';
  agentReport('اتضافت المعلومة ✓ الوكيل هيستخدمها من دلوقتي (على الجهاز ده). صدّر التدريب لو عايزها تبقى دايمة لكل الزوار.');
});

document.getElementById('agentExportBtn').addEventListener('click', async ()=>{
  const c = agentCustom();
  if(!c.examples.length && !c.qa.length){ agentReport('مفيش تدريب محلي يتصدّر لسه.', true); return; }
  const json = JSON.stringify(c, null, 1);
  let copied = false;
  try{ await navigator.clipboard.writeText(json); copied = true; }catch(e){ copied = shareLegacyCopy(json); }
  const url = URL.createObjectURL(new Blob([json], {type:'application/json'}));
  const a = document.createElement('a'); a.href = url; a.download = 'carzan-agent-training-' + new Date().toISOString().slice(0,10) + '.json';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url), 5000);
  agentReport(`اتصدّر ${c.examples.length} مثال و${c.qa.length} معلومة${copied ? ' (واتنسخوا كمان)' : ''}. ابعتهم للمطوّر عشان يتضافوا لملف agent-data.js بشكل دائم.`);
});

document.getElementById('agentClearBtn').addEventListener('click', ()=>{
  if(!confirm('هتمسح كل تدريب الجهاز ده (الأمثلة والمعلومات اللي علّمتها) وسجل الأسئلة. الملفات الأساسية مش هتتأثر. متأكد؟')) return;
  try{ localStorage.removeItem(AGENT_STORE.custom); localStorage.removeItem(AGENT_STORE.unanswered); }catch(e){}
  agentReload(); agentRenderUnanswered(); agentReport('اتمسح تدريب الجهاز.');
});

// تجربة سريعة: بتوريك الوكيل فاهم الجملة على أنهي نية وبكام ثقة
document.getElementById('agentTestInput').addEventListener('input', (e)=>{
  const out = document.getElementById('agentTestOut');
  const q = e.target.value.trim();
  if(!q){ out.textContent = ''; return; }
  const r = agentClassify(q).slice(0, 3);
  out.textContent = r.length ? r.map(x=>`${AGENT_INDEX.intents[x.intent].label}: ${Math.round(x.score*100)}%`).join('\n') : 'مش فاهم أي حاجة من الجملة دي';
});

agentTrainBox.addEventListener('toggle', ()=>{ if(agentTrainBox.open) agentRenderUnanswered(); });
