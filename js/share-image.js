/* ---------------- تصدير رد الشات كصورة للنشر (فيسبوك وغيره) ----------------
   بيرسم الصورة على canvas مباشرة (من غير مكتبات خارجية) بتصميم نضيف بهوية كارزان.
   زرار "شارك كصورة" بيفتح قايمة المشاركة في الموبايل (فيسبوك وواتساب وغيره)، وزرار "حفظ الصورة" بينزّلها. */
const SHARE_W = 1080, SHARE_PAD = 56, SHARE_MAX_LISTINGS = 3;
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
function shareRoundRect(ctx, x, y, w, h, r){
  r = Math.min(r, w/2, h/2);
  ctx.beginPath();
  ctx.moveTo(x+r, y); ctx.arcTo(x+w, y, x+w, y+h, r); ctx.arcTo(x+w, y+h, x, y+h, r);
  ctx.arcTo(x, y+h, x, y, r); ctx.arcTo(x, y, x+w, y, r); ctx.closePath();
}

function sharePaint(ctx, content, logoImg, draw, minH){
  const W = SHARE_W, P = SHARE_PAD, xR = W - P, xL = P, inner = W - 2*P;
  const C = {
    bg: '#0B0D10', panel: shareCss('--panel', '#12151A'), line: shareCss('--line', '#262B33'),
    paper: shareCss('--paper', '#EDEEF0'), fog: shareCss('--fog', '#8B93A1'), signal: shareCss('--signal', '#3DDBD9'),
    signalDim: shareCss('--signal-dim', '#123B3A'), good: shareCss('--tier-excellent', '#4ADE80'), goodDim: shareCss('--good-dim', '#123322'),
    alert: shareCss('--alert', '#E8A33D'), alertDim: shareCss('--alert-dim', '#3A2E15'),
    danger: shareCss('--tier-attention', '#E85D4D'), dangerDim: shareCss('--danger-dim', '#3A1E1A'), unknown: shareCss('--tier-unknown', '#8B93A1')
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
  // فقرة: بترسم أسطر ملفوفة وبترجّع الـ y بعد آخر سطر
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
  const tierColor = (t)=> t==='excellent' ? C.good : t==='fair' ? C.signal : t==='attention' ? C.danger : C.unknown;
  const pill = (label, xRight, y, bg, fg, border)=>{
    const w = measure(label, 24, 700) + 32;
    rect(xRight - w, y, w, 44, 22, bg, border);
    txt(label, xRight - w/2, y + 31, 24, 700, fg, 'center');
    return w;
  };

  // ===== الخلفية والهيدر =====
  if(DR){ ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, minH); rect(0, 0, W, 172, 0, C.panel); ctx.fillStyle = C.signal; ctx.fillRect(0, 168, W, 4); }
  if(DR && logoImg){ ctx.save(); shareRoundRect(ctx, xR - 108, 32, 108, 108, 26); ctx.clip(); ctx.drawImage(logoImg, xR - 108, 32, 108, 108); ctx.restore(); }
  txt('كارزان', xR - 108 - 26, 92, 66, 900, C.paper);
  txt('مساعد السيارات المصري', xR - 108 - 26, 138, 28, 600, C.signal);
  let y = 172 + 44;

  // ===== العنوان =====
  y = para(shareText(content.text), xR, y, 44, 800, C.paper, inner, 68) + 20;

  // ===== بنود الكارت =====
  let listingCount = 0, skipped = 0;
  const drawListing = (it, y0, dr)=>{
    const prev = DR; DR = dr;
    const cardX = xL, cardW = inner, pad = 32, right = cardX + cardW - pad - 10, left = cardX + pad;
    const colW = (right - left - 36) / 2;
    let yy = y0 + pad;
    if(it.title){ yy = para(shareText(it.title), right, yy, 32, 800, C.paper, right - left, 46) + 4; }
    const priceTxt = shareText(it.price);
    txt(priceTxt, right, yy + 56, 58, 900, C.signal);
    if(it.cheapest) pill('الأقل سعرًا', left + measure('الأقل سعرًا', 24, 700) + 32, yy + 8, C.signal, C.bg);
    yy += 82;
    const cells = [['الكيلومترات', it.km, null], ['الحالة', it.condition, tierColor(it.tier)], ['الفئة', it.category, null], ['الرخصة والمرور', it.license, null]];
    for(let r = 0; r < 2; r++){
      const pair = [cells[r*2], cells[r*2+1]];
      let rowH = 0;
      pair.forEach((cell, ci)=>{
        const cx = ci === 0 ? right : right - colW - 36;
        txt(cell[0], cx, yy + 22, 24, 600, C.fog);
        const lines = wrap(shareText(cell[1]), colW, 30, 700);
        lines.forEach((l, li)=> txt(l, cx, yy + 22 + 40 + li*40, 30, 700, cell[2] || C.paper));
        rowH = Math.max(rowH, 22 + 40 + (lines.length - 1) * 40 + 14);
      });
      yy += rowH + 14;
    }
    if(it.flags && it.flags.length){
      let fx = right;
      it.flags.forEach(f=>{
        const label = shareText(f.label), w = measure(label, 24, 700) + 32;
        if(fx - w < left){ fx = right; yy += 56; }
        const k = f.kind;
        const bg = k==='negotiable' ? C.goodDim : k==='firm' ? C.dangerDim : C.alertDim;
        const fg = k==='negotiable' ? C.good : k==='firm' ? C.danger : C.alert;
        pill(label, fx, yy, bg, fg, fg);
        fx -= w + 12;
      });
      yy += 58;
    }
    if(it.source && it.source.label){ txt('المصدر: ' + shareText(it.source.label), right, yy + 24, 24, 600, C.fog); yy += 36; }
    const endY = yy + pad - 12;
    DR = prev;
    return endY;
  };

  (content.card || []).forEach(item=>{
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
    } else if(item.rangeHero){
      const h = 30 + 100 + 24 + 100 + 30;
      rect(xL, y, inner, h, 28, C.signalDim, C.signal);
      txt(shareText(item.priceLabel), xR - 32, y + 30 + 30, 28, 700, C.signal);
      txt(shareText(item.priceValue), xR - 32, y + 30 + 92, 56, 900, C.paper);
      if(DR){ ctx.fillStyle = C.line; ctx.fillRect(xL + 32, y + 30 + 112, inner - 64, 2); }
      txt(shareText(item.kmLabel), xR - 32, y + 30 + 100 + 24 + 30, 28, 700, C.signal);
      txt(shareText(item.kmValue), xR - 32, y + 30 + 100 + 24 + 92, 56, 900, C.paper);
      y += h + 28;
    } else if(item.listing){
      listingCount++;
      if(listingCount > SHARE_MAX_LISTINGS){ skipped++; return; }
      const endY = drawListing(item, y, false);
      const h = endY - y;
      if(DR){
        rect(xL, y, inner, h, 28, C.panel, C.line);
        ctx.save(); shareRoundRect(ctx, xL, y, inner, h, 28); ctx.clip(); ctx.fillStyle = tierColor(item.tier); ctx.fillRect(xL + inner - 10, y, 10, h); ctx.restore();
      }
      drawListing(item, y, DR);
      y = endY + 24;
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
  if(skipped) { txt(`+ ${skipped} إعلان تاني على الموقع`, xR, y + 34, 30, 700, C.signal); y += 64; }

  if(content.freshness){ y = para(shareText(content.freshness), xR, y + 8, 26, 600, C.fog, inner, 40) + 6; }
  if(content.note){ y = para(shareText(content.note), xR, y + 10, 30, 600, C.paper, inner, 50) + 6; }

  // ===== الفوتر =====
  const FH = 170;
  const fy = Math.max(y + 36, minH - FH);
  if(DR){
    ctx.fillStyle = C.line; ctx.fillRect(xL, fy, inner, 2);
    const site = /^https?:$/.test(location.protocol) ? location.host : 'carzan-ai.vercel.app';
    txt(site, W/2, fy + 66, 40, 800, C.signal, 'center');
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
      try{ await navigator.share({files:[file], title:'كارزان', text:'سعر السيارة من كارزان'}); }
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

// ---------- نسخ الرد كنص (للصق في فيسبوك أو مقالة) ----------
// نص عادي من غير علامات اتجاه خفية، عشان يتلصق نضيف في أي مكان
function sharePlain(h){ return shareText(h).replace(/[\u2066-\u2069]/g, ''); }

function shareBuildText(content, withLinks){
  const out = [];
  const title = sharePlain(content.text);
  if(title) out.push(title, '');
  let n = 0;
  (content.card || []).forEach(item=>{
    if(Array.isArray(item)){
      out.push(sharePlain(item[0]) + ': ' + sharePlain(item[1]));
    } else if(item.rangeHero){
      out.push(sharePlain(item.priceLabel) + ': ' + sharePlain(item.priceValue));
      out.push(sharePlain(item.kmLabel) + ': ' + sharePlain(item.kmValue), '');
    } else if(item.listing){
      n++;
      const head = (item.title ? sharePlain(item.title) + ' — ' : '') + sharePlain(item.price) + (item.cheapest ? ' (الأقل سعرًا)' : '');
      out.push(n + ') ' + head);
      out.push('الكيلومترات: ' + sharePlain(item.km));
      out.push('الحالة: ' + sharePlain(item.condition));
      out.push('الفئة: ' + sharePlain(item.category));
      out.push('الرخصة والمرور: ' + sharePlain(item.license));
      if(item.flags && item.flags.length) out.push(item.flags.map(f=>sharePlain(f.label)).join(' | '));
      if(item.source && item.source.label) out.push('المصدر: ' + sharePlain(item.source.label));
      if(withLinks && item.source && item.source.url) out.push(item.source.url);
      out.push('');
    } else {
      out.push(sharePlain(item.label) + ': ' + sharePlain(item.value), '');
    }
  });
  if(content.freshness) out.push(sharePlain(content.freshness));
  if(content.note) out.push(sharePlain(content.note));
  const site = /^https?:$/.test(location.protocol) ? location.host : 'carzan-ai.vercel.app';
  out.push('', 'كارزان | مساعد السيارات المصري', site, 'الأسعار حسب الإعلانات المنشورة وقد تتغير');
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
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

async function copyAnswerText(content, withLinks, btn){
  const label = btn.textContent;
  const text = shareBuildText(content, withLinks);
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
    ['📷 شارك كصورة', b=>exportAnswerImage(content, 'share', b)],
    ['⬇️ حفظ الصورة', b=>exportAnswerImage(content, 'save', b)],
    ['📋 نسخ كنص', b=>copyAnswerText(content, false, b)],
    ['🔗 نسخ بالروابط', b=>copyAnswerText(content, true, b)]
  ].forEach(([txtLabel, handler])=>{
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'export-btn'; b.textContent = txtLabel;
    b.addEventListener('click', ()=> handler(b));
    bar.appendChild(b);
  });
  bubble.appendChild(bar);
}
