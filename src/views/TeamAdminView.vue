<template>
  <AppShell>
    <AppCard>
      <template #header>
        <div class="text-xl font-semibold">Team admin</div>
        <div class="text-sm opacity-70">Xodim qo‘shish (login/parol)</div>
      </template>

      <div v-if="!team.canManage" class="text-sm text-red-500">
        Sizda bu bo‘limga ruxsat yo‘q.
      </div>

      <div v-else class="grid gap-3 max-w-xl">
        <AppTextField v-model="full_name" label="Full name" placeholder="Ism Familiya" />
        <AppTextField v-model="email" label="Email" placeholder="user@company.com" />
        <AppTextField v-model="password" label="Password" type="password" placeholder="••••••••" />

        <AppSelect v-model="role" label="Role">
          <option value="member">member</option>
          <option value="manager">manager</option>
        </AppSelect>

        <div v-if="err" class="text-sm text-red-500">{{ err }}</div>

        <AppButton variant="primary" :loading="loading" @click="createUser">
          Xodim qo‘shish
        </AppButton>
      </div>
    </AppCard>
  </AppShell>
</template>

<script setup lang="ts">
import { ref } from "vue";
import AppShell from "../components/layout/AppShell.vue";
import AppCard from "../components/ui/AppCard.vue";
import AppTextField from "../components/ui/AppTextField.vue";
import AppSelect from "../components/ui/AppSelect.vue";
import AppButton from "../components/ui/AppButton.vue";
import { useTeamStore } from "../stores/team";
import { useToastStore } from "../stores/toast";
import { postJSON } from "../lib/api";

const team = useTeamStore();
const toast = useToastStore();

const full_name = ref("");
const email = ref("");
const password = ref("");
const role = ref<"member" | "manager">("member");

const loading = ref(false);
const err = ref("");

async function createUser() {
  err.value = "";
  if (!full_name.value.trim() || !email.value.trim() || !password.value.trim()) {
    err.value = "Full name, email, password kerak";
    return;
  }

  loading.value = true;
  try {
    const r = await postJSON<{ user_id: string }>("/api/admin/create-user", {
      team_id: team.currentTeamId,
      full_name: full_name.value.trim(),
      email: email.value.trim(),
      password: password.value,
      role: role.value
    });

    toast.push(`User yaratildi ✅ (${r.user_id})`, "success");
    full_name.value = ""; email.value = ""; password.value = ""; role.value = "member";
    await team.loadMembers();
  } catch (e: any) {
    err.value = e.message || "Error";
  } finally {
    loading.value = false;
  }
}
</script>
