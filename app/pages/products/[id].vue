<script setup lang="ts">
import type { Category, Product } from '~/types'

const route = useRoute()
const { apiClient } = useApi()
const { success } = useNotify()
const { saving, disabled, label, activate, deactivate } = useProductHeaderActions()

const id = computed(() => String(route.params.id))
const product = ref<Product | null>(null)
const categories = ref<Category[]>([])
const loading = ref(true)
const error = ref('')

label.value = 'Сохранить'
activate()

watch(
  [loading, product, saving],
  () => {
    disabled.value = loading.value || !product.value || saving.value
  },
  { immediate: true },
)

onUnmounted(deactivate)

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [p, cats] = await Promise.all([
      apiClient<Product>(`/cms/products/${id.value}`),
      apiClient<{ items: Category[] }>('/cms/categories'),
    ])
    product.value = p
    categories.value = cats.items
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e?.data?.message || e?.message || 'Товар не найден'
  } finally {
    loading.value = false
  }
}

onMounted(load)
watch(id, load)

async function onSubmit(payload: Record<string, unknown>) {
  saving.value = true
  error.value = ''
  try {
    product.value = await apiClient<Product>(`/cms/products/${id.value}`, {
      method: 'PATCH',
      body: payload,
    })
    success('Товар сохранён')
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e?.data?.message || e?.message || 'Ошибка сохранения'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader :title="product?.title || 'Редактирование'">
      <template #actions>
        <StatusBadge v-if="product" :status="product.status" />
      </template>
    </PageHeader>

    <LoadingBlock v-if="loading" />
    <p v-else-if="!product" class="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
      {{ error || 'Товар не найден' }}
    </p>
    <div v-else class="w-full rounded-xl border border-mist bg-surface p-6">
      <ProductForm
        v-model:saving="saving"
        v-model:error="error"
        :initial="product"
        :categories="categories"
        submit-label="Сохранить"
        @submit="onSubmit"
      />
    </div>
  </div>
</template>
