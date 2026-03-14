<script setup lang="ts">
import type { RunEvent } from '~/types/qa'

defineProps<{
  items: RunEvent[]
}>()
</script>

<template>
  <div class="timeline-list">
    <article v-for="event in items" :key="event.id" class="timeline-entry">
      <span class="timeline-dot" />
      <div class="row-between" style="margin-bottom: 6px; align-items: center;">
        <div>
          <div class="label-strong">{{ event.title }}</div>
          <div class="muted">{{ event.stage }}</div>
        </div>
        <span class="tag">{{ event.at }}</span>
      </div>
      <div class="muted">{{ event.description }}</div>
    </article>
  </div>
</template>