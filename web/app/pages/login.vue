<script setup lang="ts">
const email = ref('')
const password = ref('')
const submitting = ref(false)
const authError = ref('')

const supabase = useSupabaseBrowser()

const helperCopy = computed(() => (
  supabase.value
    ? 'Use seu usuario real do Supabase Auth para abrir o workspace conectado.'
    : 'Sem env do Supabase configurado, o login cai para o modo demonstracao do produto.'
))

async function handleLogin() {
  authError.value = ''

  if (!supabase.value) {
    await navigateTo('/app')
    return
  }

  submitting.value = true

  const { error } = await supabase.value.auth.signInWithPassword({
    email: email.value,
    password: password.value,
  })

  submitting.value = false

  if (error) {
    authError.value = error.message
    return
  }

  await navigateTo('/app')
}
</script>

<template>
  <div class="auth-shell">
    <section class="auth-card">
      <div class="eyebrow">Acesso ao workspace</div>
      <h1 class="hero-title" style="font-size: clamp(2.2rem, 7vw, 3.5rem); margin-top: 18px;">Entre no QA Cloud</h1>
      <p class="hero-text" style="max-width: none;">{{ helperCopy }}</p>

      <div class="status-inline-note card-space-top">
        <span :class="supabase ? 'status-chip' : 'status-chip warning'">
          {{ supabase ? 'Supabase Auth habilitado' : 'Modo demonstracao' }}
        </span>
        <span v-if="authError" class="auth-feedback auth-feedback-danger">{{ authError }}</span>
      </div>

      <form class="auth-form" @submit.prevent="handleLogin">
        <div class="field-grid card-space-top-lg">
        <div class="field">
          <label for="email">Email de trabalho</label>
          <input id="email" v-model="email" type="email" placeholder="voce@empresa.com" />
        </div>
        <div class="field">
          <label for="password">Senha</label>
          <input id="password" v-model="password" type="password" placeholder="Sua senha" />
        </div>
        </div>

        <div class="hero-actions">
          <button class="button button-primary" type="submit">{{ submitting ? 'Entrando...' : 'Entrar no app' }}</button>
          <NuxtLink to="/" class="button button-secondary">Voltar</NuxtLink>
        </div>

        <p style="text-align: center; margin-top: 1.5rem; font-size: 0.95rem; color: var(--color-muted, #888);">
          Nao tem conta? <NuxtLink to="/signup" style="color: var(--color-primary, #6366f1); text-decoration: underline;">Criar conta</NuxtLink>
        </p>
      </form>
    </section>
  </div>
</template>