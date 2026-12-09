import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { AccessScreen } from "@/components/student/access-screen";
import { Confetti } from "@/components/student/learn/magic";
import { Icon } from "@/components/app-shell/icons";
import { fill } from "@/components/student/learn/dashboard-cards";
import styles from "@/components/student/learn/learn.module.css";
import { SpeakButton } from "@/components/student/learn/speak-button";
import { PracticePanel } from "@/components/practice/practice-panel";
import { availableGames } from "@/lib/practice/build";
import { SpeechProvider } from "@/lib/practice/speech";
import { audioKey, type AudioMap } from "@/lib/content/audio";
import { BUTTON_GHOST, BUTTON_PRIMARY, BUTTON_SMALL } from "@/components/ui/styles";
import { stickerSrc } from "@/config/avatars";
import { isLocale, type Locale } from "@/i18n/config";
import { STUDENT_COPY, type StudentCopy } from "@/i18n/app/student-copy";
import { getWhatsappNumber } from "@/lib/settings";
import { saveLessonNote, setLessonDone } from "@/lib/student/actions";
import { recordActivity, XP_LESSON_DONE } from "@/lib/student/engagement";
import { getSignedLessonFiles, videoEmbed, type SignedFile } from "@/lib/content/media";
import { getLessonNote, lessonLevel, lessonTitle, listLessons, requireStudent, reviewableLevels, type LessonRow } from "@/lib/student/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TABS = ["video", "reading", "vocab", "practice", "notes"] as const;
type Tab = (typeof TABS)[number];

export default async function LessonPage({ params, searchParams }: PageProps<"/[lang]/app/lessons/[id]">) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const query = await searchParams;
  const tab = TABS.find((t) => t === query.tab) ?? "video";
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Lesson lang={lang} id={id} tab={tab} done={query.done === "1"} status={typeof query.status === "string" ? query.status : undefined} />
    </Suspense>
  );
}

function Sticker({ name, size, className = "" }: { name: string; size: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- local SVG sticker
  return <img src={stickerSrc(name)} alt="" width={size} height={size} className={`${styles.sticker} ${className}`} />;
}

interface LessonProps {
  lang: Locale;
  id: string;
  tab: Tab;
  done: boolean;
  status?: string;
}

async function Lesson({ lang, id, tab, done: justDone, status }: LessonProps) {
  const { ctx, access } = await requireStudent(lang);
  if (access.status !== "active") {
    return <AccessScreen lang={lang} name={ctx.profile.full_name} access={access} whatsappNumber={await getWhatsappNumber()} />;
  }
  const copy = STUDENT_COPY[lang];
  const t = copy.lessons;
  const level = UUID_RE.test(id) ? await lessonLevel(id) : null;
  if (!level || !reviewableLevels(ctx.profile.level).includes(level)) notFound();
  const [lessons, note, files] = await Promise.all([
    listLessons(ctx.userId, level),
    getLessonNote(ctx.userId, id),
    UUID_RE.test(id) ? getSignedLessonFiles(id) : Promise.resolve([]),
  ]);
  const index = lessons.findIndex((l) => l.id === id);
  if (index === -1) notFound();
  await recordActivity(0);

  const lesson = lessons[index];
  const prev = lessons[index - 1];
  const next = lessons[index + 1];
  const doneCount = lessons.filter((l) => l.done).length;
  const base = `/${lang}/app/lessons/${lesson.id}`;
  const description = lesson.description[lang] || lesson.description.es;
  const reading = lesson.body[lang] || lesson.body.es || "";
  // Audios named after a vocabulary word are that word's pronunciation, not reading material.
  const vocabKeys = new Set(lesson.vocab.map((v) => audioKey(v.es)));
  const wordFiles = files.filter((f) => f.kind === "audio" && vocabKeys.has(audioKey(f.name)));
  const wordAudio: AudioMap = Object.fromEntries(wordFiles.map((f) => [audioKey(f.name), f.url]));
  const readingFiles = files.filter((f) => f.kind !== "video" && !wordFiles.includes(f));
  const hasReading = !!reading || readingFiles.length > 0;
  const tabs = TABS.filter((k) => k !== "reading" || hasReading);

  return (
    <SpeechProvider audio={wordAudio}>
    <div className="mx-auto max-w-6xl py-2">
      <nav aria-label="breadcrumb" className="text-[13px] text-subtle">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href={`/${lang}/app`} className="hover:text-rose-700 hover:underline">{t.home}</Link></li>
          <li aria-hidden="true" className="rtl:-scale-x-100">›</li>
          <li><Link href={lesson.level === ctx.profile.level ? `/${lang}/app/lessons` : `/${lang}/app/lessons?level=${lesson.level}`} className="hover:text-rose-700 hover:underline">{t.title} <span dir="ltr">{lesson.level}</span></Link></li>
          <li aria-hidden="true" className="rtl:-scale-x-100">›</li>
          <li aria-current="page" className="text-muted">{fill(copy.home.lessonN, { n: lesson.sort })}</li>
        </ol>
      </nav>

      <div className="mt-3 grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="min-w-0">
          <header>
            <h1 className={`${styles.display} text-[28px] md:text-[36px]`}>{lessonTitle(lesson, lang)}</h1>
            {description ? <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">{description}</p> : null}
            <div className="mt-4 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-rose-100" role="progressbar" aria-valuemin={0} aria-valuemax={lessons.length} aria-valuenow={doneCount}>
                <div className="h-full rounded-full bg-rose-500" style={{ width: `${lessons.length ? (doneCount / lessons.length) * 100 : 0}%` }} />
              </div>
              <span className="shrink-0 text-[12.5px] text-subtle tabular-nums">{fill(t.progressOf, { done: doneCount, total: lessons.length })}</span>
            </div>
          </header>

          {justDone && lesson.done ? <Celebration lang={lang} t={t} next={next} /> : null}
          {status === "error" ? (
            <p role="alert" className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-[14px] text-rose-800 ring-1 ring-rose-200">{t.error}</p>
          ) : null}

          <div role="tablist" aria-label={lessonTitle(lesson, lang)} className="mt-6 flex gap-1 overflow-x-auto rounded-full bg-white p-1 ring-1 ring-rose-100 [scrollbar-width:none]">
            {tabs.map((key) => (
              <Link
                key={key}
                role="tab"
                aria-selected={tab === key}
                href={key === "video" ? base : `${base}?tab=${key}`}
                scroll={false}
                className={`flex-1 whitespace-nowrap rounded-full px-3 py-2 text-center text-[13.5px] font-medium transition ${
                  tab === key ? "bg-rose-900 text-white" : "text-muted hover:bg-rose-50"
                }`}
              >
                {t.tabs[key]}
                {key === "vocab" && lesson.vocab.length ? <span className="ms-1 text-[12px] opacity-70">{lesson.vocab.length}</span> : null}
              </Link>
            ))}
          </div>

          <div role="tabpanel" className="mt-4">
            {tab === "video" ? <VideoPanel lesson={lesson} t={t} files={files} /> : null}
            {tab === "reading" ? <ReadingPanel lang={lang} text={reading} files={readingFiles} t={t} /> : null}
            {tab === "vocab" ? <VocabPanel lesson={lesson} t={t} listen={copy.home.listen} /> : null}
            {tab === "practice" ? <PracticePanel lang={lang} lessonId={lesson.id} games={availableGames(lesson.vocab, lesson.exercises)} hasRecordings={wordFiles.length > 0} /> : null}
            {tab === "notes" ? (
              <form action={saveLessonNote} className="rounded-[28px] bg-white p-5 ring-1 ring-rose-100">
                <input type="hidden" name="lang" value={lang} />
                <input type="hidden" name="lessonId" value={lesson.id} />
                <p className="text-[13px] text-subtle">{t.notesHint}</p>
                {status === "notes" ? <p role="status" className="mt-2 text-[13px] text-mint-ink">{t.notesSaved}</p> : null}
                <textarea
                  name="body"
                  defaultValue={note}
                  maxLength={4000}
                  rows={8}
                  placeholder={t.notesPlaceholder}
                  className="mt-3 block w-full rounded-2xl bg-rose-50/50 p-4 text-[15px] leading-relaxed text-ink ring-1 ring-rose-100 outline-none focus:ring-2 focus:ring-rose-300"
                />
                <button type="submit" className={`${BUTTON_SMALL} mt-3`}>{t.saveNotes}</button>
              </form>
            ) : null}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <form action={setLessonDone}>
              <input type="hidden" name="lang" value={lang} />
              <input type="hidden" name="lessonId" value={lesson.id} />
              <input type="hidden" name="done" value={lesson.done ? "false" : "true"} />
              <button type="submit" className={lesson.done ? BUTTON_GHOST : `${BUTTON_PRIMARY} gap-2`}>
                {lesson.done ? t.markUndone : <>✓ {t.markDone}</>}
              </button>
            </form>
          </div>

          <nav className="mt-8 grid gap-3 sm:grid-cols-2" aria-label={t.title}>
            {prev ? <NavCard lang={lang} lesson={prev} label={t.prev} dir="prev" /> : <span />}
            {next ? <NavCard lang={lang} lesson={next} label={t.next} dir="next" /> : null}
          </nav>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-6 rounded-[28px] bg-white p-4 ring-1 ring-rose-100">
            <p className="px-2 text-[13px] font-semibold text-rose-900">{t.title} <span dir="ltr">{lesson.level}</span></p>
            <ol className="mt-3 max-h-[70vh] space-y-1 overflow-y-auto">
              {lessons.map((l) => (
                <li key={l.id}>
                  <Link
                    href={`/${lang}/app/lessons/${l.id}`}
                    aria-current={l.id === lesson.id ? "page" : undefined}
                    className={`flex items-center gap-2.5 rounded-2xl px-2 py-2 text-[13.5px] ${l.id === lesson.id ? "bg-rose-50 font-semibold text-rose-900" : "text-muted hover:bg-rose-50/60"}`}
                  >
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${l.done ? "bg-mint text-mint-ink" : "bg-rose-50 text-rose-700"}`}>
                      {l.done ? "✓" : l.sort}
                    </span>
                    <span className="truncate">{lessonTitle(l, lang)}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
    </SpeechProvider>
  );
}

function Celebration({ lang, t, next }: { lang: Locale; t: StudentCopy["lessons"]; next?: LessonRow }) {
  return (
    <section className="relative mt-5 overflow-hidden rounded-[28px] bg-mint p-6 text-center ring-1 ring-mint" role="status">
      <Confetti />
      <div className={`${styles.pop} relative`}>
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-white text-mint-ink shadow-sm"><Icon name="check" className="h-8 w-8" /></span>
        <h2 className={`${styles.display} mt-2 text-[26px]`}>{t.celebrateTitle}</h2>
        <p className="mt-1 text-[15px] text-mint-ink">{fill(t.celebrateText, { xp: XP_LESSON_DONE })}</p>
        {next ? (
          <Link href={`/${lang}/app/lessons/${next.id}`} className="mx-auto mt-5 flex max-w-sm items-center gap-3 rounded-2xl bg-white p-3 text-start shadow-sm ring-1 ring-mint hover:bg-rose-50/40">
            <Sticker name="open-book" size={36} />
            <span className="min-w-0 flex-1">
              <span className="block text-[12px] uppercase tracking-[0.1em] text-subtle">{t.upNext}</span>
              <span className="block truncate font-semibold text-ink">{lessonTitle(next, lang)}</span>
            </span>
            <span className="text-rose-700 rtl:-scale-x-100" aria-hidden="true">→</span>
          </Link>
        ) : (
          <p className="mt-4 text-[14.5px] font-medium text-mint-ink">{t.finishedLevel}</p>
        )}
      </div>
    </section>
  );
}

function VideoPanel({ lesson, t, files }: { lesson: LessonRow; t: StudentCopy["lessons"]; files: SignedFile[] }) {
  const uploaded = files.find((f) => f.kind === "video");
  const source =
    lesson.video_kind === "upload" && uploaded
      ? ({ kind: "video", src: uploaded.url } as const)
      : lesson.video_kind === "url" && lesson.video_url
        ? videoEmbed(lesson.video_url)
        : null;
  if (source) {
    return (
      <div className="overflow-hidden rounded-[28px] bg-black ring-1 ring-rose-100">
        {source.kind === "iframe" ? (
          <iframe
            src={source.src}
            title={t.tabs.video}
            className="aspect-video w-full"
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <video src={source.src} controls controlsList="nodownload" playsInline preload="metadata" className="aspect-video w-full" />
        )}
      </div>
    );
  }
  return (
    <div className={`${styles.hero} flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-[28px] px-6 text-center ring-1 ring-rose-100`}>
      <Sticker name="clapper-board" size={72} className={styles.float} />
      <p className="max-w-sm text-[15px] text-rose-900">{t.videoSoon}</p>
    </div>
  );
}

function ReadingPanel({ lang, text, files, t }: { lang: Locale; text: string; files: SignedFile[]; t: StudentCopy["lessons"] }) {
  const pdfs = files.filter((f) => f.kind === "pdf");
  const audios = files.filter((f) => f.kind === "audio");
  const images = files.filter((f) => f.kind === "image");
  return (
    <div className="space-y-4">
      {pdfs.length ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {pdfs.map((f) => (
            <li key={f.id}>
              <a href={f.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-rose-100 hover:bg-rose-50/50">
                <Sticker name="memo" size={34} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-ink" dir="ltr">{f.name}</span>
                  <span className="block text-[12.5px] text-subtle">{t.openPdf}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      {audios.map((f) => (
        <div key={f.id} className="rounded-2xl bg-white p-3.5 ring-1 ring-rose-100">
          <p className="mb-2 flex items-center gap-2 text-[13.5px] font-medium text-ink"><Sticker name="headphone" size={24} /><span dir="ltr">{f.name}</span></p>
          <audio src={f.url} controls preload="none" className="w-full" />
        </div>
      ))}
      {text ? (
        <article className="rounded-[28px] bg-white p-5 text-[16px] leading-[1.9] text-ink ring-1 ring-rose-100 md:p-7" dir={lang === "ar" ? "rtl" : "ltr"}>
          {text.split(/\n{2,}/).map((para, i) => (
            <p key={i} className="mb-4 whitespace-pre-line last:mb-0" dir="auto">{para}</p>
          ))}
        </article>
      ) : null}
      {images.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {images.map((f) => (
            // eslint-disable-next-line @next/next/no-img-element -- signed, short-lived private URL
            <img key={f.id} src={f.url} alt={f.name} loading="lazy" className="w-full rounded-2xl ring-1 ring-rose-100" />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function VocabPanel({ lesson, t, listen }: { lesson: LessonRow; t: StudentCopy["lessons"]; listen: string }) {
  if (lesson.vocab.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-[28px] bg-white px-6 py-10 text-center ring-1 ring-rose-100">
        <Sticker name="memo" size={56} />
        <p className="text-[15px] text-muted">{t.vocabEmpty}</p>
      </div>
    );
  }
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {lesson.vocab.map((v, i) => (
        <li key={i} className="flex items-center gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-rose-100">
          <SpeakButton text={v.es} label={listen} />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-ink" lang="es" dir="ltr">{v.es}</p>
            <p className="text-[15px] text-muted" lang="ar" dir="rtl">{v.ar}</p>
            {v.note ? <p className="mt-0.5 text-[12.5px] text-subtle">{v.note}</p> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

function NavCard({ lang, lesson, label, dir }: { lang: Locale; lesson: LessonRow; label: string; dir: "prev" | "next" }) {
  return (
    <Link
      href={`/${lang}/app/lessons/${lesson.id}`}
      className={`flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-rose-100 hover:bg-rose-50/50 ${dir === "next" ? "sm:col-start-2 sm:flex-row-reverse sm:text-end" : ""}`}
    >
      <span className="text-rose-700 rtl:-scale-x-100" aria-hidden="true">{dir === "next" ? "→" : "←"}</span>
      <span className="min-w-0">
        <span className="block text-[12px] text-subtle">{label}</span>
        <span className="block truncate font-medium text-ink">{lessonTitle(lesson, lang)}</span>
      </span>
    </Link>
  );
}
