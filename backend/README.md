# Sistema de Gestão de Propostas — Backend

API REST em **Express.js** para o Sistema de Gestão de Propostas de Projeto Final. Utiliza **MongoDB** (Mongoose) e autenticação **JWT**.

## Requisitos

- **Node.js** (versão 18 ou superior)
- **MongoDB** em execução (local ou URI remota)

## Instalação

1. Entrar na pasta do backend:
   ```bash
   cd backend
   ```

2. Instalar dependências:
   ```bash
   npm install
   ```

3. Configurar variáveis de ambiente:
   ```bash
   cp .env.example .env
   ```
   Editar o ficheiro `.env` e definir:
   - `MONGODB_URI` — URI de conexão ao MongoDB (ex: `mongodb://localhost:27017/gestao_propostas`)
   - `JWT_SECRET` — Chave secreta para assinatura dos tokens JWT (alterar em produção)
   - `PORT` — Porta do servidor (opcional; predefinido: 3000)

## Como correr o projeto

### Modo desenvolvimento (com reinício automático)

```bash
npm run dev
```

O servidor fica disponível em `http://localhost:3000`.

### Modo produção

```bash
npm start
```

## Dados iniciais (seed)

Para criar docentes e alunos de teste e poder fazer login:

```bash
npm run seed
```

Ou diretamente: `node scripts/seed.js`

Isto cria:
- **Docentes:** maria@universidade.pt e joao@universidade.pt (password: `123456`)
- **Alunos:** 3 alunos de exemplo

### Remover todos os dados (limpar base de dados)

Para apagar docentes, alunos e propostas e começar do zero:

```bash
npm run clear
```

Ou diretamente: `node scripts/clear.js`

Depois pode voltar a correr `npm run seed` para repopular com dados de teste.

## Endpoints da API

| Método | Rota | Descrição | Autenticação |
|--------|------|-----------|--------------|
| GET | `/api/health` | Estado do servidor | Não |
| GET | `/api/docentes` | Lista de docentes (público) | Não |
| GET | `/api/docentes/:id` | Detalhes de um docente | Não |
| POST | `/api/auth/login` | Login (email + password) | Não |
| GET | `/api/alunos` | Lista de alunos | Sim (JWT) |
| GET | `/api/propostas/minhas` | Propostas do docente autenticado | Sim |
| GET | `/api/propostas/:id` | Detalhes de uma proposta | Sim |
| POST | `/api/propostas` | Criar proposta | Sim |
| PUT | `/api/propostas/:id` | Editar proposta | Sim |
| DELETE | `/api/propostas/:id` | Eliminar proposta | Sim |

Para rotas protegidas, enviar o header: `Authorization: Bearer <token>`.

## Estrutura do projeto

```
backend/
├── server.js           # Entrada do servidor
├── .env.example        # Exemplo de variáveis de ambiente
├── models/            # Modelos Mongoose (Docente, Aluno, Proposta)
├── routes/            # Rotas da API (auth, docentes, alunos, propostas)
├── middleware/        # Middleware de autenticação JWT
├── scripts/
│   ├── seed.js        # Script para popular dados iniciais
│   └── clear.js       # Script para remover todos os dados
└── README.md
```

## Notas

- As passwords dos docentes são armazenadas com hash (bcrypt).
- Apenas o orientador de uma proposta pode editá-la ou eliminá-la (RN08).
- O título da proposta deve ser único por docente (RN07).
