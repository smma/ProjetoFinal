/**
 * Script de seed para popular a base de dados com dados iniciais
 * Cria 2 docentes e alguns alunos para testes
 * Executar: node scripts/seed.js (com MONGODB_URI definido)
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Docente = require('../models/Docente');
const Aluno = require('../models/Aluno');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/gestao_propostas';

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Conectado à base de dados');

    // Limpar coleções (opcional - comentar se quiser manter dados existentes)
    await Docente.deleteMany({});
    await Aluno.deleteMany({});

    // Criar docentes (password será hasheada pelo modelo)
    const docentes = await Docente.create([
      { nome: 'Maria Silva', email: 'maria@universidade.pt', password: '123456', departamento: 'Informática' },
      { nome: 'João Santos', email: 'joao@universidade.pt', password: '123456', departamento: 'Engenharia' },
    ]);
    console.log('Docentes criados:', docentes.length);

    // Criar alunos
    const alunos = await Aluno.create([
      { numero: '2024001', nome: 'Ana Costa', email: 'ana@aluno.pt', curso: 'Engenharia Informática' },
      { numero: '2024002', nome: 'Bruno Ferreira', email: 'bruno@aluno.pt', curso: 'Engenharia Informática' },
      { numero: '2024003', nome: 'Carla Mendes', email: 'carla@aluno.pt', curso: 'Ciências da Computação' },
    ]);
    console.log('Alunos criados:', alunos.length);

    console.log('Seed concluído. Pode fazer login com maria@universidade.pt ou joao@universidade.pt (password: 123456)');
  } catch (err) {
    console.error('Erro no seed:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
