(function(){
  var theme='light', lang='es';
  try { theme=localStorage.getItem('oq-theme')==='dark'?'dark':'light'; lang=localStorage.getItem('oq-lang')==='en'?'en':'es'; } catch(e){}
  document.documentElement.dataset.theme=theme;
  document.documentElement.lang=lang;
})();
