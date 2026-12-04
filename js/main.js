(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------------
     HEADER: estado al hacer scroll + menú móvil
  --------------------------------------------------------------------- */
  var header = document.querySelector(".header");
  var navToggle = document.querySelector(".nav-toggle");
  var navLinks = document.querySelector(".nav-links");

  function onScrollHeader() {
    if (window.scrollY > 12) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------------------------------------------------------------------
     SCROLL REVEAL — IntersectionObserver
  --------------------------------------------------------------------- */
  var revealEls = document.querySelectorAll(".reveal, .reveal-stagger");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------------------------------------------------------------------
     BARRAS DE COMPETENCIAS — animan al entrar en vista
  --------------------------------------------------------------------- */
  var bars = document.querySelectorAll(".bar-fill");
  if ("IntersectionObserver" in window) {
    var barIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var target = entry.target.getAttribute("data-fill");
            entry.target.style.width = target + "%";
            barIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    bars.forEach(function (el) { barIO.observe(el); });
  } else {
    bars.forEach(function (el) { el.style.width = el.getAttribute("data-fill") + "%"; });
  }

  /* ---------------------------------------------------------------------
     HERO — parallax sutil con el mouse sobre la pila flotante
  --------------------------------------------------------------------- */
  var stack = document.querySelector(".hero-stack");
  if (stack && !reduceMotion && window.matchMedia("(hover:hover)").matches) {
    var cards = stack.querySelectorAll(".stack-card");
    stack.addEventListener("mousemove", function (e) {
      var rect = stack.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width - 0.5;
      var py = (e.clientY - rect.top) / rect.height - 0.5;
      cards.forEach(function (card, i) {
        var depth = (i + 1) * 6;
        card.style.setProperty("--mx", px * depth + "px");
        card.style.setProperty("--my", py * depth + "px");

      });
    });
    stack.addEventListener("mouseleave", function () {
      cards.forEach(function (card) { card.style.setProperty("--mx", "0px"); card.style.setProperty("--my", "0px"); });
    });
  }

  /* ---------------------------------------------------------------------
     PROCESO — tabs Branding / Piezas digitales
  --------------------------------------------------------------------- */
  var procTabs = document.querySelectorAll(".proc-tab");
  var procTracks = document.querySelectorAll(".proc-track");
  var procDurationEl = document.getElementById("procDuration");
  var procDurations = {
    branding: "Duración estimada: 2 – 5 semanas",
    piezas: "Duración estimada: 2 – 4 semanas"
  };
  procTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.getAttribute("data-target");
      procTabs.forEach(function (t) { t.classList.remove("active"); });
      procTracks.forEach(function (t) { t.classList.remove("active"); });
      tab.classList.add("active");
      document.querySelector('.proc-track[data-track="' + target + '"]').classList.add("active");
      if (procDurationEl && procDurations[target]) {
        procDurationEl.childNodes[procDurationEl.childNodes.length - 1].textContent = " " + procDurations[target];
      }
    });
  });

  /* ---------------------------------------------------------------------
     TESTIMONIOS — carrusel
  --------------------------------------------------------------------- */
  var testiSlides = document.querySelector(".testi-slides");
  var testiSlideEls = document.querySelectorAll(".testi-slide");
  var testiDotsWrap = document.querySelector(".testi-dots");
  var testiPrev = document.querySelector(".testi-prev");
  var testiNext = document.querySelector(".testi-next");
  var testiIndex = 0;
  var testiTimer = null;

  if (testiSlides && testiSlideEls.length) {
    testiSlideEls.forEach(function (_, i) {
      var dot = document.createElement("button");
      dot.className = "testi-dot" + (i === 0 ? " active" : "");
      dot.setAttribute("aria-label", "Ir al testimonio " + (i + 1));
      dot.addEventListener("click", function () { goToTesti(i); });
      testiDotsWrap.appendChild(dot);
    });

    function goToTesti(i) {
      testiIndex = (i + testiSlideEls.length) % testiSlideEls.length;
      testiSlides.style.transform = "translateX(-" + testiIndex * 100 + "%)";
      testiDotsWrap.querySelectorAll(".testi-dot").forEach(function (d, idx) {
        d.classList.toggle("active", idx === testiIndex);
      });
    }

    testiPrev.addEventListener("click", function () { goToTesti(testiIndex - 1); resetAutoplay(); });
    testiNext.addEventListener("click", function () { goToTesti(testiIndex + 1); resetAutoplay(); });

    function startAutoplay() {
      if (reduceMotion) return;
      testiTimer = setInterval(function () { goToTesti(testiIndex + 1); }, 6000);
    }
    function resetAutoplay() {
      clearInterval(testiTimer);
      startAutoplay();
    }
    startAutoplay();
  }

  /* ---------------------------------------------------------------------
     PROYECTOS — portadas -> galerías (datos desde proyectos-*.js)
  --------------------------------------------------------------------- */
  var covers = document.querySelectorAll(".proj-cover");
  var galleryBranding = document.querySelector('[data-gallery="branding"]');
  var galleryPiezas = document.querySelector('[data-gallery="piezas"]');
  var coversWrap = document.querySelector(".proj-covers");
  var backBtns = document.querySelectorAll(".gallery-back");

  function iconSvg() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="9" r="1.6"/><path d="M21 15l-5-5-9 9"/></svg>';
  }

  function renderGallery(container, data, gradientClass, tipo) {
    if (!container) return;
    container.innerHTML = "";
    data.forEach(function (p, i) {
      var card = document.createElement("a");
      card.className = "gal-card reveal";
      card.href = "proyecto.html?tipo=" + tipo + "&id=" + encodeURIComponent(p.id || i);
      card.addEventListener("click", function () {
        var u = new URL(card.href);
        u.searchParams.set("returnScroll", String(Math.round(window.scrollY)));
        card.href = u.href;
      });
      card.innerHTML =
        '<div class="gal-thumb ' + gradientClass + '">' +
          iconSvg() + '<span>' + (p.imagen ? 'Imagen no incluida en el archivo original' : 'Imagen del proyecto — placeholder editable') + '</span>' +
        "</div>" +
        '<div class="gal-body">' +
          '<div class="gal-cat">' + p.categoria + " · " + p.anio + "</div>" +
          "<h4>" + p.titulo + "</h4>" +
          '<p><strong>' + p.cliente + "</strong> — " + p.descripcion + "</p>" +
          '<span class="gal-link">Ver proyecto completo <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>' +
        "</div>";
      container.appendChild(card);
      if (p.imagen) {
        var img = new Image();
        img.className = "project-cover-img";
        img.alt = p.titulo;
        var thumb=card.querySelector(".gal-thumb");
        img.addEventListener("load", function () { thumb.appendChild(img);thumb.classList.add("has-image"); });
        img.src = p.imagen;
      }
    });
  }

  if (window.PROYECTOS_BRANDING) renderGallery(galleryBranding, window.PROYECTOS_BRANDING, "grad-blue", "branding");
  if (window.PROYECTOS_PIEZAS) renderGallery(galleryPiezas, window.PROYECTOS_PIEZAS, "grad-orange", "piezas");

  function showGallery(target, scroll) {
    if (target !== "branding" && target !== "piezas") return;
    coversWrap.style.display = "none";
    document.querySelectorAll(".proj-gallery").forEach(function(g){g.classList.remove("active");});
    var gallery = document.querySelector('.proj-gallery[data-gallery-wrap="' + target + '"]');
    gallery.classList.add("active");
    gallery.querySelectorAll(".reveal").forEach(function(el){el.classList.add("in");});
    if (scroll) gallery.scrollIntoView({behavior:reduceMotion?"auto":"smooth",block:"start"});
  }
  function updateGalleryUrl(target) {
    var u=new URL(location.href);u.searchParams.delete("returnScroll");
    if(target)u.searchParams.set("categoria",target);else u.searchParams.delete("categoria");
    u.hash="proyectos";
    history.replaceState(null,"",u.href);
  }
  covers.forEach(function (cover) {
    function open(){var target=cover.dataset.open;updateGalleryUrl(target);showGallery(target,true);}
    cover.addEventListener("click",open);
    cover.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}});
  });
  backBtns.forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();updateGalleryUrl(null);
      document.querySelectorAll(".proj-gallery").forEach(function(g){g.classList.remove("active");});
      coversWrap.style.display = "grid";
      coversWrap.scrollIntoView({behavior:reduceMotion?"auto":"smooth",block:"start"});
    });
  });
  var initial=new URLSearchParams(location.search), category=initial.get("categoria");
  if(category==="branding"||category==="piezas"){
    showGallery(category,false);
    var saved=initial.get("returnScroll");
    function restore(){
      var gallery=document.querySelector('.proj-gallery[data-gallery-wrap="'+category+'"]');
      if(saved!==null && Number.isFinite(Number(saved)) && Number(saved)>=0){
        window.scrollTo({top:Number(saved),behavior:"instant"});
      }else gallery.scrollIntoView({behavior:"instant",block:"start"});
    }
    requestAnimationFrame(function(){requestAnimationFrame(restore);});
    window.addEventListener("load",function(){if(document.fonts&&document.fonts.ready)document.fonts.ready.then(restore);else restore();},{once:true});
  }
  var profile=document.querySelector(".photo-frame img");
  if(profile){function missing(){profile.hidden=true;profile.nextElementSibling.hidden=false;}profile.addEventListener("error",missing);if(profile.complete&&!profile.naturalWidth)missing();}

  /* ---------------------------------------------------------------------
     AÑO EN FOOTER
  --------------------------------------------------------------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
