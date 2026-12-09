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
import {
  AchievementsCard,
  ContinueCard,
  GoalCard,
  LevelPath,
  StreakCard,
  WordCard,
} from "@/components/student/learn/dashboard-cards";
import styles from "@/components/student/learn/learn.module.css";
import { LocalTime } from "@/components/ui/local-time";
import { WhatsappButton } from "@/components/whatsapp-button";
import { stickerSrc } from "@/config/avatars";
import { wordOfTheDay } from "@/config/words";
import { isLocale, type Locale } from "@/i18n/config";
import { ACCESS_COPY } from "@/i18n/app/access-copy";
import { STUDENT_COPY } from "@/i18n/app/student-copy";
import { getWhatsappNumber } from "@/lib/settings";
import { getEngagement, schoolDay } from "@/lib/student/engagement";
import { listLessons, listUpcomingLive, nextLesson, requireStudent } from "@/lib/student/queries";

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

  return (
    <div className="mx-auto max-w-5xl space-y-4 pb-6 pt-2">
      <section className={`${styles.hero} relative overflow-hidden rounded-[32px] p-6 ring-1 ring-rose-100 md:p-8`}>
        <div className="relative z-10 max-w-[70%]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[12.5px] font-semibold text-rose-700 ring-1 ring-rose-100">
            {accessCopy.planNames[access.plan]} · <span dir="ltr">{ctx.profile.level}</span>
          </span>
          <h1 className={`${styles.display} mt-3 text-[28px] md:text-[38px]`}>
            {greeting}{firstName ? `${lang === "ar" ? "، " : ", "}${firstName}` : ""}
          </h1>
          <p className="mt-2 text-[15px] text-muted">{copy.home.greetSub}</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- local SVG sticker */}
        <img
          src={stickerSrc(isPro ? "woman-dancing" : "tulip")}
          alt=""
          width={120}
          height={120}
          className={`${styles.sticker} ${styles.float} absolute end-5 top-1/2 h-24 w-24 -translate-y-1/2 md:end-10 md:h-32 md:w-32`}
        />
      </section>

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

      <ContinueCard lang={lang} copy={copy.home} lessons={lessons} next={next} />

      <div className="grid gap-4 sm:grid-cols-2">
        <ChallengeCard lang={lang} score={challengeScore} />
        <ReviewCard lang={lang} due={dueReview} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StreakCard lang={lang} copy={copy.home} engagement={engagement} />
        <GoalCard copy={copy.home} engagement={engagement} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <section className="rounded-[28px] bg-white p-5 ring-1 ring-rose-100 md:p-6">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-[15px] font-semibold text-rose-900">
              {copy.home.path} <span dir="ltr">{ctx.profile.level}</span>
            </h2>
            <Link href={`/${lang}/app/lessons`} className="text-[13px] font-medium text-rose-700 hover:underline">{copy.home.seeAll}</Link>
          </div>
          {lessons.length === 0 ? (
            <p className="mt-4 text-[14px] text-subtle">{copy.lessons.empty}</p>
          ) : (
            <div className="mt-4">
              <LevelPath
                lang={lang}
                lessons={lessons}
                next={next}
                labels={{ current: copy.lessons.current, done: copy.lessons.done, locked: copy.lessons.locked }}
              />
            </div>
          )}
        </section>

        <div className="space-y-4">
          {isPro ? (
            <section className="rounded-[28px] bg-white p-5 ring-1 ring-rose-100 md:p-6">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- local SVG sticker */}
                <img src={stickerSrc("speech-balloon")} alt="" width={40} height={40} className={styles.sticker} />
                <h2 className="text-[15px] font-semibold text-rose-900">{copy.home.nextLive}</h2>
              </div>
              {liveClass ? (
                <div className="mt-4">
                  <p className="text-[17px] font-semibold text-ink">{liveClass.title}</p>
                  <p className="mt-0.5 text-[13.5px] text-muted">
                    <LocalTime iso={liveClass.starts_at} lang={lang} /> · {liveClass.duration_min} {copy.live.minutes}
                  </p>
                  <p className="mt-3 inline-flex rounded-full bg-rose-50 px-3 py-1 text-[13px] font-semibold text-rose-700">
                    <Countdown
                      startsAt={liveClass.starts_at}
                      labels={{ in: copy.home.liveIn, now: copy.home.liveNow, days: copy.home.days, hours: copy.home.hours, minutes: copy.home.minutes }}
                    />
                  </p>
                  <div className="mt-4">
                    <JoinButton startsAt={liveClass.starts_at} durationMin={liveClass.duration_min} url={liveClass.meet_url} label={copy.live.join} closedHint={copy.live.opensAt} noLinkLabel={copy.live.noLink} />
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-[14px] text-subtle">{copy.home.noLive}</p>
              )}
            </section>
          ) : (
            <section className="relative overflow-hidden rounded-[28px] bg-rose-50 p-5 ring-1 ring-rose-100 md:p-6">
              {/* eslint-disable-next-line @next/next/no-img-element -- local SVG sticker */}
              <img src={stickerSrc("woman-teacher-light")} alt="" width={64} height={64} className={`${styles.sticker} absolute end-4 top-4`} />
              <h2 className={`${styles.display} max-w-[75%] text-[19px]`}>{copy.home.upsellTitle}</h2>
              <p className="mt-2 max-w-[85%] text-[14px] text-muted">{copy.home.upsellText}</p>
              <WhatsappButton
                label={copy.home.upsellCta}
                message={copy.live.proWhatsapp}
                notConfiguredLabel={accessCopy.whatsappNotConfigured}
                number={whatsappNumber}
                className="mt-4 min-h-11 px-5 py-2.5 text-[14px]"
              />
            </section>
          )}
          <SpeechProvider audio={audio}><WordCard copy={copy.home} word={word} /></SpeechProvider>
          <AchievementsCard copy={copy.home} names={copy.achievements} engagement={engagement} />
        </div>
      </div>
    </div>
  );
}
