import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AccessScreen } from "@/components/student/access-screen";
import { JoinButton } from "@/components/student/join-button";
import { LocalTime } from "@/components/ui/local-time";
import { BUTTON_SMALL, CARD } from "@/components/ui/styles";
import { isLocale, type Locale } from "@/i18n/config";
import { STUDENT_COPY } from "@/i18n/app/student-copy";
import { getWhatsappNumber } from "@/lib/settings";
import { listLessons, listUpcomingLive, requireStudent } from "@/lib/student/queries";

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
  const { ctx, access } = await requireStudent(lang);
  const whatsappNumber = await getWhatsappNumber();
  const screen = <AccessScreen lang={lang} name={ctx.profile.full_name} access={access} whatsappNumber={whatsappNumber} />;
  if (access.status !== "active") return screen;

  const copy = STUDENT_COPY[lang];
  const [lessons, live] = await Promise.all([
    listLessons(ctx.userId, ctx.profile.level),
    access.plan === "pro" ? listUpcomingLive() : Promise.resolve([]),
  ]);
  const done = lessons.filter((l) => l.done).length;
  const next = live[0];

  return (
    <>
      {screen}
      <div className="mx-auto grid max-w-2xl gap-4 pb-6">
        <section className={CARD}>
          <h2 className="text-[16px] font-semibold text-rose-900">{copy.home.progress} · <span dir="ltr">{ctx.profile.level}</span></h2>
          <p className="mt-2 text-[14.5px] text-muted">
            <span className="text-[22px] font-semibold text-rose-900 tabular-nums">{done}</span> {copy.home.of} {lessons.length} {copy.home.lessonsDone}
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-rose-50" aria-hidden="true">
            <div className="h-full rounded-full bg-rose-500" style={{ width: `${lessons.length ? (done / lessons.length) * 100 : 0}%` }} />
          </div>
          <Link href={`/${lang}/app/lessons`} className={`${BUTTON_SMALL} mt-5`}>{copy.home.continue}</Link>
        </section>

        {access.plan === "pro" ? (
          <section className={CARD}>
            <h2 className="text-[16px] font-semibold text-rose-900">{copy.home.nextLive}</h2>
            {next ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-ink">{next.title}</p>
                  <p className="text-[13.5px] text-muted"><LocalTime iso={next.starts_at} lang={lang} /> · {next.duration_min} {copy.live.minutes}</p>
                </div>
                <JoinButton startsAt={next.starts_at} durationMin={next.duration_min} url={next.meet_url} label={copy.live.join} closedHint={copy.live.opensAt} noLinkLabel={copy.live.noLink} />
              </div>
            ) : (
              <p className="mt-2 text-[14px] text-subtle">{copy.home.noLive}</p>
            )}
          </section>
        ) : null}
      </div>
    </>
  );
}
