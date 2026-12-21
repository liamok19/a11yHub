/* a11yHub analytics: Umami (cookieless, no personal data, no consent banner needed).
   Paste the Website ID from your Umami dashboard below. While it is empty, nothing loads
   and no request leaves the page. Visitors with Do Not Track switched on are never counted.

   Events sent (as well as normal page views):
   - bench-toggle  a visitor switched a bench between its options   {page, sc, name, choice}
   - bench-use     a visitor used a bench in any way (tap, toggle, slider, checkbox), once per bench per visit {page, sc, name}
   - section-view  a section crossed the middle of the screen, once per section per visit     {page, sc, name}
*/
(function(){
  "use strict";
  var WEBSITE_ID='763bc62c-652d-49bd-8ef0-2051931a8f13';                                 // e.g. '1a2b3c4d-....' from Umami > Websites > Edit
  var SCRIPT_SRC='https://cloud.umami.is/script.js';   // change if you self-host Umami
  var DOMAINS='liamok19.github.io';                    // only count the live site, not local copies

  if(!WEBSITE_ID)return;

  var s=document.createElement('script');
  s.defer=true;
  s.src=SCRIPT_SRC;
  s.setAttribute('data-website-id',WEBSITE_ID);
  s.setAttribute('data-domains',DOMAINS);
  s.setAttribute('data-do-not-track','true');
  document.head.appendChild(s);

  var page=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'')||'index';
  var queue=[];
  function track(name,data){
    if(window.umami&&typeof window.umami.track==='function')window.umami.track(name,data);
    else if(queue.length<50)queue.push([name,data]);
  }
  s.addEventListener('load',function(){var q=queue;queue=[];q.forEach(function(e){track(e[0],e[1]);});});

  /* Once per visit (tab session), so a visitor scrolling up and down is counted once */
  var seen={};
  function once(key){
    var k='a11yhub:'+key;
    try{if(sessionStorage.getItem(k))return false;sessionStorage.setItem(k,'1');}
    catch(e){if(seen[k])return false;seen[k]=1;}
    return true;
  }

  function info(section){
    var h=section.querySelector('h2,h3');
    var num=section.querySelector('.sc-num');
    return {
      page:page,
      sc:(num&&num.textContent.trim())||section.id,
      name:(h&&h.textContent.trim().slice(0,120))||section.id
    };
  }

  /* Any tap, click or control change inside a bench counts as using it */
  function used(e){
    var t=e.target;
    var bench=t&&t.closest&&t.closest('.bench');
    var section=bench&&bench.closest('section.sc');
    if(!section)return;
    var d=info(section);
    var btn=e.type==='click'&&t.closest('button[aria-pressed]');
    if(btn&&bench.contains(btn)){
      var t2=info(section);t2.choice=btn.textContent.trim().slice(0,80);
      track('bench-toggle',t2);
    }
    if(once('use:'+page+':'+section.id))track('bench-use',d);
  }
  document.addEventListener('click',used,true);
  document.addEventListener('change',used,true);

  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(!en.isIntersecting)return;
        io.unobserve(en.target);
        if(once('view:'+page+':'+en.target.id))track('section-view',info(en.target));
      });
    },{rootMargin:'-40% 0px -40% 0px'});
    document.querySelectorAll('section.sc[id]').forEach(function(el){io.observe(el);});
  }
})();
