<script setup lang="ts">
definePageMeta({
  layout: 'app',
})

const route = useRoute()
const { getAnalysisById, refreshWorkspace, status } = useQaWorkspace()

const analysis = computed(() => getAnalysisById(route.params.id as string))
const analysisMissing = computed(() => !status.value.loading && !analysis.value)

onMounted(() => {
  if (!analysis.value) {
    void refreshWorkspace()
  }
})
</script>

<template>
  <div class="split-grid">
    <section v-if="analysis" class="detail-card detail-card-accent">
      <div class="page-title-row card-space-bottom-lg">
        <div>
          <div class="eyebrow">Detalhe da run</div>
          <h1 class="section-title section-title-xl card-space-top">{{ analysis.targetName }}</h1>
          <div class="section-copy card-space-top-sm">{{ analysis.summary }}</div>
        </div>
        <div class="inline-actions">
          <span class="status-chip">{{ analysis.status }}</span>
          <span class="avatar-chip">{{ analysis.planName }}</span>
        </div>
      </div>

      <div class="status-inline-note card-space-bottom">
        <span :class="status.source === 'supabase' ? 'status-chip' : 'status-chip warning'">
          {{ status.source === 'supabase' ? 'Run vinda do Supabase' : 'Run de demonstracao' }}
        </span>
        <span class="muted">{{ status.error || 'A timeline muda automaticamente quando novos eventos chegam.' }}</span>
      </div>

      <div class="kpi-grid card-space-bottom-lg">
        <div v-for="item in analysis.stats" :key="item.label" class="kpi-item">
          <div class="muted">{{ item.label }}</div>
          <div class="metric-value" style="font-size: 1.4rem;">{{ item.value }}</div>
        </div>
      </div>

      <section class="timeline-card timeline-card-accent timeline-plain-card">
        <div class="card-title card-title-md card-space-bottom">Linha do tempo</div>
        <RunTimeline :items="analysis.timeline" />
      </section>
    </section>

    <section v-else class="detail-card empty-state-card">
      <div class="eyebrow">Detalhe da run</div>
      <h1 class="section-title section-title-xl card-space-top">{{ analysisMissing ? 'Analise nao encontrada' : 'Sincronizando run' }}</h1>
      <div class="section-copy card-space-top-sm">
        {{ analysisMissing ? 'O ID solicitado nao apareceu nem no dataset de bootstrap nem no Supabase conectado.' : 'Aguardando o carregamento do workspace para resolver o ID informado.' }}
      </div>
      <div class="hero-actions">
        <button class="button button-primary" type="button" @click="refreshWorkspace">Tentar novamente</button>
        <NuxtLink to="/app" class="button button-secondary">Voltar ao dashboard</NuxtLink>
      </div>
    </section>

    <div class="list-stack">
      <section class="list-card">
        <div class="row-between card-space-bottom" style="align-items: center;">
          <div>
            <div class="card-title card-title-md">Achados</div>
            <div class="muted">Recorte publicado para backlog de produto, engenharia e QA.</div>
          </div>
          <span class="avatar-chip">{{ analysis?.findings.length || 0 }} itens</span>
        </div>
        <div class="finding-list">
          <FindingPreview v-for="finding in analysis?.findings || []" :key="finding.id" :finding="finding" />
          <div v-if="analysis && !analysis.findings.length" class="mini-panel">
            <div class="label-strong">Nenhum finding publicado ainda</div>
            <div class="muted">A run existe, mas ainda nao houve persistencia de achados nesta etapa.</div>
          </div>
        </div>
      </section>

      <section class="report-card">
        <div class="card-title card-title-md card-space-bottom">Contexto da execucao</div>
        <div class="summary-list">
          <div class="mini-panel">
            <div class="label-strong">Organizacao</div>
            <div class="muted">{{ analysis?.organizationName || 'Sem organizacao associada' }}</div>
          </div>
          <div class="mini-panel">
            <div class="label-strong">Target principal</div>
            <div class="muted">{{ analysis?.targetUrl || 'Sem target principal' }}</div>
          </div>
          <div class="mini-panel">
            <div class="label-strong">Reviewers</div>
            <div class="muted">{{ analysis?.reviewers.join(' • ') || 'Ainda nao atribuidos' }}</div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>