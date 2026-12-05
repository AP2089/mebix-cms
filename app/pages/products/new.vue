<script setup lang="ts">
import type { Category, Product } from '~/types'

const { apiClient } = useApi()
const { success } = useNotify()
const { saving, disabled, label, activate, deactivate } = useProductHeaderActions()

const categories = ref<Category[]>([])
const error = ref('')
const loading = ref(true)

label.value = 'Создать'
activate()
disabled.value = true

watch(loading, (v) => {
  disabled.value = v || saving.value
})

watch(saving, (v) => {
  disabled.value = loading.value || v
})

onUnmounted(deactivate)

onMounted(async () => {
  try {
    const res = await apiClient<{ items: Category[] }>('/cms/categories')
    categories.value = res.items
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e?.data?.message || e?.message || 'Не удалось загрузить категории'
  } finally {
    loading.value = false
  }
})

async function onSubmit(payload: Record<string, unknown>) {
  saving.value = true
  error.value = ''
  try {
    const product = await apiClient<Product>('/cms/products', {
      method: 'POST',
      body: payload,
    })
    success('Товар создан')
    await navigateTo(`/products/${product.id}`)
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e?.data?.message || e?.message || 'Ошибка создания'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader
      title="Новый товар"
      subtitle="Создание карточки в каталоге"
      back-to="/products"
      back-label="К списку товаров"
    />
    <LoadingBlock v-if="loading" />
    <div v-else class="w-full rounded-xl border border-mist bg-surface p-6">
      <ProductForm
        v-model:saving="saving"
        v-model:error="error"
        :categories="categories"
        submit-label="Создать"
        @submit="onSubmit"
      />
    </div>
  </div>
</template>
