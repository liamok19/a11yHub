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
  function chip(el,ok,passText,failText){el.className='chip '+(ok?'pass':'fail');el.textContent=ok?'✓ '+(passText||'Pass'):'✕ '+(failText||'Fail');}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  /* lines: [text, bad, voiceTag] */
  function srList(el,lines){
    el.innerHTML=lines.map(function(l){
      return '<li'+(l[1]?' class="bad"':'')+'>'+(l[2]?'<span class="un-v">'+esc(l[2])+'</span> ':'')+esc(l[0])+'</li>';
    }).join('');
  }

  /* ---------- 3.1.1 language of page ---------- */
  var lpMode='fail';
  var FR='Bonjour, bienvenue à la boulangerie. Nos croissants sont faits chaque matin.';
  function lpPaint(){
    var f=lpMode==='fail';
    $('un-lp-src').textContent=f?'<html>':'<html lang="fr">';
    srList($('un-lp-sr'),f?[
      ['Voice chosen: English, from the user’s default settings',1,'EN'],
      ['“Bon-joor, bin-ven-yoo ah lah boo-lan-jerry.”',1,'EN'],
      ['“Noss crow-sants sont fates chak mat-in.”',1,'EN']
    ]:[
      ['Voice chosen: French, from lang="fr"',0,'FR'],
      ['“Bonjour, bienvenue à la boulangerie.” with French pronunciation',0,'FR'],
      ['“Nos croissants sont faits chaque matin.”',0,'FR']
    ]);
    chip($('un-lp-chip'),!f);
    $('un-lp-out').textContent=f
      ?'Fails 3.1.1. With no lang attribute the screen reader guesses, usually the user’s default language, and reads French with English rules. The respelling above is a rough illustration of that.'
      :'Passes 3.1.1. The page declares French, so the screen reader switches to a French voice and braille software uses French tables.';
  }
  seg('un-lp-seg',function(v){lpMode=v;lpPaint();});
  if('speechSynthesis' in window && typeof SpeechSynthesisUtterance==='function'){
    var say=$('un-lp-say');say.hidden=false;
    say.addEventListener('click',function(){
      try{
        window.speechSynthesis.cancel();
        var u=new SpeechSynthesisUtterance(FR);
        u.lang=lpMode==='fail'?'en-US':'fr-FR';
        window.speechSynthesis.speak(u);
      }catch(e){}
    });
  }
  lpPaint();

  /* ---------- 3.1.2 language of parts ---------- */
  function lpartsPaint(v){
    var f=v==='fail';
    $('un-lparts-q').classList.toggle('un-ok',!f);
    srList($('un-lparts-sr'),[
      ['“Fresh croissants every morning. Our motto:”',0,'EN'],
      f?['“Lee pane, sest la vee” (French read with English rules)',1,'EN']:['“Le pain, c’est la vie” in a French voice',0,'FR'],
      ['“Bread is life.”',0,'EN']
    ]);
    chip($('un-lparts-chip'),!f);
    $('un-lparts-out').textContent=f
      ?'Fails 3.1.2. The page is English and the phrase is not marked, so the English voice reads the French. “Croissants” is fine either way: it is now an English word.'
      :'Passes 3.1.2. The voice switches to French for the quoted phrase, then back to English.';
  }
  seg('un-lparts-seg',lpartsPaint);lpartsPaint('fail');

  /* ---------- 3.2.1 on focus ---------- */
  var ofMode='fail',ofIdx=-1,ofPop=false;
  var ofNames=['Name','Country','Email','Continue'];
  var ofIns=[].slice.call($('un-of-form').children);
  function ofPaint(msg,bad){
    ofIns.forEach(function(el,i){el.classList.toggle('un-focus',!ofPop&&i===ofIdx);});
    $('un-of-pop').hidden=!ofPop;
    $('un-of-pop').classList.toggle('un-focus',ofPop);
    chip($('un-of-chip'),ofMode==='pass');
    $('un-of-out').textContent=msg;
    $('un-of-out').classList.toggle('un-bad',!!bad);
  }
  function ofReset(){
    ofIdx=-1;ofPop=false;
    ofPaint(ofMode==='fail'
      ?'Fails 3.2.1 when focus reaches Country. Press Tab to move the pretend focus through the form.'
      :'Passes 3.2.1. Press Tab to move the pretend focus. Country opens only when you press Enter.');
  }
  $('un-of-tab').addEventListener('click',function(){
    if(ofPop){ofPop=false;ofIdx=2;ofPaint('You closed the window and had to find your way back. Focus is on Email.');return;}
    ofIdx=(ofIdx+1)%ofNames.length;
    if(ofIdx===1&&ofMode==='fail'){
      ofPop=true;
      ofPaint('Focus landed on Country and, without you activating anything, a new window opened and took focus. That is a change of context on focus.',true);
      return;
    }
    ofPaint('Focus is on '+ofNames[ofIdx]+'. Nothing else happened.');
  });
  $('un-of-enter').addEventListener('click',function(){
    if(ofPop){ofPop=false;ofIdx=1;ofIns[1].querySelector('.un-val').textContent='Portugal';ofPaint('Country chosen: Portugal. Focus is back on Country.');return;}
    if(ofIdx===1){
      ofPop=true;
      ofPaint(ofMode==='fail'?'The picker is open.':'You pressed Enter on Country, so the picker opened. You asked for it, so this is allowed. Press Enter again to choose.');
      return;
    }
    if(ofIdx<0){ofPaint('Press Tab first to put the pretend focus on a field.');return;}
    ofPaint('Enter on '+ofNames[ofIdx]+' does nothing in this mock. Try Country.');
  });
  $('un-of-reset').addEventListener('click',function(){ofIns[1].querySelector('.un-val').textContent='Choose…';ofReset();});
  seg('un-of-seg',function(v){ofMode=v;ofIns[1].querySelector('.un-val').textContent='Choose…';ofReset();});
  ofReset();

  /* ---------- 3.2.2 on input ---------- */
  var oiMode='fail';
  var oiPages={
    uk:['shop.example/uk/contact','<b>Contact us</b><div class="un-in"><span class="un-lab">Your message</span><span class="un-val">Hi, my order #4471 arrived with a cracked lid and I would like a</span></div>'],
    fr:['shop.example/fr/','<b lang="fr">Bienvenue !</b><span>The French home page. Your half-written message is gone.</span>'],
    de:['shop.example/de/','<b lang="de">Willkommen!</b><span>The German home page. Your half-written message is gone.</span>']
  };
  function oiShow(key){$('un-oi-url').textContent=oiPages[key][0];$('un-oi-body').innerHTML=oiPages[key][1];$('un-oi-body').className='un-pbody'+(key==='uk'?'':' un-gone');}
  function oiReset(){
    $('un-oi-sel').value='uk';oiShow('uk');
    $('un-oi-go').hidden=oiMode==='fail';
    chip($('un-oi-chip'),oiMode==='pass');
    $('un-oi-out').textContent=oiMode==='fail'
      ?'Fails 3.2.2. Change the Region select. The mock page will navigate the moment the value changes.'
      :'Passes 3.2.2. Change the Region select: nothing happens until you press Go.';
  }
  $('un-oi-sel').addEventListener('change',function(e){
    var v=e.target.value;
    if(oiMode==='fail'){
      oiShow(v);
      $('un-oi-out').textContent=v==='uk'
        ?'The page reloaded the UK version, but your earlier message was not kept.'
        :'You only changed a setting, yet the page navigated to '+oiPages[v][0]+' and lost your message. With some browsers, arrowing down through a closed select does this on the very first key press.';
      if(v==='uk'){$('un-oi-body').className='un-pbody un-gone';$('un-oi-body').innerHTML='<b>Contact us</b><span>Your message box is empty again.</span>';}
    }else{
      $('un-oi-out').textContent='Region set to '+e.target.options[e.target.selectedIndex].text+'. Nothing moves until you press Go.';
    }
  });
  $('un-oi-go').addEventListener('click',function(){
    var v=$('un-oi-sel').value;
    if(v==='uk'){$('un-oi-out').textContent='You are already on the UK site.';return;}
    oiShow(v);
    $('un-oi-out').textContent='You pressed Go, so the move to '+oiPages[v][0]+' was your request. That is allowed.';
  });
  $('un-oi-back').addEventListener('click',oiReset);
  seg('un-oi-seg',function(v){oiMode=v;oiReset();});
  oiReset();

  /* ---------- 3.2.3 consistent navigation ---------- */
  var NAV=['Home','Products','Pricing','Support'];
  function navHtml(title,items,cur){
    return '<div class="un-page"><span class="un-ph">'+esc(title)+'</span><ul class="un-nav">'+items.map(function(n){return '<li'+(n===cur?' class="un-cur"':'')+'>'+esc(n)+'</li>';}).join('')+'</ul></div>';
  }
  function cnPaint(v){
    var f=v==='fail',p2=f?['Pricing','Support','Home','Products']:NAV;
    $('un-cn-pages').innerHTML=navHtml('Page 1 · Home',NAV,'Home')+navHtml('Page 2 · Pricing',p2,'Pricing');
    srList($('un-cn-sr'),[
      ['Page 1: '+NAV.join(', '),0],
      ['Page 2: '+p2.join(', ')+(f?'':' (Pricing marked current page)'),f]
    ]);
    chip($('un-cn-chip'),!f);
    $('un-cn-out').textContent=f
      ?'Fails 3.2.3. The same links appear on both pages but in a different order, so people who learned “Support is fourth” now land on Home.'
      :'Passes 3.2.3. Same links, same order. The current page is marked, not moved.';
  }
  seg('un-cn-seg',cnPaint);cnPaint('fail');

  /* ---------- 3.2.4 consistent identification ---------- */
  function ciPaint(v){
    var f=v==='fail';
    srList($('un-ci-sr'),[
      ['Page 1: “Search, button”, “Download PDF, button”',0],
      f?['Page 2: “Find, button”, “Get file, button”',1]:['Page 2: “Search, button”, “Download PDF, button”',0]
    ]);
    chip($('un-ci-chip'),!f);
    $('un-ci-out').textContent=f
      ?'Fails 3.2.4. The buttons do the same job on both pages but have different names. A voice control user who says “click Search” on page 2 gets nothing.'
      :'Passes 3.2.4. The same function has the same name on every page.';
  }
  seg('un-ci-seg',ciPaint);ciPaint('fail');

  /* ---------- 3.2.6 consistent help ---------- */
  function chPage(title,helpTop){
    var h='<div class="un-page"><span class="un-ph">'+esc(title)+'</span><div class="un-wire">';
    h+='<span class="un-blk">Logo · Nav</span>'+(helpTop?'<span class="un-blk un-help">Help chat</span>':'');
    h+='<span class="un-blk un-main">Main content</span><span class="un-blk">Footer</span>';
    h+=(helpTop?'':'<span class="un-blk un-help">Help chat</span>')+'</div></div>';
    return h;
  }
  function chPaint(v){
    var f=v==='fail';
    $('un-ch-pages').innerHTML=chPage('Page 1 · Account',true)+chPage('Page 2 · Checkout',!f);
    srList($('un-ch-sr'),[
      ['Page 1: Logo and nav, Help chat, Main content, Footer',0],
      f?['Page 2: Logo and nav, Main content, Footer, Help chat',1]:['Page 2: Logo and nav, Help chat, Main content, Footer',0]
    ]);
    chip($('un-ch-chip'),!f);
    $('un-ch-out').textContent=f
      ?'Fails 3.2.6. On checkout, where people most often get stuck, the help chat jumps from after the navigation to after the footer.'
      :'Passes 3.2.6. Help sits in the same place relative to the other content on both pages.';
  }
  seg('un-ch-seg',chPaint);chPaint('fail');

  /* ---------- 3.3.1 error identification ---------- */
  function eiPaint(v){
    var f=v==='fail';
    $('un-ei-msg').hidden=f;
    srList($('un-ei-sr'),f?[
      ['“Email address, edit text, blank.”',1],
      ['Nothing says there is an error, or what it is.',1]
    ]:[
      ['“Email address, invalid entry, edit text, blank.”',0],
      ['“Error: Enter your email address.”',0]
    ]);
    chip($('un-ei-chip'),!f);
    $('un-ei-out').textContent=f
      ?'Fails 3.3.1. The only sign of the error is a red border. Turn on greyscale: it all but disappears, and a screen reader says nothing.'
      :'Passes 3.3.1. The field is flagged in code and the error is described in text, which survives greyscale and is read aloud.';
  }
  $('un-ei-grey').addEventListener('change',function(e){$('un-ei-paper').classList.toggle('grey',e.target.checked);});
  seg('un-ei-seg',eiPaint);eiPaint('fail');

  /* ---------- 3.3.2 labels or instructions ---------- */
  function liPaint(v){
    var f=v==='fail';
    $('un-li-paper').innerHTML=f
      ?'<div class="un-tel">(<span class="un-box" style="width:3.2em"></span>)<span class="un-box" style="width:3.2em"></span>–<span class="un-box" style="width:4.2em"></span></div>'
      :'<div class="un-pf"><span class="un-pl">Mobile number</span><span class="un-ph2">For example 07700 900123</span><span class="un-pi">&nbsp;</span></div>';
    srList($('un-li-sr'),f?[
      ['“Edit text, blank.”',1],['“Edit text, blank.”',1],['“Edit text, blank.”',1]
    ]:[
      ['“Mobile number, edit text, For example 07700 900123.”',0]
    ]);
    chip($('un-li-chip'),!f);
    $('un-li-out').textContent=f
      ?'Fails 3.3.2. Brackets and a dash hint at a US phone number visually, but there is no label or instruction, and the format does not fit numbers from other countries.'
      :'Passes 3.3.2. One field with a visible label and an example of the expected format, both tied to the input in code.';
  }
  seg('un-li-seg',liPaint);liPaint('fail');

  /* ---------- 3.3.3 error suggestion ---------- */
  var esMode='fail';
  function esPaint(){
    var f=esMode==='fail';
    $('un-es-val').textContent='2026-12-31';$('un-es-val').classList.add('un-perr');
    $('un-es-msg').hidden=false;
    $('un-es-msg').textContent=f?'⚠ Invalid input.':'⚠ Enter the date as day/month/year, for example 31/12/2026.';
    $('un-es-use').hidden=f;
    chip($('un-es-c1'),true);chip($('un-es-c2'),!f);
    $('un-es-out').textContent=f
      ?'Fails 3.3.3. The error is identified, which satisfies 3.3.1, but the site knows the right format and does not say it.'
      :'Passes 3.3.3. The message says what is expected and offers the corrected value.';
  }
  $('un-es-use').addEventListener('click',function(){
    $('un-es-val').textContent='31/12/2026';$('un-es-val').classList.remove('un-perr');$('un-es-msg').hidden=true;$('un-es-use').hidden=true;
    $('un-es-out').textContent='Corrected in one step. The suggestion did the work.';
  });
  seg('un-es-seg',function(v){esMode=v;esPaint();});esPaint();

  /* ---------- 3.3.4 error prevention ---------- */
  var epMode='fail',epStep='form',epAmt='12,500.00';
  function epPaint(){
    var f=epMode==='fail',m=$('un-ep-mock'),h='';
    if(epStep==='form'){
      h='<b>Send money</b><div class="un-in"><span class="un-lab">To</span><span class="un-val">J. Okafor, account ending 4410</span></div>'+
        '<div class="un-in"><span class="un-lab">Amount (meant to type 1,250)</span><span class="un-val">£'+epAmt+'</span></div>'+
        '<div class="row"><button class="btn" type="button" data-ep="go">'+(f?'Send':'Review transfer')+'</button></div>';
      $('un-ep-out').textContent=f
        ?'Fails 3.3.4. Press Send. There is no review, no check and no undo.'
        :'Passes 3.3.4. Press Review transfer.';
    }else if(epStep==='review'){
      h='<b>Check your transfer</b><span>You are sending <b>£'+epAmt+'</b> to J. Okafor. Your balance after this will be £'+(epAmt==='1,250.00'?'2,890.00':'−8,360.00')+'.</span>'+
        '<div class="row"><button class="btn" type="button" data-ep="fix">Change amount</button><button class="btn" type="button" data-ep="send">Confirm and send</button></div>';
      $('un-ep-out').textContent=epAmt==='1,250.00'?'The amount is now right. Confirm to send.':'The review shows £12,500.00 and a negative balance. You can catch the extra zero before it is final.';
    }else{
      var bad=epAmt!=='1,250.00';
      h='<b>'+(bad?'Sent. Transfers cannot be cancelled.':'Sent.')+'</b><span>£'+epAmt+' to J. Okafor.</span>';
      $('un-ep-out').textContent=bad?'£12,500.00 has gone, with no review and no way back. That is the failure.':'You reviewed, corrected and confirmed. Nothing irreversible happened by accident.';
    }
    m.innerHTML=h;
    m.classList.toggle('un-badbox',epStep==='done'&&epAmt!=='1,250.00');
    chip($('un-ep-chip'),!f);
  }
  $('un-ep-mock').addEventListener('click',function(e){
    var b=e.target.closest('button[data-ep]');if(!b)return;
    var a=b.dataset.ep;
    if(a==='go')epStep=epMode==='fail'?'done':'review';
    else if(a==='fix'){epAmt='1,250.00';epStep='review';}
    else if(a==='send')epStep='done';
    epPaint();
    var nb=$('un-ep-mock').querySelector('button[data-ep]');
    if(nb)nb.focus();else $('un-ep-reset').focus();
  });
  function epReset(){epStep='form';epAmt='12,500.00';epPaint();}
  $('un-ep-reset').addEventListener('click',epReset);
  seg('un-ep-seg',function(v){epMode=v;epReset();});
  epReset();

  /* ---------- 3.3.7 redundant entry ---------- */
  var ADDR=['14 Harbour Lane','Flat 3','Bristol','BS1 4QA'];
  function rePaint(v){
    var f=v==='fail';
    var h='<p class="un-pl">Step 1 delivery address: '+esc(ADDR.join(', '))+'</p><b>Step 2 · Billing address</b>';
    if(!f)h+='<div class="un-tick"><span class="un-cb">✓</span> Same as delivery address</div>';
    ['Address line 1','Address line 2','Town','Postcode'].forEach(function(l,i){
      h+='<div class="un-pf"><span class="un-pl">'+l+'</span><span class="un-pi'+(f?'':' un-filled')+'">'+(f?'&nbsp;':esc(ADDR[i]))+'</span></div>';
    });
    $('un-re-paper').innerHTML=h;
    var keys=ADDR.join('').length;
    chip($('un-re-chip'),!f,'Pass · 1 click','Fail · '+keys+' keystrokes');
    $('un-re-out').textContent=f
      ?'Fails 3.3.7. The address was typed one step ago, yet the form asks for all '+keys+' characters again.'
      :'Passes 3.3.7. The delivery address is carried forward. Untick the box to enter a different one.';
  }
  seg('un-re-seg',rePaint);rePaint('fail');

  /* ---------- 3.3.8 / 3.3.9 accessible authentication ---------- */
  var aaMode='fail',aaFilled=false;
  var BIKE='<svg viewBox="0 0 40 28"><circle cx="9" cy="19" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="31" cy="19" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M9 19l7-11h10l5 11M16 8l5 11h-12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  var CAR='<svg viewBox="0 0 40 28"><path d="M4 20v-6l5-6h18l7 6h2v6z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="11" cy="21" r="3.5" fill="currentColor"/><circle cx="29" cy="21" r="3.5" fill="currentColor"/></svg>';
  function aaPaint(){
    var m=aaMode,h='<b>Sign in</b><div class="un-pf"><span class="un-pl">Email</span><span class="un-pi">sam@example.com</span></div>';
    var pwText=aaFilled&&m!=='fail'?'••••••••••••••••':'&nbsp;';
    h+='<div class="un-pf"><span class="un-pl">Password</span><span class="un-pi'+(aaFilled&&m==='fail'?' un-perr':'')+'">'+pwText+'</span>'+(aaFilled&&m==='fail'?'<span class="un-emsg">⚠ Pasting is not allowed. Type your password.</span>':'')+'</div>';
    if(m==='fail'){
      h+='<div class="un-pf"><span class="un-pl">Type the characters you see</span><span class="un-cap"><i>x</i><i>K</i><i>7</i><i>p</i><i>Q</i><i>e</i></span><span class="un-pi">&nbsp;</span></div>';
    }else if(m==='obj'){
      h+='<div class="un-pf"><span class="un-pl">Select every picture with a bicycle</span><span class="un-tiles"><i>'+BIKE+'</i><i>'+CAR+'</i><i>'+CAR+'</i><i>'+BIKE+'</i><i>'+CAR+'</i><i>'+BIKE+'</i></span></div>';
    }else{
      h+='<div class="un-alt"><span>Sign in with a passkey</span><span>Email me a sign-in link</span></div>';
    }
    $('un-aa-paper').innerHTML=h;
    chip($('un-aa-c1'),m!=='fail');
    chip($('un-aa-c2'),m==='pass');
    var msg={
      fail:'Fails both. Paste is blocked, so the password must be recalled and typed, and the distorted-text CAPTCHA is a transcription test with no alternative.',
      obj:'Passes 3.3.8 but fails 3.3.9. The password accepts a password manager, and recognising bikes falls under the AA object-recognition exception. AAA removes that exception.',
      pass:'Passes both. A password manager fills the password, or a passkey or emailed link signs you in with nothing to remember, transcribe or solve.'
    }[m];
    if(aaFilled)msg=(m==='fail'?'The password manager’s paste was rejected. ':'The password manager filled the password. ')+msg;
    $('un-aa-out').textContent=msg;
  }
  $('un-aa-fill').addEventListener('click',function(){aaFilled=true;aaPaint();});
  seg('un-aa-seg',function(v){aaMode=v;aaFilled=false;aaPaint();});
  aaPaint();
})();
