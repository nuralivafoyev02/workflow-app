<template>
  <div class="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
    <div v-if="$slots.header" class="p-4 sm:p-6 border-b border-zinc-200 dark:border-zinc-800">
      <slot name="header" />
    </div>
    <div class="p-4 sm:p-6">
      <slot />
    </div>
  </div>
</template>
