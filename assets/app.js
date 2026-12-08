
(function(){
  var S = window.JR_SETTINGS || {whatsapp:"201156307605", web3forms_key:"", packages:{}};
  function fmt(n){return n.toLocaleString('en-US');}
  // services filter
  var goalChips=document.querySelectorAll('.chip[data-f]');
  var sectorChips=document.querySelectorAll('.chip[data-sector]');
  var curGoal='all', curSector='all';
  function applyFilters(){
    document.querySelectorAll('.svc').forEach(function(card){
      var gOk=(curGoal==='all'||(card.getAttribute('data-goals')||'').split(' ').indexOf(curGoal)>-1);
      var sOk=(curSector==='all'||(card.getAttribute('data-sectors')||'').split(' ').indexOf(curSector)>-1);
      card.style.display=(gOk&&sOk)?'':'none';});
  }
  goalChips.forEach(function(ch){ch.addEventListener('click',function(){
    goalChips.forEach(function(c){c.classList.remove('on')}); ch.classList.add('on');
    curGoal=ch.getAttribute('data-f'); applyFilters();});});
  sectorChips.forEach(function(ch){ch.addEventListener('click',function(){
    sectorChips.forEach(function(c){c.classList.remove('on')}); ch.classList.add('on');
    curSector=ch.getAttribute('data-sector'); applyFilters();});});
  // blog search
  var bs=document.getElementById('blogSearch');
  if(bs){bs.addEventListener('input',function(){
    var q=bs.value.trim();
    document.querySelectorAll('#postGrid .card').forEach(function(c){c.style.display=c.textContent.indexOf(q)>-1?'':'none';});
  });}
  // calculator
  var pkgSel=document.getElementById('cPkg');
  if(pkgSel){
    var params=new URLSearchParams(location.search);
    function calc(){
      var base=S.packages[pkgSel.value]||0;
      var ads=parseInt(document.getElementById('cAds').value,10)*999;
      var adds=0; document.querySelectorAll('.cAdd:checked').forEach(function(x){adds+=parseInt(x.value,10);});
      var sectorEl=document.getElementById('cSector'); var sectorFee=sectorEl?parseInt(sectorEl.value,10):0;
      var monthly=base+ads+adds+sectorFee;
      var months=parseInt(document.getElementById('cMonths').value,10);
      var disc=months===3?0.10:(months===6?0.15:0);
      var total=Math.round(monthly*months*(1-disc));
      var lo=Math.round(monthly*0.8), hi=Math.round(monthly*1.2);
      var isAr=document.documentElement.lang==='ar';
      document.getElementById('cRange').textContent=fmt(lo)+' – '+fmt(hi)+(isAr?' ر.س / شهر':' SAR / month');
      document.getElementById('cTotal').textContent=isAr?
        ('الإجمالي لمدة '+months+' شهر بعد الخصم: '+fmt(total)+' ر.س'):
        ('Total for '+months+' month(s) after discount: '+fmt(total)+' SAR');
      document.getElementById('cBudgetVal').textContent=fmt(parseInt(document.getElementById('cBudget').value,10));
      return {monthly:monthly,months:months,total:total,lo:lo,hi:hi,
        pkgName:pkgSel.options[pkgSel.selectedIndex].text,
        budget:document.getElementById('cBudget').value};
    }
    ['cPkg','cAds','cBudget','cMonths','cSector'].forEach(function(id){var el=document.getElementById(id); if(el) el.addEventListener('input',calc);});
    document.querySelectorAll('.cAdd').forEach(function(x){x.addEventListener('change',calc);});
    calc();
    function summary(r){
      var isAr=document.documentElement.lang==='ar';
      return isAr?
       ('مرحبًا جذب ريتش، استخدمت حاسبة الباقات في موقعكم:\nالباقة: '+r.pkgName+'\nالتقدير الشهري: '+fmt(r.lo)+' – '+fmt(r.hi)+' ر.س\nالمدة: '+r.months+' شهر — الإجمالي التقديري: '+fmt(r.total)+' ر.س\nميزانية إعلاناتي التقريبية: '+fmt(parseInt(r.budget,10))+' ر.س/شهر\nأريد التدقيق المجاني لتثبيت السعر النهائي.'):
       ('Hello JazbReach, I used your package calculator:\nPackage: '+r.pkgName+'\nMonthly estimate: '+fmt(r.lo)+' – '+fmt(r.hi)+' SAR\nDuration: '+r.months+' month(s) — estimated total: '+fmt(r.total)+' SAR\nMy approx. ad budget: '+fmt(parseInt(r.budget,10))+' SAR/month\nI would like the free audit to fix the final price.');
    }
    document.getElementById('cToWa').addEventListener('click',function(){
      window.open('https://wa.me/'+S.whatsapp+'?text='+encodeURIComponent(summary(calc())),'_blank');});
    document.getElementById('cToForm').addEventListener('click',function(){
      try{localStorage.setItem('jr_calc_summary',summary(calc()));}catch(e){}
      location.href=(document.documentElement.lang==='ar'?'/jazbreach/quote/':'/jazbreach/en/quote/')+'?from=calc';});
  }
  // quote form
  var form=document.getElementById('quoteForm');
  if(form){
    var fields=['fName','fContact','fBiz','fService','fBudget','fMsg'];
    var params=new URLSearchParams(location.search);
    var svcMap=window.JR_SVC_MAP||{};
    var isArF=document.documentElement.lang==='ar';
    var map=isArF?svcMap:(window.JR_SVC_MAP_EN||{});
    if(params.get('service')&&map[params.get('service')]){var sv=document.getElementById('fService'); if(sv) sv.value=map[params.get('service')];}
    var pkgMap=isArF?(window.JR_PKG_MAP||{}):(window.JR_PKG_MAP_EN||{});
    if(params.get('package')&&pkgMap[params.get('package')]){document.getElementById('fService').value=pkgMap[params.get('package')];}
    // restore draft
    try{var d=JSON.parse(localStorage.getItem('jr_quote_draft')||'{}');
      fields.forEach(function(id){if(d[id])document.getElementById(id).value=d[id];});}catch(e){}
    if(params.get('from')==='calc'){try{var cs=localStorage.getItem('jr_calc_summary'); if(cs&&!document.getElementById('fMsg').value) document.getElementById('fMsg').value=cs;}catch(e){}}
    form.addEventListener('input',function(){var d={};fields.forEach(function(id){d[id]=document.getElementById(id).value;});
      try{localStorage.setItem('jr_quote_draft',JSON.stringify(d));}catch(e){}});
    form.addEventListener('submit',function(ev){
      ev.preventDefault();
      var err=document.getElementById('fErr'); var isAr=document.documentElement.lang==='ar';
      if(document.getElementById('fHp').value){return;} // honeypot
      var name=document.getElementById('fName').value.trim(),
          contact=document.getElementById('fContact').value.trim(),
          biz=document.getElementById('fBiz').value.trim();
      if(!name||!contact||!biz){err.textContent=isAr?'من فضلك املأ الاسم ووسيلة التواصل ونوع النشاط.':'Please fill name, contact and business type.';return;}
      if(!document.getElementById('fConsent').checked){err.textContent=isAr?'موافقتك على سياسة الخصوصية مطلوبة لإرسال الطلب.':'Your privacy consent is required to send the request.';return;}
      err.textContent='';
      var lines=isAr?
        ['طلب عرض سعر — موقع جذب ريتش','الاسم: '+name,'التواصل: '+contact,'النشاط: '+biz,
         'المطلوب: '+(document.getElementById('fService').value||'غير محدد'),
         'الميزانية: '+(document.getElementById('fBudget').value||'غير محددة'),
         'التفاصيل: '+(document.getElementById('fMsg').value.trim()||'—')]:
        ['Quote request — JazbReach website','Name: '+name,'Contact: '+contact,'Business: '+biz,
         'Requested: '+(document.getElementById('fService').value||'Not specified'),
         'Budget: '+(document.getElementById('fBudget').value||'Not specified'),
         'Details: '+(document.getElementById('fMsg').value.trim()||'—')];
      var msg=lines.join('\n');
      function goWa(){window.open('https://wa.me/'+S.whatsapp+'?text='+encodeURIComponent(msg),'_blank');
        try{localStorage.removeItem('jr_quote_draft');}catch(e){}
        location.href=isAr?'/jazbreach/thanks/':'/jazbreach/en/thanks/';}
      if(S.web3forms_key){
        var payload={access_key:S.web3forms_key,subject:'JazbReach quote request',name:name,contact:contact,business:biz,
          service:document.getElementById('fService').value,budget:document.getElementById('fBudget').value,
          message:document.getElementById('fMsg').value};
        fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
          .then(function(r){return r.json();}).then(function(j){if(j&&j.success){location.href=isAr?'/jazbreach/thanks/':'/jazbreach/en/thanks/';}else{goWa();}})
          .catch(function(){goWa();});
      } else { goWa(); }
    });
  }
  // mobile "More" panel (compact nav)
  var moreBtn=document.querySelector('.more-btn');
  var morePanel=document.querySelector('.more-panel');
  if(moreBtn&&morePanel){
    function closeMore(){morePanel.classList.remove('open');moreBtn.setAttribute('aria-expanded','false');}
    moreBtn.addEventListener('click',function(e){e.stopPropagation();
      var open=morePanel.classList.toggle('open');
      moreBtn.setAttribute('aria-expanded',open?'true':'false');});
    morePanel.querySelectorAll('a').forEach(function(a){a.addEventListener('click',closeMore);});
    document.addEventListener('click',function(e){
      if(morePanel.classList.contains('open')&&!e.target.closest('header.site'))closeMore();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMore();});
    window.addEventListener('resize',function(){if(window.innerWidth>760)closeMore();});
  }
  // PWA install buttons (footer + contact page)
  var deferredPrompt=null;
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferredPrompt=e;});
  var isStandalone=(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||window.navigator.standalone===true;
  document.querySelectorAll('.installBtn').forEach(function(btn){
    if(isStandalone){btn.style.display='none';return;}
    btn.addEventListener('click',function(){
      var box=btn.closest('.install-box'); var guide=box?box.querySelector('.install-guide'):null;
      if(deferredPrompt){
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function(){deferredPrompt=null;});
      } else if(guide){
        guide.hidden=!guide.hidden;
      }
    });
  });
  window.addEventListener('appinstalled',function(){
    document.querySelectorAll('.installBtn').forEach(function(b){b.style.display='none';});
  });
})();
