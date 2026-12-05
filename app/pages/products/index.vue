<script setup lang="ts">
import type { Paginated, Product, ProductStatus } from '~/types'

const { apiClient } = useApi()
const { success } = useNotify()
const { confirm } = useConfirm()
const { ensureWrite } = useWriteGuard()

const q = ref('')
const page = ref(1)
const loading = ref(true)
const error = ref('')
const data = ref<Paginated<Product> | null>(null)
const busyId = ref<string | null>(null)

async function load() {
  loading.value = true
  error.value = ''
  try {
    data.value = await apiClient<Paginated<Product>>('/cms/products', {
      query: {
        page: page.value,
        limit: 20,
        q: q.value || undefined,
        sort: 'newest',
      },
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

async function search() {
  page.value = 1
  await load()
}

async function setStatus(product: Product, status: ProductStatus) {
  if (!ensureWrite()) return
  busyId.value = product.id
  try {
    await apiClient(`/cms/products/${product.id}`, {
      method: 'PATCH',
      body: { status },
    })
    success(
      status === 'PUBLISHED'
        ? 'Товар опубликован'
        : status === 'ARCHIVED'
          ? 'Товар в архиве'
          : 'Статус обновлён',
    )
    await load()
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e?.data?.message || e?.message || 'Не удалось обновить статус'
  } finally {
    busyId.value = null
  }
}

async function archive(product: Product) {
  if (!ensureWrite()) return
  const ok = await confirm({
    message: 'Вы точно хотите удалить?',
    confirmLabel: 'Архивировать',
  })
  if (!ok) return
  await setStatus(product, 'ARCHIVED')
}

function goCreate() {
  if (!ensureWrite()) return
  void navigateTo('/products/new')
}
</script>

<template>
  <div>
    <PageHeader title="Товары" subtitle="Каталог CMS: создание, публикация, архив">
      <template #actions>
        <UiButton type="button" @click="goCreate">Новый товар</UiButton>
      </template>
    </PageHeader>

    <form class="mb-4 flex flex-wrap gap-2" novalidate @submit.prevent="search">
      <div class="min-w-[240px] flex-1">
        <UiInput v-model="q" placeholder="Поиск по названию, SKU…" />
      </div>
      <UiButton type="submit" variant="secondary">Найти</UiButton>
    </form>

    <LoadingBlock v-if="loading" />
    <p v-else-if="error" class="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{{ error }}</p>
    <EmptyState
      v-else-if="!data?.items.length"
      title="Товаров пока нет"
      description="Создайте первый товар в каталоге"
    >
      <UiButton type="button" @click="goCreate">Создать</UiButton>
    </EmptyState>

    <div v-else class="overflow-hidden rounded-xl border border-mist bg-surface">
      <table class="w-full text-left text-sm">
        <thead class="border-b border-mist bg-paper/70 text-xs uppercase tracking-wide text-muted">
          <tr>
            <th class="px-4 py-3 font-medium">Товар</th>
            <th class="px-4 py-3 font-medium">SKU</th>
            <th class="px-4 py-3 font-medium">Цена</th>
            <th class="px-4 py-3 font-medium">Статус</th>
            <th class="px-4 py-3 font-medium">Сток</th>
            <th class="px-4 py-3 font-medium" />
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="product in data.items"
            :key="product.id"
            class="border-b border-mist/70 last:border-0"
          >
            <td class="px-4 py-3">
              <NuxtLink
                :to="`/products/${product.id}`"
                class="font-medium text-ink hover:text-moss hover:underline"
              >
                {{ product.title }}
              </NuxtLink>
              <p class="text-xs text-muted">{{ product.category?.title }}</p>
            </td>
            <td class="px-4 py-3 text-muted">{{ product.sku }}</td>
            <td class="px-4 py-3">{{ formatPrice(product.salePrice ?? product.price) }}</td>
            <td class="px-4 py-3"><StatusBadge :status="product.status" /></td>
            <td class="px-4 py-3">{{ product.stock }}</td>
            <td class="px-4 py-3">
              <div class="flex flex-wrap justify-end gap-2">
                <UiButton
                  v-if="product.status !== 'PUBLISHED'"
                  size="sm"
                  variant="copper"
                  :loading="busyId === product.id"
                  @click="setStatus(product, 'PUBLISHED')"
                >
                  Опубликовать
                </UiButton>
                <UiButton
                  v-if="product.status !== 'ARCHIVED'"
                  size="sm"
                  variant="ghost"
                  :loading="busyId === product.id"
                  @click="archive(product)"
                >
                  В архив
                </UiButton>
                <NuxtLink :to="`/products/${product.id}`">
                  <UiButton size="sm" variant="secondary">Изменить</UiButton>
                </NuxtLink>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div
      v-if="data && data.totalPages > 1"
      class="mt-4 flex items-center justify-between text-sm text-muted"
    >
      <span>Стр. {{ data.page }} из {{ data.totalPages }} · {{ data.total }} шт.</span>
      <div class="flex gap-2">
        <UiButton
          size="sm"
          variant="secondary"
          :disabled="page <= 1"
          @click="page--"
        >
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
