import type { ContactMessage, Paginated } from '~/types'

const unreadCount = ref(0)
let listening = false

export function useUnreadMessages() {
  const { apiClient } = useApi()
  const { on, SOCKET_EVENTS } = useSocket()

  async function refresh() {
    try {
      const data = await apiClient<Paginated<ContactMessage>>('/cms/messages', {
        query: { page: 1, limit: 100 },
      })
      unreadCount.value = data.items.filter((m) => !m.isRead).length
    } catch {
      // ignore badge fetch errors
    }
  }

  function ensureListeners() {
    if (!import.meta.client || listening) return
    listening = true

    on(SOCKET_EVENTS.MESSAGE_CREATED, () => {
      unreadCount.value += 1
    })
    on(SOCKET_EVENTS.MESSAGE_UPDATED, (payload) => {
      const msg = payload as { isRead?: boolean }
      if (msg.isRead) {
        unreadCount.value = Math.max(0, unreadCount.value - 1)
      }
    })
    on(SOCKET_EVENTS.MESSAGE_DELETED, () => {
      void refresh()
    })

    void refresh()
  }

  return {
    unreadCount,
    refresh,
    ensureListeners,
  }
}
