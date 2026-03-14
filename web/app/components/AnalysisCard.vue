<script setup lang="ts">
import type { AnalysisSummary } from '~/types/qa'

const props = defineProps<{
  analysis: AnalysisSummary
}>()

const statusClass = computed(() => {
  if (props.analysis.status === 'failed') return 'status-chip danger'
  if (props.analysis.status === 'queued') return 'status-chip warning'
  return 'status-chip'
})

const statusLabel = computed(() => {
  if (props.analysis.status === 'running') return 'Em execucao'
  if (props.analysis.status === 'completed') return 'Concluida'
  if (props.analysis.status === 'queued') return 'Na fila'
  return 'Falhou'
})
</script>

<template>
  <article class="analysis-row">
    <div>
      <div class="row-between" style="margin-bottom: 8px;">
        <div>
          <div class="card-title" style="font-size: 1.1rem; margin-bottom: 6px;">{{ analysis.targetName }}</div>
          <div class="muted">{{ analysis.summary }}</div>
        </div>
      </div>

      <div class="inline-stats">
        <span class="tag">{{ analysis.targetType }}</span>
        <span class="tag">{{ analysis.reviewType }}</span>
        <span class="tag">Atualizado {{ analysis.updatedAt.slice(11, 16) }}</span>
      </div>
    </div>

    <div style="display: grid; gap: 12px; justify-items: end; min-width: 140px;">
      <span :class="statusClass">{{ statusLabel }}</span>
      <div style="text-align: right;">
        <div class="muted">Score</div>
        <div class="metric-value" style="font-size: 1.5rem;">{{ analysis.score || '--' }}</div>
      </div>
      <NuxtLink :to="`/app/analyses/${analysis.id}`" class="button button-secondary">Abrir run</NuxtLink>
    </div>
  </article>
</template>