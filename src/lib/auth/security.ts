import "server-only";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

// Login throttling. Every attempt is written to the log before the password is checked, so
// parallel requests count too. Limits, per 15 minutes: 8 tries for one email from one IP,
// 30 from one IP, and 50 for one email from anywhere (spread-out guessing). Keying the
// tight limit on email + IP stops a stranger from locking the owner out with a few tries.
const LOGIN_WINDOW_MIN = 15;
const MAX_PER_EMAIL_AND_IP = 8;
const MAX_PER_IP = 30;
const MAX_PER_EMAIL = 50;
// A reset link from her email allows a new password without the old one for this long.
const RECOVERY_WINDOW_MIN = 30;

/** Client IP from headers our edge sets (Cloudflare overwrites cf-connecting-ip); never the
 *  client-supplied left side of X-Forwarded-For. */
function clientIp(h: Headers): string | null {
  const cf = h.get("cf-connecting-ip")?.trim();
  if (cf) return cf;
  const real = h.get("x-real-ip")?.trim();
  if (real) return real;
  const hops = h.get("x-forwarded-for")?.split(",").map((v) => v.trim()).filter(Boolean) ?? [];
  return hops.at(-1) ?? null;
}

export async function requestMeta() {
  const h = await headers();
  return {
    ip: clientIp(h),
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

function countSince(action: string, since: string) {
  return createAdminClient().from("activity_log").select("id", { count: "exact", head: true }).eq("action", action).gte("created_at", since);
}

/** Records this login attempt, then says whether it is over the limits. */
export async function isLoginThrottled(email: string): Promise<boolean> {
  const { ip } = await requestMeta();
  const normalized = email.toLowerCase();
  await logActivity({ action: "login_attempt", email: normalized });
  const since = new Date(Date.now() - LOGIN_WINDOW_MIN * 60_000).toISOString();
  const [emailIp, byIp, byEmail] = await Promise.all([
    ip ? countSince("login_attempt", since).eq("email", normalized).eq("ip", ip) : countSince("login_attempt", since).eq("email", normalized).is("ip", null),
    ip ? countSince("login_attempt", since).eq("ip", ip) : null,
    countSince("login_attempt", since).eq("email", normalized),
  ]);
  return (
    (emailIp.count ?? 0) > MAX_PER_EMAIL_AND_IP ||
    (byIp?.count ?? 0) > MAX_PER_IP ||
    (byEmail.count ?? 0) > MAX_PER_EMAIL
  );
}

/** True when this user opened a password-reset link from her email in the last minutes and
 *  has not set a password since. */
export async function usedRecoveryLinkRecently(userId: string): Promise<boolean> {
  const since = new Date(Date.now() - RECOVERY_WINDOW_MIN * 60_000).toISOString();
  const { data } = await createAdminClient()
    .from("activity_log")
    .select("action, created_at")
    .eq("user_id", userId)
    .in("action", ["recovery_link_used", "password_changed"])
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(1);
  return data?.[0]?.action === "recovery_link_used";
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
