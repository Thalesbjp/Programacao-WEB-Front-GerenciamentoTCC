<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  hint: { type: String, default: '' },
  accent: {
    type: String,
    default: 'primary' // primary | success | warning | info | danger
  },
  icon: { type: [Object, Function], required: true },
  // Cartão em destaque: fundo na cor da marca
  featured: { type: Boolean, default: false },
  // Quando informado, mostra "valor de total" e uma barra de proporção
  total: { type: Number, default: null }
})

const hasTotal = computed(() => props.total !== null)
const percent = computed(() => {
  if (!props.total) return 0
  return Math.round((Number(props.value) / props.total) * 100)
})
</script>

<template>
  <div :class="['card', 'stat-card', { 'stat-card--featured': featured }]">
    <div class="stat-card__top">
      <span class="stat-card__label">{{ label }}</span>
      <div :class="['stat-card__icon', `stat-card__icon--${accent}`]">
        <component :is="icon" :size="20" />
      </div>
    </div>

    <div class="stat-card__value">
      {{ value }}
      <span v-if="hasTotal" class="stat-card__total">de {{ total }}</span>
    </div>

    <template v-if="hasTotal">
      <div
        class="stat-card__bar"
        role="progressbar"
        :aria-label="`${label}: ${value} de ${total}`"
        aria-valuemin="0"
        :aria-valuemax="total"
        :aria-valuenow="value"
      >
        <div
          :class="['stat-card__bar-fill', `stat-card__bar-fill--${accent}`]"
          :style="{ width: `${percent}%` }"
        />
      </div>
      <div class="stat-card__footer">
        <span class="stat-card__hint">{{ hint }}</span>
        <span class="stat-card__percent">{{ percent }}%</span>
      </div>
    </template>

    <p v-else-if="hint" class="stat-card__hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.stat-card {
  position: relative;
  overflow: hidden;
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
  flex-shrink: 0;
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
  /* Algarismos de largura fixa: os números alinham entre os cartões */
  font-variant-numeric: tabular-nums;
}

.stat-card__total {
  font-size: 0.85rem;
  font-weight: 500;
  letter-spacing: 0;
  color: var(--text-muted);
  margin-left: 2px;
}

.stat-card__hint {
  font-size: 0.78rem;
  color: var(--text-secondary);
}

/* Barra de proporção em relação ao total */
.stat-card__bar {
  height: 6px;
  margin-top: 4px;
  border-radius: var(--radius-full);
  background: var(--bg-surface-hover);
  overflow: hidden;
}

.stat-card__bar-fill {
  height: 100%;
  border-radius: inherit;
  transform-origin: left;
  animation: bar-grow 700ms cubic-bezier(0.22, 1, 0.36, 1);
}

.stat-card__bar-fill--primary { background: var(--color-primary); }
.stat-card__bar-fill--success { background: var(--color-success); }
.stat-card__bar-fill--warning { background: var(--color-warning); }
.stat-card__bar-fill--info { background: var(--color-info); }
.stat-card__bar-fill--danger { background: var(--color-danger); }

@keyframes bar-grow {
  from {
    transform: scaleX(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .stat-card__bar-fill {
    animation: none;
  }
}

.stat-card__footer {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.stat-card__percent {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
}

/* ===== Cartão em destaque (fundo azul UFLA) ===== */
.stat-card--featured {
  background: linear-gradient(135deg, #0061a0 0%, #00467a 100%);
  border-color: transparent;
  color: #ffffff;
  box-shadow: 0 8px 20px rgba(0, 70, 122, 0.25);
}

/* Detalhe decorativo: círculo translúcido e filete verde UFLA */
.stat-card--featured::before {
  content: '';
  position: absolute;
  width: 180px;
  height: 180px;
  right: -60px;
  bottom: -90px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.07);
  pointer-events: none;
}

.stat-card--featured::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: var(--color-accent);
}

.stat-card--featured .stat-card__label,
.stat-card--featured .stat-card__hint {
  color: rgba(255, 255, 255, 0.82);
}

.stat-card--featured .stat-card__value {
  font-size: 2.4rem;
  color: #ffffff;
}

.stat-card--featured .stat-card__icon {
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
}

:root[data-theme='dark'] .stat-card--featured {
  background: linear-gradient(135deg, #1673b5 0%, #0b4f82 100%);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
}
</style>
