<template>
  <AppShell>
    <AppCard>
      <template #header>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div class="text-xl font-semibold">Work log</div>
            <div class="text-sm opacity-70">Kun davomida qilgan ishlar</div>
          </div>
          <input v-model="date" type="date" class="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm" />
        </div>
      </template>

      <div class="grid gap-3 max-w-3xl">
        <AppTextarea v-model="note" label="Ish tavsifi" placeholder="Bugun nima qildingiz?" :rows="4" />
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <AppTextField v-model="minutesStr" label="Minutes" placeholder="15" />
          <AppSelect v-model="taskId" label="Task (optional)">
            <option value="">—</option>
            <option v-for="t in tasks" :key="t.id" :value="t.id">{{ t.title }}</option>
          </AppSelect>
          <div class="self-end">
            <AppButton variant="primary" :loading="saving" @click="add">+ Qo‘shish</AppButton>
          </div>
        </div>

        <div v-if="err" class="text-sm text-red-500">{{ err }}</div>

        <div class="mt-4 grid gap-2">
          <div v-for="x in logs" :key="x.id" class="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4">
            <div class="flex justify-between gap-3">
              <div class="text-sm opacity-80 whitespace-pre-wrap">{{ x.note }}</div>
              <div class="text-sm font-semibold">{{ x.minutes }} min</div>
            </div>
            <div class="mt-2 text-xs opacity-70">Task: {{ x.task_title || "—" }}</div>
          </div>
        </div>
      </div>
    </AppCard>
  </AppShell>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import AppShell from "../components/layout/AppShell.vue";
import AppCard from "../components/ui/AppCard.vue";
import AppTextarea from "../components/ui/AppTextarea.vue";
import AppTextField from "../components/ui/AppTextField.vue";
import AppSelect from "../components/ui/AppSelect.vue";
import AppButton from "../components/ui/AppButton.vue";
import { supabase } from "../lib/supabase";
import { useAuthStore } from "../stores/auth";
import { useTeamStore } from "../stores/team";
import { useToastStore } from "../stores/toast";
import { toISODate } from "../lib/dates";

const auth = useAuthStore();
const team = useTeamStore();
const toast = useToastStore();

const date = ref(toISODate(new Date()));
const note = ref("");
const minutesStr = ref("15");
const taskId = ref("");
const tasks = ref<{ id: string; title: string }[]>([]);
const logs = ref<any[]>([]);
const err = ref("");
const saving = ref(false);

function minutesValue() {
  const n = Number(minutesStr.value);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

async function loadTasks() {
  const { data, error } = await supabase
    .from("tasks")
    .select("id,title")
    .eq("team_id", team.currentTeamId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  tasks.value = (data as any) || [];
}

async function loadLogs() {
  const { data, error } = await supabase
    .from("work_logs")
    .select("id, minutes, note, task_id, tasks(title)")
    .eq("team_id", team.currentTeamId)
    .eq("user_id", auth.userId)
    .eq("log_date", date.value)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  logs.value = (data || []).map((x: any) => ({ ...x, task_title: x.tasks?.title }));
}

async function add() {
  err.value = "";
  if (!note.value.trim()) { err.value = "Ish tavsifi kerak"; return; }

  saving.value = true;
  try {
    const { error } = await supabase.from("work_logs").insert({
      team_id: team.currentTeamId,
      user_id: auth.userId,
      log_date: date.value,
      minutes: minutesValue(),
      note: note.value.trim(),
      task_id: taskId.value || null
    });

    if (error) throw new Error(error.message);

    note.value = "";
    minutesStr.value = "15";
    taskId.value = "";
    toast.push("Work log qo‘shildi ✅", "success");
    await loadLogs();
  } catch (e: any) {
    err.value = e.message || "Error";
  } finally {
    saving.value = false;
  }
}

async function bootstrap() {
  err.value = "";
  try {
    await auth.init();
    await team.loadTeams(auth.userId);
    await loadTasks();
    await loadLogs();
  } catch (e: any) {
    err.value = e.message || "Error";
  }
}

onMounted(bootstrap);
watch(() => date.value, async () => { try { await loadLogs(); } catch(e:any){ err.value = e.message; } });
watch(() => team.currentTeamId, bootstrap);
</script>
