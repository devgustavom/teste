const mongoose = require('mongoose');
const connectDB = require('./config/db');

// Importar Models
const User = require('./models/User');
const Supplier = require('./models/Supplier');
const Store = require('./models/Store');
const Product = require('./models/Product');
const Campaign = require('./models/Campaign');
const Order = require('./models/Order');

// Importar JSONs (ajuste o caminho se necessário)
const usersData = require('./data/users.json');
const suppliersData = require('./data/supplier.json');
const storesData = require('./data/store.json');
const productsData = require('./data/product.json');
const campaignsData = require('./data/campaign.json');
const ordersData = require('./data/order.json');

// Mapa para traduzir ID antigo ("s1") -> Novo ID Mongo ("65a...")
const idMap = {};

const importData = async () => {
  try {
    await connectDB();

    // 1. Limpar banco
    await User.deleteMany();
    await Supplier.deleteMany();
    await Store.deleteMany();
    await Product.deleteMany();
    await Campaign.deleteMany();
    await Order.deleteMany();

    console.log('Dados antigos removidos...');

    // 2. Importar Usuários (sem relacionamentos complexos)
    await User.insertMany(usersData);
    console.log('Users importados.');

    // 3. Importar Fornecedores (Gerar Map de IDs)
    for (const s of suppliersData) {
      const oldId = s.id;
      delete s.id; // Remove ID manual
      const created = await Supplier.create(s);
      idMap[oldId] = created._id; // Mapeia "s1" -> "65a9f..."
    }
    console.log('Suppliers importados.');

    // 4. Importar Lojas (Gerar Map de IDs)
    for (const st of storesData) {
      const oldId = st.id;
      delete st.id;
      const created = await Store.create(st);
      idMap[oldId] = created._id;
    }
    console.log('Stores importadas.');

    // 5. Importar Produtos (Usar Map de Fornecedores)
    for (const p of productsData) {
      const oldId = p.id;
      delete p.id;
      
      // Substitui "s1" pelo ID real do Mongo
      if (p.supplier_id && idMap[p.supplier_id]) {
        p.supplier_id = idMap[p.supplier_id];
      }

      const created = await Product.create(p);
      idMap[oldId] = created._id; // Mapeia "p1" -> Novo ID do Produto
    }
    console.log('Products importados.');

    // 6. Importar Campanhas (Usar Map de Fornecedores)
    for (const c of campaignsData) {
      const oldId = c.id;
      delete c.id;

      if (c.supplier_id && idMap[c.supplier_id]) {
        c.supplier_id = idMap[c.supplier_id];
      }

      const created = await Campaign.create(c);
      idMap[oldId] = created._id; // Mapeia "c1" -> Novo ID da Campanha
    }
    console.log('Campaigns importadas.');

    // 7. Importar Pedidos (Usar Map de Loja, Produtos e Campanhas)
    for (const o of ordersData) {
      delete o.id;

      // Relacionamento com Loja
      if (o.store_id && idMap[o.store_id]) {
        o.store_id = idMap[o.store_id];
      }

      // Relacionamento com Itens (Produtos e Campanhas)
      if (o.items && Array.isArray(o.items)) {
        o.items = o.items.map(item => {
          return {
            ...item,
            product_id: idMap[item.product_id] || item.product_id, // "p1" -> Novo ID
            campaign_id: idMap[item.campaign_id] || item.campaign_id // "c1" -> Novo ID (pode ser null)
          };
        });
      }

      await Order.create(o);
    }
    console.log('Orders importados.');

    console.log('IMPORTAÇÃO CONCLUÍDA COM SUCESSO! 🚀');
    process.exit();
  } catch (err) {
    console.error('Erro na importação:', err);
    process.exit(1);
  }
};

importData();