<template>
  <AppShell>
    <AppCard>
      <template #header>
        <div class="text-xl font-semibold">Onboarding</div>
        <div class="text-sm opacity-70">Avval team yarating</div>
      </template>

      <div class="grid gap-3 max-w-lg">
        <AppTextField v-model="teamName" label="Team name" placeholder="Masalan: Softex Team" />
        <div v-if="err" class="text-sm text-red-500">{{ err }}</div>

        <AppButton variant="primary" :loading="loading" @click="create">
          Team yaratish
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
import AppButton from "../components/ui/AppButton.vue";
import { useAuthStore } from "../stores/auth";
import { useTeamStore } from "../stores/team";
import { useToastStore } from "../stores/toast";
import { router } from "../router";

const auth = useAuthStore();
const team = useTeamStore();
const toast = useToastStore();

const teamName = ref("");
const loading = ref(false);
const err = ref("");

async function create() {
  err.value = "";
  if (!teamName.value.trim()) { err.value = "Team name kerak"; return; }
  loading.value = true;
  try {
    await team.createTeam(auth.userId, teamName.value.trim());
    toast.push("Team yaratildi ✅", "success");
    await router.push("/tasks");
  } catch (e: any) {
    err.value = e.message || "Error";
  } finally {
    loading.value = false;
  }
}

</script>
