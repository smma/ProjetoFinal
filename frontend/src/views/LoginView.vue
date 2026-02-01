<template>
  <div class="container" style="max-width: 400px;">
    <h1>Login</h1>
    <div v-if="sessionExpiredMessage" class="alert alert-info" role="status">{{ sessionExpiredMessage }}</div>
    <form @submit.prevent="submit" novalidate>
      <div v-if="error" class="alert alert-error" role="alert">{{ error }}</div>

      <div class="form-group">
        <label for="email">Email</label>
        <input
          id="email"
          v-model="email"
          type="email"
          required
          placeholder="exemplo@universidade.pt"
          autocomplete="email"
        />
      </div>

      <div class="form-group">
        <label for="password">Password</label>
        <input
          id="password"
          v-model="password"
          type="password"
          required
          placeholder="••••••••"
          autocomplete="current-password"
        />
      </div>

      <button type="submit" class="btn btn-primary" style="width: 100%;" :disabled="loading">
        {{ loading ? 'A fazer login...' : 'Login' }}
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import api from '../services/api';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();

const email = ref('');
const password = ref('');
const loading = ref(false);
const error = ref('');
const sessionExpiredMessage = ref('');

onMounted(() => {
  if (route.query.sessionExpired === '1') {
    sessionExpiredMessage.value = 'A sua sessão expirou. Por favor, faça login novamente.';
    const { sessionExpired, ...rest } = route.query;
    router.replace({ path: '/login', query: rest });
  }
});

async function submit() {
  loading.value = true;
  error.value = '';
  try {
    const res = await api.post('/auth/login', { email: email.value, password: password.value });
    auth.setAuth(res.data.token, res.data.docente);
    const redirect = route.query.redirect || '/propostas';
    const path = typeof redirect === 'string' && redirect.startsWith('/') ? redirect : '/propostas';
    router.push(path);
  } catch (e) {
    error.value = e.response?.data?.error || 'Credenciais inválidas';
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.subtitle {
  color: var(--color-text-muted);
  margin-bottom: 1.5rem;
}
</style>
