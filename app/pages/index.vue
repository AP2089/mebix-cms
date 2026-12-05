<script setup lang="ts">
import type { ChartData } from 'chart.js'
import type { ContactMessage, Order, OrderStatus, Paginated, Product, ProductStatus } from '~/types'
import BarSimpleChart from '~/components/charts/BarSimpleChart.vue'
import OrdersTrendChart from '~/components/charts/OrdersTrendChart.vue'
import StatusDoughnutChart from '~/components/charts/StatusDoughnutChart.vue'

const { apiClient } = useApi()

const loading = ref(true)
const error = ref('')
const stats = reactive({
  products: 0,
  orders: 0,
  messages: 0,
  unread: 0,
  revenue: 0,
})

const ordersTrend = ref<ChartData<'line'>>({ labels: [], datasets: [] })
const orderStatusChart = ref<ChartData<'doughnut'>>({ labels: [], datasets: [] })
const productStatusChart = ref<ChartData<'doughnut'>>({ labels: [], datasets: [] })
const messagesChart = ref<ChartData<'bar'>>({ labels: [], datasets: [] })

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: 'Новый',
  CONFIRMED: 'Подтверждён',
  IN_PRODUCTION: 'В производстве',
  SHIPPED: 'Отправлен',
  COMPLETED: 'Завершён',
  CANCELLED: 'Отменён',
}

const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  DRAFT: 'Черновик',
  PUBLISHED: 'Опубликован',
  ARCHIVED: 'Архив',
}

const COLORS = {
  moss: '#3d5a45',
  mossSoft: 'rgba(61, 90, 69, 0.18)',
  copper: '#b87333',
  copperSoft: 'rgba(184, 115, 51, 0.7)',
  muted: '#6b7280',
  warn: '#b45309',
  danger: '#b91c1c',
  ok: '#15803d',
}

function lastDays(count: number) {
  const days: string[] = []
  const now = new Date()
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now)
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().slice(0, 10))
  }
  return days
}

function buildCharts(orders: Order[], products: Product[], messages: ContactMessage[]) {
  const days = lastDays(14)
  const ordersByDay = Object.fromEntries(days.map((d) => [d, 0])) as Record<string, number>
  const revenueByDay = Object.fromEntries(days.map((d) => [d, 0])) as Record<string, number>

  for (const order of orders) {
    if (order.status === 'CANCELLED') continue
    const key = order.createdAt.slice(0, 10)
    if (key in ordersByDay) {
      ordersByDay[key] += 1
      revenueByDay[key] += Number(order.total) || 0
    }
  }

  ordersTrend.value = {
    labels: days.map((d) => {
      const [, m, day] = d.split('-')
      return `${day}.${m}`
    }),
    datasets: [
      {
        label: 'Заказы',
        data: days.map((d) => ordersByDay[d]),
        borderColor: COLORS.moss,
        backgroundColor: COLORS.mossSoft,
        fill: true,
        tension: 0.35,
        yAxisID: 'y',
      },
      {
        label: 'Выручка, ₽',
        data: days.map((d) => revenueByDay[d]),
        borderColor: COLORS.copper,
        backgroundColor: 'transparent',
        tension: 0.35,
        yAxisID: 'y1',
      },
    ],
  }

  const orderStatusCount = new Map<string, number>()
  for (const order of orders) {
    orderStatusCount.set(order.status, (orderStatusCount.get(order.status) || 0) + 1)
  }
  const orderEntries = [...orderStatusCount.entries()]
  orderStatusChart.value = {
    labels: orderEntries.length
      ? orderEntries.map(([status]) => ORDER_STATUS_LABELS[status as OrderStatus] || status)
      : ['Нет данных'],
    datasets: [
      {
        data: orderEntries.length ? orderEntries.map(([, count]) => count) : [1],
        backgroundColor: orderEntries.length
          ? [COLORS.copper, COLORS.moss, COLORS.warn, COLORS.ok, '#2f4a38', COLORS.danger]
          : ['#d5d8dc'],
        borderWidth: 0,
      },
    ],
  }

  const productStatusCount = new Map<string, number>()
  for (const product of products) {
    productStatusCount.set(product.status, (productStatusCount.get(product.status) || 0) + 1)
  }
  const productEntries = [...productStatusCount.entries()]
  productStatusChart.value = {
    labels: productEntries.length
      ? productEntries.map(([status]) => PRODUCT_STATUS_LABELS[status as ProductStatus] || status)
      : ['Нет данных'],
    datasets: [
      {
        data: productEntries.length ? productEntries.map(([, count]) => count) : [1],
        backgroundColor: productEntries.length
          ? [COLORS.muted, COLORS.moss, COLORS.warn]
          : ['#d5d8dc'],
        borderWidth: 0,
      },
    ],
  }

  const unread = messages.filter((m) => !m.isRead).length
  const read = messages.length - unread
  messagesChart.value = {
    labels: ['Прочитано', 'Новые'],
    datasets: [
      {
        data: [read, unread],
        backgroundColor: [COLORS.moss, COLORS.copper],
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  }
}

async function loadDashboard() {
  loading.value = true
  error.value = ''
  try {
    const [productsPage, ordersPage, messagesPage, productsAll, ordersAll] = await Promise.all([
      apiClient<Paginated<Product>>('/cms/products', { query: { page: 1, limit: 1 } }),
      apiClient<Paginated<Order>>('/cms/orders', { query: { page: 1, limit: 1 } }),
      apiClient<Paginated<ContactMessage>>('/cms/messages', { query: { page: 1, limit: 100 } }),
      apiClient<Paginated<Product>>('/cms/products', { query: { page: 1, limit: 100, sort: 'newest' } }),
      apiClient<Paginated<Order>>('/cms/orders', { query: { page: 1, limit: 100 } }),
    ])

    stats.products = productsPage.total
    stats.orders = ordersPage.total
    stats.messages = messagesPage.total
    stats.unread = messagesPage.items.filter((m) => !m.isRead).length
    stats.revenue = ordersAll.items
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0)

    buildCharts(ordersAll.items, productsAll.items, messagesPage.items)
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e?.data?.message || e?.message || 'Не удалось загрузить дашборд'
  } finally {
    loading.value = false
  }
}

onMounted(loadDashboard)

const { on, SOCKET_EVENTS } = useSocket()
on(SOCKET_EVENTS.ORDER_CREATED, () => {
  void loadDashboard()
})
on(SOCKET_EVENTS.ORDER_UPDATED, () => {
  void loadDashboard()
})
on(SOCKET_EVENTS.MESSAGE_CREATED, () => {
  void loadDashboard()
})
on(SOCKET_EVENTS.MESSAGE_UPDATED, () => {
  void loadDashboard()
})
on(SOCKET_EVENTS.MESSAGE_DELETED, () => {
  void loadDashboard()
})

const cards = computed(() => [
  { label: 'Товары', value: String(stats.products), to: '/products', hint: 'в каталоге CMS' },
  { label: 'Заказы', value: String(stats.orders), to: '/orders', hint: 'всего заказов' },
  {
    label: 'Выручка',
    value: formatPrice(stats.revenue),
    to: '/orders',
    hint: 'по загруженным заказам',
  },
  {
    label: 'Сообщения',
    value: String(stats.messages),
    to: '/messages',
    hint: stats.unread ? `${stats.unread} непрочитанных` : 'все прочитаны',
  },
])
</script>

<template>
  <div>
    <PageHeader title="Дашборд" subtitle="Обзор каталога, заказов и обращений" />

    <LoadingBlock v-if="loading" />

    <p v-else-if="error" class="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
      {{ error }}
    </p>

    <template v-else>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <NuxtLink
          v-for="card in cards"
          :key="card.label"
          :to="card.to"
          class="group cursor-pointer rounded-xl border border-mist bg-surface p-5 transition hover:border-moss/40 hover:shadow-sm"
        >
          <p class="text-sm font-medium text-muted">{{ card.label }}</p>
          <p class="mt-3 text-3xl font-semibold tracking-tight text-ink">{{ card.value }}</p>
          <p class="mt-2 text-xs text-moss group-hover:underline">{{ card.hint }} →</p>
        </NuxtLink>
      </div>

      <div class="mt-6 grid gap-4 lg:grid-cols-2">
        <section class="rounded-xl border border-mist bg-surface p-5">
          <h3 class="text-sm font-semibold text-ink">Заказы и выручка · 14 дней</h3>
          <p class="mt-1 text-xs text-muted">Динамика по дате создания заказа</p>
          <ClientOnly>
            <OrdersTrendChart
              :key="`trend-${ordersTrend.labels?.length}-${stats.orders}`"
              class="mt-4"
              :data="ordersTrend"
            />
            <template #fallback>
              <div class="mt-4 flex h-64 items-center justify-center text-sm text-muted">
                Загрузка графика…
              </div>
            </template>
          </ClientOnly>
        </section>

        <section class="rounded-xl border border-mist bg-surface p-5">
          <h3 class="text-sm font-semibold text-ink">Статусы заказов</h3>
          <p class="mt-1 text-xs text-muted">Распределение по текущему статусу</p>
          <ClientOnly>
            <StatusDoughnutChart
              :key="`orders-${orderStatusChart.labels?.join('-')}`"
              class="mt-4"
              :data="orderStatusChart"
            />
            <template #fallback>
              <div class="mt-4 flex h-64 items-center justify-center text-sm text-muted">
                Загрузка графика…
              </div>
            </template>
          </ClientOnly>
        </section>

        <section class="rounded-xl border border-mist bg-surface p-5">
          <h3 class="text-sm font-semibold text-ink">Товары по статусу</h3>
          <p class="mt-1 text-xs text-muted">Черновики, публикация, архив</p>
          <ClientOnly>
            <StatusDoughnutChart
              :key="`products-${productStatusChart.labels?.join('-')}`"
              class="mt-4"
              :data="productStatusChart"
            />
            <template #fallback>
              <div class="mt-4 flex h-64 items-center justify-center text-sm text-muted">
                Загрузка графика…
              </div>
            </template>
          </ClientOnly>
        </section>

        <section class="rounded-xl border border-mist bg-surface p-5">
          <h3 class="text-sm font-semibold text-ink">Сообщения</h3>
          <p class="mt-1 text-xs text-muted">Прочитанные и новые обращения</p>
          <ClientOnly>
            <BarSimpleChart
              :key="`messages-${messagesChart.datasets?.[0]?.data?.join('-')}`"
              class="mt-4"
              :data="messagesChart"
            />
            <template #fallback>
              <div class="mt-4 flex h-64 items-center justify-center text-sm text-muted">
                Загрузка графика…
              </div>
            </template>
          </ClientOnly>
        </section>
      </div>
    </template>
  </div>
</template>
