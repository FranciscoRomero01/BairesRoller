// =========================================================
// MAPA DE FOTOS POR COMBINACIÓN (detecta .jpg / .png / .jpeg / .webp solo)
// =========================================================
const FOTOS = {
  // ---- MEDIDAS ESTÁNDAR: BLACKOUT ----
  'estandar-blackout-blanco-derecha-adelante':   'mult/productos/BlackOut/Blanca_der_adelante',
  'estandar-blackout-blanco-derecha-pegada':     'mult/productos/BlackOut/Blanca_Derecha_Atras',
  'estandar-blackout-blanco-izquierda-adelante': 'mult/productos/BlackOut/Blanca_izq_adelante',
  'estandar-blackout-blanco-izquierda-pegada':   'mult/productos/BlackOut/Blanca_izq_atras',

  'estandar-blackout-negro-derecha-adelante':    'mult/productos/BlackOut/Negra_der_ad',
  'estandar-blackout-negro-derecha-pegada':      'mult/productos/BlackOut/Negra_der_at',
  'estandar-blackout-negro-izquierda-adelante':  'mult/productos/BlackOut/Negra_izq_ad',
  'estandar-blackout-negro-izquierda-pegada':    'mult/productos/BlackOut/Negra_izq_at',

  // ---- MEDIDAS ESTÁNDAR: SUNSCREEN ----
  'estandar-screen-blanco-derecha-adelante':     'mult/productos/Screen/Blanca_der_adelante',
  'estandar-screen-blanco-derecha-pegada':       'mult/productos/Screen/Blanca_Derecha_Atras',
  'estandar-screen-blanco-izquierda-adelante':   'mult/productos/Screen/Blanca_izq_adelante',
  'estandar-screen-blanco-izquierda-pegada':     'mult/productos/Screen/Blanca_izq_atras',

  'estandar-screen-negro-derecha-adelante':      'mult/productos/Screen/Negra_der_ad',
  'estandar-screen-negro-derecha-pegada':        'mult/productos/Screen/Negra_der_at',
  'estandar-screen-negro-izquierda-adelante':    'mult/productos/Screen/Negra_izq_ad',
  'estandar-screen-negro-izquierda-pegada':      'mult/productos/Screen/Negra_izq_at',

  // ---- A MEDIDA: BLACKOUT (carpeta Medida/BO) ----
  'medida-blackout-blanco-derecha-adelante':     'mult/productos/Medida/BO/Blanca_der_ad',
  'medida-blackout-blanco-derecha-pegada':       'mult/productos/Medida/BO/Blanca_der_at',
  'medida-blackout-blanco-izquierda-adelante':   'mult/productos/Medida/BO/Blanca_izq_ad',
  'medida-blackout-blanco-izquierda-pegada':     'mult/productos/Medida/BO/Blanca_izq_at',

  'medida-blackout-negro-derecha-adelante':      'mult/productos/Medida/BO/Negra_der_ad',
  'medida-blackout-negro-derecha-pegada':        'mult/productos/Medida/BO/Negra_der_at',
  'medida-blackout-negro-izquierda-adelante':    'mult/productos/Medida/BO/Negra_izq_ad',
  'medida-blackout-negro-izquierda-pegada':      'mult/productos/Medida/BO/Negra_izq_at',

  // ---- A MEDIDA: SUNSCREEN (carpeta Medida/SC) ----
  'medida-screen-blanco-derecha-adelante':       'mult/productos/Medida/SC/Blanca_der_ad',
  'medida-screen-blanco-derecha-pegada':         'mult/productos/Medida/SC/Blanca_der_at',
  'medida-screen-blanco-izquierda-adelante':     'mult/productos/Medida/SC/Blanca_izq_ad',
  'medida-screen-blanco-izquierda-pegada':       'mult/productos/Medida/SC/Blanca_izq_at',

  'medida-screen-negro-derecha-adelante':        'mult/productos/Medida/SC/Negra_der_ad',
  'medida-screen-negro-derecha-pegada':          'mult/productos/Medida/SC/Negra_der_at',
  'medida-screen-negro-izquierda-adelante':      'mult/productos/Medida/SC/Negra_izq_ad',
  'medida-screen-negro-izquierda-pegada':        'mult/productos/Medida/SC/Negra_izq_at'
};
// =========================================================

function ponerImagen(imgEl, rutaBase) {
  if (!imgEl || !rutaBase) return;
  imgEl.onerror = null;

  if (/\.(jpg|jpeg|png|webp)$/i.test(rutaBase)) {
    imgEl.src = rutaBase;
    return;
  }

  const exts = ['.jpg', '.png', '.jpeg', '.webp'];
  let i = 0;
  const intentar = () => {
    if (i >= exts.length) {
      imgEl.onerror = null;
      return;
    }
    imgEl.onerror = () => {
      i++;
      intentar();
    };
    imgEl.src = rutaBase + exts[i];
  };
  intentar();
}

const box = $('#prod');

if (box) {
  const id = new URLSearchParams(location.search).get('p');
  const p = PRODUCTOS[id];

  if (!p) {
    box.innerHTML = '<p>No encontramos ese producto. <a href="index.html" style="text-decoration:underline;color:var(--red)">Volver al inicio</a></p>';
  } else {
    document.title = p.nombre + ' | BairesRoller';

    const sufijoSistema = PRECIOS.sistemaPorMetroLineal ? '/m ancho' : '';

    const med = p.tipo === 'e'
      ? `<div>
           <label for="med">Medida estándar</label>
           <select id="med">${p.medidas.map(m => `<option>${m[0]}</option>`).join('')}</select>
         </div>`
      : `<div>
           <label for="tela">Tipo de tela</label>
           <select id="tela">
             ${Object.keys(PRECIOS.telas).map(t => `<option value="${t}">${t} (${fmt(PRECIOS.telas[t])}/m²)</option>`).join('')}
           </select>
         </div>
         <div class="dim">
           <div><label for="an">Ancho (cm)</label><input id="an" type="number" min="${p.min}" max="${p.max}" value="120"></div>
           <div><label for="al">Alto (cm)</label><input id="al" type="number" min="${p.min}" max="${p.max}" value="150"></div>
         </div>
         <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <span style="font-size:13px;color:var(--mid)">¿Dudas con los centímetros?</span>
          <button type="button" class="lnk abrir-medir" style="min-height:auto;color:var(--red);font-weight:600">Ver ilustración de cómo medir</button>
         </div>`;

    box.innerHTML = `
      <div class="prod-galeria">
        <div class="prod-visor">
          <img id="foto-principal" src="" alt="${p.nombre}">
          <div class="prod-visor__tag" id="foto-caption"></div>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:18px">
        <div>
          <h1 style="font-size:32px;line-height:1.15">${p.nombre}</h1>
          <div class="precio" id="pr" style="margin-top:8px"></div>
          <small class="mut" id="pr-desglose" style="display:block;font-size:13px;margin-top:2px"></small>
        </div>

        <p class="mut" style="margin:0;line-height:1.5">${p.desc}</p>

        <form id="f" novalidate style="display:flex;flex-direction:column;gap:16px">
          ${med}

          <!-- 1. COLOR -->
          <div class="cfg-grupo">
            <div class="cfg-titulo">1. Color <span id="lbl-color">Blanco</span></div>
            <div class="color-grid">
              <label class="color-opt">
                <input type="radio" name="color" value="Blanco" data-slug="blanco" checked>
                <span class="color-dot" style="background:#FFFFFF"></span>
                Blanco
              </label>
              <label class="color-opt">
                <input type="radio" name="color" value="Negro" data-slug="negro">
                <span class="color-dot" style="background:#14181F"></span>
                Negro
              </label>
            </div>
          </div>

          <!-- 2. POSICIÓN DEL MANDO -->
          <div class="cfg-grupo">
            <div class="cfg-titulo">2. Posición del mando <span id="lbl-mando">Derecha</span></div>
            <div class="opciones-grid">
              <label class="opcion-card">
                <input type="radio" name="mando" value="Mando Izquierda" data-slug="izquierda">
                <strong>Izquierda</strong>
                <small>Cadena de accionamiento del lado izquierdo</small>
              </label>
              <label class="opcion-card">
                <input type="radio" name="mando" value="Mando Derecha" data-slug="derecha" checked>
                <strong>Derecha</strong>
                <small>Cadena de accionamiento del lado derecho</small>
              </label>
            </div>
          </div>

          <!-- 3. CAÍDA DEL ROLLO -->
          <div class="cfg-grupo">
            <div class="cfg-titulo">3. Caída del rollo <span id="lbl-caida">Pegada al vidrio</span></div>
            <div class="opciones-grid">
              <label class="opcion-card">
                <input type="radio" name="caida" value="Caída Pegada al vidrio" data-slug="pegada" checked>
                <strong>Pegada al vidrio (Atrás)</strong>
                <small>La tela baja por detrás del rollo, más cerca de la ventana</small>
              </label>
              <label class="opcion-card">
                <input type="radio" name="caida" value="Caída Por delante" data-slug="adelante">
                <strong>Por delante del rollo</strong>
                <small>La tela cubre el rollo y salva manijas o picaportes</small>
              </label>
            </div>
          </div>

          <!-- 4. SISTEMA -->
          <div class="cfg-grupo">
            <div class="cfg-titulo">4. Sistema <span id="lbl-sistema">34mm</span></div>
            <div class="opciones-grid">
              <label class="opcion-card">
                <input type="radio" name="sistema" value="34mm" checked>
                <strong>Sistema 34mm · ${fmt(PRECIOS.sistemas['34mm'])}${sufijoSistema}</strong>
                <small>Ideal para medidas estándar y anchos hasta 180 cm</small>
              </label>
              <label class="opcion-card">
                <input type="radio" name="sistema" value="38mm">
                <strong>Sistema 38mm · ${fmt(PRECIOS.sistemas['38mm'])}${sufijoSistema}</strong>
                <small>Tubo reforzado para paños anchos o mayor peso</small>
              </label>
            </div>
          </div>

          <div class="sel-resumen" id="sel-resumen"></div>

          <div style="display:flex;gap:12px">
            <div style="width:100px">
              <label for="q">Cantidad</label>
              <input id="q" type="number" min="1" value="1">
            </div>
            <button class="btn" style="flex:1;align-self:end">Agregar al carrito</button>
          </div>
          <p class="err" id="er" role="alert"></p>
        </form>

        <div class="card">
          <b>Pago y envío</b>
          <span class="mut">Pagá con Mercado Pago: tarjetas, cuotas y dinero en cuenta</span>
          <span class="mut">Envío gratis CABA y GBA, lo hacemos nosotros · Despacho en 3 a 5 días hábiles</span>
        </div>
        <a href="index.html#como" style="text-decoration:underline">¿Cómo medir? Ver guía e instalación</a>
      </div>
    `;

    $('#bc').textContent = p.nombre;
    $('#rel').innerHTML = Object.keys(PRODUCTOS).filter(k => k !== id).map(k => `
      <div class="card">
        <div class="ph" style="height:140px"></div>
        <b>${PRODUCTOS[k].nombre}</b>
        <a href="producto.html?p=${k}" class="btn btn2" style="padding:10px 16px;text-align:center">Ver producto</a>
      </div>
    `).join('');

    let cur = null;

    const getSeleccion = () => {
      const colorEl = document.querySelector('[name="color"]:checked');
      const mandoEl = document.querySelector('[name="mando"]:checked');
      const caidaEl = document.querySelector('[name="caida"]:checked');
      const sistemaEl = document.querySelector('[name="sistema"]:checked');

      const telaNombre = p.tipo === 'm' ? $('#tela').value : p.tela;
      const telaSlug = telaNombre.toLowerCase().includes('screen') ? 'screen' : 'blackout';

      return {
        telaSlug,
        telaNombre,
        color: colorEl.value,
        colorSlug: colorEl.dataset.slug,
        mando: mandoEl.value,
        mandoSlug: mandoEl.dataset.slug,
        caida: caidaEl.value,
        caidaSlug: caidaEl.dataset.slug,
        sistema: sistemaEl.value
      };
    };

    const actualizarFoto = () => {
      const s = getSeleccion();

      $('#lbl-color').textContent = s.color;
      $('#lbl-mando').textContent = s.mando.replace('Mando ', '');
      $('#lbl-caida').textContent = s.caida.replace('Caída ', '');
      $('#lbl-sistema').textContent = s.sistema;

      const modo = p.tipo === 'm' ? 'medida' : 'estandar';
      const claveExacta = `${modo}-${s.telaSlug}-${s.colorSlug}-${s.mandoSlug}-${s.caidaSlug}`;
      const visor = $('#foto-principal');
      visor.classList.add('cambiando');
      setTimeout(() => {
        ponerImagen(visor, FOTOS[claveExacta]);
        visor.classList.remove('cambiando');
      }, 90);

      $('#foto-caption').textContent = `${s.telaNombre} ${s.color} · ${s.mando} · ${s.caida}`;
    };

    const calc = () => {
      const er = $('#er');
      const desg = $('#pr-desglose');
      er.textContent = '';
      cur = null;

      const s = getSeleccion();
      let ancho = 0, alto = 0, detalleMedida = '';

      if (p.tipo === 'e') {
        const m = p.medidas[$('#med').selectedIndex];
        detalleMedida = m[0];
        ancho = m[1];
        alto = m[2];
      } else {
        ancho = +$('#an').value;
        alto = +$('#al').value;
        if (!(ancho >= p.min && ancho <= p.max && alto >= p.min && alto <= p.max)) {
          er.textContent = `Ingresá medidas entre ${p.min} y ${p.max} cm.`;
          $('#pr').textContent = '';
          if (desg) desg.textContent = '';
          return;
        }
        detalleMedida = `${ancho} x ${alto} cm · ${s.telaNombre}`;
      }

      const cot = calcularPrecioCortina(s.telaNombre, ancho, alto, s.sistema);
      cur = { precio: cot.total, detalle: detalleMedida };

      $('#pr').textContent = fmt(cur.precio);
      if (desg) {
        desg.textContent = `Tela ${s.telaNombre} (${cot.m2.toFixed(2).replace('.', ',')} m²): ${fmt(cot.subtotalTela)} + Sistema ${s.sistema}: ${fmt(cot.subtotalSistema)}`;
      }

      $('#sel-resumen').innerHTML = `
        <b>Tu configuración:</b> ${cur.detalle} · <b>${s.color}</b> · <b>${s.mando}</b> · <b>${s.caida}</b> · <b>Sistema ${s.sistema}</b>
      `;
    };

    $('#f').addEventListener('change', () => {
      actualizarFoto();
      calc();
    });

    $('#f').addEventListener('input', calc);

    calc();
    actualizarFoto();

    $('#f').onsubmit = e => {
      e.preventDefault();
      calc();
      if (!cur) return;

      const c = getCart();
      const q = Math.max(1, +$('#q').value || 1);
      const s = getSeleccion();
      const detalleCompleto = `${cur.detalle} · ${s.color} · ${s.mando} · ${s.caida} · Sistema ${s.sistema}`;

      c.push({
        nombre: p.nombre,
        detalle: detalleCompleto,
        precio: cur.precio,
        cant: q
      });
      saveCart(c);
      location = 'carrito.html';
    };
  }
}