export default defineNuxtRouteMiddleware((to) => {
  if (to.path === '/login') return

  const auth = useAuthStore()
  if (!auth.ready) auth.hydrate()

  if (!auth.isAuthenticated) {
    return navigateTo({
      path: '/login',
      query: { redirect: to.fullPath },
    })
  }
})
