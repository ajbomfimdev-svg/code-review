import type { SupabaseClient } from '@supabase/supabase-js'
import type { AnalysisDetail, AnalysisSummary, Finding, ReportArtifact, RunEvent, WorkspaceMetric } from '~/types/qa'

export interface QaWorkspaceSnapshot {
  metrics: WorkspaceMetric[]
  analyses: AnalysisDetail[]
  reports: ReportArtifact[]
}

type Row = Record<string, unknown>

const targetTypes: AnalysisSummary['targetType'][] = ['website', 'webapp', 'ecommerce', 'mobile-app', 'repository']
const reviewTypes: AnalysisSummary['reviewType'][] = ['ui-ux', 'functional', 'security', 'full-stack']
const statuses: AnalysisSummary['status'][] = ['queued', 'running', 'completed', 'failed']
const reportFormats: ReportArtifact['format'][] = ['html', 'markdown', 'json', 'pdf']

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function asTextArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string' && item.length > 0)
  }

  if (typeof value === 'string' && value.length > 0) {
    return value.split(',').map((item) => item.trim()).filter(Boolean)
  }

  return []
}

function pickEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && allowed.includes(value as T) ? (value as T) : fallback
}

function formatClock(value: unknown): string {
  const isoValue = asString(value)

  if (!isoValue) {
    return '--:--'
  }

  const date = new Date(isoValue)

  if (Number.isNaN(date.getTime())) {
    return isoValue.slice(0, 5) || '--:--'
  }

  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function formatRelative(value: unknown): string {
  const isoValue = asString(value)

  if (!isoValue) {
    return 'agora'
  }

  const date = new Date(isoValue)

  if (Number.isNaN(date.getTime())) {
    return isoValue
  }

  const diffInMinutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60000))

  if (diffInMinutes < 1) {
    return 'agora'
  }

  if (diffInMinutes < 60) {
    return `ha ${diffInMinutes} min`
  }

  const diffInHours = Math.round(diffInMinutes / 60)

  if (diffInHours < 24) {
    return `ha ${diffInHours} h`
  }

  const diffInDays = Math.round(diffInHours / 24)
  return diffInDays === 1 ? 'ontem' : `ha ${diffInDays} dias`
}

function buildMetrics(analyses: AnalysisDetail[]): WorkspaceMetric[] {
  const activeCount = analyses.filter((item) => item.status === 'running' || item.status === 'queued').length
  const scoredRuns = analyses.filter((item) => item.score > 0)
  const averageScore = scoredRuns.length
    ? Math.round(scoredRuns.reduce((total, item) => total + item.score, 0) / scoredRuns.length)
    : 0
  const criticalRisks = analyses.flatMap((item) => item.findings).filter((item) => item.severity === 'high').length
  const liveRuns = analyses.filter((item) => item.status === 'running').length

  return [
    {
      label: 'Analises ativas',
      value: String(activeCount).padStart(2, '0'),
      delta: liveRuns ? `${liveRuns} em execucao agora` : 'fila sob controle',
      tone: 'brand',
    },
    {
      label: 'Score medio',
      value: averageScore ? `${averageScore}/100` : '--/100',
      delta: scoredRuns.length ? `${scoredRuns.length} runs com score` : 'aguardando primeira execucao',
      tone: 'accent',
    },
    {
      label: 'Riscos criticos',
      value: String(criticalRisks).padStart(2, '0'),
      delta: criticalRisks ? `${criticalRisks} exigem atencao imediata` : 'nenhum risco critico aberto',
      tone: 'warning',
    },
  ]
}

function mapTimeline(rows: Row[]): RunEvent[] {
  return rows
    .sort((left, right) => {
      const leftPosition = asNumber(left.position, Number.MAX_SAFE_INTEGER)
      const rightPosition = asNumber(right.position, Number.MAX_SAFE_INTEGER)

      if (leftPosition !== rightPosition) {
        return leftPosition - rightPosition
      }

      return asString(left.event_at || left.created_at).localeCompare(asString(right.event_at || right.created_at))
    })
    .map((row) => ({
      id: asString(row.id),
      stage: asString(row.stage, 'Stage'),
      title: asString(row.title, 'Evento publicado'),
      description: asString(row.description, 'Atualizacao recebida do runner.'),
      at: formatClock(row.event_at || row.created_at),
    }))
}

function mapFindings(rows: Row[]): Finding[] {
  return rows.map((row) => ({
    id: asString(row.id),
    title: asString(row.title, 'Finding sem titulo'),
    severity: pickEnum(row.severity, ['high', 'medium', 'low'] as const, 'medium'),
    area: asString(row.area, 'QA'),
    summary: asString(row.summary, 'Sem resumo publicado.'),
    recommendation: asString(row.recommendation, 'Definir proxima acao com o time.'),
    impact: asString(row.impact, 'Impacto nao informado.'),
  }))
}

function buildAnalysisStats(row: Row, timeline: RunEvent[], findings: Finding[]): Array<{ label: string; value: string }> {
  const flowCount = asNumber(row.flows_checked, timeline.length ? timeline.length * 2 : 0)
  const riskyPages = asNumber(row.pages_at_risk, findings.length)
  const eventCount = asNumber(row.event_count, timeline.length)
  const estimateMinutes = asNumber(row.estimate_minutes)
  const status = pickEnum(row.status, statuses, 'queued')

  return [
    { label: 'Fluxos verificados', value: flowCount ? String(flowCount) : '0' },
    { label: 'Paginas com risco', value: riskyPages ? String(riskyPages) : '0' },
    { label: 'Eventos realtime', value: eventCount ? String(eventCount) : '0' },
    {
      label: status === 'completed' ? 'Duracao' : 'Tempo restante',
      value: estimateMinutes ? `${estimateMinutes} min` : status === 'completed' ? 'Concluida' : 'Em definicao',
    },
  ]
}

function mapAnalysis(row: Row, timeline: RunEvent[], findings: Finding[]): AnalysisDetail {
  const status = pickEnum(row.status, statuses, 'queued')
  const estimateMinutes = asNumber(row.estimate_minutes)

  return {
    id: asString(row.id),
    targetName: asString(row.target_name, 'Target sem nome'),
    targetType: pickEnum(row.target_type, targetTypes, 'website'),
    status,
    score: asNumber(row.score),
    summary: asString(row.summary, 'Sem resumo publicado ainda.'),
    startedAt: asString(row.started_at || row.created_at, new Date().toISOString()),
    updatedAt: asString(row.updated_at || row.started_at || row.created_at, new Date().toISOString()),
    reviewType: pickEnum(row.review_type, reviewTypes, 'functional'),
    organizationName: asString(row.organization_name, 'Organizacao conectada'),
    planName: asString(row.plan_name, 'Growth QA'),
    targetUrl: asString(row.target_url, 'Sem URL principal'),
    estimate: estimateMinutes ? `${estimateMinutes} min` : status === 'completed' ? 'Concluida' : 'Em definicao',
    reviewers: asTextArray(row.reviewers),
    stats: buildAnalysisStats(row, timeline, findings),
    timeline,
    findings,
  }
}

function mapReport(row: Row): ReportArtifact {
  return {
    id: asString(row.id),
    name: asString(row.name, 'Artefato sem nome'),
    format: pickEnum(row.format, reportFormats, 'markdown'),
    updatedAt: formatRelative(row.updated_at || row.created_at),
    status: pickEnum(row.status, ['ready', 'processing'] as const, 'processing'),
  }
}

export async function loadWorkspaceSnapshot(supabase: SupabaseClient): Promise<QaWorkspaceSnapshot> {
  const { data: analysisRuns, error: analysisError } = await supabase
    .from('analysis_runs')
    .select('*')
    .order('updated_at', { ascending: false })
    .limit(24)

  if (analysisError) {
    throw analysisError
  }

  const runRows = (analysisRuns || []) as Row[]
  const runIds = runRows.map((row) => asString(row.id)).filter(Boolean)

  const [eventsResult, findingsResult, reportsResult] = await Promise.all([
    runIds.length
      ? supabase.from('run_events').select('*').in('analysis_run_id', runIds).order('event_at', { ascending: true })
      : Promise.resolve({ data: [], error: null }),
    runIds.length
      ? supabase.from('findings').select('*').in('analysis_run_id', runIds).order('created_at', { ascending: true })
      : Promise.resolve({ data: [], error: null }),
    runIds.length
      ? supabase.from('report_artifacts').select('*').in('analysis_run_id', runIds).order('updated_at', { ascending: false })
      : Promise.resolve({ data: [], error: null }),
  ])

  if (eventsResult.error) {
    throw eventsResult.error
  }

  if (findingsResult.error) {
    throw findingsResult.error
  }

  if (reportsResult.error) {
    throw reportsResult.error
  }

  const eventRows = (eventsResult.data || []) as Row[]
  const findingRows = (findingsResult.data || []) as Row[]
  const reportRows = (reportsResult.data || []) as Row[]

  const analyses = runRows.map((row) => {
    const runId = asString(row.id)
    const timeline = mapTimeline(eventRows.filter((eventRow) => asString(eventRow.analysis_run_id) === runId))
    const findings = mapFindings(findingRows.filter((findingRow) => asString(findingRow.analysis_run_id) === runId))
    return mapAnalysis(row, timeline, findings)
  })

  return {
    metrics: buildMetrics(analyses),
    analyses,
    reports: reportRows.map(mapReport),
  }
}