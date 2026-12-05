<script setup lang="ts">
import type { Order, OrderStatus, Paginated } from '~/types'

const { apiClient } = useApi()
const { success } = useNotify()
const { confirm } = useConfirm()
const { ensureWrite } = useWriteGuard()

const page = ref(1)
const loading = ref(true)
const error = ref('')
const data = ref<Paginated<Order> | null>(null)
const busyId = ref<string | null>(null)
const statusSelectTick = ref(0)

const statusOptions = [
  { value: 'NEW', label: 'Новый' },
  { value: 'CONFIRMED', label: 'Подтверждён' },
  { value: 'IN_PRODUCTION', label: 'В производстве' },
  { value: 'SHIPPED', label: 'Отправлен' },
  { value: 'COMPLETED', label: 'Завершён' },
  { value: 'CANCELLED', label: 'Отменён' },
]

async function load() {
  loading.value = true
  error.value = ''
  try {
    data.value = await apiClient<Paginated<Order>>('/cms/orders', {
      query: { page: page.value, limit: 20 },
    })
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e?.data?.message || e?.message || 'Ошибка загрузки'
  } finally {
    loading.value = false
  }
}

onMounted(load)
watch(page, load)

const { on, SOCKET_EVENTS } = useSocket()
on(SOCKET_EVENTS.ORDER_CREATED, () => {
  void load()
})
on(SOCKET_EVENTS.ORDER_UPDATED, () => {
  void load()
})

async function changeStatus(order: Order, status: string) {
  if (status === order.status) return
  if (!ensureWrite()) {
    statusSelectTick.value += 1
    return
  }
  if (status === 'CANCELLED') {
    const ok = await confirm({
      message: 'Вы точно хотите удалить?',
      confirmLabel: 'Отменить заказ',
    })
    if (!ok) {
      statusSelectTick.value += 1
      return
    }
  }
  busyId.value = order.id
  try {
    await apiClient(`/cms/orders/${order.id}/status`, {
      method: 'PATCH',
      body: { status: status as OrderStatus },
    })
    success('Статус заказа обновлён')
    await load()
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e?.data?.message || e?.message || 'Не удалось сменить статус'
  } finally {
    busyId.value = null
  }
}
</script>

<template>
  <div>
    <PageHeader title="Заказы" subtitle="Список заказов и смена статуса" />

    <LoadingBlock v-if="loading" />
    <p v-else-if="error" class="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
      {{ error }}
    </p>

    <EmptyState
      v-if="!loading && !data?.items.length"
      title="Заказов пока нет"
      description="Когда появятся заказы, они отобразятся здесь"
    />

    <div v-else-if="data?.items.length" class="space-y-3">
      <article
        v-for="order in data.items"
        :key="order.id"
        class="rounded-xl border border-mist bg-surface p-5"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="font-semibold text-ink">{{ order.number }}</h3>
              <StatusBadge :status="order.status" />
            </div>
            <p class="mt-1 text-sm text-muted">
              {{ order.customerName }} · {{ order.customerEmail }} · {{ order.customerPhone }}
            </p>
            <p class="mt-1 text-xs text-muted">{{ formatDate(order.createdAt) }}</p>
          </div>
          <div class="text-right">
            <p class="text-lg font-semibold">{{ formatPrice(order.total) }}</p>
            <div class="mt-2 w-48">
              <select
                :key="`${order.id}-${order.status}-${statusSelectTick}`"
                class="w-full cursor-pointer rounded-lg border border-mist bg-paper px-2 py-1.5 text-sm outline-none focus:border-moss"
                :disabled="busyId === order.id"
                :value="order.status"
                @change="changeStatus(order, ($event.target as HTMLSelectElement).value)"
              >
                <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
            </div>
          </div>
        </div>

        <ul v-if="order.items?.length" class="mt-4 space-y-1 border-t border-mist pt-3 text-sm">
          <li
            v-for="item in order.items"
            :key="item.id"
            class="flex justify-between gap-4 text-ink/80"
          >
            <span>
              {{ item.title }}
              <span class="text-muted">× {{ item.quantity }}</span>
            </span>
            <span>{{ formatPrice(item.unitPrice * item.quantity) }}</span>
          </li>
        </ul>
      </article>
    </div>

    <div
      v-if="data && data.totalPages > 1"
      class="mt-4 flex items-center justify-between text-sm text-muted"
    >
      <span>Стр. {{ data.page }} из {{ data.totalPages }}</span>
      <div class="flex gap-2">
        <UiButton size="sm" variant="secondary" :disabled="page <= 1" @click="page--">
          Назад
        </UiButton>
        <UiButton
          size="sm"
          variant="secondary"
          :disabled="page >= data.totalPages"
          @click="page++"
        >
          Вперёд
        </UiButton>
      </div>
    </div>
  </div>
</template>
