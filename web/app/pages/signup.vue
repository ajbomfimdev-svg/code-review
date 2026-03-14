<script setup lang="ts">
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const submitting = ref(false)
const authError = ref('')
const success = ref(false)

const supabase = useSupabaseBrowser()

async function handleSignup() {
  authError.value = ''

  if (!supabase.value) {
    authError.value = 'Supabase nao esta configurado. Cadastro indisponivel no modo demonstracao.'
    return
  }

  if (password.value.length < 6) {
    authError.value = 'A senha precisa ter no minimo 6 caracteres.'
    return
  }

  if (password.value !== confirmPassword.value) {
    authError.value = 'As senhas nao conferem.'
    return
  }

  submitting.value = true

  const { error } = await supabase.value.auth.signUp({
    email: email.value,
    password: password.value,
  })

  submitting.value = false

  if (error) {
    authError.value = error.message
    return
  }

  success.value = true
}
</script>

<template>
  <div class="auth-shell">
    <section class="auth-card">
      <div class="eyebrow">Criar conta</div>
      <h1 class="hero-title" style="font-size: clamp(2.2rem, 7vw, 3.5rem); margin-top: 18px;">Cadastre-se no QA Cloud</h1>
      <p class="hero-text" style="max-width: none;">Crie sua conta para acessar o workspace e acompanhar as analises do seu time.</p>

      <div class="status-inline-note card-space-top">
        <span :class="supabase ? 'status-chip' : 'status-chip warning'">
          {{ supabase ? 'Supabase Auth habilitado' : 'Modo demonstracao — cadastro indisponivel' }}
        </span>
        <span v-if="authError" class="auth-feedback auth-feedback-danger">{{ authError }}</span>
      </div>

      <template v-if="success">
        <div class="card-space-top-lg" style="text-align: center;">
          <p class="hero-text" style="max-width: none; color: var(--color-success, #22c55e);">
            Conta criada com sucesso!
          </p>
          <p class="hero-text" style="max-width: none;">
            Verifique seu email para confirmar o cadastro ou entre diretamente.
          </p>
          <div class="hero-actions">
            <NuxtLink to="/login" class="button button-primary">Ir para o login</NuxtLink>
          </div>
        </div>
      </template>

      <form v-else class="auth-form" @submit.prevent="handleSignup">
        <div class="field-grid card-space-top-lg">
          <div class="field">
            <label for="email">Email de trabalho</label>
            <input id="email" v-model="email" type="email" placeholder="voce@empresa.com" required />
          </div>
          <div class="field">
            <label for="password">Senha</label>
            <input id="password" v-model="password" type="password" placeholder="Minimo 6 caracteres" required />
          </div>
          <div class="field">
            <label for="confirm-password">Confirmar senha</label>
            <input id="confirm-password" v-model="confirmPassword" type="password" placeholder="Repita a senha" required />
          </div>
        </div>

        <div class="hero-actions">
          <button class="button button-primary" type="submit" :disabled="submitting || !supabase">
            {{ submitting ? 'Criando conta...' : 'Criar conta' }}
          </button>
          <NuxtLink to="/login" class="button button-secondary">Ja tenho conta</NuxtLink>
        </div>
      </form>
    </section>
  </div>
</template>
