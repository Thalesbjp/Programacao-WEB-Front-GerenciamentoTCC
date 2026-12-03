<script setup>
import { computed } from 'vue'
import { ExternalLink, FileText, GraduationCap, Users, Calendar, Globe } from 'lucide-vue-next'
import BaseModal from '@/components/common/BaseModal.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { getTipoLabel, getIdiomaLabel } from '@/constants/tccChoices'

const props = defineProps({
  open: { type: Boolean, default: false },
  tcc: { type: Object, default: null },
  alunosMap: { type: Object, default: () => ({}) },
  cursosMap: { type: Object, default: () => ({}) },
  professoresMap: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['close', 'edit'])

const aluno = computed(() => (props.tcc ? props.alunosMap[props.tcc.aluno] : null))
const curso = computed(() => (aluno.value ? props.cursosMap[aluno.value.curso] : null))

const keywords = computed(() => {
  if (!props.tcc?.palavras_chave) return []
  return props.tcc.palavras_chave
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean)
})

function profName(id) {
  if (!id) return '—'
  return props.professoresMap[id]?.nome || `Professor #${id}`
}
</script>

<template>
  <BaseModal
    :open="open"
    title="Detalhes do TCC"
    size="lg"
    @close="emit('close')"
  >
    <div v-if="tcc" class="detail-content">
      <div class="detail-top">
        <div class="detail-badges">
          <StatusBadge :status="tcc.status" />
          <span class="pill pill--primary">
            {{ tcc.tipo_display || getTipoLabel(tcc.tipo) }}
          </span>
          <span class="pill pill--neutral">
            <Globe :size="12" />
            {{ tcc.idioma_display || getIdiomaLabel(tcc.idioma) }}
          </span>
          <span v-if="tcc.semestre_letivo_defesa" class="pill pill--neutral">
            <Calendar :size="12" />
            {{ tcc.semestre_letivo_defesa }}
          </span>
        </div>

        <h3 class="detail-title">{{ tcc.titulo }}</h3>
      </div>

      <section class="detail-section">
        <h4>Resumo</h4>
        <p class="detail-resumo">{{ tcc.resumo }}</p>
      </section>

      <section v-if="keywords.length" class="detail-section">
        <h4>Palavras-chave</h4>
        <div class="keywords-list">
          <span v-for="kw in keywords" :key="kw" class="pill pill--neutral">
            {{ kw }}
          </span>
        </div>
      </section>

      <section class="detail-grid">
        <div class="info-box">
          <div class="info-box__header">
            <GraduationCap :size="16" />
            <span>Autoria</span>
          </div>
          <dl class="info-dl">
            <div>
              <dt>Aluno</dt>
              <dd>{{ aluno ? `${aluno.nome} (${aluno.matricula})` : `Aluno #${tcc.aluno}` }}</dd>
            </div>
            <div>
              <dt>Curso</dt>
              <dd>{{ curso ? `${curso.nome} (${curso.sigla})` : '—' }}</dd>
            </div>
            <div>
              <dt>Orientador</dt>
              <dd>{{ profName(tcc.orientador) }}</dd>
            </div>
            <div>
              <dt>Coorientador</dt>
              <dd>{{ profName(tcc.coorientador) }}</dd>
            </div>
          </dl>
        </div>

        <div class="info-box">
          <div class="info-box__header">
            <Users :size="16" />
            <span>Banca Avaliadora</span>
          </div>
          <dl class="info-dl">
            <div>
              <dt>Presidente</dt>
              <dd>{{ profName(tcc.presidente) }}</dd>
            </div>
            <div>
              <dt>1º Membro</dt>
              <dd>{{ profName(tcc.primeiro_membro) }}</dd>
            </div>
            <div>
              <dt>2º Membro</dt>
              <dd>{{ profName(tcc.segundo_membro) }}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section class="detail-pdf">
        <div class="detail-pdf__info">
          <FileText :size="20" />
          <div>
            <strong>Documento PDF do Trabalho</strong>
            <p v-if="tcc.arquivo">Arquivo disponível para visualização e download.</p>
            <p v-else>Nenhum arquivo PDF foi enviado para este TCC ainda.</p>
          </div>
        </div>
        <a
          v-if="tcc.arquivo"
          :href="tcc.arquivo"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-primary btn-sm"
        >
          <span>Abrir PDF</span>
          <ExternalLink :size="14" />
        </a>
      </section>
    </div>

    <template #footer>
      <button type="button" class="btn btn-secondary" @click="emit('close')">Fechar</button>
      <button type="button" class="btn btn-primary" @click="emit('edit', tcc)">
        Editar TCC
      </button>
    </template>
  </BaseModal>
</template>

<style scoped>
.detail-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.detail-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.35;
}

.detail-section h4 {
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.detail-resumo {
  color: var(--text-secondary);
  line-height: 1.65;
  font-size: 0.9rem;
}

.keywords-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.info-box {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 16px;
  background: var(--bg-subtle);
}

.info-box__header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 0.85rem;
  color: var(--color-primary-text);
  margin-bottom: 12px;
}

.info-dl {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.info-dl dt {
  font-size: 0.74rem;
  color: var(--text-secondary);
}

.info-dl dd {
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--text-primary);
}

.detail-pdf {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-primary-border);
  background: var(--color-primary-light);
}

.detail-pdf__info {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--color-primary-text);
}

.detail-pdf__info strong {
  display: block;
  font-size: 0.88rem;
  color: var(--text-primary);
}

.detail-pdf__info p {
  font-size: 0.78rem;
  color: var(--text-secondary);
}

@media (max-width: 640px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }

  .detail-pdf {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
