/* WomenStyle inner pages (Dec 2026).
   1. The photo beside a page moves down the woman while the page is read, from data-from to data-to
      (across, down, zoom on the photo; set in scripts/heel_look.py). Still for people who turn motion off.
   2. Sends the email sign-up form without leaving the page.
   Help: https://developer.mozilla.org/en-US/docs/Web/CSS/transform */
(function(){
'use strict';
var her=document.querySelector('.her');
if(her){
  var img=her.querySelector('img'),page=document.querySelector('.page'),n=function(k){return her.dataset[k].split(' ').map(Number)},a=n('from'),z=n('to');
  var still=matchMedia('(prefers-reduced-motion:reduce)'),busy=0,clamp=function(v,l,h){return Math.max(l,Math.min(h,v))};
  var draw=function(){
    busy=0;if(!img.naturalWidth)return;
    var W=her.clientWidth,H=her.clientHeight,r=img.naturalWidth/img.naturalHeight,b=page.getBoundingClientRect(),run=b.height-innerHeight;
    var phone=getComputedStyle(her).position!=='sticky',t=still.matches||phone?0:clamp(-b.top/Math.max(run,1),0,1);
    var x=a[0]+(z[0]-a[0])*t,y=a[1]+(z[1]-a[1])*t,q=a[2]+(z[2]-a[2])*t;
    if(phone)q=Math.max(1,q*.72);
    var iw=Math.max(W,H*r)*q,ih=iw/r;
    img.style.width=iw+'px';
    img.style.transform='translate('+-clamp(x*iw-W/2,0,iw-W)+'px,'+-clamp(y*ih-H/2,0,ih-H)+'px)';
    her.classList.add('on');
  };
  var ask=function(){if(!busy){busy=1;requestAnimationFrame(draw)}};
  if(img.complete)draw();img.addEventListener('load',draw);
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
}
document.addEventListener('submit',function(e){
  var f=e.target;if(!f.matches('form[data-letter]'))return;
  e.preventDefault();var m=f.querySelector('[role=status]'),b=f.querySelector('button');b.disabled=true;m.textContent='Sending…';
  fetch(f.action,{method:'POST',headers:{Accept:'application/json'},body:new FormData(f)}).then(function(r){return r.json().catch(function(){return{success:r.ok}})}).then(function(d){
    if(!d||!d.success)throw 0;m.textContent='Thanks! You are subscribed.';f.reset();
  }).catch(function(){m.textContent='That did not go through. Please try again, or email agents@getservices.ai.'}).then(function(){b.disabled=false});
});
})();
