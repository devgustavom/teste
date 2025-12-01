const mongoose = require('mongoose');

// Sub-schema para os itens do pedido
const OrderItemSchema = new mongoose.Schema({
  product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1 },
  campaign_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', default: null }, // Opcional
  unit_price: { type: Number, required: true } // Preço congelado no momento da compra
});

const OrderSchema = new mongoose.Schema({
  store_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true }, // Quem comprou
  items: [OrderItemSchema], // Lista de itens
  total_amount: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['Pending', 'Shipped', 'Delivered', 'Canceled'], // Status permitidos
    default: 'Pending' 
  },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', OrderSchema);