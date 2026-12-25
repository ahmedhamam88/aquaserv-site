/* طلبات العملاء: زر "اطلب عرض فني PDF" في الحاسبات + شات الموقع.
   بيبعتوا لـ n8n (aquaserv-offer و aquaserv-chat). ما تشيلوش الملف: deploy_tool.py check بيوقف النشر من غيره.
   لو عدّلت الملف زوّد رقم ?v= في build.py. */
(function(){
  var API='https://n8n.wrkmc.com/webhook/', EN=document.documentElement.lang==='en',
      WA='201009113016', WA_TXT='01009113016', TEL_TXT='01024230483', MAIL='info@aquaservegypt.com';
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
  function digits(s){return String(s||'').replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/[^0-9+]/g,'')}
  function phoneOk(p){return /^\+?[0-9]{8,15}$/.test(p)}
  function post(path,data){return fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),credentials:'omit',keepalive:true}).then(function(r){if(!r.ok)throw new Error(r.status);return r})}
  function get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
  function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}

  /* ===================== العرض الفني PDF ===================== */
  var OFFERS={
    'softener-calculator':{code:'SFT',title:'وحدة سوفتنر (إزالة عسر)',scope:['فيزل السوفتنر حسب المقاس المذكور','ريزن كاتيوني وطبقة الدعم','رأس التحكم أو مجموعة المحابس حسب نظام التحكم المختار','تنك الملح وخط السحب'],need:['تحليل المياه الخام: العسر الكلي والكالسيوم والمغنيسيوم والحديد والأملاح','ضغط المياه المتاح قبل الوحدة','العسر المطلوب بعد المعالجة والاستخدام (غلاية، تبريد، إنتاج)']},
    'sand-filter-calculator':{code:'MMF',title:'وحدة فلاتر رملية / مالتي ميديا',scope:['الفيزلات بالعدد والمقاس المذكورين','الميديا وطبقات الدعم حسب الجدول','رأس التحكم أو مجموعة المحابس حسب نظام التحكم المختار','بيانات طلمبة الغسيل العكسي المطلوبة'],need:['تحليل المياه الخام: العكارة والمواد العالقة والحديد والمنجنيز','ضغط المياه المتاح قبل الفلاتر','مكان صرف مياه الغسيل العكسي']},
    'carbon-filter-calculator':{code:'ACF',title:'وحدة فلاتر كربون نشط',scope:['الفيزلات بالعدد والمقاس المذكورين','الكربون النشط المحبب وطبقات الدعم حسب الجدول','رأس التحكم أو مجموعة المحابس حسب نظام التحكم المختار','بيانات طلمبة الغسيل العكسي المطلوبة'],need:['تركيز الكلور الحر والمواد العضوية في المياه','الهدف من الفلتر: إزالة كلور أو لون أو طعم ورائحة','ضغط المياه المتاح قبل الفلاتر']},
    'ro-calculator':{code:'RO',title:'محطة تحلية بالتناضح العكسي RO',scope:['أغشية التحلية والحاويات بالعدد المبدئي المذكور','طلمبة الضغط العالي حسب حسابات التشغيل النهائية','فلتر خرطوشة ووحدة حقن مانع الترسيب','لوحة التحكم وأجهزة القياس الأساسية'],need:['تحليل كامل لمياه التغذية (كاتيونات وأنيونات وسيليكا وحديد)','درجة حرارة المياه','جودة المياه المطلوبة واستخدامها','مكان صرف مياه الرجيع']},
    'chemical-dosing-calculator':{code:'DOS',title:'وحدة حقن كيماويات',scope:['طلمبة جرعات بالتصرف المذكور','تنك تحضير بالحجم المذكور','خط الحقن والوصلات'],need:['اسم الكيماوي ونشرته الفنية','الضغط عند نقطة الحقن','تحليل المياه']}
  };
  var LOGO=location.origin+'/assets/img/logo.png';
  (function(){var i=new Image();i.onload=function(){try{var c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);LOGO=c.toDataURL('image/png')}catch(e){}};if(document.querySelector('[data-tool]'))i.src=LOGO})();

  function collect(box){
    var ins=[],outs=[];
    box.querySelectorAll('.tool-in [data-k]').forEach(function(x){
      var lb=box.querySelector('label[for="'+x.id+'"]'),un=x.parentNode.querySelector('span');
      if(x.getAttribute('data-k')==='bag')return;
      ins.push([lb?lb.textContent:'',x.tagName==='SELECT'?x.options[x.selectedIndex].text:x.value,x.tagName==='SELECT'||!un?'':un.textContent]);
    });
    box.querySelectorAll('.tool-out .res').forEach(function(r){var s=r.querySelector('small');outs.push([r.querySelector('span').textContent,r.querySelector('b').textContent,s?s.textContent:''])});
    return {ins:ins,outs:outs,note:(box.querySelector('.tool-note')||{}).textContent||''};
  }
  function valid(box){var b=box.querySelector('.tool-out [data-o]:not(:empty)');var bad=false;box.querySelectorAll('.tool-out [data-o]').forEach(function(o){if(o.textContent==='—')bad=true});return b&&!(/راجع القيم/.test((box.querySelector('.tool-note')||{}).textContent||''))&&!(bad&&/^(ro|chemical)/.test(box.getAttribute('data-tool')))}
  function rows(a){return a.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td><b>'+esc(r[1])+'</b> '+esc(r[2])+'</td></tr>'}).join('')}
  function detail(box){ // تفاصيل الحاسبة من غير الرسم الـ 3D
    var ex=box.parentNode.querySelector('.tool-extra');if(!ex||!ex.innerHTML)return {svg:'',html:''};
    var c=ex.cloneNode(true),svg=c.querySelector('svg.vsl'),v=c.querySelector('.viz');
    var s=svg?svg.outerHTML:'';if(v)v.remove();
    c.querySelectorAll('td[colspan="5"]').forEach(function(t){t.parentNode.remove()}); // ماركات مفيهاش موديل مناسب
    return {svg:s,html:c.innerHTML};
  }
  function docHtml(o,d,x,f,no){
    var dt=new Date(),date=dt.getDate()+'/'+(dt.getMonth()+1)+'/'+dt.getFullYear();
    var li=function(a){return '<ul>'+a.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul>'};
    var cl=[['الشركة',f.company],['الاسم',f.name],['الموبايل',f.phone],['الإيميل',f.email],['المشروع / المكان',f.project],['مصدر المياه',f.source]].filter(function(r){return r[1]});
    return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>'+esc(no)+' - AQUASERV EGYPT</title>'+
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800&family=Tajawal:wght@400;500;700&display=swap"><style>'+
    '@page{size:A4;margin:12mm 13mm 14mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;background:#dfe6ec;font-family:Tajawal,Tahoma,sans-serif;color:#1b2733;font-size:13.5px;line-height:1.55}'+
    '.bar{position:sticky;top:0;background:#0a2540;color:#fff;padding:10px 16px;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;z-index:5}.bar button,.bar a{font:700 15px Tajawal,sans-serif;background:#f28c28;color:#fff;border:0;border-radius:8px;padding:10px 18px;cursor:pointer;text-decoration:none}.bar a{background:#1b8f4c}.bar span{font-size:13px;opacity:.9}'+
    '.pg{background:#fff;max-width:210mm;margin:16px auto;padding:12mm 13mm;box-shadow:0 6px 24px rgba(0,0,0,.15)}header{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #1597c9;padding-bottom:10px}header img{height:62px;width:auto}header div{text-align:left;direction:ltr;font-size:12px;color:#5b6b7a}header b{display:block;color:#0a2540;font-size:15px}'+
    'h1{font:800 22px Cairo,sans-serif;color:#0a2540;margin:16px 0 2px}.sub{color:#0b5c7a;font-weight:700;margin:0 0 12px}h2,h3{font:700 16px Cairo,sans-serif;color:#0a2540;margin:0 0 6px;padding-top:13px;break-after:avoid;break-inside:avoid}h2{border-inline-start:4px solid #f28c28;padding-inline-start:9px}h3{font-size:14.5px;color:#0b5c7a}'+
    'table{width:100%;border-collapse:collapse;font-size:13px}th{background:#0a2540;color:#fff;text-align:start;padding:6px 9px;font-weight:700}td{border:1px solid #dbe4ec;padding:4px 9px}tr{break-inside:avoid}tr:nth-child(even) td{background:#f5f9fc}.two{display:grid;grid-template-columns:1fr 1fr;gap:14px}.kv td:first-child{color:#5b6b7a;width:48%}'+
    '.cl{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}.cl div{border-bottom:1px solid #dbe4ec;padding:4px 2px;display:flex;gap:10px}.cl span{color:#5b6b7a;min-width:92px}.sw{display:inline-block;width:11px;height:11px;border-radius:2px;margin-inline-end:6px;border:1px solid rgba(0,0,0,.2)}.mini{font-size:12px;color:#5b6b7a;margin:5px 0}.warn,.note{background:#fff4e8;border:1px solid #f6c48f;color:#8a4a06;border-radius:8px;padding:8px 12px;margin:10px 0}.pic{break-inside:avoid;text-align:center}.pic h2{text-align:start}.pic svg{width:100%;max-width:560px;height:auto;max-height:118mm;direction:ltr}'+
    'ul{margin:4px 0;padding-inline-start:20px}.box{border:1px solid #dbe4ec;border-radius:8px;padding:8px 14px;break-inside:avoid}.box h2{margin-top:0}footer{margin-top:12px;border-top:3px solid #1597c9;padding-top:8px;font-size:12.5px;color:#5b6b7a;display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px;break-inside:avoid}'+
    '@media(max-width:640px){.pg{padding:16px;margin:0}.two{grid-template-columns:1fr}header img{height:44px}.dt{overflow-x:auto}}@media print{body{background:#fff}.bar{display:none}.pg{box-shadow:none;margin:0;padding:0;max-width:none}.two{grid-template-columns:1fr 1fr}}'+
    '</style></head><body><div class="bar"><button onclick="window.print()">احفظ PDF / اطبع</button><a href="https://wa.me/'+WA+'?text='+encodeURIComponent('أهلاً، نزّلت العرض الفني رقم '+no+' وعايز العرض المالي.')+'" target="_blank" rel="noopener">اطلب العرض المالي على الواتساب</a><span>في شاشة الطباعة اختار: حفظ كـ PDF</span></div>'+
    '<div class="pg"><header><img src="'+LOGO+'" alt="AQUASERV EGYPT"><div><b>'+esc(no)+'</b>'+date+'</div></header>'+
    '<h1>عرض فني مبدئي</h1><p class="sub">'+esc(o.title)+'</p>'+
    '<h2>بيانات العميل</h2><div class="cl">'+cl.map(function(r){return '<div><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>'}).join('')+'</div>'+
    '<div class="two"><div><h2>بيانات التصميم</h2><table class="kv"><tbody>'+rows(d.ins)+'</tbody></table></div><div><h2>نتايج الحساب</h2><table class="kv"><tbody>'+rows(d.outs)+'</tbody></table></div></div>'+
    (d.note?'<div class="note"><b>ملاحظات التصميم:</b> '+esc(d.note)+'</div>':'')+
    (x.svg?'<div class="pic"><h2>رسم توزيع الميديا داخل الفيزل</h2>'+x.svg+'</div>':'')+
    (x.html?'<h2>التفاصيل الفنية</h2><div class="dt">'+x.html+'</div>':'')+
    '<div class="two" style="margin-top:16px"><div class="box"><h2>نطاق التوريد المقترح</h2>'+li(o.scope)+'</div><div class="box"><h2>المطلوب عشان نأكد التصميم</h2>'+li(o.need)+'</div></div>'+
    '<div class="box" style="margin-top:12px"><h2>خارج العرض ده</h2>'+li(['الأسعار ومدة التوريد وشروط الدفع: بتتبعت في عرض مالي منفصل','الأعمال المدنية والقواعد الخرسانية وغرفة المعدات','مصدر المياه والكهربا وخطوط الصرف لحد حدود الوحدة'])+'</div>'+
    '<p class="mini"><b>مهم:</b> ده تصميم مبدئي محسوب على الأرقام اللي دخلها العميل. الأرقام والموديلات النهائية بتتأكد بعد مراجعة تحليل المياه الكامل ونشرات المعدات وظروف الموقع.</p>'+
    '<footer><span>AQUASERV EGYPT — شريكك في معالجة المياه الصناعية</span><span>واتساب <span dir="ltr">'+WA_TXT+'</span> · الدعم الفني <span dir="ltr">'+TEL_TXT+'</span> · '+MAIL+' · aquaservegypt.com</span></footer></div></body></html>';
  }
  function field(form,id,label,type,req,ph){
    var w=el('div'),l=el('label',null,label+(req?' *':'')),i=type==='select'?el('select'):el('input');
    l.htmlFor=i.id='of-'+id;i.name=id;if(req)i.required=true;
    if(type==='select')ph.forEach(function(o){var op=el('option',null,o);op.value=o==='اختار'?'':o;i.appendChild(op)});else{i.type=type;if(ph)i.placeholder=ph;i.maxLength=120}
    if(type==='tel'||type==='email')i.dir='ltr';
    w.appendChild(l);w.appendChild(i);form.appendChild(w);return i;
  }
  document.querySelectorAll('[data-tool]').forEach(function(box){
    var o=OFFERS[box.getAttribute('data-tool')];if(!o)return;
    var bar=el('div','offer-bar'),tx=el('div'),b=el('button','btn','اطلب عرض فني PDF');b.type='button';
    tx.appendChild(el('b',null,'خد النتيجة دي في عرض فني باسم شركتك'));tx.appendChild(el('span',null,'مجاني ومن غير أسعار، وبينزل في الحال.'));
    bar.appendChild(tx);bar.appendChild(b);box.parentNode.insertBefore(bar,box.nextSibling);
    var dlg=el('div','offer-dlg');dlg.hidden=true;dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');dlg.setAttribute('aria-label','طلب عرض فني');
    var card=el('div','offer-card'),x=el('button','offer-x','×');x.type='button';x.setAttribute('aria-label','إغلاق');
    card.appendChild(x);card.appendChild(el('h2',null,'اطلب عرض فني PDF'));card.appendChild(el('p',null,o.title+' — على الأرقام اللي في الحاسبة دلوقتي.'));
    var f=el('form','offer-form');f.noValidate=true;
    field(f,'name','الاسم','text',1);field(f,'company','الشركة أو المصنع','text',1);field(f,'phone','موبايل / واتساب','tel',1,'01xxxxxxxxx');field(f,'email','الإيميل','email',0);
    field(f,'project','المشروع أو المكان','text',0);field(f,'source','مصدر المياه','select',0,['اختار','بير','مياه المدينة','ترعة أو نيل','بحر','صرف معالج','تاني']);
    var er=el('p','offer-err');er.setAttribute('role','alert');var go=el('button','btn','افتح العرض الفني');go.type='submit';
    f.appendChild(er);f.appendChild(go);f.appendChild(el('p','offer-priv','بياناتك بتوصل لفريق اكواسيرف بس، عشان نراجع معاك التصميم ونبعتلك العرض المالي.'));
    card.appendChild(f);dlg.appendChild(card);document.body.appendChild(dlg);
    function close(){dlg.hidden=true;document.body.classList.remove('no-scroll');b.focus()}
    b.addEventListener('click',function(){
      var s=get('aq_lead')||{};['name','company','phone','email'].forEach(function(k){if(s[k]&&!f.elements[k].value)f.elements[k].value=s[k]});
      er.textContent='';dlg.hidden=false;document.body.classList.add('no-scroll');f.elements.name.focus();
    });
    x.addEventListener('click',close);dlg.addEventListener('click',function(e){if(e.target===dlg)close()});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!dlg.hidden)close()});
    f.addEventListener('submit',function(e){
      e.preventDefault();var d={};['name','company','phone','email','project','source'].forEach(function(k){d[k]=f.elements[k].value.trim()});d.phone=digits(d.phone);
      if(!d.name||!d.company){er.textContent='اكتب الاسم واسم الشركة.';f.elements[d.name?'company':'name'].focus();return}
      if(!phoneOk(d.phone)){er.textContent='راجع رقم الموبايل.';f.elements.phone.focus();return}
      if(d.email&&!/^\S+@\S+\.\S+$/.test(d.email)){er.textContent='راجع الإيميل.';f.elements.email.focus();return}
      if(!valid(box)){er.textContent='فيه رقم ناقص أو غلط في الحاسبة. راجعه الأول.';return}
      var w=window.open('','_blank');
      if(!w){er.textContent='المتصفح منع فتح العرض. اسمح بالنوافذ المنبثقة للموقع وجرّب تاني.';return}
      var t=new Date(),p=function(n){return ('0'+n).slice(-2)},no='AQ-'+o.code+'-'+String(t.getFullYear()).slice(2)+p(t.getMonth()+1)+p(t.getDate())+'-'+p(t.getHours())+p(t.getMinutes());
      var data=collect(box),q=data.ins.filter(function(r){return /تصرف|المياه المنتجة/.test(r[0])})[0];
      w.document.write(docHtml(o,data,detail(box),d,no));w.document.close();
      put('aq_lead',{name:d.name,company:d.company,phone:d.phone,email:d.email});
      var sys=(q?q[0]+' '+q[1]+' '+q[2]+' | ':'')+data.outs.slice(0,4).map(function(r){return r[0]+': '+r[1].replace(/[⁦⁩]/g,'')+' '+r[2]}).join(' | ');
      post('aquaserv-offer',{tool:box.getAttribute('data-tool'),no:no,title:o.title,sys:sys,name:d.name,company:d.company,phone:d.phone,email:d.email,project:d.project,source:d.source,pro:window.AQ_TEST?'1':'0',page:location.pathname}).then(close,function(){
        er.textContent='العرض اتفتح، بس بياناتك ما وصلتناش. ابعت لنا رقم العرض '+no+' على الواتساب '+WA_TXT+'.'});
    });
  });

  /* ===================== شات الموقع ===================== */
  var S=EN?{open:'Chat with us',title:'AQUASERV technical support',sub:'An engineer reviews every message before we reply.',hi:'Hello! Tell us about your water problem or project: water source, flow rate and application.',ph:'Write your message…',send:'Send',name:'Name (optional)',phone:'WhatsApp / mobile (optional)',tip:'Leave your number so we can reach you if you leave the page.',sent:'We received your message. The reply will appear here.',fail:'Not sent. Try again, or WhatsApp us on '+WA_TXT+'.',close:'Close chat',badp:'Please check the phone number.'}
            :{open:'اسأل مهندس',title:'الدعم الفني لاكواسيرف',sub:'مهندس بيراجع كل رسالة قبل ما نرد.',hi:'أهلاً بيك! اكتب لنا مشكلة المياه أو المشروع: مصدر المياه، التصرف، والاستخدام.',ph:'اكتب رسالتك…',send:'ابعت',name:'الاسم (اختياري)',phone:'واتساب / موبايل (اختياري)',tip:'سيب رقمك عشان نوصلك لو قفلت الصفحة.',sent:'رسالتك وصلت. الرد هيظهر هنا.',fail:'الرسالة ما اتبعتتش. جرّب تاني، أو كلمنا واتساب '+WA_TXT+'.',close:'إغلاق الشات',badp:'راجع رقم الموبايل.'};
  var KEY='aq_chat',st=get(KEY)||{};
  if(!st.sid||Date.now()-(st.t||0)>14*864e5)st={sid:Math.random().toString(36).slice(2,12)+Date.now().toString(36),msgs:[],after:0,t:Date.now()};
  st.msgs=st.msgs||[];
  function save(){st.t=Date.now();st.msgs=st.msgs.slice(-60);put(KEY,st)}
  var btn=el('button','aq-chat-btn');btn.type='button';btn.setAttribute('aria-expanded','false');
  btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M21 12a8 8 0 01-8 8H4l2-3.2A8 8 0 1121 12z"/><path d="M9 11h7M9 14.5h4" stroke-linecap="round"/></svg>';
  btn.appendChild(el('span',null,S.open));var badge=el('i','aq-badge');badge.hidden=true;btn.appendChild(badge);
  var pan=el('section','aq-chat');pan.hidden=true;pan.setAttribute('aria-label',S.title);
  var hd=el('div','aq-chat-h'),ht=el('div');ht.appendChild(el('b',null,S.title));ht.appendChild(el('small',null,S.sub));var cx=el('button',null,'×');cx.type='button';cx.setAttribute('aria-label',S.close);hd.appendChild(ht);hd.appendChild(cx);
  var log=el('div','aq-chat-log');log.setAttribute('role','log');log.setAttribute('aria-live','polite');
  var fm=el('form','aq-chat-f');fm.noValidate=true;var who=el('div','aq-who'),nm=el('input'),ph=el('input');
  nm.placeholder=S.name;nm.setAttribute('aria-label',S.name);nm.maxLength=60;ph.placeholder=S.phone;ph.setAttribute('aria-label',S.phone);ph.type='tel';ph.maxLength=20;
  var ld=get('aq_lead')||{};nm.value=st.name||ld.name||'';ph.value=st.phone||ld.phone||'';
  who.appendChild(nm);who.appendChild(ph);who.appendChild(el('small',null,S.tip));
  var rw=el('div','aq-row'),ta=el('textarea'),sb=el('button','btn',S.send);ta.rows=2;ta.maxLength=1400;ta.placeholder=S.ph;ta.setAttribute('aria-label',S.ph);sb.type='submit';rw.appendChild(ta);rw.appendChild(sb);
  var ce=el('p','offer-err');ce.setAttribute('role','alert');fm.appendChild(who);fm.appendChild(rw);fm.appendChild(ce);
  pan.appendChild(hd);pan.appendChild(log);pan.appendChild(fm);document.body.appendChild(btn);document.body.appendChild(pan);
  function bubble(m){
    var d=el('div','aq-m '+(m.r==='v'?'me':'them'));
    String(m.x).split(/(https:\/\/aquaservegypt\.com\/[^\s،)]*)/).forEach(function(p,i){if(i%2){var a=el('a',null,p.replace('https://',''));a.href=p;a.dir='ltr';d.appendChild(a)}else d.appendChild(document.createTextNode(p))});
    log.appendChild(d);log.scrollTop=log.scrollHeight;
  }
  function draw(){log.textContent='';bubble({r:'a',x:S.hi});st.msgs.forEach(bubble);if(st.msgs.length&&st.msgs[st.msgs.length-1].r==='v')log.appendChild(el('p','aq-sys',S.sent));who.hidden=!!st.phone;log.scrollTop=log.scrollHeight}
  function opened(){return !pan.hidden}
  function toggle(o){pan.hidden=!o;btn.setAttribute('aria-expanded',o);document.body.classList.toggle('chat-open',o);if(o){badge.hidden=true;draw();ta.focus();poll()}else btn.focus()}
  btn.addEventListener('click',function(){toggle(!opened())});cx.addEventListener('click',function(){toggle(false)});
  pan.addEventListener('keydown',function(e){if(e.key==='Escape')toggle(false)});
  ta.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();fm.requestSubmit()}});
  fm.addEventListener('submit',function(e){
    e.preventDefault();var t=ta.value.trim(),p=digits(ph.value);if(!t||sb.disabled)return;
    if(p&&!phoneOk(p)){ce.textContent=S.badp;who.hidden=false;ph.focus();return}
    ce.textContent='';sb.disabled=true;
    post('aquaserv-chat',{sid:st.sid,text:t,name:nm.value.trim(),phone:p,page:location.pathname,lang:EN?'en':'ar'}).then(function(){
      st.msgs.push({r:'v',x:t});st.name=nm.value.trim();st.phone=p;ta.value='';save();draw();plan();
    },function(){ce.textContent=S.fail}).then(function(){sb.disabled=false;ta.focus()});
  });
  var tm;
  function poll(){
    if(!st.msgs.some(function(m){return m.r==='v'})||document.hidden)return plan();
    fetch(API+'aquaserv-chat-poll?sid='+encodeURIComponent(st.sid)+'&after='+encodeURIComponent(st.after||0),{credentials:'omit'}).then(function(r){return r.json()}).then(function(r){
      var n=0;(r.msgs||[]).forEach(function(m){if(Number(m.id)<=Number(st.after||0))return;st.after=Number(m.id);st.msgs.push({r:'a',x:String(m.text||'')});n++});
      if(n){save();if(opened())draw();else{badge.textContent=n;badge.hidden=false}}
    }).catch(function(){}).then(plan);
  }
  // بيسأل عن الرد كل 7 ثواني والشات مفتوح، وكل دقيقة وهو مقفول، وبيقف بعد 3 أيام من آخر رسالة
  function plan(){clearTimeout(tm);if(!st.msgs.length||Date.now()-st.t>3*864e5)return;tm=setTimeout(poll,opened()?7000:60000)}
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&st.msgs.length)poll()});
  if(st.msgs.length)poll();
})();
