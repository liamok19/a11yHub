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
  function squash(s){return s.replace(/\s+/g,' ').trim();}

  /* Pretty-print the stage markup: one element per line, indented. */
  function pretty(html){
    var out=[],depth=0;
    html.replace(/>\s+</g,'><').split(/(?=<)|(?<=>)/).forEach(function(tok){
      tok=tok.trim();if(!tok)return;
      if(/^<\//.test(tok))depth=Math.max(0,depth-1);
      out.push(new Array(depth+1).join('  ')+tok);
      if(/^<[^\/!]/.test(tok)&&!/\/>$/.test(tok)&&!/^<(path|circle|rect|input|br|img)\b/.test(tok))depth++;
    });
    /* fold "<tag>text</tag>" onto one line */
    var res=[];
    for(var i=0;i<out.length;i++){
      if(i+2<out.length&&/^\s*<[^\/]/.test(out[i])&&!/^\s*</.test(out[i+1])&&/^\s*<\//.test(out[i+2])){res.push(out[i]+out[i+1].trim()+out[i+2].trim());i+=2;}
      else if(i+1<out.length&&/^\s*<[^\/]/.test(out[i])&&/^\s*<\//.test(out[i+1])&&!/^\s*<(path|circle|rect)/.test(out[i])){res.push(out[i]+out[i+1].trim());i+=1;}
      else res.push(out[i]);
    }
    return res.join('\n');
  }

  /* ================= A tiny accessibility-tree model =================
     Simplified from HTML-AAM and accname 1.2: enough for these mocks. */
  var IMPLICIT={BUTTON:'button',H1:'heading',H2:'heading',H3:'heading',UL:'list',OL:'list',LI:'listitem',P:'paragraph',FORM:'form'};
  var FROM_CONTENT=['button','link','checkbox','switch','tab','menuitem','option','radio','heading'];
  var SPOKEN={button:'button',link:'link',checkbox:'checkbox',switch:'switch',heading:'heading'};
  function roleOf(el){
    var r=el.getAttribute('role');if(r)return r.trim().split(/\s+/)[0];
    if(el.tagName==='INPUT')return el.type==='checkbox'?'checkbox':'textbox';
    if(el.tagName==='A'&&el.hasAttribute('href'))return 'link';
    return IMPLICIT[el.tagName]||'generic';
  }
  function textOf(n){
    if(n.nodeType===3)return n.nodeValue;
    if(n.nodeType!==1)return '';
    if(n.getAttribute('aria-hidden')==='true'||n.hidden)return '';
    if(n.tagName==='IMG')return n.getAttribute('alt')||'';
    var al=n.getAttribute('aria-label');if(al&&al.trim())return al;
    if(n.namespaceURI==='http://www.w3.org/2000/svg'){var t=n.querySelector('title');return t?t.textContent:'';}
    return [].map.call(n.childNodes,textOf).join(' ');
  }
  function nameOf(el,root){
    var lb=el.getAttribute('aria-labelledby');
    if(lb){var t=squash(lb.split(/\s+/).map(function(id){var r=root.querySelector('#'+CSS.escape(id));return r?textOf(r):'';}).join(' '));if(t)return {name:t,from:'aria-labelledby'};}
    var role=roleOf(el);
    if(role==='generic'||role==='paragraph')return {name:'',from:'not nameable: generic elements take no name'};
    var al=el.getAttribute('aria-label');if(al&&al.trim())return {name:squash(al),from:'aria-label'};
    if(el.id){var lab=root.querySelector('label[for="'+el.id+'"]');if(lab)return {name:squash(textOf(lab)),from:'<label for>'};}
    if(FROM_CONTENT.indexOf(role)>-1){var c=squash([].map.call(el.childNodes,textOf).join(' '));if(c)return {name:c,from:'content'};}
    var ti=el.getAttribute('title');if(ti)return {name:squash(ti),from:'title'};
    return {name:'',from:'nothing found'};
  }
  function statesOf(el,role){
    var s=[],v;
    if(el.tagName==='INPUT'&&el.type==='checkbox')s.push(el.checked?'checked':'not checked');
    if((v=el.getAttribute('aria-checked'))!==null)s.push(role==='switch'?(v==='true'?'on':'off'):(v==='true'?'checked':'not checked'));
    if((v=el.getAttribute('aria-pressed'))!==null)s.push(v==='true'?'pressed':'not pressed');
    if((v=el.getAttribute('aria-expanded'))!==null)s.push(v==='true'?'expanded':'collapsed');
    if(el.disabled||el.getAttribute('aria-disabled')==='true')s.push('dimmed');
    return s;
  }
  function focusable(el){return el.tabIndex>=0&&!el.disabled;}
  function ax(el,root){
    var role=roleOf(el),n=nameOf(el,root);
    return {role:role,name:n.name,from:n.from,states:statesOf(el,role),focus:focusable(el)};
  }
  function speakFocus(a){return [a.name,SPOKEN[a.role]||'',a.states.join(', ')].filter(Boolean).join(', ');}

  /* ================= 4.1.2 benches ================= */
  function nrv(cfg){
    var p=cfg.id,stage=$(p+'-stage'),mode,lines=[],visualOn=false;
    function ctl(){return stage.querySelector('[data-ctl]');}
    function build(){return cfg.builds[mode];}
    function log(text,cls){lines.push([text,cls||'']);if(lines.length>6)lines.shift();
      $(p+'-sr').innerHTML=lines.map(function(l){return '<li'+(l[1]?' class="'+l[1]+'"':'')+'>'+esc(l[0])+'</li>';}).join('');}
    function issues(a){
      var out=[];
      if(a.role==='generic')out.push('No role, so it is not exposed as a control.');
      if(!a.name)out.push('No accessible name.');
      if(cfg.needsState&&a.role!=='generic'&&!a.states.length)out.push('Its state is not exposed.');
      if(cfg.stale){var st=cfg.stale(ctl(),stage);if(st)out.push(st);else if(build().stale)out.push('aria-expanded is never updated, so it goes stale the moment the panel opens. Click it to see.');}
      if(!a.focus)out.push('Not in the Tab order.');
      return out;
    }
    function paint(){
      var el=ctl(),a=ax(el,stage);
      var rows=[
        ['Role',a.role==='generic'?'generic (no role announced)':a.role,a.role==='generic'],
        ['Name',a.name?'“'+a.name+'”':'(none)',!a.name],
        ['Name from',a.from,false],
        ['State',a.states.length?a.states.join(', '):'(none exposed)',cfg.needsState&&!a.states.length],
        ['Focusable',a.focus?'yes, tabindex '+el.tabIndex:'no',!a.focus]
      ];
      $(p+'-tree').innerHTML=rows.map(function(r){return '<div'+(r[2]?' class="bad"':'')+'><dt>'+r[0]+'</dt><dd>'+esc(r[1])+'</dd></div>';}).join('');
      $(p+'-code').textContent=pretty(stage.innerHTML);
      var bad=issues(a),extra=build().note||'';
      chip($(p+'-chip'),!bad.length,'Passes 4.1.2','Fails 4.1.2');
      $(p+'-out').textContent=(bad.length?bad.join(' '):'Role, name and state all reach assistive technology.')+(extra?' '+extra:'');
    }
    function announceChange(before){
      var el=ctl(),a=ax(el,stage),now=a.states.join(', ');
      if(cfg.needsState){
        if(a.role!=='generic'&&now&&now!==before)log(now);
        else log('(silence) It changed on screen, but no exposed state changed, so nothing was announced.','bad');
      }
      if(cfg.after)log(cfg.after(a),cfg.afterBad&&cfg.afterBad(a)?'bad':'');
    }
    function activate(){visualOn=!visualOn;cfg.act(ctl(),stage,visualOn,build());}
    function render(v){
      mode=v;visualOn=false;lines=[];stage.innerHTML=build().html;
      var a=ax(ctl(),stage);
      if(a.role==='generic')log('Reading mode: “'+squash(textOf(ctl()))+'” as plain text, not as a control.','bad');
      else log('Reading mode: '+(speakFocus(a)||'(nothing)')+(a.name?'':'  (no name)'),a.name?'':'bad');
      paint();
    }
    $(p+'-click').addEventListener('click',function(){
      log('You click it.','ro-you');var b4=ax(ctl(),stage).states.join(', ');activate();announceChange(b4);paint();
    });
    $(p+'-key').addEventListener('click',function(){
      var el=ctl(),a=ax(el,stage);
      log('You press Tab.','ro-you');
      if(!a.focus){log('Tab skipped it. Focus moved to the next control.','bad');paint();return;}
      var spoken=speakFocus(a);
      log(spoken||'(nothing)',!a.name||a.role==='generic'?'bad':'');
      log('You press Space.','ro-you');
      var keys=el.tagName==='BUTTON'||build().keys;
      if(!keys){log('(silence) Nothing happened: there is no key handler.','bad');paint();return;}
      var b4=a.states.join(', ');activate();announceChange(b4);paint();
    });
    seg(p+'-seg',render);render(cfg.start);
  }

  var BIN='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"%H%><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>';

  /* A: switch */
  nrv({id:'sw',start:'div',needsState:true,
    builds:{
      div:{html:'<div class="ro-sw" data-ctl><span class="ro-knob"></span>Email alerts</div>'},
      nostate:{html:'<div class="ro-sw" role="switch" tabindex="0" data-ctl><span class="ro-knob"></span>Email alerts</div>',keys:true,note:'A switch must expose aria-checked.'},
      good:{html:'<button type="button" class="ro-sw" role="switch" aria-checked="false" data-ctl><span class="ro-knob" aria-hidden="true"></span>Email alerts</button>',keys:true}
    },
    act:function(el,st,on){el.classList.toggle('on',on);if(el.hasAttribute('aria-checked'))el.setAttribute('aria-checked',String(on));}
  });

  /* B: div button */
  nrv({id:'db',start:'div',needsState:false,
    builds:{
      div:{html:'<div class="ro-fbtn" data-ctl>Save draft</div><p class="ro-msg"></p>'},
      aria:{html:'<div class="ro-fbtn" role="button" tabindex="0" data-ctl>Save draft</div><p class="ro-msg"></p>',keys:false,note:'4.1.2 is met, but Space and Enter do nothing, which fails 2.1.1 Keyboard. role="button" promises behaviour you must script yourself.'},
      good:{html:'<button type="button" class="ro-fbtn" data-ctl>Save draft</button><p class="ro-msg"></p>',note:'Enter and Space work with no extra code.'}
    },
    act:function(el,st){st.querySelector('.ro-msg').textContent='Draft saved';},
    after:function(){return 'The action ran.';}
  });

  /* C: icon button */
  nrv({id:'ib',start:'none',needsState:false,
    builds:{
      none:{html:'<div class="ro-tool"><span>Draft: Weekly update</span><button type="button" class="ro-ibtn" data-ctl>'+BIN.replace('%H%','')+'</button></div><p class="ro-msg"></p>',note:'Voice control users cannot say its name either.'},
      label:{html:'<div class="ro-tool"><span>Draft: Weekly update</span><button type="button" class="ro-ibtn" aria-label="Delete draft" data-ctl>'+BIN.replace('%H%',' aria-hidden="true" focusable="false"')+'</button></div><p class="ro-msg"></p>'},
      vh:{html:'<div class="ro-tool"><span>Draft: Weekly update</span><button type="button" class="ro-ibtn" data-ctl>'+BIN.replace('%H%',' aria-hidden="true" focusable="false"')+'<span class="vh">Delete draft</span></button></div><p class="ro-msg"></p>',note:'The name comes from text hidden visually but kept in the tree.'}
    },
    act:function(el,st,on){st.querySelector('.ro-msg').textContent=on?'Draft deleted (the demo puts it back on the next press)':'';},
    after:function(a){return a.name?'The action ran.':'The action ran, but the user had to guess what “button” would do.';},
    afterBad:function(a){return !a.name;}
  });

  /* D: disclosure */
  var PANEL='<div class="ro-panel" id="ro-dd" hidden>Leave at the side door. Call 021 555 0182 on arrival.</div>';
  nrv({id:'dc',start:'div',needsState:true,
    builds:{
      div:{html:'<div class="ro-disc"><div class="ro-dhead" data-ctl><span class="ro-chev" aria-hidden="true"></span>Delivery details</div>'+PANEL+'</div>'},
      stale:{html:'<div class="ro-disc"><button type="button" class="ro-dhead" aria-expanded="false" aria-controls="ro-dd" data-ctl><span class="ro-chev" aria-hidden="true"></span>Delivery details</button>'+PANEL+'</div>',stale:true},
      good:{html:'<div class="ro-disc"><button type="button" class="ro-dhead" aria-expanded="false" aria-controls="ro-dd" data-ctl><span class="ro-chev" aria-hidden="true"></span>Delivery details</button>'+PANEL+'</div>',sync:true}
    },
    stale:function(el,st){
      var v=el.getAttribute('aria-expanded');if(v===null)return '';
      var open=!st.querySelector('.ro-panel').hidden;
      return (v==='true')!==open?'The exposed state says '+(v==='true'?'expanded':'collapsed')+' but the panel is '+(open?'open':'closed')+'. The value is stale.':'';
    },
    act:function(el,st,on,b){st.querySelector('.ro-panel').hidden=!on;el.classList.toggle('open',on);if(b.sync)el.setAttribute('aria-expanded',String(on));}
  });

  /* ================= 4.1.3 benches ================= */
  function liveOf(n,root){
    for(;n&&n!==root;n=n.parentElement){
      if(n.nodeType!==1)continue;
      var r=n.getAttribute('role');
      if(r==='status'||r==='log')return {el:n,pol:'polite'};
      if(r==='alert')return {el:n,pol:'assertive'};
      var l=n.getAttribute('aria-live');if(l&&l!=='off')return {el:n,pol:l};
    }
    return null;
  }
  function regions(root){return [].slice.call(root.querySelectorAll('[role=status],[role=alert],[role=log],[aria-live]'));}
  /* Run mutate(); it returns the elements whose text changed. Work out what a screen reader would hear. */
  function sim(root,mutate){
    var before=regions(root),changed=mutate(),heard=[];
    changed.forEach(function(el){
      var lr=liveOf(el,root);
      if(!lr)heard.push({kind:'silent',text:squash(el.textContent)});
      else if(before.indexOf(lr.el)<0)heard.push({kind:'late',text:squash(lr.el.textContent)});
      else heard.push({kind:lr.pol,text:squash(lr.el.textContent)});
    });
    return heard;
  }
  function logger(p){
    var lines=[];
    return {
      add:function(t,c){lines.push([t,c||'']);if(lines.length>8)lines.shift();this.draw();},
      clear:function(){lines=[];this.draw();},
      draw:function(){$(p+'-log').innerHTML=lines.length?lines.map(function(l){return '<li'+(l[1]?' class="'+l[1]+'"':'')+'>'+esc(l[0])+'</li>';}).join(''):'<li class="ro-you">Nothing yet. Use the buttons above.</li>';}
    };
  }
  function report(L,heard,ok){
    heard.forEach(function(h){
      if(h.kind==='silent')L.add('(silence) “'+h.text+'” appeared on screen only.','bad');
      else if(h.kind==='late')L.add('(often silent) A new live region was created together with its text. Many browser and screen reader pairs only watch regions that already exist.','bad');
      else L.add((h.kind==='assertive'?'Interrupts: ':'After the current speech: ')+'“'+h.text+'”');
    });
  }

  /* A: cart */
  (function(){
    var stage=$('ct-stage'),L=logger('ct'),mode='visual',n=1;
    function render(){
      stage.innerHTML='<div class="ro-shop"><div class="ro-bar"><b>Kiln &amp; Co</b><span class="ro-cart">Cart <span class="ro-badge">'+n+'</span></span></div>'+
        '<div class="ro-prod"><span>Stoneware mug · $38</span><span class="ro-fake">Add to cart</span></div>'+
        '<div class="ro-toast"'+(mode==='live'?' role="status"':'')+'></div></div>';
      $('ct-code').textContent=pretty(stage.innerHTML);
      var ok=mode==='live';
      chip($('ct-chip'),ok,'Passes 4.1.3','Fails 4.1.3');
      $('ct-out').textContent=ok?'The empty role="status" toast is in the page from load, so its new text is announced politely.':'The toast and badge change on screen, but nothing marks them as a status message.';
    }
    $('ct-go').addEventListener('click',function(){
      L.add('You press “Add to cart, button”.','ro-you');
      var heard=sim(stage,function(){
        n++;stage.querySelector('.ro-badge').textContent=n;
        var t=stage.querySelector('.ro-toast');t.textContent='Stoneware mug added. Cart: '+n+' items';t.classList.add('show');
        return [t];
      });
      report(L,heard);$('ct-code').textContent=pretty(stage.innerHTML);
    });
    $('ct-reset').addEventListener('click',function(){n=1;render();L.clear();});
    seg('ct-seg',function(v){mode=v;render();L.clear();});
    render();L.draw();
  })();

  /* B: results count */
  (function(){
    var stage=$('rs-stage'),L=logger('rs'),mode='visual';
    var items=[['Stoneware mug',38,1],['Linen tea towel',24,1],['Walnut board',89,0],['Glass carafe',45,1],['Ceramic bowl',32,0],['Oak spoon set',19,1]];
    var filt='all';
    function list(){return items.filter(function(i){return filt==='cheap'?i[1]<40:filt==='stock'?i[2]:true;});}
    function render(){
      var cnt=list().length+' results';
      stage.innerHTML='<div class="ro-search"><span class="ro-q">Search: kitchen</span>'+
        (mode==='late'?'<div class="ro-slot"><p class="ro-count">'+cnt+'</p></div>':'<p class="ro-count"'+(mode==='live'?' role="status"':'')+'>'+cnt+'</p>')+
        '<ul class="ro-res">'+list().map(function(i){return '<li><span>'+i[0]+'</span><span>$'+i[1]+(i[2]?'':' · sold out')+'</span></li>';}).join('')+'</ul></div>';
      $('rs-code').textContent=pretty(stage.innerHTML);
      var ok=mode==='live';
      chip($('rs-chip'),ok,'Passes 4.1.3',mode==='late'?'Unreliable':'Fails 4.1.3');
      $('rs-out').textContent=ok?'The count sits in a role="status" element from load. Only its text changes, so the new count is announced.':
        mode==='late'?'A role="status" is in the code, but the script builds a new region each time with the text already inside. Treat this as broken in testing.':
        'The count updates visually. A screen reader user hears nothing and does not know the list changed.';
    }
    $('rs-stage').parentNode.querySelector('[aria-label="Filters"]').addEventListener('click',function(e){
      var b=e.target.closest('button[data-f]');if(!b)return;
      L.add('You press “'+b.textContent+', button”.','ro-you');
      var heard=sim(stage,function(){
        filt=b.dataset.f;var cnt=list().length+' results';
        stage.querySelector('.ro-res').innerHTML=list().map(function(i){return '<li><span>'+i[0]+'</span><span>$'+i[1]+(i[2]?'':' · sold out')+'</span></li>';}).join('');
        var c;
        if(mode==='late'){var slot=stage.querySelector('.ro-slot');slot.innerHTML='';c=document.createElement('p');c.className='ro-count';c.setAttribute('role','status');c.textContent=cnt;slot.appendChild(c);}
        else{c=stage.querySelector('.ro-count');c.textContent=cnt;}
        return [c];
      });
      report(L,heard);$('rs-code').textContent=pretty(stage.innerHTML);
    });
    seg('rs-seg',function(v){mode=v;filt='all';render();L.clear();});
    render();L.draw();
  })();

  /* C: form error */
  (function(){
    var stage=$('er-stage'),L=logger('er'),mode='visual';
    function render(){
      var errAttr=mode==='alert'?' role="alert"':mode==='focus'?' tabindex="-1"':'';
      stage.innerHTML='<div class="ro-form"><span class="ro-flabel" id="ro-em-l">Email address</span><span class="ro-field"></span>'+
        '<p class="ro-err"'+errAttr+'></p><span class="ro-fake">Subscribe</span></div>';
      $('er-code').textContent=pretty(stage.innerHTML);
      var ok=mode!=='visual';
      chip($('er-chip'),ok,mode==='focus'?'Not a status message':'Passes 4.1.3','Fails 4.1.3');
      $('er-out').textContent=mode==='alert'?'role="alert" is assertive: it interrupts, which suits an error the user must fix now.':
        mode==='focus'?'Focus moves to the message, so it is read out as focus lands. 4.1.3 does not apply to content that takes focus.':
        'The red text appears, but focus stays on Subscribe and nothing is announced.';
    }
    $('er-go').addEventListener('click',function(){
      L.add('You press “Subscribe, button”.','ro-you');
      var err=stage.querySelector('.ro-err'),msg='Enter your email address to subscribe.';
      var heard=sim(stage,function(){err.textContent='';err.textContent=msg;stage.querySelector('.ro-field').classList.add('bad');return [err];});
      if(mode==='focus'){err.classList.add('ro-focused');}
      if(mode==='focus')L.add('Focus moves to the message: “'+msg+'”');
      else report(L,heard);
      $('er-code').textContent=pretty(stage.innerHTML);
    });
    $('er-reset').addEventListener('click',function(){render();L.clear();});
    seg('er-seg',function(v){mode=v;render();L.clear();});
    render();L.draw();
  })();
})();
