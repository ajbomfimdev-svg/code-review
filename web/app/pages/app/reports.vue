<script setup lang="ts">
definePageMeta({
  layout: 'app',
})

const { reports } = useQaWorkspace()
</script>

<template>
  <section class="workspace-panel">
    <div class="page-title-row" style="margin-bottom: 18px;">
      <div>
        <div class="eyebrow">Artefatos</div>
        <h1 class="section-title" style="font-size: 2rem; margin-top: 14px;">Biblioteca de relatorios</h1>
      </div>
      <span class="avatar-chip">Storage-first</span>
    </div>

    <div class="list-stack">
      <div v-for="report in reports" :key="report.id" class="report-row">
        <div>
          <div class="label-strong">{{ report.name }}</div>
          <div class="muted">Formato {{ report.format }} • atualizado {{ report.updatedAt }}</div>
        </div>
        <div class="inline-actions">
          <span :class="report.status === 'ready' ? 'status-chip' : 'status-chip warning'">{{ report.status }}</span>
          <button class="button button-secondary" type="button">Abrir</button>
        </div>
      </div>
    </div>
  </section>
</template>