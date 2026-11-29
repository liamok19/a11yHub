/* a11yHub · Principle 2 Operable benches.
   Every on-screen key drives a pretend focus ring: no demo listens to, traps or
   hijacks the real keyboard. Nothing on this page flashes. */
(function(){
  "use strict";
  var $=function(id){return document.getElementById(id);};
  function seg(id,cb){
    var g=$(id);
    g.addEventListener('click',function(e){
      var b=e.target.closest('button[data-v]');if(!b)return;
      g.querySelectorAll('button[data-v]').forEach(function(o){o.setAttribute('aria-pressed',o===b);});
      cb(b.dataset.v);
    });
  }
  function on(id,ev,cb){$(id).addEventListener(ev,cb);}
  function chip(el,ok,passText,failText){el.hidden=false;el.className='chip '+(ok?'pass':'fail');el.textContent=ok?'✓ '+(passText||'Pass'):'✕ '+(failText||'Fail');}
  function chipOff(el){el.hidden=true;el.className='chip';el.textContent='';}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
  function srList(el,lines){el.innerHTML=lines.map(function(l){return '<li'+(l[1]?' class="bad"':'')+'>'+esc(l[0])+'</li>';}).join('');}
  function say(id,t){$(id).textContent=t;}

  /* ================================================================
     2.1.1 Keyboard
     ================================================================ */
  (function(){
    var names=['Email','Card number','Apply coupon','Pay now'];
    var items=[].slice.call(document.querySelectorAll('#kb-mock [data-k]'));
    var mode='fail',idx=-1,coupon=false;
    function paint(){items.forEach(function(el,i){el.classList.toggle('op-vfocus',i===idx);});items[2].classList.toggle('op-done',coupon);}
    function reset(msg){idx=-1;coupon=false;paint();say('kb-out',msg||'Press Tab to move the pretend focus ring. Your goal: apply the coupon, then pay.');}
    seg('kb-seg',function(v){
      mode=v;items[2].dataset.tag=v==='fail'?'<div onclick>':'<button>';
      reset(v==='fail'?'Apply coupon is a div with a click handler. Press Tab and try to reach it.':'Apply coupon is now a real button. Press Tab.');
    });
    on('kb-tab','click',function(){
      var n=idx+1,skipped=false;
      if(mode==='fail'&&n===2){n=3;skipped=true;}
      if(n>3){say('kb-out','Focus has left the page. Press Start over to try again.');idx=-1;paint();return;}
      idx=n;paint();
      say('kb-out',skipped?'Tab jumped straight past Apply coupon. A div is not focusable, so a keyboard can never land on it. Focus is on Pay now.':'Focus is on '+names[idx]+'.'+(idx===2?' Press Enter to apply it.':''));
    });
    on('kb-enter','click',function(){
      if(idx===2){coupon=true;paint();say('kb-out','Coupon applied by keyboard. Enter works on a real button for free. Now Tab to Pay now.');return;}
      if(idx===3){say('kb-out',coupon?'Paid with the discount. Every function worked from the keyboard. This passes 2.1.1.':'Paid full price. The coupon could only be applied with a mouse. This fails 2.1.1.');return;}
      say('kb-out',idx<0?'Nothing has focus yet. Press Tab first.':'Enter in a text field does nothing here. Keep tabbing.');
    });
    on('kb-reset','click',function(){reset();});
  })();

  /* ================================================================
     2.1.2 No Keyboard Trap
     ================================================================ */
  (function(){
    var names=['Search','Message','Send','Checkout'];
    var items=[].slice.call(document.querySelectorAll('#kt-mock [data-k]'));
    var mode='fail',idx=-1,loops=0,c=$('kt-chip');
    function paint(){items.forEach(function(el,i){el.classList.toggle('op-vfocus',i===idx);});}
    function inChat(){return idx===1||idx===2;}
    function reset(msg){idx=-1;loops=0;paint();chipOff(c);say('kt-out',msg||'Press Tab to move through the page. Your goal is Checkout.');}
    function move(d){
      if(mode==='fail'&&inChat()){
        idx=idx===1?2:1;loops++;paint();
        if(loops>=2){chip(c,false,'','Trapped');say('kt-out','Focus bounced back to '+names[idx]+'. Tab and Shift+Tab only cycle inside the chat. This is a keyboard trap and fails 2.1.2. Try Esc.');}
        else say('kt-out','Focus is on '+names[idx]+'.');
        return;
      }
      var n=idx+d;
      if(n<0){say('kt-out','That is the start of the page.');return;}
      if(n>3){say('kt-out','That is the end of the page.');return;}
      idx=n;paint();
      if(idx===3){chip(c,true,'Got out');say('kt-out','Focus reached Checkout. Tab moved into the chat and out again. This passes 2.1.2.');return;}
      say('kt-out','Focus is on '+names[idx]+'.');
    }
    seg('kt-seg',function(v){mode=v;reset(v==='fail'?'This widget catches Tab on its last field and sends focus back to its first. Press Tab.':'This widget lets Tab carry on, and Esc closes it. Press Tab.');});
    on('kt-tab','click',function(){move(1);});
    on('kt-stab','click',function(){move(-1);});
    on('kt-esc','click',function(){
      if(!inChat()){say('kt-out','Esc has nothing to close here.');return;}
      if(mode==='fail'){say('kt-out','Esc does nothing. The widget ignores it and gives no other instructions. You are still stuck on '+names[idx]+'.');return;}
      idx=3;paint();chip(c,true,'Got out');say('kt-out','Esc closed the chat and focus moved on to Checkout. A standard way out is all 2.1.2 asks for.');
    });
    on('kt-reset','click',function(){reset();});
    chipOff(c);
  })();

  /* ================================================================
     2.1.4 Character Key Shortcuts
     ================================================================ */
  (function(){
    var start=[['Sam','Dinner Friday?'],['Bank','Your statement is ready'],['Ana','Draft chapter notes'],['Landlord','Lease renewal'],['Gym','Class times'],['Dad','Photos from the weekend']];
    var mail,sel,mode='fail';
    var phrase='sounds good see you at ten';
    function reset(){mail=start.map(function(m){return {from:m[0],subj:m[1],star:false,state:''};});sel=0;$('ck-typed').textContent='';paint();}
    function paint(){
      $('ck-mail').innerHTML=mail.map(function(m){
        return '<div class="'+(m.state?'op-gone':'')+'"><b>'+esc(m.from)+'</b> '+esc(m.subj)+'<span>'+(m.state||'')+(m.star?' ★':'')+'</span></div>';
      }).join('');
    }
    function next(){while(sel<mail.length&&mail[sel].state)sel++;}
    function shortcutsOn(){return mode==='fail'||!$('ck-off').checked;}
    seg('ck-seg',function(v){mode=v;$('ck-off-wrap').hidden=v!=='pass';reset();say('ck-out',v==='fail'?'Single-key shortcuts are always on. Press the dictate button.':'This build has a setting to turn single-key shortcuts off. It is on (shortcuts off) below. Press the dictate button.');});
    on('ck-say','click',function(){
      reset();
      if(!shortcutsOn()){$('ck-typed').textContent='Reply: '+phrase;say('ck-out','Shortcuts are off, so every letter went into the reply as text. Nothing in the inbox changed. This passes 2.1.4.');return;}
      var log={archived:0,deleted:0,starred:0};
      phrase.split('').forEach(function(ch){
        next();if(sel>=mail.length)return;
        if(ch==='a'){mail[sel].state='archived';log.archived++;}
        else if(ch==='d'){mail[sel].state='deleted';log.deleted++;}
        else if(ch==='s'){mail[sel].star=!mail[sel].star;log.starred++;}
      });
      paint();
      $('ck-typed').textContent='Reply: (empty)';
      say('ck-out','Every “s”, “d” and “a” in your sentence fired a shortcut: '+log.deleted+' deleted, '+log.archived+' archived, '+log.starred+' star toggles. Nothing reached the reply. '+(mode==='fail'?'This fails 2.1.4.':'You turned the shortcuts back on, so the setting could not protect you.'));
    });
    on('ck-reset','click',function(){reset();say('ck-out','Inbox restored.');});
    $('ck-off').addEventListener('change',function(){reset();});
    reset();
  })();

  /* ================================================================
     2.2.1 Timing Adjustable
     ================================================================ */
  (function(){
    var mode='fail',left=30,timer=null,extends_=0,c=$('ta-chip');
    function fmt(s){return '0:'+(s<10?'0':'')+s;}
    function stop(){clearInterval(timer);timer=null;}
    function paint(){
      $('ta-clock').textContent=fmt(Math.max(0,left));
      if(!$('ta-warn').hidden)say('ta-warn-t','Your session ends in '+left+' seconds.');
    }
    function reset(msg){stop();left=30;extends_=0;$('ta-warn').hidden=true;$('ta-lost').hidden=true;$('ta-mock').classList.remove('op-expired');paint();chipOff(c);say('ta-out',msg||'You type slowly and need about a minute. The session allows 30 seconds. Press Start typing.');}
    function expire(){
      stop();left=0;$('ta-warn').hidden=true;$('ta-lost').hidden=false;$('ta-mock').classList.add('op-expired');paint();
      if(mode==='fail'){chip(c,false,'','Data lost');say('ta-out','Time ran out with no warning and your answers were wiped. There was no way to turn off, adjust or extend the limit. This fails 2.2.1.');}
      else{chip(c,true,'Warned in time');say('ta-out','You ignored the warning, so the session ended. That is allowed: you had 20 seconds and a one-press way to extend. Press Start typing to retry.');}
    }
    function tick(){
      left--;
      if(mode==='pass'&&left===20&&$('ta-warn').hidden){$('ta-warn').hidden=false;say('ta-out','Warning shown with 20 seconds to go. Press Stay signed in.');}
      if(left<=0){expire();return;}
      paint();
    }
    seg('ta-seg',function(v){mode=v;reset(v==='fail'?'This session ends silently after 30 seconds. Press Start typing.':'This session warns you 20 seconds before it ends. Press Start typing.');});
    on('ta-start','click',function(){reset('Typing… the clock is running. The demo clock moves in real seconds.');timer=setInterval(tick,1000);});
    on('ta-skip','click',function(){
      if(!timer){say('ta-out','Press Start typing first.');return;}
      var target=left-10;
      if(mode==='pass'&&$('ta-warn').hidden&&target<20)target=21;
      left=Math.max(1,target);tick();
    });
    on('ta-extend','click',function(){
      extends_++;left=30;$('ta-warn').hidden=true;paint();chip(c,true,'Extended');
      say('ta-out','Extended with one press ('+extends_+' so far). The site must allow this at least ten times. This passes 2.2.1.');
    });
    reset();
  })();

  /* ================================================================
     2.2.2 Pause, Stop, Hide
     ================================================================ */
  (function(){
    var slides=['Winter sale: 30% off coats','Free delivery this weekend','New: waterproof boots'];
    var mode='fail',i=0,timer=null,ticks=0,paused=false,c=$('ps-chip'),pb=$('ps-pause');
    function paint(){
      say('ps-slide',slides[i]);say('ps-n','Slide '+(i+1)+' of 3');
      [].forEach.call($('ps-dots').children,function(d,k){d.classList.toggle('on',k===i);});
    }
    function stop(){clearInterval(timer);timer=null;}
    function step(){
      i=(i+1)%3;ticks++;paint();
      if(ticks===2&&mode==='fail'){chip(c,false,'','No way to stop');say('ps-out','Six seconds and still moving, beside text you are trying to read, with nothing to pause it. This fails 2.2.2.');}
      if(ticks>=10){stop();say('ps-out',$('ps-out').textContent+' (The demo stops itself after 30 seconds. The real page would not.)');}
    }
    function reset(){stop();i=0;ticks=0;paused=false;pb.textContent='Pause slides';paint();chipOff(c);}
    seg('ps-seg',function(v){mode=v;pb.hidden=v!=='pass';reset();say('ps-out',v==='fail'?'No controls. Press Load the page.':'A Pause slides button sits right before the slides. Press Load the page.');});
    on('ps-load','click',function(){
      reset();timer=setInterval(step,3000);
      say('ps-out',mode==='fail'?'The carousel started by itself. Try to read the delivery text below it.':'The carousel started by itself. Press Pause slides.');
    });
    pb.addEventListener('click',function(){
      if(!timer&&!paused){say('ps-out','Press Load the page first.');return;}
      paused=!paused;
      if(paused){stop();pb.textContent='Play slides';chip(c,true,'Paused');say('ps-out','Paused on slide '+(i+1)+'. Press Play to carry on from here. This passes 2.2.2.');}
      else{timer=setInterval(step,3000);pb.textContent='Pause slides';say('ps-out','Playing again from slide '+(i+1)+'.');}
    });
    paint();chipOff(c);
  })();

  /* ================================================================
     2.3.1 Three Flashes or Below Threshold (+ 2.3.2)
     Static diagram only. No animation, no flashing.
     ================================================================ */
  (function(){
    var pats={
      big5:{ticks:[0,2,4,6,8],w:60,h:60,txt:'Five flashes in one second over an area much larger than the threshold box. This is the pattern that can trigger seizures. Fails both.'},
      small5:{ticks:[0,2,4,6,8],w:10,h:10,txt:'Still five flashes, but the area is far smaller than the threshold box, so it is below the general flash threshold. Passes 2.3.1 (assuming no saturated red). 2.3.2 has no size exception, so it fails AAA.'},
      three:{ticks:[0,3,6],w:60,h:60,txt:'Three flashes in the second. That is the limit, so the size no longer matters. Passes both.'}
    };
    function paint(v){
      var p=pats[v],h='';
      for(var k=0;k<10;k++)h+='<i'+(p.ticks.indexOf(k)>-1?' class="op-fl"':'')+'></i>';
      $('fl-strip').innerHTML=h;
      var a=$('fl-area');a.style.width=p.w+'%';a.style.height=p.h+'%';
      say('fl-count','Flashes in this second: '+p.ticks.length);
      var n=p.ticks.length,small=p.w<33.3&&p.h<33.3;
      chip($('fl-c1'),n<=3||small);chip($('fl-c2'),n<=3);
      say('fl-out',p.txt);
    }
    seg('fl-seg',paint);paint('big5');
  })();

  /* ================================================================
     2.4.1 Bypass Blocks
     ================================================================ */
  (function(){
    var nav=['Home','News','Sport','Weather','Travel','Money','Health','Science','Culture','Food','Podcasts','Sign in'];
    var mode='fail',seq,idx=-1,presses=0,landed=false;
    function build(){
      seq=[];var h='';
      if(mode==='pass'){h+='<span class="op-by-skip" data-s="skip">Skip to main content</span>';}
      h+='<div class="op-by-nav">'+nav.map(function(n,i){return '<span data-s="n'+i+'">'+n+'</span>';}).join('')+'</div>';
      h+='<div class="op-by-main" id="by-main"><b>Rail strike called off</b><span data-s="main">Read the report</span></div>';
      $('by-mock').innerHTML=h;
      if(mode==='pass')seq.push('skip');
      nav.forEach(function(n,i){seq.push('n'+i);});seq.push('main');
    }
    function paint(){
      var cur=idx>=0?seq[idx]:null;
      $('by-mock').querySelectorAll('[data-s]').forEach(function(el){el.classList.toggle('op-vfocus',el.dataset.s===cur);});
      $('by-main').classList.toggle('op-land',landed);
    }
    function reset(msg){idx=-1;presses=0;landed=false;build();paint();say('by-out',msg||'Press Tab until focus reaches the article’s first link, Read the report.');}
    function arrive(){
      say('by-out',mode==='fail'?'Reached Read the report after '+presses+' presses, through every menu link. On every page. Nothing let you skip the menu, so this fails 2.4.1.':'Reached Read the report in '+presses+' presses: Tab, Enter on the skip link, Tab. This passes 2.4.1.');
    }
    seg('by-seg',function(v){mode=v;reset(v==='fail'?'No skip link. Press Tab and count.':'A skip link is the first thing in the page. It appears when it gets focus. Press Tab.');});
    on('by-tab','click',function(){
      presses++;landed=false;
      if(idx===-2){idx=seq.indexOf('main');}else idx++;
      if(idx>=seq.length){reset('Focus left the page. Start again.');return;}
      paint();
      var cur=seq[idx];
      if(cur==='main'){arrive();return;}
      if(cur==='skip'){say('by-out','Focus is on Skip to main content. Press Enter.');return;}
      say('by-out','Focus is on the menu link '+nav[+cur.slice(1)]+'. Presses so far: '+presses+'.');
    });
    on('by-enter','click',function(){
      if(idx===-2){say('by-out','You are at the start of the main content. Press Tab.');return;}
      if(idx<0){say('by-out','Nothing has focus yet. Press Tab.');return;}
      var cur=seq[idx];
      if(cur==='skip'){presses++;landed=true;idx=-2;paint();say('by-out','Jumped to the main content. The next Tab goes to the first link inside it.');return;}
      if(cur==='main'){say('by-out','That would open the report. You made it.');return;}
      say('by-out','Enter would open the '+nav[+cur.slice(1)]+' page. That is not where you are going. Keep tabbing.');
    });
    on('by-reset','click',function(){reset();});
    reset();
  })();

  /* ================================================================
     2.4.2 Page Titled
     ================================================================ */
  (function(){
    var t={fail:['Untitled','Home','Home'],pass:['Order confirmed · Kiwi Books','Search: tide tables · Kiwi Books','Your basket (2 items) · Kiwi Books']};
    function paint(v){
      $('pt-tabs').innerHTML=t[v].map(function(x,i){return '<span'+(i===0?' class="on"':'')+'>'+esc(x)+'</span>';}).join('');
      srList($('pt-sr'),t[v].map(function(x){return [x+', browser tab',v==='fail'];}));
      chip($('pt-chip'),v==='pass',v==='pass'?'Each title names its page':'','Titles say nothing');
    }
    seg('pt-seg',paint);paint('fail');
  })();

  /* ================================================================
     2.4.3 Focus Order
     ================================================================ */
  (function(){
    var orders={fail:[0,3,1,4,2,5],pass:[0,1,2,3,4,5]};
    var names=['First name','Last name','Street address','City','Postcode','Continue to payment'];
    var items=[].slice.call(document.querySelectorAll('#fo-mock [data-i]'));
    var mode='fail',step=-1,c=$('fo-chip');
    function paint(){
      items.forEach(function(el){el.classList.remove('op-vfocus');el.querySelector('small').textContent='';});
      for(var s=0;s<=step;s++)items[orders[mode][s]].querySelector('small').textContent=s+1;
      if(step>=0)items[orders[mode][step]].classList.add('op-vfocus');
    }
    function reset(msg){step=-1;paint();chipOff(c);say('fo-out',msg||'Press Tab. The small numbers show the order focus has taken so far.');}
    seg('fo-seg',function(v){mode=v;reset(v==='fail'?'This form sets tabindex 1 to 6 by hand, and got them wrong. Press Tab.':'No tabindex. The DOM is in reading order. Press Tab.');});
    on('fo-tab','click',function(){
      if(step>=5){reset('Back to the start. Press Tab.');return;}
      step++;paint();
      var i=orders[mode][step],prev=step>0?orders[mode][step-1]:-1;
      var jump=step>0&&i!==prev+1;
      if(step===5){
        chip(c,mode==='pass',mode==='pass'?'Order preserved':'','Order scrambled');
        say('fo-out',mode==='pass'?'Left to right, top to bottom, the way the form reads. This passes 2.4.3.':'Focus zig-zagged: First, City, Last, Postcode, Street. Someone typing without looking will put their city in the surname field. This fails 2.4.3.');
        return;
      }
      say('fo-out','Focus is on '+names[i]+'.'+(jump?' It skipped ahead of where your eyes expected it.':''));
    });
    on('fo-reset','click',function(){reset();});
    chipOff(c);
  })();

  /* ================================================================
     2.4.4 Link Purpose (In Context) + 2.4.9 Link Purpose (Link Only)
     ================================================================ */
  (function(){
    var stories=[['Bus fares rise in March','Weekly passes stay the same price.'],['New night service to the airport','Buses run every 30 minutes after midnight.'],['Harbour Road stop closes','Use the stop on Quay Street until May.']];
    var msgs={
      bare:'“Read more” sits in its own paragraph, so its context is in a different paragraph and cannot be determined from the link. Three identical links, three destinations. Fails 2.4.4 and 2.4.9.',
      ctx:'“Read more” now ends the sentence it belongs to. A screen reader user can query the surrounding sentence, so 2.4.4 passes. In the links list on its own it is still ambiguous, so 2.4.9 (AAA) fails.',
      full:'The headline is the link. It makes sense anywhere, even read alone in a list. Passes 2.4.4 and 2.4.9.'
    };
    function paint(v){
      $('lp-mock').innerHTML=stories.map(function(s){
        if(v==='bare')return '<div class="op-story"><span>'+s[0]+'. '+s[1]+'</span><span><u>Read more</u></span></div>';
        if(v==='ctx')return '<div class="op-story"><span>'+s[0]+'. '+s[1]+' <u>Read more</u></span></div>';
        return '<div class="op-story"><span><u>'+s[0]+'</u>. '+s[1]+'</span></div>';
      }).join('');
      srList($('lp-sr'),stories.map(function(s){return v==='full'?[s[0]+', link',0]:['Read more, link',1];}));
      chip($('lp-c1'),v!=='bare');chip($('lp-c2'),v==='full');
      say('lp-out',msgs[v]);
    }
    seg('lp-seg',paint);paint('bare');
  })();

  /* ================================================================
     2.4.5 Multiple Ways
     ================================================================ */
  (function(){
    var ways={
      menu:['Use the menu','Help › Travel › On board › Lost property. You opened Help › Fares first, backed out, then guessed On board. 6 clicks.'],
      search:['Search','Typed “lost”. First result: Lost property. 2 steps.'],
      map:['Site map','Opened the site map and scanned the L entries: Lost property. 2 steps.']
    };
    var mode='fail';
    function paint(){
      var list=mode==='fail'?['menu']:['menu','search','map'];
      $('mw-mock').innerHTML='<p class="op-small"><b>Ways to reach a page on this site</b></p><div class="op-ways">'+list.map(function(k){return '<span>'+ways[k][0]+'</span>';}).join('')+'</div><p class="op-path" id="mw-path">&nbsp;</p>';
      $('mw-tries').innerHTML=list.map(function(k){return '<button class="btn" type="button" data-w="'+k+'">'+ways[k][0]+'</button>';}).join('');
      chip($('mw-chip'),mode==='pass',mode==='pass'?'3 ways':'','Only 1 way');
    }
    seg('mw-seg',function(v){mode=v;paint();say('mw-out',v==='fail'?'Only the menu. If you do not think like the person who built it, you are stuck. Fails 2.4.5.':'Menu, search and site map. Pick whichever suits you. Passes 2.4.5.');});
    $('mw-tries').addEventListener('click',function(e){
      var b=e.target.closest('button[data-w]');if(!b)return;
      $('mw-path').textContent=ways[b.dataset.w][1];
      say('mw-out',ways[b.dataset.w][1]+(mode==='fail'?' That was the only route there is.':''));
    });
    paint();
  })();

  /* ================================================================
     2.4.6 Headings and Labels
     ================================================================ */
  (function(){
    var lines={
      fail:[['Heading level 2: Section 2',1],['Field 1, edit text',1],['Field 2, edit text',1],['Heading level 2: More',1],['Details, edit text',1],['Go, button',1]],
      pass:[['Heading level 2: Delivery address',0],['Street address, edit text',0],['Postcode, edit text',0],['Heading level 2: Delivery instructions',0],['Where to leave the parcel, edit text',0],['Save delivery address, button',0]]
    };
    function paint(v){srList($('hl-sr'),lines[v]);chip($('hl-chip'),v==='pass',v==='pass'?'Each one says what it is for':'','Says nothing out of context');}
    seg('hl-seg',paint);paint('fail');
  })();

  /* ================================================================
     2.4.7 Focus Visible + 2.4.13 Focus Appearance
     ================================================================ */
  (function(){
    var nav=$('fv-nav'),btns=[].slice.call(nav.querySelectorAll('button'));
    var style='none',idx=3,tally={none:[0,0],faint:[0,0],strong:[0,0]};
    var text={
      none:'The outline is gone. Press Lose my place, then tap where you think focus is.',
      faint:'A 1px dotted outline in a pale colour. It is visible, so 2.4.7 passes on its own. But an outline the site styles must reach 3:1 contrast under 1.4.11 (AA), and this one is about 1.6:1, so the page still fails AA. It also fails 2.4.13. Can you spot it at a glance?',
      strong:'A 3px outline with clear contrast and a gap around it. That beats a 2px perimeter at 3:1, so it meets 2.4.13 too. Press Lose my place.'
    };
    function paint(){btns.forEach(function(b,i){b.classList.toggle('op-isf',i===idx);b.classList.remove('op-reveal');});}
    function verdict(){
      chip($('fv-c1'),style!=='none',style==='faint'?'Visible, barely':'Pass','Invisible');
      chip($('fv-c2'),style==='strong');
      chip($('fv-c3'),style==='strong','Pass',style==='none'?'No ring':'Below 3:1');
    }
    function tallyPaint(){say('fv-tally','Correct guesses · none '+tally.none.join('/')+' · faint '+tally.faint.join('/')+' · strong '+tally.strong.join('/'));}
    seg('fv-seg',function(v){style=v;nav.className='op-nav op-fs-'+v;paint();verdict();say('fv-out',text[v]);});
    function stepF(d){idx=(idx+d+6)%6;paint();say('fv-out','Focus moved one step. Where is it now?');}
    on('fv-tab','click',function(){stepF(1);});
    on('fv-stab','click',function(){stepF(-1);});
    on('fv-lose','click',function(){var n;do{n=Math.floor(Math.random()*6);}while(n===idx);idx=n;paint();say('fv-out','You looked away and came back. Focus is somewhere in the menu. Tap where you think it is.');});
    btns.forEach(function(b,i){
      b.addEventListener('click',function(){
        var ok=i===idx;tally[style][1]++;if(ok)tally[style][0]++;tallyPaint();
        btns.forEach(function(o){o.classList.remove('op-reveal');});btns[idx].classList.add('op-reveal');
        say('fv-out',ok?'Correct, focus is on '+btns[idx].textContent+'.'+(style==='none'?' With no outline that was a guess.':''):'No. Focus is on '+btns[idx].textContent+', now ringed. A keyboard user would have just activated the wrong thing.');
      });
    });
    paint();verdict();
  })();

  /* ================================================================
     2.4.11 Focus Not Obscured (Minimum) + 2.4.12 (Enhanced)
     ================================================================ */
  (function(){
    var VP=220,ITEM=40,GAP=8,PAD=10,N=8;
    var cfg={full:{bh:72,pad:0},part:{bh:24,pad:0},pad:{bh:72,pad:80}};
    var mode='full',idx=-1,scroll=0,list=$('fn-list'),banner=$('fn-banner');
    var h='';for(var i=0;i<N;i++)h+='<div>Story '+(i+1)+': read the full article</div>';list.innerHTML=h;
    var items=[].slice.call(list.children);
    function paint(){
      var c=cfg[mode];
      banner.style.height=c.bh+'px';banner.style.fontSize=c.bh<40?'12px':'';banner.style.lineHeight=c.bh<40?'1.1':'';
      list.style.transform='translateY('+(-scroll)+'px)';
      items.forEach(function(el,k){el.classList.toggle('op-vfocus',k===idx);});
    }
    function reset(msg){idx=-1;scroll=0;paint();say('fn-out',msg||'Press Tab to move focus down the list. The browser scrolls just enough to bring each item into the window.');}
    function verdict(){
      var v={full:[false,false],part:[true,false],pad:[true,true]}[mode];
      chip($('fn-c1'),v[0]);chip($('fn-c2'),v[1]);
    }
    seg('fn-seg',function(v){mode=v;reset();verdict();});
    on('fn-tab','click',function(){
      if(idx>=N-1){reset('Back to the top. Press Tab.');return;}
      idx++;
      var c=cfg[mode],top=PAD+idx*(ITEM+GAP),bot=top+ITEM,limit=VP-c.pad;
      if(bot>scroll+limit)scroll=bot-limit;
      paint();
      var visTop=Math.max(top-scroll,0),visBot=Math.min(bot-scroll,VP-c.bh),vis=Math.max(0,visBot-visTop);
      var name='Story '+(idx+1);
      if(vis<=0)say('fn-out','Focus is on '+name+', but it is completely behind the cookie banner. You cannot see where you are. This fails 2.4.11.');
      else if(vis<ITEM)say('fn-out','Focus is on '+name+'. The banner hides part of it, but some of the item and its ring still show. Enough for 2.4.11, not for 2.4.12.');
      else say('fn-out','Focus is on '+name+' and fully visible'+(mode==='pad'?', because scroll-padding keeps it clear of the banner.':'.'));
    });
    on('fn-reset','click',function(){reset();});
    paint();verdict();
  })();

  /* ================================================================
     2.5.1 Pointer Gestures
     ================================================================ */
  (function(){
    var mode='fail',z=1,c=$('pg-chip');
    function paint(){
      $('pg-in').style.transform='scale('+z+')';say('pg-z','Zoom '+z+'×');
    }
    seg('pg-seg',function(v){
      mode=v;z=1;paint();chipOff(c);$('pg-btns').hidden=v!=='pass';
      say('pg-out',v==='fail'?'The only way to zoom is a two-finger pinch. Press Try to pinch.':'Pinch still works, and + and − buttons sit under the map. Try both.');
    });
    on('pg-try','click',function(){
      if(mode==='fail'){chip(c,false,'','No single-pointer way');say('pg-out','A pinch needs two points of contact. Your one pointer just pans the map. You cannot zoom, so the station names stay unreadable. This fails 2.5.1.');}
      else say('pg-out','The pinch still fails with one pointer, and that is fine. Use the + button instead.');
    });
    on('pg-plus','click',function(){z=Math.min(3,z+1);paint();chip(c,true,'Zoomed with a tap');say('pg-out','Zoomed to '+z+'× with a single tap. This passes 2.5.1.');});
    on('pg-minus','click',function(){z=Math.max(1,z-1);paint();say('pg-out','Zoomed out to '+z+'×.');});
    paint();chipOff(c);
  })();

  /* ================================================================
     2.5.2 Pointer Cancellation
     ================================================================ */
  (function(){
    var mode='fail',down=false,off=false,gone=false,c=$('pc-chip'),del=$('pc-del'),file=$('pc-file');
    function paint(){
      del.classList.toggle('op-pressed',down&&!off);del.classList.toggle('op-off',down&&off);
      file.classList.toggle('op-gone',gone);
    }
    function reset(msg){down=false;off=false;gone=false;paint();chipOff(c);say('pc-out',msg||'Your hand shakes and lands on Delete. You notice straight away. Follow the steps.');}
    seg('pc-seg',function(v){mode=v;reset(v==='fail'?'This Delete fires the moment your finger touches it. Follow the steps.':'This Delete is a native button using the click event. Follow the steps.');});
    on('pc-down','click',function(){
      if(gone){say('pc-out','The file is already gone. Press Start over.');return;}
      down=true;off=false;
      if(mode==='fail'){gone=true;paint();chip(c,false,'','Deleted on touch');say('pc-out','Deleted the instant you touched it. There was no chance to slide away, and no undo. This fails 2.5.2.');return;}
      paint();say('pc-out','Button pressed, nothing has happened yet. Slide off to cancel, or lift to confirm.');
    });
    on('pc-slide','click',function(){
      if(gone){say('pc-out','Too late. The file was deleted on touch-down.');return;}
      if(!down){say('pc-out','Put your finger down first.');return;}
      off=true;paint();say('pc-out','Your finger is off the button. Now lift it.');
    });
    on('pc-up','click',function(){
      if(gone&&mode==='fail'){say('pc-out','Lifting changes nothing. The file was deleted on touch-down.');return;}
      if(!down){say('pc-out','Put your finger down first.');return;}
      down=false;
      if(off){off=false;paint();chip(c,true,'Cancelled');say('pc-out','You lifted off the button, so the click never happened. Your thesis is safe. This passes 2.5.2.');}
      else{gone=true;paint();chip(c,true,'Deliberate');say('pc-out','You lifted on the button, so it deleted, as intended. The up-event is the commitment point. An undo would make it even safer.');}
    });
    on('pc-reset','click',function(){reset();});
    chipOff(c);
  })();

  /* ================================================================
     2.5.3 Label in Name
     ================================================================ */
  (function(){
    var mode='fail',c=$('ln-chip');
    function paint(){say('ln-name',mode==='fail'?'aria-label="Find products"':'aria-label="Search products"');chipOff(c);}
    seg('ln-seg',function(v){mode=v;paint();say('ln-out',v==='fail'?'The button shows “Search” but its accessible name is “Find products”. Press the say button.':'The accessible name starts with the visible word “Search”. Press the say button.');});
    on('ln-say','click',function(){
      if(mode==='fail'){chip(c,false,'','No match');say('ln-out','Voice control heard “Click Search” but nothing on the page is named Search. It shows numbered overlays and asks you to pick. This fails 2.5.3.');}
      else{chip(c,true,'Matched');say('ln-out','Matched “Search products”. The search ran first time. This passes 2.5.3.');}
    });
    paint();
  })();

  /* ================================================================
     2.5.4 Motion Actuation
     ================================================================ */
  (function(){
    var words='Meet at the north entrance at noon'.split(' ');
    var mode='fail',typed=[],c=$('ma-chip');
    function paint(){$('ma-note').textContent=typed.length?typed.join(' '):'(empty note)';}
    function reset(){typed=[];paint();chipOff(c);}
    seg('ma-seg',function(v){mode=v;$('ma-ctrl').hidden=v!=='pass';$('ma-shake').checked=false;reset();
      say('ma-out',v==='fail'?'Shaking is the only way to undo, and it cannot be switched off. Type, then roll over a kerb.':'There is an Undo button, and Shake to undo is off. Type, then roll over a kerb.');});
    on('ma-type','click',function(){if(typed.length<words.length){typed.push(words[typed.length]);paint();say('ma-out','Typed: '+typed.join(' '));}else say('ma-out','Note finished.');});
    on('ma-bump','click',function(){
      var react=mode==='fail'||$('ma-shake').checked;
      if(!react){chip(c,true,'Ignored the jolt');say('ma-out','The phone jolted on its mount and nothing happened, because responding to motion is off. This passes 2.5.4.');return;}
      var lost=typed.length;typed=[];paint();
      if(mode==='fail'){chip(c,false,'','Undone by accident');say('ma-out','The jolt counted as a shake: Undo typing. '+lost+' words gone, and no button to get them back or stop it happening. This fails 2.5.4.');}
      else say('ma-out','You switched Shake to undo on, so the jolt erased '+lost+' words. Untick it: the off switch is what protects mounted devices.');
    });
    on('ma-undo','click',function(){if(typed.length){typed.pop();paint();say('ma-out','Undo removed the last word, with an ordinary button.');}else say('ma-out','Nothing to undo.');});
    reset();
  })();

  /* ================================================================
     2.5.7 Dragging Movements
     ================================================================ */
  (function(){
    var start=['Buy milk','Call the dentist','Pay rent','Book flights'];
    var items=start.slice(),mode='fail',c=$('dm-chip'),list=$('dm-list');
    function render(focusName,focusDir){
      list.innerHTML=items.map(function(n,i){
        var h='<li><button type="button" class="op-handle" data-drag="'+i+'" aria-label="Drag to reorder '+esc(n)+'">☰</button><span>'+esc(n)+'</span>';
        if(mode==='pass'){
          h+='<button type="button" class="btn" data-mv="-1" data-i="'+i+'"'+(i===0?' disabled':'')+'>Move up<span class="vh">: '+esc(n)+'</span></button>';
          h+='<button type="button" class="btn" data-mv="1" data-i="'+i+'"'+(i===items.length-1?' disabled':'')+'>Move down<span class="vh">: '+esc(n)+'</span></button>';
        }
        return h+'</li>';
      }).join('');
      if(focusName){
        var k=items.indexOf(focusName),b=list.querySelector('[data-mv="'+focusDir+'"][data-i="'+k+'"]');
        if(!b||b.disabled)b=list.querySelector('[data-mv="'+(-focusDir)+'"][data-i="'+k+'"]');
        if(b)b.focus();
      }
    }
    function verdict(){
      if(items[0]==='Pay rent'){chip(c,true,'Done without dragging');say('dm-out','Pay rent is at the top, using single taps only. This passes 2.5.7.');}
    }
    seg('dm-seg',function(v){mode=v;items=start.slice();render();chipOff(c);
      say('dm-out',v==='fail'?'Only the ☰ handles reorder the list, by press, hold and drag. Tap one.':'Each item now has Move up and Move down buttons. Get Pay rent to the top.');});
    list.addEventListener('click',function(e){
      var d=e.target.closest('[data-drag]');
      if(d){
        if(mode==='fail'){chip(c,false,'','Drag required');say('dm-out','The handle only responds to press, hold and move. A single tap does nothing, so you cannot reorder the list at all. This fails 2.5.7.');}
        else say('dm-out','The handle still needs a drag. Use the Move buttons instead.');
        return;
      }
      var b=e.target.closest('[data-mv]');if(!b)return;
      var i=+b.dataset.i,dir=+b.dataset.mv,j=i+dir;
      if(j<0||j>=items.length)return;
      var name=items[i];items[i]=items[j];items[j]=name;
      render(name,dir);
      say('dm-out','Moved '+name+' to position '+(j+1)+' of '+items.length+'.');
      verdict();
    });
    render();chipOff(c);
  })();

  /* ================================================================
     2.5.8 Target Size (Minimum) + 2.5.5 Target Size (Enhanced)
     ================================================================ */
  (function(){
    var grid=$('ts-grid'),size=$('ts-size'),gap=$('ts-gap'),hit=0,miss=0,onI=5,cells=[];
    var presets={tiny:[14,2],spaced:[16,8],aa:[24,2],aaa:[44,4]};
    for(var i=0;i<12;i++){var d=document.createElement('div');d.className='op-t';grid.appendChild(d);cells.push(d);}
    function score(){say('ts-hit',hit);say('ts-miss',miss);var n=hit+miss;say('ts-acc',n?Math.round(hit/n*100)+'%':'–');}
    function pick(){var n;do{n=Math.floor(Math.random()*12);}while(n===onI);onI=n;cells.forEach(function(c,k){c.classList.toggle('op-on',k===onI);});}
    function layout(){
      var s=+size.value,g=+gap.value;
      say('ts-size-v',s);say('ts-gap-v',g);
      grid.style.gap=g+'px';
      cells.forEach(function(c){c.style.width=s+'px';c.style.height=s+'px';});
      var aa=s>=24||s+g>=24;
      chip($('ts-c1'),aa,s>=24?'24px or more':'Passes via spacing','Too small and too close');
      chip($('ts-c2'),s>=44,'44px or more','Under 44px');
      hit=0;miss=0;score();
    }
    seg('ts-seg',function(v){size.value=presets[v][0];gap.value=presets[v][1];layout();});
    function manual(){document.querySelectorAll('#ts-seg button').forEach(function(b){b.setAttribute('aria-pressed','false');});layout();}
    $('ts-board').addEventListener('click',function(e){
      var c=e.target.closest?e.target.closest('.op-t'):null;
      if(c&&c.classList.contains('op-on'))hit++;else miss++;
      score();pick();
    });
    size.addEventListener('input',manual);gap.addEventListener('input',manual);
    $('ts-circ').addEventListener('change',function(e){grid.classList.toggle('op-circles',e.target.checked);});
    cells[onI].classList.add('op-on');layout();
  })();

})();
