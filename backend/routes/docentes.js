/**
 * Rotas para listagem de docentes (público)
 * UC01: Consultar Lista de Docentes
 */

const express = require('express');
const Docente = require('../models/Docente');

const router = express.Router();

// GET /api/docentes - Lista todos os docentes (sem password)
// Permite pesquisa por nome ou departamento via query ?search=
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { nome: regex },
        { departamento: regex },
        { email: regex },
      ];
    }

    const docentes = await Docente.find(filter)
      .select('-password')
      .sort({ nome: 1 })
      .lean();

    res.json(docentes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/docentes/:id - Detalhes de um docente (público, sem password)
router.get('/:id', async (req, res) => {
  try {
    const docente = await Docente.findById(req.params.id).select('-password').lean();
    if (!docente) {
      return res.status(404).json({ error: 'Docente não encontrado' });
    }
    res.json(docente);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(404).json({ error: 'Docente não encontrado' });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
