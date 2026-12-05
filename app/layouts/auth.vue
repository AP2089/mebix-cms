<template>
  <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-4">
    <div
      class="pointer-events-none absolute inset-0 opacity-80"
      style="
        background:
          radial-gradient(ellipse 70% 50% at 20% 20%, rgba(61, 90, 69, 0.45), transparent 55%),
          radial-gradient(ellipse 50% 40% at 85% 75%, rgba(184, 115, 51, 0.22), transparent 50%);
      "
    />
    <div class="relative w-full max-w-md">
      <slot />
    </div>
  </div>
</template>
