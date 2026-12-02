import { ref } from 'vue'

const toasts = ref([])
let nextId = 1

export function useToast() {
  function removeToast(id) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  function addToast(message, type = 'info', duration = 4000) {
    const id = nextId++
    toasts.value.push({ id, message, type })
    if (duration > 0) {
      setTimeout(() => removeToast(id), duration)
    }
  }

  return {
    toasts,
    removeToast,
    success: (msg, duration) => addToast(msg, 'success', duration),
    error: (msg, duration = 5500) => addToast(msg, 'error', duration),
    warning: (msg, duration) => addToast(msg, 'warning', duration),
    info: (msg, duration) => addToast(msg, 'info', duration)
  }
}
