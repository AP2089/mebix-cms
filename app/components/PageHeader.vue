<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
  backTo?: string
  backLabel?: string
}>()
</script>

<template>
  <div class="mb-6">
    <NuxtLink
      v-if="backTo"
      :to="backTo"
      class="mb-3 inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-muted transition hover:text-moss"
    >
      ← {{ backLabel || 'Назад' }}
    </NuxtLink>
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 class="text-2xl font-semibold tracking-tight text-ink">{{ title }}</h2>
        <p v-if="subtitle" class="mt-1 text-sm text-muted">{{ subtitle }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <slot name="actions" />
      </div>
    </div>
  </div>
</template>
