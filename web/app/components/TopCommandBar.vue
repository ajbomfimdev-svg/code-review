<script setup lang="ts">
const supabase = useSupabaseBrowser()
const connected = computed(() => !!supabase.value)
</script>

<template>
  <div class="topbar">
    <div />
    <div class="inline-actions">
      <span :class="connected ? 'status-chip' : 'status-chip warning'" style="font-size: 0.78rem;">
        {{ connected ? 'Conectado' : 'Offline' }}
      </span>
    </div>
  </div>
</template>