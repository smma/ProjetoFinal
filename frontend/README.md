# Sistema de Gestão de Propostas — Frontend

Interface em **Vue.js 3** (Composition API) para o Sistema de Gestão de Propostas de Projeto Final. Utiliza **Vue Router**, **Pinia** e **Vite**.

## Requisitos

- **Node.js** (versão 18 ou superior)
- **Backend** da aplicação em execução (ver pasta `backend`)

## Instalação

1. Entrar na pasta do frontend:
   ```bash
   cd frontend
   ```

2. Instalar dependências:
   ```bash
   npm install
   ```

## Como correr o projeto

### Modo desenvolvimento

```bash
npm run dev
```

A aplicação fica disponível em `http://localhost:5173`.

Durante o desenvolvimento, os pedidos para `/api` são redirecionados para o backend em `http://localhost:3000` (proxy configurado no Vite). Garanta que o backend está a correr na porta 3000.

### Build para produção

```bash
npm run build
```

Os ficheiros gerados ficam na pasta `dist/`.

### Pré-visualizar build de produção

```bash
npm run preview
```

## Páginas e funcionalidades

| Rota | Descrição | Acesso |
|------|-----------|--------|
| `/docentes` | Lista de docentes (com pesquisa) | Público |
| `/login` | Autenticação de docentes | Público |
| `/propostas` | Minhas propostas (lista) | Docente autenticado |
| `/propostas/nova` | Criar nova proposta | Docente autenticado |
| `/propostas/:id` | Detalhes de uma proposta | Docente (apenas as suas) |
| `/propostas/:id/editar` | Editar proposta | Docente (apenas as suas) |

## Estrutura do projeto

```
frontend/
├── index.html
├── vite.config.js     # Configuração Vite + proxy /api → backend
├── src/
│   ├── main.js        # Entrada da aplicação
│   ├── App.vue        # Componente raiz
│   ├── router/        # Rotas e guard de autenticação
│   ├── stores/        # Pinia (auth)
│   ├── services/     # Cliente HTTP (axios) para a API
│   ├── views/         # Páginas (Docentes, Login, Propostas, etc.)
│   ├── components/    # Componentes reutilizáveis (navbar)
│   └── styles/        # Estilos globais
└── README.md
```

## Notas

- O token JWT é guardado em `localStorage` após o login.
- Rotas protegidas redirecionam para `/login` se o utilizador não estiver autenticado.
- Para testar, use os dados criados pelo seed do backend (ex: maria@universidade.pt / 123456).
