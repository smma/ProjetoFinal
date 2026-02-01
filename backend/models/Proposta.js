/**
 * Modelo Mongoose para Proposta
 * Representa uma proposta de projeto final de curso
 * Referencia Docente (orientador, coorientadores) e Aluno
 */

const mongoose = require('mongoose');

const propostaSchema = new mongoose.Schema(
  {
    titulo: {
      type: String,
      required: [true, 'O título é obrigatório'],
      trim: true,
      minlength: [5, 'O título deve ter pelo menos 5 caracteres'],
      maxlength: [200, 'O título não pode exceder 200 caracteres'],
    },
    orientador: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Docente',
      required: [true, 'O orientador é obrigatório'],
    },
    coorientadores: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Docente',
      },
    ],
    palavrasChave: {
      type: [String],
      validate: {
        validator: function (v) {
          return v && v.length >= 1;
        },
        message: 'Deve indicar pelo menos uma palavra-chave',
      },
    },
    alunos: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Aluno',
      },
    ],
    descricao: {
      type: String,
      required: [true, 'A descrição é obrigatória'],
      minlength: [50, 'A descrição deve ter pelo menos 50 caracteres'],
    },
  },
  { timestamps: true }
);

// Índice composto: um docente não pode ter duas propostas com o mesmo título (RN07)
propostaSchema.index({ orientador: 1, titulo: 1 }, { unique: true });

// Validação de integridade referencial antes de guardar
propostaSchema.pre('save', async function (next) {
  // Verificar se o orientador existe
  const orientadorExiste = await mongoose.model('Docente').exists({ _id: this.orientador });
  if (!orientadorExiste) {
    return next(new Error('O orientador especificado não existe'));
  }

  // O orientador não pode estar nos coorientadores (RN05)
  if (this.coorientadores && this.coorientadores.length > 0) {
    if (this.coorientadores.some((id) => id.toString() === this.orientador.toString())) {
      return next(new Error('O orientador não pode ser coorientador da mesma proposta'));
    }
    const countCoorientadores = await mongoose
      .model('Docente')
      .countDocuments({ _id: { $in: this.coorientadores } });
    if (countCoorientadores !== this.coorientadores.length) {
      return next(new Error('Um ou mais coorientadores não existem'));
    }
  }

  // Verificar se todos os alunos existem
  if (this.alunos && this.alunos.length > 0) {
    const countAlunos = await mongoose.model('Aluno').countDocuments({ _id: { $in: this.alunos } });
    if (countAlunos !== this.alunos.length) {
      return next(new Error('Um ou mais alunos não existem'));
    }
  }

  next();
});

module.exports = mongoose.model('Proposta', propostaSchema);
