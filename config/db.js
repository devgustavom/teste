const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Substitua pela sua string de conexão do MongoDB (Atlas ou Local)
    // Exemplo local: 'mongodb://localhost:27017/central-compras'
    await mongoose.connect('mongodb://localhost:27017/central-compras'); 
    console.log('MongoDB Conectado com Sucesso!');
  } catch (err) {
    console.error('Erro ao conectar no MongoDB:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;