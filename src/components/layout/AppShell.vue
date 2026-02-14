<template>
  <div class="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
    <div class="mx-auto max-w-7xl p-3 sm:p-6">
      <div class="flex gap-4">
        <aside class="hidden md:block w-64 shrink-0">
          <div class="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm">
            <div class="text-xs opacity-70">Team</div>
            <select
              class="mt-2 w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent p-2"
              v-model="team.currentTeamId"
              @change="onChangeTeam"
            >
              <option v-for="t in team.teams" :key="t.id" :value="t.id">{{ t.name }}</option>
            </select>

            <nav class="mt-4 grid gap-2 text-sm">
              <RouterLink class="nav" to="/tasks">Tasks</RouterLink>
              <RouterLink class="nav" to="/worklog">Work log</RouterLink>
              <RouterLink class="nav" to="/stats">Stats</RouterLink>
              <RouterLink v-if="team.canManage" class="nav" to="/team">Team admin</RouterLink>
              <RouterLink class="nav" to="/settings">Settings</RouterLink>
            </nav>

            <button class="mt-4 w-full nav" @click="logout">Chiqish</button>
          </div>
        </aside>

        <main class="flex-1">
          <div class="md:hidden mb-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3">
            <div class="flex gap-2">
              <select class="flex-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent p-2"
                v-model="team.currentTeamId" @change="onChangeTeam">
                <option v-for="t in team.teams" :key="t.id" :value="t.id">{{ t.name }}</option>
              </select>
              <RouterLink class="nav px-3" to="/settings">⚙️</RouterLink>
            </div>
            <div class="mt-2 grid grid-cols-3 gap-2 text-sm">
              <RouterLink class="nav text-center" to="/tasks">Tasks</RouterLink>
              <RouterLink class="nav text-center" to="/worklog">Work</RouterLink>
              <RouterLink class="nav text-center" to="/stats">Stats</RouterLink>
            </div>
          </div>

          <slot />
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from "../../stores/auth";
import { useTeamStore } from "../../stores/team";
import { useToastStore } from "../../stores/toast";

const auth = useAuthStore();
const team = useTeamStore();
const toast = useToastStore();

async function onChangeTeam() {
  team.setCurrentTeam(team.currentTeamId);
  try {
    await team.loadMembers();
  } catch (e: any) {
    toast.push(e.message, "error");
  }
}

async function logout() {
  await auth.signOut();
  location.href = "/login";
}
</script>

<style scoped>
.nav { @apply rounded-xl px-3 py-2 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800; }
</style>
