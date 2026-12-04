(function () {
  "use strict";

  function iconImgSvg() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="9" r="1.6"/><path d="M21 15l-5-5-9 9"/></svg>';
  }

  var params = new URLSearchParams(window.location.search);
  var tipo = params.get("tipo");
  var id = params.get("id");
  var returnScroll=params.get("returnScroll");
  var back=document.querySelector(".pj-back");
  if(tipo==="branding"||tipo==="piezas"){
    var u=new URL("index.html",location.href);u.searchParams.set("categoria",tipo);
    if(returnScroll!==null&&Number.isFinite(Number(returnScroll))&&Number(returnScroll)>=0)u.searchParams.set("returnScroll",returnScroll);
    u.hash="proyectos";back.href=u.href;
  }

  var datasets = {
    branding: { list: window.PROYECTOS_BRANDING || [], grad: "grad-blue", label: "Branding e Identidad Visual" },
    piezas: { list: window.PROYECTOS_PIEZAS || [], grad: "grad-orange", label: "Piezas Gráficas para Medios Digitales" }
  };

  var set = datasets[tipo];
  var proyecto = null;
  var index = -1;

  if (set) {
    index = set.list.findIndex(function (p, i) { return (p.id || String(i)) === id; });
    if (index !== -1) proyecto = set.list[index];
  }

  var stackEl = document.getElementById("pjStack");

  if (!proyecto) {
    document.getElementById("pjTitulo").textContent = "Proyecto no encontrado";
    document.getElementById("pjCategoria").textContent = "—";
    stackEl.innerHTML =
      '<div class="pj-empty">No encontramos este proyecto. <a href="index.html#proyectos">Volver a proyectos</a></div>';
    var yearElErr = document.getElementById("year");
    if (yearElErr) yearElErr.textContent = new Date().getFullYear();
    return;
  }

  document.title = proyecto.titulo + " — Diego Oquendo";
  document.getElementById("pjCategoria").textContent = set.label;
  document.getElementById("pjTitulo").textContent = proyecto.titulo;
  document.getElementById("pjCliente").textContent = "Cliente: " + proyecto.cliente;
  document.getElementById("pjDescripcion").textContent = proyecto.descripcion;
  document.getElementById("pjAnio").textContent = proyecto.categoria + " · " + proyecto.anio;

  /* -----------------------------------------------------------------
     PILA DE IMÁGENES — una debajo de otra, como en Behance.
     Si el proyecto no tiene "imagenes" cargadas todavía, se muestran
     bloques de marcador de posición para que se vea el diseño final.
  ----------------------------------------------------------------- */
  var imagenes = (proyecto.imagenes || []).filter(function (src) { return true; });
  if (!imagenes.length) imagenes = ["", "", ""]; // fallback: al menos 3 placeholders

  stackEl.innerHTML = "";
  imagenes.forEach(function (src, i) {
    var block = document.createElement("div");
    if (src) {
      block.className = "pj-img placeholder " + set.grad;
      block.innerHTML = iconImgSvg() + "<span>Imagen " + (i+1) + " no incluida en el archivo original</span>";
      var img=document.createElement("img");
      img.alt=proyecto.titulo+" — imagen "+(i+1);
      img.loading="lazy";
      // Reserve the gallery block while loading and never show a broken image.
      img.className="pj-pending";
      img.addEventListener("load",function(){
        block.className="pj-img";block.replaceChildren(img);img.className="";
      });
      img.addEventListener("error",function(){img.remove();});
      block.appendChild(img);img.src=src;
    } else {
      block.className = "pj-img placeholder " + set.grad;
      block.innerHTML =
        iconImgSvg() +
        "<span>Imagen " + (i + 1) + " del proyecto — placeholder editable</span>" +
        "<small>Sube tu imagen a /img/ y agrega la ruta en imagenes[] dentro de js/proyectos-" + tipo + ".js</small>";
    }
    stackEl.appendChild(block);
  });

  /* -----------------------------------------------------------------
     SIGUIENTE PROYECTO — navegación al final de la página
  ----------------------------------------------------------------- */
  var nextEl = document.getElementById("pjNext");
  var nextIndex = (index + 1) % set.list.length;
  var nextProyecto = set.list[nextIndex];
  if (nextProyecto && set.list.length > 1) {
    var a = document.createElement("a");
    a.className = "pj-next-link";
    a.href = "proyecto.html?tipo=" + tipo + "&id=" + encodeURIComponent(nextProyecto.id || nextIndex);
    if(returnScroll!==null) a.href += "&returnScroll="+encodeURIComponent(returnScroll);
    a.innerHTML =
      '<div><div class="pj-next-label">Siguiente proyecto</div><div class="pj-next-title">' +
      nextProyecto.titulo + "</div></div>" +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    nextEl.appendChild(a);
  }

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
