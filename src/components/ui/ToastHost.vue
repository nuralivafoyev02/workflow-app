<template>
  <div class="fixed top-3 right-3 z-50 grid gap-2">
    <div
      v-for="t in toast.items"
      :key="t.id"
      class="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm px-4 py-3 text-sm"
      :class="kindClass(t.kind)"
    >
      {{ t.message }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToastStore } from "../../stores/toast";
const toast = useToastStore();
function kindClass(k: string) {
  if (k === "success") return "border-green-300/60";
  if (k === "error") return "border-red-300/60";
  return "";
}
</script>
