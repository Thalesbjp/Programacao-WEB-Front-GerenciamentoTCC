<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { Search, Plus, Pencil, Trash2 } from 'lucide-vue-next'
import { professorService } from '@/services/academicService'
import { extractApiError } from '@/services/api'
import { useCatalogs } from '@/composables/useCatalogs'
import { useDebounce } from '@/composables/useDebounce'
import { useToast } from '@/composables/useToast'
import BaseModal from '@/components/common/BaseModal.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const toast = useToast()
const { departamentos, departamentosMap, unidadesMap, loadAllCatalogs } = useCatalogs()

const professores = ref([])
const loading = ref(true)
const searchQuery = ref('')
const debouncedSearch = useDebounce(searchQuery, 350)
const deptoFilter = ref('')

const modalOpen = ref(false)
const submitting = ref(false)
const editingId = ref(null)
const form = reactive({ nome: '', departamento: '' })

const deleteOpen = ref(false)
const deletingItem = ref(null)
const deletingLoading = ref(false)

async function fetchProfessores() {
  loading.value = true
  try {
    professores.value = await professorService.list(debouncedSearch.value)
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao carregar professores.'))
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await Promise.all([loadAllCatalogs(), fetchProfessores()])
})

watch(debouncedSearch, fetchProfessores)

const filteredProfessores = computed(() => {
  if (!deptoFilter.value) return professores.value
  return professores.value.filter((p) => String(p.departamento) === String(deptoFilter.value))
})

function getUnidadeSigla(deptoId) {
  const depto = departamentosMap.value[deptoId]
  if (!depto) return '—'
  return unidadesMap.value[depto.unidade_academica]?.sigla || '—'
}

function openCreate() {
  editingId.value = null
  form.nome = ''
  form.departamento = departamentos.value[0]?.id || ''
  modalOpen.value = true
}

function openEdit(item) {
  editingId.value = item.id
  form.nome = item.nome
  form.departamento = item.departamento
  modalOpen.value = true
}

async function handleSubmit() {
  submitting.value = true
  try {
    const payload = { nome: form.nome, departamento: form.departamento }
    if (editingId.value) {
      await professorService.update(editingId.value, payload)
      toast.success('Professor atualizado com sucesso!')
    } else {
      await professorService.create(payload)
      toast.success('Professor cadastrado com sucesso!')
    }
    modalOpen.value = false
    await Promise.all([fetchProfessores(), loadAllCatalogs(true)])
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao salvar professor.'))
  } finally {
    submitting.value = false
  }
}

function askDelete(item) {
  deletingItem.value = item
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!deletingItem.value) return
  deletingLoading.value = true
  try {
    await professorService.remove(deletingItem.value.id)
    toast.success('Professor removido com sucesso.')
    deleteOpen.value = false
    await Promise.all([fetchProfessores(), loadAllCatalogs(true)])
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao excluir professor.'))
  } finally {
    deletingLoading.value = false
  }
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-header__title">Professores</h1>
        <p class="page-header__subtitle">Docentes disponíveis para orientação e composição de bancas</p>
      </div>
      <button class="btn btn-primary" @click="openCreate">
        <Plus :size="17" />
        <span>Novo Professor</span>
      </button>
    </div>

    <div class="card">
      <div class="toolbar">
        <div class="search-box">
          <Search :size="16" class="search-box__icon" />
          <input
            v-model="searchQuery"
            type="text"
            class="search-box__input"
            placeholder="Buscar professor pelo nome..."
          />
        </div>

        <select v-model="deptoFilter" class="filter-select" aria-label="Filtrar por departamento">
          <option value="">Todos os departamentos</option>
          <option v-for="d in departamentos" :key="d.id" :value="d.id">
            {{ d.sigla }} — {{ d.nome }}
          </option>
        </select>
      </div>

      <LoadingSpinner v-if="loading" text="Carregando professores..." />

      <EmptyState
        v-else-if="filteredProfessores.length === 0"
        title="Nenhum professor encontrado"
        description="Tente alterar a busca ou cadastre um novo docente."
      />

      <div v-else class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Departamento</th>
              <th>Unidade</th>
              <th style="text-align: right">Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="prof in filteredProfessores" :key="prof.id">
              <td><strong>{{ prof.nome }}</strong></td>
              <td>
                {{ departamentosMap[prof.departamento] ? `${departamentosMap[prof.departamento].nome} (${departamentosMap[prof.departamento].sigla})` : `#${prof.departamento}` }}
              </td>
              <td>
                <span class="pill pill--primary">{{ getUnidadeSigla(prof.departamento) }}</span>
              </td>
              <td style="text-align: right">
                <div class="actions-cell">
                  <button class="btn-icon btn-icon--primary" title="Editar" @click="openEdit(prof)">
                    <Pencil :size="16" />
                  </button>
                  <button class="btn-icon btn-icon--danger" title="Excluir" @click="askDelete(prof)">
                    <Trash2 :size="16" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="!loading && filteredProfessores.length > 0" class="table-footer">
        <span>Total: <strong>{{ filteredProfessores.length }}</strong> professor(es)</span>
      </div>
    </div>

    <BaseModal
      :open="modalOpen"
      :title="editingId ? 'Editar Professor' : 'Novo Professor'"
      size="sm"
      @close="modalOpen = false"
    >
      <form id="prof-form" class="form-grid" @submit.prevent="handleSubmit">
        <div class="form-group form-group--full">
          <label class="form-label">Nome Completo <span class="required">*</span></label>
          <input v-model="form.nome" type="text" class="form-control" required />
        </div>
        <div class="form-group form-group--full">
          <label class="form-label">Departamento <span class="required">*</span></label>
          <select v-model="form.departamento" class="form-control" required>
            <option value="" disabled>Selecione o departamento...</option>
            <option v-for="d in departamentos" :key="d.id" :value="d.id">
              {{ d.nome }} ({{ d.sigla }})
            </option>
          </select>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-secondary" @click="modalOpen = false">Cancelar</button>
        <button type="submit" form="prof-form" class="btn btn-primary" :disabled="submitting">
          {{ submitting ? 'Salvando...' : 'Salvar' }}
        </button>
      </template>
    </BaseModal>

    <ConfirmDialog
      :open="deleteOpen"
      title="Excluir Professor"
      :message="`Deseja excluir o professor &quot;${deletingItem?.nome || ''}&quot;? Atenção: TCCs em que atua como orientador ou membro de banca podem ser removidos.`"
      :loading="deletingLoading"
      @cancel="deleteOpen = false"
      @confirm="confirmDelete"
    />
  </div>
</template>
