const express = require('express');
const router = express.Router();
const Campaign = require('../models/Campaign');

/**
 * @swagger
 * tags:
 * name: campaign
 * description: CRUD de Campanhas
 */

router.get('/', async (req, res) => {
  try {
    const campaigns = await Campaign.find().populate('supplier_id');
    res.json(campaigns);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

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

router.get('/:id', async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id).populate('supplier_id');
    if (!campaign) return res.status(404).send('Não encontrado');
    res.json(campaign);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const newCampaign = await Campaign.create(req.body);
    res.status(201).json(newCampaign);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const updated = await Campaign.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).send('Não encontrado');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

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