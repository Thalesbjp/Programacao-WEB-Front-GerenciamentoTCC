<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  FileDown,
  FileX2,
  FilterX
} from 'lucide-vue-next'
import { tccService } from '@/services/tccService'
import { extractApiError } from '@/services/api'
import { useCatalogs } from '@/composables/useCatalogs'
import { useDebounce } from '@/composables/useDebounce'
import { useToast } from '@/composables/useToast'
import {
  STATUS_OPTIONS,
  TIPO_OPTIONS,
  IDIOMA_OPTIONS,
  SEMESTRE_OPTIONS,
  getTipoLabel
} from '@/constants/tccChoices'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import TccFormModal from '@/components/tcc/TccFormModal.vue'
import TccDetailModal from '@/components/tcc/TccDetailModal.vue'

const toast = useToast()
const {
  alunos,
  professores,
  cursos,
  alunosMap,
  professoresMap,
  cursosMap,
  loadAllCatalogs
} = useCatalogs()

const tccs = ref([])
const loading = ref(true)
const updatingStatusId = ref(null)

// Filtros
const searchQuery = ref('')
const debouncedSearch = useDebounce(searchQuery, 350)
const statusFilter = ref('')
const tipoFilter = ref('')
const idiomaFilter = ref('')
const semestreFilter = ref('')
const cursoFilter = ref('')

// Modais
const formOpen = ref(false)
const editingTcc = ref(null)
const detailOpen = ref(false)
const viewingTcc = ref(null)
const deleteOpen = ref(false)
const deletingTcc = ref(null)
const deletingLoading = ref(false)

async function fetchTccs() {
  loading.value = true
  try {
    tccs.value = await tccService.list(debouncedSearch.value)
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao carregar lista de TCCs.'))
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await Promise.all([loadAllCatalogs(), fetchTccs()])
})

watch(debouncedSearch, fetchTccs)

const filteredTccs = computed(() => {
  return tccs.value.filter((item) => {
    if (statusFilter.value && String(item.status) !== statusFilter.value) return false
    if (tipoFilter.value && item.tipo !== tipoFilter.value) return false
    if (idiomaFilter.value && item.idioma !== idiomaFilter.value) return false
    if (semestreFilter.value && item.semestre_letivo_defesa !== semestreFilter.value) return false
    if (cursoFilter.value) {
      const aluno = alunosMap.value[item.aluno]
      if (!aluno || String(aluno.curso) !== String(cursoFilter.value)) return false
    }
    return true
  })
})

const hasActiveFilters = computed(() =>
  Boolean(
    searchQuery.value ||
      statusFilter.value ||
      tipoFilter.value ||
      idiomaFilter.value ||
      semestreFilter.value ||
      cursoFilter.value
  )
)

function clearFilters() {
  searchQuery.value = ''
  statusFilter.value = ''
  tipoFilter.value = ''
  idiomaFilter.value = ''
  semestreFilter.value = ''
  cursoFilter.value = ''
}

function getAlunoNome(id) {
  return alunosMap.value[id]?.nome || `Aluno #${id}`
}

function getAlunoCursoSigla(alunoId) {
  const aluno = alunosMap.value[alunoId]
  if (!aluno) return ''
  return cursosMap.value[aluno.curso]?.sigla || ''
}

function getProfessorNome(id) {
  return professoresMap.value[id]?.nome || `Prof. #${id}`
}

async function handleStatusChange(tcc, newStatus) {
  const previousStatus = tcc.status
  tcc.status = newStatus
  updatingStatusId.value = tcc.id
  try {
    const updated = await tccService.patchStatus(tcc.id, newStatus)
    tcc.status = updated.status
    tcc.status_display = updated.status_display
    toast.success(`Status alterado para "${updated.status_display}".`)
  } catch (err) {
    tcc.status = previousStatus
    toast.error(extractApiError(err, 'Não foi possível alterar o status.'))
  } finally {
    updatingStatusId.value = null
  }
}

function openCreate() {
  editingTcc.value = null
  formOpen.value = true
}

function openEdit(tcc) {
  detailOpen.value = false
  editingTcc.value = tcc
  formOpen.value = true
}

function openDetail(tcc) {
  viewingTcc.value = tcc
  detailOpen.value = true
}

function askDelete(tcc) {
  deletingTcc.value = tcc
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!deletingTcc.value) return
  deletingLoading.value = true
  try {
    await tccService.remove(deletingTcc.value.id)
    toast.success('TCC excluído com sucesso.')
    deleteOpen.value = false
    deletingTcc.value = null
    await fetchTccs()
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao excluir TCC.'))
  } finally {
    deletingLoading.value = false
  }
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h2 class="page-header__title">Gestão de TCCs</h2>
        <p class="page-header__subtitle">
          Pesquise trabalhos, altere o status rapidamente, cadastre novos TCCs e gerencie arquivos PDF
        </p>
      </div>
      <button class="btn btn-primary" @click="openCreate">
        <Plus :size="17" />
        <span>Novo TCC</span>
      </button>
    </div>

    <div class="card">
      <!-- Barra de busca e filtros -->
      <div class="toolbar">
        <div class="search-box">
          <Search :size="16" class="search-box__icon" />
          <input
            v-model="searchQuery"
            type="text"
            class="search-box__input"
            placeholder="Buscar por título ou resumo..."
          />
        </div>

        <select v-model="statusFilter" class="filter-select" aria-label="Filtrar por status">
          <option value="">Todos os status</option>
          <option v-for="s in STATUS_OPTIONS" :key="s.value" :value="s.value">
            {{ s.label }}
          </option>
        </select>

        <select v-model="tipoFilter" class="filter-select" aria-label="Filtrar por tipo">
          <option value="">Todos os tipos</option>
          <option v-for="t in TIPO_OPTIONS" :key="t.value" :value="t.value">
            {{ t.label }}
          </option>
        </select>

        <select v-model="cursoFilter" class="filter-select" aria-label="Filtrar por curso">
          <option value="">Todos os cursos</option>
          <option v-for="c in cursos" :key="c.id" :value="c.id">
            {{ c.sigla }} — {{ c.nome }}
          </option>
        </select>

        <select v-model="semestreFilter" class="filter-select" aria-label="Filtrar por semestre">
          <option value="">Todos os semestres</option>
          <option v-for="sem in SEMESTRE_OPTIONS" :key="sem" :value="sem">
            {{ sem }}
          </option>
        </select>

        <select v-model="idiomaFilter" class="filter-select" aria-label="Filtrar por idioma">
          <option value="">Idioma</option>
          <option v-for="i in IDIOMA_OPTIONS" :key="i.value" :value="i.value">
            {{ i.label }}
          </option>
        </select>

        <button
          v-if="hasActiveFilters"
          type="button"
          class="btn btn-ghost btn-sm"
          @click="clearFilters"
        >
          <FilterX :size="15" />
          <span>Limpar</span>
        </button>
      </div>

      <!-- Conteúdo -->
      <LoadingSpinner v-if="loading" text="Carregando TCCs..." />

      <EmptyState
        v-else-if="filteredTccs.length === 0"
        title="Nenhum TCC encontrado"
        description="Nenhum trabalho corresponde aos critérios de busca ou filtros selecionados."
      >
        <template #action>
          <button v-if="hasActiveFilters" class="btn btn-secondary btn-sm" @click="clearFilters">
            Limpar filtros
          </button>
          <button v-else class="btn btn-primary btn-sm" @click="openCreate">
            Cadastrar primeiro TCC
          </button>
        </template>
      </EmptyState>

      <div v-else class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Título / Tipo</th>
              <th>Aluno</th>
              <th>Orientador</th>
              <th>Semestre</th>
              <th>Status (Alteração Rápida)</th>
              <th>PDF</th>
              <th style="text-align: right">Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="tcc in filteredTccs" :key="tcc.id">
              <td class="title-col">
                <button type="button" class="tcc-title-btn" @click="openDetail(tcc)">
                  {{ tcc.titulo }}
                </button>
                <div class="tcc-meta">
                  <span class="pill pill--neutral">
                    {{ tcc.tipo_display || getTipoLabel(tcc.tipo) }}
                  </span>
                  <span class="tcc-meta__lang">{{ tcc.idioma }}</span>
                </div>
              </td>
              <td>
                <div class="cell-primary">{{ getAlunoNome(tcc.aluno) }}</div>
                <div v-if="getAlunoCursoSigla(tcc.aluno)" class="cell-secondary">
                  Curso: {{ getAlunoCursoSigla(tcc.aluno) }}
                </div>
              </td>
              <td>
                <div class="cell-primary">{{ getProfessorNome(tcc.orientador) }}</div>
              </td>
              <td>
                <span class="cell-secondary">{{ tcc.semestre_letivo_defesa || '—' }}</span>
              </td>
              <td>
                <select
                  :value="String(tcc.status)"
                  :disabled="updatingStatusId === tcc.id"
                  :class="['status-select', `status-select--${tcc.status}`]"
                  aria-label="Alterar status do TCC"
                  @change="handleStatusChange(tcc, $event.target.value)"
                >
                  <option v-for="opt in STATUS_OPTIONS" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </td>
              <td>
                <a
                  v-if="tcc.arquivo"
                  :href="tcc.arquivo"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="pdf-link"
                  title="Visualizar ou baixar PDF"
                >
                  <FileDown :size="15" />
                  <span>PDF</span>
                </a>
                <span v-else class="pdf-empty" title="Sem arquivo anexado">
                  <FileX2 :size="15" />
                  <span>—</span>
                </span>
              </td>
              <td style="text-align: right">
                <div class="actions-cell">
                  <button
                    type="button"
                    class="btn-icon btn-icon--primary"
                    title="Ver detalhes"
                    @click="openDetail(tcc)"
                  >
                    <Eye :size="16" />
                  </button>
                  <button
                    type="button"
                    class="btn-icon btn-icon--primary"
                    title="Editar TCC"
                    @click="openEdit(tcc)"
                  >
                    <Pencil :size="16" />
                  </button>
                  <button
                    type="button"
                    class="btn-icon btn-icon--danger"
                    title="Excluir TCC"
                    @click="askDelete(tcc)"
                  >
                    <Trash2 :size="16" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="!loading && filteredTccs.length > 0" class="table-footer">
        <span>Exibindo <strong>{{ filteredTccs.length }}</strong> de {{ tccs.length }} TCC(s)</span>
        <span>Dica: altere o status diretamente na coluna Status</span>
      </div>
    </div>

    <!-- Modais -->
    <TccFormModal
      :open="formOpen"
      :tcc="editingTcc"
      :alunos="alunos"
      :professores="professores"
      @close="formOpen = false"
      @saved="fetchTccs"
    />

    <TccDetailModal
      :open="detailOpen"
      :tcc="viewingTcc"
      :alunos-map="alunosMap"
      :cursos-map="cursosMap"
      :professores-map="professoresMap"
      @close="detailOpen = false"
      @edit="openEdit"
    />

    <ConfirmDialog
      :open="deleteOpen"
      title="Excluir TCC"
      :message="`Deseja realmente excluir o TCC &quot;${deletingTcc?.titulo || ''}&quot;? Esta ação não poderá ser desfeita.`"
      :loading="deletingLoading"
      @cancel="deleteOpen = false"
      @confirm="confirmDelete"
    />
  </div>
</template>

<style scoped>
.title-col {
  min-width: 260px;
  max-width: 360px;
}

.tcc-title-btn {
  background: none;
  border: none;
  padding: 0;
  text-align: left;
  font-weight: 600;
  color: var(--text-primary);
  cursor: pointer;
  line-height: 1.35;
  transition: color var(--transition-fast);
}

.tcc-title-btn:hover {
  color: var(--color-primary-text);
}

.tcc-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
}

.tcc-meta__lang {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-muted);
}

.cell-primary {
  font-weight: 500;
  color: var(--text-primary);
  font-size: 0.86rem;
}

.cell-secondary {
  font-size: 0.76rem;
  color: var(--text-secondary);
}

.status-select {
  padding: 5px 10px;
  border-radius: var(--radius-full);
  font-size: 0.78rem;
  font-weight: 600;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.status-select:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.16);
}

.status-select--0 {
  background: var(--color-warning-bg);
  color: var(--color-warning-text);
  border-color: var(--color-warning-border);
}

.status-select--1 {
  background: var(--color-info-bg);
  color: var(--color-info-text);
  border-color: var(--color-info-border);
}

.status-select--2 {
  background: var(--color-success-bg);
  color: var(--color-success-text);
  border-color: var(--color-success-border);
}

.status-select--3 {
  background: var(--color-danger-bg);
  color: var(--color-danger-text);
  border-color: var(--color-danger-border);
}

.pdf-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: var(--radius-sm);
  background: var(--color-primary-light);
  color: var(--color-primary-text);
  font-size: 0.78rem;
  font-weight: 600;
  transition: all var(--transition-fast);
}

.pdf-link:hover {
  background: var(--color-primary);
  color: #ffffff;
}

.pdf-empty {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--text-muted);
  font-size: 0.78rem;
}
</style>
