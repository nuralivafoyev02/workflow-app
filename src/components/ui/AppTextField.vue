<template>
  <div class="grid gap-1">
    <label v-if="label" class="text-xs opacity-70">{{ label }}</label>
    <input
      :type="type || 'text'"
      :value="modelValue"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      class="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent p-3 outline-none
             focus:ring-2 focus:ring-zinc-300 dark:focus:ring-zinc-700"
      :placeholder="placeholder"
    />
  </div>
</template>

<script setup lang="ts">
defineProps<{ modelValue: string; label?: string; placeholder?: string; type?: string }>();
defineEmits<{ "update:modelValue": [v: string] }>();
</script>
