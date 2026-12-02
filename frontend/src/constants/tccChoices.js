export const STATUS_OPTIONS = [
  { value: '0', label: 'Em Elaboração', variant: 'warning', color: '#f59e0b' },
  { value: '1', label: 'Enviado', variant: 'info', color: '#3b82f6' },
  { value: '2', label: 'Aprovado', variant: 'success', color: '#10b981' },
  { value: '3', label: 'Reprovado', variant: 'danger', color: '#ef4444' }
]

export const TIPO_OPTIONS = [
  { value: 'MONOGRAFIA', label: 'Monografia' },
  { value: 'RELATORIO_ESTAGIO', label: 'Relatório de Estágio' },
  { value: 'RELATORIO_TECNICO', label: 'Relatório Técnico' },
  { value: 'ARTIGO', label: 'Artigo' }
]

export const IDIOMA_OPTIONS = [
  { value: 'PT', label: 'Português' },
  { value: 'EN', label: 'Inglês' }
]

export const SEMESTRE_OPTIONS = [
  '2020/1',
  '2020/2',
  '2021/1',
  '2021/2',
  '2022/1',
  '2022/2',
  '2023/1',
  '2023/2',
  '2024/1',
  '2024/2',
  '2025/1',
  '2025/2',
  '2026/1'
]

export function getStatusMeta(statusCode) {
  return (
    STATUS_OPTIONS.find((item) => item.value === String(statusCode)) || {
      value: String(statusCode),
      label: 'Desconhecido',
      variant: 'neutral',
      color: '#64748b'
    }
  )
}

export function getTipoLabel(tipoCode) {
  return TIPO_OPTIONS.find((item) => item.value === tipoCode)?.label || tipoCode
}

export function getIdiomaLabel(idiomaCode) {
  return IDIOMA_OPTIONS.find((item) => item.value === idiomaCode)?.label || idiomaCode
}
