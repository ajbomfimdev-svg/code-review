<script setup lang="ts">
</script>

<template>
  <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 2rem;">
    <div style="max-width: 480px; text-align: center;">
      <h1 style="font-size: 2.2rem; font-weight: 800; color: var(--fg); line-height: 1.2;">QA Code Review</h1>
      <p class="muted" style="margin-top: 12px; font-size: 1.05rem; line-height: 1.6;">
        Analise a qualidade da sua aplicacao informando a URL ou o repositorio GitHub. Resultados claros, acionaveis e em tempo real.
      </p>

      <div style="margin-top: 2rem; display: flex; flex-direction: column; gap: 10px; align-items: center;">
        <NuxtLink to="/login" class="button button-primary" style="width: 100%; max-width: 280px;">Entrar</NuxtLink>
        <NuxtLink to="/signup" class="button button-secondary" style="width: 100%; max-width: 280px;">Criar conta</NuxtLink>
      </div>

      <div style="margin-top: 2.5rem; display: flex; justify-content: center; gap: 2rem; flex-wrap: wrap;">
        <div style="text-align: center;">
          <div style="font-size: 1.5rem; font-weight: 700; color: var(--brand);">URL</div>
          <div class="muted" style="font-size: 0.85rem;">App publicada</div>
        </div>
        <div style="text-align: center;">
          <div style="font-size: 1.5rem; font-weight: 700; color: var(--accent);">GitHub</div>
          <div class="muted" style="font-size: 0.85rem;">Repositorio</div>
        </div>
        <div style="text-align: center;">
          <div style="font-size: 1.5rem; font-weight: 700; color: var(--fg);">QA</div>
          <div class="muted" style="font-size: 0.85rem;">Analise completa</div>
        </div>
      </div>
    </div>
  </div>
</template>