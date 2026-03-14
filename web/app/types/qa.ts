export interface WorkspaceMetric {
  label: string
  value: string
  delta: string
  tone: 'brand' | 'accent' | 'warning'
}

export interface AnalysisSummary {
  id: string
  targetName: string
  targetType: 'website' | 'webapp' | 'ecommerce' | 'mobile-app' | 'repository'
  status: 'queued' | 'running' | 'completed' | 'failed'
  score: number
  summary: string
  startedAt: string
  updatedAt: string
  reviewType: 'ui-ux' | 'functional' | 'security' | 'full-stack'
}

export interface RunEvent {
  id: string
  stage: string
  title: string
  description: string
  at: string
}

export interface Finding {
  id: string
  title: string
  severity: 'high' | 'medium' | 'low'
  area: string
  summary: string
  recommendation: string
  impact: string
}

export interface AnalysisDetail extends AnalysisSummary {
  organizationName: string
  planName: string
  targetUrl: string
  estimate: string
  reviewers: string[]
  stats: Array<{ label: string; value: string }>
  timeline: RunEvent[]
  findings: Finding[]
}

export interface ReportArtifact {
  id: string
  name: string
  format: 'html' | 'markdown' | 'json' | 'pdf'
  updatedAt: string
  status: 'ready' | 'processing'
}

export interface QaWorkspaceStatus {
  loading: boolean
  error: string | null
  source: 'mock' | 'supabase'
  isConfigured: boolean
  lastSyncedAt: string | null
}