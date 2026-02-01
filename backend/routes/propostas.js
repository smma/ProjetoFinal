/**
 * Rotas para gestão de propostas (CRUD)
 * UC03: Consultar Propostas Próprias
 * UC04: Criar Nova Proposta
 * UC05: Editar Proposta Existente
 * UC06: Eliminar Proposta
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const Proposta = require('../models/Proposta');
const Docente = require('../models/Docente');
const Aluno = require('../models/Aluno');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

/**
 * Remove propostas cujo orientador já não existe na base de dados.
 */
async function removerPropostasComOrientadorApagado() {
  const idsDocentes = await Docente.distinct('_id');
  const result = await Proposta.deleteMany({ orientador: { $nin: idsDocentes } });
  return result.deletedCount;
}

/**
 * Limpa referências órfãs em coorientadores e alunos (IDs que já não existem)
 * e persiste as alterações na proposta.
 * @param {Object} proposta - documento da proposta (raw, com coorientadores e alunos como IDs)
 * @returns {boolean} true se a proposta foi atualizada
 */
async function limparReferenciasOrfas(proposta) {
  const [idsDocentes, idsAlunos] = await Promise.all([
    Docente.distinct('_id'),
    Aluno.distinct('_id'),
  ]);
  const setDocentes = new Set(idsDocentes.map((id) => id.toString()));
  const setAlunos = new Set(idsAlunos.map((id) => id.toString()));

  const coorientadores = (proposta.coorientadores || []).filter((id) =>
    setDocentes.has(id.toString())
  );
  const alunos = (proposta.alunos || []).filter((id) => setAlunos.has(id.toString()));

  const coorientadoresOrig = proposta.coorientadores || [];
  const alunosOrig = proposta.alunos || [];
  const coorientadoresIguais =
    coorientadores.length === coorientadoresOrig.length &&
    coorientadores.every((id, i) => id.toString() === coorientadoresOrig[i].toString());
  const alunosIguais =
    alunos.length === alunosOrig.length &&
    alunos.every((id, i) => id.toString() === alunosOrig[i].toString());

  if (!coorientadoresIguais || !alunosIguais) {
    await Proposta.updateOne(
      { _id: proposta._id },
      { $set: { coorientadores, alunos } }
    );
    return true;
  }
  return false;
}

// Todas as rotas abaixo requerem autenticação
router.use(authMiddleware);

// Validação comum para criar/editar proposta
const propostaValidation = [
  body('titulo')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('O título deve ter entre 5 e 200 caracteres'),
  body('palavrasChave')
    .isArray({ min: 1 })
    .withMessage('Deve indicar pelo menos uma palavra-chave'),
  body('palavrasChave.*').trim().notEmpty().withMessage('Palavra-chave inválida'),
  body('descricao')
    .trim()
    .isLength({ min: 50 })
    .withMessage('A descrição deve ter pelo menos 50 caracteres'),
  body('coorientadores').optional().isArray(),
  body('coorientadores.*').isMongoId().withMessage('ID de coorientador inválido'),
  body('alunos').optional().isArray(),
  body('alunos.*').isMongoId().withMessage('ID de aluno inválido'),
];

const MSG_TITULO_DUPLICADO = 'Já existe uma proposta sua com este título.';

/** Middleware: verificar título duplicado; se for, marca no req e deixa a validação correr para devolver ambos os erros */
async function checkDuplicateTitlePOST(req, res, next) {
  try {
    const tituloTrim = typeof req.body?.titulo === 'string' ? req.body.titulo.trim() : '';
    if (!tituloTrim) return next();
    const exists = await Proposta.exists({
      orientador: req.docente._id,
      titulo: tituloTrim,
    });
    if (exists) {
      req.duplicateTitleError = true;
    }
    next();
  } catch (err) {
    // Não responder aqui: marcar como duplicado e deixar a validação correr para devolver error + errors
    req.duplicateTitleError = true;
    next();
  }
}

/** Middleware: idem para PUT */
async function checkDuplicateTitlePUT(req, res, next) {
  try {
    const tituloTrim = typeof req.body?.titulo === 'string' ? req.body.titulo.trim() : '';
    if (!tituloTrim) return next();
    const exists = await Proposta.exists({
      orientador: req.docente._id,
      titulo: tituloTrim,
      _id: { $ne: req.params.id },
    });
    if (exists) {
      req.duplicateTitleError = true;
    }
    next();
  } catch (err) {
    req.duplicateTitleError = true;
    next();
  }
}

// GET /api/propostas/minhas - Lista propostas do docente autenticado (UC03)
router.get('/minhas', async (req, res) => {
  try {
    // Eliminar propostas cujo orientador foi apagado (referências órfãs)
    await removerPropostasComOrientadorApagado();

    const { search } = req.query;
    const filter = { orientador: req.docente._id };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { titulo: regex },
        { palavrasChave: regex },
      ];
    }

    // Buscar propostas em raw (sem populate) para limpar coorientadores/alunos órfãos
    const propostasRaw = await Proposta.find(filter).sort({ updatedAt: -1 }).lean();
    for (const p of propostasRaw) {
      await limparReferenciasOrfas(p);
    }

    const propostas = await Proposta.find(filter)
      .populate('orientador', 'nome email departamento')
      .populate('coorientadores', 'nome email departamento')
      .populate('alunos', 'nome numero email curso')
      .sort({ updatedAt: -1 })
      .lean();

    res.json(propostas);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/propostas/:id - Detalhes de uma proposta (apenas se for do docente)
router.get('/:id', async (req, res) => {
  try {
    const propostaPopulated = await Proposta.findById(req.params.id)
      .populate('orientador', 'nome email departamento')
      .populate('coorientadores', 'nome email departamento')
      .populate('alunos', 'nome numero email curso')
      .lean();

    if (!propostaPopulated) {
      return res.status(404).json({ error: 'Proposta não encontrada' });
    }

    // Orientador apagado: eliminar proposta e devolver 404
    if (!propostaPopulated.orientador) {
      await Proposta.findByIdAndDelete(req.params.id);
      return res.status(404).json({ error: 'Proposta não encontrada' });
    }

    // RN08: apenas o orientador pode ver/editar/eliminar
    if (propostaPopulated.orientador._id.toString() !== req.docente._id.toString()) {
      return res.status(403).json({ error: 'Acesso negado a esta proposta' });
    }

    // Limpar referências órfãs em coorientadores e alunos (persistir na BD)
    const propostaRaw = await Proposta.findById(req.params.id).lean();
    await limparReferenciasOrfas(propostaRaw);

    const proposta = await Proposta.findById(req.params.id)
      .populate('orientador', 'nome email departamento')
      .populate('coorientadores', 'nome email departamento')
      .populate('alunos', 'nome numero email curso')
      .lean();

    res.json(proposta);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(404).json({ error: 'Proposta não encontrada' });
    }
    res.status(500).json({ error: err.message });
  }
});

// POST /api/propostas - Criar nova proposta (UC04)
// checkDuplicateTitlePOST marca req.duplicateTitleError; a validação corre a seguir para devolver ambos os erros
// Nota: ...propostaValidation garante que cada validador corre como middleware (req fica com erros para validationResult)
router.post('/', checkDuplicateTitlePOST, ...propostaValidation, async (req, res) => {
  try {
    const validationErrors = validationResult(req);
    const errorsArray = validationErrors.isEmpty() ? [] : validationErrors.array();

    // Título duplicado: devolver erro da API e erros de validação (para mostrar ambos na UI)
    if (req.duplicateTitleError) {
      const payload = { error: MSG_TITULO_DUPLICADO, errors: errorsArray };
      return res.status(400).json(payload);
    }
    if (!validationErrors.isEmpty()) {
      return res.status(400).json({ errors: errorsArray });
    }

    const { titulo, coorientadores, palavrasChave, alunos, descricao } = req.body;
    const tituloTrim = titulo?.trim();

    // Orientador é sempre o docente autenticado
    const proposta = new Proposta({
      titulo: tituloTrim,
      orientador: req.docente._id,
      coorientadores: coorientadores || [],
      palavrasChave: palavrasChave || [],
      alunos: alunos || [],
      descricao,
    });

    await proposta.save();
    const populated = await Proposta.findById(proposta._id)
      .populate('orientador', 'nome email departamento')
      .populate('coorientadores', 'nome email departamento')
      .populate('alunos', 'nome numero email curso')
      .lean();

    res.status(201).json(populated);
  } catch (err) {
    // Título duplicado (RN07): MongoDB 11000 — devolver erro e erros de validação (a validação já correu no middleware)
    if (err.code === 11000) {
      const validationErrors = validationResult(req);
      const errorsArray = validationErrors.isEmpty() ? [] : validationErrors.array();
      const payload = { error: MSG_TITULO_DUPLICADO, errors: errorsArray };
      return res.status(400).json(payload);
    }
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/propostas/:id - Editar proposta (UC05)
router.put('/:id', checkDuplicateTitlePUT, ...propostaValidation, async (req, res) => {
  try {
    const proposta = await Proposta.findById(req.params.id);
    if (!proposta) {
      return res.status(404).json({ error: 'Proposta não encontrada' });
    }

    if (proposta.orientador.toString() !== req.docente._id.toString()) {
      return res.status(403).json({ error: 'Acesso negado a esta proposta' });
    }

    const validationErrors = validationResult(req);
    const errorsArray = validationErrors.isEmpty() ? [] : validationErrors.array();

    if (req.duplicateTitleError) {
      return res.status(400).json({
        error: MSG_TITULO_DUPLICADO,
        errors: errorsArray,
      });
    }
    if (!validationErrors.isEmpty()) {
      return res.status(400).json({ errors: errorsArray });
    }

    const { titulo, coorientadores, palavrasChave, alunos, descricao } = req.body;
    const tituloTrim = titulo?.trim();

    proposta.titulo = tituloTrim;
    proposta.coorientadores = coorientadores || [];
    proposta.palavrasChave = palavrasChave || [];
    proposta.alunos = alunos || [];
    proposta.descricao = descricao;

    await proposta.save();
    const populated = await Proposta.findById(proposta._id)
      .populate('orientador', 'nome email departamento')
      .populate('coorientadores', 'nome email departamento')
      .populate('alunos', 'nome numero email curso')
      .lean();

    res.json(populated);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(404).json({ error: 'Proposta não encontrada' });
    }
    if (err.code === 11000) {
      const validationErrors = validationResult(req);
      const errorsArray = validationErrors.isEmpty() ? [] : validationErrors.array();
      return res.status(400).json({
        error: MSG_TITULO_DUPLICADO,
        errors: errorsArray,
      });
    }
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/propostas/:id - Eliminar proposta (UC06)
router.delete('/:id', async (req, res) => {
  try {
    const proposta = await Proposta.findById(req.params.id);
    if (!proposta) {
      return res.status(404).json({ error: 'Proposta não encontrada' });
    }

    if (proposta.orientador.toString() !== req.docente._id.toString()) {
      return res.status(403).json({ error: 'Acesso negado a esta proposta' });
    }

    await Proposta.findByIdAndDelete(req.params.id);
    res.json({ message: 'Proposta eliminada com sucesso' });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(404).json({ error: 'Proposta não encontrada' });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
