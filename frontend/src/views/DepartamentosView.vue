<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { Search, Plus, Pencil, Trash2 } from 'lucide-vue-next'
import { departamentoService } from '@/services/academicService'
import { extractApiError } from '@/services/api'
import { useCatalogs } from '@/composables/useCatalogs'
import { useToast } from '@/composables/useToast'
import BaseModal from '@/components/common/BaseModal.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const toast = useToast()
const { unidades, unidadesMap, loadAllCatalogs } = useCatalogs()

const departamentos = ref([])
const loading = ref(true)
const searchQuery = ref('')
const unidadeFilter = ref('')

const modalOpen = ref(false)
const submitting = ref(false)
const editingId = ref(null)
const form = reactive({ nome: '', sigla: '', unidade_academica: '' })

const deleteOpen = ref(false)
const deletingItem = ref(null)
const deletingLoading = ref(false)

async function fetchDepartamentos() {
  loading.value = true
  try {
    departamentos.value = await departamentoService.list()
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao carregar departamentos.'))
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await Promise.all([loadAllCatalogs(), fetchDepartamentos()])
})

const filteredDepartamentos = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return departamentos.value.filter((d) => {
    if (unidadeFilter.value && String(d.unidade_academica) !== String(unidadeFilter.value)) {
      return false
    }
    if (!q) return true
    return d.nome.toLowerCase().includes(q) || d.sigla.toLowerCase().includes(q)
  })
})

function openCreate() {
  editingId.value = null
  form.nome = ''
  form.sigla = ''
  form.unidade_academica = unidades.value[0]?.id || ''
  modalOpen.value = true
}

function openEdit(item) {
  editingId.value = item.id
  form.nome = item.nome
  form.sigla = item.sigla
  form.unidade_academica = item.unidade_academica
  modalOpen.value = true
}

async function handleSubmit() {
  submitting.value = true
  try {
    const payload = {
      nome: form.nome,
      sigla: form.sigla,
      unidade_academica: form.unidade_academica
    }
    if (editingId.value) {
      await departamentoService.update(editingId.value, payload)
      toast.success('Departamento atualizado com sucesso!')
    } else {
      await departamentoService.create(payload)
      toast.success('Departamento cadastrado com sucesso!')
    }
    modalOpen.value = false
    await Promise.all([fetchDepartamentos(), loadAllCatalogs(true)])
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao salvar departamento.'))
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
    await departamentoService.remove(deletingItem.value.id)
    toast.success('Departamento removido com sucesso.')
    deleteOpen.value = false
    await Promise.all([fetchDepartamentos(), loadAllCatalogs(true)])
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao excluir departamento.'))
  } finally {
    deletingLoading.value = false
  }
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-header__title">Departamentos</h1>
        <p class="page-header__subtitle">Departamentos acadêmicos e vínculo com suas unidades</p>
      </div>
      <button class="btn btn-primary" @click="openCreate">
        <Plus :size="17" />
        <span>Novo Departamento</span>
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
            placeholder="Buscar por nome ou sigla..."
          />
        </div>

        <select v-model="unidadeFilter" class="filter-select" aria-label="Filtrar por unidade">
          <option value="">Todas as unidades</option>
          <option v-for="u in unidades" :key="u.id" :value="u.id">
            {{ u.sigla }} — {{ u.nome }}
          </option>
        </select>
      </div>

      <LoadingSpinner v-if="loading" text="Carregando departamentos..." />

      <EmptyState
        v-else-if="filteredDepartamentos.length === 0"
        title="Nenhum departamento encontrado"
        description="Tente alterar a busca ou cadastre um novo departamento."
      />

      <div v-else class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Sigla</th>
              <th>Unidade Acadêmica</th>
              <th style="text-align: right">Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="depto in filteredDepartamentos" :key="depto.id">
              <td><strong>{{ depto.nome }}</strong></td>
              <td><span class="pill pill--primary">{{ depto.sigla }}</span></td>
              <td>
                {{ unidadesMap[depto.unidade_academica] ? `${unidadesMap[depto.unidade_academica].nome} (${unidadesMap[depto.unidade_academica].sigla})` : `#${depto.unidade_academica}` }}
              </td>
              <td style="text-align: right">
                <div class="actions-cell">
                  <button class="btn-icon btn-icon--primary" title="Editar" @click="openEdit(depto)">
                    <Pencil :size="16" />
                  </button>
                  <button class="btn-icon btn-icon--danger" title="Excluir" @click="askDelete(depto)">
                    <Trash2 :size="16" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="!loading && filteredDepartamentos.length > 0" class="table-footer">
        <span>Total: <strong>{{ filteredDepartamentos.length }}</strong> departamento(s)</span>
      </div>
    </div>

    <BaseModal
      :open="modalOpen"
      :title="editingId ? 'Editar Departamento' : 'Novo Departamento'"
      size="sm"
      @close="modalOpen = false"
    >
      <form id="depto-form" class="form-grid" @submit.prevent="handleSubmit">
        <div class="form-group form-group--full">
          <label class="form-label">Nome <span class="required">*</span></label>
          <input v-model="form.nome" type="text" class="form-control" required />
        </div>
        <div class="form-group form-group--full">
          <label class="form-label">Sigla <span class="required">*</span></label>
          <input v-model="form.sigla" type="text" maxlength="10" class="form-control" placeholder="Ex.: DCC" required />
        </div>
        <div class="form-group form-group--full">
          <label class="form-label">Unidade Acadêmica <span class="required">*</span></label>
          <select v-model="form.unidade_academica" class="form-control" required>
            <option value="" disabled>Selecione a unidade...</option>
            <option v-for="u in unidades" :key="u.id" :value="u.id">
              {{ u.nome }} ({{ u.sigla }})
            </option>
          </select>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-secondary" @click="modalOpen = false">Cancelar</button>
        <button type="submit" form="depto-form" class="btn btn-primary" :disabled="submitting">
          {{ submitting ? 'Salvando...' : 'Salvar' }}
        </button>
      </template>
    </BaseModal>

    <ConfirmDialog
      :open="deleteOpen"
      title="Excluir Departamento"
      :message="`Deseja excluir o departamento &quot;${deletingItem?.nome || ''}&quot;? Atenção: professores vinculados também serão removidos.`"
      :loading="deletingLoading"
      @cancel="deleteOpen = false"
      @confirm="confirmDelete"
    />
  </div>
</template>
