import type { AnalysisDetail, AnalysisSummary, QaWorkspaceStatus } from '~/types/qa'
import { mockAnalyses, mockMetrics, mockReports } from '~/lib/qaWorkspaceMock'
import { loadWorkspaceSnapshot } from '~/lib/qaWorkspaceSupabase'

interface QaWorkspaceState {
  metrics: typeof mockMetrics
  analyses: AnalysisDetail[]
  reports: typeof mockReports
  status: QaWorkspaceStatus
}

function defaultState(): QaWorkspaceState {
  return {
    metrics: mockMetrics,
    analyses: mockAnalyses,
    reports: mockReports,
    status: {
      loading: false,
      error: null,
      source: 'mock',
      isConfigured: false,
      lastSyncedAt: null,
    },
  }
}

export function useQaWorkspace() {
  const supabase = useSupabaseBrowser()
  const state = useState<QaWorkspaceState>('qa-workspace-state', defaultState)
  const initialized = useState('qa-workspace-initialized', () => false)
  const realtimeAttached = useState('qa-workspace-realtime-attached', () => false)

  const applyMockState = (error: string | null = null) => {
    state.value = {
      metrics: mockMetrics,
      analyses: mockAnalyses,
      reports: mockReports,
      status: {
        loading: false,
        error,
        source: 'mock',
        isConfigured: Boolean(supabase.value),
        lastSyncedAt: new Date().toISOString(),
      },
    }
  }

  const refreshWorkspace = async () => {
    state.value.status = {
      ...state.value.status,
      loading: true,
      isConfigured: Boolean(supabase.value),
    }

    if (!supabase.value) {
      applyMockState(null)
      return
    }

    try {
      const snapshot = await loadWorkspaceSnapshot(supabase.value)

      if (!snapshot.analyses.length) {
        applyMockState('Supabase conectado, mas ainda sem runs publicadas. Mostrando dados de demonstracao.')
        return
      }

      state.value = {
        metrics: snapshot.metrics,
        analyses: snapshot.analyses,
        reports: snapshot.reports.length ? snapshot.reports : mockReports,
        status: {
          loading: false,
          error: null,
          source: 'supabase',
          isConfigured: true,
          lastSyncedAt: new Date().toISOString(),
        },
      }
    }
    catch (error) {
      const message = error instanceof Error ? error.message : 'Falha ao carregar workspace do Supabase.'
      applyMockState(message)
    }
  }

  if (!initialized.value) {
    initialized.value = true
    void refreshWorkspace()
  }

  // Re-fetch on client hydration when SSR fell back to mock but Supabase is now available
  if (import.meta.client && supabase.value && state.value.status.source === 'mock') {
    void refreshWorkspace()
  }

  if (import.meta.client && supabase.value && !realtimeAttached.value) {
    realtimeAttached.value = true

    supabase.value
      .channel('qa-workspace-stream')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'analysis_runs' }, () => void refreshWorkspace())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'run_events' }, () => void refreshWorkspace())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'findings' }, () => void refreshWorkspace())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'report_artifacts' }, () => void refreshWorkspace())
      .subscribe()
  }

  const metrics = computed(() => state.value.metrics)
  const analyses = computed(() => state.value.analyses)
  const reports = computed(() => state.value.reports)
  const status = computed(() => state.value.status)
  const analysisList = computed<AnalysisSummary[]>(() => analyses.value)
  const activeAnalysis = computed(() => analyses.value.find((item) => item.status === 'running') || analyses.value[0])
  const recentFindings = computed(() => activeAnalysis.value?.findings.slice(0, 3) || [])
  const getAnalysisById = (id: string) => analyses.value.find((item) => item.id === id)

  return {
    status,
    metrics,
    analyses,
    analysisList,
    activeAnalysis,
    recentFindings,
    reports,
    refreshWorkspace,
    getAnalysisById,
  }
}