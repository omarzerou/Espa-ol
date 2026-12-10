import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { AccessScreen } from "@/components/student/access-screen";
import { LiveBoard } from "@/components/student/live/live-board";
import styles from "@/components/student/live/live.module.css";
import { WhatsappButton } from "@/components/whatsapp-button";
import { isLocale, type Locale } from "@/i18n/config";
import { ACCESS_COPY } from "@/i18n/app/access-copy";
import { LIVE_COPY, type LiveCopy } from "@/i18n/app/live-copy";
import { getWhatsappNumber } from "@/lib/settings";
import { listStudentLive } from "@/lib/student/live";
import { requireStudent } from "@/lib/student/queries";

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
  const copy = LIVE_COPY[lang];

  // Basic plan: invitation to Pro, no prices.
  if (access.plan !== "pro") {
    return (
      <LiveFrame copy={copy}>
        <section className={`${styles.tile} ${styles.upsell}`}>
          <h2 className={styles.upsellTitle}>{copy.proOnlyTitle}</h2>
          <p className={styles.upsellText}>{copy.proOnlyText}</p>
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
      </LiveFrame>
    );
  }

  const { classes, readAt } = await listStudentLive();
  return (
    <LiveFrame copy={copy}>
      <LiveBoard classes={classes} serverNow={readAt} lang={lang} copy={copy} />
    </LiveFrame>
  );
}

function LiveFrame({ copy, children }: { copy: LiveCopy; children: React.ReactNode }) {
  return (
    <div className={styles.page}>
      <span aria-hidden="true" className={`${styles.blob} ${styles.blobA}`} />
      <span aria-hidden="true" className={`${styles.blob} ${styles.blobB}`} />
      <span aria-hidden="true" className={`${styles.blob} ${styles.blobC}`} />
      <div className={styles.inner}>
        <header>
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </header>
        {children}
      </div>
    </div>
  );
}
