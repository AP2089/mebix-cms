<script setup lang="ts">
const route = useRoute()
const auth = useAuthStore()
const { unreadCount, ensureListeners } = useUnreadMessages()

if (import.meta.client && auth.isAuthenticated) {
  ensureListeners()
}

watch(
  () => auth.isAuthenticated,
  (ok) => {
    if (ok) ensureListeners()
  },
)

const nav = [
  { to: '/', label: 'Дашборд', exact: true },
  { to: '/products', label: 'Товары' },
  { to: '/categories', label: 'Категории' },
  { to: '/orders', label: 'Заказы' },
  { to: '/messages', label: 'Сообщения', badge: true },
  { to: '/constructor', label: 'Конструктор' },
]

function isActive(item: (typeof nav)[number]) {
  if (item.exact) return route.path === item.to
  return route.path === item.to || route.path.startsWith(`${item.to}/`)
}

async function onLogout() {
  await auth.logout()
  await navigateTo('/login')
}

const roleLabel = computed(() => {
  const role = (auth.user?.role || '').toLowerCase()
  if (!role) return ''
  return role.charAt(0).toUpperCase() + role.slice(1)
})

const {
  active: headerActionsActive,
  saving: headerActionsSaving,
  disabled: headerActionsDisabled,
  label: headerActionsLabel,
} = useProductHeaderActions()

const { ensureWrite } = useWriteGuard()

function onHeaderSaveClick(event: MouseEvent) {
  if (ensureWrite()) return
  event.preventDefault()
}
</script>

<template>
  <div class="min-h-screen bg-paper text-ink">
    <div class="flex min-h-screen">
      <aside class="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-mist bg-surface">
        <div class="flex h-16 shrink-0 items-center border-b border-mist px-5">
          <NuxtLink to="/" class="group flex items-center gap-3">
            <span
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-moss text-sm font-bold text-white"
            >
              M
            </span>
            <div class="min-w-0 leading-tight">
              <p class="text-base font-bold tracking-tight text-ink">Mebix</p>
              <p class="text-xs text-muted">CMS</p>
            </div>
          </NuxtLink>
        </div>

        <nav class="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-3">
          <NuxtLink
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            class="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors"
            :class="
              isActive(item)
                ? 'bg-moss/10 text-moss'
                : 'text-ink/70 hover:bg-paper hover:text-ink'
            "
          >
            <span>{{ item.label }}</span>
            <span
              v-if="item.badge && unreadCount > 0"
              class="inline-flex min-w-5 items-center justify-center rounded-md bg-copper px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white"
            >
              {{ unreadCount > 99 ? '99+' : unreadCount }}
            </span>
          </NuxtLink>
        </nav>

        <div class="shrink-0 border-t border-mist p-4">
          <div class="flex items-start gap-3">
            <span
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-paper text-moss"
              aria-hidden="true"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                class="h-5 w-5"
              >
                <path
                  d="M10 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.465 14.493a1.23 1.23 0 0 0 .41 1.412A9.957 9.957 0 0 0 10 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 0 0-13.074.003Z"
                />
              </svg>
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold tracking-wide text-ink">
                {{ roleLabel }}
              </p>
              <button
                type="button"
                class="mt-0.5 block cursor-pointer text-sm font-medium leading-tight text-copper hover:underline"
                @click="onLogout"
              >
                Выйти
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div class="flex min-w-0 flex-1 flex-col">
        <header
          class="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-mist bg-surface px-8"
        >
          <h1 class="text-lg font-semibold tracking-tight text-ink">Панель управления</h1>
          <div v-if="headerActionsActive" class="flex shrink-0 items-center gap-2">
            <UiButton
              type="submit"
              form="product-form"
              :loading="headerActionsSaving"
              :disabled="headerActionsDisabled"
              @click="onHeaderSaveClick"
            >
              {{ headerActionsLabel }}
            </UiButton>
            <NuxtLink to="/products">
              <UiButton type="button" variant="secondary">Отмена</UiButton>
            </NuxtLink>
          </div>
        </header>
        <main class="flex-1 px-8 py-6">
          <slot />
        </main>
      </div>
    </div>
  </div>
</template>
