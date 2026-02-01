/**
 * Modelo Mongoose para Aluno
 * Representa um estudante do curso que pode ser associado a propostas
 */

const mongoose = require('mongoose');

const alunoSchema = new mongoose.Schema(
  {
    numero: {
      type: String,
      required: [true, 'O número de aluno é obrigatório'],
      unique: true,
      trim: true,
    },
    nome: {
      type: String,
      required: [true, 'O nome é obrigatório'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'O email é obrigatório'],
      unique: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Email inválido'],
    },
    curso: {
      type: String,
      required: [true, 'O curso é obrigatório'],
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Aluno', alunoSchema);
