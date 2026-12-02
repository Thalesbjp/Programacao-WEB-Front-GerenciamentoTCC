<script setup>
import { useToast } from '@/composables/useToast'
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-vue-next'

const { toasts, removeToast } = useToast()

const iconMap = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info
}
</script>

<template>
  <div class="toast-container" aria-live="polite">
    <transition-group name="toast-slide">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        :class="['toast', `toast--${toast.type}`]"
      >
        <component :is="iconMap[toast.type] || Info" :size="18" class="toast__icon" />
        <span class="toast__msg">{{ toast.message }}</span>
        <button
          type="button"
          class="toast__close"
          aria-label="Fechar notificação"
          @click="removeToast(toast.id)"
        >
          <X :size="15" />
        </button>
      </div>
    </transition-group>
  </div>
</template>

<style scoped>
.toast-container {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 80;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 420px;
  width: calc(100vw - 40px);
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 13px 16px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-md);
  font-size: 0.86rem;
}

.toast--success {
  border-left: 4px solid var(--color-success);
}
.toast--success .toast__icon {
  color: var(--color-success);
}

.toast--error {
  border-left: 4px solid var(--color-danger);
}
.toast--error .toast__icon {
  color: var(--color-danger);
}

.toast--warning {
  border-left: 4px solid var(--color-warning);
}
.toast--warning .toast__icon {
  color: var(--color-warning);
}

.toast--info {
  border-left: 4px solid var(--color-info);
}
.toast--info .toast__icon {
  color: var(--color-info);
}

.toast__icon {
  flex-shrink: 0;
  margin-top: 1px;
}

.toast__msg {
  flex: 1;
  color: var(--text-primary);
  line-height: 1.4;
}

.toast__close {
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 2px;
}

.toast__close:hover {
  color: var(--text-primary);
}

.toast-slide-enter-active,
.toast-slide-leave-active {
  transition: all 200ms ease;
}

.toast-slide-enter-from,
.toast-slide-leave-to {
  opacity: 0;
  transform: translateX(24px);
}
</style>
