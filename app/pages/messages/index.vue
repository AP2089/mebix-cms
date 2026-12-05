<script setup lang="ts">
import type { ContactMessage, Paginated } from '~/types'

const { apiClient } = useApi()
const { success } = useNotify()
const { confirm } = useConfirm()
const { ensureWrite } = useWriteGuard()

const page = ref(1)
const loading = ref(true)
const error = ref('')
const data = ref<Paginated<ContactMessage> | null>(null)
const busyId = ref<string | null>(null)

async function load() {
  loading.value = true
  error.value = ''
  try {
    data.value = await apiClient<Paginated<ContactMessage>>('/cms/messages', {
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
on(SOCKET_EVENTS.MESSAGE_CREATED, () => {
  void load()
})
on(SOCKET_EVENTS.MESSAGE_UPDATED, () => {
  void load()
})
on(SOCKET_EVENTS.MESSAGE_DELETED, () => {
  void load()
})

async function markRead(msg: ContactMessage) {
  if (msg.isRead) return
  if (!ensureWrite()) return
  busyId.value = msg.id
  try {
    await apiClient(`/cms/messages/${msg.id}/read`, { method: 'PATCH' })
    success('Сообщение отмечено прочитанным')
    await load()
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e?.data?.message || e?.message || 'Не удалось отметить'
  } finally {
    busyId.value = null
  }
}

async function remove(msg: ContactMessage) {
  if (!ensureWrite()) return
  const ok = await confirm({
    message: 'Вы точно хотите удалить?',
    confirmLabel: 'Удалить',
  })
  if (!ok) return
  busyId.value = msg.id
  try {
    await apiClient(`/cms/messages/${msg.id}`, { method: 'DELETE' })
    success('Сообщение удалено')
    await load()
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e?.data?.message || e?.message || 'Не удалось удалить'
  } finally {
    busyId.value = null
  }
}
</script>

<template>
  <div>
    <PageHeader title="Сообщения" subtitle="Обращения с формы контактов" />

    <LoadingBlock v-if="loading" />
    <p v-else-if="error" class="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
      {{ error }}
    </p>

    <EmptyState
      v-if="!loading && !data?.items.length"
      title="Сообщений нет"
      description="Новые обращения появятся здесь"
    />

    <div v-else-if="data?.items.length" class="space-y-3">
      <article
        v-for="msg in data.items"
        :key="msg.id"
        class="rounded-xl border border-mist bg-surface p-5"
        :class="!msg.isRead && 'border-l-4 border-l-copper'"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="font-semibold text-ink">{{ msg.name }}</h3>
              <UiBadge :tone="msg.isRead ? 'neutral' : 'copper'">
                {{ msg.isRead ? 'Прочитано' : 'Новое' }}
              </UiBadge>
            </div>
            <p class="mt-1 text-sm text-muted">
              {{ msg.email }}
              <span v-if="msg.phone"> · {{ msg.phone }}</span>
            </p>
            <p class="mt-1 text-xs text-muted">{{ formatDate(msg.createdAt) }}</p>
          </div>
          <div class="flex gap-2">
            <UiButton
              v-if="!msg.isRead"
              size="sm"
              variant="copper"
              :loading="busyId === msg.id"
              @click="markRead(msg)"
            >
              Прочитано
            </UiButton>
            <UiButton
              size="sm"
              variant="ghost"
              :loading="busyId === msg.id"
              @click="remove(msg)"
            >
              Удалить
            </UiButton>
          </div>
        </div>
        <p class="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink/90">
          {{ msg.message }}
        </p>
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
