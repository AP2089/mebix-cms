<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <div class="rounded-xl border border-dashed border-mist bg-surface px-6 py-16 text-center">
    <p class="text-base font-medium text-ink">{{ title }}</p>
    <p v-if="description" class="mt-1 text-sm text-muted">{{ description }}</p>
    <div class="mt-4 flex justify-center">
      <slot />
    </div>
  </div>
</template>
