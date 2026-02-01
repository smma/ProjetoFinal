/**
 * Store para mensagens flash (ex.: toast de sucesso após criar/editar).
 * A mensagem é definida antes da navegação e mostrada na view de destino.
 */

import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useFlashStore = defineStore('flash', () => {
  const successMessage = ref('');

  function setSuccessMessage(msg) {
    successMessage.value = msg;
  }

  function clearSuccessMessage() {
    successMessage.value = '';
  }

  return { successMessage, setSuccessMessage, clearSuccessMessage };
});
