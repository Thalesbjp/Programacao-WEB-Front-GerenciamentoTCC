<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { Search, Plus, Pencil, Trash2 } from 'lucide-vue-next'
import { alunoService } from '@/services/academicService'
import { extractApiError } from '@/services/api'
import { useCatalogs } from '@/composables/useCatalogs'
import { useDebounce } from '@/composables/useDebounce'
import { useToast } from '@/composables/useToast'
import BaseModal from '@/components/common/BaseModal.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const toast = useToast()
const { cursos, cursosMap, loadAllCatalogs } = useCatalogs()

const alunos = ref([])
const loading = ref(true)
const searchQuery = ref('')
const debouncedSearch = useDebounce(searchQuery, 350)
const cursoFilter = ref('')

const modalOpen = ref(false)
const submitting = ref(false)
const editingId = ref(null)
const form = reactive({ nome: '', matricula: '', curso: '' })

// Regra: matrícula com exatamente 8 dígitos numéricos (padrão das já cadastradas, ex.: 20231000)
const MATRICULA_REGEX = /^\d{8}$/
const matriculaTouched = ref(false)
const matriculaError = computed(() => {
  if (!form.matricula) return 'Informe a matrícula.'
  if (!MATRICULA_REGEX.test(form.matricula)) {
    return `A matrícula deve ter exatamente 8 dígitos (atual: ${form.matricula.length}).`
  }
  return ''
})
const showMatriculaError = computed(() => matriculaTouched.value && Boolean(matriculaError.value))

// Aceita só números e no máximo 8 caracteres enquanto o usuário digita ou cola
function onMatriculaInput(event) {
  const cleaned = event.target.value.replace(/\D/g, '').slice(0, 8)
  form.matricula = cleaned
  event.target.value = cleaned
}

const deleteOpen = ref(false)
const deletingItem = ref(null)
const deletingLoading = ref(false)

async function fetchAlunos() {
  loading.value = true
  try {
    alunos.value = await alunoService.list(debouncedSearch.value)
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao carregar alunos.'))
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await Promise.all([loadAllCatalogs(), fetchAlunos()])
})

watch(debouncedSearch, fetchAlunos)

const filteredAlunos = computed(() => {
  if (!cursoFilter.value) return alunos.value
  return alunos.value.filter((a) => String(a.curso) === String(cursoFilter.value))
})

function openCreate() {
  editingId.value = null
  form.nome = ''
  form.matricula = ''
  form.curso = cursos.value[0]?.id || ''
  matriculaTouched.value = false
  modalOpen.value = true
}

function openEdit(item) {
  editingId.value = item.id
  form.nome = item.nome
  form.matricula = item.matricula
  form.curso = item.curso
  // Na edição, já mostra o erro se o registro antigo estiver fora do padrão
  matriculaTouched.value = Boolean(matriculaError.value)
  modalOpen.value = true
}

async function handleSubmit() {
  matriculaTouched.value = true
  if (matriculaError.value) return
  submitting.value = true
  try {
    const payload = { nome: form.nome, matricula: form.matricula, curso: form.curso }
    if (editingId.value) {
      await alunoService.update(editingId.value, payload)
      toast.success('Aluno atualizado com sucesso!')
    } else {
      await alunoService.create(payload)
      toast.success('Aluno cadastrado com sucesso!')
    }
    modalOpen.value = false
    await Promise.all([fetchAlunos(), loadAllCatalogs(true)])
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao salvar aluno.'))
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
    await alunoService.remove(deletingItem.value.id)
    toast.success('Aluno removido com sucesso.')
    deleteOpen.value = false
    await Promise.all([fetchAlunos(), loadAllCatalogs(true)])
  } catch (err) {
    toast.error(extractApiError(err, 'Erro ao excluir aluno.'))
  } finally {
    deletingLoading.value = false
  }
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-header__title">Alunos</h1>
        <p class="page-header__subtitle">Pesquise por nome ou matrícula e gerencie os discentes</p>
      </div>
      <button class="btn btn-primary" @click="openCreate">
        <Plus :size="17" />
        <span>Novo Aluno</span>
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
            placeholder="Buscar por nome ou matrícula..."
          />
        </div>

        <select v-model="cursoFilter" class="filter-select" aria-label="Filtrar por curso">
          <option value="">Todos os cursos</option>
          <option v-for="c in cursos" :key="c.id" :value="c.id">
            {{ c.sigla }} — {{ c.nome }}
          </option>
        </select>
      </div>

      <LoadingSpinner v-if="loading" text="Carregando alunos..." />

      <EmptyState
        v-else-if="filteredAlunos.length === 0"
        title="Nenhum aluno encontrado"
        description="Tente alterar a busca ou cadastre um novo aluno."
      />

      <div v-else class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Matrícula</th>
              <th>Curso</th>
              <th style="text-align: right">Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="aluno in filteredAlunos" :key="aluno.id">
              <td><strong>{{ aluno.nome }}</strong></td>
              <td><span class="pill pill--neutral">{{ aluno.matricula }}</span></td>
              <td>
                {{ cursosMap[aluno.curso] ? `${cursosMap[aluno.curso].nome} (${cursosMap[aluno.curso].sigla})` : `#${aluno.curso}` }}
              </td>
              <td style="text-align: right">
                <div class="actions-cell">
                  <button class="btn-icon btn-icon--primary" title="Editar" @click="openEdit(aluno)">
                    <Pencil :size="16" />
                  </button>
                  <button class="btn-icon btn-icon--danger" title="Excluir" @click="askDelete(aluno)">
                    <Trash2 :size="16" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="!loading && filteredAlunos.length > 0" class="table-footer">
        <span>Total: <strong>{{ filteredAlunos.length }}</strong> aluno(s)</span>
      </div>
    </div>

    <BaseModal
      :open="modalOpen"
      :title="editingId ? 'Editar Aluno' : 'Novo Aluno'"
      size="sm"
      @close="modalOpen = false"
    >
      <form id="aluno-form" class="form-grid" @submit.prevent="handleSubmit">
        <div class="form-group form-group--full">
          <label class="form-label">Nome Completo <span class="required">*</span></label>
          <input v-model="form.nome" type="text" class="form-control" required />
        </div>
        <div class="form-group form-group--full">
          <label for="aluno-matricula" class="form-label">Matrícula <span class="required">*</span></label>
          <input
            id="aluno-matricula"
            :value="form.matricula"
            type="text"
            inputmode="numeric"
            autocomplete="off"
            maxlength="8"
            :class="['form-control', { 'form-control--invalid': showMatriculaError }]"
            placeholder="Ex.: 20261001"
            :aria-invalid="showMatriculaError"
            aria-describedby="aluno-matricula-msg"
            @input="onMatriculaInput"
            @blur="matriculaTouched = true"
          />
          <span v-if="showMatriculaError" id="aluno-matricula-msg" class="form-error">
            {{ matriculaError }}
          </span>
          <span v-else id="aluno-matricula-msg" class="form-hint">
            8 dígitos numéricos ({{ form.matricula.length }}/8)
          </span>
        </div>
        <div class="form-group form-group--full">
          <label class="form-label">Curso <span class="required">*</span></label>
          <select v-model="form.curso" class="form-control" required>
            <option value="" disabled>Selecione o curso...</option>
            <option v-for="c in cursos" :key="c.id" :value="c.id">
              {{ c.nome }} ({{ c.sigla }})
            </option>
          </select>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-secondary" @click="modalOpen = false">Cancelar</button>
        <button type="submit" form="aluno-form" class="btn btn-primary" :disabled="submitting">
          {{ submitting ? 'Salvando...' : 'Salvar' }}
        </button>
      </template>
    </BaseModal>

    <ConfirmDialog
      :open="deleteOpen"
      title="Excluir Aluno"
      :message="`Deseja excluir o aluno &quot;${deletingItem?.nome || ''}&quot;? Atenção: TCCs vinculados a este aluno também serão removidos.`"
      :loading="deletingLoading"
      @cancel="deleteOpen = false"
      @confirm="confirmDelete"
    />
  </div>
</template>
