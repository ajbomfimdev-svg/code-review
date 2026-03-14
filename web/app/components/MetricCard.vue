<script setup lang="ts">
import type { WorkspaceMetric } from '~/types/qa'

defineProps<{
  metric: WorkspaceMetric
}>()
</script>

<template>
  <article class="metric-card">
    <div class="muted">{{ metric.label }}</div>
    <div class="metric-value">{{ metric.value }}</div>
    <div :class="['tag', metric.tone === 'warning' ? 'medium' : metric.tone === 'accent' ? 'low' : '']">
      {{ metric.delta }}
    </div>
  </article>
</template>