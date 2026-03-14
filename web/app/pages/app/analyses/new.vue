<script setup lang="ts">
definePageMeta({
  layout: 'app',
})

const supabase = useSupabaseBrowser()
const { refreshWorkspace } = useQaWorkspace()

const inputMode = ref<'url' | 'repo'>('url')
const targetName = ref('')
const targetUrl = ref('')
const repoUrl = ref('')
const reviewType = ref('full-stack')
const loginEmail = ref('')
const loginPassword = ref('')
const notes = ref('')
const submitting = ref(false)
const submitError = ref('')

const reviewOptions = [
  { value: 'full-stack', label: 'Completa' },
  { value: 'ui-ux', label: 'UI/UX' },
  { value: 'functional', label: 'Funcional' },
  { value: 'security', label: 'Seguranca' },
]

const targetType = computed(() => inputMode.value === 'repo' ? 'repository' : 'webapp')

const effectiveUrl = computed(() =>
  inputMode.value === 'repo' ? repoUrl.value : targetUrl.value,
)

const canSubmit = computed(() => {
  if (!targetName.value.trim()) return false
  if (inputMode.value === 'url' && !targetUrl.value.trim()) return false
  if (inputMode.value === 'repo' && !repoUrl.value.trim()) return false
  return true
})

async function handleSubmit() {
  if (!canSubmit.value || !supabase.value) return

  submitting.value = true
  submitError.value = ''

  const { data: { user } } = await supabase.value.auth.getUser()
  if (!user) {
    submitError.value = 'Voce precisa estar logado para criar uma analise.'
    submitting.value = false
    return
  }

  const { data: membership } = await supabase.value
    .from('organization_memberships')
    .select('organization_id')
    .eq('user_id', user.id)
    .limit(1)
    .single()

  if (!membership) {
    submitError.value = 'Voce nao pertence a nenhuma organizacao.'
    submitting.value = false
    return
  }

  const { error } = await supabase.value
    .from('analysis_runs')
    .insert({
      organization_id: membership.organization_id,
      target_name: targetName.value.trim(),
      target_type: targetType.value,
      target_url: effectiveUrl.value.trim(),
      review_type: reviewType.value,
      status: 'queued',
      summary: notes.value.trim() || `Analise ${reviewType.value} de ${targetName.value.trim()}`,
      created_by: user.id,
    })

  submitting.value = false

  if (error) {
    submitError.value = error.message
    return
  }

  await refreshWorkspace()
  await navigateTo('/app')
}
</script>

<template>
  <section class="workspace-panel" style="max-width: 640px;">
    <NuxtLink to="/app" class="muted" style="font-size: 0.85rem; display: inline-block; margin-bottom: 1rem;">&larr; Voltar</NuxtLink>

    <h1 class="section-title section-title-xl">Nova analise</h1>
    <p class="muted card-space-top-sm">Informe o alvo para iniciar a analise QA.</p>

    <div class="card-space-top-lg" style="display: flex; gap: 8px;">
      <button
        :class="['button', inputMode === 'url' ? 'button-primary' : 'button-secondary']"
        style="font-size: 0.85rem; padding: 8px 16px;"
        @click="inputMode = 'url'"
      >
        URL da aplicacao
      </button>
      <button
        :class="['button', inputMode === 'repo' ? 'button-primary' : 'button-secondary']"
        style="font-size: 0.85rem; padding: 8px 16px;"
        @click="inputMode = 'repo'"
      >
        Repositorio GitHub
      </button>
    </div>

    <form class="auth-form" style="margin-top: 1.5rem;" @submit.prevent="handleSubmit">
      <div class="field-grid">
        <div class="field">
          <label for="target-name">Nome do projeto</label>
          <input id="target-name" v-model="targetName" type="text" placeholder="Ex.: Meu App, Loja Online" required />
        </div>

        <template v-if="inputMode === 'url'">
          <div class="field">
            <label for="target-url">URL da aplicacao</label>
            <input id="target-url" v-model="targetUrl" type="url" placeholder="https://meuapp.com.br" required />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div class="field">
              <label for="login-email">Login (opcional)</label>
              <input id="login-email" v-model="loginEmail" type="text" placeholder="usuario@email.com" />
            </div>
            <div class="field">
              <label for="login-password">Senha (opcional)</label>
              <input id="login-password" v-model="loginPassword" type="password" placeholder="••••••••" />
            </div>
          </div>
        </template>

        <template v-else>
          <div class="field">
            <label for="repo-url">Link do repositorio</label>
            <input id="repo-url" v-model="repoUrl" type="url" placeholder="https://github.com/usuario/projeto" required />
          </div>
        </template>

        <div class="field">
          <label for="review-type">Tipo de analise</label>
          <select id="review-type" v-model="reviewType">
            <option v-for="option in reviewOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
        </div>

        <div class="field">
          <label for="notes">Observacoes (opcional)</label>
          <textarea id="notes" v-model="notes" rows="3" placeholder="Contexto adicional, areas de foco, restricoes..." />
        </div>
      </div>

      <span v-if="submitError" class="auth-feedback auth-feedback-danger" style="display: block; margin-top: 1rem;">{{ submitError }}</span>

      <div style="margin-top: 1.5rem;">
        <button class="button button-primary" type="submit" :disabled="submitting || !canSubmit" style="width: 100%;">
          {{ submitting ? 'Criando...' : 'Iniciar analise' }}
        </button>
      </div>
    </form>
  </section>
</template>