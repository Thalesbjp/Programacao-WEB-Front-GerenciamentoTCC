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
// Paleta da UFLA: azul para séries principais, verde como destaque.
const chartColors = computed(() =>
  isDark.value
    ? {
        text: '#94a3b8',
        strongText: '#e2e8f0',
        grid: '#1f2a44',
        surface: '#111a2e',
        primary: '#3a8fd0',
        primaryFill: 'rgba(58, 143, 208, 0.18)',
        accent: '#26b874'
      }
    : {
        text: '#475569',
        strongText: '#0f172a',
        grid: '#f1f5f9',
        surface: '#ffffff',
        primary: '#0061a0',
        primaryFill: 'rgba(0, 97, 160, 0.1)',
        accent: '#009551'
      }
)

// Quebra rótulos longos em várias linhas (o Chart.js aceita array de strings),
// evitando nomes inclinados e sobrepostos no eixo X.
function wrapLabel(text, maxChars = 14) {
  const words = String(text).split(' ')
  const lines = []
  let line = ''
  for (const word of words) {
    if (line && (line + ' ' + word).length > maxChars) {
      lines.push(line)
      line = word
    } else {
      line = line ? `${line} ${word}` : word
    }
  }
  if (line) lines.push(line)
  return lines
}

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


// Cores de reserva para status desconhecidos
const palette = ['#0061a0', '#009551', '#4f9fd6', '#64748b']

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
    labels: Object.keys(obj).map((l) => wrapLabel(l)),
    datasets: [
      {
        label: 'TCCs',
        data: Object.values(obj),
        backgroundColor: chartColors.value.primary,
        borderRadius: 8,
        maxBarThickness: 44
      }
    ]
  }
})

const tipoChartData = computed(() => {
  const obj = stats.value?.por_tipo || {}
  return {
    labels: Object.keys(obj).map((l) => wrapLabel(l)),
    datasets: [
      {
        label: 'Quantidade',
        data: Object.values(obj),
        backgroundColor: chartColors.value.primary,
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
        borderColor: chartColors.value.primary,
        backgroundColor: chartColors.value.primaryFill,
        tension: 0.35,
        fill: true,
        pointRadius: 4,
        pointBackgroundColor: chartColors.value.primary,
        pointBorderColor: chartColors.value.surface,
        pointBorderWidth: 2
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
        backgroundColor: chartColors.value.accent,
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
        backgroundColor: [chartColors.value.primary, chartColors.value.accent],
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

// Barras do ranking proporcionais ao maior item (a lista já vem ordenada)
function rankWidth(list, total) {
  const max = list[0]?.[1] || 0
  return `${max ? (total / max) * 100 : 0}%`
}

// Plugin local: escreve o percentual do idioma majoritário no centro da rosca
const doughnutCenterPlugin = {
  id: 'doughnutCenter',
  afterDraw(chart) {
    const values = chart.data.datasets[0]?.data || []
    const sum = values.reduce((acc, v) => acc + v, 0)
    const arc = chart.getDatasetMeta(0).data[0]
    if (!sum || !arc) return
    const top = values.indexOf(Math.max(...values))
    const pct = Math.round((values[top] / sum) * 100)
    const { ctx } = chart
    ctx.save()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = chartColors.value.strongText
    ctx.font = '700 28px Inter, sans-serif'
    ctx.fillText(`${pct}%`, arc.x, arc.y - 8)
    ctx.fillStyle = chartColors.value.text
    ctx.font = '500 12px Inter, sans-serif'
    ctx.fillText(String(chart.data.labels[top]), arc.x, arc.y + 16)
    ctx.restore()
  }
}

const doughnutOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '64%',
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        usePointStyle: true,
        pointStyle: 'circle',
        boxWidth: 8,
        boxHeight: 8,
        padding: 16,
        color: chartColors.value.text,
        font: { family: 'Inter', size: 12 }
      }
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
      ticks: { color: chartColors.value.text, maxRotation: 0, autoSkip: false }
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
      ticks: { color: chartColors.value.text, maxRotation: 0, autoSkipPadding: 12 }
    }
  }
}))
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-header__title">Dashboard de Estatísticas</h1>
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
          featured
        />
        <StatCard
          label="Aprovados"
          :value="totalAprovados"
          :total="totalGeral"
          hint="Taxa de aprovação"
          accent="success"
          :icon="CheckCircle2"
        />
        <StatCard
          label="Enviados"
          :value="totalEnviados"
          :total="totalGeral"
          hint="Aguardando avaliação"
          accent="info"
          :icon="Send"
        />
        <StatCard
          label="Em Elaboração"
          :value="totalElaboracao"
          :total="totalGeral"
          hint="Em andamento"
          accent="warning"
          :icon="Clock"
        />
        <StatCard
          label="Reprovados"
          :value="totalReprovados"
          :total="totalGeral"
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
          <Doughnut
            :data="idiomaChartData"
            :options="doughnutOptions"
            :plugins="[doughnutCenterPlugin]"
          />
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
                  :style="{ width: rankWidth(departamentoList, total) }"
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
                  class="rank-bar__fill rank-bar__fill--accent"
                  :style="{ width: rankWidth(unidadeList, total) }"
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
  /* Primeira coluna mais larga para o cartão em destaque (Total de TCCs) */
  grid-template-columns: minmax(0, 1.35fr) repeat(4, minmax(0, 1fr));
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
  height: 10px;
  background: var(--bg-app);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.rank-bar__fill {
  height: 100%;
  background: var(--color-primary);
  transition: width 400ms ease;
  border-radius: var(--radius-full);
}

.rank-bar__fill--accent {
  background: var(--color-accent);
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
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  /* Em telas médias, o destaque ocupa a linha inteira e os 4 cartões ficam abaixo */
  .kpi-grid > :first-child {
    grid-column: 1 / -1;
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
