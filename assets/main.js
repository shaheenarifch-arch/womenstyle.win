document.querySelectorAll('[data-carousel]').forEach((section)=>{const track=section.querySelector('.track');const previous=section.querySelector('[data-prev]');const next=section.querySelector('[data-next]');if(!track||!previous||!next)return;previous.addEventListener('click',()=>track.scrollBy({left:-track.clientWidth,behavior:'smooth'}));next.addEventListener('click',()=>track.scrollBy({left:track.clientWidth,behavior:'smooth'}));});

/* WomenStyle store search (Dec 2026): filters the products already on this page.
   Help: type a word such as "dress", "wig" or "tote" and press Enter; Clear search closes the results. */
(function(){
  var form=document.getElementById('cb-search'),input=document.getElementById('cb-q'),box=document.getElementById('cb-results');
  if(!form||!input||!box)return;
  var grid=document.getElementById('cb-results-grid'),empty=document.getElementById('cb-results-empty'),head=document.getElementById('cb-results-h'),clear=document.getElementById('cb-clear');
  function products(){
    var seen={},out=[];
    document.querySelectorAll('main a[rel~="sponsored"]').forEach(function(a){
      if(a.closest('.cb-hero,.cb-results,.cb-needs'))return;
      var im=a.querySelector('img');if(!im||!a.href||seen[a.href])return;
      var t=(im.getAttribute('alt')||a.textContent||'').trim();if(!t)return;
      seen[a.href]=1;var p=a.querySelector('b');
      out.push({href:a.href,src:im.currentSrc||im.src,name:t,price:p?p.textContent.trim():''});
    });
    return out;
  }
  function run(q){
    q=q.trim().toLowerCase();if(!q){hide();return;}
    var words=q.split(/\s+/),hits=products().filter(function(p){var n=p.name.toLowerCase();return words.every(function(w){return n.indexOf(w)>-1;});}).slice(0,36);
    grid.textContent='';
    hits.forEach(function(p){
      var a=document.createElement('a');a.href=p.href;a.target='_blank';a.rel='sponsored nofollow noopener noreferrer';
      var im=document.createElement('img');im.src=p.src;im.alt=p.name;im.loading='lazy';
      var s=document.createElement('span');s.textContent=p.name;a.appendChild(im);a.appendChild(s);
      if(p.price){var b=document.createElement('b');b.textContent=p.price;a.appendChild(b);}
      grid.appendChild(a);
    });
    head.textContent=hits.length?('Results for "'+q+'" ('+hits.length+')'):('No results for "'+q+'"');
    empty.hidden=!!hits.length;box.hidden=false;box.scrollIntoView({behavior:'smooth',block:'start'});
  }
  function hide(){box.hidden=true;grid.textContent='';}
  form.addEventListener('submit',function(e){e.preventDefault();run(input.value);});
  input.addEventListener('search',function(){if(!input.value)hide();});
  clear.addEventListener('click',function(){input.value='';hide();input.focus();});
})();
