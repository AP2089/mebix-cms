<script setup lang="ts">
const { state, accept, cancel } = useConfirm()

function onKeydown(event: KeyboardEvent) {
  if (!state.open) return
  if (event.key === 'Escape') cancel()
}

watch(
  () => state.open,
  (open) => {
    if (!import.meta.client) return
    if (open) document.addEventListener('keydown', onKeydown)
    else document.removeEventListener('keydown', onKeydown)
  },
)

onBeforeUnmount(() => {
  if (!import.meta.client) return
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="confirm">
      <div
        v-if="state.open"
        class="fixed inset-0 z-[110] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        :aria-label="state.title"
        @click.self="cancel"
      >
        <div class="w-full max-w-md rounded-xl border border-mist bg-surface p-5 shadow-xl">
          <h2 class="text-lg font-semibold tracking-tight text-ink">{{ state.title }}</h2>
          <p class="mt-2 text-sm text-muted">{{ state.message }}</p>
          <div class="mt-5 flex flex-wrap justify-end gap-2">
            <UiButton type="button" variant="secondary" @click="cancel">
              {{ state.cancelLabel }}
            </UiButton>
            <UiButton type="button" variant="danger" @click="accept">
              {{ state.confirmLabel }}
            </UiButton>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.confirm-enter-active,
.confirm-leave-active {
  transition: opacity 0.2s ease;
}

.confirm-enter-active > div,
.confirm-leave-active > div {
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;
}

.confirm-enter-from,
.confirm-leave-to {
  opacity: 0;
}

.confirm-enter-from > div,
.confirm-leave-to > div {
  opacity: 0;
  transform: scale(0.96);
}
</style>
