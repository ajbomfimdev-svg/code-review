<script setup lang="ts">
const supabase = useSupabaseBrowser()
const router = useRouter()

const links = [
  { label: 'Analises', to: '/app', icon: '◉' },
  { label: 'Nova analise', to: '/app/analyses/new', icon: '+' },
  { label: 'Relatorios', to: '/app/reports', icon: '▤' },
]

async function handleLogout() {
  if (supabase.value) {
    await supabase.value.auth.signOut()
  }
  await navigateTo('/login')
}
</script>

<template>
  <aside class="sidebar">
    <NuxtLink to="/app" class="brand" style="color: var(--text-inverse)">
      <span class="brand-mark">QA</span>
      <span>Code Review</span>
    </NuxtLink>

    <nav>
      <NuxtLink
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        class="sidebar-link"
      >
        <span style="opacity: 0.6; font-size: 1.1rem;">{{ link.icon }}</span>
        <span>{{ link.label }}</span>
      </NuxtLink>
    </nav>

    <div class="sidebar-footer">
      <button class="button button-secondary" style="width: 100%; font-size: 0.85rem; padding: 8px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15); color: var(--text-inverse);" @click="handleLogout">
        Sair
      </button>
    </div>
  </aside>
</template>