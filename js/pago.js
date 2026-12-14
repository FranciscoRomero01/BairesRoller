const MP_LINK = ''; // Pegá acá tu link de pago de Mercado Pago
const API = '';     // O la URL de tu servidor que genera la preferencia de pago

const cart = getCart();
const datos = rd('datos');

if (!cart.length) {
  location = 'carrito.html';
} else if (!datos) {
  location = 'carrito.html#datos';
} else {
  const cli = $('#cli');
  if (cli) {
    cli.innerHTML = `
      <div class="datos-resumen">
        <div><span class="mut">Nombre:</span> <b>${esc(datos.nom)}</b></div>
        <div><span class="mut">Email:</span> <b>${esc(datos.mail)}</b></div>
        <div><span class="mut">Teléfono:</span> <b>${esc(datos.tel)}</b></div>
        <div class="datos-entrega">
          <span class="mut">Entrega:</span> ${esc(datos.dir)}, ${esc(datos.loc)}, ${esc(datos.prov)} (${esc(datos.cp)})
          ${datos.nota ? `<br><small class="mut">Nota: ${esc(datos.nota)}</small>` : ''}
        </div>
      </div>
    `;
  }

  const res = $('#res');
  if (res) {
    res.innerHTML = '<h2 style="font-size:24px">Resumen del pedido</h2>' + resumenDetalle(cart, true);
  }

  const pb = $('#pagarmp');
  if (pb) {
    pb.onclick = async () => {
      const ped = {
        id: 'P' + Date.now().toString(36).toUpperCase(),
        cliente: datos,
        items: cart,
        total: total(cart),
        instalacion: units(cart) >= 3
      };
      try { localStorage.setItem('pedido', JSON.stringify(ped)); } catch (e) {}

      try {
        if (API) {
          pb.disabled = true;
          const r = await fetch(API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(ped)
          });
          const j = await r.json();
          if (!j.url) throw 0;
          location = j.url;
          return;
        }
        if (MP_LINK) {
          location = MP_LINK;
          return;
        }
        alert('Falta conectar Mercado Pago: configurá API o MP_LINK en js/pago.js');
      } catch (e) {
        pb.disabled = false;
        alert('No pudimos iniciar el pago. Probá de nuevo.');
      }
    };
  }
}