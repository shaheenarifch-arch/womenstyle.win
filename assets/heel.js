/* WomenStyle home, "Head to heel" (Dec 2026).
   WOM: one full-length photo per occasion. pts = [across, down, zoom] on that photo for each of the seven stops,
   ar = photo width / height.
   prop = [left, top, width] on the photo for assets/images/bag-in-hand.webp, a cut-out bag that sits in her hand.
   A stop can also show a second photo of the same woman: add its id, across, down, zoom after the first three numbers.
   wear = jewelry drawn on the photo: [name, left, top, width, height / width]; pictures are assets/images/diamond-<name>.webp. In page order: hair, face, jewelry, dress, bag, body, shoes. To change a woman, change id, alt and pts.
   Help: https://docs.imgix.com/en-US/apis/rendering/focal-point-crop */
(function(){
'use strict';
var WOM={"dinner":{"id":"1779400202112-f1661a4c8637","alt":"Young blonde woman with a sleek bob in a black blazer dress, polished black shoes, a diamond nose stud, pendant and bracelet, and a brown leather handbag","wear":[["stud",0.56098,0.2785,0.0058,1],["pendant",0.55306,0.33278,0.01551,1],["bracelet",0.42707,0.56927,0.05442,0.375]],"prop":[0.37949,0.60716,0.17347],"pts":[[0.56,0.25,5],[0.56,0.265,6.5],[0.565,0.335,5.4],[0.55,0.45,2.1],[0.455,0.645,3.1],[0.56,0.71,2.5],[0.59,0.9,3.8]],"cx":0.555,"ar":0.7326},"work":{"id":"1584273143981-41c073dfe8f8","alt":"Woman with a fringe in a navy trouser suit carrying a grey handbag","pts":[[0.473,0.18,4.6],[0.473,0.215,6],[0.473,0.26,5],[0.473,0.4,2.1],[0.31,0.67,3.6],[0.484,0.68,2.1],[0.5,0.93,3.6]],"cx":0.46,"ar":0.6667},"wedding":{"id":"1677447685920-377f4d4617b4","alt":"Smiling bride with long blonde hair and white flowers in it, in a white gown with full sleeves, holding a bouquet","pts":[[0.55,0.36,3],[0.47,0.34,5],[0.55,0.325,4.6],[0.55,0.6,1.75],[0.54,0.71,2.7],[0.5,0.54,2.3],[0.56,0.88,2.2]],"cx":0.55,"ar":0.6667},"weekend":{"id":"1771591485611-45264af86618","alt":"Black and white photo of a young woman with a fringe and pinned-up black hair in a short black dress and lace tights","pts":[[0.57,0.17,3.6],[0.5,0.205,5,"1771591455503-76b2b0b1a36c",0.5,0.36,2.1],[0.51,0.27,4.2],[0.52,0.52,1.7],[0.41,0.8,2.9],[0.5,0.45,2.3],[0.47,0.9,2.6,"1771591350917-1dc566e5d76a",0.53,0.77,1.65]],"cx":0.52,"ar":0.6667},"gym":{"id":"1628258588617-961d31883212","alt":"Smiling woman in a plum sports bra and leggings by the sea","pts":[[0.49,0.27,4.4],[0.516,0.262,6],[0.52,0.33,5],[0.52,0.44,2.4],[0.72,0.57,4],[0.56,0.6,2.2],[0.6,0.88,4]],"cx":0.57,"ar":0.6667}},FIRST=6;
var $=function(i){return document.getElementById(i)},all=function(q,r){return [].slice.call((r||document).querySelectorAll(q))};
var stage=$('stage'),base=$('base'),sharp=$('sharp'),mini=$('mini'),frame=$('frame'),prop=$('prop'),mprop=$('mini-prop'),wear=$('wear'),going=$('going'),talk=document.querySelector('.talk');
var stops=all('.stop'),links=all('.body-map li a'),who='dinner',at=-1,cam=null,from=null,to=null,t0=0,raf=0,timer=0;
var still=matchMedia('(prefers-reduced-motion:reduce)');
function url(id,q){return 'https://images.unsplash.com/photo-'+id+'?auto=format&'+q}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}

/* The part of the stage that can be seen (on phones the top slides away) */
function box(){var r=stage.getBoundingClientRect(),top=clamp(-r.top,0,r.height-60);return{w:r.width,h:r.height-top,top:top}}
/* The part of the photo to show for a stop: fractions of the photo, same rule as the photo service uses */
function region(i,b){
  var p=i<0?[WOM[who].cx,.56,1]:WOM[who].pts[i],a=b.w/b.h,w=1,h=1,AR=WOM[who].ar;
  if(a>AR)h=AR/a;else w=a/AR;
  w/=p[2];h/=p[2];
  return{x:clamp(p[0]-w/2,0,1-w),y:clamp(p[1]-h/2,0,1-h),w:w}
}
function draw(){
  var b=box(),r=cam,W=b.w/r.w,AR=WOM[who].ar;
  base.style.width=b.w+'px';base.style.height=b.w/AR+'px';
  base.style.transform='translate('+(-r.x*W)+'px,'+(b.top-r.y*W/AR)+'px) scale('+1/r.w+')';
  var p=WOM[who].prop;prop.hidden=mprop.hidden=!p;
  if(p)prop.style.cssText='width:'+p[2]*W+'px;height:auto;transform:translate('+(p[0]-r.x)*W+'px,'+(b.top+(p[1]-r.y)*W/AR)+'px)';
  var j=WOM[who].wear||[];
  if(wear.dataset.w!==who){wear.dataset.w=who;wear.innerHTML=j.map(function(x){return '<i class="gem '+x[0]+'"></i>'}).join('')}
  j.forEach(function(x,n){var s=x[3]*W;wear.children[n].style.cssText='width:'+s+'px;height:'+s*x[4]+'px;transform:translate('+(x[1]-r.x)*W+'px,'+(b.top+(x[2]-r.y)*W/AR)+'px)'});
  if(mini.offsetParent){
    var H=210,full=H*AR,off=clamp(WOM[who].cx*full-32,0,full-64),h=r.w*full*b.h/b.w,x=r.x*full-off,w=r.w*full;
    if(p)mprop.style.cssText='left:'+(p[0]*full-off)+'px;top:'+p[1]*H+'px;width:'+p[2]*full+'px;height:auto';
    var l=Math.max(0,x),rt=Math.min(64,x+w);
    frame.style.cssText='left:'+l+'px;top:'+r.y*H+'px;width:'+Math.max(8,rt-l)+'px;height:'+h+'px';
  }
}
function focus(){
  if(at<0)return;
  var b=box(),p=WOM[who].pts[at],d=Math.min(devicePixelRatio||1,2),o=p[3]?p.slice(4):p,src=url(p[3]||WOM[who].id,'fit=crop&crop=focalpoint&w='+Math.round(b.w)+'&h='+Math.round(b.h)+'&dpr='+d+'&fp-x='+o[0]+'&fp-y='+o[1]+'&fp-z='+o[2]+'&q=72'),k=at,n=who,im=new Image();
  im.onload=function(){if(k!==at||n!==who||raf)return;sharp.src=src;sharp.hidden=false;sharp.style.cssText='width:'+b.w+'px;height:'+b.h+'px;top:'+b.top+'px';requestAnimationFrame(function(){sharp.classList.add('on')})};
  im.src=src;
}
function blur(){clearTimeout(timer);sharp.classList.remove('on');sharp.hidden=true}
function tick(t){
  if(!t0)t0=t;
  var k=still.matches?1:Math.min(1,(t-t0)/850),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
  to=region(at,box());
  cam={x:from.x+(to.x-from.x)*e,y:from.y+(to.y-from.y)*e,w:from.w+(to.w-from.w)*e};
  draw();
  if(k<1)raf=requestAnimationFrame(tick);else{raf=0;settle()}
}
function settle(){clearTimeout(timer);timer=setTimeout(focus,140)}
function go(i){
  if(i===at&&cam)return;
  at=i;blur();
  links.forEach(function(a,n){if(n===i){a.setAttribute('aria-current','true');var u=a.closest('ul');if(u.scrollWidth>u.clientWidth)u.scrollLeft=a.offsetLeft-u.offsetLeft-60}else a.removeAttribute('aria-current')});
  from=cam||region(i,box());t0=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);
}
var lastTop=-1;
function scan(){
  var phone=innerWidth<=820,line=phone?innerHeight*.62:innerHeight*.55,k=-1;
  stops.forEach(function(s,i){if(s.getBoundingClientRect().top<line)k=i});
  go(k);
  var b=box();
  if(!raf&&cam&&(b.top!==lastTop)){lastTop=b.top;cam=region(at,b);draw();blur();settle()}
}

/* Products: the right ones for where she is going come first */
function sortStop(s){
  var g=s.querySelector('.grid'),kind=s.dataset.kind||'',open=s.dataset.open==='1',n=0,total=0;
  var its=all('.it',g);
  its.forEach(function(a,i){if(!a.dataset.i)a.dataset.i=i+1});
  its.sort(function(a,b){var f=function(x){return x.dataset.o.split(' ').indexOf(who)>-1?0:1};return f(a)-f(b)||a.dataset.i-b.dataset.i});
  /* when all kinds are shown, take turns so the first row is not one kind only */
  if(!kind){
    var lead=its.filter(function(a){return a.dataset.o.split(' ').indexOf(who)>-1}),rest=its.filter(function(a){return lead.indexOf(a)<0}),turn=function(L){var by={},ks=[],out=[];all('.kinds button',s).forEach(function(b){if(b.dataset.t){ks.push(b.dataset.t);by[b.dataset.t]=[]}});L.forEach(function(a){var t=a.dataset.t;if(!by[t]){by[t]=[];ks.push(t)}by[t].push(a)});while(out.length<L.length)ks.forEach(function(t){if(by[t].length)out.push(by[t].shift())});return out};
    its=turn(lead).concat(turn(rest));
  }
  var f=document.createDocumentFragment();
  its.forEach(function(a){var ok=!kind||a.dataset.t===kind;if(ok)total++;a.hidden=!ok||(!open&&n>=FIRST);if(ok&&!a.hidden)n++;f.appendChild(a)});
  g.appendChild(f);
  var m=s.querySelector('.more');m.hidden=total<=FIRST;m.textContent=open?'Show fewer':'Show all '+total;m.setAttribute('aria-expanded',open);
}
stops.forEach(function(s){
  s.addEventListener('click',function(e){
    var k=e.target.closest('.kinds button');
    if(k){s.dataset.kind=k.dataset.t;s.dataset.open='';all('.kinds button',s).forEach(function(b){b.setAttribute('aria-pressed',b===k)});sortStop(s)}
    if(e.target.closest('.more')){var was=s.dataset.open==='1';s.dataset.open=was?'':'1';sortStop(s);if(was)s.scrollIntoView()}
  });
});
function pick(w,save){
  if(!WOM[w])return;
  who=w;document.body.dataset.w=w;going.value=w;
  all('.who button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.w===w)});
  blur();
  var im=new Image(),src=url(WOM[w].id,'w=1000&q=78');
  im.onload=function(){if(who!==w)return;base.src=src;base.alt=sharp.alt=mini.alt=WOM[w].alt;cam=region(at,box());draw();settle()};
  im.src=src;
  mini.src=url(WOM[w].id,'w=260&q=70');mini.style.objectPosition=clamp((WOM[w].cx*210*WOM[w].ar-32)/(210*WOM[w].ar-64),0,1)*100+'% 50%';
  stops.forEach(sortStop);
  if(save)try{localStorage.setItem('ws-going',w)}catch(e){}
}
all('.who button').forEach(function(b){b.addEventListener('click',function(){pick(b.dataset.w,1)})});
going.addEventListener('change',function(){pick(going.value,1)});

/* Search the products on this page */
var found=$('found'),fg=$('found-g'),fh=$('found-h'),q=$('q');
function close(){found.hidden=true;fg.textContent='';scan()}
$('find').addEventListener('submit',function(e){
  e.preventDefault();var v=q.value.trim().toLowerCase();if(!v)return close();
  var words=v.split(/\s+/).map(function(x){return x.length>3?x.replace(/(es|s)$/,''):x}),n=0;fg.textContent='';
  all('.stop .it').forEach(function(a){
    var t=(a.textContent+' '+a.closest('.stop').id+' '+({wigs:'wig hair',skin:'skincare',phone:'phone case',active:'gym activewear',under:'underwear intimates',sneakers:'sneaker shoe',silver:'jewellery necklace',occasion:'wedding prom bridesmaid',bags:'purse handbag'}[a.dataset.t]||'')).toLowerCase();
    if(n<36&&words.every(function(w){return t.indexOf(w)>-1})){var c=a.cloneNode(true);c.hidden=false;fg.appendChild(c);n++}
  });
  fh.textContent=n?n+(n===36?'+':'')+' found':'Nothing found';
  if(!n){var p=document.createElement('p');p.textContent='Try a simpler word, such as dress, wig, sneaker or serum.';fg.appendChild(p)}
  found.hidden=false;found.scrollIntoView();
});
$('found-x').addEventListener('click',function(){q.value='';close();q.focus()});

var saved;try{saved=localStorage.getItem('ws-going')}catch(e){}
var hash=location.hash.slice(1);
if(WOM[hash])saved=hash;
pick(WOM[saved]?saved:'dinner');
cam=region(-1,box());draw();scan();
var busy=0;
addEventListener('scroll',function(){if(!busy){busy=1;requestAnimationFrame(function(){busy=0;scan()})}},{passive:true});
addEventListener('resize',function(){blur();cam=region(at,box());draw();scan();settle()});
})();
