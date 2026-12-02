<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  height: { type: String, default: '280px' }
})
</script>

<template>
  <section class="card chart-card">
    <header class="chart-card__header">
      <div>
        <h3 class="chart-card__title">{{ title }}</h3>
        <p v-if="subtitle" class="chart-card__subtitle">{{ subtitle }}</p>
      </div>
      <slot name="header-action" />
    </header>
    <div class="chart-card__body" :style="{ height }">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.chart-card {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.chart-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.chart-card__title {
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--text-primary);
}

.chart-card__subtitle {
  font-size: 0.78rem;
  color: var(--text-secondary);
  margin-top: 2px;
}

.chart-card__body {
  position: relative;
  width: 100%;
}
</style>
