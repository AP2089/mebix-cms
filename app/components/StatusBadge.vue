<script setup lang="ts">
import type { OrderStatus, ProductStatus } from '~/types'

const props = defineProps<{
  status: ProductStatus | OrderStatus | string
}>()

const map: Record<string, { label: string; tone: 'neutral' | 'moss' | 'copper' | 'warn' | 'danger' | 'ok' }> = {
  DRAFT: { label: 'Черновик', tone: 'neutral' },
  PUBLISHED: { label: 'Опубликован', tone: 'moss' },
  ARCHIVED: { label: 'Архив', tone: 'warn' },
  NEW: { label: 'Новый', tone: 'copper' },
  CONFIRMED: { label: 'Подтверждён', tone: 'moss' },
  IN_PRODUCTION: { label: 'В производстве', tone: 'warn' },
  SHIPPED: { label: 'Отправлен', tone: 'ok' },
  COMPLETED: { label: 'Завершён', tone: 'ok' },
  CANCELLED: { label: 'Отменён', tone: 'danger' },
}

const meta = computed(() => map[props.status] || { label: props.status, tone: 'neutral' as const })
</script>

<template>
  <UiBadge :tone="meta.tone">{{ meta.label }}</UiBadge>
</template>
