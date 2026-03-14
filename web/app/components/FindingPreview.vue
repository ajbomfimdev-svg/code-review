<script setup lang="ts">
import type { Finding } from '~/types/qa'

defineProps<{
  finding: Finding
}>()
</script>

<template>
  <article class="finding-item">
    <div class="finding-header">
      <div>
        <div class="card-title" style="font-size: 1.04rem; margin-bottom: 6px;">{{ finding.title }}</div>
        <div class="muted">{{ finding.summary }}</div>
      </div>
      <span :class="['tag', finding.severity]">{{ finding.severity }}</span>
    </div>
    <div class="finding-tags">
      <span class="tag">{{ finding.area }}</span>
      <span class="tag">{{ finding.impact }}</span>
    </div>
    <div>
      <div class="label-strong">Proxima acao</div>
      <div class="muted">{{ finding.recommendation }}</div>
    </div>
  </article>
</template>