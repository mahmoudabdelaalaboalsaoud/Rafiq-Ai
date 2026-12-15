/* ====================== اقتراح تثبيت التطبيق ======================
   - لو التطبيق مش مثبّت (المتصفح بيبعت حدث beforeinstallprompt) بنعرض شريط "ثبّت كارزان" بزرار تثبيت مباشر.
   - لو المستخدم كان مثبّته قبل كده وبعدين مسحه ورجع يتصفح الموقع: بنلاحظ إن التطبيق اتثبّت قبل كده (علامة محفوظة)
     وإن المتصفح بيعرض التثبيت تاني، فنمسح أي "لاحقًا" قديم ونعرض الاقتراح فورًا.
   - لو المتصفح ماسمحش بنافذة التثبيت (أو آيفون)، بنعرض خطوات التثبيت اليدوية. */
(function(){
  const K_INSTALLED = 'carzan_pwa_installed', K_SNOOZE = 'carzan_install_snooze_until';
  const store = {
    get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } },
    set(k, v){ try{ localStorage.setItem(k, v); }catch(e){} },
    del(k){ try{ localStorage.removeItem(k); }catch(e){} }
  };
  const standalone = ()=> (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  if(standalone()){ store.set(K_INSTALLED, '1'); return; }   // شغّال كتطبيق = متثبّت

  let deferred = null, banner = null, shown = false;
  const snoozed = ()=> Number(store.get(K_SNOOZE) || 0) > Date.now();
  const snooze = (days)=> store.set(K_SNOOZE, String(Date.now() + days*86400000));
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;

  function hide(){ if(banner){ banner.remove(); banner = null; } shown = false; }
  function show(mode){
    if(shown) return; shown = true;
    banner = document.createElement('div');
    banner.className = 'install-banner';
    const manual = mode === 'manual';
    const steps = isIOS ? 'اضغط زرار المشاركة في سفاري، وبعدين «إضافة إلى الشاشة الرئيسية».' : 'اضغط ⋮ فوق في المتصفح، وبعدين «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».';
    banner.innerHTML = `
      <img src="icons/icon-192.png" alt="" class="install-icon">
      <div class="install-text"><b>ثبّت كارزان على شاشتك الرئيسية</b><span>${manual ? steps : 'افتحه بضغطة زي أي تطبيق، وبشاشة كاملة من غير شريط المتصفح.'}</span></div>
      <div class="install-actions">${manual ? '' : '<button type="button" class="install-go">تثبيت</button>'}<button type="button" class="install-later">${manual ? 'تمام' : 'لاحقًا'}</button></div>`;
    document.body.appendChild(banner);
    const go = banner.querySelector('.install-go');
    if(go) go.addEventListener('click', async ()=>{
      if(!deferred){ hide(); return; }
      deferred.prompt();
      let outcome = 'dismissed';
      try{ outcome = (await deferred.userChoice).outcome; }catch(e){}
      deferred = null; hide();
      if(outcome !== 'accepted') snooze(1);
    });
    banner.querySelector('.install-later').addEventListener('click', ()=>{ snooze(manual ? 7 : 3); hide(); });
  }

  window.addEventListener('beforeinstallprompt', (e)=>{
    e.preventDefault();
    deferred = e;
    // وصول الحدث = التطبيق مش مثبّت دلوقتي. لو كان مثبّت قبل كده يبقى اتحذف: نصفّر الغفوة ونعرض الاقتراح فورًا
    if(store.get(K_INSTALLED)){ store.del(K_INSTALLED); store.del(K_SNOOZE); setTimeout(()=>show(), 800); return; }
    if(!snoozed()) setTimeout(()=>show(), 2500);
  });
  window.addEventListener('appinstalled', ()=>{ store.set(K_INSTALLED, '1'); store.del(K_SNOOZE); deferred = null; hide(); });

  // لو التطبيق كان مثبّت قبل كده والمتصفح مابعتش نافذة التثبيت (أو آيفون): نعرض الخطوات اليدوية بعد ثواني
  setTimeout(()=>{
    if(shown || deferred) return;
    if((store.get(K_INSTALLED) || isIOS) && !snoozed()) show('manual');
  }, 3500);
})();
