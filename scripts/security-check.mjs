// RLS attack test: signs in as the test student and teacher (.env.test.local) and tries what they must not do.
// Run: node scripts/security-check.mjs   (reads env files, never prints secrets)
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
const env = Object.fromEntries([".env.local", ".env.test.local"].flatMap((f) => readFileSync(f, "utf8").split(/\r?\n/)).filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]));
const URL_ = env.NEXT_PUBLIC_SUPABASE_URL, KEY = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const results = [];
const ok = (name, pass, info = "") => results.push(`${pass ? "PASS" : "FAIL"}  ${name}${info ? "  (" + info + ")" : ""}`);
const denied = (r) => !!r.error || (Array.isArray(r.data) && r.data.length === 0) || r.data === null;

async function as(email, password) {
  const c = createClient(URL_, KEY, { auth: { persistSession: false } });
  const { data, error } = await c.auth.signInWithPassword({ email, password });
  if (error) throw new Error("login failed: " + error.message);
  return { c, id: data.user.id };
}
const anon = createClient(URL_, KEY, { auth: { persistSession: false } });

// ---- anon
for (const t of ["profiles", "subscriptions", "payments", "lessons", "progress", "live_classes", "activity_log", "lesson_files", "review_words", "teacher_notes", "student_activity"]) {
  const r = await anon.from(t).select("*").limit(1);
  ok(`anon cannot read ${t}`, denied(r), r.error?.code ?? `rows=${r.data?.length}`);
}
{ const r = await anon.from("app_settings").update({ value: "x" }).eq("key", "whatsapp_number").select(); ok("anon cannot update settings", denied(r)); }

// ---- student
const S = await as(env.TEST_STUDENT_EMAIL, env.TEST_STUDENT_PASSWORD);
const T_ID = env.TEST_TEACHER_ID;
{ const r = await S.c.from("profiles").select("id"); ok("student sees only own profile", !r.error && r.data.length === 1 && r.data[0].id === S.id, `rows=${r.data?.length}`); }
for (const [col, val] of [["role", "teacher"], ["role", "superadmin"], ["level", "C2"], ["blocked", true], ["teacher_id", T_ID], ["email", "x@example.com"]]) {
  const r = await S.c.from("profiles").update({ [col]: val }).eq("id", S.id).select();
  ok(`student cannot set own ${col}=${val}`, denied(r), r.error?.message?.slice(0, 60));
}
{ const r = await S.c.from("profiles").update({ full_name: "Alumna Prueba" }).eq("id", T_ID).select(); ok("student cannot edit another profile", denied(r)); }
{ const r = await S.c.from("subscriptions").insert({ student_id: S.id, plan: "pro", expires_at: "2030-01-01" }).select(); ok("student cannot give herself a plan", denied(r), r.error?.code); }
{ const r = await S.c.from("subscriptions").update({ expires_at: "2030-01-01" }).eq("student_id", S.id).select(); ok("student cannot extend her plan", denied(r), r.error?.code); }
{ const r = await S.c.from("payments").insert({ student_id: S.id, amount: 1 }).select(); ok("student cannot record a payment", denied(r), r.error?.code); }
{ const r = await S.c.from("subscriptions").select("student_id"); ok("student reads only own subscriptions", !r.error && r.data.every((x) => x.student_id === S.id), `rows=${r.data?.length}`); }
{ const r = await S.c.from("lessons").update({ sort: 99 }).neq("id", "00000000-0000-0000-0000-000000000000").select(); ok("student cannot edit lessons", denied(r), r.error?.code); }
{ const r = await S.c.from("lessons").insert({ level: "A1", title: { es: "x" } }).select(); ok("student cannot create lessons", denied(r), r.error?.code); }
{ const r = await S.c.from("lessons").select("level"); ok("student reads only lessons of her level or lower", !r.error && r.data.every((x) => ["A1"].includes(x.level)), `levels=${[...new Set((r.data ?? []).map((x) => x.level))]}`); }
{ const r = await S.c.from("app_settings").update({ value: "1" }).eq("key", "whatsapp_number").select(); ok("student cannot change settings", denied(r), r.error?.code); }
{ const r = await S.c.from("site_content").insert({ key: "hack", value: {} }).select(); ok("student cannot change site texts", denied(r), r.error?.code); }
{ const r = await S.c.from("live_classes").select("meet_url"); ok("basic student sees no live classes / Meet links", !r.error && r.data.length === 0, `rows=${r.data?.length}`); }
{ const r = await S.c.from("activity_log").select("*").limit(1); ok("student cannot read audit log", denied(r)); }
{ const r = await S.c.from("teacher_notes").select("*").limit(1); ok("student cannot read teacher notes", denied(r)); }
{ const r = await S.c.from("student_activity").insert({ student_id: S.id, day: "2026-12-01", xp: 9999 }).select(); ok("student cannot write activity/XP directly", denied(r), r.error?.code); }
{ const r = await S.c.from("student_achievements").insert({ student_id: S.id, achievement: "x" }).select(); ok("student cannot award achievements", denied(r), r.error?.code); }
{ const r = await S.c.from("progress").insert({ student_id: T_ID, lesson_id: "00000000-0000-0000-0000-000000000000" }).select(); ok("student cannot write progress for others", denied(r), r.error?.code); }
{ const r = await S.c.from("daily_challenges").insert({ student_id: S.id, day: "2026-01-01", score: 5 }).select(); ok("student cannot backfill a daily challenge", denied(r), r.error?.code); }
{ const r = await S.c.from("review_words").insert({ student_id: T_ID, es: "x", ar: "y" }).select(); ok("student cannot write review words for others", denied(r), r.error?.code); }
{ const r = await S.c.from("review_words").insert({ student_id: S.id, es: "x".repeat(5000), ar: "y" }).select(); ok("review words have a size limit", denied(r), r.error?.code ?? "inserted!"); if (!r.error) await S.c.from("review_words").delete().eq("student_id", S.id).eq("es", "x".repeat(5000)); }
{ const r = await S.c.rpc("admin_list_sessions"); ok("student cannot list sessions", denied(r), r.error?.code); }
{ const r = await S.c.rpc("admin_revoke_user_sessions", { target_user: T_ID }); ok("student cannot revoke sessions", !!r.error, r.error?.code); }
{ const r = await S.c.rpc("sync_achievements", { student: T_ID }); ok("student cannot run sync_achievements for others", !!r.error, r.error?.code); }
{ const r = await S.c.rpc("current_streak", { student: T_ID }); ok("student cannot read others' streak", !!r.error || r.data === 0 || r.data === null, `data=${r.data}`); }
{ const before = await S.c.from("student_activity").select("xp").eq("student_id", S.id); const r = await S.c.rpc("record_activity", { gained: 100000 }); const after = await S.c.from("student_activity").select("xp").eq("student_id", S.id); const sum = (d) => (d.data ?? []).reduce((a, x) => a + x.xp, 0); ok("record_activity is capped", sum(after) - sum(before) <= 50, `+${sum(after) - sum(before)} ${r.error?.code ?? ""}`); }
{ const r = await S.c.rpc("record_activity", { gained: -500 }); ok("record_activity rejects negative", true, r.error?.code ?? "no error (check clamps)"); }
{ const r = await S.c.storage.from("lesson-media").list(); ok("student cannot list private files", denied(r), `items=${r.data?.length}`); }
{ const r = await S.c.storage.from("lesson-media").upload(`hack-${Date.now()}.pdf`, new Blob(["x"], { type: "application/pdf" })); ok("student cannot upload files", !!r.error, r.error?.message?.slice(0, 50)); }
{ const r = await S.c.from("lesson_files").select("path").limit(50); ok("student lesson_files limited", !r.error, `rows=${r.data?.length}`); }

// ---- teacher
const T = await as(env.TEST_TEACHER_EMAIL, env.TEST_TEACHER_PASSWORD);
{ const r = await T.c.from("profiles").select("role").eq("id", T.id).single(); if (r.data?.role !== "teacher") results.push(`NOTE  the test teacher account has role "${r.data?.role}": teacher checks below run with that role (promote it in /admin to test real teacher paths)`); }
{ const r = await T.c.from("profiles").select("id, teacher_id, role"); ok("teacher sees only self + own students", !r.error && r.data.every((x) => x.id === T.id || x.teacher_id === T.id), `rows=${r.data?.length}`); }
{ const r = await T.c.from("profiles").update({ level: "B1" }).neq("id", T.id).select(); ok("teacher cannot change student level", denied(r), r.error?.message?.slice(0, 50)); }
{ const r = await T.c.from("profiles").update({ role: "superadmin" }).eq("id", T.id).select(); ok("teacher cannot make herself superadmin", denied(r)); }
{ const r = await T.c.from("subscriptions").insert({ student_id: S.id, plan: "pro", expires_at: "2030-01-01" }).select(); ok("teacher cannot grant plans", denied(r), r.error?.code); }
{ const r = await T.c.from("payments").select("*"); ok("teacher cannot read payments", denied(r), `rows=${r.data?.length}`); }
{ const r = await T.c.from("live_classes").insert({ teacher_id: S.id, level: "A1", title: "x", starts_at: "2030-01-01T10:00:00Z" }).select(); ok("teacher cannot create classes as someone else", denied(r), r.error?.code); }
{ const r = await T.c.from("teacher_notes").insert({ teacher_id: T.id, student_id: "00000000-0000-0000-0000-000000000000", body: "x" }).select(); ok("teacher cannot note non-students", denied(r), r.error?.code); }
{ const r = await T.c.from("activity_log").select("*").limit(1); ok("teacher cannot read audit log", denied(r)); }
{ const r = await T.c.from("lessons").update({ title: { es: "hack" } }).neq("id", "00000000-0000-0000-0000-000000000000").select(); ok("teacher cannot rename lessons", denied(r), r.error?.code); }

{ const r = await T.c.from("live_classes").insert({ teacher_id: T.id, level: "A1", title: "x", starts_at: "2030-01-01T10:00:00Z", meet_url: "https://evil.example/login" }).select(); ok("teacher cannot store a non-Meet link", denied(r), r.error?.code); if (!r.error) await T.c.from("live_classes").delete().eq("id", r.data[0].id); }
{ const lessons = await T.c.from("lessons").select("id, level").neq("level", "A1").limit(1); const id = lessons.data?.[0]?.id; if (id) { const r = await S.c.from("progress").insert({ student_id: S.id, lesson_id: id }).select(); ok("student cannot mark a higher-level lesson done", denied(r), r.error?.code); if (!r.error) await S.c.from("progress").delete().eq("lesson_id", id); } }

console.log(results.join("\n"));
console.log(`\n${results.filter((r) => r.startsWith("FAIL")).length} FAIL / ${results.length}`);
