/**
 * Servidor principal da API - Sistema de Gestão de Propostas de Projeto Final
 * Stack: Express.js + MongoDB (Mongoose)
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const docentesRoutes = require('./routes/docentes');
const alunosRoutes = require('./routes/alunos');
const propostasRoutes = require('./routes/propostas');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware: permitir JSON no body e CORS para o frontend
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

// Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/docentes', docentesRoutes);
app.use('/api/alunos', alunosRoutes);
app.use('/api/propostas', propostasRoutes);

// Rota de saúde para verificar se o servidor está ativo
app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'API em funcionamento' });
});

// Tratamento de erros 404
app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

// Middleware de erro global
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Erro interno do servidor',
  });
});

// Conexão à base de dados MongoDB e arranque do servidor
mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestao_propostas')
  .then(() => {
    console.log('Conectado à base de dados MongoDB');
    app.listen(PORT, () => {
      console.log(`Servidor a correr em http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Erro ao conectar à base de dados:', err.message);
    process.exit(1);
  });
