import { createClient } from "@supabase/supabase-js";

export const config = { runtime: "nodejs" };

type Role = "owner" | "manager" | "member";

function toJson(res: any, status: number, data: any) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(data));
}

function getBearer(req: any): string {
  const h = req.headers?.authorization ?? req.headers?.Authorization ?? "";
  const s = typeof h === "string" ? h : "";
  return s.startsWith("Bearer ") ? s.slice(7) : "";
}

function parseBody(req: any) {
  const b = req.body;
  if (!b) return {};
  if (typeof b === "object") return b;
  try { return JSON.parse(b); } catch { return {}; }
}

function isNonEmpty(x: any) {
  return typeof x === "string" && x.trim().length > 0;
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return toJson(res, 405, { error: "Method not allowed" });

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return toJson(res, 500, { error: "Server env missing" });

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  try {
    const token = getBearer(req);
    if (!token) return toJson(res, 401, { error: "Missing bearer token" });

    const body = parseBody(req);
    const { team_id, full_name, email, password, role } = body as {
      team_id: string; full_name: string; email: string; password: string; role?: Role;
    };

    if (!isNonEmpty(team_id) || !isNonEmpty(full_name) || !isNonEmpty(email) || !isNonEmpty(password)) {
      return toJson(res, 400, { error: "team_id, full_name, email, password required" });
    }

    // 1) caller auth
    const { data: who, error: whoErr } = await admin.auth.getUser(token);
    if (whoErr || !who?.user?.id) return toJson(res, 401, { error: "Invalid token" });
    const callerId = who.user.id;

    // 2) caller role check
    const { data: caller, error: roleErr } = await admin
      .from("team_members")
      .select("role")
      .eq("team_id", team_id)
      .eq("user_id", callerId)
      .maybeSingle();

    if (roleErr) return toJson(res, 400, { error: roleErr.message });
    if (!caller || !["owner", "manager"].includes(caller.role)) {
      return toJson(res, 403, { error: "Not allowed" });
    }

    const allowed: Role[] = ["owner", "manager", "member"];
    const safeRole: Role = allowed.includes(role as Role) ? (role as Role) : "member";

    // 3) create auth user
    const { data: created, error: createErr } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name }
    });
    if (createErr) return toJson(res, 400, { error: createErr.message });

    const userId = created.user.id;

    // 4) ensure profile (trigger ham qiladi, ammo double-safe)
    await admin.from("profiles").upsert({ id: userId, full_name });

    // 5) attach to team
    const { error: memErr } = await admin.from("team_members").insert({
      team_id,
      user_id: userId,
      role: safeRole
    });
    if (memErr) return toJson(res, 400, { error: memErr.message });

    return toJson(res, 200, { ok: true, user_id: userId });
  } catch (e: any) {
    return toJson(res, 500, { error: e?.message ?? "Unknown error" });
  }
}
