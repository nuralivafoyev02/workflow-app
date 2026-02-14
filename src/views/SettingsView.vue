<template>
  <AppShell>
    <AppCard>
      <template #header>
        <div class="text-xl font-semibold">Settings</div>
        <div class="text-sm opacity-70">Theme va parol</div>
      </template>

      <div class="grid gap-6 max-w-xl">
        <div class="grid gap-2">
          <div class="text-sm font-medium">Theme</div>
          <div class="flex gap-2">
            <AppButton :variant="theme.mode==='light'?'primary':'ghost'" @click="theme.setMode('light')">Light</AppButton>
            <AppButton :variant="theme.mode==='dark'?'primary':'ghost'" @click="theme.setMode('dark')">Dark</AppButton>
            <AppButton :variant="theme.mode==='auto'?'primary':'ghost'" @click="theme.setMode('auto')">Auto</AppButton>
          </div>
        </div>

        <div class="grid gap-2">
          <div class="text-sm font-medium">Change password</div>
          <AppTextField v-model="newPass" type="password" placeholder="New password" />
          <div v-if="err" class="text-sm text-red-500">{{ err }}</div>
          <AppButton variant="primary" :loading="loading" @click="change">Save</AppButton>
        </div>
      </div>
    </AppCard>
  </AppShell>
</template>

<script setup lang="ts">
import { ref } from "vue";
import AppShell from "../components/layout/AppShell.vue";
import AppCard from "../components/ui/AppCard.vue";
import AppButton from "../components/ui/AppButton.vue";
import AppTextField from "../components/ui/AppTextField.vue";
import { useThemeStore } from "../stores/theme";
import { useAuthStore } from "../stores/auth";
import { useToastStore } from "../stores/toast";

const theme = useThemeStore();
const auth = useAuthStore();
const toast = useToastStore();

const newPass = ref("");
const loading = ref(false);
const err = ref("");

async function change() {
  err.value = "";
  if (newPass.value.length < 8) { err.value = "Kamida 8 ta belgi"; return; }
  loading.value = true;
  try {
    await auth.changePassword(newPass.value);
    toast.push("Parol yangilandi ✅", "success");
    newPass.value = "";
  } catch (e: any) {
    err.value = e.message || "Error";
  } finally {
    loading.value = false;
  }
}
</script>
