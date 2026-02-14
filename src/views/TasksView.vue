<template>
  <AppShell>
    <AppCard>
      <template #header>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div class="text-xl font-semibold">Tasks</div>
            <div class="text-sm opacity-70">{{ team.currentTeam?.name || "—" }}</div>
          </div>
          <div class="flex gap-2">
            <select v-model="filter" class="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm">
              <option value="all">All</option>
              <option value="todo">Todo</option>
              <option value="in_progress">In progress</option>
              <option value="done">Done</option>
              <option value="canceled">Canceled</option>
            </select>
            <AppButton variant="primary" @click="open=true">+ Task</AppButton>
          </div>
        </div>
      </template>

      <div v-if="err" class="text-sm text-red-500 mb-3">{{ err }}</div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div v-for="t in shown" :key="t.id" class="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4">
          <div class="flex items-start justify-between gap-3">
            <div>
              <div class="font-medium">{{ t.title }}</div>
              <div class="text-sm opacity-70 whitespace-pre-wrap">{{ t.description }}</div>
              <div class="mt-2 text-xs opacity-70">Due: <span class="font-medium">{{ t.due_at ? fmt(t.due_at) : "—" }}</span></div>
            </div>

            <select
              v-model="t.status"
              @change="updateTask(t.id, { status: t.status })"
              class="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-2 py-2 text-sm"
            >
              <option value="todo">Todo</option>
              <option value="in_progress">In progress</option>
              <option value="done">Done</option>
              <option value="canceled">Canceled</option>
            </select>
          </div>

          <div class="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div class="text-xs opacity-70">Priority: <span class="font-medium">{{ t.priority }}</span></div>

            <select
              :value="t.assigned_to || ''"
              @change="assign(t.id, ($event.target as HTMLSelectElement).value || null)"
              class="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-2 py-2 text-sm"
            >
              <option value="">Unassigned</option>
              <option v-for="m in team.members" :key="m.user_id" :value="m.user_id">{{ m.full_name }}</option>
            </select>
          </div>
        </div>
      </div>
    </AppCard>

    <AppModal v-if="open" @close="open=false">
      <template #title>Yangi task</template>

      <div class="grid gap-3">
        <AppTextField v-model="form.title" label="Title" placeholder="Masalan: KJ qismini yopish" />
        <AppTextarea v-model="form.description" label="Description" placeholder="Task tafsilotlari..." :rows="4" />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <AppSelect v-model="form.priority" label="Priority">
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
            <option value="urgent">urgent</option>
          </AppSelect>

          <AppTextField v-model="form.due" label="Deadline" type="datetime-local" />
        </div>

        <div v-if="modalErr" class="text-sm text-red-500">{{ modalErr }}</div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <AppButton @click="open=false">Bekor</AppButton>
          <AppButton variant="primary" :loading="saving" @click="create">Saqlash</AppButton>
        </div>
      </template>
    </AppModal>
  </AppShell>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from "vue";
import AppShell from "../components/layout/AppShell.vue";
import AppCard from "../components/ui/AppCard.vue";
import AppButton from "../components/ui/AppButton.vue";
import AppModal from "../components/ui/AppModal.vue";
import AppTextField from "../components/ui/AppTextField.vue";
import AppTextarea from "../components/ui/AppTextarea.vue";
import AppSelect from "../components/ui/AppSelect.vue";
import { supabase } from "../lib/supabase";
import { useAuthStore } from "../stores/auth";
import { useTeamStore } from "../stores/team";
import { useToastStore } from "../stores/toast";

type TaskStatus = "todo" | "in_progress" | "done" | "canceled";
type TaskPriority = "low" | "medium" | "high" | "urgent";
type Task = {
  id: string; title: string; description: string;
  status: TaskStatus; priority: TaskPriority;
  due_at: string | null; assigned_to: string | null;
};

const auth = useAuthStore();
const team = useTeamStore();
const toast = useToastStore();

const tasks = ref<Task[]>([]);
const filter = ref<TaskStatus | "all">("all");
const err = ref("");

const open = ref(false);
const saving = ref(false);
const modalErr = ref("");
const form = reactive({ title: "", description: "", priority: "medium" as TaskPriority, due: "" });

const shown = computed(() => filter.value === "all" ? tasks.value : tasks.value.filter(t => t.status === filter.value));

function fmt(ts: string) {
  return new Date(ts).toLocaleString();
}

async function load() {
  err.value = "";
  if (!team.currentTeamId) return;

  try {
    await team.loadMembers();

    const { data, error } = await supabase
      .from("tasks")
      .select("id,title,description,status,priority,due_at,assigned_to")
      .eq("team_id", team.currentTeamId)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    tasks.value = (data as any) || [];
  } catch (e: any) {
    err.value = e.message || "Error";
  }
}

async function create() {
  modalErr.value = "";
  if (!form.title.trim()) { modalErr.value = "Title kerak"; return; }
  saving.value = true;
  try {
    const due_at = form.due ? new Date(form.due).toISOString() : null;

    const { error } = await supabase.from("tasks").insert({
      team_id: team.currentTeamId,
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      due_at,
      created_by: auth.userId
    });

    if (error) throw new Error(error.message);

    open.value = false;
    form.title = ""; form.description = ""; form.priority = "medium"; form.due = "";
    toast.push("Task yaratildi ✅", "success");
    await load();
  } catch (e: any) {
    modalErr.value = e.message || "Error";
  } finally {
    saving.value = false;
  }
}

async function updateTask(id: string, patch: Partial<Pick<Task, "status" | "priority" | "due_at" | "assigned_to" | "title" | "description">>) {
  try {
    const { error } = await supabase.from("tasks").update(patch).eq("id", id);
    if (error) throw new Error(error.message);
  } catch (e: any) {
    toast.push(e.message || "Update error", "error");
  }
}

async function assign(id: string, userId: string | null) {
  await updateTask(id, { assigned_to: userId });
  toast.push("Assign yangilandi ✅", "success");
}

onMounted(async () => {
  await auth.init();
  await team.loadTeams(auth.userId);
  await load();
});

watch(() => team.currentTeamId, async () => load());
</script>
