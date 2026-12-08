import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import base from "@/components/sections/how-it-works/how.module.css";
import { AccessScreen } from "@/components/student/access-screen";
import { JoinButton } from "@/components/student/join-button";
import { LocalTime } from "@/components/ui/local-time";
import { CARD } from "@/components/ui/styles";
import { WhatsappButton } from "@/components/whatsapp-button";
import { isLocale, type Locale } from "@/i18n/config";
import { ACCESS_COPY } from "@/i18n/app/access-copy";
import { STUDENT_COPY } from "@/i18n/app/student-copy";
import { getWhatsappNumber } from "@/lib/settings";
import { listUpcomingLive, requireStudent } from "@/lib/student/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function LivePage({ params }: PageProps<"/[lang]/app/live">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Live lang={lang} />
    </Suspense>
  );
}

async function Live({ lang }: { lang: Locale }) {
  const { ctx, access } = await requireStudent(lang);
  const whatsappNumber = await getWhatsappNumber();
  if (access.status !== "active") {
    return <AccessScreen lang={lang} name={ctx.profile.full_name} access={access} whatsappNumber={whatsappNumber} />;
  }
  const copy = STUDENT_COPY[lang].live;

  // Basic plan: invitation to Pro, no prices.
  if (access.plan !== "pro") {
    return (
      <div className={`${base.root} mx-auto max-w-2xl py-6`}>
        <section className={CARD}>
          <h1 className={`${base.display} text-[26px] md:text-[32px]`}>{copy.proOnlyTitle}</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">{copy.proOnlyText}</p>
          <div>
            <WhatsappButton
              label={ACCESS_COPY[lang].whatsappCta}
              message={copy.proWhatsapp}
              notConfiguredLabel={ACCESS_COPY[lang].whatsappNotConfigured}
              number={whatsappNumber}
              className="mt-6 min-h-12 w-full px-5 py-3 text-[15px] sm:w-auto"
            />
          </div>
        </section>
      </div>
    );
  }

  const classes = await listUpcomingLive();
  return (
    <div className={`${base.root} mx-auto max-w-2xl py-6`}>
      <h1 className={`${base.display} text-[28px] md:text-[34px]`}>{copy.title}</h1>
      {classes.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-white px-5 py-8 text-center text-subtle ring-1 ring-rose-100">{copy.empty}</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {classes.map((c) => (
            <li key={c.id} className={`${CARD} flex flex-wrap items-center justify-between gap-3`}>
              <div>
                <p className="font-medium text-ink">{c.title}</p>
                <p className="text-[13.5px] text-muted">
                  <LocalTime iso={c.starts_at} lang={lang} /> · {c.duration_min} {copy.minutes}
                </p>
              </div>
              <JoinButton startsAt={c.starts_at} durationMin={c.duration_min} url={c.meet_url} label={copy.join} closedHint={copy.opensAt} noLinkLabel={copy.noLink} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
