/* =========================================================
   لوحة التحكم بالإعلانات — تسجيل دخول جوجل + قاعدة بيانات Firestore
   ========================================================= */
// ⚠️ لازم تحط بيانات مشروع Firebase بتاعك هنا (Firebase Console → إعدادات المشروع → عام →
// "Your apps" → SDK setup and configuration → اختر Config). الست دول أرقام/نصوص عامة مصممة
// تتحط في كود العميل، مش سر — الحماية الحقيقية بتبقى من قواعد أمان Firestore (شوف الملاحظات
// في نهاية الملف)، مش من إخفاء القيم دي.
const firebaseConfig = {
  apiKey: "AIzaSyDVCttKj-JU7d3b9hcb11-3-eJBpE8pJRo",
  authDomain: "rafiq-ai-ab5d1.firebaseapp.com",
  projectId: "rafiq-ai-ab5d1",
  storageBucket: "rafiq-ai-ab5d1.firebasestorage.app",
  messagingSenderId: "276112263060",
  appId: "1:276112263060:web:f8a45ec3e1de8402fff181"
};
// ⚠️ إيميل حساب جوجل المسموحله يدخل لوحة التحكم كأدمن. ده بس تحكم في الواجهة (يخفي اللوحة عن
// أي حد تاني)، مش حماية حقيقية — لازم تتأكد إن نفس الإيميل ده مكتوب في قواعد أمان Firestore
// (request.auth.token.email) وإلا أي حساب جوجل هيقدر يكتب على البيانات مباشرة حتى لو مش شايف اللوحة.
const ADMIN_EMAIL = "Mahmoudabdelaalaboalsaoud@gmail.com";

let firebaseApp = null, fbAuth = null, fbDb = null, firebaseReady = false;
try{
  firebaseApp = firebase.initializeApp(firebaseConfig);
  fbAuth = firebase.auth();
  fbDb = firebase.firestore();
  firebaseReady = true;
}catch(e){ console.error('تعذر تشغيل Firebase — تأكد من صحة firebaseConfig', e); }

const ADMIN_STORAGE_KEY = 'rafiq_real_listings_v1'; // كاش محلي احتياطي لو Firestore مش متاح

// تحميل بيانات الإعلانات بترتيب أولوية: 1) لايف من Firestore (لو الاتصال شغال) 2) كاش محلي
// محفوظ من قبل لو Firestore مش متاح دلوقتي 3) النسخة المكتوبة جوه الكود كخط دفاع أخير — بالشكل
// ده الشات بيفضل شغال حتى من غير نت أو لو فايربيس فيه مشكلة، وبياخد أحدث بيانات لما يبقى متاح.
// REAL_LISTINGS متعرّفة بـ const فمينفعش نستبدل المتغير نفسه، فبنمسح خصائصها القديمة ونحطّ
// النسخة الجديدة مكانها — كل الدوال التانية بترجع لنفس المتغير فهتشوف التحديث فورًا.
function applyListingsData(data){
  for(const k in REAL_LISTINGS) delete REAL_LISTINGS[k];
  Object.assign(REAL_LISTINGS, data);
}
async function loadListingsFromFirestore(){
  if(!firebaseReady) return false;
  try{
    const snap = await fbDb.collection('listings').get();
    if(snap.empty) return false; // فايربيس شغال بس لسه مفيش بيانات متحمّلة عليه (أول مرة)
    const data = {};
    snap.forEach(doc => { data[doc.id] = doc.data(); });
    applyListingsData(data);
    try{ localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(data)); }catch(e){}
    return true;
  }catch(e){
    console.error('تعذر تحميل البيانات من Firestore، هنجرّب الكاش المحلي', e);
    return false;
  }
}
function loadListingsFromLocalCache(){
  try{
    const saved = localStorage.getItem(ADMIN_STORAGE_KEY);
    if(!saved) return false;
    applyListingsData(JSON.parse(saved));
    return true;
  }catch(e){ return false; }
}
// بنبدأ بمحاولة Firestore في الخلفية (async) من غير ما نأخّر عرض الشات — لو الرسالة الأولى
// جت قبل ما الطلب يخلص، هترد من النسخة المكتوبة جوه الكود، وده أفضل بكتير من شاشة تحميل فاضية
(async function initListingsData(){
  const gotLive = await loadListingsFromFirestore();
  if(!gotLive) loadListingsFromLocalCache();
  document.dispatchEvent(new Event('carzan:data'));   // الصفحة الرئيسية تحدّث أرقامها
})();

// بيتصل بـ Firestore ويحفظ مستند موديل واحد بس (بكل سنينه) — أرخص وأسرع من إعادة كتابة
// كل البيانات في كل حفظة، ومناسب لطريقة عمل اللوحة (بتشتغل على موديل واحد في المرة)
async function saveModelToFirestore(model){
  if(!firebaseReady) return false;
  try{
    await fbDb.collection('listings').doc(model).set(REAL_LISTINGS[model] || {});
    return true;
  }catch(e){
    adminStatus('تعذر الحفظ على Firestore: ' + e.message, true);
    return false;
  }
}
function saveLocalCache(){
  try{ localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(REAL_LISTINGS)); }catch(e){}
}

const adminOverlay = document.getElementById('adminOverlay');
const adminBtn = document.getElementById('adminBtn');
const adminCloseBtn = document.getElementById('adminCloseBtn');
const adminStatsEl = document.getElementById('adminStats');
const adminTabsEl = document.getElementById('adminTabs');
const adminSearch = document.getElementById('adminSearch');
const adminFilters = document.getElementById('adminFilters');
const adminModelBrowser = document.getElementById('adminModelBrowser');
const adminModelList = document.getElementById('adminModelList');
const adminModelView = document.getElementById('adminModelView');
const adminModelTitle = document.getElementById('adminModelTitle');
const adminBackBtn = document.getElementById('adminBackBtn');
const adminYearChips = document.getElementById('adminYearChips');
const adminSort = document.getElementById('adminSort');
const adminAddHereBtn = document.getElementById('adminAddHereBtn');
const adminListingsArea = document.getElementById('adminListingsArea');
const adminToastEl = document.getElementById('adminToast');
const adminCleanAllBtn = document.getElementById('adminCleanAllBtn');
const adminExportBtn = document.getElementById('adminExportBtn');
const adminImportInput = document.getElementById('adminImportInput');
const adminStatusMsg = document.getElementById('adminStatusMsg');
const adminDeniedBox = document.getElementById('adminDeniedBox');
const adminMainContent = document.getElementById('adminMainContent');
const adminUploadFirestoreBtn = document.getElementById('adminUploadFirestoreBtn');
const headerLoginBtn = document.getElementById('headerLoginBtn');
const headerUserChip = document.getElementById('headerUserChip');
const headerUserAvatar = document.getElementById('headerUserAvatar');
const headerUserName = document.getElementById('headerUserName');
const headerSignOutBtn = document.getElementById('headerSignOutBtn');

let adminCurrentModel = null;
let adminCurrentYear = null;
let adminDirty = false; // فيه إعلان مفتوح للتعديل ولسه ما اتحفظش
const adminState = {filter:'all', query:'', sort:'newest', lastAdded:null, addedCount:0};
let adminToastTimer = null;

function adminToast(msg, isErr){
  adminToastEl.textContent = msg;
  adminToastEl.classList.remove('hidden');
  adminToastEl.classList.toggle('is-error', !!isErr);
  clearTimeout(adminToastTimer);
  adminToastTimer = setTimeout(()=>adminToastEl.classList.add('hidden'), 3800);
}
function adminStatus(msg, isWarn){
  adminStatusMsg.textContent = msg;
  adminStatusMsg.style.color = isWarn ? 'var(--danger)' : 'var(--signal)';
  if(msg){ adminToast(msg, isWarn); setTimeout(()=>{ if(adminStatusMsg.textContent===msg) adminStatusMsg.textContent=''; }, 4000); }
}

// بيرجع REAL_LISTINGS key الحقيقي لاسم موديل معروض في BRAND_MODELS (زي "إلنترا" اللي المفتاح
// الحقيقي بتاعها "النترا") — بنفس منطق findKnownModel المستخدم في محرك الشات، عشان نضمن إن
// اللوحة بتقرا وتكتب على نفس البيانات اللي الشات بيرد منها بالظبط
function adminResolveModelKey(displayName){
  return findKnownModel(displayName) || displayName;
}

// بيتحكم في حالة تسجيل الدخول العامة في الهيدر — أي حساب جوجل مسموحله يسجّل دخول عادي.
// زرار "⚙️ لوحة التحكم" بس هو اللي بيتحكم فيه إيميل المستخدم (بيظهر للأدمن بس)
let currentUser = null;
function updateHeaderAuthView(user){
  currentUser = user;
  if(!user){
    headerLoginBtn.classList.remove('hidden');
    headerUserChip.classList.add('hidden');
    adminBtn.classList.add('hidden');
    document.body.classList.remove('is-admin');
    return;
  }
  headerLoginBtn.classList.add('hidden');
  headerUserChip.classList.remove('hidden');
  headerUserAvatar.src = user.photoURL || '';
  headerUserName.textContent = user.displayName || user.email || '';

  const isAdmin = (user.email||'').toLowerCase() === ADMIN_EMAIL.toLowerCase();
  adminBtn.classList.toggle('hidden', !isAdmin);
  document.body.classList.toggle('is-admin', isAdmin);   // عناصر الأدمن فقط (زي نسخ HTML للمقالة)
}

if(firebaseReady){
  fbAuth.onAuthStateChanged(user => { updateHeaderAuthView(user); });
}

headerLoginBtn.addEventListener('click', async ()=>{
  if(!firebaseReady){ alert('تسجيل الدخول مش متاح دلوقتي — تأكد من بيانات إعداد Firebase.'); return; }
  try{
    const provider = new firebase.auth.GoogleAuthProvider();
    await fbAuth.signInWithPopup(provider);
  }catch(e){ alert('تعذر تسجيل الدخول: ' + e.message); }
});
headerSignOutBtn.addEventListener('click', async ()=>{
  if(adminDirty && !confirm('في إعلان مفتوح للتعديل ولسه ما اتحفظش، متأكد عايز تخرج؟')) return;
  await fbAuth.signOut();
  adminDirty = false;
  adminOverlay.classList.add('hidden'); // لو اللوحة فاتحة وسجّل خروج، نقفلها تلقائيًا
});

/* ---------------- فتح وقفل اللوحة والتبويبات ---------------- */
function adminOpen(){
  // فحص دفاعي: زرار اللوحة أصلًا مش ظاهر غير للأدمن، بس لو حصل تضارب حالة (تسجيل خروج من
  // تبويب تاني مثلًا) نتأكد تاني قبل ما نفتح أي بيانات
  const isAdmin = currentUser && (currentUser.email||'').toLowerCase() === ADMIN_EMAIL.toLowerCase();
  adminOverlay.classList.remove('hidden');
  adminDeniedBox.classList.toggle('hidden', !!isAdmin);
  adminMainContent.classList.toggle('hidden', !isAdmin);
  adminTabsEl.classList.toggle('hidden', !isAdmin);
  adminStatsEl.classList.toggle('hidden', !isAdmin);
  if(!isAdmin) return;
  adminShowTab('listings');
  adminShowBrowser();
  adminRefreshAll();
}
function adminClose(){
  if(adminDirty && !confirm('في إعلان مفتوح للتعديل ولسه ما اتحفظش، عايز تقفل من غير ما تحفظ؟')) return;
  adminOverlay.classList.add('hidden');
  adminDirty = false;
}
adminBtn.addEventListener('click', adminOpen);
adminCloseBtn.addEventListener('click', adminClose);
adminOverlay.addEventListener('click', (e)=>{ if(e.target===adminOverlay) adminClose(); });

function adminShowTab(name){
  adminTabsEl.querySelectorAll('.admin-tab').forEach(b=>b.classList.toggle('active', b.dataset.tab===name));
  document.querySelectorAll('.admin-pane').forEach(p=>p.classList.toggle('hidden', p.dataset.pane!==name));
  adminMainContent.scrollTop = 0;
  if(name==='add') adminPrepareAddForm();
  if(name==='agent' && typeof agentRenderUnanswered === 'function') agentRenderUnanswered();
}
adminTabsEl.addEventListener('click', (e)=>{
  const b = e.target.closest('.admin-tab');
  if(b) adminShowTab(b.dataset.tab);
});

/* ---------------- الإحصائيات وقايمة الموديلات ---------------- */
function adminAllModels(){
  const keys = new Set(Object.keys(REAL_LISTINGS));
  Object.values(BRAND_MODELS).forEach(arr=>arr.forEach(d=>keys.add(adminResolveModelKey(d))));
  return Array.from(keys).sort((a,b)=>a.localeCompare(b,'ar'));
}
function adminModelStats(model){
  let total = 0, fresh = 0;
  const years = REAL_LISTINGS[model] || {};
  for(const y in years) (years[y] || []).forEach(l=>{ total++; if(isListingFresh(l, 60)) fresh++; });
  return {total, fresh, stale: total - fresh};
}
let adminBrandCache = null;
function adminBrandOf(model){
  if(!adminBrandCache){
    adminBrandCache = {};
    for(const b in BRAND_MODELS) BRAND_MODELS[b].forEach(d=>{ adminBrandCache[adminResolveModelKey(d)] = b; });
  }
  return adminBrandCache[model] || brandOfModel(model) || '';
}
function adminYearsOf(model){
  return REAL_LISTINGS[model] ? Object.keys(REAL_LISTINGS[model]).map(Number).sort((a,b)=>b-a) : [];
}

function adminRenderStats(){
  let total = 0, fresh = 0, needUpdate = 0;
  Object.keys(REAL_LISTINGS).forEach(m=>{
    const s = adminModelStats(m);
    total += s.total; fresh += s.fresh;
    if(s.total && !s.fresh) needUpdate++;
  });
  const stale = total - fresh;
  const stat = (n, label, cls)=>`<div class="admin-stat ${cls||''}"><b>${n}</b><span>${label}</span></div>`;
  adminStatsEl.innerHTML = stat(total, 'إعلان') + stat(fresh, 'حديث', 'good') + stat(stale, 'قديم (+60 يوم)', stale ? 'warn' : '') + stat(needUpdate, 'موديل محتاج تحديث', needUpdate ? 'danger' : '');
}

function adminRenderModelList(){
  const q = normalize(adminState.query);
  let models = adminAllModels().map(m=>({m, s:adminModelStats(m), b:adminBrandOf(m)}));
  models = models.filter(({m, s, b})=>{
    if(adminState.filter==='data' && !s.total) return false;
    if(adminState.filter==='stale' && s.fresh > 0) return false;
    if(q && !normalize(m).includes(q) && !normalize(b).includes(q)) return false;
    return true;
  });
  models.sort((x, y)=> (y.s.total>0) - (x.s.total>0));
  adminModelList.innerHTML = '';
  if(!models.length){ adminModelList.innerHTML = '<div class="admin-empty-hint">مفيش موديلات مطابقة.</div>'; return; }
  models.forEach(({m, s, b})=>{
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'admin-model-item';
    const left = document.createElement('span');
    const name = document.createElement('span'); name.className = 'admin-model-name'; name.textContent = m;
    left.appendChild(name);
    if(b){ const br = document.createElement('span'); br.className = 'admin-model-brand'; br.textContent = b; left.appendChild(br); }
    const badges = document.createElement('span'); badges.className = 'admin-model-badges';
    const add = (txt, cls)=>{ const e = document.createElement('span'); e.className = 'admin-badge ' + cls; e.textContent = txt; badges.appendChild(e); };
    if(!s.total) add('فاضي', '');
    else {
      if(s.fresh) add(s.fresh + ' حديث', 'fresh');
      if(s.stale) add(s.stale + ' قديم', 'stale');
      if(!s.fresh) add('محتاج تحديث', 'warn');
    }
    btn.append(left, badges);
    btn.addEventListener('click', ()=> adminOpenModel(m));
    adminModelList.appendChild(btn);
  });
}
adminSearch.addEventListener('input', ()=>{ adminState.query = adminSearch.value; adminRenderModelList(); });
adminFilters.addEventListener('click', (e)=>{
  const c = e.target.closest('.admin-chip'); if(!c) return;
  adminState.filter = c.dataset.filter;
  adminFilters.querySelectorAll('.admin-chip').forEach(x=>x.classList.toggle('active', x===c));
  adminRenderModelList();
});

function adminShowBrowser(){
  adminModelView.classList.add('hidden');
  adminModelBrowser.classList.remove('hidden');
  adminCurrentModel = null; adminCurrentYear = null;
}
function adminOpenModel(model, year){
  adminCurrentModel = model;
  const years = adminYearsOf(model);
  adminCurrentYear = year || (years.length ? years[0] : null);
  adminModelTitle.textContent = model;
  adminModelBrowser.classList.add('hidden');
  adminModelView.classList.remove('hidden');
  adminMainContent.scrollTop = 0;
  adminRenderYearChips();
  adminRenderListings();
}
adminBackBtn.addEventListener('click', ()=>{
  if(adminDirty && !confirm('في إعلان مفتوح للتعديل ولسه ما اتحفظش، متأكد؟')) return;
  adminDirty = false;
  adminShowBrowser();
  adminRenderModelList();
});

function adminRenderYearChips(){
  adminYearChips.innerHTML = '';
  adminYearsOf(adminCurrentModel).forEach(y=>{
    const n = (REAL_LISTINGS[adminCurrentModel][y] || []).length;
    const c = document.createElement('button');
    c.type = 'button'; c.className = 'admin-chip' + (y===adminCurrentYear ? ' active' : '');
    c.textContent = `${y} (${n})`;
    c.addEventListener('click', ()=>{
      if(adminDirty && !confirm('في إعلان مفتوح للتعديل ولسه ما اتحفظش، متأكد؟')) return;
      adminDirty = false; adminCurrentYear = y; adminRenderYearChips(); adminRenderListings();
    });
    adminYearChips.appendChild(c);
  });
  const add = document.createElement('button');
  add.type = 'button'; add.className = 'admin-chip'; add.textContent = '+ سنة جديدة';
  add.addEventListener('click', ()=>{
    const v = prompt('اكتب السنة (مثلًا 2023):');
    const y = Number(toWesternDigits(v || ''));
    if(!v) return;
    if(!y || y < 1990 || y > 2035){ adminToast('اكتب سنة صحيحة بين 1990 و2035', true); return; }
    if(!REAL_LISTINGS[adminCurrentModel]) REAL_LISTINGS[adminCurrentModel] = {};
    if(!REAL_LISTINGS[adminCurrentModel][y]) REAL_LISTINGS[adminCurrentModel][y] = [];
    adminCurrentYear = y; adminRenderYearChips(); adminRenderListings();
  });
  adminYearChips.appendChild(add);
}
adminSort.addEventListener('change', ()=>{ adminState.sort = adminSort.value; adminRenderListings(); });
adminAddHereBtn.addEventListener('click', ()=>{
  adminShowTab('add');
  document.getElementById('addModel').value = adminCurrentModel || '';
  if(adminCurrentYear) document.getElementById('addYear').value = adminCurrentYear;
});

/* ---------------- كروت الإعلانات (عرض ← تعديل ← حفظ فوري) ---------------- */
const ADMIN_TIER_SHORT = {excellent:'فابريكا كاملة', fair:'دهان جزئي', attention:'فيها ملاحظات', unknown:'الحالة غير محددة'};
const ADMIN_NOTE_CHIPS = ['فابريكا بالكامل','رش جزئي','كسر زيرو','قابل للتفاوض','السعر نهائي','وارد خليجي','أعلى فئة','رخصة سارية','كاش فقط','صيانات توكيل'];

async function adminPersist(model, okMsg){
  saveLocalCache();
  const ok = await saveModelToFirestore(model);
  adminToast(ok ? okMsg : 'اتحفظ على الجهاز بس، فايربيس مش متاح دلوقتي. جرّب تاني.', !ok);
  adminRenderStats();
  return ok;
}

function adminDateValue(l){ const t = Date.parse(l.date); return isNaN(t) ? 0 : t; }

function adminRenderListings(){
  adminListingsArea.innerHTML = '';
  adminDirty = false;
  if(!adminCurrentModel) return;
  if(!adminCurrentYear){
    adminListingsArea.innerHTML = '<div class="admin-empty-hint">مفيش سنين مسجّلة للموديل ده لسه.<br>دوس «+ سنة جديدة» فوق وابدأ ضيف إعلانات.</div>';
    return;
  }
  const arr = (REAL_LISTINGS[adminCurrentModel] && REAL_LISTINGS[adminCurrentModel][adminCurrentYear]) || [];
  if(!arr.length){
    adminListingsArea.innerHTML = '<div class="admin-empty-hint">مفيش إعلانات في السنة دي لسه.<br>دوس «➕ إعلان هنا» وضيف أول إعلان.</div>';
    return;
  }
  const staleCount = arr.filter(l=>!isListingFresh(l, 60)).length;
  if(staleCount){
    const bar = document.createElement('div');
    bar.className = 'admin-empty-hint';
    bar.style.cssText = 'padding:0 0 12px; text-align:start; display:flex; gap:8px; align-items:center; justify-content:space-between;';
    const t = document.createElement('span'); t.textContent = `فيه ${staleCount} إعلان قديم (+60 يوم) هنا`;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'admin-btn admin-btn-warn admin-btn-small'; b.textContent = '🧹 احذفهم';
    b.addEventListener('click', async ()=>{
      if(!confirm(`هيتحذف ${staleCount} إعلان قديم من ${adminCurrentModel} ${adminCurrentYear}، ويتحفظ فورًا. متأكد؟`)) return;
      REAL_LISTINGS[adminCurrentModel][adminCurrentYear] = arr.filter(l=>isListingFresh(l, 60));
      adminRenderYearChips(); adminRenderListings();
      await adminPersist(adminCurrentModel, `اتحذف ${staleCount} إعلان قديم واتحفظ ✓`);
    });
    bar.append(t, b);
    adminListingsArea.appendChild(bar);
  }
  const order = arr.map((l, i)=>i);
  if(adminState.sort==='cheap') order.sort((a, b)=> arr[a].price - arr[b].price);
  else if(adminState.sort==='expensive') order.sort((a, b)=> arr[b].price - arr[a].price);
  else order.sort((a, b)=> adminDateValue(arr[b]) - adminDateValue(arr[a]));
  order.forEach(i=> adminListingsArea.appendChild(adminBuildCard(arr[i], i)));
}

function adminBadge(txt, cls){ const e = document.createElement('span'); e.className = 'admin-badge ' + cls; e.textContent = txt; return e; }

function adminBuildCard(listing, idx){
  const card = document.createElement('div');
  const fresh = isListingFresh(listing, 60);
  card.className = 'ad-card' + (fresh ? '' : ' is-stale');
  const top = document.createElement('div'); top.className = 'ad-top';
  const price = document.createElement('div'); price.className = 'ad-price';
  price.innerHTML = `${fmt(listing.price||0)}<small>ج.م</small>`;
  const badges = document.createElement('div'); badges.className = 'ad-badges';
  const tier = classifyCondition(listing.note);
  badges.appendChild(adminBadge(ADMIN_TIER_SHORT[tier] || ADMIN_TIER_SHORT.unknown, tier==='excellent' ? 'fresh' : tier==='attention' ? 'stale' : tier==='fair' ? 'warn' : ''));
  badges.appendChild(adminBadge(fresh ? 'حديث' : 'قديم', fresh ? 'fresh' : 'stale'));
  top.append(price, badges);
  const meta = document.createElement('div'); meta.className = 'ad-meta';
  meta.textContent = `${listing.km!=null && listing.km!=='' ? fmt(listing.km) + ' كم' : 'الكيلومترات غير محددة'} · ${listing.source || 'مصدر غير محدد'} · ${listing.date || 'بدون تاريخ'}`;
  card.append(top, meta);
  if(listing.note){ const n = document.createElement('div'); n.className = 'ad-note'; n.textContent = listing.note; card.appendChild(n); }
  const actions = document.createElement('div'); actions.className = 'ad-actions';
  const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'admin-btn'; edit.textContent = '✏️ تعديل';
  actions.appendChild(edit);
  if(listing.url){
    const open = document.createElement('a'); open.className = 'admin-btn'; open.textContent = '↗️ فتح الرابط';
    open.href = listing.url; open.target = '_blank'; open.rel = 'noopener noreferrer';
    actions.appendChild(open);
  }
  const del = document.createElement('button'); del.type = 'button'; del.className = 'admin-btn admin-btn-danger'; del.textContent = '🗑️ حذف';
  actions.appendChild(del);
  card.appendChild(actions);

  del.addEventListener('click', async ()=>{
    if(!confirm(`حذف إعلان ${fmt(listing.price||0)} ج.م؟ هيتحفظ الحذف فورًا.`)) return;
    REAL_LISTINGS[adminCurrentModel][adminCurrentYear].splice(idx, 1);
    adminRenderYearChips(); adminRenderListings();
    await adminPersist(adminCurrentModel, 'اتحذف الإعلان واتحفظ ✓');
  });
  edit.addEventListener('click', ()=>{
    if(card.querySelector('.ad-form')){ return; }
    if(adminDirty && !confirm('في إعلان تاني مفتوح للتعديل ولسه ما اتحفظش، تكمل من غير ما تحفظه؟')) return;
    adminRenderListings();                 // يقفل أي كارت مفتوح قبل ده
    const target = Array.from(adminListingsArea.querySelectorAll('.ad-card'))
      .find(c=>c.dataset.idx===String(idx));
    adminOpenEditForm((target || card), listing, idx);
  });
  card.dataset.idx = String(idx);
  return card;
}

function adminChipsInto(container, textarea){
  container.innerHTML = '';
  const sync = ()=>{ container.querySelectorAll('.admin-chip').forEach(c=>c.classList.toggle('on', textarea.value.includes(c.dataset.val))); };
  ADMIN_NOTE_CHIPS.forEach(val=>{
    const c = document.createElement('button'); c.type = 'button'; c.className = 'admin-chip'; c.textContent = val; c.dataset.val = val;
    c.addEventListener('click', ()=>{
      let v = textarea.value;
      if(v.includes(val)) v = v.replace(new RegExp('(؛\\s*)?' + val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), '').replace(/^\s*؛\s*/, '').trim();
      else v = v ? v.replace(/[؛\s]+$/, '') + '؛ ' + val : val;
      textarea.value = v; sync(); textarea.dispatchEvent(new Event('input'));
    });
    container.appendChild(c);
  });
  textarea.addEventListener('input', sync);
  sync();
}

function adminOpenEditForm(card, listing, idx){
  adminDirty = false;
  const form = document.createElement('div'); form.className = 'ad-form';
  const grid = document.createElement('div'); grid.className = 'admin-form-grid';
  const mk = (label, value, opts)=>{
    const wrap = document.createElement('label'); wrap.className = 'admin-field' + (opts && opts.full ? ' full' : '');
    wrap.append(label);
    const inp = document.createElement(opts && opts.area ? 'textarea' : 'input');
    inp.className = 'admin-input';
    if(opts && opts.area) inp.rows = 3;
    if(opts && opts.type) inp.type = opts.type;
    if(opts && opts.mode) inp.inputMode = opts.mode;
    if(opts && opts.ltr) inp.dir = 'ltr';
    inp.value = value == null ? '' : value;
    inp.addEventListener('input', ()=>{ adminDirty = true; });
    wrap.appendChild(inp); grid.appendChild(wrap);
    return inp;
  };
  const fPrice = mk('السعر (جنيه)', listing.price, {type:'number', mode:'numeric'});
  const fKm = mk('الكيلومترات', listing.km, {type:'number', mode:'numeric'});
  const fSource = mk('المصدر', listing.source, {full:true});
  const fUrl = mk('رابط الإعلان', listing.url, {full:true, type:'url', ltr:true});
  const noteWrap = document.createElement('div'); noteWrap.className = 'admin-field full';
  const noteLabel = document.createElement('span'); noteLabel.className = 'admin-label'; noteLabel.textContent = 'الملاحظة (الفئة، الدهان، التفاصيل)';
  const chipsRow = document.createElement('div'); chipsRow.className = 'admin-chips-row';
  const fNote = document.createElement('textarea'); fNote.className = 'admin-input'; fNote.rows = 3; fNote.value = listing.note || '';
  fNote.addEventListener('input', ()=>{ adminDirty = true; });
  noteWrap.append(noteLabel, chipsRow, fNote); grid.appendChild(noteWrap);
  adminChipsInto(chipsRow, fNote);
  const fDate = mk('التاريخ (YYYY-MM-DD)', listing.date, {full:true, ltr:true});
  const todayBtn = document.createElement('button'); todayBtn.type = 'button'; todayBtn.className = 'admin-btn admin-btn-small'; todayBtn.textContent = 'تاريخ النهارده';
  todayBtn.addEventListener('click', ()=>{ fDate.value = new Date().toISOString().slice(0,10); adminDirty = true; });
  fDate.parentElement.appendChild(todayBtn);

  const actions = document.createElement('div'); actions.className = 'ad-actions';
  const save = document.createElement('button'); save.type = 'button'; save.className = 'admin-btn admin-btn-primary'; save.textContent = '💾 حفظ ونشر';
  const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'admin-btn'; cancel.textContent = 'إلغاء';
  actions.append(save, cancel);
  form.append(grid, actions);
  card.appendChild(form);
  form.scrollIntoView({block:'nearest', behavior:'smooth'});

  cancel.addEventListener('click', ()=>{ adminDirty = false; adminRenderListings(); });
  save.addEventListener('click', async ()=>{
    const price = Number(fPrice.value);
    if(!price || price < 30000){ adminToast('اكتب سعر صحيح (30,000 جنيه أو أكتر).', true); fPrice.focus(); return; }
    const km = fKm.value === '' ? null : Number(fKm.value);
    const target = REAL_LISTINGS[adminCurrentModel][adminCurrentYear][idx];
    Object.assign(target, {price, km, source:fSource.value.trim(), url:fUrl.value.trim(), note:fNote.value.trim(), date:fDate.value.trim()});
    adminDirty = false;
    adminRenderListings();
    await adminPersist(adminCurrentModel, 'اتحفظ التعديل ونزل على الموقع ✓');
  });
}

/* ---------------- الإضافة السريعة ---------------- */
const addModelEl = document.getElementById('addModel'), addYearEl = document.getElementById('addYear'),
      addPriceEl = document.getElementById('addPrice'), addKmEl = document.getElementById('addKm'),
      addSourceEl = document.getElementById('addSource'), addUrlEl = document.getElementById('addUrl'),
      addNoteEl = document.getElementById('addNote'), addDateEl = document.getElementById('addDate'),
      addSubmitEl = document.getElementById('addSubmit'), addUndoEl = document.getElementById('addUndo'),
      addReportEl = document.getElementById('addReport'), addChipsEl = document.getElementById('addChips');

function adminPrepareAddForm(){
  const dl = document.getElementById('adminModelDatalist');
  if(!dl.childElementCount){ adminAllModels().forEach(m=>{ const o = document.createElement('option'); o.value = m; dl.appendChild(o); }); }
  if(!addDateEl.value) addDateEl.value = new Date().toISOString().slice(0,10);
  adminChipsInto(addChipsEl, addNoteEl);
}

addSubmitEl.addEventListener('click', async ()=>{
  const name = addModelEl.value.trim();
  const year = Number(toWesternDigits(addYearEl.value));
  const price = Number(toWesternDigits(addPriceEl.value));
  if(!name){ adminToast('اكتب اسم الموديل.', true); addModelEl.focus(); return; }
  if(!year || year < 1990 || year > 2035){ adminToast('اكتب سنة صحيحة (1990 – 2035).', true); addYearEl.focus(); return; }
  if(!price || price < 30000){ adminToast('اكتب سعر صحيح (30,000 جنيه أو أكتر).', true); addPriceEl.focus(); return; }
  const model = bulkResolveModel(name, '');
  if(!REAL_LISTINGS[model] && !confirm(`«${model}» موديل جديد مش موجود قبل كده. تضيفه؟`)) return;
  const srcRaw = addSourceEl.value.trim();
  const listing = {
    price: Math.round(price),
    km: addKmEl.value === '' ? null : Math.round(Number(toWesternDigits(addKmEl.value))),
    source: BULK_SOURCE_MAP[srcRaw.toLowerCase()] || BULK_SOURCE_MAP[srcRaw] || srcRaw,
    note: addNoteEl.value.trim(),
    url: /^https?:\/\//i.test(addUrlEl.value.trim()) ? addUrlEl.value.trim() : '',
    date: addDateEl.value || new Date().toISOString().slice(0,10)
  };
  if(!REAL_LISTINGS[model]) REAL_LISTINGS[model] = {};
  if(!REAL_LISTINGS[model][year]) REAL_LISTINGS[model][year] = [];
  const arr = REAL_LISTINGS[model][year];
  const dupIdx = listing.url ? arr.findIndex(e=>e.url === listing.url) : arr.findIndex(e=>!e.url && e.price===listing.price && (e.km==null?'':e.km)===(listing.km==null?'':listing.km) && (e.source||'')===listing.source);
  if(dupIdx >= 0){
    if(!confirm('الإعلان ده (نفس الرابط أو نفس البيانات) موجود قبل كده. تحدّثه بالبيانات الجديدة؟')) return;
    arr[dupIdx] = listing;
    addReportEl.textContent = `اتحدّث الإعلان الموجود: ${model} ${year} — ${fmt(listing.price)} ج.م ✓`;
  } else {
    arr.push(listing);
    adminState.lastAdded = {model, year, listing};
    adminState.addedCount++;
    addReportEl.textContent = `اتضاف: ${model} ${year} — ${fmt(listing.price)} ج.م ✓\nاتضاف ${adminState.addedCount} إعلان في الجلسة دي. جاهز للإعلان اللي بعده.`;
    addUndoEl.classList.remove('hidden');
  }
  addSubmitEl.disabled = true;
  await adminPersist(model, 'اتحفظ ونزل على الموقع ✓');
  addSubmitEl.disabled = false;
  // نفضّي بس الحقول اللي بتتغير من إعلان للتاني، ونسيب الموديل والسنة والمصدر والتاريخ
  addPriceEl.value = ''; addKmEl.value = ''; addUrlEl.value = ''; addNoteEl.value = '';
  adminChipsInto(addChipsEl, addNoteEl);
  addPriceEl.focus();
  adminRefreshAll(true);
});
addUndoEl.addEventListener('click', async ()=>{
  const last = adminState.lastAdded;
  if(!last) return;
  const arr = REAL_LISTINGS[last.model] && REAL_LISTINGS[last.model][last.year];
  const i = arr ? arr.indexOf(last.listing) : -1;
  if(i < 0){ adminToast('مش لاقي الإعلان ده عشان أتراجع عنه.', true); addUndoEl.classList.add('hidden'); return; }
  arr.splice(i, 1);
  adminState.lastAdded = null; adminState.addedCount = Math.max(0, adminState.addedCount - 1);
  addUndoEl.classList.add('hidden');
  addReportEl.textContent = `اتراجعت عن إعلان ${last.model} ${last.year} واتحفظ ✓`;
  await adminPersist(last.model, 'اتلغى آخر إعلان واتحفظ ✓');
  adminRefreshAll(true);
});

// تحديث كل الشاشات بعد أي تغيير كبير (استيراد، إضافة، تنظيف). keepEdit=true لو مش عايزين نقفل كارت مفتوح للتعديل
function adminRefreshAll(keepEdit){
  adminBrandCache = null;
  adminRenderStats();
  adminRenderModelList();
  if(adminCurrentModel && !adminModelView.classList.contains('hidden')){
    adminRenderYearChips();
    if(!(keepEdit && adminDirty)) adminRenderListings();
  }
}
// اسم قديم لسه بيتنادى عليه من الاستيراد الجماعي واستيراد النسخة الاحتياطية
function adminPopulateBrands(){ adminRefreshAll(); }

adminCleanAllBtn.addEventListener('click', async ()=>{
  let totalRemoved = 0;
  const affectedModels = [];
  for(const model in REAL_LISTINGS){
    for(const year in REAL_LISTINGS[model]){
      const n = REAL_LISTINGS[model][year].filter(l=>!isListingFresh(l,60)).length;
      if(n>0){ totalRemoved += n; if(!affectedModels.includes(model)) affectedModels.push(model); }
    }
  }
  if(!totalRemoved){ adminStatus('مفيش أي إعلان قديم في كل التطبيق.'); return; }
  if(!confirm(`هيتم حذف ${totalRemoved} إعلان في ${affectedModels.length} موديل عدّى عليهم أكتر من 60 يوم، وهيتحفظ فورًا على Firestore. متأكد؟`)) return;
  for(const model of affectedModels){
    for(const year in REAL_LISTINGS[model]){
      REAL_LISTINGS[model][year] = REAL_LISTINGS[model][year].filter(l=>isListingFresh(l,60));
    }
  }
  adminStatus('بيحفظ التنظيف على Firestore...');
  for(const model of affectedModels){ await saveModelToFirestore(model); }
  saveLocalCache();
  adminRefreshAll();
  adminStatus(`اتحذف ${totalRemoved} إعلان قديم من ${affectedModels.length} موديل، واتحفظ على Firestore ✓`);
});

// رفع أولي: بيبعت كل موديل موجود في REAL_LISTINGS دلوقتي (سواء النسخة المكتوبة جوه الكود، أو
// نسخة مستوردة من JSON) كمستند مستقل في مجموعة "listings" على Firestore. مستخدَم مرة واحدة
// أول ما تربط قاعدة البيانات، أو بعد ما تستورد نسخة احتياطية كاملة وعايز تنشرها لكل الزوار.
adminUploadFirestoreBtn.addEventListener('click', async ()=>{
  if(!firebaseReady){ adminStatus('Firebase مش شغال — تأكد من بيانات الإعداد.', true); return; }
  const models = Object.keys(REAL_LISTINGS);
  if(!confirm(`هيتم رفع ${models.length} موديل على Firestore، وده هيستبدل أي بيانات موجودة هناك بنفس الاسم. متأكد؟`)) return;
  adminStatus(`بيرفع 0/${models.length}...`);
  let done = 0;
  for(const model of models){
    await saveModelToFirestore(model);
    done++;
    adminStatus(`بيرفع ${done}/${models.length}...`);
  }
  adminStatus(`اترفع ${models.length} موديل على Firestore بنجاح ✓`);
});

adminExportBtn.addEventListener('click', ()=>{
  const blob = new Blob([JSON.stringify(REAL_LISTINGS, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'rafiq-listings-backup-' + new Date().toISOString().slice(0,10) + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
});

adminImportInput.addEventListener('change', (e)=>{
  const file = e.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = ()=>{
    try{
      const parsed = JSON.parse(reader.result);
      if(!confirm('هيتم استبدال كل بيانات الإعلانات الحالية بالنسخة المستوردة دي. متأكد؟')) return;
      for(const k in REAL_LISTINGS) delete REAL_LISTINGS[k];
      Object.assign(REAL_LISTINGS, parsed);
      adminPopulateBrands();
      adminStatus('اتستوردت النسخة الاحتياطية ✓ — دوس «ارفع البيانات الحالية على Firestore» عشان تنزل على الموقع.');
    }catch(err){
      adminStatus('ملف غير صالح: ' + err.message, true);
    }
  };
  reader.readAsText(file);
  adminImportInput.value = '';
});

// ===== استيراد دفعة إعلانات (من مانوس أو أي مصدر) بضغطة زر =====
// الصيغة المطلوبة: JSON Array، كل عنصر = إعلان واحد:
// {brand, model, year, price, km, source, url, note, date}
// بيدمج في REAL_LISTINGS من غير ما يمسح حاجة، بيمنع التكرار (بالرابط، أو بالسعر+الكيلومترات+المصدر)،
// وبيحفظ الموديلات المتأثرة على Firestore فورًا فتظهر لكل زوار الشات.
const bulkImportText = document.getElementById('bulkImportText');
const bulkImportFile = document.getElementById('bulkImportFile');
const bulkImportBtn = document.getElementById('bulkImportBtn');
const bulkImportReport = document.getElementById('bulkImportReport');

const BULK_SOURCE_MAP = {
  'هتلاقي':'hatla2ee', 'hatla2ee':'hatla2ee',
  'دبيزل':'dubizzle', 'dubizzle':'dubizzle',
  'كونتكت كارز':'contactcars', 'contactcars':'contactcars',
  'يلا موتور':'yallamotor', 'yallamotor':'yallamotor',
  'مالك كارز':'malekcars', 'malekcars':'malekcars',
  'اوبن سوق':'opensooq', 'أوبن سوق':'opensooq', 'opensooq':'opensooq',
  'كارتيا':'Cartea', 'cartea':'Cartea',
  'لمح':'lam7cars', 'lam7cars':'lam7cars',
  'الليثي':'ellithy', 'ellithy':'ellithy',
  'فيسبوك':'facebook', 'facebook':'facebook'
};

function bulkToNumber(v){
  if(v===null || v===undefined || v==='') return null;
  if(typeof v === 'number') return isFinite(v) ? v : null;
  const s = toWesternDigits(String(v)).replace(/[,\u066C\s]/g,'').replace(/[^\d.]/g,'');
  if(!s) return null;
  const n = parseFloat(s);
  return isFinite(n) ? n : null;
}

// بيطلّع مصفوفة الإعلانات من النص: بيقبل JSON نضيف، أو JSON جوه بلوك ```json، أو JSON وحواليه كلام
function bulkParseInput(raw){
  let s = String(raw||'').trim();
  if(!s) throw new Error('مفيش بيانات. الصق الـ JSON أو اختار الملف.');
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if(fence) s = fence[1].trim();
  let parsed;
  try{ parsed = JSON.parse(s); }
  catch(e){
    const a = s.indexOf('['), b = s.lastIndexOf(']');
    if(a<0 || b<=a) throw new Error('مش قادر أقرأ الـ JSON: ' + e.message);
    try{ parsed = JSON.parse(s.slice(a, b+1)); }
    catch(e2){ throw new Error('مش قادر أقرأ الـ JSON: ' + e2.message); }
  }
  if(Array.isArray(parsed)) return parsed;
  if(parsed && Array.isArray(parsed.listings)) return parsed.listings;
  throw new Error('الصيغة غلط: لازم يكون Array من الإعلانات. (لو ده ملف نسخة احتياطية استخدم زرار "استيراد نسخة احتياطية".)');
}

// تطابق تام بس (مش تقريبي) عشان موديل جديد ميتلخبطش بموديل موجود بالغلط.
// بنجرّب الاسم كامل الأول (زي "بيجو 301")، وبعدين من غير الماركة قدّامه (زي "كيا سورينتو" ← "سورينتو")
function bulkResolveModel(name, brand){
  const raw = String(name||'').trim();
  const full = normalize(raw);
  if(!full) return null;
  let stripped = full, strippedRaw = raw;
  const brands = [brand].concat(Object.keys(BRAND_MODELS)).filter(Boolean).map(s=>String(s).trim());
  for(const b of brands){
    const nb = normalize(b);
    if(nb && full.startsWith(nb + ' ')){ stripped = full.slice(nb.length + 1).trim(); strippedRaw = raw.slice(b.length + 1).trim(); break; }
  }
  const pools = [Object.keys(REAL_LISTINGS), Object.keys(BASE_PRICES), KNOWN_MODELS];
  for(const cand of [full, stripped]){
    for(const pool of pools){
      for(const k of pool){ if(normalize(k) === cand) return MODEL_ALIASES[k] || k; }
    }
    for(const a in MODEL_ALIASES){ if(normalize(a) === cand) return MODEL_ALIASES[a]; }
    for(const b in BRAND_MODELS){
      for(const d of BRAND_MODELS[b]){ if(normalize(d) === cand) return findKnownModel(d) || d; }
    }
  }
  // موديل جديد: نشيل الماركة من الاسم، إلا لو الباقي رقم/اسم قصير جدًا (زي "508") — الأمان إننا نسيب الاسم كامل
  // لأن رقم لوحده ممكن يتلخبط مع مبالغ في كلام المستخدم
  return (/^[\d.\s]+$/.test(stripped) || stripped.length < 3) ? raw : strippedRaw;
}

function bulkBuildPlan(items){
  const plan = {add:[], update:[], dup:[], skipped:[], newModels:new Set(), affected:new Set()};
  const today = new Date().toISOString().slice(0,10);
  const seenBatch = new Set();
  items.forEach((it, i)=>{
    const tag = '#' + (i+1);
    if(!it || typeof it !== 'object'){ plan.skipped.push(`${tag}: عنصر مش صالح`); return; }
    const model = bulkResolveModel(it.model, it.brand);
    const year = bulkToNumber(it.year);
    const price = bulkToNumber(it.price);
    if(!model){ plan.skipped.push(`${tag}: مفيش اسم موديل`); return; }
    if(!year || year<1990 || year>2035){ plan.skipped.push(`${tag} ${model}: السنة مش صحيحة`); return; }
    if(!price || price<30000 || price>30000000){ plan.skipped.push(`${tag} ${model} ${year}: السعر ناقص أو مش منطقي`); return; }
    let km = bulkToNumber(it.km);
    if(km!==null && (km<0 || km>1000000)) km = null;
    let date = toWesternDigits(String(it.date||'')).trim();
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)) date = today;
    if(!isListingFresh({date}, 60)){ plan.skipped.push(`${tag} ${model} ${year}: الإعلان أقدم من 60 يوم`); return; }
    let source = String(it.source||'').trim();
    source = BULK_SOURCE_MAP[source.toLowerCase()] || BULK_SOURCE_MAP[source] || source;
    let url = String(it.url||'').trim();
    if(!/^https?:\/\//i.test(url)) url = '';
    const note = String(it.note||'').trim().slice(0, 500);
    const listing = {price:Math.round(price), km:km===null?null:Math.round(km), source, note, url, date};

    const existing = (REAL_LISTINGS[model] && REAL_LISTINGS[model][year]) || [];
    const fp = [listing.price, listing.km===null?'':listing.km, listing.source].join('|');
    const batchKey = model+'|'+year+'|'+(url || fp);
    if(seenBatch.has(batchKey)){ plan.dup.push(`${tag} ${model} ${year}`); return; }
    seenBatch.add(batchKey);

    let idx = -1;
    if(url) idx = existing.findIndex(e=>e.url===url);
    if(idx>=0){
      const old = existing[idx];
      if(old.price===listing.price && old.km===listing.km && old.date===listing.date){ plan.dup.push(`${tag} ${model} ${year}`); return; }
      plan.update.push({model, year, idx, listing});
    } else {
      const same = existing.some(e=>!e.url && [e.price, e.km==null?'':e.km, e.source||''].join('|')===fp);
      if(same){ plan.dup.push(`${tag} ${model} ${year}`); return; }
      plan.add.push({model, year, listing});
    }
    plan.affected.add(model);
    if(!REAL_LISTINGS[model]) plan.newModels.add(model);
  });
  return plan;
}

function bulkReport(text, isError){
  bulkImportReport.textContent = text;
  bulkImportReport.classList.toggle('is-error', !!isError);
}

async function runBulkImport(raw){
  let items;
  try{ items = bulkParseInput(raw); }
  catch(err){ bulkReport(err.message, true); return; }
  const plan = bulkBuildPlan(items);
  const addN = plan.add.length, updN = plan.update.length;
  const lines = [];
  lines.push(`اتقرا ${items.length} إعلان: جديد ${addN} | متحدّث ${updN} | مكرر ${plan.dup.length} | اتخطّى ${plan.skipped.length}`);
  if(plan.newModels.size) lines.push('موديلات جديدة: ' + Array.from(plan.newModels).join('، '));
  if(plan.skipped.length) lines.push('اللي اتخطّى:\n- ' + plan.skipped.slice(0,10).join('\n- ') + (plan.skipped.length>10 ? `\n- ... و${plan.skipped.length-10} كمان` : ''));
  if(!addN && !updN){ bulkReport(lines.join('\n') + '\nمفيش حاجة جديدة تتضاف.', plan.skipped.length>0 && !plan.dup.length); return; }
  const newTxt = plan.newModels.size ? `\nموديلات جديدة هتتفتح: ${Array.from(plan.newModels).join('، ')}` : '';
  if(!confirm(`هيتضاف ${addN} إعلان ويتحدّث ${updN} في ${plan.affected.size} موديل، ويتنشر فورًا على الموقع.${newTxt}\nمتأكد؟`)){
    bulkReport(lines.join('\n') + '\nاتلغى — محصلش أي تغيير.'); return;
  }
  plan.update.forEach(u=>{ REAL_LISTINGS[u.model][u.year][u.idx] = u.listing; });
  plan.add.forEach(a=>{
    if(!REAL_LISTINGS[a.model]) REAL_LISTINGS[a.model] = {};
    if(!REAL_LISTINGS[a.model][a.year]) REAL_LISTINGS[a.model][a.year] = [];
    REAL_LISTINGS[a.model][a.year].push(a.listing);
  });
  saveLocalCache();
  bulkReport(lines.join('\n') + '\nبيحفظ على Firestore...');
  let failed = 0;
  for(const model of plan.affected){ const ok = await saveModelToFirestore(model); if(!ok) failed++; }
  adminPopulateBrands();
  const final = failed
    ? `اتحفظ محليًا بس ${failed} موديل فشل يترفع على Firestore. جرّب تاني بعد ما النت يستقر.`
    : `تم ✓ اتضاف ${addN} واتحدّث ${updN} في ${plan.affected.size} موديل واتنشروا على الموقع.`;
  bulkReport(lines.join('\n') + '\n' + final, !!failed);
  if(!failed) bulkImportText.value = '';
}

bulkImportBtn.addEventListener('click', ()=>{ runBulkImport(bulkImportText.value); });
bulkImportFile.addEventListener('change', (e)=>{
  const file = e.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = ()=>{ bulkImportText.value = reader.result; runBulkImport(reader.result); };
  reader.onerror = ()=>{ bulkReport('مش قادر أقرأ الملف.', true); };
  reader.readAsText(file);
  bulkImportFile.value = '';
});
