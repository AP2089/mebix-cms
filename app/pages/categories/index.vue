<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import type { Category } from '~/types'
import { categoryFormSchema } from '~/schemas/categoryForm'

const { apiClient } = useApi()
const { success } = useNotify()
const { confirm } = useConfirm()
const { ensureWrite } = useWriteGuard()

const items = ref<Category[]>([])
const loading = ref(true)
const error = ref('')
const saving = ref(false)
const editingId = ref<string | null>(null)

const emptyValues = {
  title: '',
  slug: '',
  description: '',
  imageUrl: '',
  sortOrder: '',
}

const { handleSubmit, defineField, errors, resetForm, setFieldValue } = useForm({
  validationSchema: toTypedSchema(categoryFormSchema),
  initialValues: { ...emptyValues },
  validateOnMount: false,
})

const fieldOpts = { validateOnBlur: true, validateOnModelUpdate: false } as const
const [title, titleAttrs] = defineField('title', fieldOpts)
const [slug, slugAttrs] = defineField('slug', fieldOpts)
const [description, descriptionAttrs] = defineField('description', fieldOpts)
const [imageUrl, imageUrlAttrs] = defineField('imageUrl', fieldOpts)
const [sortOrder, sortOrderAttrs] = defineField('sortOrder', fieldOpts)

function clearForm() {
  editingId.value = null
  resetForm({ values: { ...emptyValues } })
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const res = await apiClient<{ items: Category[] }>('/cms/categories')
    items.value = res.items
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e?.data?.message || e?.message || 'Ошибка загрузки'
  } finally {
    loading.value = false
  }
}

onMounted(load)

watch(title, (value) => {
  if (editingId.value) return
  setFieldValue('slug', slugify(value || ''))
})

function startEdit(cat: Category) {
  if (!ensureWrite()) return
  editingId.value = cat.id
  resetForm({
    values: {
      title: cat.title,
      slug: cat.slug,
      description: cat.description || '',
      imageUrl: cat.imageUrl || '',
      sortOrder: cat.sortOrder != null ? String(cat.sortOrder) : '',
    },
  })
}

const onSubmit = handleSubmit(async (formValues) => {
  if (!ensureWrite()) return
  saving.value = true
  error.value = ''
  const body = {
    title: formValues.title.trim(),
    slug: formValues.slug.trim(),
    description: formValues.description?.trim() || null,
    imageUrl: formValues.imageUrl.trim() || null,
    sortOrder: Number(formValues.sortOrder) || 0,
  }
  try {
    if (editingId.value) {
      await apiClient(`/cms/categories/${editingId.value}`, {
        method: 'PATCH',
        body,
      })
      success('Категория сохранена')
    } else {
      await apiClient('/cms/categories', { method: 'POST', body })
      success('Категория создана')
    }
    clearForm()
    await load()
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e?.data?.message || e?.message || 'Ошибка сохранения'
  } finally {
    saving.value = false
  }
})

async function remove(cat: Category) {
  if (!ensureWrite()) return
  const ok = await confirm({
    message: 'Вы точно хотите удалить?',
    confirmLabel: 'Удалить',
  })
  if (!ok) return
  try {
    await apiClient(`/cms/categories/${cat.id}`, { method: 'DELETE' })
    if (editingId.value === cat.id) clearForm()
    success('Категория удалена')
    await load()
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e?.data?.message || e?.message || 'Не удалось удалить'
  }
}
</script>

<template>
  <div>
    <PageHeader title="Категории" subtitle="CRUD категорий каталога" />

    <div class="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div>
        <LoadingBlock v-if="loading" />
        <p v-else-if="error && !items.length" class="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {{ error }}
        </p>
        <EmptyState
          v-else-if="!items.length"
          title="Категорий нет"
          description="Создайте первую справа"
        />
        <div v-else class="overflow-hidden rounded-xl border border-mist bg-surface">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-mist bg-paper/70 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th class="px-4 py-3 font-medium">Название</th>
                <th class="px-4 py-3 font-medium">Slug</th>
                <th class="px-4 py-3 font-medium">Порядок</th>
                <th class="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="cat in items"
                :key="cat.id"
                class="border-b border-mist/70 last:border-0"
              >
                <td class="px-4 py-3 font-medium">{{ cat.title }}</td>
                <td class="px-4 py-3 text-muted">{{ cat.slug }}</td>
                <td class="px-4 py-3">{{ cat.sortOrder ?? 0 }}</td>
                <td class="px-4 py-3">
                  <div class="flex justify-end gap-2">
                    <UiButton size="sm" variant="secondary" @click="startEdit(cat)">
                      Изменить
                    </UiButton>
                    <UiButton size="sm" variant="ghost" @click="remove(cat)">Удалить</UiButton>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <aside class="h-fit rounded-xl border border-mist bg-surface p-5">
        <h3 class="mb-4 text-base font-semibold">
          {{ editingId ? 'Редактирование' : 'Новая категория' }}
        </h3>
        <form class="space-y-3" novalidate @submit.prevent="onSubmit">
          <FormErrors :message="error" />
          <UiInput v-model="title" v-bind="titleAttrs" label="Название" required :error="errors.title" />
          <UiInput v-model="slug" v-bind="slugAttrs" label="Slug" required :error="errors.slug" />
          <UiTextarea
            v-model="description"
            v-bind="descriptionAttrs"
            label="Описание"
            :rows="3"
            :error="errors.description"
          />
          <UiInput
            v-model="imageUrl"
            v-bind="imageUrlAttrs"
            label="Image URL"
            type="url"
            :error="errors.imageUrl"
          />
          <UiInput
            v-model="sortOrder"
            v-bind="sortOrderAttrs"
            label="Порядок"
            type="number"
            :error="errors.sortOrder"
          />
          <div class="flex gap-2">
            <UiButton type="submit" :loading="saving">
              {{ editingId ? 'Сохранить' : 'Создать' }}
            </UiButton>
            <UiButton v-if="editingId" type="button" variant="ghost" @click="clearForm">
              Сброс
            </UiButton>
          </div>
        </form>
      </aside>
    </div>
  </div>
</template>
