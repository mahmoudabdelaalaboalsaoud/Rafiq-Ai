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
const adminBrandSelect = document.getElementById('adminBrandSelect');
const adminModelSelect = document.getElementById('adminModelSelect');
const adminYearSelect = document.getElementById('adminYearSelect');
const adminNewYearInput = document.getElementById('adminNewYearInput');
const adminNewYearConfirm = document.getElementById('adminNewYearConfirm');
const adminListingsArea = document.getElementById('adminListingsArea');
const adminActionsBar = document.getElementById('adminActionsBar');
const adminAddRowBtn = document.getElementById('adminAddRowBtn');
const adminCleanYearBtn = document.getElementById('adminCleanYearBtn');
const adminSaveBtn = document.getElementById('adminSaveBtn');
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
let adminDirty = false; // فيه تعديلات لسه ما اتحفظتش

function adminStatus(msg, isWarn){
  adminStatusMsg.textContent = msg;
  adminStatusMsg.style.color = isWarn ? 'var(--danger)' : 'var(--signal)';
  if(msg) setTimeout(()=>{ if(adminStatusMsg.textContent===msg) adminStatusMsg.textContent=''; }, 4000);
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
    return;
  }
  headerLoginBtn.classList.add('hidden');
  headerUserChip.classList.remove('hidden');
  headerUserAvatar.src = user.photoURL || '';
  headerUserName.textContent = user.displayName || user.email || '';

  const isAdmin = (user.email||'').toLowerCase() === ADMIN_EMAIL.toLowerCase();
  adminBtn.classList.toggle('hidden', !isAdmin);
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
  if(adminDirty && !confirm('في تعديلات لسه ما اتحفظتش في لوحة التحكم، متأكد عايز تخرج؟')) return;
  await fbAuth.signOut();
  adminDirty = false;
  adminOverlay.classList.add('hidden'); // لو اللوحة فاتحة وسجّل خروج، نقفلها تلقائيًا
});

function adminOpen(){
  // فحص دفاعي: زرار اللوحة أصلًا مش ظاهر غير للأدمن، بس لو حصل تضارب حالة (تسجيل خروج من
  // تبويب تاني مثلًا) نتأكد تاني قبل ما نفتح أي بيانات
  const isAdmin = currentUser && (currentUser.email||'').toLowerCase() === ADMIN_EMAIL.toLowerCase();
  if(!isAdmin){
    adminOverlay.classList.remove('hidden');
    adminMainContent.classList.add('hidden');
    adminDeniedBox.classList.remove('hidden');
    return;
  }
  adminDeniedBox.classList.add('hidden');
  adminMainContent.classList.remove('hidden');
  adminOverlay.classList.remove('hidden');
  adminPopulateBrands();
}
function adminClose(){
  if(adminDirty && !confirm('في تعديلات لسه ما اتحفظتش، عايز تقفل من غير ما تحفظ؟')) return;
  adminOverlay.classList.add('hidden');
  adminDirty = false;
}
adminBtn.addEventListener('click', adminOpen);
adminCloseBtn.addEventListener('click', adminClose);
adminOverlay.addEventListener('click', (e)=>{ if(e.target===adminOverlay) adminClose(); });

// الموديلات اللي موجودة في البيانات (غالبًا اتضافت بالاستيراد) ومش تابعة لأي ماركة في BRAND_MODELS
function adminOtherModels(){
  const known = new Set();
  Object.values(BRAND_MODELS).forEach(arr=>arr.forEach(d=>known.add(adminResolveModelKey(d))));
  return Object.keys(REAL_LISTINGS).filter(k=>!known.has(k));
}
function adminPopulateBrands(){
  adminBrandSelect.innerHTML = '<option value="">اختر الماركة</option>';
  Object.keys(BRAND_MODELS).sort((a,b)=>a.localeCompare(b,'ar')).forEach(brand=>{
    const opt = document.createElement('option');
    opt.value = brand; opt.textContent = brand;
    adminBrandSelect.appendChild(opt);
  });
  if(adminOtherModels().length){
    const optOther = document.createElement('option');
    optOther.value = '__other__'; optOther.textContent = 'موديلات تانية';
    adminBrandSelect.appendChild(optOther);
  }
  adminModelSelect.innerHTML = '<option value="">اختر الموديل</option>';
  adminModelSelect.disabled = true;
  adminYearSelect.innerHTML = '<option value="">اختر السنة</option>';
  adminYearSelect.disabled = true;
  adminNewYearInput.classList.add('hidden');
  adminNewYearConfirm.classList.add('hidden');
  adminCurrentModel = null; adminCurrentYear = null;
  adminRenderListings();
}

adminBrandSelect.addEventListener('change', ()=>{
  const brand = adminBrandSelect.value;
  adminModelSelect.innerHTML = '<option value="">اختر الموديل</option>';
  adminYearSelect.innerHTML = '<option value="">اختر السنة</option>';
  adminYearSelect.disabled = true;
  adminNewYearInput.classList.add('hidden');
  adminNewYearConfirm.classList.add('hidden');
  adminCurrentModel = null; adminCurrentYear = null;
  adminRenderListings();
  if(!brand){ adminModelSelect.disabled = true; return; }
  const models = brand==='__other__' ? adminOtherModels() : (BRAND_MODELS[brand] || []);
  const seen = new Set();
  models.forEach(displayName=>{
    const key = adminResolveModelKey(displayName);
    if(seen.has(key)) return;
    seen.add(key);
    const opt = document.createElement('option');
    opt.value = key; opt.textContent = key;
    adminModelSelect.appendChild(opt);
  });
  adminModelSelect.disabled = false;
});

adminModelSelect.addEventListener('change', ()=>{
  const model = adminModelSelect.value;
  adminCurrentModel = model || null;
  adminCurrentYear = null;
  adminYearSelect.innerHTML = '<option value="">اختر السنة</option>';
  adminNewYearInput.classList.add('hidden');
  adminNewYearConfirm.classList.add('hidden');
  adminRenderListings();
  if(!model){ adminYearSelect.disabled = true; return; }
  // ملحوظة: منعمدش نعمل REAL_LISTINGS[model] = {} هنا مجرد لاختيار الموديل في القايمة — عشان
  // مجرد تصفح موديل من غير إضافة أي بيانات فعلية ميسجّلش مفتاح فاضي دايم في البيانات
  const years = REAL_LISTINGS[model] ? Object.keys(REAL_LISTINGS[model]).map(Number).sort((a,b)=>b-a) : [];
  years.forEach(y=>{
    const opt = document.createElement('option');
    opt.value = y; opt.textContent = y;
    adminYearSelect.appendChild(opt);
  });
  const optNew = document.createElement('option');
  optNew.value = '__new__'; optNew.textContent = '+ سنة جديدة';
  adminYearSelect.appendChild(optNew);
  adminYearSelect.disabled = false;
});

adminYearSelect.addEventListener('change', ()=>{
  const val = adminYearSelect.value;
  if(val === '__new__'){
    adminNewYearInput.classList.remove('hidden');
    adminNewYearConfirm.classList.remove('hidden');
    adminNewYearInput.value = '';
    adminNewYearInput.focus();
    adminCurrentYear = null;
    adminRenderListings();
    return;
  }
  adminNewYearInput.classList.add('hidden');
  adminNewYearConfirm.classList.add('hidden');
  adminCurrentYear = val ? Number(val) : null;
  adminRenderListings();
});

adminNewYearConfirm.addEventListener('click', ()=>{
  const y = Number(adminNewYearInput.value);
  if(!y || y < 1990 || y > 2035){ adminStatus('اكتب سنة صحيحة', true); return; }
  if(!REAL_LISTINGS[adminCurrentModel]) REAL_LISTINGS[adminCurrentModel] = {};
  if(!REAL_LISTINGS[adminCurrentModel][y]) REAL_LISTINGS[adminCurrentModel][y] = [];
  const opt = document.createElement('option');
  opt.value = y; opt.textContent = y;
  adminYearSelect.insertBefore(opt, adminYearSelect.lastChild);
  adminYearSelect.value = y;
  adminNewYearInput.classList.add('hidden');
  adminNewYearConfirm.classList.add('hidden');
  adminCurrentYear = y;
  adminDirty = true;
  adminRenderListings();
});

function adminField(labelText, value, onInput, full){
  const wrap = document.createElement('div');
  wrap.className = 'admin-field' + (full ? ' full' : '');
  const label = document.createElement('label');
  label.textContent = labelText;
  const inputEl = document.createElement('input');
  inputEl.value = value==null ? '' : value;
  inputEl.addEventListener('input', ()=>{ onInput(inputEl.value); adminDirty = true; });
  wrap.appendChild(label); wrap.appendChild(inputEl);
  return {wrap, inputEl};
}

function adminBuildRow(listing, idx){
  const row = document.createElement('div');
  const refreshFreshness = () => {
    const fresh = isListingFresh(listing, 60);
    row.className = 'admin-row' + (fresh ? '' : ' is-stale');
    freshBadge.textContent = fresh ? 'طازج' : 'قديم (+60 يوم)';
    freshBadge.className = 'admin-freshness ' + (fresh ? 'fresh' : 'stale');
  };

  row.appendChild(adminField('السعر (جنيه)', listing.price, v=>{ listing.price = Number(v)||0; }).wrap);
  row.appendChild(adminField('الكيلومترات', listing.km, v=>{ listing.km = v===''?null:Number(v); }).wrap);
  row.appendChild(adminField('المصدر', listing.source, v=>{ listing.source = v; }).wrap);
  row.appendChild(adminField('رابط الإعلان', listing.url, v=>{ listing.url = v; }, true).wrap);
  row.appendChild(adminField('الملاحظة (الفئة/الدهان/التفاصيل)', listing.note, v=>{ listing.note = v; }, true).wrap);
  row.appendChild(adminField('التاريخ (YYYY-MM-DD أو نص حر)', listing.date, v=>{ listing.date = v; refreshFreshness(); }, true).wrap);

  const footer = document.createElement('div');
  footer.className = 'admin-row-footer';
  const freshBadge = document.createElement('span');
  const delBtn = document.createElement('button');
  delBtn.className = 'admin-del-btn';
  delBtn.textContent = '🗑️ حذف';
  delBtn.addEventListener('click', ()=>{
    REAL_LISTINGS[adminCurrentModel][adminCurrentYear].splice(idx, 1);
    adminDirty = true;
    adminRenderListings();
  });
  footer.appendChild(freshBadge);
  footer.appendChild(delBtn);
  row.appendChild(footer);
  refreshFreshness();

  return row;
}

function adminRenderListings(){
  adminListingsArea.innerHTML = '';
  if(!adminCurrentModel || !adminCurrentYear){
    const hint = document.createElement('div');
    hint.className = 'admin-empty-hint';
    hint.textContent = 'اختر الماركة والموديل والسنة عشان تشوف وتعدّل الإعلانات.';
    adminListingsArea.appendChild(hint);
    adminActionsBar.classList.add('hidden');
    return;
  }
  adminActionsBar.classList.remove('hidden');
  const arr = REAL_LISTINGS[adminCurrentModel][adminCurrentYear] || [];
  if(!arr.length){
    const hint = document.createElement('div');
    hint.className = 'admin-empty-hint';
    hint.textContent = 'مفيش إعلانات مسجّلة هنا لسه. دوس "إضافة إعلان جديد".';
    adminListingsArea.appendChild(hint);
  }
  arr.forEach((listing, idx)=> adminListingsArea.appendChild(adminBuildRow(listing, idx)));
}

adminAddRowBtn.addEventListener('click', ()=>{
  if(!adminCurrentModel || !adminCurrentYear){ adminStatus('اختر الموديل والسنة الأول', true); return; }
  if(!REAL_LISTINGS[adminCurrentModel][adminCurrentYear]) REAL_LISTINGS[adminCurrentModel][adminCurrentYear] = [];
  REAL_LISTINGS[adminCurrentModel][adminCurrentYear].push({price:0, km:null, source:'', note:'', url:'', date:''});
  adminDirty = true;
  adminRenderListings();
});

adminCleanYearBtn.addEventListener('click', async ()=>{
  if(!adminCurrentModel || !adminCurrentYear) return;
  const arr = REAL_LISTINGS[adminCurrentModel][adminCurrentYear];
  const removed = arr.filter(l=>!isListingFresh(l,60)).length;
  if(!removed){ adminStatus('مفيش إعلانات قديمة هنا.'); return; }
  if(!confirm(`هيتم حذف ${removed} إعلان عدّى عليهم أكتر من 60 يوم من ${adminCurrentModel} ${adminCurrentYear}، وهيتحفظ فورًا على Firestore. متأكد؟`)) return;
  REAL_LISTINGS[adminCurrentModel][adminCurrentYear] = arr.filter(l=>isListingFresh(l,60));
  adminRenderListings();
  const ok = await saveModelToFirestore(adminCurrentModel);
  saveLocalCache();
  adminStatus(ok ? `اتحذف ${removed} إعلان قديم واتحفظ على Firestore ✓` : `اتحذف محليًا بس فايربيس مش متاح دلوقتي.`, !ok);
});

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
  adminRenderListings();
  adminStatus(`اتحذف ${totalRemoved} إعلان قديم من ${affectedModels.length} موديل، واتحفظ على Firestore ✓`);
});

adminSaveBtn.addEventListener('click', async ()=>{
  if(!adminCurrentModel){ adminStatus('اختر موديل الأول', true); return; }
  adminStatus('بيحفظ...');
  const ok = await saveModelToFirestore(adminCurrentModel);
  saveLocalCache();
  if(ok){
    adminDirty = false;
    adminStatus(`اتحفظ "${adminCurrentModel}" بنجاح على Firestore ✓ — هيظهر لكل زوار الشات.`);
  } else {
    adminStatus('اتحفظ في الكاش المحلي بس (فايربيس مش متاح دلوقتي)، جرّب تاني لما النت يرجع.', true);
  }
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
      adminDirty = true;
      adminPopulateBrands();
      adminStatus('اتستوردت النسخة الاحتياطية بنجاح ✓ — دوس "حفظ التعديلات" عشان تثبّتها.');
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
