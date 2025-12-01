const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  stock_quantity: { type: Number, required: true, default: 0 },
  supplier_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true }, // Referência ao Fornecedor
  status: { type: String, default: 'on' }
});

module.exports = mongoose.model('Product', ProductSchema);