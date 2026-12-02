<script setup>
import BaseModal from './BaseModal.vue'
import { AlertTriangle } from 'lucide-vue-next'

defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: 'Confirmar exclusão' },
  message: { type: String, default: 'Esta ação não poderá ser desfeita.' },
  confirmText: { type: String, default: 'Excluir' },
  loading: { type: Boolean, default: false }
})

const emit = defineEmits(['confirm', 'cancel'])
</script>

<template>
  <BaseModal :open="open" :title="title" size="sm" @close="emit('cancel')">
    <div class="confirm-box">
      <div class="confirm-box__icon">
        <AlertTriangle :size="22" />
      </div>
      <p class="confirm-box__text">{{ message }}</p>
    </div>

    <template #footer>
      <button
        type="button"
        class="btn btn-secondary"
        :disabled="loading"
        @click="emit('cancel')"
      >
        Cancelar
      </button>
      <button
        type="button"
        class="btn btn-danger"
        :disabled="loading"
        @click="emit('confirm')"
      >
        {{ loading ? 'Excluindo...' : confirmText }}
      </button>
    </template>
  </BaseModal>
</template>

<style scoped>
.confirm-box {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.confirm-box__icon {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: var(--color-danger-bg);
  color: var(--color-danger-text);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.confirm-box__text {
  color: var(--text-secondary);
  font-size: 0.9rem;
  line-height: 1.55;
}
</style>
