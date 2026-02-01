/**
 * Store Pinia para autenticação
 * Guarda o docente autenticado e o token JWT
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token'));
  let docenteInitial = null;
  try {
    const stored = localStorage.getItem('docente');
    if (stored) docenteInitial = JSON.parse(stored);
  } catch {
    docenteInitial = null;
  }
  const docente = ref(docenteInitial);

  const isAuthenticated = computed(() => !!token.value);

  function setAuth(newToken, newDocente) {
    token.value = newToken;
    docente.value = newDocente;
    if (newToken) localStorage.setItem('token', newToken);
    else localStorage.removeItem('token');
    if (newDocente) localStorage.setItem('docente', JSON.stringify(newDocente));
    else localStorage.removeItem('docente');
  }

  function logout() {
    setAuth(null, null);
  }

  return { token, docente, isAuthenticated, setAuth, logout };
});
