import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PracticeRunner } from "@/components/practice/practice-runner";
import { AccessScreen } from "@/components/student/access-screen";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { BUTTON_SMALL } from "@/components/ui/styles";
import { isLocale, type Locale } from "@/i18n/config";
import { PRACTICE_COPY } from "@/i18n/app/practice-copy";
import { buildChallenge, hashSeed } from "@/lib/practice/build";
import { getWhatsappNumber } from "@/lib/settings";
import { schoolDay } from "@/lib/student/engagement";
import { getWordAudio } from "@/lib/content/media";
import { SpeechProvider } from "@/lib/practice/speech";
import { getPracticePool, practiceLessonIds } from "@/lib/student/practice";
import { requireStudent } from "@/lib/student/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function ChallengePage({ params }: PageProps<"/[lang]/app/challenge">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Challenge lang={lang} />
    </Suspense>
  );
}

async function Challenge({ lang }: { lang: Locale }) {
  const { ctx, access } = await requireStudent(lang);
  if (access.status !== "active") {
    return <AccessScreen lang={lang} name={ctx.profile.full_name} access={access} whatsappNumber={await getWhatsappNumber()} />;
  }
  const copy = PRACTICE_COPY[lang].challenge;
  const today = schoolDay(new Date());
  const [pool, audio] = await Promise.all([
    getPracticePool(ctx.userId, ctx.profile.level),
    practiceLessonIds(ctx.profile.level).then(getWordAudio),
  ]);
  // Same five questions all day for her; new ones tomorrow.
  const seed = hashSeed(`${ctx.userId}:${today}`);
  const questions = buildChallenge(pool.vocab, pool.exercises, seed);

  if (questions.length === 0) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-[24px] font-semibold text-rose-900">{copy.title}</h1>
        <p className="mt-2 text-[15px] text-muted">{copy.empty}</p>
        <Link href={`/${lang}/app/lessons`} className={`${BUTTON_SMALL} mt-6`}>{copy.back}</Link>
      </div>
    );
  }
  return (
    <SpeechProvider audio={audio}>
      <PracticeRunner lang={lang} mode="challenge" title={copy.title} questions={questions} exitHref={`/${lang}/app`} exitLabel={copy.back} seed={seed} />
    </SpeechProvider>
  );
}
