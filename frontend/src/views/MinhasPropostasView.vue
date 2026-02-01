<template>
  <div class="container">
    <div class="page-header">
      <h1>Minhas Propostas</h1>
      <router-link to="/propostas/nova" class="btn btn-primary">Nova Proposta</router-link>
    </div>
    <p class="subtitle">Lista das propostas de que é orientador</p>

    <!-- Pesquisa por título ou palavras-chave -->
    <div class="form-group" style="max-width: 400px; margin-bottom: 1.5rem;">
      <label for="search">Pesquisar por título ou palavras-chave</label>
      <input
        id="search"
        v-model="search"
        type="text"
        placeholder="Ex: Machine Learning..."
        @input="debouncedFetch"
      />
    </div>

    <div v-if="loading" class="loading" role="status" aria-live="polite">A carregar...</div>
    <div v-else-if="error" class="alert alert-error" role="alert">{{ error }}</div>
    <div v-else-if="propostas.length === 0" class="empty">
      Ainda não tem propostas. Crie a sua primeira proposta.
    </div>
    <ul v-else class="propostas-list">
      <li v-for="p in propostas" :key="p._id" class="proposta-card">
        <div class="proposta-main">
          <router-link :to="{ name: 'proposta-detalhe', params: { id: p._id } }" class="proposta-title">
            {{ p.titulo }}
          </router-link>
          <div class="proposta-meta">
            <span class="tags">
              <span v-for="kw in p.palavrasChave" :key="kw" class="tag-small">{{ kw }}</span>
            </span>
            <span class="meta-info">
              {{ p.alunos?.length || 0 }} aluno(s) · {{ formatDate(p.updatedAt) }}
            </span>
          </div>
        </div>
        <div class="proposta-actions">
          <router-link :to="{ name: 'proposta-detalhe', params: { id: p._id } }" class="btn btn-outline btn-sm">
            Ver
          </router-link>
          <router-link :to="{ name: 'editar-proposta', params: { id: p._id } }" class="btn btn-outline btn-sm">
            Editar
          </router-link>
          <button
            type="button"
            class="btn btn-danger btn-sm"
            @click="confirmDelete(p)"
          >
            Eliminar
          </button>
        </div>
      </li>
    </ul>

    <!-- Modal de confirmação de eliminação -->
    <div
      v-if="propostaToDelete"
      class="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title-eliminar"
      @click.self="propostaToDelete = null"
    >
      <div class="modal">
        <h3 id="modal-title-eliminar">Eliminar proposta</h3>
        <p>Tem a certeza que deseja eliminar a proposta "{{ propostaToDelete.titulo }}"? Esta ação é irreversível.</p>
        <div class="modal-actions">
          <button type="button" class="btn btn-outline" @click="propostaToDelete = null">
            Cancelar
          </button>
          <button type="button" class="btn btn-danger" @click="deleteProposta">
            Eliminar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick, watch } from 'vue';
import api from '../services/api';
import { useFlashStore } from '../stores/flash';

const flash = useFlashStore();
const propostas = ref([]);
const loading = ref(true);
const error = ref('');
const search = ref('');
const propostaToDelete = ref(null);
let debounceTimer = null;

function onEscape(e) {
  if (e.key === 'Escape') propostaToDelete.value = null;
}

watch(propostaToDelete, (val) => {
  if (val) {
    window.addEventListener('keydown', onEscape);
  } else {
    window.removeEventListener('keydown', onEscape);
  }
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onEscape);
});

async function fetchPropostas() {
  loading.value = true;
  error.value = '';
  try {
    const params = search.value.trim() ? { search: search.value.trim() } : {};
    const res = await api.get('/propostas/minhas', { params });
    propostas.value = res.data;
  } catch (e) {
    error.value = e.response?.data?.error || 'Erro ao carregar propostas';
  } finally {
    loading.value = false;
  }
}

function debouncedFetch() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(fetchPropostas, 300);
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('pt-PT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function confirmDelete(p) {
  propostaToDelete.value = p;
}

async function deleteProposta() {
  if (!propostaToDelete.value) return;
  try {
    await api.delete(`/propostas/${propostaToDelete.value._id}`);
    propostaToDelete.value = null;
    flash.setSuccessMessage('Proposta eliminada com sucesso.');
    await fetchPropostas();
  } catch (e) {
    error.value = e.response?.data?.error || 'Erro ao eliminar';
    propostaToDelete.value = null;
    await nextTick();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

onMounted(fetchPropostas);
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.subtitle {
  color: var(--color-text-muted);
  margin-bottom: 1rem;
}

.loading,
.empty {
  color: var(--color-text-muted);
  padding: 2rem;
}

.propostas-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.proposta-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  background: white;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: 1rem 1.25rem;
  margin-bottom: 0.75rem;
  box-shadow: var(--shadow);
  flex-wrap: wrap;
}

.proposta-main {
  flex: 1;
  min-width: 0;
}

.proposta-title {
  font-weight: 600;
  color: var(--color-text);
  text-decoration: none;
  display: block;
  margin-bottom: 0.25rem;
}

.proposta-title:hover {
  color: var(--color-primary);
}

.proposta-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  font-size: 0.875rem;
  color: var(--color-text-muted);
}

.tag-small {
  background: #e0e7ff;
  color: #1e3a8a;
  padding: 0.125rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
}

.proposta-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-sm {
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 1rem;
}

.modal {
  background: white;
  border-radius: var(--radius);
  padding: 1.5rem;
  max-width: 400px;
  width: 100%;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.modal h3 {
  margin: 0 0 0.75rem;
  font-size: 1.125rem;
}

.modal p {
  margin: 0 0 1.25rem;
  color: var(--color-text-muted);
  font-size: 0.9375rem;
}

.modal-actions {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
}
</style>
