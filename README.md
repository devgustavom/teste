# Central de Compras

API REST simples em Node.js/Express com CRUD das entidades:

- users
- supplier
- store
- product
- campaign
- order

## Como rodar

```bash
cd central-compras
npm install
npm run start
# abra http://localhost:3000/api-docs para Swagger
```

## Estrutura

```
central-compras/
  data/
  routes/
  app.js
  package.json
```

## Exemplos de endpoints

- GET /api/users
- GET /api/product/search?name=teclado
- GET /api/order/search?start=2023-08-01&end=2023-08-31
- POST /api/order (items: [{{ product_id, quantity, campaign_id, unit_price }}])
```
