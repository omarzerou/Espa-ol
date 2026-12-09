import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PracticeRunner } from "@/components/practice/practice-runner";
import { Spoken } from "@/components/practice/views";
import { AccessScreen } from "@/components/student/access-screen";
import styles from "@/components/student/learn/learn.module.css";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { isLocale, type Locale } from "@/i18n/config";
import { PRACTICE_COPY } from "@/i18n/app/practice-copy";
import { formatDate } from "@/lib/format";
import { rng, shuffle, wordQuestion, type Question } from "@/lib/practice/build";
import { getWhatsappNumber } from "@/lib/settings";
import { schoolDay } from "@/lib/student/engagement";
import { getWordAudio } from "@/lib/content/media";
import { SpeechProvider } from "@/lib/practice/speech";
import { knownWords, listReviewWords, practiceLessonIds, REVIEW_SESSION, type ReviewWord } from "@/lib/student/practice";
import { requireStudent } from "@/lib/student/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function ReviewPage({ params, searchParams }: PageProps<"/[lang]/app/review">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { start } = await searchParams;
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Review lang={lang} start={start === "1"} />
    </Suspense>
  );
}

async function loadReview(studentId: string, level: Parameters<typeof knownWords>[0]) {
  const [words, known, audio] = await Promise.all([listReviewWords(studentId), knownWords(level), practiceLessonIds(level).then(getWordAudio)]);
  const today = schoolDay(new Date());
  return { today, known, audio, due: words.filter((w) => w.due_on <= today), later: words.filter((w) => w.due_on > today), seed: Date.now() % 2 ** 31 };
}

/** Each due word once, alternating direction; distractors come from all her lesson words. */
function reviewQuestions(due: ReviewWord[], known: Map<string, string>, seed: number): Question[] {
  const random = rng(seed);
  const pool = [...known.entries()].map(([es, ar]) => ({ es, ar }));
  return shuffle(due, random)
    .slice(0, REVIEW_SESSION)
    .map((w, i) => wordQuestion({ es: w.es, ar: w.ar }, pool.length >= 4 ? pool : due, i % 2 ? "ar-es" : "es-ar", random));
}

async function Review({ lang, start }: { lang: Locale; start: boolean }) {
  const { ctx, access } = await requireStudent(lang);
  if (access.status !== "active") {
    return <AccessScreen lang={lang} name={ctx.profile.full_name} access={access} whatsappNumber={await getWhatsappNumber()} />;
  }
  const copy = PRACTICE_COPY[lang].review;
  const { due, later, known, seed, audio } = await loadReview(ctx.userId, ctx.profile.level);

  if (start && due.length > 0) {
    return (
      <SpeechProvider audio={audio}>
        <PracticeRunner lang={lang} mode="review" title={copy.title} questions={reviewQuestions(due, known, seed)} exitHref={`/${lang}/app/review`} exitLabel={copy.back} seed={seed} />
      </SpeechProvider>
    );
  }

  return (
    <SpeechProvider audio={audio}>
    <div className="mx-auto max-w-xl space-y-4 py-4">
      <header className={`${styles.hero} rounded-[32px] p-6 ring-1 ring-rose-100`}>
        <h1 className={`${styles.display} text-[28px] md:text-[34px]`}>{copy.title}</h1>
        <p className="mt-2 text-[14.5px] text-muted">{copy.intro}</p>
        {due.length > 0 ? (
          <Link href={`/${lang}/app/review?start=1`} className="mt-5 inline-flex rounded-2xl border-b-4 border-rose-800 bg-rose-600 px-6 py-3 text-[16px] font-bold text-white hover:bg-rose-700">
            {copy.start} · {Math.min(due.length, REVIEW_SESSION)}
          </Link>
        ) : (
          <p className="mt-4 rounded-2xl bg-white/80 px-4 py-3 text-[14px] text-muted">{later.length > 0 ? copy.allDone : copy.none}</p>
        )}
      </header>
      {due.length > 0 ? <WordList lang={lang} title={copy.due} words={due} /> : null}
      {later.length > 0 ? <WordList lang={lang} title={copy.later} words={later} showDate /> : null}
    </div>
    </SpeechProvider>
  );
}

function WordList({ lang, title, words, showDate = false }: { lang: Locale; title: string; words: ReviewWord[]; showDate?: boolean }) {
  const copy = PRACTICE_COPY[lang];
  return (
    <section className="rounded-[28px] bg-white p-5 ring-1 ring-rose-100">
      <h2 className="text-[15px] font-semibold text-rose-900">
        {title} <span className="text-[13px] font-normal text-subtle tabular-nums">{words.length}</span>
      </h2>
      <ul className="mt-3 divide-y divide-rose-100">
        {words.map((w) => (
          <li key={w.es} className="flex items-center gap-3 py-2.5">
            <Spoken text={w.es} label={copy.listenAgain} className="min-w-0 flex-1 text-[15px] font-semibold text-ink" />
            <span className="text-[15px] text-muted" dir="rtl" lang="ar">{w.ar}</span>
            <span className="flex gap-0.5" aria-label={copy.review.box.replace("{n}", String(w.box))} title={showDate ? `${copy.review.next}: ${formatDate(`${w.due_on}T12:00:00Z`, lang)}` : undefined}>
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className={`h-1.5 w-3 rounded-full ${i < w.box ? "bg-mint-ink/70" : "bg-rose-100"}`} />
              ))}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
