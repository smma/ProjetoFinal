/**
 * Modelo Mongoose para Docente
 * Representa um professor do curso que pode ser orientador ou coorientador de propostas
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const docenteSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: [true, 'O nome é obrigatório'],
      trim: true,
      minlength: [3, 'O nome deve ter pelo menos 3 caracteres'],
    },
    email: {
      type: String,
      required: [true, 'O email é obrigatório'],
      unique: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Email inválido'],
    },
    password: {
      type: String,
      required: [true, 'A password é obrigatória'],
      minlength: [6, 'A password deve ter pelo menos 6 caracteres'],
      select: false, // Não devolver a password nas queries por defeito
    },
    departamento: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

// Antes de guardar, fazer hash da password (apenas se foi alterada)
docenteSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Método para comparar password com o hash armazenado
docenteSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Docente', docenteSchema);
