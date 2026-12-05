<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import type { ConstructorOption, ConstructorType } from '~/types'
import { constructorOptionFormSchema } from '~/schemas/constructorOptionForm'

const { apiClient } = useApi()
const { success } = useNotify()
const { confirm } = useConfirm()
const { ensureWrite } = useWriteGuard()

const types = ref<ConstructorType[]>([])
const selectedId = ref<string | null>(null)
const loading = ref(true)
const error = ref('')
const saving = ref(false)

const editOption = ref<ConstructorOption | null>(null)

const emptyOptionValues = {
  groupKey: '',
  groupTitle: '',
  key: '',
  title: '',
  priceDelta: '',
  swatch: '',
  sortOrder: '',
  isDefault: false,
}

const { handleSubmit, defineField, errors, resetForm } = useForm({
  validationSchema: toTypedSchema(constructorOptionFormSchema),
  initialValues: { ...emptyOptionValues },
  validateOnMount: false,
})

const fieldOpts = { validateOnBlur: true, validateOnModelUpdate: false } as const
const [title, titleAttrs] = defineField('title', fieldOpts)
const [key, keyAttrs] = defineField('key', fieldOpts)
const [groupTitle, groupTitleAttrs] = defineField('groupTitle', fieldOpts)
const [groupKey, groupKeyAttrs] = defineField('groupKey', fieldOpts)
const [priceDelta, priceDeltaAttrs] = defineField('priceDelta', fieldOpts)
const [sortOrder, sortOrderAttrs] = defineField('sortOrder', fieldOpts)
const [swatch, swatchAttrs] = defineField('swatch', fieldOpts)
const [isDefault] = defineField('isDefault', fieldOpts)

const selected = computed(() => types.value.find((t) => t.id === selectedId.value) || null)

async function load() {
  loading.value = true
  error.value = ''
  try {
    const res = await apiClient<{ items: ConstructorType[] }>('/constructor/types')
    types.value = res.items
    if (!selectedId.value && types.value[0]) {
      selectedId.value = types.value[0].id
    }
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e?.data?.message || e?.message || 'Ошибка загрузки'
  } finally {
    loading.value = false
  }
}

onMounted(load)

function startEdit(opt: ConstructorOption) {
  if (!ensureWrite()) return
  editOption.value = opt
  resetForm({
    values: {
      groupKey: opt.groupKey,
      groupTitle: opt.groupTitle,
      key: opt.key,
      title: opt.title,
      priceDelta: String(opt.priceDelta ?? ''),
      swatch: opt.swatch || '',
      sortOrder: String(opt.sortOrder ?? ''),
      isDefault: Boolean(opt.isDefault),
    },
  })
}

function cancelEdit() {
  editOption.value = null
  resetForm({ values: { ...emptyOptionValues } })
}

const saveOption = handleSubmit(async (formValues) => {
  if (!editOption.value) return
  if (!ensureWrite()) return
  saving.value = true
  error.value = ''
  try {
    await apiClient(`/cms/constructor/options/${editOption.value.id}`, {
      method: 'PATCH',
      body: {
        groupKey: formValues.groupKey.trim(),
        groupTitle: formValues.groupTitle.trim(),
        key: formValues.key.trim(),
        title: formValues.title.trim(),
        priceDelta: Number(formValues.priceDelta) || 0,
        swatch: formValues.swatch?.trim() || null,
        sortOrder: Number(formValues.sortOrder) || 0,
        isDefault: formValues.isDefault,
      },
    })
    cancelEdit()
    success('Опция сохранена')
    await load()
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e?.data?.message || e?.message || 'Не удалось сохранить опцию'
  } finally {
    saving.value = false
  }
})

async function removeOption(opt: ConstructorOption) {
  if (!ensureWrite()) return
  const ok = await confirm({
    message: 'Вы точно хотите удалить?',
    confirmLabel: 'Удалить',
  })
  if (!ok) return
  try {
    await apiClient(`/cms/constructor/options/${opt.id}`, { method: 'DELETE' })
    if (editOption.value?.id === opt.id) cancelEdit()
    success('Опция удалена')
    await load()
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e?.data?.message || e?.message || 'Не удалось удалить'
  }
}

const groupedOptions = computed(() => {
  if (!selected.value) return [] as Array<{ groupKey: string; groupTitle: string; items: ConstructorOption[] }>
  const map = new Map<string, { groupKey: string; groupTitle: string; items: ConstructorOption[] }>()
  for (const opt of selected.value.options) {
    const key = opt.groupKey
    if (!map.has(key)) {
      map.set(key, { groupKey: opt.groupKey, groupTitle: opt.groupTitle, items: [] })
    }
    map.get(key)!.items.push(opt)
  }
  return [...map.values()]
})
</script>

<template>
  <div>
    <PageHeader
      title="Конструктор"
      subtitle="Типы мебели и опции, редактирование"
    />

    <LoadingBlock v-if="loading" />
    <p v-else-if="error && !types.length" class="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
      {{ error }}
    </p>

    <EmptyState
      v-else-if="!types.length"
      title="Типов конструктора нет"
      description="Добавьте типы через seed или API"
    />

    <div v-else class="grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside class="h-fit rounded-xl border border-mist bg-surface p-3">
        <p class="mb-2 px-2 text-xs font-medium uppercase tracking-wide text-muted">Типы</p>
        <button
          v-for="type in types"
          :key="type.id"
          type="button"
          class="mb-1 w-full cursor-pointer rounded-lg px-3 py-2.5 text-left text-sm transition"
          :class="
            selectedId === type.id
              ? 'bg-moss/10 font-medium text-moss'
              : 'text-ink/80 hover:bg-paper'
          "
          @click="selectedId = type.id; cancelEdit()"
        >
          {{ type.title }}
        </button>
      </aside>

      <div v-if="selected" class="space-y-4">
        <div class="rounded-xl border border-mist bg-surface p-5">
          <h3 class="text-lg font-semibold">{{ selected.title }}</h3>
          <p v-if="selected.description" class="mt-1 text-sm text-muted">
            {{ selected.description }}
          </p>
          <div class="mt-4 grid gap-3 text-sm sm:grid-cols-3">
            <div class="rounded-lg bg-paper px-3 py-2">
              <p class="text-xs text-muted">База</p>
              <p class="font-medium">{{ formatPrice(selected.basePrice) }}</p>
            </div>
            <div class="rounded-lg bg-paper px-3 py-2">
              <p class="text-xs text-muted">За м²</p>
              <p class="font-medium">{{ formatPrice(selected.pricePerM2) }}</p>
            </div>
            <div class="rounded-lg bg-paper px-3 py-2">
              <p class="text-xs text-muted">Габариты, мм</p>
              <p class="font-medium">
                {{ selected.minWidthMm }}–{{ selected.maxWidthMm }} /
                {{ selected.minHeightMm }}–{{ selected.maxHeightMm }} /
                {{ selected.minDepthMm }}–{{ selected.maxDepthMm }}
              </p>
            </div>
          </div>
        </div>

        <FormErrors :message="error" />

        <div
          v-for="group in groupedOptions"
          :key="group.groupKey"
          class="overflow-hidden rounded-xl border border-mist bg-surface"
        >
          <div class="border-b border-mist bg-paper/70 px-4 py-3">
            <h4 class="text-sm font-semibold">{{ group.groupTitle }}</h4>
            <p class="text-xs text-muted">{{ group.groupKey }}</p>
          </div>
          <table class="w-full text-left text-sm">
            <thead class="text-xs uppercase tracking-wide text-muted">
              <tr>
                <th class="px-4 py-2 font-medium">Опция</th>
                <th class="px-4 py-2 font-medium">Ключ</th>
                <th class="px-4 py-2 font-medium">Δ цена</th>
                <th class="px-4 py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="opt in group.items"
                :key="opt.id"
                class="border-t border-mist/70"
              >
                <td class="px-4 py-3">
                  <span class="font-medium">{{ opt.title }}</span>
                  <UiBadge v-if="opt.isDefault" class="ml-2" tone="moss">default</UiBadge>
                </td>
                <td class="px-4 py-3 text-muted">{{ opt.key }}</td>
                <td class="px-4 py-3">{{ formatPrice(opt.priceDelta) }}</td>
                <td class="px-4 py-3">
                  <div class="flex justify-end gap-2">
                    <UiButton size="sm" variant="secondary" @click="startEdit(opt)">
                      Изменить
                    </UiButton>
                    <UiButton size="sm" variant="ghost" @click="removeOption(opt)">
                      Удалить
                    </UiButton>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div
          v-if="editOption"
          class="rounded-xl border border-copper/30 bg-surface p-5 shadow-sm"
        >
          <h4 class="mb-4 text-base font-semibold">Редактирование опции</h4>
          <form class="grid gap-3 sm:grid-cols-2" novalidate @submit.prevent="saveOption">
            <UiInput v-model="title" v-bind="titleAttrs" label="Название" required :error="errors.title" />
            <UiInput v-model="key" v-bind="keyAttrs" label="Ключ" required :error="errors.key" />
            <UiInput
              v-model="groupTitle"
              v-bind="groupTitleAttrs"
              label="Группа"
              required
              :error="errors.groupTitle"
            />
            <UiInput
              v-model="groupKey"
              v-bind="groupKeyAttrs"
              label="Ключ группы"
              required
              :error="errors.groupKey"
            />
            <UiInput
              v-model="priceDelta"
              v-bind="priceDeltaAttrs"
              label="Дельта цены"
              type="number"
              :error="errors.priceDelta"
            />
            <UiInput
              v-model="sortOrder"
              v-bind="sortOrderAttrs"
              label="Порядок"
              type="number"
              :error="errors.sortOrder"
            />
            <UiInput v-model="swatch" v-bind="swatchAttrs" label="Swatch" :error="errors.swatch" />
            <label class="flex items-end gap-2 pb-2 text-sm">
              <input v-model="isDefault" type="checkbox" class="accent-moss" />
              По умолчанию
            </label>
            <div class="flex gap-2 sm:col-span-2">
              <UiButton type="submit" :loading="saving">Сохранить</UiButton>
              <UiButton type="button" variant="ghost" @click="cancelEdit">Отмена</UiButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
