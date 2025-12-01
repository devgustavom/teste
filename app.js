const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJSDoc = require('swagger-jsdoc');
const connectDB = require('./config/db'); // Importa a conexão

const app = express();

// Conectar ao Banco de Dados
connectDB();

app.use(cors());
app.use(express.json());

// Rotas
app.use('/api/users', require('./routes/users'));
app.use('/api/supplier', require('./routes/supplier'));
app.use('/api/store', require('./routes/store'));
app.use('/api/product', require('./routes/product'));
app.use('/api/campaign', require('./routes/campaign'));
app.use('/api/order', require('./routes/order'));

// Configuração Swagger (Mantida igual)
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Central de Compras API',
      version: '1.0.0',
      description: 'CRUD para users, supplier, store, product, campaign e order'
    },
    servers: [{ url: 'http://localhost:3000' }]
  },
  apis: ['./routes/*.js'],
};
const swaggerSpec = swaggerJSDoc(options);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}. Docs em /api-docs`));