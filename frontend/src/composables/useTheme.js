import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'theme'

function readSavedTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // localStorage indisponível (modo privado, etc.)
  }
  return null
}

function systemTheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// Estado no nível do módulo: todos os componentes que chamam useTheme()
// compartilham o mesmo ref (o mesmo padrão usado em useToast).
const theme = ref(readSavedTheme() ?? systemTheme())
// Só persiste depois que o usuário escolhe explicitamente; até lá, segue o sistema.
const hasUserChoice = ref(readSavedTheme() !== null)

function applyTheme(value) {
  document.documentElement.dataset.theme = value
}

applyTheme(theme.value)

watch(theme, (value) => {
  applyTheme(value)
  if (!hasUserChoice.value) return
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // ignora falha ao salvar
  }
})

// Se o usuário nunca escolheu, acompanha mudanças do tema do sistema operacional.
window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', (e) => {
  if (!hasUserChoice.value) theme.value = e.matches ? 'dark' : 'light'
})

export function useTheme() {
  const isDark = computed(() => theme.value === 'dark')

  function toggleTheme() {
    hasUserChoice.value = true
    theme.value = isDark.value ? 'light' : 'dark'
  }

  return { theme, isDark, toggleTheme }
}
