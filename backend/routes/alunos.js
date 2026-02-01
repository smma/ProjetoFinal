/**
 * Rotas para listagem de alunos
 * Usado no formulário de propostas para seleção de alunos (multiselect)
 */

const express = require('express');
const Aluno = require('../models/Aluno');

const router = express.Router();

// GET /api/alunos - Lista todos os alunos
// Permite pesquisa por nome, número ou curso via query ?search=
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { nome: regex },
        { numero: regex },
        { curso: regex },
        { email: regex },
      ];
    }

    const alunos = await Aluno.find(filter).sort({ nome: 1 }).lean();
    res.json(alunos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
