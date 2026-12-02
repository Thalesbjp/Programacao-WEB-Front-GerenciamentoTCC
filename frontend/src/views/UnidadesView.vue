<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { Search, Plus, Pencil, Trash2 } from 'lucide-vue-next'
import { unidadeService } from '@/services/academicService'
import { extractApiError } from '@/services/api'
import { useCatalogs } from '@/composables/useCatalogs'
import { useToast } from '@/composables/useToast'
import BaseModal from '@/components/common/BaseModal.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const toast = useToast()
const { loadAllCatalogs } = useCatalogs()

const unidades = ref([])
const loading = ref(true)
const searchQuery = ref('')

const modalOpen = ref(false)
const submitting = ref(false)
const editingId = ref(null)
const form = reactive({ nome: '', sigla: '' })

const deleteOpen = ref(false)
const deletingItem = ref(null)
const deletingLoading = ref(false)

async function fetchUnidades() {
  loading.value = true
  try {
    unidades.value = await unidadeService.list()
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao carregar unidades acadêmicas.'))
  } finally {
    loading.value = false
  }
}

onMounted(fetchUnidades)

const filteredUnidades = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return unidades.value
  return unidades.value.filter(
    (u) => u.nome.toLowerCase().includes(q) || u.sigla.toLowerCase().includes(q)
  )
})

function openCreate() {
  editingId.value = null
  form.nome = ''
  form.sigla = ''
  modalOpen.value = true
}

function openEdit(item) {
  editingId.value = item.id
  form.nome = item.nome
  form.sigla = item.sigla
  modalOpen.value = true
}

async function handleSubmit() {
  submitting.value = true
  try {
    const payload = { nome: form.nome, sigla: form.sigla }
    if (editingId.value) {
      await unidadeService.update(editingId.value, payload)
      toast.success('Unidade acadêmica atualizada com sucesso!')
    } else {
      await unidadeService.create(payload)
      toast.success('Unidade acadêmica cadastrada com sucesso!')
    }
    modalOpen.value = false
    await Promise.all([fetchUnidades(), loadAllCatalogs(true)])
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao salvar unidade acadêmica.'))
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
    await unidadeService.remove(deletingItem.value.id)
    toast.success('Unidade acadêmica removida com sucesso.')
    deleteOpen.value = false
    await Promise.all([fetchUnidades(), loadAllCatalogs(true)])
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao excluir unidade acadêmica.'))
  } finally {
    deletingLoading.value = false
  }
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h2 class="page-header__title">Unidades Acadêmicas</h2>
        <p class="page-header__subtitle">Escolas, faculdades e institutos da universidade</p>
      </div>
      <button class="btn btn-primary" @click="openCreate">
        <Plus :size="17" />
        <span>Nova Unidade</span>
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
      </div>

      <LoadingSpinner v-if="loading" text="Carregando unidades acadêmicas..." />

      <EmptyState
        v-else-if="filteredUnidades.length === 0"
        title="Nenhuma unidade acadêmica encontrada"
        description="Tente alterar a busca ou cadastre uma nova unidade."
      />

      <div v-else class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Sigla</th>
              <th style="text-align: right">Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="unidade in filteredUnidades" :key="unidade.id">
              <td><strong>{{ unidade.nome }}</strong></td>
              <td><span class="pill pill--primary">{{ unidade.sigla }}</span></td>
              <td style="text-align: right">
                <div class="actions-cell">
                  <button class="btn-icon btn-icon--primary" title="Editar" @click="openEdit(unidade)">
                    <Pencil :size="16" />
                  </button>
                  <button class="btn-icon btn-icon--danger" title="Excluir" @click="askDelete(unidade)">
                    <Trash2 :size="16" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="!loading && filteredUnidades.length > 0" class="table-footer">
        <span>Total: <strong>{{ filteredUnidades.length }}</strong> unidade(s)</span>
      </div>
    </div>

    <BaseModal
      :open="modalOpen"
      :title="editingId ? 'Editar Unidade Acadêmica' : 'Nova Unidade Acadêmica'"
      size="sm"
      @close="modalOpen = false"
    >
      <form id="unidade-form" class="form-grid" @submit.prevent="handleSubmit">
        <div class="form-group form-group--full">
          <label class="form-label">Nome <span class="required">*</span></label>
          <input v-model="form.nome" type="text" class="form-control" required />
        </div>
        <div class="form-group form-group--full">
          <label class="form-label">Sigla <span class="required">*</span></label>
          <input v-model="form.sigla" type="text" maxlength="10" class="form-control" placeholder="Ex.: ICET" required />
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-secondary" @click="modalOpen = false">Cancelar</button>
        <button type="submit" form="unidade-form" class="btn btn-primary" :disabled="submitting">
          {{ submitting ? 'Salvando...' : 'Salvar' }}
        </button>
      </template>
    </BaseModal>

    <ConfirmDialog
      :open="deleteOpen"
      title="Excluir Unidade Acadêmica"
      :message="`Deseja excluir a unidade &quot;${deletingItem?.nome || ''}&quot;? Atenção: departamentos e professores vinculados serão removidos.`"
      :loading="deletingLoading"
      @cancel="deleteOpen = false"
      @confirm="confirmDelete"
    />
  </div>
</template>
