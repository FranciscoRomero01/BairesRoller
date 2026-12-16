// URL de tu backend que crea la preferencia en Mercado Pago y devuelve { url: init_point }
// Ej: 'https://tu-servidor.com/api/crear-preferencia' o '/api/crear-preferencia'
const API = 'http://localhost:3001/crear-preferencia';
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
      if (!API) {
        alert('Configurá la URL de tu servidor en la variable API dentro de js/pago.js.');
        return;
      }

      const textoOriginal = pb.textContent;
      const ped = {
        id: 'P' + Date.now().toString(36).toUpperCase(),
        cliente: datos,
        items: cart,
        total: Math.round(total(cart)),
        instalacion: units(cart) >= 3
      };

      try {
        localStorage.setItem('pedido', JSON.stringify(ped));
      } catch (e) {}

      try {
        pb.disabled = true;
        pb.textContent = 'Generando link de pago...';

        const r = await fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(ped)
        });

        if (!r.ok) throw new Error('Error en el servidor de pagos');

        const data = await r.json();
        const linkPago = data.url || data.init_point;
        if (!linkPago) throw new Error('No se recibió el link de pago');

        location.href = linkPago;
      } catch (e) {
        pb.disabled = false;
        pb.textContent = textoOriginal;
        alert('No pudimos generar el enlace de Mercado Pago. Revisá la conexión o intentá de nuevo.');
      }
    };
  }
}