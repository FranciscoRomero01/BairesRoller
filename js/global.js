// =========================================================
// LISTA DE PRECIOS
// =========================================================
const PRECIOS = {
  extraLargoM: 0.40,         // Se suma en metros al largo ingresado
  umbralAnchoCm: 240,        // Hasta 240 cm usa sistema '32'; mayor a 240 cm usa '38'
  telas: {
    Blackout: 18000,   // $ por m² (mínimo 1 m²)
    Sunscreen: 20000   // $ por m² (mínimo 1 m²)
  },
  sistemas: {
    '32': 18000,       // $ por metro lineal de ancho (mínimo 1 m)
    '38': 20000        // $ por metro lineal de ancho (mínimo 1 m)
  },
  sistemaPorMetroLineal: true
};

function obtenerSistemaPorAncho(anchoCm) {
  return anchoCm <= PRECIOS.umbralAnchoCm ? '32' : '38';
}

function calcularPrecioCortina(tela, anchoCm, altoCm) {
  const anchoM = anchoCm / 100;
  const altoM = altoCm / 100;
  const largoCobradoM = altoM + PRECIOS.extraLargoM;
  const m2 = Math.max(1, anchoM * largoCobradoM);
  const ml = PRECIOS.sistemaPorMetroLineal ? Math.max(1, anchoM) : 1;
  const sistema = obtenerSistemaPorAncho(anchoCm);

  const subtotalTela = m2 * (PRECIOS.telas[tela] || 0);
  const subtotalSistema = ml * (PRECIOS.sistemas[sistema] || 0);

  return {
    largoCobradoM,
    m2,
    ml,
    sistema,
    subtotalTela,
    subtotalSistema,
    total: Math.round(subtotalTela + subtotalSistema)
  };
}

const PRODUCTOS = {
  'blackout-estandar': {
    nombre: 'Blackout estándar',
    tela: 'Blackout',
    tipo: 'e',
    desc: 'Bloquea la luz casi por completo. Medidas fijas, lista para colgar.',
    medidas: [
      ['100 x 220 cm', 100, 220],
      ['140 x 220 cm', 140, 220],
      ['180 x 220 cm', 180, 220]
    ]
  },
  'blackout-medida': {
    nombre: 'Blackout a medida',
    tela: 'Blackout',
    tipo: 'm',
    desc: 'Bloquea la luz casi por completo en el ancho y alto exactos de tu ventana.',
    min: 40,
    max: 300
  },
  'screen-estandar': {
    nombre: 'Sunscreen estándar',
    tela: 'Sunscreen',
    tipo: 'e',
    desc: 'Filtra la luz solar y deja ver hacia el exterior. Medidas fijas, lista para colgar.',
    medidas: [
      ['100 x 220 cm', 100, 220],
      ['140 x 220 cm', 140, 220],
      ['180 x 220 cm', 180, 220]
    ]
  },
  'screen-medida': {
    nombre: 'Sunscreen a medida',
    tela: 'Sunscreen',
    tipo: 'm',
    desc: 'Filtra la luz solar y deja ver hacia el exterior en el ancho y alto exactos de tu ventana.',
    min: 40,
    max: 300
  }
};
// =========================================================

const $ = s => document.querySelector(s);
const fmt = n => '$' + Math.round(n).toLocaleString('es-AR');
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[m]));

const getCart = () => { try { return JSON.parse(localStorage.getItem('cart')) || []; } catch (e) { return []; } };
const saveCart = c => { try { localStorage.setItem('cart', JSON.stringify(c)); } catch (e) {} updateBadge(); };
const rd = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const units = c => c.reduce((a, i) => a + i.cant, 0);
const total = c => c.reduce((a, i) => a + i.precio * i.cant, 0);

function updateBadge() {
  const n = units(getCart());
  document.querySelectorAll('.n').forEach(e => e.textContent = n);
}
updateBadge();

function resumenDetalle(c, conItems = true) {
  const u = units(c);
  const itemsHtml = conItems && c.length
    ? c.map(i => `<div class="fila"><span>${esc(i.nombre)} × ${i.cant}<br><small class="mut">${esc(i.detalle)}</small></span><b>${fmt(i.precio * i.cant)}</b></div>`).join('')
    : '';
  const promoHtml = c.length
    ? (u >= 3
      ? `<div style="border-left:3px solid var(--red);padding-left:10px;margin-block:4px">
           <b style="color:var(--red);font-size:15px;display:block">INSTALACIÓN GRATIS</b>
           <span class="mut" style="font-size:13px;line-height:1.4;display:block">¡Ya accediste a la colocación sin cargo por llevar 3 o más productos!</span>
         </div>`
      : `<div style="border-left:3px solid var(--red);padding-left:10px;margin-block:4px">
           <b style="color:var(--red);font-size:15px;display:block">INSTALACIÓN GRATIS</b>
           <span class="mut" style="font-size:13px;line-height:1.4;display:block">Con la compra de 3 productos o más tenés colocación sin cargo en tu domicilio. Te ${3 - u === 1 ? 'falta 1 producto' : 'faltan ' + (3 - u) + ' productos'}.</span>
         </div>`)
    : '';
  return `${itemsHtml}<div class="fila"><span>Envío</span><b style="color:var(--red)">Gratis</b></div>${promoHtml}<div class="fila" style="border-top:1px solid #C9CCD1;padding-top:16px;font-size:22px"><b>Total</b><b id="tot">${fmt(total(c))}</b></div>`;
}

// Animación gradual del header al hacer scroll
const hdr = document.querySelector('header');
if (hdr) {
  const RANGO = 140;
  const FLUIDEZ = 0.1;
  const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let actual = 0, objetivo = 0, corriendo = false;

  const pintar = () => hdr.style.setProperty('--p', actual.toFixed(3));
  const paso = () => {
    actual += (objetivo - actual) * FLUIDEZ;
    if (Math.abs(objetivo - actual) < 0.002) actual = objetivo;
    pintar();
    if (actual !== objetivo) requestAnimationFrame(paso);
    else corriendo = false;
  };
  const alScroll = () => {
    objetivo = Math.min(Math.max(window.scrollY / RANGO, 0), 1);
    if (reducir) { actual = objetivo; pintar(); return; }
    if (!corriendo) { corriendo = true; requestAnimationFrame(paso); }
  };
  alScroll();
  addEventListener('scroll', alScroll, { passive: true });
}

// Menú hamburguesa responsive
const header = document.querySelector('header');
const navToggle = header.querySelector('.nav-toggle');
const navMenu = header.querySelector('#menu-principal');
const item = header.querySelector('.item');
const subBtn = header.querySelector('.sub-btn');
const btnBuscar = header.querySelector('.btn-buscar');
const panel = header.querySelector('#panel-busqueda');

const setSub = abierto => {
  item.classList.toggle('open', abierto);
  subBtn.setAttribute('aria-expanded', String(abierto));
};
const setMenu = abierto => {
  navMenu.classList.toggle('abierto', abierto);
  navToggle.classList.toggle('activo', abierto);
  navToggle.setAttribute('aria-expanded', String(abierto));
  navToggle.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  if (!abierto) setSub(false);
};
const setBusqueda = abierto => {
  panel.classList.toggle('abierto', abierto);
  btnBuscar.setAttribute('aria-expanded', String(abierto));
  if (abierto) panel.querySelector('input').focus();
};
const cerrarTodo = () => { setMenu(false); setBusqueda(false); };

navToggle.addEventListener('click', () => {
  setBusqueda(false);
  setMenu(!navMenu.classList.contains('abierto'));
});
subBtn.addEventListener('click', () => setSub(!item.classList.contains('open')));
btnBuscar.addEventListener('click', () => {
  const abrir = !panel.classList.contains('abierto');
  setMenu(false);
  setBusqueda(abrir);
});
navMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', cerrarTodo));

document.addEventListener('click', e => {
  if (!e.target.closest('header')) cerrarTodo();
  else if (!e.target.closest('.item')) setSub(false);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (navMenu.classList.contains('abierto')) navToggle.focus();
  else if (item.classList.contains('open')) subBtn.focus();
  else if (panel.classList.contains('abierto')) btnBuscar.focus();
  cerrarTodo();
});
window.matchMedia('(max-width: 920px)').addEventListener('change', cerrarTodo);

// =========================================================
// MODAL EMERGENTE: CÓMO MEDIR
// =========================================================
(function iniciarModalMedir() {
  const modalHTML = `
    <div class="modal-overlay" id="modal-medir" role="dialog" aria-modal="true" aria-labelledby="modal-medir-titulo">
      <div class="modal-caja">
        <button type="button" class="modal-cerrar" aria-label="Cerrar guía">&times;</button>
        <span style="display:inline-block;background:#FFF5F6;color:var(--red);font-size:11.5px;font-weight:700;letter-spacing:1px;padding:4px 10px;border-radius:999px;margin-bottom:6px">GUÍA RÁPIDA</span>
        <h2 id="modal-medir-titulo" style="font-size:24px;margin:0">¿Cómo medir tu ventana?</h2>
        <div class="modal-img-box">
          <img src="mult/como-medir.jpeg" alt="Ilustración de cómo medir ancho y alto de la ventana">
        </div>
        <button type="button" class="btn modal-entendido" href="producto.html?p=a-medida" style="width:100%">¡Entendido, cargar medidas!</button>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHTML);

  const overlay = document.getElementById('modal-medir');
  const btnCerrar = overlay.querySelector('.modal-cerrar');
  const btnOk = overlay.querySelector('.modal-entendido');

  window.abrirGuiaMedir = () => {
    overlay.classList.add('abierto');
    document.body.style.overflow = 'hidden';
  };

  const cerrarGuiaMedir = () => {
    overlay.classList.remove('abierto');
    document.body.style.overflow = '';
  };

  btnCerrar.addEventListener('click', cerrarGuiaMedir);
  btnOk.addEventListener('click', cerrarGuiaMedir);

  overlay.addEventListener('click', e => {
    if (e.target === overlay) cerrarGuiaMedir();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('abierto')) {
      cerrarGuiaMedir();
    }
  });

  // Abrir al tocar cualquier enlace o botón con class="abrir-medir" o href="#como"
  document.addEventListener('click', e => {
    const trigger = e.target.closest('.abrir-medir, a[href$="#como"], a[href="#como-medir"]');
    if (trigger) {
      e.preventDefault();
      window.abrirGuiaMedir();
    }
  });

  // Aparecer automáticamente (una vez por sesión) al entrar a "Cortina a medida"
  const params = new URLSearchParams(location.search);
  if (params.get('p') === 'a-medida' && !sessionStorage.getItem('guiaMedirVista')) {
    setTimeout(() => {
      window.abrirGuiaMedir();
      sessionStorage.setItem('guiaMedirVista', '1');
    }, 1200);
  }
})();