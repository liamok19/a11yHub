(function(){
  "use strict";
  var head=document.querySelector('.site-head');
  var btn=document.querySelector('.nav-toggle');
  var nav=document.getElementById('site-nav');

  /* Mobile menu */
  function setOpen(open){if(!btn||!nav)return;btn.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);}
  if(btn&&nav){
    btn.addEventListener('click',function(){setOpen(btn.getAttribute('aria-expanded')!=='true');});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){setOpen(false);btn.focus();}});
    nav.addEventListener('click',function(e){if(e.target.closest('a'))setOpen(false);});
  }

  /* Header gets a border once the page scrolls */
  function onScroll(){if(head)head.classList.toggle('scrolled',window.scrollY>8);}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  /* Scroll reveal for sections below the fold, skipped when motion is reduced */
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}});
  },{rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.sc,.guide,.principles>li').forEach(function(el){
    if(el.getBoundingClientRect().top<window.innerHeight)return;
    el.classList.add('reveal');io.observe(el);
  });
  window.addEventListener('beforeprint',function(){document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in');});});
})();
