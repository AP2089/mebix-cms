<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: 'neutral' | 'moss' | 'copper' | 'warn' | 'danger' | 'ok'
  }>(),
  { tone: 'neutral' },
)
</script>

<template>
  <span
    class="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium"
    :class="{
      'bg-mist/60 text-ink/80': tone === 'neutral',
      'bg-moss/15 text-moss': tone === 'moss',
      'bg-copper/15 text-copper': tone === 'copper',
      'bg-amber-100 text-amber-800': tone === 'warn',
      'bg-red-100 text-red-700': tone === 'danger',
      'bg-emerald-100 text-emerald-800': tone === 'ok',
    }"
  >
    <slot />
  </span>
</template>
