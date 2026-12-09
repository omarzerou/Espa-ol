import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChallengeCard, ReviewCard } from "@/components/practice/home-cards";
import { challengeDoneToday, countDueReview, practiceLessonIds } from "@/lib/student/practice";
import { getWordAudio } from "@/lib/content/media";
import { SpeechProvider } from "@/lib/practice/speech";
import { AccessScreen, expiryWarning } from "@/components/student/access-screen";
import { JoinButton } from "@/components/student/join-button";
import { Countdown } from "@/components/student/learn/countdown";
import { AchievementsCard, ContinueCard, fill, StatTile, StreakTile, WordCard } from "@/components/student/learn/dashboard-cards";
import { ScrollToHash } from "@/components/student/learn/scroll-to-hash";
import { enter, HomeBackdrop, LessonRoad, ProgressPill, ResumeCard, V2_TILE } from "@/components/student/learn/home-v2";
import magicStyles from "@/components/student/learn/magic.module.css";
import { Icon } from "@/components/app-shell/icons";
import styles from "@/components/student/learn/learn.module.css";
import { LocalTime } from "@/components/ui/local-time";
import { WhatsappButton } from "@/components/whatsapp-button";
import { wordOfTheDay } from "@/config/words";
import { isLocale, type Locale } from "@/i18n/config";
import { ACCESS_COPY } from "@/i18n/app/access-copy";
import { STUDENT_COPY } from "@/i18n/app/student-copy";
import { getWhatsappNumber } from "@/lib/settings";
import { getEngagement, schoolDay } from "@/lib/student/engagement";
import { listLessons, listUpcomingLive, nextLesson, requireStudent, type LiveClassForStudent } from "@/lib/student/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function StudentHomePage({ params }: PageProps<"/[lang]/app">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <StudentHome lang={lang} />
    </Suspense>
  );
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto grid max-w-5xl gap-4 py-4" aria-hidden="true">
      <div className="h-40 animate-pulse rounded-[28px] bg-white ring-1 ring-rose-100 motion-reduce:animate-none" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-40 animate-pulse rounded-[28px] bg-white ring-1 ring-rose-100 motion-reduce:animate-none" />
        <div className="h-40 animate-pulse rounded-[28px] bg-white ring-1 ring-rose-100 motion-reduce:animate-none" />
      </div>
    </div>
  );
}

async function loadDashboard(userId: string, level: Parameters<typeof listLessons>[1], pro: boolean) {
  const now = new Date();
  const today = schoolDay(now);
  const [lessons, live, engagement, challengeScore, dueReview] = await Promise.all([
    listLessons(userId, level),
    pro ? listUpcomingLive() : Promise.resolve([]),
    getEngagement(userId, now),
    challengeDoneToday(userId, today),
    countDueReview(userId, today),
  ]);
  const audio = await practiceLessonIds(level).then(getWordAudio);
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "numeric", hourCycle: "h23" }).format(now));
  return { lessons, live, engagement, hour, word: wordOfTheDay(today), challengeScore, dueReview, audio };
}

async function StudentHome({ lang }: { lang: Locale }) {
  const { ctx, access } = await requireStudent(lang);
  const whatsappNumber = await getWhatsappNumber();
  if (access.status !== "active" || !access.plan) {
    return <AccessScreen lang={lang} name={ctx.profile.full_name} access={access} whatsappNumber={whatsappNumber} />;
  }

  const copy = STUDENT_COPY[lang];
  const accessCopy = ACCESS_COPY[lang];
  const isPro = access.plan === "pro";
  const { lessons, live, engagement, hour, word, challengeScore, dueReview, audio } = await loadDashboard(ctx.userId, ctx.profile.level, isPro);
  const next = nextLesson(lessons);
  const greeting = hour < 6 ? copy.home.greetEvening : hour < 12 ? copy.home.greetMorning : hour < 20 ? copy.home.greetAfternoon : copy.home.greetEvening;
  const firstName = ctx.profile.full_name.split(" ")[0];
  const liveClass = live[0];

  const done = lessons.filter((l) => l.done).length;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-[22px] pb-6 pt-2 md:pt-6">
      <HomeBackdrop />
      <header {...enter(0)} className={`${enter(0).className} flex flex-wrap items-end justify-between gap-4`}>
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap gap-2">
            <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-[12px] font-semibold ${isPro ? "bg-[#1d1d1f] text-white" : "bg-white/80 text-[#1d1d1f] ring-1 ring-black/[0.06]"}`}>
              {accessCopy.planNames[access.plan]}
            </span>
            <span className="inline-flex h-6 items-center rounded-full bg-[rgba(217,58,111,.14)] px-2.5 text-[12px] font-medium text-[#C72E63]">
              {copy.home.levelLabel}&nbsp;<span dir="ltr">{ctx.profile.level}</span>
            </span>
          </div>
          <h1 className={`${styles.display} text-[32px] !leading-[1.08] !text-[#1d1d1f] md:text-[52px] md:!tracking-[-0.04em] md:[&:lang(ar)]:!tracking-normal`}>
            {greeting}{firstName ? `${lang === "ar" ? "، " : ", "}${firstName}` : ""}
          </h1>
          <p className="text-[15px] text-[#6e6e73] md:text-[16px]">{copy.home.greetSub}</p>
        </div>
        <ProgressPill done={done} total={lessons.length} title={copy.home.progress} text={copy.home.lessonsDone} />
      </header>

      {access.expiringSoon ? (
        <div className="flex flex-col gap-3 rounded-[24px] bg-peach px-5 py-4 text-[14.5px] text-peach-ink sm:flex-row sm:items-center sm:justify-between" role="status">
          <p>{expiryWarning(accessCopy, access.daysLeft ?? 0)}</p>
          <WhatsappButton
            label={accessCopy.whatsappCta}
            message={accessCopy.whatsappRenew}
            notConfiguredLabel={accessCopy.whatsappNotConfigured}
            number={whatsappNumber}
            className="min-h-11 shrink-0 px-5 py-2.5 text-[14px]"
          />
        </div>
      ) : null}

      <div {...enter(0.04)}>
        {next ? <ResumeCard lang={lang} copy={copy.home} lessons={lessons} next={next} /> : <ContinueCard lang={lang} copy={copy.home} lessons={lessons} next={next} />}
      </div>

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <section {...enter(0.1)} className={`${enter(0.1).className} ${V2_TILE} relative min-w-0 flex-1 overflow-hidden px-4 pb-10 pt-6 sm:px-5`}>
          <div className="relative z-10 mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[19px] font-bold tracking-[-0.02em] text-[#1d1d1f]">
              {copy.home.path} <span dir="ltr">{ctx.profile.level}</span>
            </h2>
            <Link href={`/${lang}/app/lessons`} className="inline-flex h-[26px] items-center rounded-full bg-[rgba(217,58,111,.14)] px-2.5 text-[12px] font-semibold text-[#C72E63] hover:bg-[rgba(217,58,111,.22)]">
              {fill(copy.home.pathCount, { done, total: lessons.length })}
            </Link>
          </div>
          {lessons.length === 0 ? (
            <p className="mt-4 text-[14px] text-subtle">{copy.lessons.empty}</p>
          ) : (
            <LessonRoad
              lang={lang}
              copy={copy.home}
              level={ctx.profile.level}
              lockedLabel={copy.lessons.locked}
              doneLabel={copy.lessons.done}
              currentLabel={copy.lessons.current}
              lessons={lessons}
              next={next}
            />
          )}
        </section>

        <aside {...enter(0.28)} className={`${enter(0.28).className} flex flex-col gap-5 lg:sticky lg:top-6 lg:w-[360px] lg:shrink-0`}>
          {isPro ? (
            <LiveCardV2 lang={lang} copy={copy} liveClass={liveClass} />
          ) : (
            <section className={`${V2_TILE} relative overflow-hidden p-[22px]`}>
              <span className="flex size-10 items-center justify-center rounded-2xl bg-white text-[#C72E63] ring-1 ring-rose-100"><Icon name="live" className="h-5 w-5" /></span>
              <h2 className="mt-3 text-[19px] font-bold tracking-[-0.02em] text-[#1d1d1f]">{copy.home.upsellTitle}</h2>
              <p className="mt-2 text-[14px] text-[#6e6e73]">{copy.home.upsellText}</p>
              <WhatsappButton
                label={copy.home.upsellCta}
                message={copy.live.proWhatsapp}
                notConfiguredLabel={accessCopy.whatsappNotConfigured}
                number={whatsappNumber}
                className="mt-4 min-h-11 px-5 py-2.5 text-[14px]"
              />
            </section>
          )}
          <ChallengeCard lang={lang} score={challengeScore} />
          <ReviewCard lang={lang} due={dueReview} />
          <SpeechProvider audio={audio}><WordCard copy={copy.home} word={word} /></SpeechProvider>
        </aside>
      </div>

      <section id="progreso" aria-labelledby="progreso-title" className="scroll-mt-6 space-y-4 pt-2">
        <h2 id="progreso-title" className="text-[19px] font-bold tracking-[-0.02em] text-[#1d1d1f]">{copy.home.progressTitle}</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StreakTile lang={lang} copy={copy.home} engagement={engagement} />
          <StatTile icon="bolt" value={engagement.totalXp} label={copy.home.xp} />
          <StatTile icon="book" value={done} label={copy.home.lessonsDone} />
        </div>
      </section>

      <div id="logros" className="scroll-mt-6">
        <AchievementsCard copy={copy.home} names={copy.achievements} engagement={engagement} />
      </div>
      <ScrollToHash />
    </div>
  );
}

function LiveCardV2({ lang, copy, liveClass }: { lang: Locale; copy: (typeof STUDENT_COPY)[Locale]; liveClass: LiveClassForStudent | undefined }) {
  return (
    <section className={`${V2_TILE} flex flex-col gap-3 p-[22px]`}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#1d1d1f]">
          <Icon name="live" className="h-5 w-5 text-[#C72E63]" />
          {liveClass ? copy.home.liveTitle : copy.home.nextLive}
        </h2>
        {liveClass ? (
          <span className="inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FF3B30] px-2.5 text-[11px] font-bold tracking-[0.04em] text-white">
            <span className={`size-1.5 rounded-full bg-white ${magicStyles.ping}`} />
            <Countdown
              startsAt={liveClass.starts_at}
              labels={{ in: copy.home.liveIn, now: copy.home.liveNow, days: copy.home.days, hours: copy.home.hours, minutes: copy.home.minutes }}
            />
          </span>
        ) : null}
      </div>
      {liveClass ? (
        <>
          <div className="flex items-center gap-3">
            <div className="relative size-12 shrink-0">
              <div className="flex size-12 items-center justify-center rounded-full bg-[linear-gradient(145deg,#F7A6C2,#C72E63)] text-white"><Icon name="teacher" className="h-6 w-6" /></div>
              <span className="absolute bottom-0 end-0 size-3 rounded-full border-2 border-white bg-[#34C759]" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="truncate text-[20px] font-bold tracking-[-0.02em] text-[#1d1d1f]">{liveClass.title}</span>
              <span className="text-[12px] text-[#6e6e73]"><LocalTime iso={liveClass.starts_at} lang={lang} /> · {liveClass.duration_min} {copy.live.minutes}</span>
            </div>
          </div>
          <JoinButton
            startsAt={liveClass.starts_at}
            durationMin={liveClass.duration_min}
            url={liveClass.meet_url}
            label={copy.live.join}
            closedHint={copy.live.opensAt}
            noLinkLabel={copy.live.noLink}
            className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#1d1d1f] text-[14px] font-semibold text-white transition-transform hover:scale-[1.03] active:scale-[0.97] motion-reduce:transition-none"
          />
          <Link href={`/${lang}/app/live`} className="text-center text-[13px] font-medium text-[#C72E63] hover:underline">{copy.live.title}</Link>
        </>
      ) : (
        <>
          <p className="text-[14px] text-[#6e6e73]">{copy.home.noLive}</p>
          <Link href={`/${lang}/app/live`} className="text-[13px] font-medium text-[#C72E63] hover:underline">{copy.live.title}</Link>
        </>
      )}
    </section>
  );
}
