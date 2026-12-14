{
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const GA_ID = 'G-DF6GW6ENB1';

  // Menú en celular
  const btn = $('.menu-btn'), menu = $('.menu');
  if (btn && menu) {
    btn.addEventListener('click', () => {
      const abierto = menu.classList.toggle('abierto');
      btn.setAttribute('aria-expanded', abierto);
    });
    $$('a, button', menu).forEach(a => a.addEventListener('click', () => {
      menu.classList.remove('abierto'); btn.setAttribute('aria-expanded', 'false');
    }));
  }

  // Google Analytics solo con permiso
  const leer = () => { try { return localStorage.getItem('febsa_cookies'); } catch (e) { return null; } };
  const guardar = v => { try { localStorage.setItem('febsa_cookies', v); } catch (e) {} };
  const cargarGA = () => {
    if (window.gtag) return;
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', GA_ID);
  };
  const aviso = $('.cookies');
  const permiso = leer();
  if (permiso === 'si') cargarGA();
  else if (!permiso && aviso) aviso.classList.add('ver');
  $$('[data-cookies]').forEach(b => b.addEventListener('click', () => {
    guardar(b.dataset.cookies); aviso.classList.remove('ver');
    if (b.dataset.cookies === 'si') cargarGA();
  }));

  // Eventos de contacto
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || !window.gtag) return;
    const h = a.getAttribute('href');
    const tipo = h.startsWith('tel:') ? 'contacto_llamada' : h.startsWith('mailto:') ? 'contacto_correo' : h.includes('wa.me') ? 'contacto_whatsapp' : null;
    if (tipo) gtag('event', tipo, { pagina: location.pathname });
  });

  // Carrusel de obras
  const pista = $('.obras');
  if (pista) {
    const mover = d => pista.scrollBy({ left: d * (pista.firstElementChild.offsetWidth + 16), behavior: 'smooth' });
    $$('[data-mover]').forEach(b => b.addEventListener('click', () => mover(+b.dataset.mover)));
    pista.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); mover(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); mover(-1); }
    });
  }

  // Visor de fotos de cada obra
  const visor = $('.visor');
  if (visor) {
    const img = $('img', visor), pie = $('p', visor);
    let fotos = [], i = 0, titulo = '', origen = null;
    const pintar = () => {
      img.src = fotos[i]; img.alt = titulo + ', foto ' + (i + 1);
      pie.textContent = titulo + ' · ' + (i + 1) + ' de ' + fotos.length;
    };
    const cerrar = () => { visor.classList.remove('abierto'); if (origen) origen.focus(); };
    $$('[data-galeria]').forEach(o => o.addEventListener('click', () => {
      fotos = o.dataset.galeria.split(','); titulo = o.dataset.titulo; i = 0; origen = o;
      pintar(); visor.classList.add('abierto'); $('[data-v="cerrar"]', visor).focus();
    }));
    visor.addEventListener('click', e => {
      const v = e.target.closest('[data-v]');
      if (e.target === visor) return cerrar();
      if (!v) return;
      if (v.dataset.v === 'cerrar') return cerrar();
      i = (i + (v.dataset.v === 'sig' ? 1 : -1) + fotos.length) % fotos.length; pintar();
    });
    document.addEventListener('keydown', e => {
      if (!visor.classList.contains('abierto')) return;
      if (e.key === 'Escape') cerrar();
      if (e.key === 'ArrowRight') { i = (i + 1) % fotos.length; pintar(); }
      if (e.key === 'ArrowLeft') { i = (i - 1 + fotos.length) % fotos.length; pintar(); }
    });
  }

  // Antes y después
  $$('.ad').forEach(ad => {
    const r = $('input', ad);
    const set = () => ad.style.setProperty('--x', r.value + '%');
    r.addEventListener('input', set); set();
  });


  // Cotizador: preguntas rápidas antes de WhatsApp (listas nativas del teléfono)
  const FECHA = { k: 'Para cuándo', q: 'Para cuándo', ops: ['Lo antes posible', 'Este mes', 'Más adelante', 'Por definir'] };
  const FORMS = {
    general: { e: 'Cotización', t: '¿En qué te ayudamos?', ini: 'Hola, me gustaría cotizar con ustedes.', campos: [
      { k: 'Servicio', q: 'Qué necesitas', ops: ['Construir o pavimentar', 'Rentar maquinaria', 'Mover maquinaria o material', 'Otra cosa'] },
      { k: 'Lugar', q: 'Dónde', texto: 'Municipio o colonia' }, FECHA] },
    obra: { e: 'FEBSA Construcción', t: 'Cotiza tu obra', ini: 'Hola, me gustaría cotizar una obra con ustedes.', campos: [
      { k: 'Trabajo', q: 'Qué necesitas', ops: ['Terracería', 'Base hidráulica', 'Carpeta asfáltica', 'Varias etapas', 'La obra completa'] },
      { k: 'Tamaño', q: 'Tamaño', ops: ['Una calle', 'Varias calles', 'Camino o vialidad', 'Estacionamiento', 'No sé'] },
      { k: 'Lugar', q: 'Dónde', texto: 'Municipio o colonia' }, FECHA] },
    flete: { e: 'FEBSA Fletes', t: 'Cotiza tu flete', ini: 'Hola, me gustaría cotizar un flete con ustedes.', campos: [
      { k: 'Carga', q: 'Qué vas a mover', ops: ['Maquinaria pesada', 'Material (piedra, tierra, agregados)', 'Otra carga'] },
      { k: 'De', q: 'De', texto: 'Ej. Sitpach' },
      { k: 'A', q: 'A', texto: 'Ej. Cholul' },
      { k: 'Para cuándo', q: 'Para cuándo', ops: ['Esta semana', 'La próxima semana', 'Este mes', 'Por definir'] }] },
    renta: { e: 'Renta de maquinaria', t: '', ini: 'Hola, me gustaría hacer una cotización para rentar maquinaria con ustedes.\n- Máquina: {m}', campos: [
      { k: 'Tiempo', q: 'Por cuánto tiempo', ops: ['Unos días', 'Una semana', 'Varias semanas', 'Un mes o más'] },
      { k: 'Operador', q: 'Operador', ops: ['Con operador', 'Sin operador', 'No sé'] },
      { k: 'Lugar', q: 'Dónde', texto: 'Municipio o colonia' }, FECHA], fin: '¿Está disponible?' },
    'renta-gen': { e: 'Renta de maquinaria', t: '¿Qué máquina necesitas?', ini: 'Hola, me gustaría hacer una cotización para rentar maquinaria con ustedes.', campos: [
      { k: 'Máquina', q: 'Máquina', ops: ['Excavadora', 'Cargador frontal', 'Motoconformadora', 'Rodillo', 'Retroexcavadora', 'Tractor', 'Volquete', 'Pipa de agua', 'Varias máquinas'] },
      { k: 'Tiempo', q: 'Por cuánto tiempo', ops: ['Unos días', 'Una semana', 'Varias semanas', 'Un mes o más'] },
      { k: 'Operador', q: 'Operador', ops: ['Con operador', 'Sin operador', 'No sé'] },
      { k: 'Lugar', q: 'Dónde', texto: 'Municipio o colonia' }, FECHA] }
  };
  const cz = $('.cotiza');
  if (cz && cz.showModal) {
    const campos = $('.cz-campos', cz), prev = $('.cz-prev pre', cz), enviar = $('.cz-enviar', cz);
    let actual = null, maq = '', tipoAct = '';
    const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const mensaje = () => {
      let m = actual.ini.replace('{m}', maq);
      $$('[data-k]', campos).forEach(el => { const v = el.value.trim(); if (v) m += '\n- ' + el.dataset.k + ': ' + v; });
      if (actual.fin) m += '\n' + actual.fin;
      return m;
    };
    const pintarMsg = () => {
      const m = mensaje(); prev.textContent = m;
      enviar.href = 'https://wa.me/529997386208?text=' + encodeURIComponent(m);
      $$('.cz-f', campos).forEach(f => f.classList.toggle('lleno', !!$('[data-k]', f).value.trim()));
    };
    const abrir = (tipo, maquina) => {
      tipoAct = FORMS[tipo] ? tipo : 'general'; actual = FORMS[tipoAct]; maq = maquina || '';
      $('#cz-e', cz).textContent = actual.e;
      $('#cz-t', cz).textContent = actual.t || maq;
      campos.innerHTML = actual.campos.map((c, i) => {
        const id = 'cz-' + i;
        const ctl = c.ops
          ? '<select id="' + id + '" data-k="' + esc(c.k) + '"><option value="">Elegir</option>' + c.ops.map(o => '<option>' + esc(o) + '</option>').join('') + '</select>'
          : '<input id="' + id + '" type="text" data-k="' + esc(c.k) + '" placeholder="' + esc(c.texto) + '" autocomplete="off" enterkeyhint="done">';
        return '<label class="cz-f' + (c.ops ? ' sel' : '') + '" for="' + id + '"><span>' + esc(c.q) + '</span>' + ctl + '</label>';
      }).join('');
      pintarMsg(); cz.showModal();
      if (window.gtag) gtag('event', 'abrir_cotizador', { tipo: tipoAct, maquina: maq });
    };
    campos.addEventListener('input', pintarMsg);
    campos.addEventListener('change', pintarMsg);
    campos.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); e.target.blur(); } });
    $$('[data-cotizar]').forEach(b => b.addEventListener('click', e => {
      e.preventDefault(); abrir(b.dataset.cotizar, b.dataset.maquina);
    }));
    enviar.addEventListener('click', () => {
      if (window.gtag) gtag('event', 'enviar_cotizador', { tipo: tipoAct, maquina: maq });
      setTimeout(() => cz.close(), 300);
    });
    $('.cz-directo', cz).addEventListener('click', () => setTimeout(() => cz.close(), 300));
    cz.addEventListener('click', e => { if (e.target === cz) cz.close(); });
  }

  // Año del pie
  $$('[data-anio]').forEach(el => el.textContent = new Date().getFullYear());
}
