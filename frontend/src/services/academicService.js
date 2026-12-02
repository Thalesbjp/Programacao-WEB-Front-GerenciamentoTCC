import api from './api'

function createCrudService(resource, supportsSearch = false) {
  return {
    async list(search = '') {
      const params = supportsSearch && search.trim() ? { search: search.trim() } : {}
      const { data } = await api.get(`${resource}/`, { params })
      return data
    },

    async retrieve(id) {
      const { data } = await api.get(`${resource}/${id}/`)
      return data
    },

    async create(payload) {
      const { data } = await api.post(`${resource}/`, payload)
      return data
    },

    async update(id, payload) {
      const { data } = await api.put(`${resource}/${id}/`, payload)
      return data
    },

    async remove(id) {
      await api.delete(`${resource}/${id}/`)
    }
  }
}

export const unidadeService = createCrudService('unidades-academicas', false)
export const departamentoService = createCrudService('departamentos', false)
export const cursoService = createCrudService('cursos', false)
export const alunoService = createCrudService('alunos', true)
export const professorService = createCrudService('professores', true)
