/* AQUASERV EGYPT — مولّد العرض الفني من الحاسبات (عرض فني PDF احترافي بدون أسعار) */
(function(){
  var HOOK="https://n8n.wrkmc.com/webhook/aquaserv-offer";
  var PRO_HASH="a8d14b423e7ced8372671eb7132377098b1c53d0e4d3b941d84fe25b53e6b625";
  var PHONE="010 2423 0483", MAIL="info@aquaservegypt.com", WEB="aquaservegypt.com";
  var box=document.querySelector("[data-tool]"); if(!box) return;
  var slug=box.getAttribute("data-tool");
  function F(x){return window.AQFMT?AQFMT(x):String(x)}
  function E(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
  function isPro(){return ls("aq_pro")==="1"}

  /* ---------- وضع المهندس (داخلي): #pro=الكود ---------- */
  (function(){var m=location.hash.match(/pro=([^&]+)/); if(!m||!window.crypto||!crypto.subtle)return;
    crypto.subtle.digest("SHA-256",new TextEncoder().encode(decodeURIComponent(m[1]))).then(function(b){
      var h=Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,"0")}).join("");
      if(h===PRO_HASH){ls("aq_pro","1");history.replaceState(null,"",location.pathname);markPro()}});
  })();

  /* ---------- بيانات كل حاسبة ---------- */
  function ctlAuto(s){return (s.ctl||"").indexOf("auto")>0}
  function ctlHead(s){return (s.ctl||"").indexOf("head")===0}
  var COMMON_EXCL=["الأعمال المدنية والقواعد الخرسانية وغرف المعدات.","توصيل الكهرباء حتى لوحة التحكم، والإنارة والتأريض العام للموقع.","مواسير ومحابس خارج حدود الوحدة (Battery limits) ووصلات الصرف حتى أقرب نقطة صرف.","طلمبات التغذية وخزانات المياه الخام والمنتجة ما لم تُذكر في نطاق التوريد.","التصاريح الحكومية وتحاليل المعامل الخارجية.","الأوناش ومعدات الرفع والتفريغ في الموقع."];
  var COMMON_NEED=["تحليل كيميائي كامل وحديث لمياه التغذية (ويُفضل أكثر من عينة).","رسم أو صور لمكان التركيب والمساحة المتاحة ومسارات المواسير.","مصدر كهرباء مستقر (380 فولت / 3 فاز / 50 هرتز) بالقرب من موقع الوحدة.","نقطة صرف مناسبة لمياه الغسيل والتجديد."];
  var SPEC={
   "softener-calculator":{code:"SOF",kind:"offer",title:"محطة سوفتنر لإزالة عسر المياه",
    sys:function(st){var v=st.v,s=st.s;return "سوفتنر "+v.n+" فيزل شغال"+(s.sb==="1"?" + 1 احتياطي":"")+" — تصرف "+F(v.q)+" م³/ساعة"},
    purpose:"إزالة عسر الكالسيوم والمغنيسيوم من المياه بالتبادل الأيوني على ريزن كاتيوني قوي في دورة الصوديوم، للحصول على مياه عسرها أقل من 1 ppm كـ CaCO₃، مناسبة لتغذية الغلايات وأبراج التبريد وخطوط الإنتاج.",
    process:["المياه الخام بتعدي من أعلى الفيزل لأسفل خلال طبقة الريزن، والريزن بيمسك أيونات الكالسيوم والمغنيسيوم ويطلّع مكانها صوديوم.","لما الريزن يتشبع (بعد الكمية المحسوبة من المياه) بتبدأ دورة التجديد أوتوماتيك بعداد المياه أو يدوي حسب نظام التحكم.","التجديد بيتم على 4 خطوات: غسيل عكسي لفك الطبقة وإزالة الرواسب، سحب محلول ملح 10%، إزاحة بطيئة، ثم شطف سريع لحد ما المياه ترجع مطابقة.","في الأنظمة المزدوجة (Duplex) فيزل بيشتغل والتاني بيتجدد أو احتياطي، فالمياه مبتقفش."],
    scope:function(st){var v=st.v,s=st.s,r=st.r,nt=v.n+(s.sb==="1"?1:0),a=ctlAuto(s),it=[
      ["فيزل ضغط",r.vessel+" — ضغط تشغيل حتى 7 بار، مع موزع علوي وشبكة تجميع سفلية",nt],
      ["ريزن كاتيوني قوي (Food grade)","سعة تبادلية "+v.cap+" جم CaCO₃/لتر — "+F(r.resin)+" لتر لكل فيزل",F(r.resin*nt)+" لتر"],
      ["طبقة دعم","رمل سيليكا 1–2 مم بعمق 10 سم",nt+" فيزل"]];
      if(ctlHead(s)) it.push(["رأس تحكم "+(a?"أوتوماتيك بعداد مياه":"يدوي متعدد الأوضاع"),r.ctl,nt]);
      else{it.push(["مجموعة محابس "+(a?"أوتوماتيك (بنيوماتيك)":"يدوي"),r.ctl+" — 6 محابس لكل فيزل",nt+" مجموعة"]); if(a) it.push(["لوحة تحكم PLC + صندوق سولينويد","تسلسل تجديد أوتوماتيك بالكامل، شاشة تشغيل وإنذارات",1])}
      it.push(["تنك ملح","PE سعة "+F(r.brine)+" لتر مع بلف هوا وشبكة ملح",ctlHead(s)?nt:1],
        ["مواسير ووصلات الوحدة","UPVC/صلب حسب القطر — داخل حدود الوحدة","مجموعة"],
        ["عدادات ضغط وصمامات أخذ عينات","دخول وخروج لكل فيزل",nt*2],
        ["كيت اختبار عسر","لمتابعة جودة المياه المنتجة يومياً",1],
        ["التركيب والتشغيل والتدريب","تشغيل تجريبي، ضبط دورة التجديد، وتدريب المشغلين",1]); return it},
    excl:["الملح المستهلك في التشغيل (يُورّد عند الطلب)."]},
   "sand-filter-calculator":{code:"MMF",kind:"offer",title:"فلاتر رملية / مالتي ميديا",
    sys:function(st){return st.v.n+" فلتر رملي — تصرف كلي "+F(st.v.q)+" م³/ساعة"},
    purpose:"إزالة المواد العالقة والعكارة والحديد المترسب من المياه بالترشيح على طبقات ميديا متدرجة، كمرحلة معالجة مسبقة قبل الكربون والسوفتنر وأغشية RO أو لتحسين جودة مياه العمليات.",
    process:["المياه بتدخل من أعلى الفيزل وتتوزع بانتظام على سطح الميديا، وبتعدي للأسفل خلال الطبقات من الخشن للناعم فتتحجز المواد العالقة.","المياه المرشحة بتطلع من شبكة التجميع السفلية (نوزلز أو هاب ولاترال) فوق طبقات الزلط الداعمة.","لما فرق الضغط على الفلتر يزيد أو بعد وقت محدد بيتعمل غسيل عكسي بتصرف عالي يفك الطبقة ويطرد الرواسب للصرف، ثم شطف قصير.","مع وجود أكتر من فلتر، الباقيين بيكملوا التشغيل وقت غسيل أي فلتر بسرعة ترشيح في الحدود المسموحة."],
    scope:function(st){var v=st.v,s=st.s,r=st.r,a=ctlAuto(s),it=[
      ["فيزل فلتر ضغط",r.vessel+" — ضغط تشغيل حتى 7 بار",v.n],
      ["ميديا الفلتر","زلط دعم متدرج + رمل سيليكا"+(v.anth>0?" + أنثراسيت":"")+(v.garn>0?" + جارنت":"")+" (التفاصيل في جدول الطبقات)",F(r.wt*v.n)+" طن"],
      ["نظام توزيع وتجميع","موزع علوي + نوزلز أو هاب ولاترال PP",v.n+" مجموعة"]];
      if(ctlHead(s)) it.push(["رأس تحكم "+(a?"أوتوماتيك":"يدوي"),r.ctl,v.n]);
      else{it.push(["مجموعة محابس "+(a?"أوتوماتيك (بنيوماتيك)":"يدوي"),r.ctl+" — 5 محابس لكل فلتر",v.n+" مجموعة"],["طلمبة غسيل عكسي","تصرف "+F(r.qbw)+" م³/ساعة",1]); if(a) it.push(["لوحة تحكم PLC + صندوق سولينويد","غسيل أوتوماتيك بالوقت أو بفرق الضغط",1])}
      it.push(["عدادات ضغط دخول وخروج","لمتابعة فرق الضغط وتوقيت الغسيل",v.n*2],["بلف تهوية أوتوماتيك","أعلى كل فيزل",v.n],["مواسير ووصلات الوحدة","داخل حدود الوحدة","مجموعة"],["التركيب والتشغيل والتدريب","تعبئة الميديا، غسيل أولي، تشغيل وتدريب",1]); return it},
    excl:[]},
   "carbon-filter-calculator":{code:"ACF",kind:"offer",title:"فلاتر كربون نشط",
    sys:function(st){return st.v.n+" فلتر كربون نشط — تصرف كلي "+F(st.v.q)+" م³/ساعة"},
    purpose:"إزالة الكلور الحر والمواد العضوية والطعم والرائحة بالامتزاز على كربون نشط محبب، وحماية أغشية RO والريزن من أكسدة الكلور.",
    process:["المياه بتعدي على طبقة الكربون بزمن تلامس (EBCT) محسوب يضمن إزالة الكلور والمواد العضوية.","المياه المعالجة بتطلع من شبكة التجميع السفلية فوق طبقات الزلط الداعمة.","غسيل عكسي دوري بسرعة مناسبة لوزن الكربون الخفيف لإزالة الرواسب ومنع تكتل الطبقة.","بيتم تغيير الكربون لما يظهر كلور بعد الفلتر أو حسب الجدول الموصى به."],
    scope:function(st){var v=st.v,s=st.s,r=st.r,a=ctlAuto(s),it=[
      ["فيزل فلتر ضغط",r.vessel+" — ضغط تشغيل حتى 7 بار",v.n],
      ["كربون نشط محبب 8×30","قاعدة فحم حجري أو قشر جوز هند — "+F(r.wc)+" كجم لكل فلتر",F(r.wc*v.n)+" كجم"],
      ["زلط دعم متدرج","4 طبقات بإجمالي 45 سم",v.n+" فلتر"],
      ["نظام توزيع وتجميع","موزع علوي + نوزلز أو هاب ولاترال PP",v.n+" مجموعة"]];
      if(ctlHead(s)) it.push(["رأس تحكم "+(a?"أوتوماتيك":"يدوي"),r.ctl,v.n]);
      else{it.push(["مجموعة محابس "+(a?"أوتوماتيك (بنيوماتيك)":"يدوي"),r.ctl+" — 5 محابس لكل فلتر",v.n+" مجموعة"]); if(a) it.push(["لوحة تحكم PLC + صندوق سولينويد","غسيل أوتوماتيك",1])}
      it.push(["عدادات ضغط وصمامات عينات","دخول وخروج لكل فلتر",v.n*2],["مواسير ووصلات الوحدة","داخل حدود الوحدة","مجموعة"],["التركيب والتشغيل والتدريب","تعبئة ونقع الكربون، غسيل أولي، تشغيل وتدريب",1]); return it},
    excl:[]},
   "ro-calculator":{code:"RO",kind:"offer",title:"محطة تحلية بالتناضح العكسي RO",
    sys:function(st){return "محطة RO بإنتاج "+F(st.v.qp)+" م³/ساعة واستخلاص "+st.v.rec+"%"},
    purpose:"تحلية المياه وإزالة الأملاح الذائبة بالتناضح العكسي للحصول على مياه منخفضة الملوحة مناسبة للشرب أو للعمليات الصناعية وتغذية الغلايات.",
    process:["المياه بعد المعالجة المسبقة (فلاتر رملية وكربون أو حقن معادل كلور) بيتحقن عليها مانع ترسيب ثم تعدي على فلتر خراطيش 5 ميكرون لحماية الأغشية.","طلمبة الضغط العالي بترفع الضغط للقيمة المطلوبة، والمياه بتعدي على الأغشية داخل الحاويات فتنفصل لمياه منتجة منخفضة الملوحة ورجيع مركز.","صمام الرجيع بيتحكم في نسبة الاستخلاص، وأجهزة القياس بتتابع التصرفات والموصلية والضغوط باستمرار.","حمايات الضغط المنخفض والعالي بتوقف الطلمبة تلقائياً، ووحدة الغسيل الكيماوي (CIP) بتستخدم لتنظيف الأغشية دورياً."],
    scope:function(st){var v=st.v,r=st.r,sw=v.tds>10000;return [
      ["فلتر خراطيش 5 ميكرون","هاوزنج "+(sw?"SS316":"PP/SS")+" بتصرف "+F(r.qf)+" م³/ساعة مع خراطيش أولية",1],
      ["طلمبة ضغط عالي","رأسية متعددة المراحل "+(sw?"Duplex/SS316":"SS")+" — تصرف "+F(r.qf)+" م³/ساعة، الضغط حسب حسابات التشغيل",1],
      ["أغشية RO مقاس 8\"×40\"","بولي أميد مركب لمياه "+(sw?"البحر (SW)":"الآبار قليلة الملوحة (BW)")+" — مساحة "+v.ea+" م² للغشاء",r.ne],
      ["حاويات أغشية (Pressure Vessels)","FRP 8\" — "+v.epv+" غشاء لكل حاوية، ضغط "+(sw?"1000":"300")+" psi",r.nv],
      ["وحدة حقن مانع ترسيب","طلمبة جرعات + تنك PE + ميكسر",1],
      ["وحدة غسيل كيماوي CIP","تنك PE + طلمبة SS + فلتر خراطيش",1],
      ["لوحة تحكم كهربائية","PLC أو ريليهات، حمايات للطلمبات، مفاتيح ضغط منخفض وعالي",1],
      ["أجهزة قياس","عدادات تصرف للمنتج والرجيع، جهاز موصلية للمنتج، عدادات ضغط",'مجموعة'],
      ["مواسير وشاسيه","SS316 للضغط العالي وUPVC للضغط المنخفض، شاسيه صلب مدهون إيبوكسي",1],
      ["شحنة كيماويات أولية","مانع ترسيب من إنتاج اكواسيرف لأول شهر تشغيل",1],
      ["التركيب والتشغيل والتدريب","تحميل الأغشية، تشغيل تجريبي، ضبط الاستخلاص وتدريب المشغلين",1]]},
    excl:["المعالجة المسبقة (فلاتر رملية وكربون/سوفتنر) ما لم تُطلب ضمن العرض.","خزانات المياه المنتجة وطلمبات التوزيع ومعالجة الرجيع."]},
   "chemical-dosing-calculator":{code:"CDU",kind:"offer",title:"وحدة حقن كيماويات",
    sys:function(st){return "وحدة حقن كيماويات لتصرف "+F(st.v.q)+" م³/ساعة بجرعة "+F(st.v.dose)+" ppm"},
    purpose:"حقن الكيماويات بجرعة دقيقة ومنتظمة على خط المياه (مانع ترسيب، كلور، معادل كلور، مروّب أو بوليمر) حسب برنامج المعالجة.",
    process:["الكيماوي بيتخفف في تنك التحضير بالنسبة المحسوبة ويتقلب بالميكسر.","طلمبة الجرعات بتسحب المحلول من خلال فلتر شفط وتحقنه في خط المياه من خلال صمام حقن عدم رجوع.","تصرف الطلمبة متظبط بحيث الجرعة المطلوبة تكون في نص مدى الطلمبة تقريباً عشان يبقى فيه مرونة للزيادة والنقصان.","مفتاح المستوى المنخفض بيوقف الطلمبة لما التنك يفضى لحمايتها من التشغيل على الناشف."],
    scope:function(st){var v=st.v,r=st.r,S=[1,2,4,6,10,15,20,30,50,80,120,200,300,500],cap=S.filter(function(x){return x>=r.pump*1.6})[0]||Math.ceil(r.pump*2);return [
      ["طلمبة جرعات ديافرام","أقصى تصرف "+cap+" لتر/ساعة (المطلوب "+F(r.pump)+" لتر/ساعة) — تحكم يدوي أو بإشارة",1],
      ["تنك تحضير PE","سعة "+F(v.tank)+" لتر مع غطاء ومؤشر مستوى",1],
      ["ميكسر كهربائي","عمود وريشة SS أو PP مناسب للكيماوي",1],
      ["ملحقات الحقن","فلتر شفط، صمام قدم، صمام حقن عدم رجوع، خراطيم",'مجموعة'],
      ["مفتاح مستوى منخفض","لحماية الطلمبة",1],
      ["الكيماوي","من إنتاج اكواسيرف — استهلاك "+F(r.kgd)+" كجم/يوم","حسب الطلب"],
      ["التركيب والتشغيل","معايرة الطلمبة وضبط الجرعة",1]]},
    excl:[]},
   "lsi-calculator":{code:"LSI",kind:"report",title:"تقرير تقييم ميل المياه للترسيب والتآكل",
    sys:function(st){return "مؤشر لانجلير LSI = "+F(st.r.lsi)+" — مؤشر ريزنر RSI = "+F(st.r.rsi)},
    purpose:"تقييم ميل المياه لترسيب كربونات الكالسيوم أو لإذابتها والتسبب في تآكل، باستخدام مؤشر لانجلير للتشبع (LSI) ومؤشر ريزنر للاستقرار (RSI)، كأساس لاختيار برنامج المعالجة المناسب.",
    process:["تم حساب pH التشبع (pHs) من الأملاح الذائبة ودرجة الحرارة وعسر الكالسيوم والقلوية.","LSI = pH − pHs: القيمة الموجبة تعني ميل للترسيب والسالبة تعني ميل للإذابة والتآكل.","RSI = 2 × pHs − pH: أقل من 6 ميل للترسيب، 6–7 متزنة تقريباً، وأكبر من 7 ميل للتآكل.","في أبراج التبريد والغلايات يجب حساب المؤشرات على المياه بعد التركيز وعند أسخن نقطة في النظام."],
    reco:function(st){var l=st.r.lsi;return l>0.5?["المياه عندها ميل واضح لترسيب القشور: نوصي ببرنامج مانع ترسيب مناسب للاستخدام (أبراج تبريد / غلايات / RO).","تقييم استخدام سوفتنر لتقليل العسر، أو ضبط الـ pH بالحقن الحمضي حسب الحالة.","متابعة دورية للمؤشرات بعد بدء البرنامج."]:l>0?["ميل بسيط للترسيب: يكفي غالباً برنامج مانع ترسيب بجرعة منخفضة مع متابعة دورية.","في أبراج التبريد، ضبط دورات التركيز (Cycles) يحافظ على المؤشر في الحدود الآمنة."]:l>-0.5?["المياه قريبة من الاتزان: متابعة دورية للمؤشرات، وبرنامج حماية مزدوج (ترسيب + تآكل) عند التشغيل بدورات تركيز عالية."]:["المياه عندها ميل لإذابة الكربونات واحتمال تآكل: نوصي ببرنامج مانع تآكل مناسب للمعادن في النظام.","تقييم رفع الـ pH أو القلوية حسب الاستخدام، ومتابعة معدلات التآكل بكوبونات اختبار."]},
    excl:[]},
   "hardness-converter":{code:"TH",kind:"report",title:"تقرير تحليل عسر المياه",
    sys:function(st){return "العسر الكلي = "+F(st.r.th)+" ppm كـ CaCO₃"},
    purpose:"حساب العسر الكلي للمياه من تركيز الكالسيوم والمغنيسيوم وتحويله لكل الوحدات الشائعة، كأساس لتصميم السوفتنر أو اختيار برنامج المعالجة.",
    process:["عسر الكالسيوم = Ca × 2.497 ، وعسر المغنيسيوم = Mg × 4.118 (كـ CaCO₃).","العسر الكلي = عسر الكالسيوم + عسر المغنيسيوم.","التحويلات: meq/L = ÷ 50.04 ، °dH = ÷ 17.85 ، °fH = ÷ 10 ، grain/gal = ÷ 17.12."],
    reco:function(st){var t=st.r.th;return t>120?["المياه عسرة جداً: نوصي بسوفتنر قبل الغلايات والمبادلات الحرارية وخطوط الإنتاج الحساسة.","يمكنكم تصميم السوفتنر مبدئياً من حاسبة السوفتنر على موقعنا، أو التواصل معنا لتصميم كامل."]:t>60?["المياه متوسطة العسر: السوفتنر ضروري لتغذية الغلايات، ومانع ترسيب مناسب لأبراج التبريد وRO."]:["المياه منخفضة العسر: مناسبة لمعظم الاستخدامات، مع مراعاة أن الغلايات تحتاج عسر قريب من الصفر."]},
    excl:[]}
  };
  var sp=SPEC[slug]; if(!sp) return;
  var isReport=sp.kind==="report", DOC=isReport?"تقرير فني":"عرض فني";

  /* ---------- قراءة الحاسبة ---------- */
  function readTool(){
    var st=box._st||{}; if(!st.ok) return null;
    var ins=[]; box.querySelectorAll("[data-k]").forEach(function(x){var k=x.getAttribute("data-k"),lb=document.querySelector('label[for="i-'+k+'"]');
      var val=x.tagName==="SELECT"?x.options[x.selectedIndex].text:x.value, u=x.tagName==="SELECT"?"":((x.parentNode.querySelector("span")||{}).textContent||"");
      if(x.tagName!=="SELECT"&&x.hasAttribute("data-zero")&&parseFloat(x.value)===0) return;
      ins.push([lb?lb.textContent:k,val,u])});
    var outs=[]; box.querySelectorAll(".res").forEach(function(o){var a=o.querySelector("span"),b=o.querySelector("b"),c=o.querySelector("small");outs.push([a?a.textContent:"",b?b.textContent:"",c?c.textContent:""])});
    var ex=box.parentNode.querySelector(".tool-extra"), extra="";
    if(ex&&ex.innerHTML){var c=ex.cloneNode(true); c.querySelectorAll(".v3d").forEach(function(n){var p=n.parentNode;if(p&&p.parentNode)p.parentNode.removeChild(p)});
      extra=c.innerHTML.replace(/\s*\(فولدر references\/catalogs\)/g,"")}
    return {st:st,ins:ins,outs:outs,extra:extra,note:(box.querySelector(".tool-note")||{}).textContent||""};
  }

  /* ---------- رقم العرض ---------- */
  function offerNo(){var d=new Date(),p=function(n){return String(n).padStart(2,"0")};return "AQ-"+sp.code+"-"+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+"-"+p(d.getHours())+p(d.getMinutes())}
  function dstr(d){return d.toLocaleDateString("ar-EG",{year:"numeric",month:"long",day:"numeric"})}

  /* ---------- بناء المستند ---------- */
  function build(c, t){
    var st=t.st, today=new Date(), valid=new Date(today.getTime()+(+c.validity||30)*864e5), sysName=sp.sys(st);
    var sec=0; function H(title,keep){sec++;var h='<h2 class="oh"><span>'+sec+'</span>'+title+'</h2>';return keep===undefined?h:'<div class="okeep">'+h+keep+'</div>'}
    var kpi=t.outs.filter(function(o){return o[1]&&o[1]!=="—"}).slice(0,4).map(function(o){return '<div class="ok"><b>'+E(o[1])+'</b><small>'+E(o[2])+'</small><span>'+E(o[0])+'</span></div>'}).join("");
    var tbl=function(head,rows){return '<table class="ot"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>'}).join("")+'</tr></thead><tbody>'+rows.map(function(r){return '<tr>'+r.map(function(x){return '<td>'+x+'</td>'}).join("")+'</tr>'}).join("")+'</tbody></table>'};
    var client=E(c.company||c.name), att=E(c.att||c.name);
    var h='';
    // الغلاف
    h+='<section class="ocover"><div class="oc-top"><img src="/assets/img/logo-white.png?v=4" alt="AQUASERV EGYPT"><div class="oc-tag">WATER TREATMENT &amp; BOILER SOLUTIONS</div></div>'+
       '<div class="oc-mid"><div class="oc-kind">'+DOC+' '+(isReport?'':'مبدئي')+'</div><h1>'+E(sp.title)+'</h1><p class="oc-sys">'+E(sysName)+'</p>'+
       '<div class="oc-for"><small>مقدم إلى</small><b>'+client+'</b>'+(c.project?'<span>المشروع: '+E(c.project)+'</span>':'')+'</div></div>'+
       '<table class="oc-ctl"><tr><td>رقم '+(isReport?'التقرير':'العرض')+'</td><td dir="ltr">'+E(c.no)+'</td><td>المراجعة</td><td dir="ltr">Rev. 0</td></tr><tr><td>التاريخ</td><td>'+dstr(today)+'</td><td>'+(isReport?'الحالة':'صلاحية العرض')+'</td><td>'+(isReport?'نهائي':'حتى '+dstr(valid))+'</td></tr></table>'+
       '<div class="oc-foot">اكوا سيرف ايجيبت للتوريدات والمقاولات · '+WEB+' · '+PHONE+'</div></section>';
    // المحتوى بهيدر متكرر
    var body='';
    body+='<div class="oletter"><p><b>السادة/ '+client+'</b>'+(c.att&&c.company?'<br>عناية: '+att:'')+'</p><p>تحية طيبة وبعد،</p>'+
      '<p>بالإشارة إلى طلبكم، يسعدنا في <b>اكواسيرف إيجيبت</b> أن نقدم لكم '+(isReport?'هذا التقرير الفني الخاص ب':'عرضنا الفني المبدئي لتوريد وتركيب وتشغيل ')+'<b>'+E(sp.title)+'</b> ('+E(sysName)+')، وذلك على أساس البيانات الموضحة في بند أساس التصميم ووفق معايير التصميم المرجعية GLEGG Water Conditioning.</p>'+
      (isReport?'':'<p>العرض المالي يتم إرساله بشكل منفصل بعد مراجعة تحليل المياه وتأكيد نطاق التوريد مع فريقكم الفني.</p>')+
      '<p>اكواسيرف إيجيبت شركة مصرية متخصصة في تصميم وتنفيذ محطات معالجة المياه الصناعية وتحلية المياه ومعالجة الصرف الصناعي، وتصنيع كيماويات معالجة المياه والغلايات، ونقدم خدماتنا من تحليل المياه وحتى التشغيل والصيانة.</p>'+
      '<p>وتفضلوا بقبول فائق الاحترام،</p></div>';
    body+=H("ملخص "+DOC,'<div class="okpi">'+kpi+'</div>');
    body+=H("الغرض من النظام")+'<p>'+E(sp.purpose)+'</p>';
    body+=H("أساس التصميم",tbl(["البند","القيمة","الوحدة"],t.ins.map(function(r){return [E(r[0]),'<b dir="auto">'+E(r[1])+'</b>',E(r[2])]})))+(c.source?'<p class="mini">مصدر المياه حسب العميل: <b>'+E(c.source)+'</b></p>':'');
    body+=H(isReport?"طريقة الحساب":"وصف النظام وطريقة التشغيل")+'<ol class="ol">'+sp.process.map(function(x){return '<li>'+E(x)+'</li>'}).join("")+'</ol>';
    var okN=/مطابق/.test(t.note);
    body+=H(isReport?"النتائج":"الحسابات الهندسية",tbl(["البند","القيمة","الوحدة"],t.outs.map(function(r){return [E(r[0]),'<b dir="auto">'+E(r[1])+'</b>',E(r[2])]}))+
      (t.note?'<div class="ocheck'+(okN||isReport?'':' warnc')+'"><b>'+(isReport?'الخلاصة:':(okN?'التحقق من معايير التصميم:':'ملاحظات تصميمية للمراجعة:'))+'</b> '+E(t.note)+'</div>':''));
    if(t.extra) body+='<div class="obreak"></div>'+H("المواصفات الفنية للمعدات")+'<div class="oextra">'+t.extra+'</div>';
    if(isReport){
      body+=H("التوصيات")+'<ul class="ol">'+sp.reco(st).map(function(x){return '<li>'+E(x)+'</li>'}).join("")+'</ul>';
    } else {
      var sc=sp.scope(st);
      body+=H("نطاق التوريد",tbl(["#","البند","المواصفات","الكمية"],sc.map(function(r,i){return [i+1,'<b>'+E(r[0])+'</b>',E(r[1]),'<b dir="auto">'+E(r[2])+'</b>']})));
      body+=H("خارج نطاق التوريد")+'<ul class="ol">'+sp.excl.concat(COMMON_EXCL).map(function(x){return '<li>'+E(x)+'</li>'}).join("")+'</ul>';
      body+=H("المطلوب من العميل")+'<ul class="ol">'+COMMON_NEED.map(function(x){return '<li>'+E(x)+'</li>'}).join("")+'</ul>';
      body+=H("الضمان والشروط العامة")+'<ul class="ol"><li>ضمان 12 شهر من تاريخ التشغيل أو 18 شهر من تاريخ التوريد أيهما أقرب، ضد عيوب الصناعة والتركيب.</li><li>الأغشية والريزن والميديا والأجهزة المستوردة تخضع لضمان المصنّع الأصلي.</li><li>مدة التوريد وشروط الدفع تُحدد في العرض المالي.</li><li>صلاحية العرض الفني '+(+c.validity||30)+' يوم من تاريخه.</li><li>التصميم مبدئي ومبني على البيانات المدخلة، ويتم اعتماده نهائياً بعد مراجعة تحليل المياه الكامل وزيارة الموقع إن لزم.</li><li>دعم فني وزيارات متابعة بعد التشغيل، وتوريد قطع الغيار والكيماويات من اكواسيرف.</li></ul>';
    }
    if(c.notes) body+=H("ملاحظات")+'<p style="white-space:pre-line">'+E(c.notes)+'</p>';
    body+='<div class="osign"><div><small>'+(isReport?'أعدّ التقرير':'مقدم العرض')+'</small><b>'+E(c.by||"إدارة الدعم الفني والتصميمات الهندسية")+'</b><span>اكوا سيرف ايجيبت للتوريدات والمقاولات</span></div><div><small>للتواصل</small><b dir="ltr">'+PHONE+'</b><span dir="ltr">'+MAIL+'</span><span dir="ltr">'+WEB+'</span></div><div class="ostamp">ختم الشركة</div></div>';
    body+='<p class="odisc">هذا المستند تم إعداده باستخدام أدوات التصميم الهندسي لدى اكواسيرف إيجيبت على أساس البيانات المقدمة، والقيم استرشادية لحين اعتماد التصميم النهائي. جميع الحقوق محفوظة © '+today.getFullYear()+' AQUASERV EGYPT.</p>';
    h+='<table class="opage"><thead><tr><td><div class="ohead"><img src="/assets/img/logo.png?v=4" alt=""><div><b>'+DOC+' — '+E(sp.title)+'</b><span dir="ltr">'+E(c.no)+' · Rev. 0</span></div></div></td></tr></thead>'+
       '<tfoot><tr><td><div class="ofoot">AQUASERV EGYPT · '+E(sp.title)+' · '+DOC+' · <span dir="ltr">'+E(c.no)+'</span> · '+WEB+' · '+PHONE+'</div></td></tr></tfoot><tbody><tr><td>'+body+'</td></tr></tbody></table>';
    return h;
  }

  /* ---------- المعاينة والطباعة ---------- */
  function show(c,t){
    var old=document.getElementById("aq-offer"); if(old) old.remove();
    var w=document.createElement("div"); w.id="aq-offer"; w.setAttribute("dir","rtl");
    w.innerHTML='<div class="obar"><b>'+DOC+' جاهز — '+E(c.no)+'</b><span>اضغط "حفظ PDF" واختار <b>Save as PDF / حفظ كـ PDF</b> من نافذة الطباعة</span><button type="button" class="btn" data-a="print">حفظ PDF / طباعة</button><button type="button" class="btn ghost-d" data-a="close">إغلاق</button></div><div class="odoc">'+build(c,t)+'</div>';
    document.body.appendChild(w); document.documentElement.classList.add("aq-offer-open");
    var oldTitle=document.title;
    w.querySelector('[data-a=print]').onclick=function(){document.title=c.no+" - "+sp.title+" - AQUASERV EGYPT";setTimeout(function(){window.print();document.title=oldTitle},50)};
    w.querySelector('[data-a=close]').onclick=function(){w.remove();document.documentElement.classList.remove("aq-offer-open")};
    w.scrollTop=0;
  }

  /* ---------- نموذج بيانات العميل ---------- */
  var saved={}; try{saved=JSON.parse(ls("aq_client")||"{}")}catch(e){}
  function field(k,l,ty,req,ph,extra){return '<label class="of'+(extra||"")+'"><span>'+l+(req?' <i>*</i>':'')+'</span>'+(ty==="area"?'<textarea name="'+k+'" rows="3" placeholder="'+(ph||"")+'">'+E(saved[k]||"")+'</textarea>':ty==="src"?'<select name="'+k+'"><option value="">— اختار —</option>'+["بئر","شبكة مياه","نيل / مياه سطحية","مياه بحر","صرف معالج","أخرى"].map(function(o){return '<option'+(saved[k]===o?' selected':'')+'>'+o+'</option>'}).join("")+'</select>':'<input name="'+k+'" type="'+ty+'" '+(req?'required ':'')+'value="'+E(saved[k]||"")+'" placeholder="'+(ph||"")+'"'+(ty==="tel"||ty==="email"?' dir="ltr"':'')+'>')+'</label>'}
  function openForm(){
    var t=readTool(); if(!t){alert("راجع المدخلات الأول: لازم كل القيم تكون أرقام موجبة.");return}
    var pro=isPro(), m=document.createElement("div"); m.className="omodal"; m.setAttribute("dir","rtl");
    m.innerHTML='<form class="obox"><button type="button" class="ox" aria-label="إغلاق">×</button><h3>'+(pro?'عرض فني — وضع المهندس':'احصل على '+DOC+' PDF مجاناً')+'</h3>'+
      '<p class="mini">'+(pro?'البيانات دي هتظهر في العرض كما هي.':(isReport?'هنجهزلك تقرير فني منسق باسم شركتك من نتائج الحاسبة.':'هنجهزلك عرض فني احترافي باسم شركتك من نتائج الحاسبة: أساس التصميم، الحسابات، مواصفات المعدات، ونطاق التوريد. العرض المالي بيتبعت منفصل بعد مراجعة مهندسينا.'))+'</p><div class="ofg">'+
      field("name","الاسم","text",!pro)+field("company","الشركة / المصنع","text",true)+
      (pro?field("att","عناية (Attention)","text",false):"")+
      field("phone","موبايل / واتساب","tel",!pro,"01xxxxxxxxx")+field("email","البريد الإلكتروني","email",false)+
      field("project","اسم المشروع / الموقع","text",false)+field("source","مصدر المياه","src",false)+
      (pro?field("no","رقم العرض","text",true,""," w2")+field("validity","صلاحية العرض (يوم)","number",true)+field("by","مقدم العرض","text",true)+field("notes","ملاحظات إضافية","area",false,""," full"):"")+
      '</div><button type="submit" class="btn" style="width:100%;justify-content:center;margin-top:8px">جهّز '+DOC+'</button>'+
      (pro?'':'<p class="mini" style="margin-top:10px">بياناتك بتوصل لفريق اكواسيرف فقط عشان نتابع معاك، ومش بنشاركها مع أي حد.</p>')+'</form>';
    document.body.appendChild(m);
    var f=m.querySelector("form");
    if(pro){f.no.value=offerNo(); if(!f.validity.value)f.validity.value=30; if(!f.by.value)f.by.value="م. أحمد همام — مدير الدعم الفني والتصميمات الهندسية"}
    m.querySelector(".ox").onclick=function(){m.remove()};
    m.addEventListener("click",function(e){if(e.target===m)m.remove()});
    f.onsubmit=function(e){e.preventDefault();
      var c={}; ["name","company","att","phone","email","project","source","no","validity","by","notes"].forEach(function(k){if(f[k])c[k]=f[k].value.trim()});
      if(!pro&&!/^[+0-9\s-]{8,}$/.test(c.phone||"")){alert("اكتب رقم موبايل صحيح");return}
      c.no=c.no||offerNo(); c.validity=c.validity||30;
      var keep={}; ["name","company","phone","email","project","source"].forEach(function(k){keep[k]=c[k]||""}); if(pro){keep.by=c.by}
      ls("aq_client",JSON.stringify(keep));
      try{var p=new URLSearchParams({no:c.no,tool:slug,title:sp.title,sys:sp.sys(t.st),name:c.name||"",company:c.company||"",phone:c.phone||"",email:c.email||"",project:c.project||"",source:c.source||"",pro:pro?"1":"0",page:location.pathname});
        fetch(HOOK,{method:"POST",mode:"no-cors",keepalive:true,body:p});}catch(err){}
      m.remove(); show(c,t);
    };
    setTimeout(function(){var x=f.querySelector("input");if(x)x.focus()},50);
  }

  /* ---------- الزرار ---------- */
  var out=box.querySelector(".tool-out"), b=document.createElement("div"); b.className="octa";
  b.innerHTML='<button type="button" class="btn ocbtn">📄 '+(isReport?'حمّل التقرير الفني PDF':'اطلب العرض الفني PDF')+'</button><small>'+(isReport?'تقرير منسق باسم شركتك':'عرض فني احترافي باسم شركتك — بدون أسعار')+'</small>';
  out.appendChild(b); b.querySelector("button").onclick=openForm;
  function markPro(){var s=b.querySelector("small");if(s)s.innerHTML='<b style="color:var(--orange)">وضع المهندس مفعّل</b> — <a href="#" class="oout">خروج</a>';var o=b.querySelector(".oout");if(o)o.onclick=function(e){e.preventDefault();ls("aq_pro","0");location.reload()}}
  if(isPro()) markPro();
})();
