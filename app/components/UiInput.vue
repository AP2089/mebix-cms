<script setup lang="ts">
defineOptions({ inheritAttrs: false })

withDefaults(
  defineProps<{
    modelValue?: string | number | null
    label?: string
    type?: string
    placeholder?: string
    required?: boolean
    disabled?: boolean
    hint?: string
    error?: string
  }>(),
  {
    modelValue: '',
    type: 'text',
    required: false,
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
  <label class="block space-y-1.5">
    <span v-if="label" class="text-sm font-medium text-ink">
      {{ label }}
      <span v-if="required" class="text-copper">*</span>
    </span>
    <input
      v-bind="$attrs"
      :type="type"
      :value="modelValue ?? ''"
      :placeholder="placeholder"
      :disabled="disabled"
      class="w-full rounded-lg border bg-surface px-3 py-2.5 text-sm text-ink outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
      :class="
        error
          ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
          : 'border-mist focus:border-moss focus:ring-moss/20'
      "
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <span v-if="error" class="block text-xs text-red-600">{{ error }}</span>
    <span v-else-if="hint" class="block text-xs text-muted">{{ hint }}</span>
  </label>
</template>
