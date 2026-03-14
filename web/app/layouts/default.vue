<template>
  <div class="page-shell public-shell">
    <div class="container">
      <header class="site-header">
        <NuxtLink to="/" class="brand">
          <span class="brand-mark">FQ</span>
          <span>Fraktal QA Cloud</span>
        </NuxtLink>

        <div class="header-nav">
          <NuxtLink to="/#platform" class="pill-link">Plataforma</NuxtLink>
          <NuxtLink to="/#workflow" class="pill-link">Fluxo</NuxtLink>
          <NuxtLink to="/login" class="button button-secondary">Entrar</NuxtLink>
        </div>
      </header>
    </div>

    <slot />
  </div>
</template>