// FEBSA - landing page
// Para activar Google Analytics, pega aquí el ID de medición (empieza con "G-").
var GA_ID = 'G-DF6GW6ENB1';

(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ----- Menú en celular -----
  var btn = $('.menu-btn'), nav = $('nav');
  btn && btn.addEventListener('click', function () { nav.classList.toggle('abierto'); });
  $$('nav a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('abierto'); }); });

  // ----- Encabezado sólido al bajar -----
  var header = $('header');
  function headerScroll() { header.classList.toggle('solido', window.scrollY > 40); }

  // ----- Video de dron que avanza con el scroll -----
  var dron = $('.dron'), pegado = $('.dron-pegado'), video = $('.dron-video');
  var capas = $$('.capa'), marcas = $$('.progreso span');
  if (video) {
    // El video se carga hasta que la página ya se mostró, para que el texto aparezca rápido en celular.
    // Si el usuario tiene activado el ahorro de datos, se queda solo la imagen fija.
    var ahorro = navigator.connection && navigator.connection.saveData;
    var cargarVideo = function () {
      if (ahorro) return;
      video.src = window.innerWidth > 900 ? video.dataset.hd : video.dataset.sd;
      video.preload = 'auto';
      var p = video.play(); if (p && p.catch) p.catch(function () {});
    };
    video.addEventListener('loadedmetadata', dronScroll);
    if (document.readyState === 'complete') setTimeout(cargarVideo, 300);
    else window.addEventListener('load', function () { setTimeout(cargarVideo, 300); });
  }
  function dronScroll() {
    if (!dron) return;
    var W = pegado.clientWidth, H = pegado.clientHeight;
    var vw = video.videoWidth || 1080, vh = video.videoHeight || 1920;
    var escala = Math.max(W / vw, H / vh);
    var dW = vw * escala, dH = vh * escala;
    var r = dron.getBoundingClientRect();
    var recorrido = r.height - H;
    var prog = Math.min(1, Math.max(0, -r.top / recorrido));
    video.style.width = dW + 'px';
    video.style.height = dH + 'px';
    video.style.left = ((W - dW) / 2) + 'px';
    video.style.transform = 'translateY(' + (-(dH - H) * prog) + 'px)';
    var i = Math.min(capas.length - 1, Math.floor(prog * capas.length * 0.999));
    capas.forEach(function (c, k) { c.classList.toggle('visible', k === i); });
    marcas.forEach(function (m, k) { m.classList.toggle('on', k <= i); });
  }

  // ----- Interruptor Construcción / Fletes -----
  var sw = $('.switch');
  var hashInicial = location.hash;
  function modo(m, desplazar, inicial) {
    if (!sw) { revisarRevela(); return; }
    sw.dataset.modo = m;
    $$('.switch button').forEach(function (b) { b.classList.toggle('on', b.dataset.modo === m); });
    $$('.panel').forEach(function (p) { p.classList.toggle('on', p.id === 'panel-' + m); });
    $$('[data-solo]').forEach(function (el) { el.hidden = el.dataset.solo !== m; });
    revisarRevela();
    if (desplazar) $('#servicios').scrollIntoView({ behavior: reducido ? 'auto' : 'smooth' });
    if (window.gtag) gtag('event', 'ver_' + m);
    if (!inicial && history.replaceState) history.replaceState(null, '', m === 'fletes' ? '#fletes' : '#construccion');
  }
  $$('.switch button').forEach(function (b) {
    b.addEventListener('click', function () { modo(b.dataset.modo, false); });
  });
  $$('[data-ir]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); modo(b.dataset.ir, true); });
  });
  modo(hashInicial === '#fletes' ? 'fletes' : 'construccion', false, true);
  if (hashInicial === '#fletes' || hashInicial === '#construccion') setTimeout(function () { $('#servicios').scrollIntoView(); }, 50);

  // ----- Aparición al hacer scroll -----
  var obs = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
  }, { threshold: 0.15 }) : null;
  function revisarRevela() {
    $$('.revela:not(.visible), .paso:not(.visible)').forEach(function (el) { obs ? obs.observe(el) : el.classList.add('visible'); });
  }
  revisarRevela();

  // ----- Carruseles: flechas y arrastre con el mouse -----
  $$('.carrusel').forEach(function (c) {
    var pista = $('.pista', c);
    var paso = function () { return pista.firstElementChild ? pista.firstElementChild.offsetWidth + 18 : 300; };
    var a = $('.ant', c), s = $('.sig', c);
    a && a.addEventListener('click', function () { pista.scrollBy({ left: -paso(), behavior: 'smooth' }); });
    s && s.addEventListener('click', function () { pista.scrollBy({ left: paso(), behavior: 'smooth' }); });
    var abajo = false, x0 = 0, s0 = 0, movio = false;
    pista.addEventListener('mousedown', function (e) { abajo = true; movio = false; x0 = e.pageX; s0 = pista.scrollLeft; pista.classList.add('arrastrando'); });
    window.addEventListener('mouseup', function () { if (abajo) { abajo = false; pista.classList.remove('arrastrando'); } });
    pista.addEventListener('mousemove', function (e) { if (!abajo) return; var d = e.pageX - x0; if (Math.abs(d) > 5) movio = true; pista.scrollLeft = s0 - d; });
    pista.addEventListener('click', function (e) { if (movio) { e.stopPropagation(); e.preventDefault(); } }, true);
  });

  // ----- Antes y después -----
  $$('.ad').forEach(function (ad) {
    var r = $('input', ad);
    r.addEventListener('input', function () { ad.style.setProperty('--pos', r.value + '%'); });
  });

  // ----- Galería (lightbox) de obras -----
  var lb = $('.lb'), lbImg = $('img', lb), lbTit = $('.titulo', lb), fotos = [], idx = 0, titulo = '';
  function mostrar() { lbImg.src = fotos[idx]; lbTit.textContent = titulo + '  ·  ' + (idx + 1) + ' / ' + fotos.length; }
  $$('[data-galeria]').forEach(function (el) {
    el.addEventListener('click', function () {
      fotos = el.dataset.galeria.split(','); titulo = el.dataset.titulo || ''; idx = 0; mostrar(); lb.classList.add('on');
    });
  });
  $('.cerrar', lb).addEventListener('click', function () { lb.classList.remove('on'); });
  $('.ant', lb).addEventListener('click', function () { idx = (idx - 1 + fotos.length) % fotos.length; mostrar(); });
  $('.sig', lb).addEventListener('click', function () { idx = (idx + 1) % fotos.length; mostrar(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.classList.remove('on'); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('on')) return;
    if (e.key === 'Escape') lb.classList.remove('on');
    if (e.key === 'ArrowRight') $('.sig', lb).click();
    if (e.key === 'ArrowLeft') $('.ant', lb).click();
  });

  // ----- Mapa de obras -----
  if (window.L && $('#mapa')) {
    var mapa = L.map('mapa', { scrollWheelZoom: false }).setView([20.95, -89.3], 8);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18, attribution: '&copy; colaboradores de OpenStreetMap'
    }).addTo(mapa);
    var icono = L.divIcon({ className: '', html: '<div class="pin"></div>', iconSize: [22, 22], iconAnchor: [11, 11] });
    var puntos = [
      [21.2015, -88.8024, 'Carpeta asfáltica en Buctzotz', 'Buctzotz, Yucatán · Junio 2025', 'img/buctzotz-1.jpg'],
      [20.6442, -89.9033, 'Terracerías en Kopomá', 'Kopomá, Yucatán · Junio 2025', 'img/kopoma-1.jpg'],
      [21.0941, -89.2534, 'Pavimentación de calles', 'Yucatán · Julio 2025', 'img/obra-jul-1.jpg']
    ];
    var grupo = [];
    puntos.forEach(function (o) {
      grupo.push(L.marker([o[0], o[1]], { icon: icono }).addTo(mapa)
        .bindPopup('<div class="pop"><img src="' + o[4] + '" alt=""><b>' + o[2] + '</b><span>' + o[3] + '</span></div>'));
    });
    var base = L.divIcon({ className: '', html: '<div class="pin pin-base"></div>', iconSize: [26, 26], iconAnchor: [13, 13] });
    grupo.push(L.marker([20.9437595, -89.5513022], { icon: base, zIndexOffset: 1000 }).addTo(mapa)
      .bindPopup('<div class="pop"><b>GRUPO FEBSA</b><span>Nuestra base en Mérida</span><br><a href="https://maps.app.goo.gl/ofqAHfX8Dz2imJw88" target="_blank" rel="noopener">Abrir en Google Maps</a></div>'));
    mapa.fitBounds(L.featureGroup(grupo).getBounds().pad(0.3));
    mapa.on('focus click', function () { mapa.scrollWheelZoom.enable(); });
  }

  // ----- Menú activo según la sección -----
  var secciones = $$('main section[id]');
  function menuActivo() {
    var y = window.scrollY + 160, actual = '';
    secciones.forEach(function (s) { if (s.offsetTop <= y) actual = s.id; });
    $$('nav a').forEach(function (a) { a.classList.toggle('activo', a.getAttribute('href') === '#' + actual); });
  }

  // ----- Scroll y tamaño -----
  var pendiente = false;
  function alScroll() {
    if (pendiente) return; pendiente = true;
    requestAnimationFrame(function () { pendiente = false; headerScroll(); dronScroll(); menuActivo(); });
  }
  window.addEventListener('scroll', alScroll, { passive: true });
  window.addEventListener('resize', alScroll);
  alScroll();

  // ----- Año -----
  var anio = $('#anio'); if (anio) anio.textContent = new Date().getFullYear();

  // ----- Cookies y Google Analytics -----
  var CLAVE = 'febsa_cookies';
  function leer() { try { return localStorage.getItem(CLAVE); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(CLAVE, v); } catch (e) {} }
  function cargarGA() {
    if (!GA_ID || window.gtag) return;
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID; document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', GA_ID);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a || !window.gtag) return;
    var h = a.getAttribute('href') || '';
    var t = h.indexOf('tel:') === 0 ? 'llamada' : h.indexOf('mailto:') === 0 ? 'correo' : h.indexOf('wa.me') > -1 ? 'whatsapp' : null;
    if (t) gtag('event', 'contacto_' + t, { modo: sw ? sw.dataset.modo : location.pathname, enlace: h });
  });
  var aviso = $('.cookies'), dec = leer();
  if (dec === 'si') cargarGA();
  if (GA_ID && !dec && aviso) aviso.classList.add('visible');
  if (aviso) {
    $('[data-cookies="si"]', aviso).addEventListener('click', function () { guardar('si'); aviso.classList.remove('visible'); cargarGA(); });
    $('[data-cookies="no"]', aviso).addEventListener('click', function () { guardar('no'); aviso.classList.remove('visible'); });
  }
})();
