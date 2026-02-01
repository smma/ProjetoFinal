<template>
  <div id="app">
    <a href="#main-content" class="skip-link">Saltar para o conteúdo principal</a>
    <AppNavbar />
    <main id="main-content" class="main-content" tabindex="-1">
      <router-view />
    </main>
    <!-- Toast de sucesso (mostrado após transição para a view de destino) -->
    <Transition name="toast">
      <div
        v-show="!!flash.successMessage"
        class="toast toast-success"
        role="status"
        aria-live="polite"
      >
        {{ flash.successMessage }}
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { watch, ref } from 'vue';
import AppNavbar from './components/AppNavbar.vue';
import { useFlashStore } from './stores/flash';

const flash = useFlashStore();
const toastTimer = ref(null);

// Esconder o toast após 2.5s
watch(
  () => flash.successMessage,
  (msg) => {
    if (toastTimer.value) clearTimeout(toastTimer.value);
    if (msg) {
      toastTimer.value = setTimeout(() => flash.clearSuccessMessage(), 2500);
    }
  }
);
</script>

<style scoped>
.skip-link {
  position: absolute;
  top: -3rem;
  left: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--color-primary);
  color: white;
  font-weight: 500;
  border-radius: var(--radius);
  z-index: 1001;
  transition: top 0.2s;
}

.skip-link:focus {
  top: 0.5rem;
  outline: 2px solid white;
  outline-offset: 2px;
}

.main-content {
  padding: 1.5rem 0;
  min-height: calc(100vh - 56px);
}

.toast {
  position: fixed;
  bottom: 1.5rem;
  left: 1.5rem;
  z-index: 1000;
  padding: 0.875rem 1.25rem;
  border-radius: var(--radius);
  font-weight: 500;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.toast-success {
  background: var(--color-success);
  color: white;
}

.toast-enter-active,
.toast-leave-active {
  transition: transform 0.25s ease, opacity 0.25s ease;
}

.toast-enter-from,
.toast-leave-to {
  transform: translateY(1rem);
  opacity: 0;
}
</style>
