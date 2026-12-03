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
