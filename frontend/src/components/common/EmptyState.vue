<script setup>
import { Inbox } from 'lucide-vue-next'

defineProps({
  title: { type: String, default: 'Nenhum registro encontrado' },
  description: { type: String, default: 'Tente ajustar os filtros ou cadastre um novo item.' }
})
</script>

<template>
  <div class="empty-state">
    <div class="empty-state__icon">
      <Inbox :size="28" />
    </div>
    <h3 class="empty-state__title">{{ title }}</h3>
    <p class="empty-state__desc">{{ description }}</p>
    <div v-if="$slots.action" class="empty-state__action">
      <slot name="action" />
    </div>
  </div>
</template>

<style scoped>
.empty-state {
  padding: 52px 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.empty-state__icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: var(--bg-app);
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 6px;
}

.empty-state__title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
}

.empty-state__desc {
  font-size: 0.875rem;
  color: var(--text-secondary);
  max-width: 380px;
}

.empty-state__action {
  margin-top: 12px;
}
</style>
