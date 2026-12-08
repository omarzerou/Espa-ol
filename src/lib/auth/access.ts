import type { PlanType, Subscription } from "./types";

// Days before the end of a plan when the student is warned.
export const EXPIRY_WARNING_DAYS = 3;
const DAY_MS = 86_400_000;

export type AccessStatus = "none" | "active" | "expired";

export interface Access {
  status: AccessStatus;
  plan: PlanType | null;
  expiresAt: string | null;
  daysLeft: number | null;
  expiringSoon: boolean;
}

// Works out a student's access from their subscriptions. Pro wins over Basic when both are active.
export function computeAccess(subscriptions: readonly Subscription[], now = new Date()): Access {
  const time = now.getTime();
  const active = subscriptions
    .filter((s) => Date.parse(s.starts_at) <= time && Date.parse(s.expires_at) > time)
    .sort((a, b) => Number(b.plan === "pro") - Number(a.plan === "pro") || Date.parse(b.expires_at) - Date.parse(a.expires_at));

  const current = active[0];
  if (current) {
    // Access lasts until the latest end date among the active plans.
    const end = Math.max(...active.map((s) => Date.parse(s.expires_at)));
    const daysLeft = Math.ceil((end - time) / DAY_MS);
    return {
      status: "active",
      plan: current.plan,
      expiresAt: new Date(end).toISOString(),
      daysLeft,
      expiringSoon: daysLeft <= EXPIRY_WARNING_DAYS,
    };
  }

  const last = [...subscriptions].sort((a, b) => Date.parse(b.expires_at) - Date.parse(a.expires_at))[0];
  if (last && Date.parse(last.expires_at) <= time) {
    return { status: "expired", plan: last.plan, expiresAt: last.expires_at, daysLeft: 0, expiringSoon: false };
  }
  return { status: "none", plan: null, expiresAt: null, daysLeft: null, expiringSoon: false };
}

// A renewal starts when the current plan ends (or now, if it already ended) and lasts whole months.
export function renewalWindow(subscriptions: readonly Subscription[], months: number, now = new Date()) {
  const lastEnd = Math.max(0, ...subscriptions.map((s) => Date.parse(s.expires_at)));
  const start = new Date(Math.max(lastEnd, now.getTime()));
  return { startsAt: start, expiresAt: addMonths(start, months) };
}

export function addMonths(date: Date, months: number): Date {
  const result = new Date(date.getTime());
  const day = result.getUTCDate();
  result.setUTCMonth(result.getUTCMonth() + months);
  // 31 Jan + 1 month -> last day of February, not 3 March.
  if (result.getUTCDate() < day) result.setUTCDate(0);
  return result;
}
