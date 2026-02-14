import { defineStore } from "pinia";
import { supabase } from "../lib/supabase";

export type Profile = { id: string; full_name: string };

export const useAuthStore = defineStore("auth", {
  state: () => ({
    ready: false,
    userId: "" as string,
    profile: null as Profile | null
  }),
  actions: {
    async init() {
      if (this.ready) return;

      const { data } = await supabase.auth.getSession();
      this.userId = data.session?.user.id ?? "";
      await this.loadProfile();

      supabase.auth.onAuthStateChange(async (_event, session) => {
        this.userId = session?.user.id ?? "";
        // trace auth state changes for debugging unexpected navigation
        // eslint-disable-next-line no-console
        console.log("auth.onAuthStateChange", _event, this.userId);
        await this.loadProfile();
      });

      this.ready = true;
    },

    async loadProfile() {
      if (!this.userId) {
        this.profile = null;
        return;
      }
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name")
        .eq("id", this.userId)
        .maybeSingle();

      if (error) {
        console.warn("loadProfile error:", error.message);
        this.profile = { id: this.userId, full_name: "" };
        return;
      }

      this.profile = data ? { id: data.id, full_name: data.full_name ?? "" } : { id: this.userId, full_name: "" };
    },

    async signIn(email: string, password: string) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
    },

    async signUp(email: string, password: string, fullName: string) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } }
      });
      if (error) throw new Error(error.message);
    },

    async signOut() {
      await supabase.auth.signOut();
    },

    async changePassword(newPassword: string) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw new Error(error.message);
    }
  }
});
