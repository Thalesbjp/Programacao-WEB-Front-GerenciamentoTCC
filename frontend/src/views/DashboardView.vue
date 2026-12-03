<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  PointElement,
  LineElement,
  Filler
} from 'chart.js'
import { Doughnut, Bar, Line } from 'vue-chartjs'
import {
  FileText,
  CheckCircle2,
  Clock,
  Send,
  XCircle,
  RefreshCw,
  ArrowRight
} from 'lucide-vue-next'
import { tccService } from '@/services/tccService'
import { extractApiError } from '@/services/api'
import { useToast } from '@/composables/useToast'
import { useTheme } from '@/composables/useTheme'
import StatCard from '@/components/common/StatCard.vue'
import ChartCard from '@/components/dashboard/ChartCard.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  PointElement,
  LineElement,
  Filler
)

ChartJS.defaults.font.family = 'Inter'

// O Chart.js desenha num <canvas> e não enxerga as variáveis CSS,
// então as cores dependentes do tema ficam num computed reativo.
const { isDark } = useTheme()
const chartColors = computed(() =>
  isDark.value
    ? { text: '#94a3b8', grid: '#1f2a44', surface: '#111a2e' }
    : { text: '#475569', grid: '#f1f5f9', surface: '#ffffff' }
)

const toast = useToast()
const loading = ref(true)
const errorMessage = ref('')
const stats = ref(null)

async function fetchStats() {
  loading.value = true
  errorMessage.value = ''
  try {
    stats.value = await tccService.getEstatisticas()
  } catch (err) {
    errorMessage.value = extractApiError(err, 'Erro ao carregar estatísticas do dashboard.')
    toast.error(errorMessage.value)
  } finally {
    loading.value = false
  }
}

onMounted(fetchStats)

const totalGeral = computed(() => stats.value?.total_geral ?? 0)
const totalAprovados = computed(() => stats.value?.por_status?.['Aprovado'] ?? 0)
const totalEnviados = computed(() => stats.value?.por_status?.['Enviado'] ?? 0)
const totalElaboracao = computed(() => stats.value?.por_status?.['Em Elaboração'] ?? 0)
const totalReprovados = computed(() => stats.value?.por_status?.['Reprovado'] ?? 0)

const taxaAprovacao = computed(() => {
  if (!totalGeral.value) return '0%'
  return `${Math.round((totalAprovados.value / totalGeral.value) * 100)}% do total`
})

const palette = [
  '#4f46e5',
  '#10b981',
  '#3b82f6',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#06b6d4',
  '#ef4444'
]

const statusColorMap = {
  'Em Elaboração': '#f59e0b',
  Enviado: '#3b82f6',
  Aprovado: '#10b981',
  Reprovado: '#ef4444'
}

const statusChartData = computed(() => {
  const obj = stats.value?.por_status || {}
  const labels = Object.keys(obj)
  return {
    labels,
    datasets: [
      {
        data: Object.values(obj),
        backgroundColor: labels.map((l, i) => statusColorMap[l] || palette[i % palette.length]),
        borderWidth: 2,
        borderColor: chartColors.value.surface,
        hoverOffset: 6
      }
    ]
  }
})

const cursoChartData = computed(() => {
  const obj = stats.value?.por_curso || {}
  return {
    labels: Object.keys(obj),
    datasets: [
      {
        label: 'TCCs',
        data: Object.values(obj),
        backgroundColor: '#4f46e5',
        borderRadius: 8,
        maxBarThickness: 44
      }
    ]
  }
})

const tipoChartData = computed(() => {
  const obj = stats.value?.por_tipo || {}
  return {
    labels: Object.keys(obj),
    datasets: [
      {
        label: 'Quantidade',
        data: Object.values(obj),
        backgroundColor: ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b'],
        borderRadius: 8,
        maxBarThickness: 44
      }
    ]
  }
})

const semestreChartData = computed(() => {
  const obj = stats.value?.por_semestre || {}
  const sortedEntries = Object.entries(obj).sort(([a], [b]) => a.localeCompare(b))
  return {
    labels: sortedEntries.map(([k]) => k),
    datasets: [
      {
        label: 'Defesas / TCCs',
        data: sortedEntries.map(([, v]) => v),
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.12)',
        tension: 0.35,
        fill: true,
        pointRadius: 4,
        pointBackgroundColor: '#4f46e5'
      }
    ]
  }
})

const topOrientadoresChartData = computed(() => {
  const obj = stats.value?.por_orientador || {}
  const top10 = Object.entries(obj)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
  return {
    labels: top10.map(([k]) => k),
    datasets: [
      {
        label: 'TCCs Orientados',
        data: top10.map(([, v]) => v),
        backgroundColor: '#3b82f6',
        borderRadius: 6,
        barThickness: 18
      }
    ]
  }
})

const idiomaChartData = computed(() => {
  const obj = stats.value?.por_idioma || {}
  return {
    labels: Object.keys(obj),
    datasets: [
      {
        data: Object.values(obj),
        backgroundColor: ['#4f46e5', '#06b6d4'],
        borderWidth: 2,
        borderColor: chartColors.value.surface
      }
    ]
  }
})

const departamentoList = computed(() => {
  const obj = stats.value?.por_departamento || {}
  return Object.entries(obj).sort(([, a], [, b]) => b - a)
})

const unidadeList = computed(() => {
  const obj = stats.value?.por_unidade_academica || {}
  return Object.entries(obj).sort(([, a], [, b]) => b - a)
})

const doughnutOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '64%',
  plugins: {
    legend: {
      position: 'bottom',
      labels: { boxWidth: 12, padding: 14, color: chartColors.value.text, font: { family: 'Inter', size: 12 } }
    }
  }
}))

const barOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false }
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: { precision: 0, color: chartColors.value.text },
      grid: { color: chartColors.value.grid }
    },
    x: {
      grid: { display: false },
      ticks: { color: chartColors.value.text }
    }
  }
}))

const horizontalBarOptions = computed(() => ({
  indexAxis: 'y',
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false }
  },
  scales: {
    x: {
      beginAtZero: true,
      ticks: { precision: 0, color: chartColors.value.text },
      grid: { color: chartColors.value.grid }
    },
    y: {
      grid: { display: false },
      ticks: { color: chartColors.value.text }
    }
  }
}))

const lineOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false }
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: { precision: 0, color: chartColors.value.text },
      grid: { color: chartColors.value.grid }
    },
    x: {
      grid: { display: false },
      ticks: { color: chartColors.value.text }
    }
  }
}))
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h2 class="page-header__title">Dashboard de Estatísticas</h2>
        <p class="page-header__subtitle">
          Indicadores em tempo real consumidos de <code>/api/tccs/estatisticas/</code>
        </p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" :disabled="loading" @click="fetchStats">
          <RefreshCw :size="16" :class="{ spin: loading }" />
          <span>Atualizar</span>
        </button>
        <router-link to="/tccs" class="btn btn-primary">
          <span>Ver todos os TCCs</span>
          <ArrowRight :size="16" />
        </router-link>
      </div>
    </div>

    <div v-if="loading" class="card">
      <LoadingSpinner text="Carregando estatísticas do servidor..." />
    </div>

    <div v-else-if="errorMessage" class="card error-banner">
      <p>{{ errorMessage }}</p>
      <button class="btn btn-primary btn-sm" @click="fetchStats">Tentar novamente</button>
    </div>

    <template v-else-if="stats">
      <!-- Cards KPI -->
      <section class="kpi-grid">
        <StatCard
          label="Total de TCCs"
          :value="totalGeral"
          hint="Trabalhos cadastrados"
          accent="primary"
          :icon="FileText"
        />
        <StatCard
          label="Aprovados"
          :value="totalAprovados"
          :hint="taxaAprovacao"
          accent="success"
          :icon="CheckCircle2"
        />
        <StatCard
          label="Enviados"
          :value="totalEnviados"
          hint="Aguardando avaliação"
          accent="info"
          :icon="Send"
        />
        <StatCard
          label="Em Elaboração"
          :value="totalElaboracao"
          hint="Em andamento"
          accent="warning"
          :icon="Clock"
        />
        <StatCard
          label="Reprovados"
          :value="totalReprovados"
          hint="Necessitam revisão"
          accent="danger"
          :icon="XCircle"
        />
      </section>

      <!-- Linha 1 de gráficos -->
      <section class="charts-grid charts-grid--2">
        <ChartCard title="Distribuição por Status" subtitle="Situação atual dos trabalhos">
          <Doughnut :data="statusChartData" :options="doughnutOptions" />
        </ChartCard>

        <ChartCard title="TCCs por Curso" subtitle="Volume agrupado pelo curso do aluno">
          <Bar :data="cursoChartData" :options="barOptions" />
        </ChartCard>
      </section>

      <!-- Linha 2 de gráficos -->
      <section class="charts-grid charts-grid--2">
        <ChartCard title="Evolução por Semestre Letivo" subtitle="TCCs distribuídos por semestre de defesa">
          <Line :data="semestreChartData" :options="lineOptions" />
        </ChartCard>

        <ChartCard title="TCCs por Tipo de Trabalho" subtitle="Monografia, Artigo e Relatórios">
          <Bar :data="tipoChartData" :options="barOptions" />
        </ChartCard>
      </section>

      <!-- Linha 3 de gráficos -->
      <section class="charts-grid charts-grid--wide-left">
        <ChartCard
          title="Top 10 Orientadores"
          subtitle="Docentes com maior volume de orientações"
          height="320px"
        >
          <Bar :data="topOrientadoresChartData" :options="horizontalBarOptions" />
        </ChartCard>

        <ChartCard title="Distribuição por Idioma" subtitle="Português vs Inglês" height="320px">
          <Doughnut :data="idiomaChartData" :options="doughnutOptions" />
        </ChartCard>
      </section>

      <!-- Resumo por Departamento e Unidade Acadêmica -->
      <section class="charts-grid charts-grid--2">
        <div class="card rank-card">
          <h3 class="rank-card__title">TCCs por Departamento</h3>
          <p class="rank-card__subtitle">Baseado no departamento do orientador</p>
          <div class="rank-list">
            <div v-for="[nome, total] in departamentoList" :key="nome" class="rank-item">
              <div class="rank-item__header">
                <span>{{ nome }}</span>
                <strong>{{ total }}</strong>
              </div>
              <div class="rank-bar">
                <div
                  class="rank-bar__fill"
                  :style="{ width: `${totalGeral ? (total / totalGeral) * 100 : 0}%` }"
                />
              </div>
            </div>
          </div>
        </div>

        <div class="card rank-card">
          <h3 class="rank-card__title">TCCs por Unidade Acadêmica</h3>
          <p class="rank-card__subtitle">Baseado na unidade do departamento do orientador</p>
          <div class="rank-list">
            <div v-for="[nome, total] in unidadeList" :key="nome" class="rank-item">
              <div class="rank-item__header">
                <span>{{ nome }}</span>
                <strong>{{ total }}</strong>
              </div>
              <div class="rank-bar">
                <div
                  class="rank-bar__fill rank-bar__fill--teal"
                  :style="{ width: `${totalGeral ? (total / totalGeral) * 100 : 0}%` }"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.header-actions {
  display: flex;
  gap: 10px;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.charts-grid {
  display: grid;
  gap: 20px;
  margin-bottom: 24px;
}

.charts-grid--2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.charts-grid--wide-left {
  grid-template-columns: 1.7fr 1fr;
}

.rank-card {
  padding: 20px;
}

.rank-card__title {
  font-size: 0.96rem;
  font-weight: 700;
}

.rank-card__subtitle {
  font-size: 0.78rem;
  color: var(--text-secondary);
  margin: 2px 0 16px;
}

.rank-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.rank-item__header {
  display: flex;
  justify-content: space-between;
  font-size: 0.84rem;
  margin-bottom: 6px;
}

.rank-bar {
  height: 8px;
  background: var(--bg-app);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.rank-bar__fill {
  height: 100%;
  background: linear-gradient(90deg, #6366f1, #4f46e5);
  border-radius: var(--radius-full);
}

.rank-bar__fill--teal {
  background: linear-gradient(90deg, #10b981, #059669);
}

.error-banner {
  padding: 28px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  color: var(--color-danger-text);
}

.spin {
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 1200px) {
  .kpi-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .charts-grid--2,
  .charts-grid--wide-left {
    grid-template-columns: 1fr;
  }

  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 520px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }
}
</style>
