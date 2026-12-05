<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { loginFormSchema } from '~/schemas/loginForm'

definePageMeta({ layout: 'auth' })

const auth = useAuthStore()
const route = useRoute()

const formError = ref('')
const loading = ref(false)

const { handleSubmit, defineField, errors } = useForm({
  validationSchema: toTypedSchema(loginFormSchema),
  initialValues: {
    login: '',
    password: '',
  },
  validateOnMount: false,
})

const [login, loginAttrs] = defineField('login', {
  validateOnBlur: true,
  validateOnModelUpdate: false,
})
const [password, passwordAttrs] = defineField('password', {
  validateOnBlur: true,
  validateOnModelUpdate: false,
})

onMounted(() => {
  if (!auth.ready) auth.hydrate()
  if (auth.isAuthenticated) {
    navigateTo((route.query.redirect as string) || '/')
  }
})

const onSubmit = handleSubmit(async (values) => {
  formError.value = ''
  loading.value = true
  try {
    const user = await auth.login(values.login.trim(), values.password)
    if (user.role !== 'ADMIN' && user.role !== 'EDITOR' && user.role !== 'GUEST') {
      await auth.logout()
      formError.value = 'Доступ только для сотрудников (ADMIN / EDITOR / GUEST)'
      return
    }
    await navigateTo((route.query.redirect as string) || '/')
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    formError.value = e?.data?.message || e?.message || 'Неверный логин или пароль'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="rounded-2xl border border-white/10 bg-surface p-8 shadow-xl">
    <div class="mb-8 text-center">
      <div
        class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-moss text-lg font-bold text-white"
      >
        M
      </div>
      <h1 class="text-2xl font-semibold tracking-tight text-ink">Mebix CMS</h1>
      <p class="mt-1 text-sm text-muted">Вход для сотрудников</p>
    </div>

    <form class="space-y-4" novalidate @submit.prevent="onSubmit">
      <p
        class="rounded-lg border border-moss/25 bg-moss/10 px-3 py-2.5 text-center text-sm text-ink"
      >
        Используйте для входа логин
        <span class="font-semibold">guest</span>,
        пароль
        <span class="font-semibold">guest</span>
      </p>

      <FormErrors :message="formError" />

      <UiInput
        v-model="login"
        v-bind="loginAttrs"
        label="Логин"
        type="text"
        required
        autocomplete="username"
        :error="errors.login"
      />
      <UiInput
        v-model="password"
        v-bind="passwordAttrs"
        label="Пароль"
        type="password"
        required
        autocomplete="current-password"
        :error="errors.password"
      />

      <UiButton type="submit" class="w-full" :loading="loading">Войти</UiButton>
    </form>
  </div>
</template>
