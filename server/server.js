require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;
// Obigaório carregar do .env em produção
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error('FATAL: JWT_SECRET NÃO DEFINIDO NO .ENV');
  process.exit(1);
}

const aiService = require('./services/aiService');

app.use(cors());
app.use(express.json());

// Middleware to verify token
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ error: 'Acesso negado.' });

  try {
    const verified = jwt.verify(token.split(' ')[1], JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ error: 'Token inválido.' });
  }
};

// Auth Routes
app.post('/api/signup', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Preencha todos os campos.' });
  }

  // Validação básica de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Formato de email inválido.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres.' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const query = `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`;
  db.run(query, [name, email, hashedPassword], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ error: 'Email já cadastrado.' });
      }
      return res.status(500).json({ error: 'Erro ao criar usuário.' });
    }
    res.status(201).json({ message: 'Usuário criado com sucesso!' });
  });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Preencha todos os campos.' });
  }

  const query = `SELECT * FROM users WHERE email = ?`;
  db.get(query, [email], async (err, user) => {
    if (err || !user) {
      return res.status(400).json({ error: 'Email ou senha inválidos.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Email ou senha inválidos.' });
    }

    const token = jwt.sign({ id: user.id, name: user.name }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  });
});

// Study Plan Routes
app.get('/api/plans', verifyToken, (req, res) => {
  const query = `SELECT * FROM study_plans WHERE user_id = ? ORDER BY created_at DESC`;
  db.all(query, [req.user.id], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Erro ao buscar planos.' });
    res.json(rows);
  });
});

app.get('/api/plans/:id', verifyToken, (req, res) => {
  const query = `SELECT * FROM study_plans WHERE id = ? AND user_id = ?`;
  db.get(query, [req.params.id, req.user.id], (err, row) => {
    if (err) return res.status(500).json({ error: 'Erro ao buscar plano.' });
    if (!row) return res.status(404).json({ error: 'Plano não encontrado.' });
    res.json(row);
  });
});

app.post('/api/plans', verifyToken, async (req, res) => {
  const { theme, time } = req.body;

  if (!theme || !time) {
    return res.status(400).json({ error: 'Tema e tempo são obrigatórios.' });
  }

  try {
    const planContent = await aiService.generatePlan(theme, time);
    const query = `INSERT INTO study_plans (user_id, title, duration, content) VALUES (?, ?, ?, ?)`;
    
    db.run(query, [req.user.id, theme, time, planContent], function(err) {
      if (err) return res.status(500).json({ error: 'Erro ao salvar plano.' });
      res.status(201).json({ id: this.lastID, title: theme, duration: time, content: planContent });
    });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao gerar plano com IA.' });
  }
});

app.delete('/api/plans/:id', verifyToken, (req, res) => {
  const query = `DELETE FROM study_plans WHERE id = ? AND user_id = ?`;
  db.run(query, [req.params.id, req.user.id], function(err) {
    if (err) return res.status(500).json({ error: 'Erro ao excluir plano.' });
    res.json({ message: 'Plano excluído com sucesso.' });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
