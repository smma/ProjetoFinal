<template>
  <div class="container">
    <h1>Docentes</h1>
    <p class="subtitle">Lista de docentes do curso</p>

    <!-- Pesquisa por nome ou departamento -->
    <div class="form-group" style="max-width: 400px; margin-bottom: 1.5rem;">
      <label for="search">Pesquisar por nome, email ou departamento</label>
      <input
        id="search"
        v-model="search"
        type="text"
        placeholder="Ex: Silva, Informática..."
        @input="debouncedFetch"
      />
    </div>

    <div v-if="loading" class="loading" role="status" aria-live="polite">A carregar...</div>
    <div v-else-if="error" class="alert alert-error" role="alert">{{ error }}</div>
    <div v-else-if="docentes.length === 0" class="empty">
      Não existem docentes registados.
    </div>
    <ul v-else class="docentes-list">
      <li v-for="d in docentes" :key="d._id" class="docente-card">
        <div class="docente-info">
          <strong>{{ d.nome }}</strong>
          <span class="email">{{ d.email }}</span>
          <span v-if="d.departamento" class="departamento">{{ d.departamento }}</span>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../services/api';

const docentes = ref([]);
const loading = ref(true);
const error = ref('');
const search = ref('');
let debounceTimer = null;

async function fetchDocentes() {
  loading.value = true;
  error.value = '';
  try {
    const params = search.value.trim() ? { search: search.value.trim() } : {};
    const res = await api.get('/docentes', { params });
    docentes.value = res.data;
  } catch (e) {
    error.value = e.response?.data?.error || 'Erro ao carregar docentes';
  } finally {
    loading.value = false;
  }
}

function debouncedFetch() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(fetchDocentes, 300);
}

onMounted(fetchDocentes);
</script>

<style scoped>
.subtitle {
  color: var(--color-text-muted);
  margin-bottom: 1rem;
}

.loading,
.empty {
  color: var(--color-text-muted);
  padding: 2rem;
}

.docentes-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.docente-card {
  background: white;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: 1rem 1.25rem;
  margin-bottom: 0.75rem;
  box-shadow: var(--shadow);
}

.docente-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.docente-info .email {
  font-size: 0.875rem;
  color: var(--color-text-muted);
}

.docente-info .departamento {
  font-size: 0.8125rem;
  color: var(--color-primary);
}
</style>
