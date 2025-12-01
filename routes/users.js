const express = require('express');
const router = express.Router();
const User = require('../models/User'); // Importa o modelo Mongoose

/**
 * @swagger
 * tags:
 * name: users
 * description: Gerenciamento de usuários e Login
 */

// --- ROTA DE LOGIN (Exigência do PDF) ---
/**
 * @swagger
 * /api/users/login:
 * post:
 * summary: Autentica um usuário
 * tags: [users]
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * type: object
 * properties:
 * user:
 * type: string
 * pwd:
 * type: string
 * responses:
 * 200:
 * description: Login realizado com sucesso
 * 401:
 * description: Credenciais inválidas
 */
router.post('/login', async (req, res) => {
  const { user, pwd } = req.body;
  try {
    const foundUser = await User.findOne({ user, pwd }); // Em produção, use bcrypt para senhas!
    if (foundUser) {
      res.json({ message: 'Login realizado', user: foundUser });
    } else {
      res.status(401).json({ message: 'Usuário ou senha incorretos' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- CRUD COM MONGOOSE ---

/**
 * @swagger
 * /api/users:
 * get:
 * summary: Lista todos users
 * tags: [users]
 * responses:
 * 200:
 * description: Sucesso
 */
router.get('/', async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/users/search:
 * get:
 * summary: Busca por nome
 * tags: [users]
 * parameters:
 * - in: query
 * name: name
 * schema: { type: string }
 * responses:
 * 200:
 * description: Encontrados
 */
router.get('/search', async (req, res) => {
  const name = req.query.name;
  try {
    // Busca Case-insensitive usando Regex do MongoDB
    const users = await User.find({ name: { $regex: name, $options: 'i' } });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/users/{id}:
 * get:
 * summary: Busca por ID
 * tags: [users]
 * parameters:
 * - in: path
 * name: id
 * required: true
 * responses:
 * 200:
 * description: Encontrado
 */
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).send('Não encontrado');
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/users:
 * post:
 * summary: Cria novo usuário
 * tags: [users]
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * type: object
 * responses:
 * 201:
 * description: Criado
 */
router.post('/', async (req, res) => {
  try {
    const newUser = new User(req.body);
    await newUser.save();
    res.status(201).json(newUser);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/users/{id}:
 * put:
 * summary: Atualiza usuário
 * tags: [users]
 * parameters:
 * - in: path
 * name: id
 * required: true
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * type: object
 * responses:
 * 200:
 * description: Atualizado
 */
router.put('/:id', async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedUser) return res.status(404).send('Não encontrado');
    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/users/{id}:
 * delete:
 * summary: Remove usuário
 * tags: [users]
 * parameters:
 * - in: path
 * name: id
 * required: true
 * responses:
 * 204:
 * description: Removido
 */
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).send('Não encontrado');
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;