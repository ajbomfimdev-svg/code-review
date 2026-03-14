<script setup lang="ts">
definePageMeta({
  layout: 'app',
})

const { status, refreshWorkspace } = useQaWorkspace()

const targetType = ref('ecommerce')
const reviewType = ref('full-stack')
const targetName = ref('')
const targetUrl = ref('')
const objective = ref('')
const credentials = ref('')
const filesLabel = ref('Nenhum anexo selecionado')

const targetOptions = [
  { value: 'website', label: 'Website institucional' },
  { value: 'webapp', label: 'Aplicacao web' },
  { value: 'ecommerce', label: 'E-commerce' },
  { value: 'mobile-app', label: 'App mobile' },
  { value: 'repository', label: 'Repositorio' },
]

const reviewOptions = [
  { value: 'ui-ux', label: 'UI/UX' },
  { value: 'functional', label: 'Funcional' },
  { value: 'security', label: 'Seguranca' },
  { value: 'full-stack', label: 'Cobertura completa' },
]

const launchReadiness = computed(() => [
  {
    label: 'Conexao de dados',
    value: status.value.source === 'supabase' ? 'Ao vivo' : 'Bootstrap',
    tone: status.value.source === 'supabase' ? 'brand' : 'warning',
  },
  {
    label: 'Destino do briefing',
    value: 'analysis_requests',
    tone: 'accent',
  },
  {
    label: 'Proximo salto',
    value: 'analysis_runs + run_events',
    tone: 'brand',
  },
])

async function handleSubmit() {
  await refreshWorkspace()
  await navigateTo('/app')
}

function handleAttachment() {
  filesLabel.value = 'Fluxo de upload pronto para Storage e artefatos vinculados ao pedido.'
}
</script>

<template>
  <div class="split-grid">
    <section class="form-card">
      <div class="eyebrow">Nova analise</div>
      <h1 class="section-title section-title-xl card-space-top">Transformar checkpoint em entrada estruturada</h1>
      <p class="section-copy card-space-top-sm">
        O objetivo desta tela e substituir escolhas conversacionais do pipeline por um formulario claro, pronto para gravar em `analysis_requests`.
      </p>

      <div class="status-inline-note card-space-top">
        <span :class="status.source === 'supabase' ? 'status-chip' : 'status-chip warning'">
          {{ status.source === 'supabase' ? 'Workspace lendo Supabase' : 'Workspace em bootstrap visual' }}
        </span>
        <span class="muted">{{ status.error || 'Quando o schema estiver migrado, esta entrada pode virar persistencia imediata.' }}</span>
      </div>

      <div class="field-grid two card-space-top-lg">
        <div class="field">
          <label for="target-name">Nome do alvo</label>
          <input id="target-name" v-model="targetName" type="text" placeholder="Ex.: Fraktal Shop" />
        </div>
        <div class="field">
          <label for="target-url">URL ou identificador</label>
          <input id="target-url" v-model="targetUrl" type="text" placeholder="https://app.exemplo.com" />
        </div>
        <div class="field">
          <label for="target-type">Tipo do alvo</label>
          <select id="target-type" v-model="targetType">
            <option v-for="option in targetOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
        </div>
        <div class="field">
          <label for="review-type">Foco da analise</label>
          <select id="review-type" v-model="reviewType">
            <option v-for="option in reviewOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
        </div>
      </div>

      <div class="field-grid card-space-top">
        <div class="field">
          <label for="objective">Objetivo de negocio</label>
          <textarea id="objective" v-model="objective" placeholder="Ex.: reduzir abandono no checkout mobile e validar regressao de carrinho" />
        </div>
        <div class="field">
          <label for="credentials">Credenciais temporarias / observacoes</label>
          <textarea id="credentials" v-model="credentials" placeholder="Usuário sandbox, MFA, rotas privadas e restricoes do ambiente" />
        </div>
      </div>

      <div class="preview-grid card-space-top-lg">
        <article v-for="item in launchReadiness" :key="item.label" class="mini-panel">
          <div class="row-between" style="align-items: center; margin-bottom: 8px;">
            <div class="label-strong">{{ item.label }}</div>
            <span :class="['tag', item.tone]">{{ item.value }}</span>
          </div>
          <div class="muted">Esse bloco define o contrato entre intake, execucao e distribuicao.</div>
        </article>
      </div>

      <div class="upload-strip card-space-top">
        <div>
          <div class="label-strong">Evidencias e anexos</div>
          <div class="muted">{{ filesLabel }}</div>
        </div>
        <button class="button button-secondary" type="button" @click="handleAttachment">Anexar evidencias</button>
      </div>

      <div class="hero-actions">
        <button class="button button-primary" type="button" @click="handleSubmit">Salvar briefing e abrir fila</button>
        <NuxtLink to="/app" class="button button-secondary">Voltar ao overview</NuxtLink>
      </div>
    </section>

    <section class="detail-card detail-card-accent">
      <div class="row-between card-space-bottom" style="align-items: center;">
        <div>
          <div class="card-title card-title-lg">Mapeamento para Supabase</div>
          <div class="muted">Contrato minimo para sair do mock e entrar em execucao persistida.</div>
        </div>
        <span class="avatar-chip">MCP-ready</span>
      </div>

      <div class="summary-list">
        <div class="mini-panel">
          <div class="label-strong">Tabela alvo</div>
          <div class="muted">`analysis_targets` com `organization_id`, `target_type`, `name` e `primary_url`.</div>
        </div>
        <div class="mini-panel">
          <div class="label-strong">Pedido de analise</div>
          <div class="muted">`analysis_requests` recebe foco, prioridade, briefing e artefatos anexados.</div>
        </div>
        <div class="mini-panel">
          <div class="label-strong">Execucao</div>
          <div class="muted">O runner via MCP cria `analysis_runs` e comeca a publicar `run_events`.</div>
        </div>
        <div class="mini-panel">
          <div class="label-strong">Entrega final</div>
          <div class="muted">`findings` e `report_artifacts` alimentam dashboard, detalhe da run e biblioteca de exportacao.</div>
        </div>
      </div>

      <div class="card-divider" />

      <div class="summary-list">
        <div class="mini-panel">
          <div class="label-strong">Status da conexao</div>
          <div class="muted">{{ status.source === 'supabase' ? 'Leitura real habilitada no front.' : 'Aguardando schema e env para trocar o bootstrap.' }}</div>
        </div>
        <div class="mini-panel">
          <div class="label-strong">Ultima sincronizacao</div>
          <div class="muted">{{ status.lastSyncedAt || 'Ainda nao houve sync real.' }}</div>
        </div>
      </div>
    </section>
  </div>
</template>