import { defineStore } from "pinia";

export type Toast = { id: string; message: string; kind: "info" | "success" | "error" };

export const useToastStore = defineStore("toast", {
  state: () => ({ items: [] as Toast[] }),
  actions: {
    push(message: string, kind: Toast["kind"] = "info") {
      const id = crypto.randomUUID();
      this.items.push({ id, message, kind });
      setTimeout(() => this.remove(id), 3500);
    },
    remove(id: string) {
      this.items = this.items.filter(t => t.id !== id);
    }
  }
});
