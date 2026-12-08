import "server-only";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

// Login throttling: after this many failures in the window, the email (or IP) must wait.
const FAILED_LOGIN_WINDOW_MIN = 15;
const MAX_FAILED_PER_EMAIL = 5;
const MAX_FAILED_PER_IP = 20;

export async function requestMeta() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return {
    ip: forwarded || h.get("x-real-ip") || null,
    userAgent: h.get("user-agent")?.slice(0, 300) ?? null,
  };
}

interface ActivityEntry {
  action: string;
  userId?: string | null;
  email?: string | null;
  meta?: Record<string, unknown>;
}

// Writes to the security log. A logging failure must never break the user's action.
export async function logActivity(entry: ActivityEntry): Promise<void> {
  try {
    const { ip, userAgent } = await requestMeta();
    const { error } = await createAdminClient().from("activity_log").insert({
      action: entry.action,
      user_id: entry.userId ?? null,
      email: entry.email?.toLowerCase() ?? null,
      ip,
      user_agent: userAgent,
      meta: entry.meta ?? {},
    });
    if (error) console.error("activity_log insert failed:", error.message);
  } catch (err) {
    console.error("activity_log insert failed:", err);
  }
}

export async function isLoginThrottled(email: string): Promise<boolean> {
  const { ip } = await requestMeta();
  const since = new Date(Date.now() - FAILED_LOGIN_WINDOW_MIN * 60_000).toISOString();
  const admin = createAdminClient();
  const byEmail = admin
    .from("activity_log")
    .select("id", { count: "exact", head: true })
    .eq("action", "login_failed")
    .eq("email", email.toLowerCase())
    .gte("created_at", since);
  const byIp = ip
    ? admin
        .from("activity_log")
        .select("id", { count: "exact", head: true })
        .eq("action", "login_failed")
        .eq("ip", ip)
        .gte("created_at", since)
    : null;
  const [emailRes, ipRes] = await Promise.all([byEmail, byIp]);
  return (emailRes.count ?? 0) >= MAX_FAILED_PER_EMAIL || (ipRes?.count ?? 0) >= MAX_FAILED_PER_IP;
}

// The superadmin is whoever signs in with SUPERADMIN_EMAIL (kept only in .env.local) once that
// email is confirmed. Nobody can give themselves a role from the app.
export async function ensureSuperadminRole(user: { id: string; email?: string | null; email_confirmed_at?: string | null }) {
  const target = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
  if (!target || !user.email || user.email.toLowerCase() !== target || !user.email_confirmed_at) return;
  const admin = createAdminClient();
  const { data } = await admin.from("profiles").select("role").eq("id", user.id).single();
  if (data?.role === "superadmin") return;
  const { error } = await admin.from("profiles").update({ role: "superadmin" }).eq("id", user.id);
  if (error) {
    console.error("could not grant superadmin:", error.message);
    return;
  }
  await logActivity({ action: "superadmin_granted", userId: user.id, email: user.email });
}
