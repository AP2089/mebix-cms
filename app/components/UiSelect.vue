<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue?: string | number | null
    label?: string
    required?: boolean
    disabled?: boolean
    error?: string
    options: Array<{ value: string; label: string }>
  }>(),
  {
    modelValue: '',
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
    <select
      :value="modelValue ?? ''"
      :disabled="disabled"
      class="w-full cursor-pointer rounded-lg border bg-surface px-3 py-2.5 text-sm text-ink outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
      :class="
        error
          ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
          : 'border-mist focus:border-moss focus:ring-moss/20'
      "
      @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
    >
      <option v-for="opt in options" :key="opt.value" :value="opt.value">
        {{ opt.label }}
      </option>
    </select>
    <span v-if="error" class="block text-xs text-red-600">{{ error }}</span>
  </label>
</template>
