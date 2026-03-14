<script setup lang="ts">
const links = [
  { label: 'Overview', to: '/app', badge: '12' },
  { label: 'Nova analise', to: '/app/analyses/new', badge: 'MVP' },
  { label: 'Relatorios', to: '/app/reports', badge: '3' },
  { label: 'Billing', to: '/app/settings/billing', badge: 'Growth' },
]
</script>

<template>
  <aside class="sidebar">
    <NuxtLink to="/" class="brand" style="color: var(--text-inverse)">
      <span class="brand-mark">FQ</span>
      <span>Fraktal QA Cloud</span>
    </NuxtLink>

    <nav>
      <NuxtLink
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        class="sidebar-link"
      >
        <span>{{ link.label }}</span>
        <span class="mini-chip">{{ link.badge }}</span>
      </NuxtLink>
    </nav>

    <div class="sidebar-footer">
      <div class="label-strong">Squad ativo</div>
      <div style="font-size: 1.05rem; font-weight: 700; margin-bottom: 8px;">Code Review Squad</div>
      <div class="muted" style="color: rgba(248, 250, 252, 0.72);">
        O produto expoe um fluxo QA fixo, enquanto o runner publica progresso e achados no Supabase.
      </div>
    </div>
  </aside>
</template>