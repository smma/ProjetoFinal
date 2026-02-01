/**
 * Rotas de autenticação (login)
 * UC02: Autenticar no Sistema
 */

const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const Docente = require('../models/Docente');

const router = express.Router();

// POST /api/auth/login - Login do docente
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Email inválido'),
    body('password').notEmpty().withMessage('A password é obrigatória'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;

      // Procurar docente por email (incluir password para comparar)
      const docente = await Docente.findOne({ email }).select('+password');
      if (!docente) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
      }

      const match = await docente.comparePassword(password);
      if (!match) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
      }

      // Gerar token JWT (expira em 7 dias)
      const token = jwt.sign(
        { id: docente._id },
        process.env.JWT_SECRET || 'chave_secreta_alterar_em_producao',
        { expiresIn: '7d' }
      );

      // Devolver token e dados do docente (sem password)
      const docenteObj = docente.toObject();
      delete docenteObj.password;
      res.json({
        token,
        docente: docenteObj,
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

module.exports = router;
