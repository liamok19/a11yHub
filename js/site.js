(function(){
  "use strict";
  var root=document.documentElement;
  var head=document.querySelector('.site-head');
  var btn=document.querySelector('.nav-toggle');
  var nav=document.getElementById('site-nav');
  var others=[].slice.call(document.querySelectorAll('main, .skip'));

  /* Full-screen menu: the rest of the page is made inert while it is open */
  function setOpen(open){
    if(!btn||!nav)return;
    btn.setAttribute('aria-expanded',String(open));
    nav.classList.toggle('open',open);
    root.classList.toggle('menu-open',open);
    document.body.style.overflow=open?'hidden':'';
    others.forEach(function(el){if(open)el.setAttribute('inert','');else el.removeAttribute('inert');});
    if(open){var first=nav.querySelector('a');if(first)first.focus();}
  }
  if(btn&&nav){
    btn.addEventListener('click',function(){var open=btn.getAttribute('aria-expanded')!=='true';setOpen(open);if(!open)btn.focus();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){setOpen(false);btn.focus();}});
    nav.addEventListener('click',function(e){if(e.target.closest('a'))setOpen(false);});
  }

  /* Header turns solid once the page scrolls */
  function onScroll(){if(head)head.classList.toggle('scrolled',window.scrollY>8);}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  /* Scrolling banner: pause and play (WCAG 2.2.2 Pause, Stop, Hide) */
  document.querySelectorAll('.marquee').forEach(function(m){
    var t=m.querySelector('.mq-toggle');if(!t)return;
    t.addEventListener('click',function(){
      var paused=m.classList.toggle('paused');
      t.textContent=paused?'Play banner':'Pause banner';
    });
  });

  /* Scroll reveal for sections below the fold, skipped when motion is reduced */
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}});
  },{rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.sc,.principles>li').forEach(function(el){
    if(el.getBoundingClientRect().top<window.innerHeight)return;
    el.classList.add('reveal');io.observe(el);
  });
  window.addEventListener('beforeprint',function(){document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in');});});
})();
