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
// ماركة احتياطية للموديلات اللي اتضافت بالاستيراد ومش موجودة في BRAND_MODELS
const SHARE_MODEL_BRAND = {'كولراي':'جيلي','تايرون':'فولكس فاجن','C180':'مرسيدس','بيجو 508':'بيجو','508':'بيجو'};
function shareBrandOf(m){ return (m && (m.brand || SHARE_MODEL_BRAND[m.model])) || ''; }
function shareTitleOf(content){
  const m = content.meta;
  if(m && m.model){
    const brand = shareBrandOf(m);
    const bare = brand && normalize(m.model).startsWith(normalize(brand)) ? '' : brand;   // "بيجو 508" فيها الماركة أصلًا
    return 'سعر ' + [bare, m.model, m.year].filter(Boolean).join(' ');
  }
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

// بيقرا/يكتب نص الزرار (اللابل بس، من غير ما يمسح الأيقونة)
function shareBtnLabel(btn, text){ const el = btn.querySelector('.ex-lb') || btn; if(text === undefined) return el.textContent; el.textContent = text; }

async function exportAnswerImage(content, mode, btn){
  const label = shareBtnLabel(btn);
  btn.disabled = true; shareBtnLabel(btn, 'بجهّز الصورة...');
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
      done = '✓ اتحفظت';
    }
  }catch(err){ console.error(err); done = '⚠️ مشكلة، جرّب تاني'; }
  shareBtnLabel(btn, done); btn.disabled = false;
  if(done !== label) setTimeout(()=>{ shareBtnLabel(btn, label); }, 2600);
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

/* ---------- صورة غلاف المقالة (للأدمن): العنوان + رينج الأسعار + رينج العدادات فقط، 1200×630 ---------- */
async function shareRenderCoverBlob(content){
  try{
    await Promise.all(['900 40px Cairo','800 30px Cairo','700 30px Cairo'].map(f=>document.fonts.load(f)));
    await document.fonts.ready;
  }catch(e){}
  const W = 1200, H = 630, P = 70, inner = W - 2 * P;
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const C = {
    paper: shareCss('--paper', '#EDEEF0'), fog: shareCss('--fog', '#8B93A1'), signal: shareCss('--signal', '#3DDBD9'), signalDim: shareCss('--signal-dim', '#173F3E')
  };
  const font = (size, weight)=>{ ctx.font = `${weight} ${size}px ${SHARE_FONT}`; };
  const measure = (t, size, weight)=>{ font(size, weight); return ctx.measureText(t).width; };
  const wrap = (t, maxW, size, weight)=>{
    font(size, weight); const out = []; let line = '';
    String(t).split(/\s+/).filter(Boolean).forEach(w=>{ const x = line ? line + ' ' + w : w; if(!line || ctx.measureText(x).width <= maxW) line = x; else { out.push(line); line = w; } });
    if(line) out.push(line); return out;
  };
  // خلفية متدرجة داكنة بنفس هوية الموقع + خط سيان جانبي
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0B0D10'); g.addColorStop(1, '#123B3A');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.signal; ctx.fillRect(W - 14, 0, 14, H);
  ctx.textBaseline = 'alphabetic'; ctx.direction = 'rtl'; ctx.textAlign = 'right';
  const xR = W - P - 14;
  // العنوان: أكبر خط ممكن يتحط في سطر أو سطرين (ومن غير ما كلمة واحدة تفضل لوحدها في السطر التاني)
  const title = shareTitleOf(content) + ' في مصر';
  let tSize = 50, lines = wrap(title, inner, 50, 900);
  for(const z of [78, 72, 66, 60, 54, 50]){
    const l = wrap(title, inner, z, 900);
    if(l.length === 1 || (l.length === 2 && l[1].split(' ').length >= 2)){ tSize = z; lines = l; break; }
    if(l.length <= 2){ tSize = z; lines = l; }
  }
  ctx.fillStyle = C.paper; font(tSize, 900);
  let y = 48 + tSize * 0.95;
  lines.slice(0, 2).forEach(l=>{ ctx.fillText(l, xR, y); y += tSize * 1.18; });
  // رينج الأسعار ورينج العدادات: صندوقين بارتفاع محسوب بحيث الأرقام تبقى جوّاهم دايمًا
  const hero = shareHeroOf(content);
  const rows = hero ? [[shareText(hero.priceLabel), shareText(hero.priceValue)], [shareText(hero.kmLabel), shareText(hero.kmValue)]] : [];
  const boxTop = Math.max(y - tSize * 0.35, 150), gap = 18;
  const boxH = rows.length ? (H - 36 - boxTop - gap * (rows.length - 1)) / rows.length : 0;
  rows.forEach(([label, value], i)=>{
    const ry = boxTop + i * (boxH + gap);
    ctx.fillStyle = 'rgba(61,219,217,.12)'; shareRoundRect(ctx, P, ry, inner, boxH, 22); ctx.fill();
    ctx.strokeStyle = 'rgba(61,219,217,.5)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = C.signal; font(27, 700); ctx.fillText(label, xR - 26, ry + 40);
    const maxV = Math.max(40, Math.min(84, boxH - 78));
    let vSize = 40; for(const z of [84, 78, 72, 66, 60, 54, 48, 44, 40]){ if(z > maxV) continue; vSize = z; if(measure(value, z, 900) <= inner - 60) break; }
    ctx.fillStyle = C.paper; font(vSize, 900); ctx.fillText(value, xR - 26, ry + 40 + 14 + vSize * 0.92);
  });
  return new Promise((res, rej)=> canvas.toBlob(b=> b ? res(b) : rej(new Error('تعذّر إنشاء الصورة')), 'image/png'));
}
async function exportCoverImage(content, btn){
  const label = shareBtnLabel(btn);
  btn.disabled = true; shareBtnLabel(btn, 'بجهّز الغلاف...');
  let done = label;
  try{
    const blob = await shareRenderCoverBlob(content);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'carzan-cover-' + new Date().toISOString().slice(0,10) + '.png';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url), 5000);
    done = '✓ اتحفظ';
  }catch(err){ console.error(err); done = '⚠️ مشكلة'; }
  shareBtnLabel(btn, done); btn.disabled = false;
  setTimeout(()=>{ shareBtnLabel(btn, label); }, 2600);
}

/* ---------- نسخ كمقالة (HTML) للأدمن: متجاوبة من غير media queries ----------
   الإعلانات كروت مرنة (flex-wrap) بدل جدول، فبتتعرض سليمة من عرض 320px لحد الكمبيوتر، ومفيش حاجة بتتقطع.
   كل الستايل inline عشان محررات المواقع اللي بتشيل <style>. الخط Cairo مع بدائل آمنة. */
function shareEsc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function shareBuildHtml(content){
  const title = shareTitleOf(content);
  const m = content.meta || {};
  const hero = shareHeroOf(content);
  const items = shareListingsOf(content);
  const today = new Date().toISOString().slice(0, 10);
  const FF = "font-family:'Cairo','Segoe UI',Tahoma,Arial,sans-serif;";
  const box = (label, value)=>`<div style="flex:1 1 260px;min-width:0;padding:14px 16px;background:#e8f7f6;border:1px solid #3ddbd9;border-radius:12px;text-align:center;"><div style="font-size:.85em;color:#0b6e6c;margin-bottom:4px;font-weight:600;">${shareEsc(label)}</div><div style="font-size:1.35em;font-weight:900;color:#0b3b3a;line-height:1.6;overflow-wrap:anywhere;">${shareEsc(value)}</div></div>`;
  const field = (k, v)=>`<span style="white-space:normal;"><b style="color:#0b6e6c;font-weight:700;">${k}:</b> ${v}</span>`;
  const cards = items.map(it=>{
    const src = shareSourceName(it);
    const link = it.source && it.source.url && /^مشاهدة الإعلان/.test(sharePlain(it.source.label || ''));
    const srcHtml = src ? (link ? `<a href="${shareEsc(it.source.url)}" target="_blank" rel="nofollow noopener" style="color:#0b6e6c;text-decoration:underline;">${shareEsc(src)}</a>` : shareEsc(src)) : '—';
    return `    <li style="margin:0;padding:12px 14px;border:1px solid #cfd8dc;border-radius:12px;background:#ffffff;">
      <div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 14px;">
        <strong style="flex:1 1 220px;min-width:0;font-size:1.02em;color:#1f2933;font-weight:700;">${shareEsc(sharePlain(it.title))}</strong>
        <span style="font-size:1.25em;font-weight:900;color:#0b4f4e;white-space:nowrap;">${shareEsc(sharePlain(it.price))}</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:2px 18px;margin-top:6px;font-size:.9em;color:#3e4c59;line-height:1.9;">
        ${field('العداد', shareEsc(shareKmOf(it)))}${field('حالة الدهان', shareEsc(sharePaintOf(it)))}${field('المصدر', srcHtml)}
      </div>
    </li>`;
  }).join('\n');
  const intro = m.n
    ? `بناءً على <strong>${m.n} إعلان حقيقي حديث</strong> منشور حاليًا في السوق المصري، نعرض لك أسعار <strong>${shareEsc(shareTitleOf(content).replace(/^سعر\s+/, ''))}</strong> ورينج الكيلومترات، مع حالة الدهان كما ذُكرت في كل إعلان، مرتبة من الأرخص إلى الأعلى.`
    : 'نعرض لك أحدث الإعلانات الحقيقية المنشورة في السوق المصري، مرتبة من الأرخص إلى الأعلى.';
  const heroHtml = hero ? `
  <div style="display:flex;flex-wrap:wrap;gap:12px;margin:0 0 22px;">
    ${box('رينج الأسعار', sharePlain(hero.priceValue))}
    ${box('رينج العدادات', sharePlain(hero.kmValue))}
  </div>` : '';
  return `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap">
<article dir="rtl" lang="ar" style="max-width:860px;margin:0 auto;${FF}line-height:2;color:#1f2933;font-size:17px;">
  <h2 style="font-size:1.55em;font-weight:900;color:#0b4f4e;border-bottom:3px solid #3ddbd9;padding-bottom:8px;margin:0 0 14px;line-height:1.6;">${shareEsc(title)} في مصر</h2>
  <p style="margin:0 0 16px;">${intro}</p>${heroHtml}
  <h3 style="font-size:1.2em;font-weight:700;color:#0b4f4e;margin:6px 0 12px;">أحدث الإعلانات من الأرخص إلى الأعلى</h3>
  <ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;">
${cards}
  </ul>
  <p style="margin:18px 0 6px;font-size:.88em;color:#52606d;">ملحوظة: الأسعار المعروضة هي أسعار عرض في إعلانات منشورة وليست أسعار بيع نهائية، وقد تتغير. حالة الدهان منقولة كما وردت في نص الإعلان، وننصح دائمًا بفحص السيارة فحصًا فعليًا قبل الشراء.</p>
  <p style="margin:0;font-size:.88em;color:#52606d;">آخر تحديث: <time dir="ltr" datetime="${today}">${today}</time> — مصدر البيانات: <a href="https://${shareSite()}" target="_blank" rel="noopener" style="color:#0b6e6c;">كارزان | مساعد السيارات المصري</a></p>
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
  const label = shareBtnLabel(btn);
  const text = builder(content);
  let ok = false;
  try{ await navigator.clipboard.writeText(text); ok = true; }
  catch(e){ ok = shareLegacyCopy(text); }
  shareBtnLabel(btn, ok ? '✓ اتنسخ' : '⚠️ مانفعش');
  setTimeout(()=>{ shareBtnLabel(btn, label); }, 2200);
}

/* ---------- عنوان المقالة ورابطها (slug) — للأدمن ---------- */
// الأسماء بالإنجليزي للرابط. الأسماء اللي مش موجودة هنا بتتكتب بحروف إنجليزية تقريبية (راجعها قبل النشر)
const SHARE_EN_BRANDS = {
  'تويوتا':'toyota','كيا':'kia','ام جي':'mg','هيونداي':'hyundai','نيسان':'nissan','شيفروليه':'chevrolet','شيري':'chery','سوزوكي':'suzuki',
  'رينو':'renault','فيات':'fiat','سيات':'seat','سيتروين':'citroen','جيب':'jeep','ميتسوبيشي':'mitsubishi','شانجان':'changan','فورد':'ford',
  'بيجو':'peugeot','جاك':'jac','فولكس فاجن':'volkswagen','سكودا':'skoda','هوندا':'honda','جريت وول':'great-wall','هافال':'haval',
  'كي جي ام':'kgm','سانج يونج':'ssangyong','بي واي دي':'byd','جيتور':'jetour','أوبل':'opel','مرسيدس':'mercedes','جيلي':'geely',
  'بي ام دبليو':'bmw','اودي':'audi','مازدا':'mazda','ميني':'mini','لادا':'lada','دايهاتسو':'daihatsu','سوبارو':'subaru'
};
const SHARE_EN_MODELS = {
  'كورولا':'corolla','ياريس':'yaris','فورتشنر':'fortuner','راف فور':'rav4','كامري':'camry','سبورتاج':'sportage','سيراتو':'cerato','بيكانتو':'picanto',
  'سيلتوس':'seltos','سورينتو':'sorento','كارنيفال':'carnival','سول':'soul','النترا':'elantra','النترا HD':'elantra-hd','النترا AD':'elantra-ad',
  'توسان':'tucson','كريتا':'creta','فيرنا':'verna','اكسنت':'accent','صني':'sunny','قشقاي':'qashqai','سنترا':'sentra','اكس تريل':'x-trail',
  'اوبترا':'optra','كابتيفا':'captiva','افيو':'aveo','تيجو':'tiggo','تيجو 7':'tiggo-7','تيجو 3':'tiggo-3','اريزو':'arrizo','اريزو 5':'arrizo-5',
  'ارتيجا':'ertiga','سويفت':'swift','داستر':'duster','لوجان':'logan','كادجار':'kadjar','فلونس':'fluence','ميجان':'megane','سانديرو':'sandero',
  'تيبو':'tipo','ليون':'leon','اليزيه':'elysee','رينيجيد':'renegade','جراند شيروكي':'grand-cherokee','اكسباندر':'xpander','لانسر':'lancer',
  'ايدو':'eado','فوكس':'focus','تيجوان':'tiguan','اوكتافيا':'octavia','كودياك':'kodiak','سيفيك':'civic','جولين':'jolion','سونج بلس':'song-plus',
  'اكتيون':'actyon','تيفولي':'tivoli','داشينج':'dashing','انسجنيا':'insignia','تايرون':'tayron','كولراي':'coolray','كاشكاي':'qashqai','كورولا كروس':'corolla-cross'
};
const SHARE_EN_NORM = {brands:null, models:null};
function shareEnDict(kind){
  if(!SHARE_EN_NORM[kind]){
    const src = kind === 'brands' ? SHARE_EN_BRANDS : SHARE_EN_MODELS, out = {};
    Object.keys(src).forEach(k=>{ out[normalize(k)] = src[k]; });
    SHARE_EN_NORM[kind] = out;
  }
  return SHARE_EN_NORM[kind];
}
// تحويل حروف عربي → إنجليزي تقريبي (للأسماء اللي مش في القاموس)
function shareTranslit(s){
  const map = {'ا':'a','أ':'a','إ':'i','آ':'a','ب':'b','ت':'t','ث':'th','ج':'j','ح':'h','خ':'kh','د':'d','ذ':'z','ر':'r','ز':'z','س':'s','ش':'sh','ص':'s','ض':'d','ط':'t','ظ':'z','ع':'a','غ':'gh','ف':'f','ق':'q','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','و':'o','ي':'y','ة':'a','ى':'a','ء':'','ؤ':'o','ئ':'i','ّ':'','َ':'','ُ':'','ِ':'','ً':'','ٌ':'','ٍ':'','ْ':''};
  return String(s).split('').map(ch=>map[ch] !== undefined ? map[ch] : ch).join('');
}
function shareSlugPart(name, kind){
  const raw = String(name || '').trim();
  if(!raw) return '';
  const nr = normalize(raw);
  let hit = shareEnDict(kind)[nr];
  if(!hit && kind === 'models'){
    const bd = shareEnDict('brands');
    for(const b in bd){ if(nr.startsWith(b + ' ')){ const rest = shareSlugPart(raw.slice(b.length + 1), 'models'); hit = bd[b] + (rest ? '-' + rest : ''); break; } }
  }
  const base = hit || shareTranslit(raw);
  return base.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
function shareDmy(d){ d = d || new Date(); return `${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}`; }
// عنوان المقالة: "سعر سكودا كودياك 2024 - بتاريخ 8-9-2026"
function shareArticleTitle(content){ return `${shareTitleOf(content)} - بتاريخ ${shareDmy()}`; }
// رابط المقالة: skoda-kodiak-2024-prices-8-9-2026
function shareArticleSlug(content){
  const m = content.meta || {};
  let parts;
  if(m.model){
    const brand = shareSlugPart(shareBrandOf(m), 'brands'), model = shareSlugPart(m.model, 'models');
    parts = [brand && !model.startsWith(brand) ? brand : '', model, m.year || ''];
  } else {
    parts = [shareSlugPart(shareTitleOf(content).replace(/^سعر\s+/, ''), 'models')];
  }
  return parts.filter(Boolean).concat(['prices', shareDmy()]).join('-').replace(/-+/g, '-');
}

// شريط التصدير: صف مرتب (شارك/احفظ/انسخ) للجميع، وتحته قسم للأدمن بس (غلاف المقالة + كود المقالة)
function attachExportBar(bubble, content){
  const mk = (icon, label, handler)=>{
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'export-btn';
    b.innerHTML = `<span class="ex-ic">${icon}</span><span class="ex-lb">${label}</span>`;
    b.addEventListener('click', ()=> handler(b));
    return b;
  };
  const wrap = document.createElement('div'); wrap.className = 'export-wrap';
  const bar = document.createElement('div'); bar.className = 'export-bar';
  bar.append(
    mk('📷', 'شارك كصورة', b=>exportAnswerImage(content, 'share', b)),
    mk('⬇️', 'حفظ الصورة', b=>exportAnswerImage(content, 'save', b)),
    mk('📋', 'نسخ كنص', b=>copyAnswer(shareBuildText, content, b))
  );
  wrap.appendChild(bar);
  const hasMeta = !!(content.meta && content.meta.model), hasHero = !!shareHeroOf(content);
  if(hasMeta || hasHero){
    const adm = document.createElement('div'); adm.className = 'export-admin';
    const t = document.createElement('span'); t.className = 'export-admin-title'; t.textContent = 'أدوات الأدمن (مقالة لمح)';
    const bar2 = document.createElement('div'); bar2.className = 'export-bar';
    adm.appendChild(t);
    if(hasMeta){
      bar2.append(
        mk('🏷️', 'نسخ عنوان المقالة', b=>copyAnswer(shareArticleTitle, content, b)),
        mk('🔗', 'نسخ الرابط (slug)', b=>copyAnswer(shareArticleSlug, content, b))
      );
      // معاينة العنوان والرابط عشان تراجعهم قبل النسخ (الرابط بالإنجليزي تقريبي للأسماء اللي مش في القاموس)
      const pv = document.createElement('div'); pv.className = 'export-admin-preview';
      const pt = document.createElement('span'); pt.className = 'pv-title'; pt.textContent = shareArticleTitle(content);
      const ps = document.createElement('span'); ps.className = 'pv-slug'; ps.dir = 'ltr'; ps.textContent = shareArticleSlug(content);
      pv.append(pt, ps);
      adm.appendChild(pv);
    }
    if(hasHero){
      bar2.append(
        mk('🖼️', 'صورة غلاف المقالة', b=>exportCoverImage(content, b)),
        mk('🧩', 'نسخ كمقالة (HTML)', b=>copyAnswer(shareBuildHtml, content, b))
      );
    }
    adm.appendChild(bar2);
    wrap.appendChild(adm);
  }
  bubble.appendChild(wrap);
}
