const cf = $('#conf');
const RES = $('#res');

if (cf) {
  const q = new URLSearchParams(location.search);
  const st = (q.get('status') || q.get('collection_status') || '').toLowerCase();
  const p = rd('pedido');

  if (!p) {
    cf.innerHTML = '<p>No encontramos un pedido reciente. <a href="index.html" style="text-decoration:underline;color:var(--red)">Volver al inicio</a></p>';
    if (RES) RES.remove();
  } else if (['failure', 'rejected', 'null'].includes(st)) {
    cf.innerHTML = `
      <div class="card" style="padding:24px;gap:16px">
        <span class="badge-estado">Pago rechazado</span>
        <h2 style="font-size:30px">El pago no se completó</h2>
        <p class="mut" style="margin:0">No se hizo ningún cobro. Podés intentar de nuevo o usar otro medio de pago.</p>
        <a class="btn" href="pago.html" style="text-align:center">Volver a pagar</a>
      </div>
    `;
    if (RES) RES.innerHTML = '<h2 style="font-size:24px">Resumen del pedido</h2>' + resumenDetalle(p.items, true);
  } else {
    const pen = ['pending', 'in_process'].includes(st);
    saveCart([]);
    cf.innerHTML = `
      <div class="card" style="padding:24px;gap:16px">
        <span class="badge-estado">${pen ? 'Pago pendiente' : 'Pedido confirmado'}</span>
        <h2 style="font-size:34px">${pen ? 'Recibimos tu pedido' : '¡Gracias por tu compra, ' + esc(p.cliente.nom.split(' ')[0]) + '!'}</h2>
        <p style="margin:0">${pen ? 'Estamos esperando que se acredite el pago. ' : ''}Tu número de pedido es <b style="color:var(--red)">${esc(p.id)}</b>. Guardalo por si necesitás consultarnos.</p>
        <h3 style="font-size:20px">Qué sigue</h3>
        <ol style="margin:0;padding-left:20px;line-height:1.8">
          <li>Nos comunicamos con vos al <b>${esc(p.cliente.tel)}</b> o a <b>${esc(p.cliente.mail)}</b> para coordinar la entrega.</li>
          <li>Entregamos en [X] días hábiles, sin costo de envío.</li>
          ${p.instalacion ? '<li>Coordinamos la instalación gratis junto con la entrega.</li>' : ''}
        </ol>
        <a class="btn btn2" href="index.html" style="text-align:center">Volver al inicio</a>
      </div>
    `;
    if (RES) {
      RES.innerHTML = '<h2 style="font-size:24px">Resumen del pedido</h2>' + resumenDetalle(p.items, true)
        + `<span class="mut" style="font-size:14px">Entrega en: ${esc(p.cliente.dir)}, ${esc(p.cliente.loc)}</span>`;
    }
  }
}