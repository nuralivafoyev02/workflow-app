<template>
  <div class="grid gap-1">
    <label v-if="label" class="text-xs opacity-70">{{ label }}</label>
    <select
      :value="modelValue"
      @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
      class="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent p-3 outline-none"
    >
      <slot />
    </select>
  </div>
</template>

<script setup lang="ts">
defineProps<{ modelValue: string; label?: string }>();
defineEmits<{ "update:modelValue": [v: string] }>();
</script>
