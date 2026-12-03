<script setup>
import { ref, reactive, watch, computed } from 'vue'
import { UploadCloud, FileText, X } from 'lucide-vue-next'
import BaseModal from '@/components/common/BaseModal.vue'
import {
  STATUS_OPTIONS,
  TIPO_OPTIONS,
  IDIOMA_OPTIONS,
  SEMESTRE_OPTIONS
} from '@/constants/tccChoices'
import { tccService } from '@/services/tccService'
import { extractApiError } from '@/services/api'
import { useToast } from '@/composables/useToast'

const props = defineProps({
  open: { type: Boolean, default: false },
  tcc: { type: Object, default: null },
  alunos: { type: Array, default: () => [] },
  professores: { type: Array, default: () => [] }
})

const emit = defineEmits(['close', 'saved'])
const toast = useToast()

const submitting = ref(false)
const fileError = ref('')
const isDragging = ref(false)
const selectedFile = ref(null)
const fileInputRef = ref(null)

const isEditing = computed(() => Boolean(props.tcc?.id))

const form = reactive({
  titulo: '',
  resumo: '',
  palavras_chave: '',
  tipo: 'MONOGRAFIA',
  idioma: 'PT',
  aluno: '',
  orientador: '',
  coorientador: '',
  presidente: '',
  primeiro_membro: '',
  segundo_membro: '',
  semestre_letivo_defesa: '2026/1',
  status: '0'
})

function resetForm() {
  form.titulo = ''
  form.resumo = ''
  form.palavras_chave = ''
  form.tipo = 'MONOGRAFIA'
  form.idioma = 'PT'
  form.aluno = ''
  form.orientador = ''
  form.coorientador = ''
  form.presidente = ''
  form.primeiro_membro = ''
  form.segundo_membro = ''
  form.semestre_letivo_defesa = '2026/1'
  form.status = '0'
  selectedFile.value = null
  fileError.value = ''
}

watch(
  () => [props.open, props.tcc],
  ([isOpen, current]) => {
    if (!isOpen) return
    if (current) {
      form.titulo = current.titulo || ''
      form.resumo = current.resumo || ''
      form.palavras_chave = current.palavras_chave || ''
      form.tipo = current.tipo || 'MONOGRAFIA'
      form.idioma = current.idioma || 'PT'
      form.aluno = current.aluno || ''
      form.orientador = current.orientador || ''
      form.coorientador = current.coorientador || ''
      form.presidente = current.presidente || ''
      form.primeiro_membro = current.primeiro_membro || ''
      form.segundo_membro = current.segundo_membro || ''
      form.semestre_letivo_defesa = current.semestre_letivo_defesa || ''
      form.status = String(current.status ?? '0')
      selectedFile.value = null
      fileError.value = ''
    } else {
      resetForm()
    }
  },
  { immediate: true }
)

// Conveniência: ao escolher orientador em um novo cadastro, preenche presidente automaticamente se vazio
watch(
  () => form.orientador,
  (newOrientador) => {
    if (!isEditing.value && newOrientador && !form.presidente) {
      form.presidente = newOrientador
    }
  }
)

function validateAndSetFile(file) {
  fileError.value = ''
  if (!file) return
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  if (!isPdf) {
    fileError.value = 'Apenas arquivos no formato PDF (.pdf) são permitidos.'
    return
  }
  selectedFile.value = file
}

function onFileChange(event) {
  const file = event.target.files?.[0]
  validateAndSetFile(file)
}

function onDrop(event) {
  isDragging.value = false
  const file = event.dataTransfer?.files?.[0]
  validateAndSetFile(file)
}

function clearFile() {
  selectedFile.value = null
  fileError.value = ''
  if (fileInputRef.value) fileInputRef.value.value = ''
}

function formatFileSize(bytes) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

async function handleSubmit() {
  if (fileError.value) return
  submitting.value = true
  try {
    const payload = {
      ...form,
      arquivo: selectedFile.value
    }

    if (isEditing.value) {
      await tccService.update(props.tcc.id, payload)
      toast.success('TCC atualizado com sucesso!')
    } else {
      await tccService.create(payload)
      toast.success('TCC cadastrado com sucesso!')
    }

    emit('saved')
    emit('close')
  } catch (err) {
    toast.error(extractApiError(err, 'Não foi possível salvar o TCC.'))
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <BaseModal
    :open="open"
    :title="isEditing ? 'Editar TCC' : 'Cadastrar Novo TCC'"
    subtitle="Preencha os metadados do trabalho, a banca avaliadora e anexe o arquivo PDF"
    size="xl"
    @close="emit('close')"
  >
    <form id="tcc-form" class="form-grid" @submit.prevent="handleSubmit">
      <!-- Metadados do Trabalho -->
      <div class="form-section-title form-group--full">Dados do Trabalho</div>

      <div class="form-group form-group--full">
        <label class="form-label">Título <span class="required">*</span></label>
        <input
          v-model="form.titulo"
          type="text"
          class="form-control"
          placeholder="Ex.: Sistema Web para Gestão Acadêmica com Vue.js e Django"
          required
        />
      </div>

      <div class="form-group form-group--full">
        <label class="form-label">Resumo <span class="required">*</span></label>
        <textarea
          v-model="form.resumo"
          class="form-control"
          rows="3"
          placeholder="Descreva os objetivos, metodologia e resultados do trabalho..."
          required
        />
      </div>

      <div class="form-group form-group--full">
        <label class="form-label">Palavras-chave <span class="required">*</span></label>
        <input
          v-model="form.palavras_chave"
          type="text"
          class="form-control"
          placeholder="Ex.: vue.js, django rest, engenharia de software"
          required
        />
        <span class="form-hint">Separe as palavras-chave por vírgula.</span>
      </div>

      <div class="form-group">
        <label class="form-label">Tipo de Trabalho <span class="required">*</span></label>
        <select v-model="form.tipo" class="form-control" required>
          <option v-for="opt in TIPO_OPTIONS" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Idioma <span class="required">*</span></label>
        <select v-model="form.idioma" class="form-control" required>
          <option v-for="opt in IDIOMA_OPTIONS" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Semestre Letivo de Defesa</label>
        <select v-model="form.semestre_letivo_defesa" class="form-control">
          <option value="">Não definido</option>
          <option v-for="sem in SEMESTRE_OPTIONS" :key="sem" :value="sem">
            {{ sem }}
          </option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Status <span class="required">*</span></label>
        <select v-model="form.status" class="form-control" required>
          <option v-for="opt in STATUS_OPTIONS" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>

      <!-- Autoria e Orientação -->
      <div class="form-section-title form-group--full">Autoria e Orientação</div>

      <div class="form-group form-group--full">
        <label class="form-label">Aluno (Autor) <span class="required">*</span></label>
        <select v-model="form.aluno" class="form-control" required>
          <option value="" disabled>Selecione o aluno...</option>
          <option v-for="a in alunos" :key="a.id" :value="a.id">
            {{ a.nome }} ({{ a.matricula }})
          </option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Orientador <span class="required">*</span></label>
        <select v-model="form.orientador" class="form-control" required>
          <option value="" disabled>Selecione o orientador...</option>
          <option v-for="p in professores" :key="p.id" :value="p.id">
            {{ p.nome }}
          </option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Coorientador (Opcional)</label>
        <select v-model="form.coorientador" class="form-control">
          <option value="">Nenhum</option>
          <option v-for="p in professores" :key="p.id" :value="p.id">
            {{ p.nome }}
          </option>
        </select>
      </div>

      <!-- Banca Avaliadora -->
      <div class="form-section-title form-group--full">Banca Avaliadora</div>

      <div class="form-group">
        <label class="form-label">Presidente da Banca <span class="required">*</span></label>
        <select v-model="form.presidente" class="form-control" required>
          <option value="" disabled>Selecione o presidente...</option>
          <option v-for="p in professores" :key="p.id" :value="p.id">
            {{ p.nome }}
          </option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">1º Membro da Banca <span class="required">*</span></label>
        <select v-model="form.primeiro_membro" class="form-control" required>
          <option value="" disabled>Selecione o 1º membro...</option>
          <option v-for="p in professores" :key="p.id" :value="p.id">
            {{ p.nome }}
          </option>
        </select>
      </div>

      <div class="form-group form-group--full">
        <label class="form-label">2º Membro da Banca <span class="required">*</span></label>
        <select v-model="form.segundo_membro" class="form-control" required>
          <option value="" disabled>Selecione o 2º membro...</option>
          <option v-for="p in professores" :key="p.id" :value="p.id">
            {{ p.nome }}
          </option>
        </select>
      </div>

      <!-- Upload de PDF -->
      <div class="form-section-title form-group--full">Arquivo do Trabalho (PDF)</div>

      <div class="form-group form-group--full">
        <div
          :class="['dropzone', { 'dropzone--active': isDragging }]"
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="onDrop"
          @click="fileInputRef?.click()"
        >
          <input
            ref="fileInputRef"
            type="file"
            accept="application/pdf,.pdf"
            class="dropzone__input"
            @change="onFileChange"
          />
          <UploadCloud :size="28" class="dropzone__icon" />
          <p class="dropzone__text">
            <strong>Clique para selecionar</strong> ou arraste o arquivo PDF aqui
          </p>
          <span class="dropzone__hint">Formato aceito: .pdf (enviado via FormData)</span>
        </div>

        <p v-if="fileError" class="form-error">{{ fileError }}</p>

        <div v-if="selectedFile" class="file-chip">
          <FileText :size="16" />
          <span class="file-chip__name">{{ selectedFile.name }}</span>
          <span class="file-chip__size">{{ formatFileSize(selectedFile.size) }}</span>
          <button type="button" class="btn-icon" @click="clearFile">
            <X :size="15" />
          </button>
        </div>

        <div v-else-if="isEditing && tcc?.arquivo" class="existing-file">
          <span>Arquivo atual anexado:</span>
          <a :href="tcc.arquivo" target="_blank" rel="noopener noreferrer" class="existing-file__link">
            Visualizar PDF atual
          </a>
        </div>
      </div>
    </form>

    <template #footer>
      <button type="button" class="btn btn-secondary" :disabled="submitting" @click="emit('close')">
        Cancelar
      </button>
      <button type="submit" form="tcc-form" class="btn btn-primary" :disabled="submitting">
        {{ submitting ? 'Salvando...' : isEditing ? 'Salvar Alterações' : 'Cadastrar TCC' }}
      </button>
    </template>
  </BaseModal>
</template>

<style scoped>
.form-section-title {
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--color-primary-text);
  padding-top: 8px;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 6px;
}

.dropzone {
  border: 2px dashed var(--border-strong);
  border-radius: var(--radius-md);
  padding: 24px 16px;
  text-align: center;
  cursor: pointer;
  background: var(--bg-app);
  transition: all var(--transition-fast);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.dropzone:hover,
.dropzone--active {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
}

.dropzone__input {
  display: none;
}

.dropzone__icon {
  color: var(--color-primary-text);
}

.dropzone__text {
  font-size: 0.875rem;
  color: var(--text-primary);
}

.dropzone__hint {
  font-size: 0.76rem;
  color: var(--text-secondary);
}

.file-chip {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: var(--radius-md);
  background: var(--color-primary-light);
  color: var(--color-primary-text);
  font-size: 0.85rem;
}

.file-chip__name {
  font-weight: 600;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-chip__size {
  font-size: 0.78rem;
  opacity: 0.85;
}

.existing-file {
  margin-top: 8px;
  font-size: 0.82rem;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 8px;
}

.existing-file__link {
  color: var(--color-primary-text);
  font-weight: 600;
  text-decoration: underline;
}
</style>
