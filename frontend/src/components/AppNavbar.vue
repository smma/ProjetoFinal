<template>
  <header class="navbar">
    <div class="container navbar-inner">
      <router-link to="/docentes" class="navbar-brand">
        Gestão de Propostas
      </router-link>
      <nav class="navbar-links" aria-label="Navegação principal">
        <router-link to="/docentes" :aria-current="isDocentes ? 'page' : undefined">Docentes</router-link>
        <template v-if="auth.isAuthenticated">
          <router-link to="/propostas" :aria-current="isPropostasList ? 'page' : undefined">Minhas Propostas</router-link>
          <router-link to="/propostas/nova" :aria-current="isNovaProposta ? 'page' : undefined">Nova Proposta</router-link>
          <span class="navbar-user">{{ auth.docente?.nome }}</span>
          <button type="button" class="btn btn-outline btn-sm" @click="logout" aria-label="Terminar sessão">
            Logout
          </button>
        </template>
        <router-link v-else to="/login" class="btn btn-primary btn-navbar-entrar" :aria-current="isLogin ? 'page' : undefined">
          Login
        </router-link>
      </nav>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useRouter, useRoute } from 'vue-router';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const isDocentes = computed(() => route.path === '/docentes');
const isPropostasList = computed(() => route.path === '/propostas');
const isNovaProposta = computed(() => route.path === '/propostas/nova');
const isLogin = computed(() => route.path === '/login');

function logout() {
  auth.logout();
  router.push('/docentes');
}
</script>

<style scoped>
.navbar {
  background: white;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 10;
}

.navbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
}

.navbar-brand {
  font-weight: 700;
  font-size: 1.125rem;
  color: var(--color-text);
  text-decoration: none;
}

.navbar-brand:hover {
  text-decoration: none;
  color: var(--color-primary);
}

.navbar-links {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.navbar-links a {
  color: var(--color-text);
  text-decoration: none;
  font-size: 0.9375rem;
}

.navbar-links a:hover,
.navbar-links a.router-link-active {
  color: var(--color-primary);
}

.navbar-user {
  font-size: 0.875rem;
  color: var(--color-text-muted);
}

/* Botão "Login" na navbar: mesmos estilos do botão da página de login (tamanho, contraste, focus) */
.navbar-links a.btn-navbar-entrar {
  padding: 0.5rem 1rem;
  font-size: 0.9375rem;
  font-weight: 500;
  background: var(--color-primary);
  color: white;
  border-radius: var(--radius);
  text-decoration: none;
}

.navbar-links a.btn-navbar-entrar:hover {
  background: var(--color-primary-hover);
  filter: brightness(0.97);
  text-decoration: none;
}

.navbar-links a.btn-navbar-entrar:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.btn-sm {
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
}
</style>
