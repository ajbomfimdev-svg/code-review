<script setup lang="ts">
definePageMeta({
  layout: 'app',
})

const { reports } = useQaWorkspace()
</script>

<template>
  <section class="workspace-panel" style="max-width: 800px;">
    <h1 class="section-title section-title-xl">Relatorios</h1>
    <p class="muted card-space-top-sm">Relatorios gerados a partir das analises.</p>

    <div v-if="reports.length" class="list-stack card-space-top-lg">
      <div v-for="report in reports" :key="report.id" class="report-row">
        <div>
          <div class="label-strong">{{ report.name }}</div>
          <div class="muted">{{ report.format }} · {{ report.updatedAt }}</div>
        </div>
        <span :class="report.status === 'ready' ? 'status-chip' : 'status-chip warning'">{{ report.status === 'ready' ? 'Pronto' : 'Gerando' }}</span>
      </div>
    </div>

    <div v-else class="card-space-top-lg">
      <p class="muted">Nenhum relatorio disponivel ainda. Relatorios serao gerados automaticamente apos a conclusao das analises.</p>
    </div>
  </section>
</template>