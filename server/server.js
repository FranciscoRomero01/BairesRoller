require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;
const ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN;
const SITE_URL = (process.env.SITE_URL || '').replace(/\/$/, '');

app.use(cors());
app.use(express.json());

app.post('/crear-preferencia', async (req, res) => {
  try {
    if (!ACCESS_TOKEN) {
      return res.status(500).json({ error: 'Falta MP_ACCESS_TOKEN en el archivo .env' });
    }

    const pedido = req.body || {};
    const itemsCarrito = Array.isArray(pedido.items) ? pedido.items : [];

    if (!itemsCarrito.length) {
      return res.status(400).json({ error: 'El carrito está vacío' });
    }

    const itemsMP = itemsCarrito.map((item, idx) => ({
      id: String(idx + 1),
      title: `${item.nombre || 'Cortina Roller'}${item.detalle ? ` (${item.detalle})` : ''}`.slice(0, 120),
      quantity: Math.max(1, parseInt(item.cant, 10) || 1),
      unit_price: Math.max(1, Math.round(Number(item.precio) || 0)),
      currency_id: 'ARS'
    }));

    const preferencia = {
      items: itemsMP,
      external_reference: pedido.id || `PED-${Date.now()}`
    };

    // Si tenés una URL pública HTTPS configurada (por ejemplo al subirlo), agregamos back_urls
    if (SITE_URL.startsWith('https://')) {
      preferencia.back_urls = {
        success: `${SITE_URL}/confirmacion.html?status=approved`,
        failure: `${SITE_URL}/confirmacion.html?status=failure`,
        pending: `${SITE_URL}/confirmacion.html?status=pending`
      };
      preferencia.auto_return = 'approved';
    }

    const mpRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(preferencia)
    });

    const data = await mpRes.json();

    if (!mpRes.ok) {
      console.error('Error de Mercado Pago:', data);
      return res.status(mpRes.status).json({ error: 'No se pudo crear la preferencia en Mercado Pago' });
    }

    // Devolvemos `url` (que ya espera tu js/pago.js) y también `init_point`
    return res.json({
      url: data.init_point,
      init_point: data.init_point,
      sandbox_init_point: data.sandbox_init_point
    });
  } catch (err) {
    console.error('Error en /crear-preferencia:', err);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor de pagos BairesRoller escuchando en http://localhost:${PORT}`);
});