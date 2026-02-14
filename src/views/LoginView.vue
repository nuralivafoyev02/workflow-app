<template>
  <div class="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-3">
    <AppCard class="w-full max-w-md">
      <template #header>
        <div class="text-xl font-semibold">Workflow</div>
        <div class="text-sm opacity-70">Login / Signup</div>
      </template>

      <div class="grid gap-3">
        <AppTextField v-model="email" label="Email" placeholder="name@company.com" />
        <AppTextField v-model="password" label="Password" type="password" placeholder="********" />

        <AppTextField v-if="mode==='signup'" v-model="fullName" label="Full name" placeholder="Ism Familiya" />

        <div v-if="err" class="text-sm text-red-500">{{ err }}</div>

        <AppButton variant="primary" :loading="loading" @click="submit">
          {{ mode === "login" ? "Kirish" : "Ro‘yxatdan o‘tish" }}
        </AppButton>

        <button class="text-sm opacity-80 hover:opacity-100" @click="toggle">
          {{ mode === "login" ? "Yangi akkaunt? Signup" : "Akkount bor? Login" }}
        </button>
      </div>
    </AppCard>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import AppCard from "../components/ui/AppCard.vue";
import AppButton from "../components/ui/AppButton.vue";
import AppTextField from "../components/ui/AppTextField.vue";
import { useAuthStore } from "../stores/auth";
import { useToastStore } from "../stores/toast";
import { router } from "../router";

const auth = useAuthStore();
const toast = useToastStore();

const mode = ref<"login" | "signup">("login");
const email = ref("");
const password = ref("");
const fullName = ref("");
const loading = ref(false);
const err = ref("");

function toggle() {
  mode.value = mode.value === "login" ? "signup" : "login";
  err.value = "";
}

async function submit() {
  err.value = "";
  loading.value = true;
  try {
    if (mode.value === "login") {
      await auth.signIn(email.value.trim(), password.value);
      toast.push("Kirdingiz ✅", "success");
    } else {
      if (!fullName.value.trim()) throw new Error("Full name kerak");
      await auth.signUp(email.value.trim(), password.value, fullName.value.trim());
      toast.push("Signup OK. Endi login qiling ✅", "success");
      mode.value = "login";
      password.value = "";
      loading.value = false;
      return;
    }
    await router.push("/tasks");
  } catch (e: any) {
    err.value = e.message || "Error";
  } finally {
    loading.value = false;
  }
}
</script>
