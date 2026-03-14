<script setup lang="ts">
definePageMeta({
  layout: 'app',
})

const { metrics, analysisList, activeAnalysis, recentFindings, reports } = useQaWorkspace()

const queueSummary = computed(() => ({
  running: analysisList.value.filter((item) => item.status === 'running').length,
  queued: analysisList.value.filter((item) => item.status === 'queued').length,
  completed: analysisList.value.filter((item) => item.status === 'completed').length,
}))

const highPriorityFindings = computed(() => recentFindings.value.filter((item) => item.severity === 'high'))
</script>

<template>
  <div class="workspace-grid">
    <section class="workspace-panel">
      <div class="page-title-row card-space-bottom-lg">
        <div>
          <div class="eyebrow">Workspace overview</div>
          <h1 class="section-title section-title-xl card-space-top">Operacao QA para produto digital</h1>
          <div class="section-copy card-space-top-sm">Visao executiva da fila, da run mais sensivel e dos pontos que exigem decisao do time agora.</div>
        </div>
        <NuxtLink to="/app/analyses/new" class="button button-primary">Nova analise</NuxtLink>
      </div>

      <section class="workspace-hero-panel card-space-bottom-lg">
        <div>
          <div class="spotlight-label">Run principal</div>
          <div class="spotlight-title">{{ activeAnalysis.targetName }}</div>
          <div class="spotlight-copy">{{ activeAnalysis.summary }}</div>

          <div class="inline-stats card-space-top">
            <span class="tag">{{ activeAnalysis.reviewType }}</span>
            <span class="tag">{{ activeAnalysis.targetType }}</span>
            <span class="tag">{{ activeAnalysis.estimate }}</span>
          </div>
        </div>

        <div class="workspace-hero-score">
          <div class="score-orb score-orb-compact">
            <span class="score-orb-value">{{ activeAnalysis.score }}</span>
            <span class="score-orb-label">score</span>
          </div>
          <span class="status-chip">{{ activeAnalysis.status }}</span>
        </div>
      </section>

      <div class="metrics-grid">
        <MetricCard v-for="metric in metrics" :key="metric.label" :metric="metric" />
      </div>

      <div class="list-card card-space-top-lg">
        <div class="row-between card-space-bottom" style="align-items: center;">
          <div>
            <div class="card-title card-title-lg">Runs recentes</div>
            <div class="muted">Historico da organizacao com score e proximo passo.</div>
          </div>
          <div class="inline-actions">
            <span class="mini-chip">{{ queueSummary.running }} em execucao</span>
            <span class="mini-chip">{{ queueSummary.queued }} na fila</span>
            <span class="mini-chip">{{ queueSummary.completed }} concluidas</span>
          </div>
        </div>

        <div class="list-stack">
          <AnalysisCard v-for="analysis in analysisList" :key="analysis.id" :analysis="analysis" />
        </div>
      </div>
    </section>

    <div class="list-stack">
      <section class="timeline-card timeline-card-accent">
        <div class="row-between card-space-bottom" style="align-items: center;">
          <div>
            <div class="card-title card-title-md">Run em destaque</div>
            <div class="muted">{{ activeAnalysis.targetName }} • {{ activeAnalysis.estimate }}</div>
          </div>
          <span class="status-chip">{{ activeAnalysis.status }}</span>
        </div>

        <RunTimeline :items="activeAnalysis.timeline" />
      </section>

      <section class="list-card">
        <div class="row-between card-space-bottom" style="align-items: center;">
          <div>
            <div class="card-title card-title-md">Achados prioritarios</div>
            <div class="muted">Recorte inicial para backlog do time.</div>
          </div>
          <NuxtLink :to="`/app/analyses/${activeAnalysis.id}`" class="button button-secondary">Ver detalhe</NuxtLink>
        </div>

        <div class="finding-list">
          <FindingPreview v-for="finding in recentFindings" :key="finding.id" :finding="finding" />
        </div>
      </section>

      <section class="report-card report-card-ops">
        <div class="row-between card-space-bottom" style="align-items: center;">
          <div>
            <div class="card-title card-title-md">Ops pulse</div>
            <div class="muted">Sinais imediatos para priorizacao de release.</div>
          </div>
          <span class="avatar-chip">{{ highPriorityFindings.length }} criticos</span>
        </div>

        <div class="summary-list">
          <div class="mini-panel">
            <div class="label-strong">Reviewers ativos</div>
            <div class="muted">{{ activeAnalysis.reviewers.join(' • ') }}</div>
          </div>
          <div class="mini-panel">
            <div class="label-strong">Target atual</div>
            <div class="muted">{{ activeAnalysis.targetUrl }}</div>
          </div>
          <div class="mini-panel">
            <div class="label-strong">Atencao do time</div>
            <div class="muted">{{ highPriorityFindings[0]?.title || 'Nenhum hotfix aberto nesta etapa.' }}</div>
          </div>
        </div>
      </section>

      <section class="report-card">
        <div class="card-title card-title-md card-space-bottom">Artefatos exportaveis</div>
        <div class="list-stack">
          <div v-for="report in reports" :key="report.id" class="report-row">
            <div>
              <div class="label-strong">{{ report.name }}</div>
              <div class="muted">Atualizado {{ report.updatedAt }}</div>
            </div>
            <span :class="report.status === 'ready' ? 'status-chip' : 'status-chip warning'">{{ report.status }}</span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>