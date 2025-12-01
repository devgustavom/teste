const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const file = path.join(__dirname, '..', 'data', 'supplier.json');

// Utils
function readData() {
  try {
    const raw = fs.readFileSync(file, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}
function writeData(data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}
function genId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/**
 * @swagger
 * tags:
 *   name: supplier
 *   description: CRUD de supplier (Gustavo Menezes)
 */

/**
 * @swagger
 * /api/supplier:
 *   get:
 *     summary: Lista todos supplier
 *     tags: [supplier]
 *     responses:
 *       200:
 *         description: Lista retornada com sucesso
 */
router.get('/', (req, res) => {
  const data = readData();
  res.json(data);
});

/**
 * @swagger
 * /api/supplier/search:
 *   get:
 *     summary: Busca por nome (query ?name=)
 *     tags: [supplier]
 *     parameters:
 *       - in: query
 *         name: name
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Registros encontrados
 */
router.get('/search', (req, res) => {
  const data = readData();
  const name = (req.query.name || '').toString().toLowerCase();
  const results = data.filter(r => (r.name || r.supplier_name || r.store_name || '').toLowerCase().includes(name));
  res.json(results);
});

/**
 * @swagger
 * /api/supplier/{id}:
 *   get:
 *     summary: Busca por ID
 *     tags: [supplier]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema: { type: string }
 *         required: true
 *     responses:
 *       200:
 *         description: Registro retornado
 *       404:
 *         description: Não encontrado
 */
router.get('/:id', (req, res) => {
  const data = readData();
  const found = data.find(r => r.id === req.params.id);
  if (!found) return res.status(404).send('Não encontrado');
  res.json(found);
});

/**
 * @swagger
 * /api/supplier:
 *   post:
 *     summary: Cria novo registro
 *     tags: [supplier]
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
  data.push(record);
  writeData(data);
  res.status(201).json(record);
});

/**
 * @swagger
 * /api/supplier/{id}:
 *   put:
 *     summary: Atualiza um registro
 *     tags: [supplier]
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
  const idx = data.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).send('Não encontrado');
  data[idx] = { ...data[idx], ...req.body };
  writeData(data);
  res.json(data[idx]);
});

/**
 * @swagger
 * /api/supplier/{id}:
 *   delete:
 *     summary: Remove um registro
 *     tags: [supplier]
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
  data = data.filter(r => r.id !== req.params.id);
  writeData(data);
  if (data.length === before) return res.status(404).send('Não encontrado');
  res.status(204).send();
});

module.exports = router;
