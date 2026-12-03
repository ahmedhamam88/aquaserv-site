(function(){
  var L10=Math.log10, PI=Math.PI, VZ;
  function dia(a){return Math.sqrt(4*a/PI)*1000}
  function area(dmm){return PI*Math.pow(dmm/1000,2)/4}

  /* ===== كتالوج استرشادي: فيزلات FRP، فيزلات صلب، رؤوس تحكم، أقطار المحابس ===== */
  // [القطر بوصة, الارتفاع بوصة]
  var FRP=[[10,54],[12,52],[13,54],[14,65],[16,65],[18,65],[21,62],[24,72],[30,72],[36,72],[42,72],[48,72],[63,86]];
  var STEEL=[500,600,700,800,900,1000,1200,1400,1600,1800,2000,2200,2400,2500,2800,3000,3200,3500];
  // رؤوس التحكم: المقاس، أقصى تصرف م³/س، أقصى قطر فيزل بالبوصة، فتحة الفيزل
  var HEADS=[{s:'3/4"',q:2,d:14,t:'2.5"-8NPSM'},{s:'1"',q:4.5,d:24,t:'2.5"-8NPSM'},{s:'1.5"',q:10,d:36,t:'4"-8UN'},{s:'2"',q:20,d:48,t:'4"-8UN'},{s:'3"',q:40,d:63,t:'فلانشة 6"'}];
  // جداول GLEGG للغسيل العكسي حسب درجة الحرارة (gpm/ft2) لكل مدى 10°F بداية من 32°F
  var BW_IX=[4,4.5,5,6,7,7.5,8,8.5,9], BW_MMF=[9.5,11.8,14.2,16.0,18.5,20.7,22.9,25.0], BW_GAC=[7.2,8.4,9.7,11.0,12.8,14.3,16.0,17.8];
  function bwRate(tbl,tc){var f=tc*9/5+32, k=f<40?0:Math.floor((f-40)/10)+1; k=Math.max(0,Math.min(tbl.length-1,k)); return tbl[k]*2.4448}
  var GPM=2.4448; // 1 gpm/ft2 = 2.4448 م/س
  var DN=[15,20,25,32,40,50,65,80,100,125,150,200,250,300,350,400,450,500];

  // ===== رؤوس التحكم من كتالوجات المصنّعين (references/catalogs) =====
  // q تصرف تشغيل، bw غسيل عكسي (م³/س)، s/f مدى قطر فيزل السوفتنر/الفلتر بالبوصة، a: 1 أوتوماتيك 0 يدوي
  var HDB=[
   {b:"Clack",m:"WS1",a:1,q:6.1,bw:6.1,s:[6,21],f:[6,21],t:'2.5"-8NPSM'},
   {b:"Clack",m:"WS1.25",a:1,q:7.7,bw:7.3,s:[6,21],f:[6,16],t:'2.5"-8NPSM'},
   {b:"Clack",m:"WS1.5P",a:1,q:13.6,bw:9.8,s:[12,24],f:[12,24],t:'4"-8UN'},
   {b:"Clack",m:"WS1.5",a:1,q:15.9,bw:11.8,s:[12,24],f:[12,30],t:'4"-8UN'},
   {b:"Clack",m:"WS2P",a:1,q:21.6,bw:19.3,s:[12,48],f:[12,36],t:'4"-8UN'},
   {b:"Clack",m:"WS2",a:1,q:26.1,bw:18.2,s:[12,48],f:[12,36],t:'4"-8UN'},
   {b:"Clack",m:"WS2QC",a:1,q:28.4,bw:19.3,s:[12,48],f:[12,36],t:'QC / 4"-8UN / فلانشة 6"'},
   {b:"Clack",m:"WS2HF",a:1,q:37,bw:39,s:[18,63],f:[18,54],t:'QC / 4"-8UN / فلانشة 6" / جانبي'},
   {b:"Clack",m:"WS3",a:1,q:56.8,bw:50,s:[18,96],f:[18,63],t:'فلانشة 6" / جانبي'},
   {b:"Fleck",m:"5600SXT",a:1,q:4.5,bw:1.6,s:[6,12],f:null,t:"راجع النشرة"},
   {b:"Fleck",m:"5800",a:1,q:4.7,bw:3.8,s:[6,16],f:[8,16],t:"راجع النشرة"},
   {b:"Fleck",m:"2750",a:1,q:5.9,bw:5.6,s:[10,24],f:[10,21],t:"راجع النشرة"},
   {b:"Fleck",m:"9500",a:1,q:8.4,bw:3.3,s:[10,24],f:null,t:"راجع النشرة"},
   {b:"Fleck",m:"2850",a:1,q:11.6,bw:11.1,s:[10,30],f:[10,24],t:"راجع النشرة"},
   {b:"Fleck",m:"3150",a:1,q:22,bw:24,s:[24,60],f:[24,42],t:"راجع النشرة"},
   {b:"Fleck",m:"2910",a:1,q:24,bw:7.9,s:[14,36],f:[14,24],t:"راجع النشرة"},
   {b:"Fleck",m:"3900",a:1,q:57,bw:24,s:[30,60],f:[24,42],t:"راجع النشرة"},
   {b:"Autotrol",m:"255",a:1,q:3.5,bw:1.4,s:[6,14],f:[6,10],t:"—"},
   {b:"Autotrol",m:"Performa 263/268",a:1,q:5.7,bw:4.5,s:[6,14],f:[6,24],t:"—"},
   {b:"Autotrol",m:"Performa CV 278",a:1,q:5.7,bw:4.5,s:[6,21],f:[6,24],t:"—"},
   {b:"Autotrol",m:"Magnum",a:1,q:17.3,bw:20.2,s:[6,42],f:[14,36],t:'4"-8UN'},
   {b:"Runxin",m:"F65 (63502/63602)",a:1,q:2,s:[6,10],f:null,t:'2.5"-8NPSM'},
   {b:"Runxin",m:"F63 (63504/63604)",a:1,q:4,s:[6,14],f:null,t:'2.5"-8NPSM'},
   {b:"Runxin",m:"F130A3",a:1,q:5,s:[7,22],f:null,t:'2.5"-8NPSM'},
   {b:"Runxin",m:"F133 (63508/63608)",a:1,q:8,s:[16,18],f:null,t:'4"-8UN'},
   {b:"Runxin",m:"N74 (63510/63610)",a:1,q:10,s:[20,21],f:null,t:'4"-8UN'},
   {b:"Runxin",m:"F99A (63515/63615)",a:1,q:15,s:[30,30],f:null,t:'4"-8UN'},
   {b:"Runxin",m:"N77A (63518/63618)",a:1,q:18,s:[30,36],f:null,t:'4"-8UN'},
   {b:"Runxin",m:"F95A (63520/63620)",a:1,q:21.6,s:[36,40],f:null,t:"جانبي"},
   {b:"Runxin",m:"F112A (63540B/63640B)",a:1,q:40,s:[40,48],f:null,t:"جانبي DN65"},
   {b:"Runxin",m:"F96A (63550/63650)",a:1,q:50,s:[60,63],f:null,t:"جانبي DN80"},
   {b:"Runxin",m:"F71 (53502/53602)",a:1,q:2,s:null,f:[6,10],t:'2.5"-8NPSM'},
   {b:"Runxin",m:"F67 (53504/53604)",a:1,q:4,s:null,f:[6,14],t:'2.5"-8NPSM'},
   {b:"Runxin",m:"F134 (53508/53608)",a:1,q:8,s:null,f:[16,18],t:'4"-8UN'},
   {b:"Runxin",m:"N75B (53510B/53610B)",a:1,q:10,s:null,f:[6,21],t:'4"-8UN'},
   {b:"Runxin",m:"F99B (53515/53615)",a:1,q:15,s:null,f:[20,30],t:'4"-8UN'},
   {b:"Runxin",m:"N77B (53518)",a:1,q:18,s:null,f:[30,36],t:'4"-8UN'},
   {b:"Runxin",m:"F95B (53520/53620)",a:1,q:21.6,s:null,f:[30,36],t:"جانبي"},
   {b:"Runxin",m:"F112B (53540B/53640B)",a:1,q:40,s:null,f:[36,48],t:"جانبي DN65"},
   {b:"Runxin",m:"F96B (53550/53650)",a:1,q:50,s:null,f:[36,48],t:"جانبي DN80"},
   {b:"Runxin",m:"F64B (61202)",a:0,q:2,s:[6,12],f:null,t:'2.5"-8NPSM'},
   {b:"Runxin",m:"F64A (61204)",a:0,q:4.5,s:[6,16],f:null,t:'2.5"-8NPSM'},
   {b:"Runxin",m:"N64F (61206)",a:0,q:8,s:[6,21],f:null,t:'4"-8UN'},
   {b:"Runxin",m:"N64D (61210)",a:0,q:10,s:[6,21],f:null,t:'4"-8UN'},
   {b:"Runxin",m:"F77AS (61215)",a:0,q:15,s:[30,36],f:null,t:'4"-8UN'},
   {b:"Runxin",m:"F112AS (61240B)",a:0,q:40,s:[40,48],f:null,t:"جانبي DN65"},
   {b:"Runxin",m:"F56E (51202)",a:0,q:2,s:null,f:[6,10],t:'2.5"-8NPSM'},
   {b:"Runxin",m:"F56A (51204)",a:0,q:4,s:null,f:[6,12],t:'2.5"-8NPSM'},
   {b:"Runxin",m:"F56F (51206)",a:0,q:6,s:null,f:[6,14],t:'2.5"-8NPSM'},
   {b:"Runxin",m:"F56L (51208)",a:0,q:8,s:null,f:[10,24],t:'4"-8UN'},
   {b:"Runxin",m:"N56D (51210)",a:0,q:10,s:null,f:[10,24],t:'4"-8UN'},
   {b:"Runxin",m:"F77BS (51215)",a:0,q:15,s:null,f:[30,36],t:'4"-8UN'},
   {b:"Runxin",m:"F112BS (51240B)",a:0,q:40,s:null,f:[36,48],t:"جانبي DN65"}
  ];
  var BRANDS=["Clack","Fleck","Autotrol","Runxin"];
  // أصغر رأس من الماركة يستحمل تصرف التشغيل والغسيل ويناسب قطر الفيزل
  function pickHead(brand,auto,soft,qs,qbw,inch){
    var c=HDB.filter(function(h){var r=soft?h.s:h.f;return h.b===brand&&h.a===(auto?1:0)&&r&&inch>=r[0]-0.01&&inch<=r[1]+0.01&&h.q>=qs&&(h.bw||h.q)>=qbw});
    c.sort(function(x,y){return x.q-y.q}); return c[0]||null;
  }
  // اختيار الفيزل: أصغر فيزل مساحته ≥ aMin وارتفاعه يكفي الطبقات + التمدد
  function pickVessel(aMin, vol, fixedDepth, fb, sup, opt){
    // vol: حجم الطبقة الفعالة المحسوبة م³، fixedDepth: طبقات فعالة ثابتة العمق م، fb: الارتفاع الحر (على الطبقة الفعالة)، sup: طبقات الدعم م
    // opt.maxRatio: أقصى نسبة مساحة الفيزل للمساحة المطلوبة (عشان السرعة متقلش زيادة) — opt.minAct: أقل عمق للطبقة الفعالة
    sup=sup||0; opt=opt||{};
    for(var k=0;k<FRP.length;k++){
      var dmm=FRP[k][0]*25.4, A=area(dmm), act=vol/A+fixedDepth, use=FRP[k][1]*0.0254*0.9;
      if(A<aMin || (opt.maxRatio&&aMin>0&&A>aMin*opt.maxRatio) || (opt.minAct&&act<opt.minAct) || act*(1+fb)+sup>use) continue;
      return {kind:"FRP",name:"فيزل FRP مقاس "+String(FRP[k][0])+String(FRP[k][1])+' ⁦('+FRP[k][0]+'" × '+FRP[k][1]+'")⁩',inch:FRP[k][0],dmm:dmm,A:A,act:act,depth:act+sup,h:FRP[k][1]*25.4};
    }
    var ok=[];
    for(var j=0;j<STEEL.length;j++){
      var A2=area(STEEL[j]), a2=vol/A2+fixedDepth;
      if(A2<aMin || (opt.minAct&&a2<opt.minAct)) continue;
      ok.push({d:STEEL[j],A:A2,a:a2});
    }
    var p=ok.length?(opt.minAct?ok[ok.length-1]:ok[0]):null;
    if(!p){var D=Math.max(Math.ceil(dia(aMin)/100)*100,500); p={d:D,A:area(D),a:vol/area(D)+fixedDepth}}
    var h=Math.max(1500,Math.ceil((p.a*(1+fb)+sup+0.35)*10)*100);
    return {kind:"STEEL",name:"فيزل صلب مبطن Ø"+p.d+" × "+h+" مم (جانب مستقيم)",inch:p.d/25.4,dmm:p.d,A:p.A,act:p.a,depth:p.a+sup,h:h};
  }
  // طبقات الدعم الثابتة للفلاتر (من تحت لفوق)
  var SUPPORT=[{n:"زلط",s:"10–20 مم",d:0.15,rho:1.7,c:"#6b6f76"},{n:"زلط",s:"6–10 مم",d:0.10,rho:1.7,c:"#868b92"},{n:"زلط",s:"3–6 مم",d:0.10,rho:1.7,c:"#a3a7ad"},{n:"زلط",s:"2–4 مم",d:0.10,rho:1.7,c:"#bfc2c6"}];
  var SUP_D=0.45;
  function layersTable(A, L, bag){
    var tot=0, rows=L.map(function(l){var kg=A*l.d*l.rho*1000; tot+=kg; return '<tr><td><span class="sw" style="background:'+l.c+'"></span>'+l.n+'</td><td>⁦'+l.s+'⁩</td><td>'+fmt(l.d*100)+'</td><td>'+fmt(A*l.d)+'</td><td><b>'+fmt(kg)+'</b></td><td>'+Math.ceil(kg/bag)+'</td></tr>'}).reverse().join("");
    return {tot:tot, html:'<table><thead><tr><th>الطبقة (من فوق لتحت)</th><th>المقاس</th><th>العمق سم</th><th>الحجم م³</th><th>الوزن كجم</th><th>شكاير '+bag+' كجم</th></tr></thead><tbody>'+rows+'<tr><td colspan="4"><b>الإجمالي لكل فيزل</b></td><td><b>'+fmt(tot)+'</b></td><td></td></tr></tbody></table>'};
  }
  // رسم قطاع الفيزل وتوزيع الطبقات
  function drawVessel(vs, L, fbLabel){
    var Hm=vs.h/1000, W=200, x0=140, top=46, Hpx=400, sc=Hpx/Hm, dome=28, y=top+Hpx, out=[], labs=[], cum=0;
    out.push('<svg viewBox="0 0 720 '+(top+Hpx+dome+44)+'" class="vsl" xmlns="http://www.w3.org/2000/svg" font-family="Cairo,Tajawal,sans-serif">');
    out.push('<rect x="'+x0+'" y="'+top+'" width="'+W+'" height="'+Hpx+'" fill="#e8f4fa"/>');
    L.forEach(function(l){var h=l.d*sc; y-=h; cum+=l.d;
      out.push('<rect x="'+x0+'" y="'+y.toFixed(1)+'" width="'+W+'" height="'+h.toFixed(1)+'" fill="'+l.c+'" stroke="#fff" stroke-width=".8"/>');
      out.push('<text x="'+(x0-8)+'" y="'+(y+4).toFixed(1)+'" font-size="11" fill="#5b6b7a" text-anchor="end">'+fmt(cum*100)+' سم</text>');
      labs.push({ly:y+h/2,t:l.n+' '+l.s+' — '+fmt(l.d*100)+' سم — '+fmt(l.kg)+' كجم'});});
    // توزيع الليبلز عشان متتداخلش
    var prev=1e9; labs.forEach(function(o){o.ty=Math.min(o.ly,prev-19); prev=o.ty});
    labs.forEach(function(o){var xe=x0+W+60;
      out.push('<polyline points="'+(x0+W-6)+','+o.ly.toFixed(1)+' '+(x0+W+30)+','+o.ly.toFixed(1)+' '+(xe-6)+','+o.ty.toFixed(1)+'" fill="none" stroke="#5b6b7a" stroke-width=".9"/><circle cx="'+(x0+W-6)+'" cy="'+o.ly.toFixed(1)+'" r="2.2" fill="#0a2540"/>');
      out.push('<text x="'+xe+'" y="'+(o.ty+4).toFixed(1)+'" font-size="12.5" fill="#0a2540" style="direction:rtl;unicode-bidi:embed" text-anchor="end">'+o.t+'</text>');});
    out.push('<text x="'+(x0+W/2)+'" y="'+((top+y)/2+4).toFixed(1)+'" font-size="12.5" fill="#0b5c7a" text-anchor="middle" style="direction:rtl">'+fbLabel+'</text>');
    out.push('<path d="M'+x0+' '+top+' Q'+(x0+W/2)+' '+(top-dome*2)+' '+(x0+W)+' '+top+'" fill="none" stroke="#0a2540" stroke-width="2.5"/>');
    out.push('<path d="M'+x0+' '+(top+Hpx)+' Q'+(x0+W/2)+' '+(top+Hpx+dome*2)+' '+(x0+W)+' '+(top+Hpx)+'" fill="none" stroke="#0a2540" stroke-width="2.5"/>');
    out.push('<rect x="'+x0+'" y="'+top+'" width="'+W+'" height="'+Hpx+'" fill="none" stroke="#0a2540" stroke-width="2.5"/>');
    out.push('<line x1="'+(x0+W/2)+'" y1="'+(top-dome)+'" x2="'+(x0+W/2)+'" y2="'+(top+Hpx-6)+'" stroke="#fff" stroke-width="3" stroke-dasharray="6 4" opacity=".7"/>');
    out.push('<rect x="'+(x0+W/2-22)+'" y="'+(top-dome-16)+'" width="44" height="16" rx="3" fill="#f28c28"/>');
    out.push('<text x="'+(x0+W/2)+'" y="'+(top+Hpx+dome+34)+'" font-size="13.5" fill="#0a2540" text-anchor="middle" font-weight="700">Ø'+fmt(vs.dmm)+' × '+fmt(vs.h)+' mm</text>');
    out.push('<line x1="'+(x0-62)+'" y1="'+top+'" x2="'+(x0-62)+'" y2="'+(top+Hpx)+'" stroke="#5b6b7a" stroke-width="1"/><line x1="'+(x0-68)+'" y1="'+top+'" x2="'+(x0-56)+'" y2="'+top+'" stroke="#5b6b7a"/><line x1="'+(x0-68)+'" y1="'+(top+Hpx)+'" x2="'+(x0-56)+'" y2="'+(top+Hpx)+'" stroke="#5b6b7a"/><text x="'+(x0-70)+'" y="'+(top+Hpx/2)+'" font-size="12" fill="#5b6b7a" text-anchor="end">'+fmt(vs.h)+' mm</text>');
    out.push('</svg>');
    return '<h3>رسم توزيع الميديا داخل الفيزل</h3><div class="vsl-wrap">'+out.join("")+'</div><p class="mini">الرسم بمقياس رسم تقريبي على ارتفاع الفيزل. الأعماق من القاع (فوق شبكة التجميع/النوزلز).</p>';
  }
  var GR={"زلط|10–20 مم":15,"زلط|6–10 مم":10,"زلط|3–6 مم":6.5,"زلط|2–4 مم":4.5,"جارنت":1.6,"رمل سيليكا":2,"أنثراسيت":3.2,"كربون نشط محبب":2.8,"ريزن كاتيوني":2.6,"رمل دعم":2.4};
  function viz(vs,L,fb,c,auto){
    return {html:'<div class="viz"><div><h3>الرسم الثلاثي الأبعاد</h3><div class="v3d"></div></div><div>'+drawVessel(vs,L,fb)+'</div></div>',
      data:{D:vs.dmm/1000,H:vs.h/1000,kind:vs.kind,fbLabel:fb,ctl:c.kind,auto:auto,ctlLabel:c.label.replace(/[⁦⁩]/g,""),layers:L.map(function(l){var g=GR[l.n+"|"+l.s]||GR[l.n]||3;return {d:l.d,c:l.c,g:g,gl:/أنثراسيت|ريزن/.test(l.n),v:/زلط/.test(l.n)?0.55:0.35,label:l.n+" "+l.s+" — "+fmt(l.d*100)+" سم — "+fmt(l.kg)+" كجم"}})}};
  }
  function pickDN(q,v){ // q م³/س ، v م/ث
    var dReq=Math.sqrt(4*q/3600/(PI*v))*1000;
    for(var k=0;k<DN.length;k++) if(DN[k]>=dReq) return DN[k];
    return DN[DN.length-1];
  }
  function inchOf(dn){return {15:'1/2"',20:'3/4"',25:'1"',32:'1.25"',40:'1.5"',50:'2"',65:'2.5"',80:'3"',100:'4"',125:'5"',150:'6"',200:'8"',250:'10"',300:'12"',350:'14"',400:'16"',450:'18"',500:'20"'}[dn]||""}

  // رأس التحكم أو جدول المحابس
  function control(ctl, vs, qs, qbw, nTot, softener, vv, brand){
    var html="", head=null, auto=(ctl==="head_auto"||ctl==="valves_auto");
    if(ctl==="head_auto"||ctl==="head_manual"){
      var inch=vs.dmm/25.4, list=(brand&&brand!=="all")?[brand]:BRANDS, rows=[], first=null;
      list.forEach(function(b){var h=pickHead(b,auto,softener,qs,qbw,inch); if(h&&!first)first=h; rows.push([b,h])});
      if(first){
        html+='<h3>رأس التحكم '+(auto?"الأوتوماتيك":"اليدوي")+' من الكتالوجات</h3><table><thead><tr><th>الماركة</th><th>الموديل</th><th>تشغيل م³/س</th><th>غسيل م³/س</th><th>مدى الفيزل</th><th>القاعدة</th></tr></thead><tbody>'+
          rows.map(function(r){var h=r[1];if(!h)return '<tr><td>'+r[0]+'</td><td colspan="5" style="color:var(--muted)">'+(!auto&&r[0]!=="Runxin"?"مفيش رؤوس يدوي في الكتالوج":"مفيش موديل مناسب للتصرف أو قطر الفيزل")+'</td></tr>';
            var rg=softener?h.s:h.f;return '<tr><td>'+r[0]+'</td><td><b>\u2066'+h.m+'\u2069</b></td><td>'+h.q+'</td><td>'+(h.bw?h.bw:'≈ '+h.q+' *')+'</td><td>\u2066'+rg[0]+'"–'+rg[1]+'"\u2069</td><td>\u2066'+h.t+'\u2069</td></tr>'}).join("")+
          '</tbody></table><p class="mini">المطلوب لكل فيزل: تشغيل '+fmt(qs)+' م³/س — غسيل عكسي '+fmt(qbw)+' م³/س — قطر الفيزل '+fmt(inch)+'". عدد الرؤوس: '+nTot+'. البيانات من كتالوجات Clack وFleck وAutotrol وRunxin (فولدر references/catalogs). * Runxin بيدّي تصرف واحد للرأس، فاعتبرناه للتشغيل والغسيل. راجع الكتالوج قبل الطلب.</p>';
        return {kind:"head",html:html,label:(list.length===1?first.b+" ":"")+"\u2066"+first.m+"\u2069"+(list.length>1?" ("+first.b+")":"")};
      }
      html+='<p class="warn">مفيش رأس تحكم '+(auto?"أوتوماتيك":"يدوي")+' في الكتالوجات'+((brand&&brand!=="all")?' من '+brand:'')+' يستحمل تشغيل '+fmt(qs)+' م³/س وغسيل '+fmt(qbw)+' م³/س على فيزل '+fmt(inch)+'"، فالأنسب مجموعة محابس. الجدول تحت محسوب على محابس '+(auto?"أوتوماتيك":"يدوي")+'.</p>';
    }
    var dS=pickDN(qs,vv), dB=pickDN(qbw,vv);
    function vt(dn){return dn<=50?(auto?"بلف كورة بمحرك/بنيوماتيك":"بلف كورة يدوي"):(auto?"فراشة بنيوماتيك":(dn>=200?"فراشة يدوي بجير":"فراشة يدوي بذراع"))}
    var rows=[["1","دخول المياه (تشغيل)",dS,qs],["2","خروج المياه المعالجة",dS,qs],["3","دخول الغسيل العكسي",dB,qbw],["4","خروج الغسيل العكسي للصرف",dB,qbw],["5","شطف للصرف (Rinse)",dS,qs]];
    if(softener) rows.push(["6","سحب الملح (Brine)",pickDN(Math.max(qs*0.08,0.3),1),null]);
    html+='<h3>جدول المحابس لكل فيزل ('+(auto?"أوتوماتيك":"يدوي")+')</h3><table><thead><tr><th>#</th><th>المحبس</th><th>القطر</th><th>التصرف م³/س</th><th>النوع</th></tr></thead><tbody>'+
      rows.map(function(r){return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td><b>DN'+r[2]+'</b> \u2066('+inchOf(r[2])+')\u2069</td><td>'+(r[3]==null?"—":fmt(r[3]))+'</td><td>'+vt(r[2])+'</td></tr>'}).join("")+
      '</tbody></table><p class="mini">العدد الكلي = '+rows.length+' × '+nTot+' فيزل = '+(rows.length*nTot)+' محبس. الأقطار محسوبة على سرعة '+vv+' م/ث في المواسير.'+(auto?' المحابس الأوتوماتيك محتاجة كمبروسر هوا جاف، صندوق سولينويد، ولوحة PLC بتسلسل الغسيل.':'')+'</p>';
    return {kind:"valves",html:html,label:"محابس "+(auto?"أوتوماتيك":"يدوي")+" DN"+dS+"/DN"+dB};
  }
  function vesselTable(vs, extra){
    return '<h3>الفيزل المختار</h3><table><tbody><tr><td>الفيزل</td><td><b>'+vs.name+'</b></td></tr><tr><td>القطر الداخلي</td><td>'+fmt(vs.dmm)+' مم</td></tr><tr><td>المساحة</td><td>'+fmt(vs.A)+' م²</td></tr><tr><td>عمق الطبقات</td><td>'+fmt(vs.depth)+' م</td></tr>'+(extra||"")+'</tbody></table>';
  }

  var CALC={
    "softener-calculator":function(i,s){
      var nd=i.n, nt=nd+(s.sb==="1"?1:0), qv=i.q/nd, resin=i.th*qv*i.hrs/i.regen/i.cap, vol=resin/1000;
      var vs=pickVessel(qv/i.v, vol, 0, i.fb/100, 0.1), vact=qv/vs.A, bwr=bwRate(BW_IX,i.t), qbw=vs.A*bwr, rdep=vs.act, bvh=qv/vol;
      var saltR=resin*i.salt/1000, store=saltR*i.nstore, brineL=Math.ceil(store/1.2*1.3/50)*50;
      var vVes=vs.A*vs.depth*(1+i.fb/100), wBw=vVes, wBr=saltR/0.10/1.07/1000, wDis=vol, wRin=vol*5.68, wTot=wBw+wBr+wDis+wRin;
      var c=control(s.ctl, vs, qv, qbw, nt, true, i.vv, s.brand), w=[];
      if(rdep<0.91) w.push("عمق الريزن أقل من 36 بوصة (0.91 م) — الحد الأدنى في GLEGG: قلل عدد مرات التجديد أو اختار فيزل أطول.");
      if(vact<2*GPM) w.push("السرعة أقل من 2 gpm/ft² (4.9 م/س): خطر توزيع غير منتظم (Channeling).");
      if(bvh>40) w.push("السرعة الحجمية أعلى من 5 gpm/ft³ (40 حجم ريزن/ساعة).");
      if(i.hrs/i.regen<8) w.push("مدة التشغيل بين التجديدات أقل من 8 ساعات — الحد الأدنى في GLEGG.");
      return {resin:resin,thr:resin*i.cap/i.th,vessel:vs.name,vact:vact,rdep:rdep,bwr:bwr,qbw:qbw,saltr:saltR,wtot:wTot,brine:brineL,ctl:c.label,_note:w.length?w.join(" • "):"مطابق لمعايير GLEGG للسوفتنر.",
        _v3d:(VZ=viz(vs,[{n:"رمل دعم",s:"1–2 مم",d:0.1,kg:vs.A*0.1*1600,c:"#cdb98f"},{n:"ريزن كاتيوني",s:"0.3–1.2 مم",d:rdep,kg:resin*0.82,c:"#d99a2b"}],"ارتفاع حر "+i.fb+"% للتمدد",c,s.ctl.indexOf("auto")>0)).data,
        _html:VZ.html+vesselTable(vs,'<tr><td>عمق الريزن</td><td>'+fmt(rdep)+' م ('+fmt(resin*0.82)+' كجم) + طبقة دعم 0.1 م</td></tr><tr><td>السرعة الحجمية</td><td>'+fmt(bvh)+' حجم ريزن/ساعة</td></tr><tr><td>عدد الفيزلات</td><td>'+nd+' شغال'+(nt>nd?' + 1 احتياطي':'')+'</td></tr>')+c.html+
        '<h3>التجديد (لكل فيزل)</h3><table><thead><tr><th>الخطوة</th><th>التصرف م³/س</th><th>كمية المياه م³</th><th>الأساس</th></tr></thead><tbody>'+
        '<tr><td>غسيل عكسي</td><td>'+fmt(qbw)+'</td><td>'+fmt(wBw)+'</td><td>'+fmt(bwr)+' م/س عند '+i.t+'°م، لحد حجم فيزل واحد</td></tr>'+
        '<tr><td>سحب ملح 10%</td><td>—</td><td>'+fmt(wBr)+'</td><td>'+fmt(saltR)+' كجم ملح بتركيز 10%</td></tr>'+
        '<tr><td>إزاحة بطيئة</td><td>—</td><td>'+fmt(wDis)+'</td><td>حجم ريزن واحد</td></tr>'+
        '<tr><td>شطف سريع</td><td>'+fmt(Math.max(qv,12.03*vol,vs.A*6*GPM))+'</td><td>'+fmt(wRin)+'</td><td>42.5 جالون/قدم³ = 5.7 حجم ريزن</td></tr>'+
        '<tr><td><b>الإجمالي</b></td><td></td><td><b>'+fmt(wTot)+'</b></td><td>'+fmt(wTot/(resin*i.cap/i.th)*100)+'% من المياه المنتجة</td></tr></tbody></table>'+
        '<h3>تنك الملح</h3><table><tbody><tr><td>الملح لكل تجديد</td><td>'+fmt(saltR)+' كجم</td></tr><tr><td>تخزين ملح يكفي '+i.nstore+' تجديد</td><td>'+fmt(store)+' كجم</td></tr><tr><td>حجم تنك الملح المقترح</td><td>'+fmt(brineL)+' لتر</td></tr></tbody></table>'};
    },
    "sand-filter-calculator":function(i,s){
      var qv=i.q/i.n, ra=i.anth, rs=i.sand, rgn=i.garn;
      var vs=pickVessel(qv/i.rate, 0, ra+rs+rgn, i.fb/100, SUP_D, {maxRatio:2}), A=vs.A, vact=qv/A, rbw=i.n>1?i.q/(A*(i.n-1)):NaN, bwr=bwRate(BW_MMF,i.t), qbw=A*bwr;
      var L=SUPPORT.slice(); if(rgn>0)L.push({n:"جارنت",s:"0.25 مم",d:rgn,rho:2.3,c:"#9c3d3d"}); L.push({n:"رمل سيليكا",s:"0.45 مم",d:rs,rho:1.6,c:"#e2c98f"}); if(ra>0)L.push({n:"أنثراسيت",s:"0.6–0.8 مم",d:ra,rho:0.75,c:"#2b2d31"});
      L.forEach(function(l){l.kg=A*l.d*l.rho*1000});
      var T=layersTable(A,L,i.bag), c=control(s.ctl, vs, qv, qbw, i.n, false, i.vv, s.brand), w=[];
      if(i.n<2) w.push("فلتر واحد: المحطة هتقف وقت الغسيل العكسي.");
      if(vact>6*GPM) w.push("السرعة أعلى من التشغيل العادي في GLEGG (5–6 gpm/ft² = 12–15 م/س).");
      if(rbw>9*GPM) w.push("السرعة أثناء غسيل فلتر أعلى من 9 gpm/ft² (22 م/س) — الحد الأقصى في GLEGG: زوّد عدد الفلاتر.");
      if(ra>0&&(ra<0.45||rs<0.3||rgn<0.15)) w.push("الطبقة الفعالة أقل من الحد الأدنى في GLEGG (أنثراسيت 18\", رمل 12\", جارنت 6\").");
      return {vessel:vs.name,vact:vact,rbw:rbw,bwr:bwr,qbw:qbw,wt:T.tot/1000,ctl:c.label,_note:w.length?w.join(" • "):"مطابق لمعايير GLEGG للفلاتر المالتي ميديا.",
        _v3d:(VZ=viz(vs,L,"ارتفاع حر "+i.fb+"% (تمدد الطبقة الفعالة)",c,s.ctl.indexOf("auto")>0)).data,
        _html:VZ.html+'<h3>الميديا لكل فلتر</h3>'+T.html+'<p class="mini">طبقات الزلط ثابتة: 10–20 مم 15 سم، 6–10 مم 10 سم، 3–6 مم 10 سم، 2–4 مم 10 سم (إجمالي 45 سم). الطبقة الفعالة حسب GLEGG بند 4.3. الإجمالي لكل الفلاتر: '+fmt(T.tot*i.n)+' كجم. الكثافات (طن/م³): زلط 1.7، جارنت 2.3، رمل 1.6، أنثراسيت 0.75. الغسيل العكسي '+fmt(bwr)+' م/س عند '+i.t+'°م (جدول GLEGG 4.3-2).</p>'+vesselTable(vs)+c.html};
    },
    "carbon-filter-calculator":function(i,s){
      var qv=i.q/i.n, vol=qv*i.ebct/60;
      var vs=pickVessel(qv/(i.v||1e9), vol, 0, i.fb/100, SUP_D, {minAct:0.91}), A=vs.A, vact=qv/A, cdep=vs.act, ebct=A*cdep/qv*60, bwr=bwRate(BW_GAC,i.t), qbw=A*bwr;
      var L=SUPPORT.slice(); L.push({n:"كربون نشط محبب",s:"8×30",d:cdep,rho:0.48,c:"#1d1f22"}); L.forEach(function(l){l.kg=A*l.d*l.rho*1000});
      var T=layersTable(A,L,i.bag), wc=A*cdep*480, c=control(s.ctl, vs, qv, qbw, i.n, false, i.vv, s.brand), w=[];
      if(cdep<0.91) w.push("عمق الكربون أقل من 36 بوصة (0.91 م) — الحد الأدنى في GLEGG: زوّد زمن التلامس.");
      if(cdep>2.74) w.push("عمق الكربون أكبر من 9 قدم (2.74 م) — الحد الأقصى في GLEGG.");
      if(i.ebct<3.74) w.push("زمن التلامس أقل من 3.75 دقيقة (أكتر من 2 gpm/ft³) — الحد في GLEGG لإزالة الكلور.");
      return {cvol:vol,vessel:vs.name,vact:vact,ebct:ebct,bwr:bwr,qbw:qbw,wc:wc,bags:Math.ceil(wc/i.bag),ctl:c.label,_note:w.length?w.join(" • "):"مطابق لمعايير GLEGG لفلاتر الكربون.",
        _v3d:(VZ=viz(vs,L,"ارتفاع حر "+i.fb+"% (تمدد الكربون)",c,s.ctl.indexOf("auto")>0)).data,
        _html:VZ.html+'<h3>الميديا لكل فلتر</h3>'+T.html+'<p class="mini">طبقات الزلط ثابتة (45 سم). عمق الكربون من زمن التلامس حسب GLEGG بند 4.4. كثافة الكربون 480 كجم/م³ والزلط 1.7 طن/م³. الغسيل العكسي '+fmt(bwr)+' م/س عند '+i.t+'°م (جدول GLEGG 4.4-2).</p>'+vesselTable(vs)+c.html};
    },
    "chemical-dosing-calculator":function(i){
      var kgh=i.q*i.dose/(i.conc/100)/1000, lh=kgh/i.dens, pump=lh/(i.dil/100);
      return {kgh:kgh,lh:lh,kgd:kgh*i.hrs,pump:pump,prod:i.tank*i.dil/100,days:i.tank/pump/i.hrs,_note:"اختار طلمبة يكون التصرف ده في نص مداها تقريباً."};
    },
    "ro-calculator":function(i){
      var r=i.rec/100, qf=i.qp/r, qc=qf-i.qp, cf=1/(1-r), cfa=Math.log(1/(1-r))/r, tp=i.tds*cfa*(1-i.rej/100), tc=(qf*i.tds-i.qp*tp)/qc;
      var ne=Math.ceil(i.qp*1000/(i.flux*i.ea)), nv=Math.ceil(ne/i.epv);
      var note=i.rec>80?"استخلاص أعلى من 80%: لازم تتأكد من مؤشرات الترسيب وجرعة مانع الترسيب.":(i.flux>28?"الـ Flux عالي: خطر انسداد أسرع، راجعه حسب مصدر المياه.":"نتيجة مبدئية: التصميم النهائي محتاج حسابات تشغيل على التحليل.");
      return {qf:qf,qc:qc,cf:cf,tdsp:tp,tdsc:tc,ne:ne,nv:nv,_note:note};
    },
    "lsi-calculator":function(i){
      var A=(L10(i.tds)-1)/10, B=-13.12*L10(i.t+273)+34.55, C=L10(i.ca)-0.4, D=L10(i.alk), phs=(9.3+A+B)-(C+D), lsi=i.ph-phs, rsi=2*phs-i.ph;
      var note=lsi>0.5?"المياه عندها ميل واضح للترسيب.":lsi>0?"ميل بسيط للترسيب.":lsi>-0.5?"المياه قريبة من الاتزان، ميل بسيط للإذابة.":"المياه عندها ميل للإذابة واحتمال تآكل.";
      return {phs:phs,lsi:lsi,rsi:rsi,_note:note};
    },
    "hardness-converter":function(i){
      var cah=i.ca*2.497, mgh=i.mg*4.118, th=cah+mgh;
      return {cah:cah,mgh:mgh,th:th,meq:th/50.04,dh:th/17.85,fh:th/10,gpg:th/17.12};
    }
  };
  window.AQFMT=function(v){return fmt(v)};
  function fmt(v){if(typeof v==="string")return v;if(v===undefined||!isFinite(v))return"—";var a=Math.abs(v);return v.toLocaleString("en-US",{maximumFractionDigits:a>=100?0:a>=10?1:2})}
  document.querySelectorAll("[data-tool]").forEach(function(box){
    var fn=CALC[box.getAttribute("data-tool")]; if(!fn)return;
    var ins=box.querySelectorAll("[data-k]"), ex=box.parentNode.querySelector(".tool-extra");
    function run(){
      var v={},s={},sl={},ok=true;
      ins.forEach(function(x){var k=x.getAttribute("data-k");
        if(x.tagName==="SELECT"){s[k]=x.value;sl[k]=x.options[x.selectedIndex].text;return}
        var n=parseFloat(x.value), z=x.hasAttribute("data-zero");
        if(isNaN(n)||n<0||(!z&&n===0))ok=false; v[k]=n});
      var r={}; if(ok){try{r=fn(v,s)}catch(e){ok=false}}
      box._st={ok:ok,v:v,s:s,sl:sl,r:r,fmt:fmt};
      box.querySelectorAll("[data-o]").forEach(function(o){o.textContent=fmt(r[o.getAttribute("data-o")])});
      var nt=box.querySelector(".tool-note"); if(nt){nt.textContent=ok?(r._note||""):"راجع القيم: لازم تكون أرقام موجبة.";nt.style.display=nt.textContent?"block":"none"}
      if(ex){ex.innerHTML=ok&&r._html?r._html:"";ex.style.display=ex.innerHTML?"block":"none";
        if(ok&&r._v3d){clearTimeout(box._t);var dd=r._v3d;box._t=setTimeout(function(){var el=ex.querySelector(".v3d");if(el&&window.AQ3D)AQ3D.render(el,dd)},250)}}
    }
    ins.forEach(function(x){x.addEventListener("input",run);x.addEventListener("change",run)});
    var rs=box.querySelector(".tool-reset"); if(rs)rs.addEventListener("click",function(){ins.forEach(function(x){if(x.tagName==="SELECT")x.selectedIndex=0;else x.value=x.defaultValue});run()});
    run();
  });
})();
