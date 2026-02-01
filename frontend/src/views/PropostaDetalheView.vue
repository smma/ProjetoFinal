<template>
  <div class="container">
    <h1 v-if="loading || error" class="page-title-only">Detalhe da proposta</h1>
    <div v-if="loading" class="loading" role="status" aria-live="polite">A carregar...</div>
    <div v-else-if="error" class="alert alert-error" role="alert">{{ error }}</div>
    <template v-else-if="proposta">
      <div class="page-header">
        <router-link to="/propostas" class="back-link">← Minhas Propostas</router-link>
        <router-link :to="{ name: 'editar-proposta', params: { id: proposta._id } }" class="btn btn-primary">
          Editar
        </router-link>
      </div>

      <article class="proposta-detalhe">
        <h1>{{ proposta.titulo }}</h1>

        <section class="section">
          <h3>Orientador</h3>
          <p>{{ proposta.orientador?.nome }} · {{ proposta.orientador?.email }}
            <span v-if="proposta.orientador?.departamento"> · {{ proposta.orientador.departamento }}</span>
          </p>
        </section>

        <section v-if="proposta.coorientadores?.length" class="section">
          <h3>Coorientadores</h3>
          <ul>
            <li v-for="c in proposta.coorientadores" :key="c._id">
              {{ c.nome }} · {{ c.email }}
            </li>
          </ul>
        </section>

        <section class="section">
          <h3>Palavras-chave</h3>
          <div class="tags-wrap">
            <span v-for="kw in proposta.palavrasChave" :key="kw" class="tag">{{ kw }}</span>
          </div>
        </section>

        <section v-if="proposta.alunos?.length" class="section">
          <h3>Alunos</h3>
          <ul>
            <li v-for="a in proposta.alunos" :key="a._id">
              {{ a.nome }} ({{ a.numero }}) · {{ a.curso }}
            </li>
          </ul>
        </section>

        <section class="section">
          <h3>Descrição e objetivos</h3>
          <div class="descricao">{{ proposta.descricao }}</div>
        </section>

        <p class="meta-date">
          Atualizado em {{ formatDate(proposta.updatedAt) }}
        </p>
      </article>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import api from '../services/api';

const route = useRoute();
const proposta = ref(null);
const loading = ref(true);
const error = ref('');

const id = computed(() => route.params.id);

async function fetchProposta() {
  loading.value = true;
  error.value = '';
  try {
    const res = await api.get(`/propostas/${id.value}`);
    proposta.value = res.data;
  } catch (e) {
    if (e.response?.status === 403) {
      error.value = 'Acesso negado a esta proposta';
    } else {
      error.value = e.response?.data?.error || 'Erro ao carregar proposta';
    }
  } finally {
    loading.value = false;
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('pt-PT', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

onMounted(fetchProposta);
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.back-link {
  color: var(--color-text-muted);
  font-size: 0.9375rem;
}

.back-link:hover {
  color: var(--color-primary);
}

.page-title-only {
  margin: 0 0 1rem;
  font-size: 1.25rem;
}

.loading {
  color: var(--color-text-muted);
  padding: 2rem;
}

.proposta-detalhe {
  background: white;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: 1.5rem 2rem;
  box-shadow: var(--shadow);
}

.proposta-detalhe h1 {
  margin: 0 0 1.5rem;
  font-size: 1.5rem;
}

.section {
  margin-bottom: 1.5rem;
}

.section h3 {
  margin: 0 0 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.section p,
.section ul {
  margin: 0;
  font-size: 0.9375rem;
}

.section ul {
  list-style: none;
  padding: 0;
}

.section ul li {
  padding: 0.25rem 0;
}

.tags-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.descricao {
  white-space: pre-wrap;
  line-height: 1.6;
  font-size: 0.9375rem;
}

.meta-date {
  margin-top: 1.5rem;
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}
</style>
