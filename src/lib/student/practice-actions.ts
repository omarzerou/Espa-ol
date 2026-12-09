"use server";
import { isLocale, type Locale } from "@/i18n/config";
import { logActivity } from "@/lib/auth/security";
import { GAMES } from "@/lib/practice/build";
import { recordActivity, schoolDay } from "@/lib/student/engagement";
import { knownWords } from "@/lib/student/practice";
import { requireStudent } from "@/lib/student/queries";
import { createClient } from "@/lib/supabase/server";

// Results of games, the daily challenge and review sessions. The browser reports them, so
// everything is bounded here: XP per session, words that exist in her lessons, sizes.

const XP_PER_CORRECT = 2;
const XP_PERFECT_BONUS = 5;
const XP_CHALLENGE_BONUS = 10;
const MAX_SESSION_XP = 30;
const MAX_QUESTIONS = 40;
const MAX_WORDS = 40;
/** Days until the next review for each box after a right answer (box 5 done = learned). */
const REVIEW_GAPS = [1, 2, 4, 7, 15] as const;
const LAST_BOX = REVIEW_GAPS.length;

export interface PracticeResult {
  ok: boolean;
  xp: number;
  streak: number;
}

export interface PracticeReport {
  lang: string;
  mode: "lesson" | "challenge" | "review";
  game?: string;
  correct: number;
  total: number;
  /** Spanish side of the vocabulary words answered wrong. */
  missed: string[];
  /** Review only: Spanish side of the words answered right. */
  right?: string[];
}

function addDays(day: string, days: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function cleanList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((v): v is string => typeof v === "string" && v.length > 0 && v.length <= 120))].slice(0, MAX_WORDS);
}

function sessionXp(correct: number, total: number): number {
  const base = correct * XP_PER_CORRECT + (total >= 3 && correct === total ? XP_PERFECT_BONUS : 0);
  return Math.min(base, MAX_SESSION_XP);
}

export async function finishPractice(report: PracticeReport): Promise<PracticeResult> {
  const lang: Locale = isLocale(report.lang) ? report.lang : "ar";
  const { ctx, access } = await requireStudent(lang);
  const failed = { ok: false, xp: 0, streak: 0 };
  const mode = report.mode;
  if (access.status !== "active" || !["lesson", "challenge", "review"].includes(mode)) return failed;
  if (mode === "lesson" && !GAMES.some((g) => g === report.game)) return failed;

  const total = Math.min(Math.max(0, Math.floor(Number(report.total) || 0)), MAX_QUESTIONS);
  const correct = Math.min(Math.max(0, Math.floor(Number(report.correct) || 0)), total);
  const known = await knownWords(ctx.profile.level);
  const missed = cleanList(report.missed).filter((es) => known.has(es));
  const right = cleanList(report.right).filter((es) => known.has(es));
  const supabase = await createClient();
  const today = schoolDay(new Date());

  if (mode === "review") {
    await applyReview(supabase, ctx.userId, today, missed, right);
  } else if (missed.length > 0) {
    await rememberMistakes(supabase, ctx.userId, today, missed, known);
  }

  let xp = sessionXp(correct, total);
  if (mode === "challenge") {
    // XP for the challenge only once a day (the row is unique per day).
    const { error } = await supabase.from("daily_challenges").insert({ student_id: ctx.userId, day: today, score: Math.min(correct, 5) });
    xp = error ? 0 : xp + XP_CHALLENGE_BONUS;
  }
  const streak = await recordActivity(xp);
  await logActivity({ action: "practice_finished", userId: ctx.userId, email: ctx.email, meta: { mode, game: report.game, correct, total } });
  // No revalidation here: the result screen must stay on screen, and the student pages read
  // fresh data on every request anyway.
  return { ok: true, xp, streak };
}

type Db = Awaited<ReturnType<typeof createClient>>;

// A missed word goes (back) to the first box and is due today.
async function rememberMistakes(supabase: Db, studentId: string, today: string, missed: string[], known: Map<string, string>) {
  const { data: existing } = await supabase.from("review_words").select("es, misses").eq("student_id", studentId).in("es", missed);
  const misses = new Map((existing ?? []).map((r) => [r.es as string, r.misses as number]));
  const rows = missed.map((es) => ({
    student_id: studentId,
    es,
    ar: known.get(es) ?? "",
    box: 0,
    due_on: today,
    misses: (misses.get(es) ?? 0) + 1,
    updated_at: new Date().toISOString(),
  }));
  const { error } = await supabase.from("review_words").upsert(rows);
  if (error) console.error("review upsert failed:", error.code);
}

// Right: next box, due later (learned after the last box). Wrong: first box, due tomorrow.
async function applyReview(supabase: Db, studentId: string, today: string, missed: string[], right: string[]) {
  const words = [...missed, ...right];
  if (words.length === 0) return;
  const { data } = await supabase.from("review_words").select("es, box, misses").eq("student_id", studentId).in("es", words);
  const now = new Date().toISOString();
  const learned: string[] = [];
  const updates = (data ?? []).flatMap((row) => {
    const es = row.es as string;
    if (missed.includes(es)) {
      return [{ es, box: 0, due_on: addDays(today, 1), misses: (row.misses as number) + 1 }];
    }
    const box = (row.box as number) + 1;
    if (box >= LAST_BOX) {
      learned.push(es);
      return [];
    }
    return [{ es, box, due_on: addDays(today, REVIEW_GAPS[box]), misses: row.misses as number }];
  });
  for (const u of updates) {
    const { error } = await supabase
      .from("review_words")
      .update({ box: u.box, due_on: u.due_on, misses: u.misses, updated_at: now })
      .eq("student_id", studentId)
      .eq("es", u.es);
    if (error) console.error("review update failed:", error.code);
  }
  if (learned.length > 0) await supabase.from("review_words").delete().eq("student_id", studentId).in("es", learned);
}
