/* AQUASERV — رسم ثلاثي الأبعاد واقعي للفيزل (قطاع مفتوح بأسلوب GLEGG) — Three.js r128 */
(function(){
  var cur=null, texCache={};
  function disposeCur(){ if(!cur) return; cancelAnimationFrame(cur.raf); cur.ro&&cur.ro.disconnect();
    cur.scene.traverse(function(o){ if(o.geometry)o.geometry.dispose(); if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){m.dispose()})} });
    cur.renderer.dispose(); cur=null; }

  // ===== خامات إجرائية للميديا (حبيبات بحجم يتناسب مع المقاس) =====
  function rnd(s){ return function(){ s=(s*16807)%2147483647; return (s-1)/2147483646; }; }
  function mediaTex(key, base, grain, vari, glossy){
    if(texCache[key]) return texCache[key];
    var N=512, c=document.createElement("canvas"); c.width=c.height=N; var g=c.getContext("2d"), r=rnd(7+key.length*7919+Math.round(grain*131));
    var col=new THREE.Color(base); g.fillStyle="#"+col.getHexString(); g.fillRect(0,0,N,N);
    var n=Math.min(14000, Math.floor(N*N/(grain*grain*1.0)));
    for(var i=0;i<n;i++){ var x=r()*N, y=r()*N, rad=grain*(0.5+r()*0.7), kk=1+(r()-0.5)*vari, cc=col.clone().multiplyScalar(kk);
      g.beginPath(); g.ellipse(x,y,rad,rad*(0.65+r()*0.5),r()*3.14,0,6.283);
      g.fillStyle="rgb("+[cc.r,cc.g,cc.b].map(function(v){return Math.max(0,Math.min(255,v*255|0))}).join(",")+")"; g.fill();
      if(grain>2.5){ g.strokeStyle="rgba(0,0,0,.28)"; g.lineWidth=Math.max(0.8,rad*0.12); g.stroke();
        g.fillStyle="rgba(255,255,255,"+(glossy?0.4:0.16)+")"; g.beginPath(); g.arc(x-rad*0.3,y-rad*0.3,rad*0.26,0,6.283); g.fill(); } }
    var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.encoding=THREE.sRGBEncoding; t.anisotropy=4;
    texCache[key]=t; return t;
  }
  function mediaMat(l, w, h){
    var grain=Math.max(1.2, Math.min(18, l.g||4)), t=mediaTex(l.c+"|"+grain, l.c, grain, l.v||0.35, l.gl).clone();
    t.needsUpdate=true; t.repeat.set(Math.max(1,w*2), Math.max(0.3,h*2));
    return new THREE.MeshStandardMaterial({map:t, bumpMap:t, bumpScale:0.01*grain/6, roughness:l.gl?0.42:0.92, metalness:0, side:THREE.DoubleSide});
  }
  // بروفايل رأس بيضاوي 2:1 (من الحافة للمحور)
  function headPts(r, hd, up, steps){ var p=[]; for(var i=0;i<=steps;i++){ var a=i/steps*Math.PI/2; p.push(new THREE.Vector2(r*Math.cos(a), (up?1:-1)*hd*Math.sin(a))); } return p; }

  window.AQ3D = { render: function(box, d){
    if(!window.THREE){ box.innerHTML='<p class="mini">الرسم الثلاثي مش متاح في المتصفح ده.</p>'; return; }
    disposeCur();
    box.innerHTML='<div class="v3d-stage"><canvas></canvas><svg class="v3d-lines"></svg><div class="v3d-labels"></div><div class="v3d-hint">اسحب للف — Scroll للتكبير</div><button type="button" class="v3d-save">حفظ كصورة PNG</button></div>';
    var stage=box.querySelector(".v3d-stage"), canvas=stage.querySelector("canvas"), svg=stage.querySelector("svg"), lab=stage.querySelector(".v3d-labels");
    var W=stage.clientWidth||600, H=stage.clientHeight||540;
    var renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
    renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1)); renderer.setSize(W,H,false);
    renderer.outputEncoding=THREE.sRGBEncoding; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=0.72;
    renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    var scene=new THREE.Scene();
    if(THREE.RoomEnvironment){ var pm=new THREE.PMREMGenerator(renderer); scene.environment=pm.fromScene(new THREE.RoomEnvironment(),0.04).texture; pm.dispose(); }
    var objs=[]; function add(m,shadow){ if(shadow!==false){m.castShadow=true; m.receiveShadow=true;} scene.add(m); return m; }

    // ===== الأبعاد =====
    var k=3/d.H, R=d.D/2*k, Hs=3, hd=Math.max(0.16,R*0.5), t=Math.max(0.012,R*0.025), Ri=R-t;
    var PH=Math.PI/2, PL=Math.PI*1.5; // القطاع المفتوح ربع ناحية الكاميرا
    var cam=new THREE.PerspectiveCamera(30,W/H,0.1,100); cam.position.set(5.8,3.3,7.9);
    var ctr=new THREE.OrbitControls(cam,canvas); ctr.target.set(0.3,Hs/2-0.05,0); ctr.enableDamping=true; ctr.minDistance=3; ctr.maxDistance=16; ctr.maxPolarAngle=Math.PI*0.53; ctr.update();

    scene.add(new THREE.HemisphereLight(0xffffff,0x9aa7b5,0.15));
    var sun=new THREE.DirectionalLight(0xffffff,0.95); sun.position.set(5,9,6); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
    var sc=sun.shadow.camera; sc.left=-5; sc.right=5; sc.top=6; sc.bottom=-3; sc.near=1; sc.far=30; sun.shadow.bias=-0.0005; scene.add(sun);
    var fill=new THREE.DirectionalLight(0xdfe9ff,0.35); fill.position.set(-6,4,-3); scene.add(fill);
    var floorY=-hd-0.42;
    var floor=new THREE.Mesh(new THREE.PlaneGeometry(40,40), new THREE.ShadowMaterial({opacity:0.25})); floor.rotation.x=-PH; floor.position.y=floorY; floor.receiveShadow=true; scene.add(floor);
    var pad=add(new THREE.Mesh(new THREE.CylinderGeometry(R*1.7,R*1.7,0.05,64), new THREE.MeshStandardMaterial({color:0xcfd4da,roughness:.95})),false); pad.position.y=floorY+0.025; pad.receiveShadow=true;

    // ===== جسم الفيزل (قطاع مفتوح) =====
    var outer=[].concat(headPts(R,hd,false,28).reverse(), [new THREE.Vector2(R,Hs)], headPts(R,hd,true,28).map(function(p){return new THREE.Vector2(p.x,p.y+Hs)}));
    outer[0].x=0.0005; outer[outer.length-1].x=0.0005;
    var frp=d.kind==="FRP";
    add(new THREE.Mesh(new THREE.LatheGeometry(outer,120,PH,PL), new THREE.MeshStandardMaterial({color:frp?0x1f4f86:0x9d97cf, roughness:frp?0.32:0.45, metalness:frp?0.05:0.2})));
    var inner=outer.map(function(p){return new THREE.Vector2(Math.max(0.0005,p.x-t), p.y)});
    add(new THREE.Mesh(new THREE.LatheGeometry(inner,120,PH,PL), new THREE.MeshStandardMaterial({color:0xe9e7f3,roughness:.6,side:THREE.BackSide})),false);
    // سُمك الجدار على خطي القطع
    var rimMat=new THREE.MeshStandardMaterial({color:frp?0x1b3f66:0x76729a,roughness:.5,side:THREE.DoubleSide});
    [0,1].forEach(function(s){ var sh=new THREE.Shape(); var o=outer, ii=inner; sh.moveTo(o[0].x,o[0].y); o.forEach(function(p){sh.lineTo(p.x,p.y)}); for(var q=ii.length-1;q>=0;q--) sh.lineTo(ii[q].x,ii[q].y);
      var m=add(new THREE.Mesh(new THREE.ShapeGeometry(sh,4), rimMat),false); if(s===0){ m.rotation.y=-PH; } });
    // حلقات/خطوط لحام
    [0,Hs].forEach(function(yy){ var m=add(new THREE.Mesh(new THREE.TorusGeometry(R+0.003,0.012,8,120,PL), new THREE.MeshStandardMaterial({color:frp?0x163a60:0x56617a,metalness:.5,roughness:.35}))); m.rotation.x=PH; m.rotation.z=PH; m.position.y=yy; });

    // ===== الميديا =====
    var y=0, anchors=[], L0=d.layers[0];
    var bp=headPts(Ri,hd-t,false,28).reverse(); bp.push(new THREE.Vector2(Ri,0)); bp[0].x=0.0005;
    add(new THREE.Mesh(new THREE.LatheGeometry(bp,120,PH,PL), mediaMat(L0,Ri*PL,hd)));
    [0,1].forEach(function(s){ var sh=new THREE.Shape(); sh.moveTo(0,0); sh.lineTo(Ri,0); headPts(Ri,hd-t,false,28).forEach(function(p){sh.lineTo(p.x,p.y)}); sh.lineTo(0,0);
      var m=add(new THREE.Mesh(new THREE.ShapeGeometry(sh,4), mediaMat(L0,Ri,hd)),false); if(s===0) m.rotation.y=-PH; });
    d.layers.forEach(function(l){
      var h=l.d*k; if(h<=0) return;
      var side=add(new THREE.Mesh(new THREE.CylinderGeometry(Ri,Ri,h,120,1,true,PH,PL), mediaMat(l,Ri*PL,h))); side.position.y=y+h/2;
      var cap=add(new THREE.Mesh(new THREE.CircleGeometry(Ri,120,0,PL), mediaMat(l,Ri,Ri))); cap.rotation.x=-PH; cap.position.y=y+h;
      var f1=add(new THREE.Mesh(new THREE.PlaneGeometry(Ri,h), mediaMat(l,Ri,h)),false); f1.rotation.y=-PH; f1.position.set(0,y+h/2,Ri/2);
      var f2=add(new THREE.Mesh(new THREE.PlaneGeometry(Ri,h), mediaMat(l,Ri,h)),false); f2.position.set(Ri/2,y+h/2,0);
      anchors.push({p:new THREE.Vector3(Ri*0.55,y+h/2,0.003), t:l.label});
      y+=h;
    });
    var topMedia=y, wh=Math.max(0.01,Hs+hd*0.6-topMedia);
    var water=add(new THREE.Mesh(new THREE.CylinderGeometry(Ri*0.998,Ri*0.998,wh,96,1,false,PH,PL), new THREE.MeshPhysicalMaterial({color:0x8fcbe8,transparent:true,opacity:.14,roughness:.05,depthWrite:false})),false);
    water.position.y=topMedia+wh/2; water.visible=false;

    // ===== الداخليات =====
    var steel=new THREE.MeshStandardMaterial({color:0xdde2e8,metalness:.85,roughness:.25});
    var pvc=new THREE.MeshStandardMaterial({color:0xf0f2f4,metalness:.02,roughness:.4});
    var blueP=new THREE.MeshStandardMaterial({color:0x2f7fc1,roughness:.45});
    if(d.ctl==="head"||frp){
      var rz=add(new THREE.Mesh(new THREE.CylinderGeometry(0.028,0.028,Hs+hd*0.95,20),pvc)); rz.position.y=(Hs+hd*0.95)/2-hd*0.5;
      var bk=add(new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.05,0.1,20),blueP)); bk.position.y=Hs+hd*0.2;
      var hub=add(new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.14,0.04,24),blueP)); hub.position.y=-hd*0.55;
    } else {
      var hdr=add(new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,Ri*1.7,16),steel)); hdr.rotation.x=PH; hdr.position.y=Hs-0.12;
      for(var q=-2;q<=2;q++){ var lt=add(new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,Ri*1.5,12),steel)); lt.rotation.z=PH; lt.position.set(0,-hd*0.55,q*Ri*0.3); }
    }

    // ===== رجول + لوحة بيانات =====
    var legMat=new THREE.MeshStandardMaterial({color:0x2e3a4a,metalness:.5,roughness:.4});
    for(var i=0;i<4;i++){ var a=Math.PI/4+i*PH, lx=Math.sin(a)*R*0.82, lz=Math.cos(a)*R*0.82, ly0=-hd*Math.sqrt(Math.max(0,1-0.6724));
      var lg=add(new THREE.Mesh(new THREE.BoxGeometry(0.07,(ly0-floorY),0.07),legMat)); lg.position.set(lx,(ly0+floorY)/2,lz);
      var ft=add(new THREE.Mesh(new THREE.BoxGeometry(0.18,0.025,0.18),legMat)); ft.position.set(lx,floorY+0.013,lz); }

    // ===== التحكم =====
    var blue=new THREE.MeshStandardMaterial({color:0x1d4f9c,metalness:.3,roughness:.35}), red=new THREE.MeshStandardMaterial({color:0xc0392b,roughness:.45}), pipeP=new THREE.MeshStandardMaterial({color:0x8e9aa8,metalness:.55,roughness:.3});
    var ctlA=null;
    if(d.ctl==="head"){
      var nk=add(new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,0.1,28),pipeP)); nk.position.y=Hs+hd+0.03;
      var bd=add(new THREE.Mesh(new THREE.BoxGeometry(0.48,0.3,0.36), new THREE.MeshStandardMaterial({color:0x1c2733,roughness:.38,metalness:.1}))); bd.position.y=Hs+hd+0.23;
      var cv=add(new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.24,0.12,32), new THREE.MeshStandardMaterial({color:0x2b3a4a,roughness:.3}))); cv.position.y=Hs+hd+0.44;
      var scr=add(new THREE.Mesh(new THREE.PlaneGeometry(0.2,0.11), new THREE.MeshStandardMaterial({color:0x7fd6f0,emissive:0x2a8db0,emissiveIntensity:.7,roughness:.2})),false); scr.position.set(0.06,Hs+hd+0.25,0.181); scr.rotation.y=0;
      [-1,1].forEach(function(s){ var p=add(new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.045,0.44,20),pipeP)); p.rotation.z=PH; p.position.set(s*0.46,Hs+hd+0.17,0);
        var c=add(new THREE.Mesh(new THREE.CylinderGeometry(0.065,0.065,0.07,20),pipeP)); c.rotation.z=PH; c.position.set(s*0.68,Hs+hd+0.17,0); });
      var brine=add(new THREE.Mesh(new THREE.CylinderGeometry(0.016,0.016,0.3,12),new THREE.MeshStandardMaterial({color:0x111111}))); brine.rotation.x=PH; brine.position.set(-0.1,Hs+hd+0.12,-0.3);
      ctlA=new THREE.Vector3(0.12,Hs+hd+0.46,0);
    } else if(d.ctl==="valves"){
      var pr=Math.max(0.045,Math.min(0.09,R*0.075)), auto=d.auto, xF=-(R+0.4), yT=Hs-0.1, yB=0.12;
      function pipe(a,b){ var v=new THREE.Vector3().subVectors(b,a), L=v.length(); var m=add(new THREE.Mesh(new THREE.CylinderGeometry(pr,pr,L,24),pipeP)); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize()); }
      function flange(p){ var f=add(new THREE.Mesh(new THREE.CylinderGeometry(pr*1.8,pr*1.8,pr*0.4,28),pipeP)); f.position.copy(p); f.rotation.z=PH; }
      function valve(p,horiz){ var g=new THREE.Group();
        var body=new THREE.Mesh(new THREE.CylinderGeometry(pr*1.8,pr*1.8,pr*0.9,28), new THREE.MeshStandardMaterial({color:0x34495e,roughness:.35,metalness:.3})); if(horiz) body.rotation.z=PH; g.add(body);
        var off=new THREE.Vector3(0,0,1); var nk2=new THREE.Mesh(new THREE.CylinderGeometry(pr*0.35,pr*0.35,pr*1.6,12),steel); nk2.rotation.x=PH; nk2.position.set(0,0,pr*1.3); g.add(nk2);
        if(auto){ var act=new THREE.Mesh(new THREE.BoxGeometry(pr*3.2,pr*1.9,pr*1.9),blue); act.position.set(0,0,pr*2.8); g.add(act);
          var cap=new THREE.Mesh(new THREE.CylinderGeometry(pr*0.6,pr*0.6,pr*0.45,16),new THREE.MeshStandardMaterial({color:0xf1c40f,roughness:.4})); cap.rotation.x=PH; cap.position.set(0,0,pr*3.9); g.add(cap); }
        else { var hnd=new THREE.Mesh(new THREE.BoxGeometry(pr*4.2,pr*0.7,pr*0.35),red); hnd.position.set(pr*1.6,0,pr*2.2); g.add(hnd); }
        g.traverse(function(o){if(o.isMesh){o.castShadow=true}}); g.position.copy(p); scene.add(g); }
      pipe(new THREE.Vector3(-R*0.98,yT,0),new THREE.Vector3(xF,yT,0)); pipe(new THREE.Vector3(-R*0.98,yB,0),new THREE.Vector3(xF,yB,0));
      pipe(new THREE.Vector3(xF,yB-0.42,0),new THREE.Vector3(xF,yT+0.42,0)); pipe(new THREE.Vector3(xF-0.44,yB-0.42,0),new THREE.Vector3(xF-0.44,yT+0.42,0));
      pipe(new THREE.Vector3(xF,yT,0),new THREE.Vector3(xF-0.44,yT,0)); pipe(new THREE.Vector3(xF,yB,0),new THREE.Vector3(xF-0.44,yB,0));
      flange(new THREE.Vector3(-R-0.06,yT,0)); flange(new THREE.Vector3(-R-0.06,yB,0));
      valve(new THREE.Vector3(xF,yT+0.21,0)); valve(new THREE.Vector3(xF-0.22,yT,0),true); valve(new THREE.Vector3(xF,yB-0.21,0)); valve(new THREE.Vector3(xF-0.22,yB,0),true); valve(new THREE.Vector3(xF-0.44,(yT+yB)/2,0));
      var st=add(new THREE.Mesh(new THREE.BoxGeometry(0.05,Math.max(0.05,yB-0.42-floorY),0.05),legMat)); st.position.set(xF-0.22,(yB-0.42+floorY)/2,0);
      ctlA=new THREE.Vector3(xF-0.22,yT+0.45,0);
    }

    // ===== الليبلز =====
    var items=anchors.map(function(a){return {p:a.p,t:a.t,cls:""}});
    items.push({p:new THREE.Vector3(Ri*0.45,(topMedia+Hs)/2,0.003),t:d.fbLabel,cls:"fb"});
    if(ctlA) items.push({p:ctlA,t:d.ctlLabel,cls:"ctl"});
    items.forEach(function(it){var e=document.createElement("div"); e.className="v3d-lab "+it.cls; e.textContent=it.t; lab.appendChild(e); it.el=e;});
    function place(){
      var w=stage.clientWidth, h=stage.clientHeight, lines=[];
      var pts=items.map(function(it){var v=it.p.clone().project(cam); return {it:it,x:(v.x+1)/2*w,y:(1-v.y)/2*h};});
      pts.sort(function(a,b){return b.y-a.y}); var prev=1e9; pts.forEach(function(p){p.ty=Math.min(p.y,prev-24); prev=p.ty;});
      pts.forEach(function(p){var e=p.it.el; e.style.top=(p.ty-11)+"px"; e.style.right="12px"; var lx=w-12-e.offsetWidth-6;
        lines.push('<polyline points="'+p.x.toFixed(1)+','+p.y.toFixed(1)+' '+(lx-16).toFixed(1)+','+p.ty.toFixed(1)+' '+lx.toFixed(1)+','+p.ty.toFixed(1)+'"/><circle cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="3"/>');});
      svg.setAttribute("viewBox","0 0 "+w+" "+h); svg.innerHTML=lines.join("");
    }
    function resize(){var w=stage.clientWidth,h=stage.clientHeight; if(!w||!h)return; renderer.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix();}
    var ro=window.ResizeObserver?new ResizeObserver(resize):null; ro&&ro.observe(stage);
    // حفظ صورة عالية الدقة بالليبلز
    stage.querySelector(".v3d-save").addEventListener("click",function(){
      var w=stage.clientWidth,h=stage.clientHeight,s=3; renderer.setPixelRatio(s); renderer.setSize(w,h,false); renderer.render(scene,cam);
      var out=document.createElement("canvas"); out.width=w*s; out.height=h*s; var g=out.getContext("2d");
      var grd=g.createRadialGradient(out.width*0.4,out.height*0.3,10,out.width*0.5,out.height*0.5,out.width*0.8); grd.addColorStop(0,"#ffffff"); grd.addColorStop(1,"#e3eaf1"); g.fillStyle=grd; g.fillRect(0,0,out.width,out.height);
      g.drawImage(canvas,0,0,out.width,out.height); g.scale(s,s); g.strokeStyle="#0a2540"; g.fillStyle="#0a2540"; g.lineWidth=1;
      svg.querySelectorAll("polyline").forEach(function(pl){var pts=pl.getAttribute("points").split(" ").map(function(q){return q.split(",").map(Number)}); g.beginPath(); g.moveTo(pts[0][0],pts[0][1]); pts.slice(1).forEach(function(q){g.lineTo(q[0],q[1])}); g.stroke(); g.beginPath(); g.arc(pts[0][0],pts[0][1],3,0,6.283); g.fill();});
      g.font="bold 12px Cairo, Tajawal, sans-serif"; g.textAlign="right"; g.direction="rtl";
      items.forEach(function(it){var x=w-12, yy=parseFloat(it.el.style.top)+11, tw=it.el.offsetWidth; g.fillStyle="rgba(255,255,255,.95)"; g.fillRect(x-tw,yy-11,tw,22); g.fillStyle="#0a2540"; g.fillRect(x-3,yy-11,3,22); g.fillText(it.t,x-8,yy+4);});
      g.font="bold 13px Inter, sans-serif"; g.textAlign="left"; g.direction="ltr"; g.fillStyle="#0b5c7a"; g.fillText("AQUASERV EGYPT",12,h-14);
      var a=document.createElement("a"); a.download="AQUASERV-vessel-3D.png"; a.href=out.toDataURL("image/png"); document.body.appendChild(a); a.click(); a.remove();
      renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1)); resize();
    });
    scene.traverse(function(o){ if(o.material&&o.material.isMeshStandardMaterial&&!o.material.map) o.material.envMapIntensity=0.55; if(o.material&&o.material.map) o.material.envMapIntensity=0.35; });
    var me={renderer:renderer,scene:scene,ro:ro,raf:0}; cur=me;
    (function loop(){ if(cur!==me) return; me.raf=requestAnimationFrame(loop); ctr.update(); renderer.render(scene,cam); place(); })();
  }};
})();
