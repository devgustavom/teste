const express = require('express');
const router = express.Router();
const Supplier = require('../models/Supplier');

/**
 * @swagger
 * tags:
 *   - name: supplier
 *     description: CRUD de Fornecedores
 */

/**
 * @swagger
 * /api/supplier:
 *   get:
 *     summary: Lista todos os fornecedores
 *     tags: [supplier]
 *     responses:
 *       200:
 *         description: Lista retornada com sucesso
 *
 *   post:
 *     summary: Cria novo fornecedor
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
router.get('/', async (req, res) => {
  try {
    const suppliers = await Supplier.find();
    res.json(suppliers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const newSupplier = await Supplier.create(req.body);
    res.status(201).json(newSupplier);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/supplier/search:
 *   get:
 *     summary: "Busca fornecedor por nome (query: ?name=)"
 *     tags: [supplier]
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
    const results = await Supplier.find({
      supplier_name: { $regex: name, $options: 'i' }
    });
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/supplier/{id}:
 *   get:
 *     summary: Busca fornecedor por ID
 *     tags: [supplier]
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
 *
 *   put:
 *     summary: Atualiza um fornecedor
 *     tags: [supplier]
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
 *         description: Atualizado
 *       404:
 *         description: Não encontrado
 *
 *   delete:
 *     summary: Remove um fornecedor
 *     tags: [supplier]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Removido
 *       404:
 *         description: Não encontrado
 */
router.get('/:id', async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) return res.status(404).send('Não encontrado');
    res.json(supplier);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const updated = await Supplier.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).send('Não encontrado');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Supplier.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).send('Não encontrado');
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
