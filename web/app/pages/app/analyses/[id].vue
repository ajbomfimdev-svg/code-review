<script setup lang="ts">
definePageMeta({
  layout: 'app',
})

const route = useRoute()
const { getAnalysisById, refreshWorkspace, status } = useQaWorkspace()

const analysis = computed(() => getAnalysisById(route.params.id as string))
const analysisMissing = computed(() => !status.value.loading && !analysis.value)

const statusLabel = computed(() => {
  const s = analysis.value?.status
  if (s === 'running') return 'Em execucao'
  if (s === 'completed') return 'Concluida'
  if (s === 'queued') return 'Na fila'
  if (s === 'failed') return 'Falhou'
  return s
})

onMounted(() => {
  if (!analysis.value) {
    void refreshWorkspace()
  }
})
</script>

<template>
  <section class="workspace-panel" style="max-width: 900px;">
    <NuxtLink to="/app" class="muted" style="font-size: 0.85rem; display: inline-block; margin-bottom: 1rem;">&larr; Voltar</NuxtLink>

    <template v-if="analysis">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap;">
        <div>
          <h1 class="section-title section-title-xl">{{ analysis.targetName }}</h1>
          <p class="muted card-space-top-sm">{{ analysis.summary }}</p>
        </div>
        <div style="display: flex; gap: 8px; align-items: center;">
          <span class="status-chip">{{ statusLabel }}</span>
          <span v-if="analysis.score" class="tag brand" style="font-size: 1.1rem; font-weight: 700;">{{ analysis.score }}</span>
        </div>
      </div>

      <div style="display: flex; gap: 12px; flex-wrap: wrap; margin-top: 12px;">
        <span class="tag">{{ analysis.targetType }}</span>
        <span class="tag">{{ analysis.reviewType }}</span>
        <span v-if="analysis.targetUrl" class="muted" style="font-size: 0.85rem;">{{ analysis.targetUrl }}</span>
      </div>

      <div v-if="analysis.stats.length" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 16px; margin-top: 1.5rem;">
        <div v-for="item in analysis.stats" :key="item.label" class="mini-panel" style="text-align: center;">
          <div class="muted" style="font-size: 0.8rem;">{{ item.label }}</div>
          <div style="font-size: 1.3rem; font-weight: 700; color: var(--fg);">{{ item.value }}</div>
        </div>
      </div>

      <div v-if="analysis.timeline.length" class="card-space-top-lg">
        <h2 class="card-title card-title-md" style="margin-bottom: 12px;">Linha do tempo</h2>
        <RunTimeline :items="analysis.timeline" />
      </div>

      <div class="card-space-top-lg">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <h2 class="card-title card-title-md">Achados</h2>
          <span class="muted" style="font-size: 0.85rem;">{{ analysis.findings.length }} encontrados</span>
        </div>
        <div class="finding-list">
          <FindingPreview v-for="finding in analysis.findings" :key="finding.id" :finding="finding" />
          <p v-if="!analysis.findings.length" class="muted">Nenhum achado registrado ainda.</p>
        </div>
      </div>
    </template>

    <template v-else>
      <h1 class="section-title section-title-xl">{{ analysisMissing ? 'Analise nao encontrada' : 'Carregando...' }}</h1>
      <p class="muted card-space-top-sm">
        {{ analysisMissing ? 'Nao foi possivel encontrar esta analise.' : 'Aguarde enquanto os dados sao carregados.' }}
      </p>
      <div style="margin-top: 1.5rem; display: flex; gap: 8px;">
        <button class="button button-primary" type="button" @click="refreshWorkspace">Tentar novamente</button>
        <NuxtLink to="/app" class="button button-secondary">Voltar</NuxtLink>
      </div>
    </template>
  </section>
</template>