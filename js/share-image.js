/* ---------------- تصدير رد الشات: صورة للنشر + نص + HTML لمقالة (للأدمن) ----------------
   الصورة بتترسم على canvas مباشرة (من غير مكتبات) بتصميم بهوية كارزان:
   عنوان كبير ("سعر هيونداي توسان 2019") ← رينج الأسعار ورينج العدادات بخط كبير ← أسطر مختصرة لكل إعلان
   (العنوان، العداد، حالة الدهان بصياغة الإعلان، السعر، المصدر) مرتبة من الأرخص للأغلى. */
const SHARE_W = 1080, SHARE_PAD = 56, SHARE_MAX_LISTINGS = 8;
const SHARE_FONT = "'Cairo','Segoe UI',Tahoma,Arial,sans-serif";

function shareCss(name, fallback){
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
// بيحوّل HTML الكارت لنص عادي، وبيحافظ على اتجاه الأرقام (LTR) اللي الصفحة بتعمله بـ <bdi>
function shareText(h){
  return String(h==null ? '' : h)
    .replace(/<bdi[^>]*dir="ltr"[^>]*>/gi, '\u2066').replace(/<\/bdi>/gi, '\u2069')
    .replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
}
// نص عادي من غير علامات اتجاه خفية (للصق في أي مكان)
function sharePlain(h){ return shareText(h).replace(/[\u2066-\u2069]/g, ''); }
function shareRoundRect(ctx, x, y, w, h, r){
  r = Math.min(r, w/2, h/2);
  ctx.beginPath();
  ctx.moveTo(x+r, y); ctx.arcTo(x+w, y, x+w, y+h, r); ctx.arcTo(x+w, y+h, x, y+h, r);
  ctx.arcTo(x, y+h, x, y, r); ctx.arcTo(x, y, x+w, y, r); ctx.closePath();
}
function shareSite(){ return /^https?:$/.test(location.protocol) ? location.host : 'carzan-ai.vercel.app'; }

/* ---------- بيانات مشتركة بين الصورة والنص والـ HTML ---------- */
function shareTitleOf(content){
  const m = content.meta;
  if(m && m.model) return 'سعر ' + [m.brand, m.model, m.year].filter(Boolean).join(' ');
  return sharePlain(content.text).replace(/[:：]\s*$/, '');
}
function shareSubtitleOf(content){
  const m = content.meta;
  return m && m.n ? `من ${m.n} إعلان حقيقي حديث` : '';
}
// اسم المصدر مختصر: "مشاهدة الإعلان على ellithy" ← "ellithy"
function shareSourceName(it){
  if(it.sourceName) return String(it.sourceName);
  if(!it.source || !it.source.label) return '';
  return sharePlain(it.source.label).replace(/^مشاهدة\s+(?:الإعلان|إعلانات)\s+(?:على\s+)?/, '').replace(/\s*\(بحث عام\)\s*$/, '').trim();
}
function shareListingsOf(content){
  sortListingsAscending(content);
  return (content.card || []).filter(c=>c && c.listing);
}
function shareHeroOf(content){ return (content.card || []).find(c=>c && c.rangeHero) || null; }
function shareKmOf(it){ return sharePlain(it.km); }
function sharePaintOf(it){ return sharePlain(it.condition).replace(/^الدهان\s+/, ''); }   // "الدهان غير مذكور" ← "غير مذكور" (الكلمة موجودة في اللابل)

/* ---------- رسم الصورة ---------- */
function sharePaint(ctx, content, logoImg, draw, minH){
  const W = SHARE_W, P = SHARE_PAD, xR = W - P, xL = P, inner = W - 2*P;
  const C = {
    bg: '#0B0D10', panel: shareCss('--panel', '#12151A'), line: shareCss('--line', '#262B33'),
    paper: shareCss('--paper', '#EDEEF0'), fog: shareCss('--fog', '#8B93A1'), signal: shareCss('--signal', '#3DDBD9'),
    signalDim: shareCss('--signal-dim', '#173F3E'), good: shareCss('--tier-excellent', '#4ADE80'),
    alert: shareCss('--alert', '#E8A33D'), danger: shareCss('--tier-attention', '#E85D4D'), unknown: shareCss('--tier-unknown', '#8B93A1')
  };
  let DR = draw;
  const font = (size, weight)=>{ ctx.font = `${weight} ${size}px ${SHARE_FONT}`; };
  const measure = (s, size, weight)=>{ font(size, weight); return ctx.measureText(s).width; };
  const txt = (s, x, base, size, weight, color, align)=>{
    if(!DR) return;
    font(size, weight); ctx.fillStyle = color; ctx.textAlign = align || 'right'; ctx.textBaseline = 'alphabetic'; ctx.direction = 'rtl';
    ctx.fillText(s, x, base);
  };
  const wrap = (s, maxW, size, weight)=>{
    font(size, weight);
    const out = [];
    String(s).split('\n').forEach(par=>{
      const words = par.split(/\s+/).filter(Boolean); let line = '';
      words.forEach(w=>{
        const t = line ? line + ' ' + w : w;
        if(!line || ctx.measureText(t).width <= maxW) line = t; else { out.push(line); line = w; }
      });
      out.push(line);
    });
    return out;
  };
  const para = (s, x, y, size, weight, color, maxW, lineH, align)=>{
    wrap(s, maxW, size, weight).forEach(l=>{ txt(l, x, y + size, size, weight, color, align); y += lineH; });
    return y;
  };
  const rect = (x, y, w, h, r, fill, stroke)=>{
    if(!DR) return;
    shareRoundRect(ctx, x, y, w, h, r);
    if(fill){ ctx.fillStyle = fill; ctx.fill(); }
    if(stroke){ ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  };
  const tierColor = (t)=> t==='excellent' ? C.good : t==='fair' ? C.alert : t==='attention' ? C.danger : C.unknown;
  const fitSize = (s, maxW, weight, sizes)=>{ for(const z of sizes){ if(measure(s, z, weight) <= maxW) return z; } return sizes[sizes.length - 1]; };

  // ===== الخلفية والهيدر =====
  if(DR){ ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, minH); rect(0, 0, W, 172, 0, C.panel); ctx.fillStyle = C.signal; ctx.fillRect(0, 168, W, 4); }
  if(DR && logoImg){ ctx.save(); shareRoundRect(ctx, xR - 108, 32, 108, 108, 26); ctx.clip(); ctx.drawImage(logoImg, xR - 108, 32, 108, 108); ctx.restore(); }
  txt('كارزان', xR - 108 - 26, 92, 66, 900, C.paper);
  txt('مساعد السيارات المصري', xR - 108 - 26, 138, 28, 600, C.signal);
  let y = 172 + 48;

  // ===== العنوان الكبير =====
  y = para(shareTitleOf(content), xR, y, 70, 900, C.paper, inner, 92) + 2;
  const sub = shareSubtitleOf(content);
  if(sub){ txt(sub, xR, y + 30, 30, 600, C.fog); y += 58; } else y += 16;

  // ===== رينج الأسعار والعدادات بخط كبير =====
  const hero = shareHeroOf(content);
  const bigPanel = (label, value)=>{
    const v = shareText(value);
    const size = fitSize(v, inner - 64, 900, [88, 80, 72, 64, 56, 48, 42]);
    const h = 30 + 34 + 12 + Math.round(size * 1.12) + 26;
    rect(xL, y, inner, h, 28, C.signalDim, C.signal);
    txt(shareText(label), xR - 32, y + 30 + 28, 30, 700, C.signal);
    txt(v, xR - 32, y + 30 + 34 + 12 + size, size, 900, C.paper);
    y += h + 18;
  };
  if(hero){ bigPanel(hero.priceLabel, hero.priceValue); bigPanel(hero.kmLabel, hero.kmValue); }

  // ===== أسطر الإعلانات (مختصرة) =====
  let listingCount = 0, skipped = 0, headerDrawn = false;
  const drawRow = (it, y0, dr)=>{
    const prev = DR; DR = dr;
    const cardX = xL, cardW = inner, pad = 22, right = cardX + cardW - pad - 14, left = cardX + pad;
    let yy = y0 + pad;
    const priceTxt = sharePlain(it.price), priceW = measure(priceTxt, 40, 900);
    const titleW = right - left - priceW - 28;
    const titleLines = wrap(sharePlain(it.title || ''), titleW, 31, 800);
    const shown = titleLines.length > 2 ? [titleLines[0], titleLines[1].replace(/\s*\S+$/, '') + '…'] : titleLines;
    shown.forEach((l, i)=> txt(l, right, yy + 31 + i * 42, 31, 800, C.paper));
    txt(priceTxt, left, yy + 36, 40, 900, C.signal, 'left');
    yy += shown.length * 42 + 6;
    // السطر التاني: العداد · حالة الدهان · المصدر (كلها مختصرة، والدهان بلون حالته)
    const items = [
      {t: 'العداد ' + shareKmOf(it), c: C.fog},
      {t: 'الدهان: ' + sharePaintOf(it), c: tierColor(it.tier)},
    ];
    const src = shareSourceName(it); if(src) items.push({t: 'المصدر: ' + src, c: C.fog});
    let x = right, lineY = yy;
    items.forEach((m, i)=>{
      const w = measure(m.t, 27, 700);
      if(x - w < left && x !== right){ lineY += 38; x = right; }
      txt(m.t, x, lineY + 27, 27, 700, m.c);
      x -= w + 30;
    });
    yy = lineY + 38;
    DR = prev;
    return yy + pad - 10;
  };

  (content.card || []).forEach(item=>{
    if(item.rangeHero) return;                                   // اتعرض فوق بخط كبير
    if(Array.isArray(item)){
      const kt = shareText(item[0]), vt = shareText(item[1]);
      const lw = measure(kt, 30, 600), vw = measure(vt, 32, 800);
      if(lw + vw + 50 <= inner){
        txt(kt, xR, y + 34, 30, 600, C.fog); txt(vt, xL, y + 34, 32, 800, C.paper, 'left');
        if(DR){ ctx.fillStyle = C.line; ctx.fillRect(xL, y + 52, inner, 2); }
        y += 70;
      } else {
        txt(kt, xR, y + 32, 30, 600, C.fog);
        y = para(vt, xR, y + 44, 32, 800, C.paper, inner, 46) + 24;
      }
    } else if(item.listing){
      listingCount++;
      if(listingCount > SHARE_MAX_LISTINGS){ skipped++; return; }
      if(!headerDrawn){ txt('الإعلانات من الأرخص للأعلى', xR, y + 34, 32, 800, C.signal); y += 62; headerDrawn = true; }
      const endY = drawRow(item, y, false);
      const h = endY - y;
      if(DR){
        rect(xL, y, inner, h, 22, C.panel, C.line);
        ctx.save(); shareRoundRect(ctx, xL, y, inner, h, 22); ctx.clip(); ctx.fillStyle = tierColor(item.tier); ctx.fillRect(xL + inner - 10, y, 10, h); ctx.restore();
      }
      drawRow(item, y, DR);
      y = endY + 16;
    } else {
      const label = shareText(item.label), val = shareText(item.value);
      let vs = 60; if(measure(val, vs, 900) > inner - 64) vs = 44;
      const vlines = wrap(val, inner - 64, vs, 900);
      const h = 30 + 36 + 14 + vlines.length * (vs + 14) + 24;
      rect(xL, y, inner, h, 28, C.signalDim, C.signal);
      txt(label, xR - 32, y + 30 + 28, 28, 700, C.signal);
      vlines.forEach((l, i)=> txt(l, xR - 32, y + 30 + 36 + 14 + vs + i*(vs + 14), vs, 900, C.paper));
      y += h + 28;
    }
  });
  if(skipped){ txt(`+ ${skipped} إعلان تاني على الموقع`, xR, y + 34, 30, 700, C.signal); y += 64; }
  if(content.freshness){ y = para(shareText(content.freshness), xR, y + 8, 26, 600, C.fog, inner, 40) + 6; }

  // ===== الفوتر =====
  const FH = 170;
  const fy = Math.max(y + 36, minH - FH);
  if(DR){
    ctx.fillStyle = C.line; ctx.fillRect(xL, fy, inner, 2);
    txt(shareSite(), W/2, fy + 66, 40, 800, C.signal, 'center');
    txt('الأسعار حسب الإعلانات المنشورة وقد تتغير', W/2, fy + 108, 26, 600, C.fog, 'center');
    txt(new Date().toISOString().slice(0,10), W/2, fy + 146, 24, 600, C.fog, 'center');
  }
  return fy + FH;
}

function shareLoadImage(src){
  return new Promise(res=>{ const im = new Image(); im.onload = ()=>res(im); im.onerror = ()=>res(null); im.src = src; });
}

async function shareRenderBlob(content){
  try{
    await Promise.all(['900 40px Cairo','800 30px Cairo','700 30px Cairo','600 24px Cairo'].map(f=>document.fonts.load(f)));
    await document.fonts.ready;
  }catch(e){}
  const logo = await shareLoadImage('icons/icon-192.png');
  const probe = document.createElement('canvas').getContext('2d');
  const h = Math.max(1080, Math.ceil(sharePaint(probe, content, logo, false, 1080)));
  const canvas = document.createElement('canvas');
  canvas.width = SHARE_W; canvas.height = h;
  sharePaint(canvas.getContext('2d'), content, logo, true, h);
  return new Promise((res, rej)=> canvas.toBlob(b=> b ? res(b) : rej(new Error('تعذّر إنشاء الصورة')), 'image/png'));
}

async function exportAnswerImage(content, mode, btn){
  const label = btn.textContent;
  btn.disabled = true; btn.textContent = '⏳ بجهّز الصورة...';
  let done = label;
  try{
    const blob = await shareRenderBlob(content);
    const file = new File([blob], 'carzan-' + new Date().toISOString().slice(0,10) + '.png', {type:'image/png'});
    if(mode === 'share' && navigator.canShare && navigator.canShare({files:[file]})){
      try{ await navigator.share({files:[file], title:'كارزان', text: shareTitleOf(content)}); }
      catch(e){ if(!e || e.name !== 'AbortError') throw e; }
    } else {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = file.name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(()=>URL.revokeObjectURL(url), 5000);
      done = '✓ اتحفظت في التحميلات';
    }
  }catch(err){ console.error(err); done = '⚠️ حصلت مشكلة، جرّب تاني'; }
  btn.textContent = done; btn.disabled = false;
  if(done !== label) setTimeout(()=>{ btn.textContent = label; }, 2600);
}

/* ---------- نسخ كنص (للجميع): نفس ترتيب الصورة، سطر مختصر لكل إعلان ---------- */
function shareBuildText(content){
  const out = [];
  out.push(shareTitleOf(content));
  const sub = shareSubtitleOf(content); if(sub) out.push('(' + sub + ')');
  out.push('');
  const hero = shareHeroOf(content);
  if(hero){
    out.push('رينج الأسعار: ' + sharePlain(hero.priceValue));
    out.push('رينج العدادات: ' + sharePlain(hero.kmValue));
    out.push('');
  }
  let n = 0;
  (content.card || []).forEach(item=>{
    if(item.rangeHero) return;
    if(Array.isArray(item)) out.push(sharePlain(item[0]) + ': ' + sharePlain(item[1]));
    else if(item.listing){
      n++;
      const src = shareSourceName(item);
      out.push(`${n}) ${sharePlain(item.title)} | العداد: ${shareKmOf(item)} | الدهان: ${sharePaintOf(item)} | السعر: ${sharePlain(item.price)}${src ? ' | المصدر: ' + src : ''}`);
    } else out.push(sharePlain(item.label) + ': ' + sharePlain(item.value));
  });
  if(content.freshness){ out.push('', sharePlain(content.freshness)); }
  out.push('', 'كارزان | مساعد السيارات المصري', shareSite(), 'الأسعار حسب الإعلانات المنشورة وقد تتغير');
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/* ---------- نسخ HTML لمقالة (للأدمن فقط): منسّق وجاهز للصق في موقع لمح كارز ---------- */
function shareEsc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function shareBuildHtml(content){
  const title = shareTitleOf(content);
  const m = content.meta || {};
  const hero = shareHeroOf(content);
  const items = shareListingsOf(content);
  const today = new Date().toISOString().slice(0, 10);
  const th = 'style="background:#0b4f4e;color:#ffffff;padding:10px 8px;border:1px solid #cfd8dc;text-align:right;font-size:14px;"';
  const td = (i)=>`style="padding:10px 8px;border:1px solid #cfd8dc;text-align:right;font-size:14px;vertical-align:top;${i % 2 ? 'background:#f5fafa;' : ''}"`;
  const rows = items.map((it, i)=>{
    const src = shareSourceName(it);
    const link = it.source && it.source.url && /^مشاهدة الإعلان/.test(sharePlain(it.source.label || ''));
    const srcCell = src ? (link ? `<a href="${shareEsc(it.source.url)}" target="_blank" rel="nofollow noopener" style="color:#0b6e6c;">${shareEsc(src)}</a>` : shareEsc(src)) : '—';
    return `      <tr>
        <td ${td(i)}>${i + 1}</td>
        <td ${td(i)}><strong>${shareEsc(sharePlain(it.title))}</strong></td>
        <td ${td(i)}>${shareEsc(shareKmOf(it))}</td>
        <td ${td(i)}>${shareEsc(sharePaintOf(it))}</td>
        <td ${td(i)}><strong style="color:#0b4f4e;">${shareEsc(sharePlain(it.price))}</strong></td>
        <td ${td(i)}>${srcCell}</td>
      </tr>`;
  }).join('\n');
  const box = (label, value)=>`<td style="width:50%;padding:14px 16px;background:#e8f7f6;border:1px solid #3ddbd9;border-radius:10px;text-align:center;vertical-align:top;"><div style="font-size:14px;color:#0b6e6c;margin-bottom:6px;">${shareEsc(label)}</div><div style="font-size:22px;font-weight:bold;color:#0b3b3a;">${shareEsc(value)}</div></td>`;
  const intro = m.n
    ? `بناءً على <strong>${m.n} إعلان حقيقي حديث</strong> منشور حاليًا في السوق المصري، نعرض لك أسعار <strong>${shareEsc([m.brand, m.model, m.year].filter(Boolean).join(' '))}</strong> ورينج الكيلومترات، مع حالة الدهان كما ذُكرت في كل إعلان، مرتبة من الأرخص إلى الأعلى.`
    : 'نعرض لك أحدث الإعلانات الحقيقية المنشورة في السوق المصري، مرتبة من الأرخص إلى الأعلى.';
  const heroTable = hero ? `
  <table style="width:100%;border-collapse:separate;border-spacing:10px 0;margin:0 0 18px;" role="presentation">
    <tr>
      ${box('رينج الأسعار', sharePlain(hero.priceValue))}
      ${box('رينج العدادات', sharePlain(hero.kmValue))}
    </tr>
  </table>` : '';
  return `<article dir="rtl" style="max-width:860px;margin:0 auto;font-family:Tahoma,Arial,sans-serif;line-height:2;color:#1f2933;font-size:16px;">
  <h2 style="font-size:26px;color:#0b4f4e;border-bottom:3px solid #3ddbd9;padding-bottom:8px;margin:0 0 14px;">${shareEsc(title)} في مصر</h2>
  <p style="margin:0 0 16px;">${intro}</p>${heroTable}
  <h3 style="font-size:20px;color:#0b4f4e;margin:20px 0 10px;">أحدث الإعلانات من الأرخص إلى الأعلى</h3>
  <div style="overflow-x:auto;">
  <table style="width:100%;border-collapse:collapse;min-width:640px;">
    <thead>
      <tr>
        <th ${th}>#</th><th ${th}>الإعلان</th><th ${th}>العداد</th><th ${th}>حالة الدهان</th><th ${th}>السعر</th><th ${th}>المصدر</th>
      </tr>
    </thead>
    <tbody>
${rows}
    </tbody>
  </table>
  </div>
  <p style="margin:18px 0 6px;font-size:14px;color:#52606d;">ملحوظة: الأسعار المعروضة هي أسعار عرض في إعلانات منشورة وليست أسعار بيع نهائية، وقد تتغير. حالة الدهان منقولة كما وردت في نص الإعلان، وننصح دائمًا بفحص السيارة فحصًا فعليًا قبل الشراء.</p>
  <p style="margin:0;font-size:14px;color:#52606d;">آخر تحديث: ${today} — مصدر البيانات: <a href="https://${shareSite()}" target="_blank" rel="noopener" style="color:#0b6e6c;">كارزان | مساعد السيارات المصري</a></p>
</article>`;
}

function shareLegacyCopy(text){
  const ta = document.createElement('textarea');
  ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed; top:0; left:0; opacity:0;';
  document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
  let ok = false;
  try{ ok = document.execCommand('copy'); }catch(e){}
  ta.remove();
  return ok;
}

async function copyAnswer(builder, content, btn){
  const label = btn.textContent;
  const text = builder(content);
  let ok = false;
  try{ await navigator.clipboard.writeText(text); ok = true; }
  catch(e){ ok = shareLegacyCopy(text); }
  btn.textContent = ok ? '✓ اتنسخ' : '⚠️ معرفتش أنسخ';
  setTimeout(()=>{ btn.textContent = label; }, 2200);
}

function attachExportBar(bubble, content){
  const bar = document.createElement('div');
  bar.className = 'export-bar';
  [
    ['📷 شارك كصورة', b=>exportAnswerImage(content, 'share', b), false],
    ['⬇️ حفظ الصورة', b=>exportAnswerImage(content, 'save', b), false],
    ['📋 نسخ كنص', b=>copyAnswer(shareBuildText, content, b), false],
    ['🧩 نسخ HTML للمقالة', b=>copyAnswer(shareBuildHtml, content, b), true]   // للأدمن بس
  ].forEach(([txtLabel, handler, adminOnly])=>{
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'export-btn' + (adminOnly ? ' admin-only' : ''); b.textContent = txtLabel;
    b.addEventListener('click', ()=> handler(b));
    bar.appendChild(b);
  });
  bubble.appendChild(bar);
}
