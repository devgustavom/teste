const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const file = path.join(__dirname, '..', 'data', 'order.json');
const productFile = path.join(__dirname, '..', 'data', 'product.json');

function readData() {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch (e) { return []; }
}
function writeData(data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}
function readProducts() {
  try {
    return JSON.parse(fs.readFileSync(productFile, 'utf-8'));
  } catch (e) { return []; }
}
function genId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
function computeTotal(items) {
  const products = readProducts();
  let total = 0;
  for (const it of (items || [])) {
    const p = products.find(pp => pp.id === it.product_id);
    const price = (it.unit_price != null) ? Number(it.unit_price) : (p ? Number(p.price) : 0);
    const qty = Number(it.quantity || 0);
    total += price * qty;
  }
  return Math.round(total * 100) / 100;
}

/**
 * @swagger
 * tags:
 *   name: order
 *   description: CRUD de pedidos (Gustavo Menezes)
 */

/**
 * @swagger
 * /api/order:
 *   get:
 *     summary: Lista todos os pedidos
 *     tags: [order]
 *     responses:
 *       200:
 *         description: Lista de pedidos
 */
router.get('/', (req, res) => {
  res.json(readData());
});

/**
 * @swagger
 * /api/order/search:
 *   get:
 *     summary: Busca pedidos por intervalo de data (?start=YYYY-MM-DD&end=YYYY-MM-DD)
 *     tags: [order]
 *     parameters:
 *       - in: query
 *         name: start
 *         schema: { type: string }
 *       - in: query
 *         name: end
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Pedidos no intervalo
 */
router.get('/search', (req, res) => {
  const data = readData();
  const start = req.query.start ? new Date(req.query.start) : null;
  const end = req.query.end ? new Date(req.query.end) : null;
  const result = data.filter(o => {
    const d = new Date(o.date);
    if (start && d < start) return false;
    if (end && d > end) return false;
    return true;
  });
  res.json(result);
});

/**
 * @swagger
 * /api/order/{id}:
 *   get:
 *     summary: Busca pedido por ID
 *     tags: [order]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema: { type: string }
 *         required: true
 *     responses:
 *       200:
 *         description: Pedido
 *       404:
 *         description: Não encontrado
 */
router.get('/:id', (req, res) => {
  const data = readData();
  const found = data.find(o => o.id === req.params.id);
  if (!found) return res.status(404).send('Não encontrado');
  res.json(found);
});

/**
 * @swagger
 * /api/order:
 *   post:
 *     summary: Cria novo pedido (total recalculado automaticamente)
 *     tags: [order]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Criado
 */
router.post('/', (req, res) => {
  const data = readData();
  const record = { id: genId(), ...req.body };
  record.total_amount = computeTotal(record.items);
  data.push(record);
  writeData(data);
  res.status(201).json(record);
});

/**
 * @swagger
 * /api/order/{id}:
 *   put:
 *     summary: Atualiza pedido (total recalculado automaticamente)
 *     tags: [order]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema: { type: string }
 *         required: true
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Atualizado
 *       404:
 *         description: Não encontrado
 */
router.put('/:id', (req, res) => {
  const data = readData();
  const idx = data.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).send('Não encontrado');
  const updated = { ...data[idx], ...req.body };
  updated.total_amount = computeTotal(updated.items);
  data[idx] = updated;
  writeData(data);
  res.json(updated);
});

/**
 * @swagger
 * /api/order/{id}:
 *   delete:
 *     summary: Remove pedido
 *     tags: [order]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema: { type: string }
 *         required: true
 *     responses:
 *       204:
 *         description: Removido
 */
router.delete('/:id', (req, res) => {
  let data = readData();
  const before = data.length;
  data = data.filter(o => o.id !== req.params.id);
  writeData(data);
  if (data.length === before) return res.status(404).send('Não encontrado');
  res.status(204).send();
});

module.exports = router;
