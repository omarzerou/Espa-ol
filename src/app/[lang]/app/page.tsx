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
  LevelPath,
  ProgressRing,
  rise,
  StatTile,
  StreakTile,
  TILE,
  WordCard,
} from "@/components/student/learn/dashboard-cards";
import { BorderBeam } from "@/components/student/learn/magic";
import magicStyles from "@/components/student/learn/magic.module.css";
import { Avatar } from "@/components/account/avatar";
import { Icon } from "@/components/app-shell/icons";
import { signedPhotoUrl } from "@/lib/account/photo";
import styles from "@/components/student/learn/learn.module.css";
import { LocalTime } from "@/components/ui/local-time";
import { WhatsappButton } from "@/components/whatsapp-button";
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

  const done = lessons.filter((l) => l.done).length;
  const photo = await signedPhotoUrl(ctx.profile.photo_path);
  const name = ctx.profile.full_name || ctx.email;
  const pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-5xl space-y-4 pb-6 pt-2">
      <section {...rise(0)} className={`${rise(0).className} ${TILE} relative overflow-hidden bg-[radial-gradient(80%_120%_at_100%_0%,#ffe4ec_0%,transparent_60%),radial-gradient(60%_100%_at_0%_100%,#fff1e7_0%,transparent_60%),#fff] md:p-8`}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <Avatar name={name} photo={photo} size={64} ring />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${isPro ? "bg-gradient-to-r from-rose-600 to-orange-400 text-white" : "bg-rose-50 text-rose-700 ring-1 ring-rose-100"}`}>
                  {isPro ? <span aria-hidden="true">⭐</span> : null}
                  {accessCopy.planNames[access.plan]}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[12px] font-medium text-muted ring-1 ring-rose-100">
                  {copy.home.levelLabel} <span dir="ltr">{ctx.profile.level}</span>
                </span>
              </div>
              <h1 className={`${styles.display} mt-2 text-[26px] md:text-[34px]`}>
                {greeting}{firstName ? `${lang === "ar" ? "، " : ", "}${firstName}` : ""}
              </h1>
              <p className="mt-1 text-[14.5px] text-muted">{copy.home.greetSub}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 self-start rounded-3xl bg-white/70 p-3 pe-5 ring-1 ring-rose-100 backdrop-blur sm:self-auto">
            <ProgressRing value={done} max={lessons.length} size={92} stroke={9} label={`${copy.home.progress}: ${done}/${lessons.length}`}>
              <span className="text-[20px] font-semibold tracking-tight text-rose-950 tabular-nums" dir="ltr">{pct}%</span>
            </ProgressRing>
            <div>
              <p className="text-[13px] font-medium text-rose-950">{copy.home.progress}</p>
              <p className="text-[12.5px] text-muted"><span dir="ltr" className="tabular-nums">{done}/{lessons.length}</span> {copy.home.lessonsDone}</p>
            </div>
          </div>
        </div>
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

      <div {...rise(1)}><ContinueCard lang={lang} copy={copy.home} lessons={lessons} next={next} /></div>

      <div {...rise(2)} className={`${rise(2).className} grid grid-cols-2 gap-4 lg:grid-cols-4`}>
        <StreakTile lang={lang} copy={copy.home} engagement={engagement} />
        <StatTile icon="bolt" value={engagement.totalXp} label={copy.home.xp} />
        <StatTile icon="book" value={done} label={copy.home.lessonsDone} />
      </div>

      <div {...rise(3)} className={`${rise(3).className} grid gap-4 sm:grid-cols-2`}>
        <ChallengeCard lang={lang} score={challengeScore} />
        <ReviewCard lang={lang} due={dueReview} />
      </div>

      <div {...rise(4)} className={`${rise(4).className} grid gap-4 lg:grid-cols-[1.1fr_1fr]`}>
        <section className={TILE}>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-[15px] font-semibold text-rose-950">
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
            <section className={`${TILE} relative overflow-hidden`}>
              {liveClass ? <BorderBeam /> : null}
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-600"><Icon name="live" className="h-5 w-5" /></span>
                <h2 className="flex-1 text-[15px] font-semibold text-rose-950">{copy.home.nextLive}</h2>
                {liveClass ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[11.5px] font-semibold text-rose-700">
                    <span className="relative flex size-2">
                      <span className={`${magicStyles.ping} absolute inline-flex size-full rounded-full bg-rose-400`} />
                      <span className="relative inline-flex size-2 rounded-full bg-rose-600" />
                    </span>
                    {copy.home.liveBadge}
                  </span>
                ) : null}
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
            <section className={`${TILE} relative overflow-hidden bg-[linear-gradient(135deg,#fff1f5,#fff7ef)]`}>
              <span className="flex size-10 items-center justify-center rounded-2xl bg-white text-rose-600 ring-1 ring-rose-100"><Icon name="live" className="h-5 w-5" /></span>
              <h2 className={`${styles.display} mt-3 text-[19px]`}>{copy.home.upsellTitle}</h2>
              <p className="mt-2 text-[14px] text-muted">{copy.home.upsellText}</p>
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
