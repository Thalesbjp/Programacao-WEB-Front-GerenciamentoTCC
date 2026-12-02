import { ref, computed } from 'vue'
import {
  unidadeService,
  departamentoService,
  cursoService,
  alunoService,
  professorService
} from '@/services/academicService'

const unidades = ref([])
const departamentos = ref([])
const cursos = ref([])
const alunos = ref([])
const professores = ref([])
const loaded = ref(false)
const loadingCatalogs = ref(false)

/**
 * Store reativo leve para catálogos acadêmicos.
 * Permite resolver FKs (IDs) para nomes legíveis em todas as telas sem requisições duplicadas.
 */
export function useCatalogs() {
  async function loadAllCatalogs(force = false) {
    if (loaded.value && !force) return
    loadingCatalogs.value = true
    try {
      const [u, d, c, a, p] = await Promise.all([
        unidadeService.list(),
        departamentoService.list(),
        cursoService.list(),
        alunoService.list(),
        professorService.list()
      ])
      unidades.value = u
      departamentos.value = d
      cursos.value = c
      alunos.value = a
      professores.value = p
      loaded.value = true
    } finally {
      loadingCatalogs.value = false
    }
  }

  const unidadesMap = computed(() =>
    Object.fromEntries(unidades.value.map((item) => [item.id, item]))
  )
  const departamentosMap = computed(() =>
    Object.fromEntries(departamentos.value.map((item) => [item.id, item]))
  )
  const cursosMap = computed(() =>
    Object.fromEntries(cursos.value.map((item) => [item.id, item]))
  )
  const alunosMap = computed(() =>
    Object.fromEntries(alunos.value.map((item) => [item.id, item]))
  )
  const professoresMap = computed(() =>
    Object.fromEntries(professores.value.map((item) => [item.id, item]))
  )

  return {
    unidades,
    departamentos,
    cursos,
    alunos,
    professores,
    unidadesMap,
    departamentosMap,
    cursosMap,
    alunosMap,
    professoresMap,
    loaded,
    loadingCatalogs,
    loadAllCatalogs
  }
}
