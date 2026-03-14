<script setup lang="ts">
const supabase = useSupabaseBrowser()

const connectionLabel = computed(() => (supabase.value ? 'Supabase pronto' : 'Supabase pendente'))
const connectionTone = computed(() => (supabase.value ? 'status-chip' : 'status-chip warning'))
</script>

<template>
  <div class="topbar">
    <div class="topbar-search">
      <span>⌘K</span>
      <input type="text" placeholder="Buscar analises, targets ou findings" />
    </div>

    <div class="inline-actions">
      <span :class="connectionTone">{{ connectionLabel }}</span>
      <span class="avatar-chip">Workspace Fraktal</span>
    </div>
  </div>
</template>