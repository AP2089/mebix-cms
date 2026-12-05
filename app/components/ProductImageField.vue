<script setup lang="ts">
const model = defineModel<string>({ default: '' })

const { baseURL, uploadFile } = useApi()
const { confirm } = useConfirm()
const { ensureWrite } = useWriteGuard()
const uploading = ref(false)
const dragOver = ref(false)
const uploadError = ref('')
const inputRef = ref<HTMLInputElement | null>(null)
const lightboxOpen = ref(false)

const previewUrl = computed(() => {
  const url = model.value.trim()
  if (!url) return ''
  if (/^https?:\/\//i.test(url) || url.startsWith('blob:')) return url
  const apiRoot = baseURL.replace(/\/api\/?$/, '')
  return `${apiRoot}${url.startsWith('/') ? url : `/${url}`}`
})

function openLightbox() {
  if (!previewUrl.value || uploading.value) return
  lightboxOpen.value = true
}

function closeLightbox() {
  lightboxOpen.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeLightbox()
}

watch(lightboxOpen, (open) => {
  if (!import.meta.client) return
  if (open) {
    document.addEventListener('keydown', onKeydown)
    document.body.style.overflow = 'hidden'
  } else {
    document.removeEventListener('keydown', onKeydown)
    document.body.style.overflow = ''
  }
})

onBeforeUnmount(() => {
  if (!import.meta.client) return
  document.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})

async function handleFile(file: File | undefined | null) {
  if (!file) return
  if (!ensureWrite()) return
  if (!file.type.startsWith('image/')) {
    uploadError.value = 'Можно загружать только изображения'
    return
  }
  uploading.value = true
  uploadError.value = ''
  try {
    const res = await uploadFile(file)
    model.value = res.url
  } catch (err: unknown) {
    const e = err as { data?: { error?: { message?: string }; message?: string }; message?: string }
    uploadError.value =
      e?.data?.error?.message || e?.data?.message || e?.message || 'Не удалось загрузить файл'
  } finally {
    uploading.value = false
  }
}

function onPickClick() {
  if (!ensureWrite()) return
  inputRef.value?.click()
}

function onInputChange(event: Event) {
  const input = event.target as HTMLInputElement
  void handleFile(input.files?.[0])
  if (inputRef.value) inputRef.value.value = ''
}

function onDrop(event: DragEvent) {
  event.preventDefault()
  dragOver.value = false
  void handleFile(event.dataTransfer?.files?.[0])
}

async function removeImage() {
  if (!ensureWrite()) return
  const ok = await confirm({
    message: 'Вы точно хотите удалить?',
    confirmLabel: 'Удалить',
  })
  if (!ok) return
  model.value = ''
  uploadError.value = ''
  closeLightbox()
}
</script>

<template>
  <div class="space-y-1.5">
    <p class="text-sm font-medium text-ink">Изображение</p>

    <div
      class="relative flex min-h-[360px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-mist bg-paper/60 p-3 transition"
      :class="dragOver ? 'border-moss bg-moss/5' : ''"
      @dragover.prevent="dragOver = true"
      @dragleave.prevent="dragOver = false"
      @drop="onDrop"
    >
      <button
        v-if="previewUrl"
        type="button"
        class="cursor-zoom-in border-0 bg-transparent p-0"
        aria-label="Открыть изображение"
        @click="openLightbox"
      >
        <img
          :src="previewUrl"
          alt="Превью товара"
          class="max-h-[360px] w-full rounded-md object-contain"
        >
      </button>

      <div v-else class="px-2 text-center text-xs text-muted">
        <p>Перетащите файл сюда</p>
        <p class="mt-1">или выберите с диска</p>
      </div>

      <div
        v-if="uploading"
        class="absolute inset-0 flex items-center justify-center bg-surface/70 text-sm text-ink"
      >
        Загрузка…
      </div>
    </div>

    <div class="flex flex-wrap gap-2">
      <UiButton type="button" size="sm" variant="secondary" :disabled="uploading" @click="onPickClick">
        {{ previewUrl ? 'Заменить' : 'Загрузить' }}
      </UiButton>
      <UiButton
        v-if="previewUrl"
        type="button"
        size="sm"
        variant="ghost"
        :disabled="uploading"
        @click="removeImage"
      >
        Удалить
      </UiButton>
    </div>

    <p v-if="uploadError" class="text-xs text-red-700">{{ uploadError }}</p>

    <input
      ref="inputRef"
      type="file"
      accept="image/*"
      class="hidden"
      @change="onInputChange"
    >

    <Teleport to="body">
      <Transition name="product-lightbox">
        <div
          v-if="lightboxOpen && previewUrl"
          class="fixed inset-0 z-[100] flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Просмотр изображения"
          @click.self="closeLightbox"
        >
          <button
            type="button"
            class="absolute right-4 top-4 z-[101] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-xl text-ink shadow transition hover:bg-surface"
            aria-label="Закрыть"
            @click="closeLightbox"
          >
            ×
          </button>
          <img
            :src="previewUrl"
            alt="Изображение товара"
            class="product-lightbox__img max-h-[90vh] max-w-[90vw] rounded-lg object-contain shadow-xl"
            @click.stop
          >
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.product-lightbox-enter-active,
.product-lightbox-leave-active {
  transition: opacity 0.25s ease;
}

.product-lightbox-enter-active .product-lightbox__img,
.product-lightbox-leave-active .product-lightbox__img {
  transition: transform 0.25s ease, opacity 0.25s ease;
}

.product-lightbox-enter-from,
.product-lightbox-leave-to {
  opacity: 0;
}

.product-lightbox-enter-from .product-lightbox__img,
.product-lightbox-leave-to .product-lightbox__img {
  opacity: 0;
  transform: scale(0.92);
}

.product-lightbox-enter-to .product-lightbox__img,
.product-lightbox-leave-from .product-lightbox__img {
  opacity: 1;
  transform: scale(1);
}
</style>
