<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { Search, Plus, Pencil, Trash2 } from 'lucide-vue-next'
import { cursoService } from '@/services/academicService'
import { extractApiError } from '@/services/api'
import { useCatalogs } from '@/composables/useCatalogs'
import { useToast } from '@/composables/useToast'
import BaseModal from '@/components/common/BaseModal.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const toast = useToast()
const { loadAllCatalogs } = useCatalogs()

const cursos = ref([])
const loading = ref(true)
const searchQuery = ref('')

const modalOpen = ref(false)
const submitting = ref(false)
const editingId = ref(null)
const form = reactive({ nome: '', sigla: '', codigo: '' })

const deleteOpen = ref(false)
const deletingItem = ref(null)
const deletingLoading = ref(false)

async function fetchCursos() {
  loading.value = true
  try {
    cursos.value = await cursoService.list()
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao carregar cursos.'))
  } finally {
    loading.value = false
  }
}

onMounted(fetchCursos)

const filteredCursos = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return cursos.value
  return cursos.value.filter(
    (c) =>
      c.nome.toLowerCase().includes(q) ||
      c.sigla.toLowerCase().includes(q) ||
      c.codigo.toLowerCase().includes(q)
  )
})

function openCreate() {
  editingId.value = null
  form.nome = ''
  form.sigla = ''
  form.codigo = ''
  modalOpen.value = true
}

function openEdit(item) {
  editingId.value = item.id
  form.nome = item.nome
  form.sigla = item.sigla
  form.codigo = item.codigo
  modalOpen.value = true
}

async function handleSubmit() {
  submitting.value = true
  try {
    const payload = { nome: form.nome, sigla: form.sigla, codigo: form.codigo }
    if (editingId.value) {
      await cursoService.update(editingId.value, payload)
      toast.success('Curso atualizado com sucesso!')
    } else {
      await cursoService.create(payload)
      toast.success('Curso cadastrado com sucesso!')
    }
    modalOpen.value = false
    await Promise.all([fetchCursos(), loadAllCatalogs(true)])
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao salvar curso.'))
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
    await cursoService.remove(deletingItem.value.id)
    toast.success('Curso removido com sucesso.')
    deleteOpen.value = false
    await Promise.all([fetchCursos(), loadAllCatalogs(true)])
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao excluir curso.'))
  } finally {
    deletingLoading.value = false
  }
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-header__title">Cursos</h1>
        <p class="page-header__subtitle">Gerencie os cursos de graduação e seus códigos institucionais</p>
      </div>
      <button class="btn btn-primary" @click="openCreate">
        <Plus :size="17" />
        <span>Novo Curso</span>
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
            placeholder="Buscar por nome, sigla ou código..."
          />
        </div>
      </div>

      <LoadingSpinner v-if="loading" text="Carregando cursos..." />

      <EmptyState
        v-else-if="filteredCursos.length === 0"
        title="Nenhum curso encontrado"
        description="Tente alterar a busca ou cadastre um novo curso."
      />

      <div v-else class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Sigla</th>
              <th>Código</th>
              <th style="text-align: right">Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="curso in filteredCursos" :key="curso.id">
              <td><strong>{{ curso.nome }}</strong></td>
              <td><span class="pill pill--primary">{{ curso.sigla }}</span></td>
              <td><span class="pill pill--neutral">{{ curso.codigo }}</span></td>
              <td style="text-align: right">
                <div class="actions-cell">
                  <button class="btn-icon btn-icon--primary" title="Editar" @click="openEdit(curso)">
                    <Pencil :size="16" />
                  </button>
                  <button class="btn-icon btn-icon--danger" title="Excluir" @click="askDelete(curso)">
                    <Trash2 :size="16" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="!loading && filteredCursos.length > 0" class="table-footer">
        <span>Total: <strong>{{ filteredCursos.length }}</strong> curso(s)</span>
      </div>
    </div>

    <BaseModal
      :open="modalOpen"
      :title="editingId ? 'Editar Curso' : 'Novo Curso'"
      size="sm"
      @close="modalOpen = false"
    >
      <form id="curso-form" class="form-grid" @submit.prevent="handleSubmit">
        <div class="form-group form-group--full">
          <label class="form-label">Nome do Curso <span class="required">*</span></label>
          <input v-model="form.nome" type="text" class="form-control" required />
        </div>
        <div class="form-group">
          <label class="form-label">Sigla <span class="required">*</span></label>
          <input v-model="form.sigla" type="text" maxlength="10" class="form-control" placeholder="Ex.: BCC" required />
        </div>
        <div class="form-group">
          <label class="form-label">Código <span class="required">*</span></label>
          <input v-model="form.codigo" type="text" maxlength="50" class="form-control" placeholder="Ex.: G010" required />
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-secondary" @click="modalOpen = false">Cancelar</button>
        <button type="submit" form="curso-form" class="btn btn-primary" :disabled="submitting">
          {{ submitting ? 'Salvando...' : 'Salvar' }}
        </button>
      </template>
    </BaseModal>

    <ConfirmDialog
      :open="deleteOpen"
      title="Excluir Curso"
      :message="`Deseja excluir o curso &quot;${deletingItem?.nome || ''}&quot;? Atenção: alunos e TCCs vinculados serão removidos.`"
      :loading="deletingLoading"
      @cancel="deleteOpen = false"
      @confirm="confirmDelete"
    />
  </div>
</template>
