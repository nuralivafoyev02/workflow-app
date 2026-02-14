<template>
  <div class="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-3" @click.self="$emit('close')">
    <div class="w-full sm:max-w-xl rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
      <div class="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
        <div class="font-semibold"><slot name="title" /></div>
        <button class="opacity-70 hover:opacity-100" @click="$emit('close')">✕</button>
      </div>
      <div class="p-4"><slot /></div>
      <div v-if="$slots.footer" class="p-4 border-t border-zinc-200 dark:border-zinc-800">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineEmits<{ close: [] }>();
</script>
