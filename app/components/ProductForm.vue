<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import type { Category, Product, ProductStatus } from '~/types'
import { emptyProductFormValues, productFormSchema } from '~/schemas/productForm'

const props = defineProps<{
  initial?: Product | null
  categories: Category[]
  submitLabel?: string
}>()

const emit = defineEmits<{
  submit: [payload: Record<string, unknown>]
}>()

const saving = defineModel<boolean>('saving', { default: false })
const error = defineModel<string>('error', { default: '' })
const { ensureWrite } = useWriteGuard()

const slugTouched = ref(false)

function productToValues(product?: Product | null) {
  if (!product) return emptyProductFormValues()
  return {
    title: product.title || '',
    slug: product.slug || '',
    sku: product.sku || '',
    categoryId: product.categoryId || '',
    price: product.price != null ? String(product.price) : '',
    salePrice: product.salePrice != null ? String(product.salePrice) : '',
    stock: product.stock != null ? String(product.stock) : '',
    status: (product.status || 'DRAFT') as ProductStatus,
    description: product.description || '',
    widthMm: product.widthMm != null ? String(product.widthMm) : '',
    heightMm: product.heightMm != null ? String(product.heightMm) : '',
    depthMm: product.depthMm != null ? String(product.depthMm) : '',
    brand: product.brand || '',
    material: product.material || '',
    color: product.color || '',
    style: product.style || '',
    room: product.room || '',
    furnitureType: product.furnitureType || '',
    collection: product.collection || '',
    leadTimeDays: product.leadTimeDays != null ? String(product.leadTimeDays) : '',
    imageUrl: product.images?.[0]?.url || '',
    isNew: Boolean(product.isNew),
    isSale: Boolean(product.isSale),
  }
}

const { handleSubmit, defineField, errors, resetForm, setFieldValue } = useForm({
  validationSchema: toTypedSchema(productFormSchema),
  initialValues: productToValues(props.initial),
  validateOnMount: false,
})

const fieldOpts = { validateOnBlur: true, validateOnModelUpdate: false } as const

const [title, titleAttrs] = defineField('title', fieldOpts)
const [slug, slugAttrs] = defineField('slug', fieldOpts)
const [sku, skuAttrs] = defineField('sku', fieldOpts)
const [categoryId, categoryIdAttrs] = defineField('categoryId', fieldOpts)
const [price, priceAttrs] = defineField('price', fieldOpts)
const [salePrice, salePriceAttrs] = defineField('salePrice', fieldOpts)
const [stock, stockAttrs] = defineField('stock', fieldOpts)
const [status, statusAttrs] = defineField('status', fieldOpts)
const [description, descriptionAttrs] = defineField('description', fieldOpts)
const [widthMm, widthMmAttrs] = defineField('widthMm', fieldOpts)
const [heightMm, heightMmAttrs] = defineField('heightMm', fieldOpts)
const [depthMm, depthMmAttrs] = defineField('depthMm', fieldOpts)
const [brand, brandAttrs] = defineField('brand', fieldOpts)
const [material, materialAttrs] = defineField('material', fieldOpts)
const [color, colorAttrs] = defineField('color', fieldOpts)
const [style, styleAttrs] = defineField('style', fieldOpts)
const [room, roomAttrs] = defineField('room', fieldOpts)
const [furnitureType, furnitureTypeAttrs] = defineField('furnitureType', fieldOpts)
const [collection, collectionAttrs] = defineField('collection', fieldOpts)
const [leadTimeDays, leadTimeDaysAttrs] = defineField('leadTimeDays', fieldOpts)
const [imageUrl] = defineField('imageUrl', fieldOpts)
const [isNew] = defineField('isNew', fieldOpts)
const [isSale] = defineField('isSale', fieldOpts)

watch(
  () => props.initial,
  (product) => {
    slugTouched.value = Boolean(product)
    resetForm({ values: productToValues(product) })
  },
  { immediate: true },
)

watch(title, (value) => {
  if (slugTouched.value) return
  setFieldValue('slug', slugify(value || ''))
})

const statusOptions = [
  { value: 'DRAFT', label: 'Черновик' },
  { value: 'PUBLISHED', label: 'Опубликован' },
  { value: 'ARCHIVED', label: 'Архив' },
]

const categoryOptions = computed(() => [
  { value: '', label: 'Выберите категорию' },
  ...props.categories.map((c) => ({ value: c.id, label: c.title })),
])

function numOrNull(v: string | null | undefined) {
  if (v == null || v.trim() === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

const onSubmit = handleSubmit((formValues) => {
  if (!ensureWrite()) return
  error.value = ''
  const payload: Record<string, unknown> = {
    slug: formValues.slug.trim(),
    sku: formValues.sku.trim(),
    title: formValues.title.trim(),
    description: formValues.description.trim(),
    price: Number(formValues.price),
    salePrice: numOrNull(formValues.salePrice),
    stock: Number(formValues.stock) || 0,
    status: formValues.status as ProductStatus,
    isNew: formValues.isNew,
    isSale: formValues.isSale,
    widthMm: numOrNull(formValues.widthMm),
    heightMm: numOrNull(formValues.heightMm),
    depthMm: numOrNull(formValues.depthMm),
    leadTimeDays: numOrNull(formValues.leadTimeDays),
    brand: formValues.brand || null,
    collection: formValues.collection || null,
    room: formValues.room || null,
    style: formValues.style || null,
    material: formValues.material || null,
    color: formValues.color || null,
    furnitureType: formValues.furnitureType || null,
    categoryId: formValues.categoryId,
  }

  payload.images = formValues.imageUrl.trim()
    ? [{ url: formValues.imageUrl.trim(), alt: formValues.title, sortOrder: 0 }]
    : []

  emit('submit', payload)
})
</script>

<template>
  <form
    id="product-form"
    class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22.5rem] lg:items-start"
    novalidate
    @submit.prevent="onSubmit"
  >
    <div class="min-w-0 space-y-6 lg:col-span-2">
      <FormErrors :message="error" />
    </div>
    <div class="min-w-0 space-y-6">
      <div class="grid gap-4 lg:grid-cols-2">
        <UiInput v-model="title" v-bind="titleAttrs" label="Название" required :error="errors.title" />
        <UiInput
          v-model="slug"
          v-bind="slugAttrs"
          label="Slug"
          required
          :error="errors.slug"
          @update:model-value="slugTouched = true"
        />
        <UiInput v-model="sku" v-bind="skuAttrs" label="SKU" required :error="errors.sku" />
        <UiSelect
          v-model="categoryId"
          v-bind="categoryIdAttrs"
          label="Категория"
          required
          :options="categoryOptions"
          :error="errors.categoryId"
        />
        <UiInput v-model="price" v-bind="priceAttrs" label="Цена" type="number" required :error="errors.price" />
        <UiInput
          v-model="salePrice"
          v-bind="salePriceAttrs"
          label="Цена со скидкой"
          type="number"
          :error="errors.salePrice"
        />
        <UiInput v-model="stock" v-bind="stockAttrs" label="Остаток" type="number" :error="errors.stock" />
        <UiSelect
          v-model="status"
          v-bind="statusAttrs"
          label="Статус"
          :options="statusOptions"
          :error="errors.status"
        />
      </div>

      <UiTextarea
        v-model="description"
        v-bind="descriptionAttrs"
        label="Описание"
        required
        :rows="5"
        :error="errors.description"
      />

      <div class="grid gap-4 lg:grid-cols-3">
        <UiInput v-model="widthMm" v-bind="widthMmAttrs" label="Ширина, мм" type="number" :error="errors.widthMm" />
        <UiInput v-model="heightMm" v-bind="heightMmAttrs" label="Высота, мм" type="number" :error="errors.heightMm" />
        <UiInput v-model="depthMm" v-bind="depthMmAttrs" label="Глубина, мм" type="number" :error="errors.depthMm" />
        <UiInput v-model="brand" v-bind="brandAttrs" label="Бренд" :error="errors.brand" />
        <UiInput v-model="material" v-bind="materialAttrs" label="Материал" :error="errors.material" />
        <UiInput v-model="color" v-bind="colorAttrs" label="Цвет" :error="errors.color" />
        <UiInput v-model="style" v-bind="styleAttrs" label="Стиль" :error="errors.style" />
        <UiInput v-model="room" v-bind="roomAttrs" label="Комната" :error="errors.room" />
        <UiInput
          v-model="furnitureType"
          v-bind="furnitureTypeAttrs"
          label="Тип мебели"
          :error="errors.furnitureType"
        />
        <UiInput v-model="collection" v-bind="collectionAttrs" label="Коллекция" :error="errors.collection" />
        <UiInput
          v-model="leadTimeDays"
          v-bind="leadTimeDaysAttrs"
          label="Срок, дней"
          type="number"
          :error="errors.leadTimeDays"
        />
      </div>
    </div>

    <aside class="space-y-4 lg:sticky lg:top-22">
      <ProductImageField v-model="imageUrl" />
      <div class="flex flex-col gap-3">
        <label class="inline-flex cursor-pointer items-center gap-2 text-sm">
          <input v-model="isNew" type="checkbox" class="accent-moss" />
          Новинка
        </label>
        <label class="inline-flex cursor-pointer items-center gap-2 text-sm">
          <input v-model="isSale" type="checkbox" class="accent-moss" />
          Распродажа
        </label>
      </div>
    </aside>
  </form>
</template>
