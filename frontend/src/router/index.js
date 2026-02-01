/**
 * Vue Router - definição das rotas da aplicação
 * Rotas públicas: Docentes, Login
 * Rotas protegidas: Minhas Propostas, Nova Proposta, Editar, Detalhes
 */

import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const routes = [
  {
    path: '/',
    name: 'home',
    redirect: '/docentes',
  },
  {
    path: '/docentes',
    name: 'docentes',
    component: () => import('../views/DocentesView.vue'),
    meta: { public: true },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: { public: true },
  },
  {
    path: '/propostas',
    name: 'minhas-propostas',
    component: () => import('../views/MinhasPropostasView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/propostas/nova',
    name: 'nova-proposta',
    component: () => import('../views/PropostaFormView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/propostas/:id',
    name: 'proposta-detalhe',
    component: () => import('../views/PropostaDetalheView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/propostas/:id/editar',
    name: 'editar-proposta',
    component: () => import('../views/PropostaFormView.vue'),
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Guard: redirecionar para login se a rota requer autenticação e o utilizador não está autenticado
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } });
  } else if (to.name === 'login' && authStore.isAuthenticated) {
    next({ name: 'minhas-propostas' });
  } else {
    next();
  }
});

export default router;
