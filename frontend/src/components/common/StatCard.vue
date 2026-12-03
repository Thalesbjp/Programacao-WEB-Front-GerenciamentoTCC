<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  hint: { type: String, default: '' },
  accent: {
    type: String,
    default: 'primary' // primary | success | warning | info | danger
  },
  icon: { type: [Object, Function], required: true }
})
</script>

<template>
  <div class="card stat-card">
    <div class="stat-card__top">
      <span class="stat-card__label">{{ label }}</span>
      <div :class="['stat-card__icon', `stat-card__icon--${accent}`]">
        <component :is="icon" :size="20" />
      </div>
    </div>
    <div class="stat-card__value">{{ value }}</div>
    <p v-if="hint" class="stat-card__hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.stat-card {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}

.stat-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.stat-card__label {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.stat-card__icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-card__icon--primary {
  background: var(--color-primary-light);
  color: var(--color-primary-text);
}
.stat-card__icon--success {
  background: var(--color-success-bg);
  color: var(--color-success-text);
}
.stat-card__icon--warning {
  background: var(--color-warning-bg);
  color: var(--color-warning-text);
}
.stat-card__icon--info {
  background: var(--color-info-bg);
  color: var(--color-info-text);
}
.stat-card__icon--danger {
  background: var(--color-danger-bg);
  color: var(--color-danger-text);
}

.stat-card__value {
  font-size: 1.85rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--text-primary);
  line-height: 1.1;
}

.stat-card__hint {
  font-size: 0.78rem;
  color: var(--text-secondary);
}
</style>
