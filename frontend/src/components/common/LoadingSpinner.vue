<script setup>
defineProps({
  text: { type: String, default: 'Carregando dados...' }
})
</script>

<template>
  <div class="loading-box">
    <div class="spinner" />
    <span>{{ text }}</span>
  </div>
</template>

<style scoped>
.loading-box {
  padding: 48px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--border-color);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.75s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
