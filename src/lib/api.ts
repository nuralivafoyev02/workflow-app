import { supabase } from "./supabase";

type ApiOk<T> = { ok: true } & T;
type ApiErr = { ok?: false; error: string };

async function authHeader(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function postJSON<T>(url: string, body: unknown): Promise<ApiOk<T>> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(await authHeader())
  };

  const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(body) });

  const data = (await res.json().catch(() => ({}))) as ApiOk<T> | ApiErr;

  if (!res.ok) throw new Error((data as ApiErr).error || "Request failed");
  return data as ApiOk<T>;
}
