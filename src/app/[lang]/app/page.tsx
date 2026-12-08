import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { AccessScreen } from "@/components/student/access-screen";
import { isLocale, type Locale } from "@/i18n/config";
import { computeAccess } from "@/lib/auth/access";
import { homePathFor, requireUser } from "@/lib/auth/dal";
import type { Subscription } from "@/lib/auth/types";
import { getWhatsappNumber } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function StudentHomePage({ params }: PageProps<"/[lang]/app">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={null}>
      <StudentHome lang={lang} />
    </Suspense>
  );
}

async function StudentHome({ lang }: { lang: Locale }) {
  const ctx = await requireUser(lang);
  // Staff have their own areas.
  if (ctx.profile.role !== "student") redirect(homePathFor(lang, ctx.profile.role));

  const supabase = await createClient();
  const [{ data: subscriptions }, whatsappNumber] = await Promise.all([
    supabase
      .from("subscriptions")
      .select("id, student_id, plan, starts_at, expires_at, notes")
      .eq("student_id", ctx.userId)
      .returns<Subscription[]>(),
    getWhatsappNumber(),
  ]);

  return (
    <AccessScreen
      lang={lang}
      name={ctx.profile.full_name}
      access={computeAccess(subscriptions ?? [])}
      whatsappNumber={whatsappNumber}
    />
  );
}
