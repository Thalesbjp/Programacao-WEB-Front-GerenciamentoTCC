import axios from 'axios'

const baseURL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
).replace(/\/+$/, '')

export const api = axios.create({
  baseURL: `${baseURL}/`,
  timeout: 15000
})

/**
 * Extrai uma mensagem amigável de erros retornados pelo Django REST Framework.
 */
export function extractApiError(error, fallback = 'Ocorreu um erro inesperado na comunicação com a API.') {
  if (!error) return fallback

  if (error.response?.data) {
    const data = error.response.data
    if (typeof data === 'string') return data
    if (data.detail) return data.detail

    if (typeof data === 'object') {
      const messages = Object.entries(data).map(([field, value]) => {
        const text = Array.isArray(value) ? value.join(', ') : String(value)
        return field === 'non_field_errors' ? text : `${field}: ${text}`
      })
      if (messages.length > 0) return messages.join(' | ')
    }
  }

  if (error.code === 'ERR_NETWORK') {
    return 'Não foi possível conectar ao backend Django (verifique se o servidor está rodando em http://127.0.0.1:8000).'
  }

  return error.message || fallback
}

export default api
