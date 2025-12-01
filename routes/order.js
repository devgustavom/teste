const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');

// Função auxiliar para calcular o total
async function calculateOrderTotal(items) {
  let total = 0;
  // Itera sobre os itens do pedido para pegar o preço atual do produto no banco
  for (const item of items) {
    const product = await Product.findById(item.product_id);
    if (product) {
      // Se o preço unitário não foi enviado, usa o do cadastro do produto
      const unitPrice = item.unit_price ? Number(item.unit_price) : Number(product.price);
      item.unit_price = unitPrice; // Atualiza o item com o preço usado
      total += unitPrice * Number(item.quantity);
    }
  }
  return Math.round(total * 100) / 100;
}

/**
 * @swagger
 * tags:
 * name: order
 * description: CRUD de Pedidos
 */

router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().populate('store_id').populate('items.product_id');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/search', async (req, res) => {
  const { start, end } = req.query;
  const query = {};
  
  if (start || end) {
    query.date = {};
    if (start) query.date.$gte = new Date(start);
    if (end) query.date.$lte = new Date(end);
  }

  try {
    const results = await Order.find(query).populate('store_id');
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('store_id').populate('items.product_id');
    if (!order) return res.status(404).send('Não encontrado');
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const orderData = { ...req.body };
    // Calcula o total automaticamente baseado nos produtos
    if (orderData.items && orderData.items.length > 0) {
      orderData.total_amount = await calculateOrderTotal(orderData.items);
    }
    const newOrder = await Order.create(orderData);
    res.status(201).json(newOrder);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const orderData = { ...req.body };
    // Recalcula total se houver itens na atualização
    if (orderData.items && orderData.items.length > 0) {
      orderData.total_amount = await calculateOrderTotal(orderData.items);
    }
    const updated = await Order.findByIdAndUpdate(req.params.id, orderData, { new: true });
    if (!updated) return res.status(404).send('Não encontrado');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Order.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).send('Não encontrado');
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;