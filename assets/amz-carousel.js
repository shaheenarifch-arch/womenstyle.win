/* Amazon Picks carousel: turns the home page Amazon picks grid into one sliding row
   with arrows (same look as the Chambelli carousel). Swipe on phones, arrow keys when focused. */
(function(){
  var AMZ=/amazon\.(com|ca|co\.uk|de)\/|amzn\.to\//i;
  function hasAmz(el){return (el.tagName==="A"&&AMZ.test(el.href))||!!Array.prototype.find.call(el.querySelectorAll("a[href]"),function(a){return AMZ.test(a.href)});}
  function findTrack(sec){
    var best=null,els=[sec].concat(Array.prototype.slice.call(sec.querySelectorAll("*")));
    els.forEach(function(el){
      var kids=Array.prototype.filter.call(el.children,function(c){return !/^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName)});
      var n=kids.filter(hasAmz).length;
      if(n>=3&&n>=kids.length*0.6&&(!best||n>best.n))best={el:el,n:n};
    });
    return best&&best.el;
  }
  function init(){
    var secs=document.querySelectorAll("#amazon-picks,#amazon,#amazon-gear,.amz-picks");
    if(!secs.length)secs=Array.prototype.map.call(document.querySelectorAll("h2,h3"),function(h){return /amazon/i.test(h.textContent)&&h.closest("section,div")}).filter(Boolean);
    Array.prototype.forEach.call(secs,function(sec){
      var track=findTrack(sec);
      if(!track||track.dataset.amzc)return;
      var cs=getComputedStyle(track);
      if(/auto|scroll/.test(cs.overflowX)&&cs.flexWrap!=="wrap")return; /* already a slider */
      track.dataset.amzc="1";
      var wrap=document.createElement("div");wrap.className="amzc";
      track.parentNode.insertBefore(wrap,track);wrap.appendChild(track);
      track.classList.add("amzc-track");track.tabIndex=0;
      track.setAttribute("aria-label","Amazon picks, use the arrows or left and right keys to browse");
      var prev=document.createElement("button"),next=document.createElement("button");
      prev.type=next.type="button";prev.className="amzc-arrow amzc-prev";next.className="amzc-arrow amzc-next";
      prev.innerHTML="&#8249;";next.innerHTML="&#8250;";prev.setAttribute("aria-label","Previous picks");next.setAttribute("aria-label","Next picks");
      wrap.insertBefore(prev,track);wrap.appendChild(next);
      var count=document.createElement("p");count.className="amzc-count";
      count.textContent=track.children.length+" picks · swipe or use the arrows";
      wrap.parentNode.insertBefore(count,wrap);
      function update(){var max=track.scrollWidth-track.clientWidth-2;prev.disabled=track.scrollLeft<=2;next.disabled=track.scrollLeft>=max;}
      function page(d){track.scrollBy({left:d*Math.max(track.clientWidth*0.85,200),behavior:"smooth"});}
      prev.onclick=function(){page(-1)};next.onclick=function(){page(1)};
      track.addEventListener("keydown",function(e){if(e.key==="ArrowLeft"){e.preventDefault();page(-1)}if(e.key==="ArrowRight"){e.preventDefault();page(1)}});
      track.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);update();
    });
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
