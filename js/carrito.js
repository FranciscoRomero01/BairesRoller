const L = $('#lista');
if (L) {
  let abierto = false;

  const renderAside = () => {
    const boxRes = $('#res-detalle');
    if (boxRes) boxRes.innerHTML = resumenDetalle(getCart(), abierto);
  };

  const pasosUI = n => {
    const li = document.querySelectorAll('#pasos li');
    if (li.length < 2) return;
    if (n === 2) {
      li[0].innerHTML = '<button type="button" class="lnk" id="paso-carrito" style="font-size:15px">1. Carrito</button>';
      li[1].className = '';
      li[1].innerHTML = '<b>2. Datos y envío</b>';
      $('#paso-carrito').onclick = () => ver(false, true);
    } else {
      li[0].innerHTML = '<b>1. Carrito</b>';
      li[1].className = 'mut';
      li[1].innerHTML = '2. Datos y envío';
    }
  };

  const ver = (dat, push = true) => {
    const f = $('#datos');
    if (!f) return;
    if (dat && !getCart().length) return;
    abierto = dat;
    f.style.display = dat ? 'flex' : 'none';
    L.style.display = dat ? 'none' : 'flex';
    const s = $('#seguir');
    if (s) s.style.display = dat ? 'none' : '';
    const h1 = $('#titulo-paso');
    if (h1) h1.textContent = dat ? 'Datos y envío' : 'Tu carrito';
    $('#pagar').textContent = dat ? 'Continuar al pago' : 'Avanzar con la compra';
    pasosUI(dat ? 2 : 1);
    renderAside();

    if (push) {
      const target = dat ? '#datos' : 'carrito.html';
      if ((dat && location.hash !== '#datos') || (!dat && location.hash === '#datos')) {
        history.pushState({ paso: dat ? 2 : 1 }, '', target);
      }
    }
    if (dat) {
      scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => $('#nom')?.focus({ preventScroll: true }), 250);
    }
  };

  const draw = () => {
    const c = getCart();
    L.innerHTML = c.length
      ? c.map((i, k) => `
        <div class="card" style="flex-direction:row;gap:20px;align-items:flex-start;flex-wrap:wrap">
          <div class="ph" style="width:120px;height:120px;flex:none">[Foto]</div>
          <div style="flex:1;min-width:200px;display:flex;flex-direction:column;gap:6px">
            <b style="font-size:18px">${esc(i.nombre)}</b>
            <span class="mut" style="font-size:14px">${esc(i.detalle)}</span>
            <div style="display:flex;gap:16px;align-items:center;margin-top:8px">
              <input type="number" min="1" value="${i.cant}" data-q="${k}" aria-label="Cantidad de ${esc(i.nombre)}" style="width:90px">
              <button type="button" class="lnk" data-d="${k}">Eliminar</button>
            </div>
          </div>
          <div style="text-align:right">
            <b style="font-size:20px;color:var(--red)">${fmt(i.precio * i.cant)}</b><br>
            <span class="mut" style="font-size:13px">${fmt(i.precio)} c/u</span>
          </div>
        </div>
      `).join('')
      : '<p>Tu carrito está vacío. <a href="index.html#productos" style="text-decoration:underline;color:var(--red)">Elegí un producto</a>.</p>';

    $('#pagar').disabled = !c.length;
    if (!c.length && abierto) ver(false, true);
    else renderAside();
  };

  L.onclick = e => {
    const k = e.target.dataset.d;
    if (k !== undefined) {
      const c = getCart();
      c.splice(k, 1);
      saveCart(c);
      draw();
    }
  };

  L.onchange = e => {
    const k = e.target.dataset.q;
    if (k !== undefined) {
      const c = getCart();
      c[k].cant = Math.max(1, +e.target.value || 1);
      saveCart(c);
      draw();
    }
  };

  if ($('#volver')) $('#volver').onclick = () => ver(false, true);
  $('#pagar').onclick = () => {
    if (!abierto) ver(true, true);
    else $('#datos').requestSubmit();
  };

  window.addEventListener('popstate', () => {
    const irDatos = location.hash === '#datos' && getCart().length > 0;
    ver(irDatos, false);
  });

  draw();
  if (location.hash === '#datos' && getCart().length) ver(true, false);
}

// Validación y guardado de datos
const fd = $('#datos');
if (fd) {
  const saved = rd('datos');
  if (saved) {
    for (const k in saved) {
      const el = fd.elements[k];
      if (el) el.value = saved[k];
    }
  }

  const reglas = {
    nom: v => v.length >= 3 ? '' : 'Ingresá tu nombre y apellido.',
    mail: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Ingresá un email válido.',
    tel: v => v.replace(/\D/g, '').length >= 6 ? '' : 'Ingresá un teléfono o WhatsApp válido.',
    dir: v => v.length >= 4 ? '' : 'Ingresá calle y número.',
    loc: v => v.length >= 2 ? '' : 'Ingresá tu localidad.',
    prov: v => v ? '' : 'Seleccioná una provincia.',
    cp: v => v.length >= 4 ? '' : 'Ingresá un código postal válido.'
  };

  const validarCampo = name => {
    const el = fd.elements[name];
    const msg = fd.querySelector(`[data-err="${name}"]`);
    if (!el || !reglas[name]) return true;
    const error = reglas[name](el.value.trim());
    el.classList.toggle('is-invalid', Boolean(error));
    if (msg) msg.textContent = error;
    return !error;
  };

  Object.keys(reglas).forEach(name => {
    const el = fd.elements[name];
    if (!el) return;
    el.addEventListener('blur', () => validarCampo(name));
    el.addEventListener('input', () => {
      if (el.classList.contains('is-invalid')) validarCampo(name);
      const g = $('#err-datos');
      if (g) g.textContent = '';
    });
  });

  fd.onsubmit = e => {
    e.preventDefault();
    if (!getCart().length) { location = 'carrito.html'; return; }
    let primerInvalido = null;
    for (const name of Object.keys(reglas)) {
      if (!validarCampo(name) && !primerInvalido) primerInvalido = fd.elements[name];
    }
    const errGlobal = $('#err-datos');
    if (primerInvalido) {
      if (errGlobal) errGlobal.textContent = 'Revisá los campos marcados en rojo para continuar.';
      primerInvalido.focus();
      return;
    }
    if (errGlobal) errGlobal.textContent = '';
    const datos = {};
    new FormData(fd).forEach((v, k) => datos[k] = String(v).trim());
    try { localStorage.setItem('datos', JSON.stringify(datos)); } catch (x) {}
    location = 'pago.html';
  };
}