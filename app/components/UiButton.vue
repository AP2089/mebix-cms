<script setup lang="ts">
withDefaults(
  defineProps<{
    type?: 'button' | 'submit' | 'reset'
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'copper'
    size?: 'sm' | 'md'
    disabled?: boolean
    loading?: boolean
    form?: string
  }>(),
  {
    type: 'button',
    variant: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    form: undefined,
  },
)
</script>

<template>
  <button
    :type="type"
    :form="form"
    :disabled="disabled || loading"
    class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50"
    :class="[
      size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm',
      variant === 'primary' && 'bg-moss text-white hover:bg-moss/90',
      variant === 'secondary' && 'border border-mist bg-surface text-ink hover:bg-paper',
      variant === 'ghost' && 'text-ink/70 hover:bg-paper hover:text-ink',
      variant === 'danger' && 'bg-red-700 text-white hover:bg-red-800',
      variant === 'copper' && 'bg-copper text-white hover:bg-copper/90',
    ]"
  >
    <span
      v-if="loading"
      class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent"
    />
    <slot />
  </button>
</template>
