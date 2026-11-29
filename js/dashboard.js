(function(){
  "use strict";
  var $=function(id){return document.getElementById(id);};
  var ORDER=['Perceivable','Operable','Understandable','Robust'];

  /* Minimal CSV parser: handles quoted fields with commas and doubled quotes. */
  function parseCSV(text){
    var rows=[],row=[],f='',q=false;
    for(var i=0;i<text.length;i++){
      var c=text[i];
      if(q){ if(c==='"'){ if(text[i+1]==='"'){f+='"';i++;} else q=false; } else f+=c; }
      else if(c==='"') q=true;
      else if(c===','){row.push(f);f='';}
      else if(c==='\n'||c==='\r'){ if(c==='\r'&&text[i+1]==='\n')i++; row.push(f);f=''; if(row.length>1||row[0]!=='')rows.push(row); row=[]; }
      else f+=c;
    }
    if(f!==''||row.length){row.push(f);rows.push(row);}
    var head=rows.shift();
    return rows.map(function(r){var o={};head.forEach(function(h,j){o[h]=r[j]===undefined?'':r[j];});return o;});
  }
  function load(name){return fetch('data/'+name+'.csv').then(function(r){if(!r.ok)throw new Error(name);return r.text();}).then(parseCSV);}
  function el(tag,text,cls){var e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
  function pill(text){
    var ok=['Own bench','Code pair','Completed','Live','Closed'],warn=['Unverified','None yet','Open'];
    return el('span',text,'rd-pill '+(ok.indexOf(text)>-1?'ok':warn.indexOf(text)>-1?'warn':'mid'));
  }
  function fmtDate(s){var d=new Date(s+'T00:00:00Z');return isNaN(d)?s:d.toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});}
  function num(n){return Number(n).toLocaleString('en-AU');}

  Promise.all(['criteria','principles','agent_runs','open_items','commits'].map(load)).then(function(d){
    var crit=d[0],prin=d[1],runs=d[2],items=d[3],commits=d[4];

    /* headline */
    var active=crit.filter(function(c){return c.level!=='Obsolete';});
    var k={
      active:active.length,
      covered:active.filter(function(c){return c.coverage;}).length,
      own:active.filter(function(c){return c.coverage==='Own bench';}).length,
      code:active.filter(function(c){return c.pass_fail_code==='Code pair';}).length,
      open:items.filter(function(i){return i.status==='Open'&&i.kind!=='Backlog';}).length,
      backlog:items.filter(function(i){return i.status==='Open'&&i.kind==='Backlog';}).length
    };
    Object.keys(k).forEach(function(key){var e=$('k-'+key);if(e)e.textContent=k[key];});
    $('rd-take').textContent=k.covered+' of '+k.active+' active WCAG 2.2 criteria have a page entry. '+k.code+' have a pass/fail code pair, and '+k.open+(k.open===1?' finding still needs':' findings still need')+' checking against W3C sources.';

    /* coverage bars */
    var keys=[['Own bench','c0'],['Shared bench','c1'],['Summary entry','c2'],['Obsolete note','c3']];
    $('rd-cov').replaceChildren.apply($('rd-cov'),ORDER.map(function(p){
      var rows=crit.filter(function(c){return c.principle===p;}),li=el('li'),track=el('div',undefined,'rd-track');
      var parts=[];
      keys.forEach(function(kk){
        var n=rows.filter(function(c){return c.coverage===kk[0];}).length;
        if(!n)return;
        parts.push(n+' '+kk[0].toLowerCase());
        var s=el('span',n>1?String(n):'',kk[1]);s.style.flex=String(n);s.title=p+': '+n+' '+kk[0].toLowerCase();track.appendChild(s);
      });
      track.setAttribute('role','img');track.setAttribute('aria-label',p+': '+rows.length+' criteria, '+parts.join(', '));
      li.append(el('span',p),track,el('span',String(rows.length),'rd-total'));
      return li;
    }));

    /* build log */
    $('rd-build').replaceChildren.apply($('rd-build'),prin.slice().sort(function(a,b){return a.order-b.order;}).map(function(p){
      var tr=el('tr');
      tr.append(el('td',p.principle),el('td',p.built_by),el('td',fmtDate(p.built_on)),
        el('td',num(p.interactive_benches),'n'),el('td',num(p.code_pairs),'n'),el('td',num(p.technique_ids),'n'),el('td',num(p.lines_of_code),'n'));
      var st=el('td');st.appendChild(pill(p.status));tr.appendChild(st);
      return tr;
    }));

    /* runs */
    var max=Math.max.apply(null,runs.map(function(r){return +r.minutes;}));
    $('rd-runs').replaceChildren.apply($('rd-runs'),runs.map(function(r){
      var li=el('li');
      li.appendChild(el('b',r.agent+' · '+r.minutes+' min'));
      var bar=el('div',undefined,'bar');bar.style.width=(r.minutes/max*100)+'%';bar.setAttribute('aria-hidden','true');li.appendChild(bar);
      li.appendChild(el('span',num(r.tokens)+' tokens · '+r.tool_calls+' tool calls · '+r.self_check,'meta'));
      return li;
    }));

    /* open items */
    function drawItems(){
      var kind=$('rd-kind').value;
      $('rd-items').replaceChildren.apply($('rd-items'),items.filter(function(i){return !kind||(kind==='Open'?i.status==='Open':i.kind===kind);}).map(function(i){
        var tr=el('tr');
        tr.append(el('td',i.id),el('td',i.principle),el('td',i.sc));
        var kd=el('td');kd.appendChild(pill(i.kind));tr.appendChild(kd);
        tr.append(el('td',i.item),el('td',i.raised_by));
        var st=el('td');st.appendChild(pill(i.status));tr.append(st,el('td',i.resolution||''));
        return tr;
      }));
    }
    $('rd-kind').addEventListener('change',drawItems);drawItems();

    /* criteria */
    function drawCrit(){
      var p=$('rd-pr').value,rows=crit.filter(function(c){return !p||c.principle===p;});
      $('rd-count').textContent=rows.length;
      $('rd-crit').replaceChildren.apply($('rd-crit'),rows.map(function(c){
        var tr=el('tr');
        tr.append(el('td',c.sc),el('td',c.name),el('td',c.level));
        var a=el('td');a.appendChild(pill(c.coverage));var b=el('td');b.appendChild(pill(c.pass_fail_code));
        tr.append(a,b);return tr;
      }));
    }
    $('rd-pr').addEventListener('change',drawCrit);drawCrit();

    /* commits */
    $('rd-log').replaceChildren.apply($('rd-log'),commits.map(function(c){
      var li=el('li');li.appendChild(el('span',fmtDate(c.date)));
      var m=el('span');m.append(el('code',c.hash),document.createTextNode(' '+c.message));li.appendChild(m);
      return li;
    }));
  }).catch(function(){
    $('rd-take').textContent='The build data could not be loaded. Open this page through a web server (see the README), not straight from the file.';
    $('rd-take').classList.add('rd-err');
  });
})();
