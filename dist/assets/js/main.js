(function(){
  var t=document.querySelector('.menu-toggle'),n=document.querySelector('.nav');
  if(t&&n){t.addEventListener('click',function(){var o=n.classList.toggle('open');t.setAttribute('aria-expanded',o)})}
  var y=document.getElementById('yr');if(y)y.textContent=new Date().getFullYear();
  var f=document.getElementById('quote-form');
  if(f){f.addEventListener('submit',function(e){
    e.preventDefault();
    var d=new FormData(f),lines=[];
    var lbl=JSON.parse(f.getAttribute('data-labels'));
    d.forEach(function(v,k){if(v)lines.push((lbl[k]||k)+': '+v)});
    var msg=(f.getAttribute('data-intro')||'')+'\n'+lines.join('\n');
    window.open('https://wa.me/'+f.getAttribute('data-wa')+'?text='+encodeURIComponent(msg),'_blank','noopener');
  })}
})();

/* عداد الزوار: بيبعت كل صفحة وكل ضغطة تواصل لـ n8n (AQUASERV - عداد زوار الموقع). ما تشيلوش: deploy_tool.py check بيوقف النشر من غيره. */
(function(){
  if(!/(^|\.)aquaservegypt\.com$/.test(location.hostname)||navigator.webdriver)return;
  function id(store,key){
    var v='';
    try{v=store.getItem(key)||'';if(!v){v=Math.random().toString(36).slice(2,12)+Date.now().toString(36);store.setItem(key,v)}}catch(e){}
    return v;
  }
  function safe(f){try{return f()}catch(e){return null}}
  var L=safe(function(){return localStorage}),S=safe(function(){return sessionStorage}),
      vid=L?id(L,'aqv'):'',sid=S?id(S,'aqs'):'',tz=safe(function(){return Intl.DateTimeFormat().resolvedOptions().timeZone})||'';
  function hit(type){
    var q=new URLSearchParams({t:type,p:location.pathname,ti:document.title.slice(0,120),r:(document.referrer.match(/^https?:\/\/[^\/?#]+/)||[''])[0],
      u:(new URLSearchParams(location.search).get('utm_source')||'').slice(0,40),v:vid,s:sid,z:tz,l:document.documentElement.lang||''});
    safe(function(){fetch('https://n8n.wrkmc.com/webhook/aquaserv-hit?'+q,{mode:'no-cors',keepalive:true,credentials:'omit'}).catch(function(){})});
  }
  hit('pageview');
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
    var h=a.getAttribute('href');
    if(/wa\.me|api\.whatsapp\.com/.test(h))hit('whatsapp');
    else if(/^tel:/.test(h))hit('phone');
    else if(/^mailto:/.test(h))hit('email');
  },true);
  var f=document.getElementById('quote-form');
  if(f)f.addEventListener('submit',function(){hit('quote')});
})();
