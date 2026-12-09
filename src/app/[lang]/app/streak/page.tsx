import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AccessScreen } from "@/components/student/access-screen";
import { StreakView } from "@/components/student/streak/streak-view";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { isLocale, type Locale } from "@/i18n/config";
import { STREAK_COPY } from "@/i18n/app/streak-copy";
import { getWhatsappNumber } from "@/lib/settings";
import { getStreakData } from "@/lib/student/streak";
import { STREAK_PERIODS, type StreakPeriod } from "@/lib/student/streak-math";
import { requireStudent } from "@/lib/student/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

function parsePeriod(value: string | string[] | undefined): StreakPeriod {
  return STREAK_PERIODS.find((p) => p === value) ?? "week";
}

export default async function StreakPage({ params, searchParams }: PageProps<"/[lang]/app/streak">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { period } = await searchParams;
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Streak lang={lang} period={parsePeriod(period)} />
    </Suspense>
  );
}

async function Streak({ lang, period }: { lang: Locale; period: StreakPeriod }) {
  const { ctx, access } = await requireStudent(lang);
  if (access.status !== "active" || !access.plan) {
    const whatsappNumber = await getWhatsappNumber();
    return <AccessScreen lang={lang} name={ctx.profile.full_name} access={access} whatsappNumber={whatsappNumber} />;
  }
  const data = await getStreakData(ctx.userId, ctx.profile.level, lang, period);
  return <StreakView lang={lang} copy={STREAK_COPY[lang]} data={data} period={period} />;
}
