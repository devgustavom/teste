const express = require('express');
const router = express.Router();
const Store = require('../models/Store');

/**
 * @swagger
 * tags:
 *   - name: store
 *     description: CRUD de Lojas
 */

/**
 * @swagger
 * /api/store:
 *   get:
 *     summary: Lista todas as lojas
 *     tags: [store]
 *     responses:
 *       200:
 *         description: Lista retornada com sucesso
 */
router.get('/', async (req, res) => {
  try {
    const stores = await Store.find();
    res.json(stores);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/store/search:
 *   get:
 *     summary: Busca por nome da loja (?name=)
 *     tags: [store]
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Registros encontrados
 */
router.get('/search', async (req, res) => {
  const name = req.query.name || '';
  try {
    const results = await Store.find({
      store_name: { $regex: name, $options: 'i' }
    });
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/store/{id}:
 *   get:
 *     summary: Busca uma loja por ID
 *     tags: [store]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Registro retornado
 *       404:
 *         description: Não encontrado
 */
router.get('/:id', async (req, res) => {
  try {
    const store = await Store.findById(req.params.id);
    if (!store) return res.status(404).send('Não encontrado');
    res.json(store);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/store:
 *   post:
 *     summary: Cria uma nova loja
 *     tags: [store]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Criado com sucesso
 */
router.post('/', async (req, res) => {
  try {
    const newStore = await Store.create(req.body);
    res.status(201).json(newStore);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/store/{id}:
 *   put:
 *     summary: Atualiza uma loja
 *     tags: [store]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Atualizado com sucesso
 *       404:
 *         description: Não encontrado
 */
router.put('/:id', async (req, res) => {
  try {
    const updated = await Store.findByIdAndUpdate(req.params.id, req.body, {
      new: true
    });
    if (!updated) return res.status(404).send('Não encontrado');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/store/{id}:
 *   delete:
 *     summary: Remove uma loja
 *     tags: [store]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Removido com sucesso
 *       404:
 *         description: Não encontrado
 */
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Store.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).send('Não encontrado');
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
