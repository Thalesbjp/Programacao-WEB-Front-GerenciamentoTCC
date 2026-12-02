import api from './api'

/**
 * Monta FormData para envio multipart/form-data de TCC (incluindo upload de PDF).
 */
function buildTccFormData(payload) {
  const formData = new FormData()

  const fields = [
    'titulo',
    'resumo',
    'palavras_chave',
    'tipo',
    'idioma',
    'aluno',
    'orientador',
    'coorientador',
    'presidente',
    'primeiro_membro',
    'segundo_membro',
    'semestre_letivo_defesa',
    'status'
  ]

  for (const field of fields) {
    const value = payload[field]
    if (value !== undefined && value !== null && value !== '') {
      formData.append(field, value)
    } else if (field === 'coorientador' || field === 'semestre_letivo_defesa') {
      // Permite limpar campos opcionais no DRF quando enviados via FormData
      formData.append(field, '')
    }
  }

  if (payload.arquivo instanceof File) {
    formData.append('arquivo', payload.arquivo)
  }

  return formData
}

export const tccService = {
  async list(search = '') {
    const params = search.trim() ? { search: search.trim() } : {}
    const { data } = await api.get('tccs/', { params })
    return data
  },

  async retrieve(id) {
    const { data } = await api.get(`tccs/${id}/`)
    return data
  },

  async create(payload) {
    const formData = buildTccFormData(payload)
    const { data } = await api.post('tccs/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return data
  },

  async update(id, payload) {
    const formData = buildTccFormData(payload)
    const { data } = await api.patch(`tccs/${id}/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return data
  },

  async patchStatus(id, status) {
    const { data } = await api.patch(`tccs/${id}/`, { status })
    return data
  },

  async remove(id) {
    await api.delete(`tccs/${id}/`)
  },

  async getEstatisticas() {
    const { data } = await api.get('tccs/estatisticas/')
    return data
  }
}
