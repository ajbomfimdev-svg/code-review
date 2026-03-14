<script setup lang="ts">
definePageMeta({
  layout: 'app',
})

const { status } = useQaWorkspace()

const limits = [
  { label: 'Analises por mes', value: '40 / 120', progress: 33, note: 'Capacidade saudavel para squads fixos e picos de release.' },
  { label: 'Membros ativos', value: '12 / 20', progress: 60, note: 'Seats distribuiveis entre produto, QA, design e engenharia.' },
  { label: 'Retencao de historico', value: '180 dias', progress: 100, note: 'Mantem contexto suficiente para comparativos e regressao.' },
]

const plans = [
  { name: 'Starter QA', price: 'R$ 490', detail: 'Ate 25 runs / mes', emphasis: 'good for pilots' },
  { name: 'Growth QA', price: 'R$ 1.490', detail: 'Runs recorrentes + backlog operacional', emphasis: 'plano recomendado' },
  { name: 'Scale QA', price: 'Sob consulta', detail: 'Multiplos workspaces e janelas prioritarias', emphasis: 'enterprise motion' },
]
</script>

<template>
  <div class="split-grid">
    <section class="workspace-panel">
      <div class="eyebrow">Billing</div>
      <h1 class="section-title section-title-xl card-space-top">Plano pronto para quotas e upgrades</h1>
      <p class="section-copy card-space-top-sm">
        O MVP ja reserva uma area para assinatura, limites de uso e bloqueio de features por organizacao.
      </p>

      <div class="status-inline-note card-space-top">
        <span :class="status.source === 'supabase' ? 'status-chip' : 'status-chip warning'">
          {{ status.source === 'supabase' ? 'Workspace alinhado ao backend' : 'Modo visual com quotas de referencia' }}
        </span>
        <span class="muted">Subscriptions, seats e webhooks financeiros ja tem contrato definido na migration inicial.</span>
      </div>

      <div class="billing-grid card-space-top-lg">
        <article v-for="plan in plans" :key="plan.name" class="promo-card plan-card">
          <span class="plan-badge">{{ plan.emphasis }}</span>
          <div class="card-title card-title-md card-space-top">{{ plan.name }}</div>
          <div class="hero-proof-value card-space-top-sm">{{ plan.price }}</div>
          <div class="muted">{{ plan.detail }}</div>
        </article>
      </div>

      <div class="list-stack card-space-top-lg">
        <div v-for="item in limits" :key="item.label" class="mini-panel">
          <div class="row-between" style="align-items: center; margin-bottom: 8px;">
            <div class="label-strong">{{ item.label }}</div>
            <span class="tag">{{ item.progress }}%</span>
          </div>
          <div class="muted">{{ item.value }}</div>
          <div class="progress-rail card-space-top-sm">
            <span class="progress-fill" :style="{ width: `${item.progress}%` }" />
          </div>
          <div class="muted card-space-top-sm">{{ item.note }}</div>
        </div>
      </div>
    </section>

    <section class="promo-card">
      <div class="card-title card-title-md card-space-bottom">Pr&oacute;ximos passos de integracao</div>
      <div class="summary-list">
        <div class="mini-panel">
          <div class="label-strong">1. `subscriptions`</div>
          <div class="muted">Relacionar plano, status e periodo com cada `organization_id`.</div>
        </div>
        <div class="mini-panel">
          <div class="label-strong">2. Guardas no produto</div>
          <div class="muted">Bloquear criacao de run, anexos e seats conforme limite contratado.</div>
        </div>
        <div class="mini-panel">
          <div class="label-strong">3. Eventos financeiros</div>
          <div class="muted">Server routes do Nuxt podem receber webhooks e sincronizar assinatura no Supabase.</div>
        </div>
        <div class="mini-panel">
          <div class="label-strong">4. Feature gates</div>
          <div class="muted">Uploads, prioridade de fila e historico premium podem ser liberados por claim ou plano.</div>
        </div>
      </div>
    </section>
  </div>
</template>