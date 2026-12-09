import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { AccessScreen } from "@/components/student/access-screen";
import { Confetti } from "@/components/student/learn/magic";
import { Icon } from "@/components/app-shell/icons";
import { fill } from "@/components/student/learn/dashboard-cards";
import learn from "@/components/student/learn/learn.module.css";
import { PracticePanel } from "@/components/practice/practice-panel";
import { LessonPlayer } from "@/components/student/lesson/lesson-player";
import { NotesPanel, SummaryPanel, VocabGrid } from "@/components/student/lesson/lesson-panels";
import { ContentsCard, FinishCard, LESSON_TILE } from "@/components/student/lesson/lesson-side";
import styles from "@/components/student/lesson/lesson.module.css";
import { availableGames } from "@/lib/practice/build";
import { SpeechProvider } from "@/lib/practice/speech";
import { audioKey, type AudioMap } from "@/lib/content/audio";
import { stickerSrc } from "@/config/avatars";
import { isLocale, type Locale } from "@/i18n/config";
import { STUDENT_COPY, type StudentCopy } from "@/i18n/app/student-copy";
import { LESSON_VIDEO_COPY, type LessonVideoCopy } from "@/i18n/app/lesson-video-copy";
import { getWhatsappNumber } from "@/lib/settings";
import { recordActivity, XP_LESSON_DONE } from "@/lib/student/engagement";
import { getSignedLessonFiles, videoEmbed, type SignedFile } from "@/lib/content/media";
import { getLessonNote, lessonLevel, lessonTitle, listLessons, requireStudent, reviewableLevels, type LessonRow } from "@/lib/student/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TABS = ["vocab", "summary", "practice", "notes"] as const;
type Tab = (typeof TABS)[number];
/** Older links (?tab=reading) still land on the right tab; ?tab=video falls back to the default. */
const OLD_TABS: Record<string, Tab> = { reading: "summary" };

export default async function LessonPage({ params, searchParams }: PageProps<"/[lang]/app/lessons/[id]">) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const query = await searchParams;
  const raw = typeof query.tab === "string" ? query.tab : "";
  const tab = TABS.find((t) => t === raw) ?? OLD_TABS[raw];
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Lesson lang={lang} id={id} tab={tab} done={query.done === "1"} status={typeof query.status === "string" ? query.status : undefined} />
    </Suspense>
  );
}

interface LessonProps {
  lang: Locale;
  id: string;
  tab?: Tab;
  done: boolean;
  status?: string;
}

async function Lesson({ lang, id, tab: asked, done: justDone, status }: LessonProps) {
  const { ctx, access } = await requireStudent(lang);
  if (access.status !== "active") {
    return <AccessScreen lang={lang} name={ctx.profile.full_name} access={access} whatsappNumber={await getWhatsappNumber()} />;
  }
  const copy = STUDENT_COPY[lang];
  const t = copy.lessons;
  const v = LESSON_VIDEO_COPY[lang];
  const level = UUID_RE.test(id) ? await lessonLevel(id) : null;
  if (!level || !reviewableLevels(ctx.profile.level).includes(level)) notFound();
  const [lessons, note, files] = await Promise.all([listLessons(ctx.userId, level), getLessonNote(ctx.userId, id), getSignedLessonFiles(id)]);
  const index = lessons.findIndex((l) => l.id === id);
  if (index === -1) notFound();
  await recordActivity(0);

  const lesson = lessons[index];
  const next = lessons[index + 1];
  const base = `/${lang}/app/lessons/${lesson.id}`;
  const lessonsHref = lesson.level === ctx.profile.level ? `/${lang}/app/lessons` : `/${lang}/app/lessons?level=${lesson.level}`;
  const title = lessonTitle(lesson, lang);
  const description = lesson.description[lang] || lesson.description.es || "";
  const reading = lesson.body[lang] || lesson.body.es || "";
  // Audios named after a vocabulary word are that word's pronunciation, not reading material.
  const vocabKeys = new Set(lesson.vocab.map((w) => audioKey(w.es)));
  const wordFiles = files.filter((f) => f.kind === "audio" && vocabKeys.has(audioKey(f.name)));
  const wordAudio: AudioMap = Object.fromEntries(wordFiles.map((f) => [audioKey(f.name), f.url]));
  const readingFiles = files.filter((f) => f.kind !== "video" && !wordFiles.includes(f));
  const summaryText = reading || description;
  const tabs = TABS.filter((k) => k !== "summary" || summaryText || readingFiles.length > 0);
  const tab = asked && tabs.includes(asked) ? asked : "vocab";
  const games = availableGames(lesson.vocab, lesson.exercises);
  const pdf = readingFiles.find((f) => f.kind === "pdf");

  return (
    <SpeechProvider audio={wordAudio}>
      <div className="mx-auto flex max-w-6xl flex-col gap-5 py-2 md:gap-6">
        <header className={`${styles.rise} flex flex-wrap items-center justify-between gap-4`}>
          <div className="flex min-w-0 items-center gap-3.5">
            <Link
              href={lessonsHref}
              aria-label={v.backToLessons}
              title={v.backToLessons}
              className={`${LESSON_TILE} flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition hover:scale-105 active:scale-95 motion-reduce:transition-none`}
            >
              <Icon name="arrow" className="size-[22px] -scale-x-100 rtl:scale-x-100" />
            </Link>
            <div className="min-w-0">
              <p className="text-[12px] text-muted">{fill(v.position, { level: lesson.level, n: lesson.sort, total: lessons.length })}</p>
              <h1 className={`${learn.display} text-[28px] leading-[1.1] md:text-[36px]`}>{title}</h1>
            </div>
          </div>
          <XpChip done={lesson.done} v={v} />
        </header>

        {justDone && lesson.done ? <Celebration lang={lang} t={t} next={next} /> : null}
        {status === "error" ? (
          <p role="alert" className="rounded-2xl bg-rose-50 px-4 py-3 text-[14px] text-rose-800 ring-1 ring-rose-200">{t.error}</p>
        ) : null}

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex min-w-0 flex-col gap-5">
            <section className={`${styles.rise} overflow-hidden rounded-[26px] bg-[#140910] shadow-[0_14px_34px_-18px_rgb(120_40_80/0.45)]`} style={{ animationDelay: "60ms" }}>
              <VideoArea lesson={lesson} files={files} badges={[`${lesson.level} · ${title}`, v.withTeacher]} t={t} v={v} />
            </section>

            <section id="tabs" className={`${LESSON_TILE} ${styles.rise} flex scroll-mt-6 flex-col gap-4 p-4 md:p-5`} style={{ animationDelay: "120ms" }}>
              <div role="tablist" aria-label={title} className="flex max-w-full gap-1 self-start overflow-x-auto rounded-full bg-black/[0.05] p-1 [scrollbar-width:none]">
                {tabs.map((key) => (
                  <Link
                    key={key}
                    role="tab"
                    aria-selected={tab === key}
                    href={`${base}?tab=${key}#tabs`}
                    scroll={false}
                    className={`inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-[13px] transition-colors ${
                      tab === key ? "bg-white font-semibold text-ink shadow-[0_1px_3px_rgb(0_0_0/0.08)]" : "text-muted hover:text-ink"
                    }`}
                  >
                    {v.tabs[key]}
                    {key === "vocab" && lesson.vocab.length ? <span className="ms-1.5 text-[11.5px] opacity-60 tabular-nums">{lesson.vocab.length}</span> : null}
                  </Link>
                ))}
              </div>
              <div role="tabpanel" aria-label={v.tabs[tab]}>
                {tab === "vocab" ? <VocabGrid vocab={lesson.vocab} empty={t.vocabEmpty} listen={copy.home.listen} /> : null}
                {tab === "summary" ? <SummaryPanel lang={lang} text={summaryText} files={readingFiles} t={t} /> : null}
                {tab === "practice" ? <PracticePanel lang={lang} lessonId={lesson.id} games={games} hasRecordings={wordFiles.length > 0} /> : null}
                {tab === "notes" ? <NotesPanel lang={lang} lessonId={lesson.id} note={note} saved={status === "notes"} t={t} /> : null}
              </div>
            </section>
          </div>

          <div className="flex flex-col gap-5 lg:sticky lg:top-6">
            <FinishCard
              lang={lang}
              lesson={lesson}
              next={next}
              gameCount={games.length}
              pdfUrl={pdf?.url}
              v={v}
              t={t}
              practiceHref={`${base}?tab=practice#tabs`}
              lessonsHref={lessonsHref}
            />
            <ContentsCard lang={lang} lessons={lessons} currentId={lesson.id} v={v} doneLabel={t.done} />
          </div>
        </div>
      </div>
    </SpeechProvider>
  );
}

function XpChip({ done, v }: { done: boolean; v: LessonVideoCopy }) {
  return (
    <div className={`${LESSON_TILE} flex items-center gap-2.5 rounded-full py-1.5 pe-[18px] ps-1.5`}>
      <span className={`flex size-9 items-center justify-center rounded-full ${done ? "bg-mint text-mint-ink" : "bg-[#fff1d6] text-[#b7791f]"}`}>
        <Icon name={done ? "check" : "bolt"} className="size-5" />
      </span>
      <span className="text-[13px] font-semibold text-ink">{done ? v.doneChip : fill(v.xpOnFinish, { xp: XP_LESSON_DONE })}</span>
    </div>
  );
}

interface VideoAreaProps {
  lesson: LessonRow;
  files: readonly SignedFile[];
  badges: readonly string[];
  t: StudentCopy["lessons"];
  v: LessonVideoCopy;
}

function VideoArea({ lesson, files, badges, t, v }: VideoAreaProps) {
  const uploaded = files.find((f) => f.kind === "video");
  const source =
    lesson.video_kind === "upload" && uploaded
      ? ({ kind: "video", src: uploaded.url } as const)
      : lesson.video_kind === "url" && lesson.video_url
        ? videoEmbed(lesson.video_url)
        : null;
  if (source?.kind === "video") return <LessonPlayer src={source.src} badges={badges} copy={v.player} />;
  if (source?.kind === "iframe") {
    return (
      <iframe
        src={source.src}
        title={t.tabs.video}
        className="block aspect-video w-full"
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  }
  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 bg-[radial-gradient(120%_90%_at_30%_30%,#8a1f4c_0%,#2a0a18_55%,#140910_100%)] px-6 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- local SVG sticker */}
      <img src={stickerSrc("clapper-board")} alt="" width={72} height={72} className={learn.float} />
      <p className="max-w-sm text-[15px] text-white/85">{t.videoSoon}</p>
    </div>
  );
}

function Celebration({ lang, t, next }: { lang: Locale; t: StudentCopy["lessons"]; next?: LessonRow }) {
  return (
    <section className="relative overflow-hidden rounded-[26px] bg-mint/90 p-6 text-center ring-1 ring-white/80 backdrop-blur-xl" role="status">
      <Confetti />
      <div className={`${learn.pop} relative`}>
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-white text-mint-ink shadow-sm"><Icon name="check" className="h-8 w-8" /></span>
        <h2 className={`${learn.display} mt-2 text-[26px]`}>{t.celebrateTitle}</h2>
        <p className="mt-1 text-[15px] text-mint-ink">{fill(t.celebrateText, { xp: XP_LESSON_DONE })}</p>
        {next ? (
          <Link href={`/${lang}/app/lessons/${next.id}`} className="mx-auto mt-5 flex max-w-sm items-center gap-3 rounded-2xl bg-white p-3 text-start shadow-sm ring-1 ring-mint hover:bg-rose-50/40">
            {/* eslint-disable-next-line @next/next/no-img-element -- local SVG sticker */}
            <img src={stickerSrc("open-book")} alt="" width={36} height={36} />
            <span className="min-w-0 flex-1">
              <span className="block text-[12px] uppercase tracking-[0.1em] text-subtle">{t.upNext}</span>
              <span className="block truncate font-semibold text-ink">{lessonTitle(next, lang)}</span>
            </span>
            <Icon name="arrow" className="size-5 text-rose-700 rtl:-scale-x-100" />
          </Link>
        ) : (
          <p className="mt-4 text-[14.5px] font-medium text-mint-ink">{t.finishedLevel}</p>
        )}
      </div>
    </section>
  );
}
