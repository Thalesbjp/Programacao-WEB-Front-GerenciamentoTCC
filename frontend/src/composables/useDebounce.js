import { ref, watch } from 'vue'

export function useDebounce(sourceRef, delay = 300) {
  const debounced = ref(sourceRef.value)
  let timer = null

  watch(sourceRef, (newValue) => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      debounced.value = newValue
    }, delay)
  })

  return debounced
}
