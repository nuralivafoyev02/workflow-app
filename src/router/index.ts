import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { useTeamStore } from "../stores/team";

const LoginView = () => import("../views/LoginView.vue");
const OnboardingView = () => import("../views/OnboardingView.vue");
const TasksView = () => import("../views/TasksView.vue");
const WorklogView = () => import("../views/WorklogView.vue");
const StatsView = () => import("../views/StatsView.vue");
const TeamAdminView = () => import("../views/TeamAdminView.vue");
const SettingsView = () => import("../views/SettingsView.vue");
const NotFoundView = () => import("../views/NotFoundView.vue");

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/login", component: LoginView },
    { path: "/onboarding", component: OnboardingView, meta: { auth: true } },
    { path: "/", redirect: "/tasks" },
    { path: "/tasks", component: TasksView, meta: { auth: true } },
    { path: "/worklog", component: WorklogView, meta: { auth: true } },
    { path: "/stats", component: StatsView, meta: { auth: true } },
    { path: "/team", component: TeamAdminView, meta: { auth: true } },
    { path: "/settings", component: SettingsView, meta: { auth: true } },
    { path: "/:pathMatch(.*)*", component: NotFoundView }
  ]
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  const team = useTeamStore();
  await auth.init();

  // debug: log navigation attempts and auth state
  // eslint-disable-next-line no-console
  console.log("router.beforeEach -> to:", to.path, "auth.ready:", auth.ready, "userId:", auth.userId);

  if (!to.meta.auth) return true;

  if (!auth.userId) return "/login";

  // load teams and enforce onboarding if none
  await team.loadTeams(auth.userId);

  if (!team.hasTeams && to.path !== "/onboarding") {
    // eslint-disable-next-line no-console
    console.log("redirecting to onboarding: no teams");
    return "/onboarding";
  }
  if (team.hasTeams && to.path === "/onboarding") {
    // eslint-disable-next-line no-console
    console.log("redirecting to tasks: has teams and on onboarding");
    return "/tasks";
  }

  return true;
});

export default router;
