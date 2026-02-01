/**
 * Script para remover todos os dados da base de dados (docentes, alunos, propostas).
 * Útil para limpar dados de seed ou começar do zero.
 * Executar: node scripts/clear.js (com MONGODB_URI definido)
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Docente = require('../models/Docente');
const Aluno = require('../models/Aluno');
const Proposta = require('../models/Proposta');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/gestao_propostas';

async function clear() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Conectado à base de dados');

    const [docentes, alunos, propostas] = await Promise.all([
      Docente.deleteMany({}),
      Aluno.deleteMany({}),
      Proposta.deleteMany({}),
    ]);

    console.log('Dados removidos:');
    console.log('  - Docentes:', docentes.deletedCount);
    console.log('  - Alunos:', alunos.deletedCount);
    console.log('  - Propostas:', propostas.deletedCount);
    console.log('Base de dados limpa. Pode correr node scripts/seed.js para repopular.');
  } catch (err) {
    console.error('Erro ao limpar:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

clear();
