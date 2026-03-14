<script setup lang="ts">
const { metrics, analyses, reports, status } = useQaWorkspace()

const heroHighlights = [
  'Briefing guiado para websites, apps, ecommerces e repositorios.',
  'Timeline em tempo real consumindo eventos do runner via Supabase Realtime.',
  'Resultados estruturados para produto, design, engenharia e growth.',
]

const featuredAnalysis = computed(() => analyses.value[0])

const launchPillars = [
  {
    title: 'Da entrada ao backlog',
    text: 'A URL, o contexto de negocio e as credenciais entram por formulario e saem como findings priorizados, sem checkpoint manual no meio do caminho.',
  },
  {
    title: 'Visibilidade operacional real',
    text: 'Cada run publica eventos, score parcial e artefatos prontos para consumo de produto, QA e engenharia.',
  },
  {
    title: 'Entrega orientada a decisao',
    text: 'O foco nao e gerar apenas um relatorio, e sim reduzir friccao, risco e retrabalho de release.',
  },
]

const operatingLenses = [
  'Checkout e conversao',
  'Fluxos criticos de onboarding',
  'Acessibilidade e contraste',
  'Regressoes funcionais',
  'Confianca no report final',
]
</script>

<template>
  <div>
    <section class="container hero-grid">
      <div class="hero-copy">
        <span class="eyebrow">QA cloud para produto digital com squad fixo</span>
        <h1 class="hero-title">Audite experi&ecirc;ncias reais sem virar refem de processo manual.</h1>
        <p class="hero-text">
          O Fraktal QA Cloud transforma o squad de auditoria em um produto SaaS: o time envia a URL,
          define o foco da analise e acompanha achados, score e recomendacoes em tempo real.
        </p>

        <div class="hero-actions">
          <NuxtLink to="/app/analyses/new" class="button button-primary">Criar primeira analise</NuxtLink>
          <NuxtLink to="/login" class="button button-secondary">Abrir workspace</NuxtLink>
        </div>

        <div class="status-inline-note card-space-top-sm">
          <span :class="status.source === 'supabase' ? 'status-chip' : 'status-chip warning'">
            {{ status.source === 'supabase' ? 'Supabase ao vivo' : 'Modo demonstracao' }}
          </span>
          <span class="muted">
            {{ status.error || 'O produto alterna automaticamente entre dados reais e dataset de bootstrap.' }}
          </span>
        </div>

        <div class="hero-note">
          <span v-for="item in heroHighlights" :key="item">{{ item }}</span>
        </div>

        <div class="hero-proof-grid">
          <article v-for="metric in metrics" :key="metric.label" class="hero-proof-card">
            <div class="muted">{{ metric.label }}</div>
            <div class="hero-proof-value">{{ metric.value }}</div>
            <div class="tag">{{ metric.delta }}</div>
          </article>
        </div>
      </div>

      <div class="hero-side">
        <section class="surface surface-highlight">
          <div class="row-between card-space-bottom" style="align-items: center;">
            <div>
              <h3>Execucao viva</h3>
              <p class="section-copy">Visibilidade por etapa, com eventos prontos para sair do Supabase Realtime.</p>
            </div>
            <span class="status-chip">Ao vivo</span>
          </div>

          <div class="spotlight-shell">
            <div>
              <div class="spotlight-label">Run destacada</div>
              <div class="spotlight-title">{{ featuredAnalysis.targetName }}</div>
              <div class="spotlight-copy">{{ featuredAnalysis.summary }}</div>
            </div>

            <div class="score-orb">
              <span class="score-orb-value">{{ featuredAnalysis.score }}</span>
              <span class="score-orb-label">score atual</span>
            </div>
          </div>

          <div class="audit-stack">
            <div v-for="event in featuredAnalysis.timeline.slice(0, 3)" :key="event.id" class="audit-item audit-item-emphasis">
              <strong>{{ event.stage }}</strong>
              {{ event.description }}
            </div>
          </div>
        </section>

        <section class="surface">
          <div class="row-between card-space-bottom" style="align-items: center;">
            <div>
              <div class="card-title card-title-md">Relatorios prontos para distribuicao</div>
              <div class="muted">Versoes legiveis para stakeholder e para backlog tecnico.</div>
            </div>
            <span class="avatar-chip">Storage-first</span>
          </div>
          <div class="list-stack">
            <div v-for="report in reports" :key="report.id" class="report-row">
              <div>
                <div class="label-strong">{{ report.name }}</div>
                <div class="muted">Atualizado {{ report.updatedAt }}</div>
              </div>
              <span :class="report.status === 'ready' ? 'status-chip' : 'status-chip warning'">{{ report.format }}</span>
            </div>
          </div>
        </section>
      </div>
    </section>

    <section class="container stats-grid">
      <article v-for="metric in metrics" :key="metric.label" class="stat-card">
        <div class="muted">{{ metric.label }}</div>
        <div class="stat-value">{{ metric.value }}</div>
        <div class="tag">{{ metric.delta }}</div>
      </article>
    </section>

    <section class="container trust-strip">
      <span class="trust-kicker">Cobertura planejada para produto digital</span>
      <div class="trust-items">
        <span v-for="lens in operatingLenses" :key="lens" class="trust-chip">{{ lens }}</span>
      </div>
    </section>

    <section id="platform" class="container section-block">
      <div class="section-head">
        <div>
          <div class="section-title section-title-xl">Base pronta para o SaaS QA</div>
          <div class="section-copy">Essa primeira implementacao do Nuxt troca o dashboard local por um produto orientado a organizacoes e analises.</div>
        </div>
      </div>

      <div class="feature-grid">
        <article v-for="(pillar, index) in launchPillars" :key="pillar.title" class="promo-card feature-card">
          <div class="feature-index">0{{ index + 1 }}</div>
          <div class="label-strong">{{ pillar.title }}</div>
          <div class="muted">{{ pillar.text }}</div>
        </article>
      </div>
    </section>

    <section id="workflow" class="container section-block">
      <div class="section-head">
        <div>
          <div class="section-title section-title-xl">Analises em foco</div>
          <div class="section-copy">Amostra dos tipos de run que o produto vai oferecer logo no MVP.</div>
        </div>
      </div>

      <div class="workflow-grid">
        <div class="list-stack">
          <AnalysisCard v-for="analysis in analyses" :key="analysis.id" :analysis="analysis" />
        </div>

        <aside class="promo-card feature-side-panel">
          <div class="eyebrow">Modelo operacional</div>
          <div class="card-title card-title-lg card-space-top">Um produto que fala com quem decide release.</div>
          <div class="summary-list card-space-top">
            <div class="mini-panel">
              <div class="label-strong">Input claro</div>
              <div class="muted">O time escolhe escopo, alvo e objetivo sem entrar no runner.</div>
            </div>
            <div class="mini-panel">
              <div class="label-strong">Mid-run legivel</div>
              <div class="muted">A timeline mostra o que ja foi auditado, o que esta em risco e o que falta consolidar.</div>
            </div>
            <div class="mini-panel">
              <div class="label-strong">Saida acionavel</div>
              <div class="muted">Cada finding nasce com severidade, impacto e recomendacao para priorizacao imediata.</div>
            </div>
          </div>
        </aside>
      </div>
    </section>

    <div class="container footer-note">
      MVP visual em Nuxt pronto para receber autenticacao, billing e dados reais do Supabase.
    </div>
  </div>
</template>