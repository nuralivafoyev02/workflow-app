<template>
  <AppShell>
    <AppCard>
      <template #header>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div class="text-xl font-semibold">Stats</div>
            <div class="text-sm opacity-70">Kunlik / Haftalik leaderboard</div>
          </div>
          <div class="flex gap-2 items-center">
            <select v-model="mode" class="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm" @change="load">
              <option value="today">Today</option>
              <option value="week">This week</option>
            </select>
            <AppButton @click="load">Refresh</AppButton>
          </div>
        </div>
      </template>

      <div v-if="err" class="text-sm text-red-500 mb-3">{{ err }}</div>

      <div class="text-sm font-medium opacity-80">{{ title }}</div>

      <div class="mt-3 grid gap-2">
        <div v-for="(x, i) in rows" :key="x.user_id"
          class="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center font-semibold">
              {{ i + 1 }}
            </div>
            <div>
              <div class="font-medium">{{ x.full_name }}</div>
              <div class="text-xs opacity-70">Minutes: {{ x.total_minutes }}</div>
            </div>
          </div>
          <div class="text-sm text-right">
            <div><span class="font-semibold">{{ x.tasks_touched }}</span> task</div>
            <div><span class="font-semibold">{{ x.worklog_count }}</span> ish</div>
          </div>
        </div>
      </div>
    </AppCard>
  </AppShell>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import AppShell from "../components/layout/AppShell.vue";
import AppCard from "../components/ui/AppCard.vue";
import AppButton from "../components/ui/AppButton.vue";
import { supabase } from "../lib/supabase";
import { useAuthStore } from "../stores/auth";
import { useTeamStore } from "../stores/team";
import { endOfWeekSunday, startOfWeekMonday, toISODate } from "../lib/dates";

const auth = useAuthStore();
const team = useTeamStore();

const mode = ref<"today" | "week">("today");
const rows = ref<any[]>([]);
const err = ref("");

const title = computed(() => {
  const today = new Date().toLocaleDateString();
  return mode.value === "today" ? `Bugun ${today}` : "Shu hafta";
});

async function load() {
  err.value = "";
  rows.value = [];
  try {
    const now = new Date();
    const start = mode.value === "today" ? toISODate(now) : toISODate(startOfWeekMonday(now));
    const end = mode.value === "today" ? toISODate(now) : toISODate(endOfWeekSunday(now));

    const { data, error } = await supabase
      .from("v_daily_stats")
      .select("user_id, log_date, tasks_touched, worklog_count, total_minutes")
      .eq("team_id", team.currentTeamId)
      .gte("log_date", start)
      .lte("log_date", end);

    if (error) throw new Error(error.message);

    const map = new Map<string, any>();
    for (const r of data || []) {
      const cur = map.get(r.user_id) || { user_id: r.user_id, tasks_touched: 0, worklog_count: 0, total_minutes: 0 };
      cur.tasks_touched += Number(r.tasks_touched || 0);
      cur.worklog_count += Number(r.worklog_count || 0);
      cur.total_minutes += Number(r.total_minutes || 0);
      map.set(r.user_id, cur);
    }

    const ids = Array.from(map.keys());
    if (ids.length === 0) { rows.value = []; return; }

    const { data: members, error: mErr } = await supabase
      .from("team_members")
      .select("user_id, profiles(full_name)")
      .eq("team_id", team.currentTeamId)
      .in("user_id", ids);

    if (mErr) throw new Error(mErr.message);

    const nameMap = new Map<string, string>();
    for (const m of members || []) nameMap.set((m as any).user_id, (m as any).profiles?.full_name || "User");

    rows.value = Array.from(map.values())
      .map(x => ({ ...x, full_name: nameMap.get(x.user_id) || "User" }))
      .sort((a, b) => (b.tasks_touched - a.tasks_touched) || (b.worklog_count - a.worklog_count));
  } catch (e: any) {
    err.value = e.message || "Error";
  }
}

onMounted(async () => {
  await auth.init();
  await team.loadTeams(auth.userId);
  await load();
});

watch(() => team.currentTeamId, load);
</script>
