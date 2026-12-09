import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PracticeRunner } from "@/components/practice/practice-runner";
import { AccessScreen } from "@/components/student/access-screen";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { isLocale, type Locale } from "@/i18n/config";
import { PRACTICE_COPY } from "@/i18n/app/practice-copy";
import { availableGames, buildGame, GAMES, type Game } from "@/lib/practice/build";
import { getWordAudio } from "@/lib/content/media";
import { SpeechProvider } from "@/lib/practice/speech";
import { getWhatsappNumber } from "@/lib/settings";
import { getPracticeLesson } from "@/lib/student/practice";
import { lessonTitle, requireStudent } from "@/lib/student/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function LessonGamePage({ params }: PageProps<"/[lang]/app/lessons/[id]/practice/[game]">) {
  const { lang, id, game } = await params;
  const known = GAMES.find((g) => g === game);
  if (!isLocale(lang) || !UUID_RE.test(id) || !known) notFound();
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LessonGame lang={lang} id={id} game={known} />
    </Suspense>
  );
}

/** A new order of questions on every visit. */
function freshSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}

async function LessonGame({ lang, id, game }: { lang: Locale; id: string; game: Game }) {
  const { ctx, access } = await requireStudent(lang);
  if (access.status !== "active") {
    return <AccessScreen lang={lang} name={ctx.profile.full_name} access={access} whatsappNumber={await getWhatsappNumber()} />;
  }
  const lesson = await getPracticeLesson(id, ctx.profile.level);
  if (!lesson || !availableGames(lesson.vocab, lesson.exercises).includes(game)) notFound();
  const seed = freshSeed();
  const copy = PRACTICE_COPY[lang];
  const audio = await getWordAudio([lesson.id]);

  return (
    <SpeechProvider audio={audio}>
    <PracticeRunner
      lang={lang}
      mode="lesson"
      game={game}
      title={`${copy.games[game].name} · ${lessonTitle(lesson, lang)}`}
      questions={buildGame(game, lesson.vocab, lesson.exercises, seed)}
      exitHref={`/${lang}/app/lessons/${id}?tab=practice`}
      exitLabel={copy.back}
      seed={seed}
    />
    </SpeechProvider>
  );
}
