/**
 * Middleware de autenticação JWT
 * Protege rotas que requerem docente autenticado
 */

const jwt = require('jsonwebtoken');
const Docente = require('../models/Docente');

/**
 * Verifica se o pedido inclui um token JWT válido e define req.docente
 */
async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Token de autenticação em falta' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'chave_secreta_alterar_em_producao');
    const docente = await Docente.findById(decoded.id).select('-password');
    if (!docente) {
      return res.status(401).json({ error: 'Utilizador não encontrado' });
    }
    req.docente = docente;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expirado' });
    }
    return res.status(401).json({ error: 'Token inválido' });
  }
}

module.exports = { authMiddleware };
