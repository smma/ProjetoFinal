<template>
  <div class="container">
    <!-- Erro da API: sempre no DOM com v-show para garantir que o scroll o encontra -->
    <div
      id="form-api-error"
      v-show="!!formError"
      ref="formErrorRef"
      class="alert alert-error form-api-error-top"
      role="alert"
      aria-live="assertive"
    >
      {{ formError }}
    </div>

    <div class="page-header">
      <router-link :to="isEdit ? { name: 'proposta-detalhe', params: { id } } : '/propostas'" class="back-link">
        ← {{ isEdit ? 'Voltar à proposta' : 'Minhas Propostas' }}
      </router-link>
    </div>

    <h1>{{ isEdit ? 'Editar Proposta' : 'Nova Proposta' }}</h1>
    <p class="subtitle">{{ isEdit ? 'Editar proposta' : 'Criar nova proposta' }}</p>

    <form @submit.prevent="submit" class="proposta-form" novalidate>
      <!-- Erros de validação aparecem apenas junto aos campos (inline), não no topo do form -->

      <div ref="tituloRef" class="form-group">
        <label for="titulo">Título <span class="required">*</span></label>
        <input
          id="titulo"
          v-model="form.titulo"
          type="text"
          required
          minlength="5"
          maxlength="200"
          placeholder="Ex: Sistema de recomendação com machine learning"
          @input="clearTitleErrors"
        />
        <span class="hint">Entre 5 e 200 caracteres</span>
        <p v-if="titleErrors.length" class="error" role="alert">{{ titleErrors.join(' ') }}</p>
      </div>

      <div class="form-group">
        <label>Coorientadores (opcional)</label>
        <select v-model="form.coorientadores" multiple size="4" class="multiselect">
          <option
            v-for="d in docentesListFiltered"
            :key="d._id"
            :value="d._id"
          >
            {{ d.nome }} · {{ d.departamento || d.email }}
          </option>
        </select>
        <span class="hint">Pressione Ctrl/Cmd para selecionar vários.</span>
      </div>

      <div ref="palavrasChaveRef" class="form-group">
        <label>Palavras-chave <span class="required">*</span></label>
        <div class="tags-input">
          <span v-for="(kw, idx) in form.palavrasChave" :key="idx" class="tag">
            {{ kw }}
            <button type="button" @click="removeKeyword(idx)" aria-label="Remover">×</button>
          </span>
          <input
            v-model="keywordInput"
            type="text"
            placeholder="Adicionar palavra-chave e Enter"
            @keydown.enter.prevent="addKeyword"
          />
        </div>
        <span class="hint">Indique pelo menos uma palavra-chave. Prima Enter para adicionar.</span>
        <p v-if="palavrasChaveErrors.length" class="error" role="alert">{{ palavrasChaveErrors[0] }}</p>
      </div>

      <div class="form-group">
        <label>Alunos (opcional)</label>
        <select v-model="form.alunos" multiple size="4" class="multiselect">
          <option v-for="a in alunosList" :key="a._id" :value="a._id">
            {{ a.nome }} ({{ a.numero }}) · {{ a.curso }}
          </option>
        </select>
        <span class="hint">Pressione Ctrl/Cmd para selecionar vários.</span>
      </div>

      <div ref="descricaoRef" class="form-group">
        <label for="descricao">Descrição e objetivos do trabalho <span class="required">*</span></label>
        <textarea
          id="descricao"
          v-model="form.descricao"
          required
          minlength="50"
          rows="8"
          placeholder="Descreva o contexto, objetivos e metodologia do projeto (mínimo 50 caracteres)."
          @input="clearDescricaoErrors"
        ></textarea>
        <span class="hint">{{ form.descricao.length }} caracteres (mínimo 50)</span>
        <p v-if="descricaoErrors.length" class="error" role="alert">{{ descricaoErrors[0] }}</p>
      </div>

      <div class="form-actions">
        <router-link to="/propostas" class="btn btn-outline">Cancelar</router-link>
        <button type="submit" class="btn btn-primary" :disabled="loading">
          {{ loading ? 'A guardar...' : (isEdit ? 'Guardar alterações' : 'Criar proposta') }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../services/api';
import { useAuthStore } from '../stores/auth';
import { useFlashStore } from '../stores/flash';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const flash = useFlashStore();

const id = computed(() => route.params.id);
const isEdit = computed(() => !!id.value && id.value !== 'nova');

const form = ref({
  titulo: '',
  coorientadores: [],
  palavrasChave: [],
  alunos: [],
  descricao: '',
});

const keywordInput = ref('');
const docentesList = ref([]);
const alunosList = ref([]);
const loading = ref(false);
const formError = ref('');
const errors = ref([]);
const formErrorRef = ref(null);
const tituloRef = ref(null);
const palavrasChaveRef = ref(null);
const descricaoRef = ref(null);

// Lista de docentes para o multiselect (excluir o próprio quando for orientador)
const docentesListFiltered = computed(() =>
  docentesList.value.filter((d) => d._id !== auth.docente?._id)
);

// Mensagens de validação por campo (mapear por path do express-validator)
function msgOf(e) {
  return typeof e === 'object' && e !== null && 'msg' in e ? e.msg : String(e);
}
function pathOf(e) {
  if (typeof e !== 'object' || e === null) return '';
  const p = e.path ?? e.param ?? '';
  return typeof p === 'string' ? p : String(p);
}
const titleErrors = computed(() =>
  errors.value
    .filter((e) => {
      const p = pathOf(e);
      return p === 'titulo' || p.startsWith('titulo');
    })
    .map(msgOf)
);
const palavrasChaveErrors = computed(() =>
  errors.value
    .filter((e) => {
      const p = pathOf(e);
      return p === 'palavrasChave' || p.startsWith('palavrasChave');
    })
    .map(msgOf)
);
const descricaoErrors = computed(() =>
  errors.value
    .filter((e) => pathOf(e) === 'descricao')
    .map(msgOf)
);

function clearTitleErrors() {
  const t = form.value.titulo?.trim() ?? '';
  if (t.length >= 5 && t.length <= 200) {
    errors.value = errors.value.filter((e) => {
      const p = pathOf(e);
      return p !== 'titulo' && !p.startsWith('titulo');
    });
  }
}

function clearDescricaoErrors() {
  if ((form.value.descricao?.length ?? 0) >= 50) {
    errors.value = errors.value.filter((e) => pathOf(e) !== 'descricao');
  }
}

async function fetchDocentes() {
  try {
    const res = await api.get('/docentes');
    docentesList.value = res.data;
  } catch (e) {
    console.error('Erro ao carregar docentes', e);
  }
}

async function fetchAlunos() {
  try {
    const res = await api.get('/alunos');
    alunosList.value = res.data;
  } catch (e) {
    console.error('Erro ao carregar alunos', e);
  }
}

async function fetchProposta() {
  if (!isEdit.value) return;
  try {
    const res = await api.get(`/propostas/${id.value}`);
    const p = res.data;
    form.value = {
      titulo: p.titulo,
      coorientadores: (p.coorientadores || []).map((c) => c._id),
      palavrasChave: [...(p.palavrasChave || [])],
      alunos: (p.alunos || []).map((a) => a._id),
      descricao: p.descricao || '',
    };
  } catch (e) {
    formError.value = e.response?.data?.error || 'Erro ao carregar proposta';
  }
}

function addKeyword() {
  const kw = keywordInput.value.trim();
  if (kw && !form.value.palavrasChave.includes(kw)) {
    form.value.palavrasChave.push(kw);
    keywordInput.value = '';
    // Limpar o erro de palavras-chave assim que o utilizador adiciona uma
    errors.value = errors.value.filter((e) => {
      const p = pathOf(e);
      return p !== 'palavrasChave' && !p.startsWith('palavrasChave');
    });
  }
}

function removeKeyword(idx) {
  form.value.palavrasChave.splice(idx, 1);
}

function validate() {
  const e = [];
  if (!form.value.titulo || form.value.titulo.length < 5) {
    e.push('O título deve ter pelo menos 5 caracteres.');
  }
  if (form.value.titulo && form.value.titulo.length > 200) {
    e.push('O título não pode exceder 200 caracteres.');
  }
  if (!form.value.palavrasChave.length) {
    e.push('Deve indicar pelo menos uma palavra-chave.');
  }
  if (!form.value.descricao || form.value.descricao.length < 50) {
    e.push('A descrição deve ter pelo menos 50 caracteres.');
  }
  errors.value = e;
  return e.length === 0;
}

async function submit() {
  formError.value = '';
  errors.value = [];

  // Sempre enviar para a API: o backend verifica título duplicado primeiro e depois valida.
  // Se bloquearmos aqui com validate(), o erro "Já existe uma proposta..." nunca chega.
  loading.value = true;
  try {
    const payload = {
      titulo: form.value.titulo.trim(),
      coorientadores: form.value.coorientadores || [],
      palavrasChave: form.value.palavrasChave,
      alunos: form.value.alunos || [],
      descricao: form.value.descricao.trim(),
    };

    if (isEdit.value) {
      await api.put(`/propostas/${id.value}`, payload);
      flash.setSuccessMessage('Proposta guardada com sucesso.');
      router.push({ name: 'proposta-detalhe', params: { id: id.value } });
    } else {
      await api.post('/propostas', payload);
      flash.setSuccessMessage('Proposta criada com sucesso.');
      router.push('/propostas');
    }
  } catch (e) {
    // Limpar erros anteriores para mostrar apenas o que veio da API
    formError.value = '';
    errors.value = [];

    const data = e.response?.data;
    const msg = data?.error ?? data?.message;
    const arr = data?.errors;
    // Mostrar ambos quando a API devolver os dois: erro único no topo, erros de validação junto aos campos
    if (msg && typeof msg === 'string') {
      formError.value = msg;
    }
    // Guardar erros com path para mapear ao campo correto (express-validator envia param ou path)
    if (arr && Array.isArray(arr)) {
      const normalizePath = (p) => {
        const s = typeof p === 'string' ? p : String(p || '');
        return s
          .replace(/^body\./, '')
          .replace(/\[\d+\]$/, '')
          .replace(/\.\d+$/, '');
      };
      errors.value = arr.map((x) => ({
        msg: x.msg ?? x.message ?? String(x),
        path: normalizePath(x.param ?? x.path ?? ''),
      })).filter((x) => x.msg);
    }
    if (!formError.value && !errors.value.length) {
      formError.value = 'Erro ao guardar a proposta';
    }
    await nextTick();
    // Dar tempo ao browser para pintar o alerta antes de fazer scroll
    requestAnimationFrame(() => {
      document.getElementById('form-api-error')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  fetchDocentes();
  fetchAlunos();
  if (isEdit.value) fetchProposta();
});
</script>

<style scoped>
.page-header {
  margin-bottom: 1rem;
}

.back-link {
  color: var(--color-text-muted);
  font-size: 0.9375rem;
}

.back-link:hover {
  color: var(--color-primary);
}

.subtitle {
  color: var(--color-text-muted);
  margin-bottom: 1.5rem;
}

.proposta-form {
  background: white;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: 1.5rem 2rem;
  box-shadow: var(--shadow);
  max-width: 700px;
}

.required {
  color: var(--color-danger);
}

.hint {
  display: block;
  margin-top: 0.25rem;
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}

.multiselect {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  font-size: 0.9375rem;
  background: white;
}

.form-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid var(--color-border);
}

/* Alerta de erro da API: sticky no topo para ficar visível ao fazer scroll */
.form-api-error-top {
  position: sticky;
  top: 0;
  z-index: 20;
  margin-bottom: 1rem;
}
</style>
