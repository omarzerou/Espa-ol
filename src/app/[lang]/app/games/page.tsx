import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon, type IconName } from "@/components/app-shell/icons";
import { ChallengeCard } from "@/components/practice/home-cards";
import { AccessScreen } from "@/components/student/access-screen";
import { TILE } from "@/components/student/learn/dashboard-cards";
import styles from "@/components/student/learn/learn.module.css";
import { MagicCard } from "@/components/student/learn/magic";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { isLocale, type Locale } from "@/i18n/config";
import { PRACTICE_COPY } from "@/i18n/app/practice-copy";
import { availableGames, type Game } from "@/lib/practice/build";
import { getWhatsappNumber } from "@/lib/settings";
import { schoolDay } from "@/lib/student/engagement";
import { challengeDoneToday, listPracticeLessons } from "@/lib/student/practice";
import { lessonTitle, requireStudent } from "@/lib/student/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

const GAME_ICON: Record<Game, IconName> = {
  flashcards: "cards",
  match: "layers",
  listen: "speaker",
  choose: "target",
  order: "arrow",
  fill: "sparkle",
};

export default async function GamesPage({ params }: PageProps<"/[lang]/app/games">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Games lang={lang} />
    </Suspense>
  );
}

// Games hub: the daily challenge, then every lesson she may open with the games it offers.
async function Games({ lang }: { lang: Locale }) {
  const { ctx, access } = await requireStudent(lang);
  if (access.status !== "active") {
    return <AccessScreen lang={lang} name={ctx.profile.full_name} access={access} whatsappNumber={await getWhatsappNumber()} />;
  }
  const copy = PRACTICE_COPY[lang];
  const [lessons, score] = await Promise.all([listPracticeLessons(ctx.profile.level), challengeDoneToday(ctx.userId, schoolDay(new Date()))]);
  const playable = lessons
    .map((lesson) => ({ lesson, games: availableGames(lesson.vocab, lesson.exercises) }))
    .filter((row) => row.games.length > 0);

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-6 pt-2">
      <header>
        <h1 className={`${styles.display} text-[28px] md:text-[34px]`}>{copy.hub.title}</h1>
        <p className="mt-1 text-[14.5px] text-muted">{copy.hub.intro}</p>
      </header>

      <ChallengeCard lang={lang} score={score} />

      <section className="space-y-3">
        <h2 className="px-1 text-[13px] font-medium uppercase tracking-[0.12em] text-rose-900/50">{copy.hub.byLesson}</h2>
        {playable.length === 0 ? (
          <p className={`${TILE} text-[14px] text-subtle`}>{copy.hub.empty}</p>
        ) : (
          playable.map(({ lesson, games }) => (
            <MagicCard key={lesson.id} className={TILE}>
              <p className="text-[15.5px] font-semibold text-rose-950">
                {lessonTitle(lesson, lang)} <span className="ms-1 text-[12px] font-normal text-subtle" dir="ltr">{lesson.level}</span>
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {games.map((game) => (
                  <li key={game}>
                    <Link
                      href={`/${lang}/app/lessons/${lesson.id}/practice/${game}`}
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-rose-50 px-4 text-[13.5px] font-medium text-rose-800 ring-1 ring-rose-100 transition hover:bg-rose-600 hover:text-white hover:ring-rose-600"
                    >
                      <Icon name={GAME_ICON[game]} className="h-4 w-4 rtl:-scale-x-100" />
                      {copy.games[game].name}
                    </Link>
                  </li>
                ))}
              </ul>
            </MagicCard>
          ))
        )}
      </section>
    </div>
  );
}
