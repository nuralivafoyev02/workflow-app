import { defineStore } from "pinia";
import { applyTheme, type ThemeMode } from "../lib/theme";

const KEY = "theme_mode";

export const useThemeStore = defineStore("theme", {
  state: () => ({
    mode: (localStorage.getItem(KEY) as ThemeMode) || "auto"
  }),
  actions: {
    setMode(mode: ThemeMode) {
      this.mode = mode;
      localStorage.setItem(KEY, mode);
      applyTheme(mode);
    },
    init() {
      applyTheme(this.mode);
      window.matchMedia?.("(prefers-color-scheme: dark)")?.addEventListener("change", () => applyTheme(this.mode));
    }
  }
});
