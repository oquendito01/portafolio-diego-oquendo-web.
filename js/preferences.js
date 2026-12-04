(function(){
  'use strict';
  var root=document.documentElement, dict=window.OQ_TRANSLATIONS||{}, originals=new WeakMap(), attrs=new WeakMap();
  var lang=root.lang==='en'?'en':'es';
  function translate(s){
    if(dict[s]) return dict[s];
    if(s.indexOf('Cliente: ')===0) return 'Client: '+translate(s.slice(9));
    if(s.indexOf(' · ')!==-1){var parts=s.split(' · '); if(dict[parts[0]])return dict[parts[0]]+' · '+parts.slice(1).join(' · ');}
    if(/^Ir al testimonio \d+$/.test(s))return s.replace('Ir al testimonio','Go to testimonial');
    if(/^Imagen \d+ del proyecto — placeholder editable$/.test(s))return s.replace(/^Imagen (\d+) del proyecto — placeholder editable$/,'Project image $1 — editable placeholder');
    if(/^Imagen \d+ no incluida/.test(s))return s.replace(/^Imagen (\d+) no incluida en el archivo original$/,'Image $1 not included in the original archive');
    if(/^Sube tu imagen a /.test(s))return s.replace('Sube tu imagen a','Upload your image to').replace('y agrega la ruta en','and add the path in').replace('dentro de','in');
    if(/ — imagen \d+$/.test(s))return s.replace(/^(.*) — imagen (\d+)$/,function(_,name,num){return translate(name)+' — image '+num;});
    return s;
  }
  function applyText(){
    var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){return n.parentElement.closest('script,style,svg,.theme-label')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}}), n;
    while((n=walker.nextNode())){
      if(!n.nodeValue.trim())continue;
      var record=originals.get(n); if(!record||n.nodeValue!==record.last){record={source:n.nodeValue,last:n.nodeValue};originals.set(n,record);}
      var source=record.source, trimmed=source.trim();
      var value=lang==='en'?source.replace(trimmed,function(){return translate(trimmed);}):source;
      if(n.nodeValue!==value)n.nodeValue=value;record.last=value;
    }
    document.querySelectorAll('[aria-label],[alt],meta[name="description"]').forEach(function(el){
      var a=attrs.get(el)||{}; ['aria-label','alt','content'].forEach(function(k){if(!el.hasAttribute(k))return;var val=el.getAttribute(k);if(!a[k]||a[k].last!==val)a[k]={source:val,last:val};var next=lang==='en'?translate(a[k].source):a[k].source;if(val!==next)el.setAttribute(k,next);a[k].last=next;});attrs.set(el,a);
    });
    var title=document.querySelector('title'); if(title){var a=attrs.get(title)||{source:title.textContent,last:title.textContent}; if(title.textContent!==a.last)a.source=title.textContent; var t=lang==='en'?translate(a.source):a.source; if(lang==='en'&&t===a.source&&a.source.endsWith(' — Diego Oquendo'))t=translate(a.source.replace(/ — Diego Oquendo$/,''))+' — Diego Oquendo'; if(title.textContent!==t)title.textContent=t;a.last=t;attrs.set(title,a);}
  }
  function persist(k,v){try{localStorage.setItem(k,v);}catch(e){}}
  function updateControls(){
    var dark=root.dataset.theme==='dark';
    document.querySelectorAll('.pref-theme').forEach(function(b){b.setAttribute('aria-pressed',String(dark));b.querySelector('.theme-label').textContent=lang==='en'?(dark?'Dark':'Light'):(dark?'Oscuro':'Claro');});
    document.querySelectorAll('[data-lang]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.lang===lang));});
  }
  function setLang(value){lang=value==='en'?'en':'es';root.lang=lang;persist('oq-lang',lang);applyText();updateControls();}
  function setTheme(value){root.dataset.theme=value==='dark'?'dark':'light';persist('oq-theme',root.dataset.theme);updateControls();}
  document.querySelectorAll('[data-lang]').forEach(function(b){b.addEventListener('click',function(){setLang(b.dataset.lang);});});
  document.querySelectorAll('.pref-theme').forEach(function(b){b.addEventListener('click',function(){setTheme(root.dataset.theme==='dark'?'light':'dark');});});
  // Dynamic project images and process labels are translated after insertion.
  var pending=false;new MutationObserver(function(){if(!pending){pending=true;requestAnimationFrame(function(){pending=false;applyText();});}}).observe(document.body,{childList:true,subtree:true,characterData:true});
  window.addEventListener('storage',function(e){if(e.key==='oq-theme')setTheme(e.newValue);if(e.key==='oq-lang')setLang(e.newValue);});
  applyText();updateControls();
})();
