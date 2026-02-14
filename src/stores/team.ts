import { defineStore } from "pinia";
import { supabase } from "../lib/supabase";

export type Team = { id: string; name: string };
export type TeamRole = "owner" | "manager" | "member";

const KEY = "current_team_id";

export const useTeamStore = defineStore("team", {
  state: () => ({
    teams: [] as Team[],
    currentTeamId: localStorage.getItem(KEY) || "",
    role: "member" as TeamRole,
    members: [] as { user_id: string; full_name: string; role: TeamRole }[]
  }),
  getters: {
    hasTeams: (s) => s.teams.length > 0,
    canManage: (s) => s.role === "owner" || s.role === "manager",
    currentTeam: (s) => s.teams.find(t => t.id === s.currentTeamId) || null
  },
  actions: {
    setCurrentTeam(teamId: string) {
      this.currentTeamId = teamId;
      localStorage.setItem(KEY, teamId);
    },

    async loadTeams(userId: string) {
      if (!userId) { this.teams = []; this.role = "member"; return; }

      const { data, error } = await supabase
        .from("team_members")
        .select("role, teams!inner(id,name)")
        .eq("user_id", userId);

      if (error) throw new Error(error.message);

      const mapped = (data || []).map((x: any) => ({
        id: x.teams.id as string,
        name: x.teams.name as string,
        role: x.role as TeamRole
      }));

      this.teams = mapped.map(x => ({ id: x.id, name: x.name }));

      // pick current
      const exists = this.teams.some(t => t.id === this.currentTeamId);
      const fallback = this.teams[0]?.id || "";
      if (!exists) this.setCurrentTeam(fallback);

      const cur = mapped.find(x => x.id === this.currentTeamId) || mapped[0];
      this.role = cur?.role ?? "member";
    },

    async loadMembers() {
      if (!this.currentTeamId) { this.members = []; return; }

      const { data, error } = await supabase
        .from("team_members")
        .select("user_id, role, profiles(full_name)")
        .eq("team_id", this.currentTeamId);

      if (error) throw new Error(error.message);

      this.members = (data || []).map((x: any) => ({
        user_id: x.user_id,
        role: x.role,
        full_name: x.profiles?.full_name || "User"
      }));
    },

    async createTeam(userId: string, name: string) {
      // 1) insert team
      const { data: t, error: te } = await supabase
        .from("teams")
        .insert({ name, created_by: userId })
        .select("id,name")
        .single();

      if (te) throw new Error(te.message);

      // 2) first owner membership (policy: creator can add self as owner)
      const { error: me } = await supabase
        .from("team_members")
        .insert({ team_id: t.id, user_id: userId, role: "owner" });

      if (me) throw new Error(me.message);

      await this.loadTeams(userId);
      await this.loadMembers();
      return t as Team;
    }
  }
});
