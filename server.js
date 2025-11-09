const express = require('express');
const path = require('path');
const fs = require('fs').promises;
const cors = require('cors');

const DATA_FILE = path.join(__dirname, 'data.json');
const PORT = process.env.PORT || 3000;

const app = express();
app.use(cors());
app.use(express.json());

// Serve static site
app.use(express.static(__dirname));

async function readData() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return { orders: [], counts: {} };
  }
}

async function writeData(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function generateSlots(count = 12, intervalMinutes = 10) {
  const now = new Date();
  const slots = [];
  const ms = 1000 * 60 * intervalMinutes;
  const base = Math.ceil(now.getTime() / ms) * ms;
  for (let i = 0; i < count; i++) {
    const t = new Date(base + i * ms);
    slots.push(t.toISOString());
  }
  return slots;
}

app.get('/api/slots', async (req, res) => {
  const data = await readData();
  const slots = generateSlots();
  res.json({ slots, counts: data.counts || {} });
});

app.post('/api/order', async (req, res) => {
  const { items, slot, prepTime, readyTime } = req.body || {};
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Invalid items' });
  }
  if (!slot) {
    return res.status(400).json({ error: 'Missing slot' });
  }

  const data = await readData();
  const order = {
    id: 'ORD-' + Date.now().toString(36).toUpperCase(),
    items,
    slot,
    prepTime: prepTime || 0,
    readyTime: readyTime || new Date().toISOString(),
    placedAt: new Date().toISOString(),
  };
  data.orders = data.orders || [];
  data.counts = data.counts || {};
  data.orders.push(order);
  data.counts[slot] = (data.counts[slot] || 0) + 1;

  await writeData(data);

  res.json({ orderId: order.id, placedAt: order.placedAt, readyTime: order.readyTime, prepTime: order.prepTime });
});

app.get('/api/orders', async (req, res) => {
  const data = await readData();
  res.json({ orders: data.orders || [] });
});

// Admin endpoints
app.put('/api/admin/slots/:slot', async (req, res) => {
  const { slot } = req.params;
  const { count } = req.body;
  if (typeof count !== 'number') {
    return res.status(400).json({ error: 'Invalid count' });
  }
  const data = await readData();
  data.counts = data.counts || {};
  data.counts[slot] = count;
  await writeData(data);
  res.json({ success: true });
});

app.delete('/api/admin/orders/:orderId', async (req, res) => {
  const { orderId } = req.params;
  const data = await readData();
  const before = data.orders.length;
  data.orders = (data.orders || []).filter((o) => o.id !== orderId);
  if (data.orders.length === before) {
    return res.status(404).json({ error: 'Order not found' });
  }
  await writeData(data);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
