/* ====================== الصفحة الرئيسية (قبل أول رسالة) ======================
   بتتملّى من بياناتك الحقيقية: عدد الإعلانات الحديثة والموديلات وآخر تحديث، وأكتر الموديلات إعلانات،
   وأمثلة أسئلة جاهزة مبنية على بيانات فعلية. أي ضغطة بتبعت السؤال للوكيل مباشرة. */
function homeData(){
  let total = 0, latest = 0;
  const per = [];
  for(const m in REAL_LISTINGS){
    let c = 0, bestYear = null, bestN = 0, bestMedian = null;
    for(const y in REAL_LISTINGS[m]){
      const fresh = getFreshListings(m, Number(y)) || [];
      c += fresh.length;
      fresh.forEach(l=>{ const t = Date.parse(l.date); if(t > latest) latest = t; });
      if(fresh.length > bestN){ bestN = fresh.length; bestYear = Number(y); bestMedian = agentMedian(fresh.map(x=>x.price)); }
    }
    if(c){ total += c; per.push({m, c, bestYear, bestMedian}); }
  }
  per.sort((a, b)=>b.c - a.c);
  return {total, latest, per};
}

function renderIntro(){
  if(!document.getElementById('introBlock')) return;
  const d = homeData();
  const live = document.getElementById('introLive');
  if(d.total){
    const date = d.latest ? toWesternDigits(new Date(d.latest).toLocaleDateString('ar-EG', {day:'numeric', month:'long', year:'numeric'})) : '';
    live.innerHTML = `<span class="l1"><span class="dot"></span>${d.total} إعلان حقيقي حديث · ${d.per.length} موديل</span>${date ? `<span class="l2">آخر تحديث ${date}</span>` : ''}`;
  } else live.innerHTML = '';

  const pop = document.getElementById('introPopular');
  pop.innerHTML = '';
  d.per.slice(0, 8).forEach(x=>{
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'intro-chip'; b.dataset.q = x.m;
    b.innerHTML = `${x.m}<small>${x.c} إعلان</small>`;
    pop.appendChild(b);
  });

  // أمثلة أسئلة حقيقية من بياناتك: بتوري الوكيل بيعمل إيه (سعر، حكم صفقة، فرق سنين، ميزانية)
  const ex = [];
  const top = d.per[0];
  if(top && top.bestYear){
    ex.push(`${top.m} ${top.bestYear} بكام`);
    if(top.bestMedian) ex.push(`هل ${fmt(Math.round(top.bestMedian / 50000) * 50000)} كويس في ${top.m} ${top.bestYear}؟`);
    const prev = top.bestYear - 1;
    if((getFreshListings(top.m, prev) || []).length) ex.push(`ايه الفرق بين ${prev} و${top.bestYear} في ${top.m}`);
  }
  ex.push('معايا 800 الف وعايز عربية تستحمل سفر');
  const exEl = document.getElementById('introExamples');
  exEl.innerHTML = '';
  ex.forEach(q=>{ const b = document.createElement('button'); b.type = 'button'; b.className = 'intro-chip'; b.dataset.q = q; b.textContent = q; exEl.appendChild(b); });
}

document.getElementById('introBlock') && document.getElementById('introBlock').addEventListener('click', (e)=>{
  const el = e.target.closest('[data-q]');
  if(el) ask(el.dataset.q);
});
renderIntro();
document.addEventListener('carzan:data', renderIntro);   // بعد ما بيانات Firestore تتحمّل نحدّث الأرقام
