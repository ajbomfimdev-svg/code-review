<script setup lang="ts">
definePageMeta({
  layout: 'app',
})

const { analysisList, activeAnalysis, status } = useQaWorkspace()

const queueSummary = computed(() => ({
  running: analysisList.value.filter((item) => item.status === 'running').length,
  completed: analysisList.value.filter((item) => item.status === 'completed').length,
  total: analysisList.value.length,
}))
</script>

<template>
  <div class="workspace-grid">
    <section class="workspace-panel">
      <div class="page-title-row card-space-bottom-lg">
        <div>
          <h1 class="section-title section-title-xl">Analises</h1>
          <div class="muted card-space-top-sm">{{ queueSummary.total }} analise{{ queueSummary.total !== 1 ? 's' : '' }} &middot; {{ queueSummary.running }} em execucao &middot; {{ queueSummary.completed }} concluida{{ queueSummary.completed !== 1 ? 's' : '' }}</div>
        </div>
        <NuxtLink to="/app/analyses/new" class="button button-primary">Nova analise</NuxtLink>
      </div>

      <div v-if="!analysisList.length" class="mini-panel" style="text-align: center; padding: 3rem;">
        <div class="section-title" style="font-size: 1.3rem; margin-bottom: 12px;">Nenhuma analise ainda</div>
        <div class="muted" style="margin-bottom: 1.5rem;">Crie sua primeira analise informando a URL da aplicacao ou o link do repositorio GitHub.</div>
        <NuxtLink to="/app/analyses/new" class="button button-primary">Criar primeira analise</NuxtLink>
      </div>

      <div v-else class="list-stack">
        <AnalysisCard v-for="analysis in analysisList" :key="analysis.id" :analysis="analysis" />
      </div>
    </section>

    <div v-if="activeAnalysis" class="list-stack">
      <section class="timeline-card timeline-card-accent">
        <div class="row-between card-space-bottom" style="align-items: center;">
          <div>
            <div class="card-title card-title-md">{{ activeAnalysis.targetName }}</div>
            <div class="muted">{{ activeAnalysis.reviewType }} &middot; {{ activeAnalysis.estimate }}</div>
          </div>
          <span class="status-chip">{{ activeAnalysis.status }}</span>
        </div>

        <RunTimeline :items="activeAnalysis.timeline" />
      </section>

      <section v-if="activeAnalysis.findings.length" class="list-card">
        <div class="row-between card-space-bottom" style="align-items: center;">
          <div class="card-title card-title-md">Achados recentes</div>
          <NuxtLink :to="`/app/analyses/${activeAnalysis.id}`" class="button button-secondary">Ver tudo</NuxtLink>
        </div>

        <div class="finding-list">
          <FindingPreview v-for="finding in activeAnalysis.findings.slice(0, 3)" :key="finding.id" :finding="finding" />
        </div>
      </section>
    </div>
  </div>
</template>