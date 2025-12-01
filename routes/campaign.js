const express = require('express');
const router = express.Router();
const Campaign = require('../models/Campaign');

/**
 * @swagger
 * tags:
 *   - name: campaign
 *     description: CRUD de Campanhas
 */

/**
 * @swagger
 * /api/campaign:
 *   get:
 *     summary: Lista todas as campanhas
 *     tags: [campaign]
 *     responses:
 *       200:
 *         description: Lista retornada com sucesso
 */
router.get('/', async (req, res) => {
  try {
    const campaigns = await Campaign.find().populate('supplier_id');
    res.json(campaigns);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/campaign/search:
 *   get:
 *     summary: Busca por nome da campanha
 *     tags: [campaign]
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
    const results = await Campaign.find({
      name: { $regex: name, $options: 'i' }
    }).populate('supplier_id');

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/campaign/{id}:
 *   get:
 *     summary: Busca por ID
 *     tags: [campaign]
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
    const campaign = await Campaign.findById(req.params.id).populate('supplier_id');
    if (!campaign) return res.status(404).send('Não encontrado');
    res.json(campaign);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/campaign:
 *   post:
 *     summary: Cria nova campanha
 *     tags: [campaign]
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
router.post('/', async (req, res) => {
  try {
    const newCampaign = await Campaign.create(req.body);
    res.status(201).json(newCampaign);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/campaign/{id}:
 *   put:
 *     summary: Atualiza uma campanha
 *     tags: [campaign]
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
 */
router.put('/:id', async (req, res) => {
  try {
    const updated = await Campaign.findByIdAndUpdate(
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

/**
 * @swagger
 * /api/campaign/{id}:
 *   delete:
 *     summary: Remove uma campanha
 *     tags: [campaign]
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
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Campaign.findByIdAndDelete(req.params.id);

    if (!deleted) return res.status(404).send('Não encontrado');

    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
