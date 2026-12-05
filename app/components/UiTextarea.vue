<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue?: string | null
    label?: string
    placeholder?: string
    required?: boolean
    rows?: number
    error?: string
  }>(),
  {
    modelValue: '',
    required: false,
    rows: 4,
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
    <textarea
      :value="modelValue ?? ''"
      :placeholder="placeholder"
      :rows="rows"
      class="w-full resize-y rounded-lg border bg-surface px-3 py-2.5 text-sm text-ink outline-none transition focus:ring-2"
      :class="
        error
          ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
          : 'border-mist focus:border-moss focus:ring-moss/20'
      "
      @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    />
    <span v-if="error" class="block text-xs text-red-600">{{ error }}</span>
  </label>
</template>
