<template>
  <button
    :disabled="disabled || loading"
    class="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium
           border border-zinc-200 dark:border-zinc-800
           disabled:opacity-60 disabled:cursor-not-allowed
           hover:bg-zinc-50 dark:hover:bg-zinc-800
           bg-white dark:bg-zinc-900"
    :class="variantClass"
  >
    <AppSpinner v-if="loading" class="h-4 w-4" />
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from "vue";
import AppSpinner from "./AppSpinner.vue";

const props = defineProps<{
  variant?: "primary" | "ghost";
  disabled?: boolean;
  loading?: boolean;
}>();

const variantClass = computed(() => {
  if (props.variant === "primary") {
    return "bg-zinc-900 text-white border-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:border-white dark:hover:bg-zinc-100";
  }
  return "";
});
</script>
