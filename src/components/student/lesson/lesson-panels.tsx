import type { Locale } from "@/i18n/config";
import type { StudentCopy } from "@/i18n/app/student-copy";
import type { SignedFile } from "@/lib/content/media";
import type { VocabItem } from "@/lib/content/types";
import { saveLessonNote } from "@/lib/student/actions";
import { stickerSrc } from "@/config/avatars";
import { BUTTON_SMALL } from "@/components/ui/styles";
import { VocabSpeak } from "./vocab-speak";
import styles from "./lesson.module.css";

// Contents of the tabs under the video: vocabulary cards, summary and private notes.
// (The exercises tab reuses the practice panel.)

const POP_STEP_MS = 50;
const POP_START_MS = 120;
const MAX_STAGGERED = 12;

function Sticker({ name, size }: { name: string; size: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- local SVG sticker
  return <img src={stickerSrc(name)} alt="" width={size} height={size} />;
}

function Empty({ sticker, text }: { sticker: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-8 text-center">
      <Sticker name={sticker} size={52} />
      <p className="max-w-sm text-[14.5px] text-muted">{text}</p>
    </div>
  );
}

export function VocabGrid({ vocab, empty, listen }: { vocab: readonly VocabItem[]; empty: string; listen: string }) {
  if (vocab.length === 0) return <Empty sticker="memo" text={empty} />;
  return (
    <ul className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
      {vocab.map((v, i) => (
        <li
          key={`${v.es}-${i}`}
          className={`${styles.pop} flex items-center gap-2.5 rounded-2xl bg-white/80 px-3.5 py-3 ring-1 ring-black/[0.05] transition-transform hover:-rotate-2 hover:scale-[1.03] motion-reduce:transition-none motion-reduce:hover:transform-none`}
          style={{ animationDelay: `${POP_START_MS + Math.min(i, MAX_STAGGERED) * POP_STEP_MS}ms` }}
        >
          <div className="min-w-0 flex-1">
            <p className="text-start text-[15px] font-bold text-ink"><bdi lang="es" dir="ltr">{v.es}</bdi></p>
            <p className="text-start text-[13.5px] text-muted"><bdi lang="ar" dir="rtl">{v.ar}</bdi></p>
            {v.note ? <p className="mt-0.5 text-[12px] text-subtle">{v.note}</p> : null}
          </div>
          <VocabSpeak text={v.es} label={listen} />
        </li>
      ))}
    </ul>
  );
}

interface SummaryPanelProps {
  lang: Locale;
  text: string;
  files: readonly SignedFile[];
  t: StudentCopy["lessons"];
}

export function SummaryPanel({ lang, text, files, t }: SummaryPanelProps) {
  const pdfs = files.filter((f) => f.kind === "pdf");
  const audios = files.filter((f) => f.kind === "audio");
  const images = files.filter((f) => f.kind === "image");
  return (
    <div className="space-y-4">
      {text ? (
        <article className="text-[16px] leading-[1.9] text-ink" dir={lang === "ar" ? "rtl" : "ltr"}>
          {text.split(/\n{2,}/).map((para, i) => (
            <p key={i} className="mb-4 whitespace-pre-line last:mb-0" dir="auto">{para}</p>
          ))}
        </article>
      ) : null}
      {pdfs.length ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {pdfs.map((f) => (
            <li key={f.id}>
              <a href={f.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-2xl bg-white/80 p-3 ring-1 ring-black/[0.05] transition hover:bg-white">
                <Sticker name="memo" size={32} />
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
        <div key={f.id} className="rounded-2xl bg-white/80 p-3 ring-1 ring-black/[0.05]">
          <p className="mb-2 flex items-center gap-2 text-[13.5px] font-medium text-ink"><Sticker name="headphone" size={22} /><span dir="ltr">{f.name}</span></p>
          <audio src={f.url} controls preload="none" className="w-full" />
        </div>
      ))}
      {images.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {images.map((f) => (
            // eslint-disable-next-line @next/next/no-img-element -- signed, short-lived private URL
            <img key={f.id} src={f.url} alt={f.name} loading="lazy" className="w-full rounded-2xl ring-1 ring-black/[0.05]" />
          ))}
        </div>
      ) : null}
    </div>
  );
}

interface NotesPanelProps {
  lang: Locale;
  lessonId: string;
  note: string;
  saved: boolean;
  t: StudentCopy["lessons"];
}

export function NotesPanel({ lang, lessonId, note, saved, t }: NotesPanelProps) {
  return (
    <form action={saveLessonNote}>
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="lessonId" value={lessonId} />
      <p className="text-[13px] text-subtle">{t.notesHint}</p>
      {saved ? <p role="status" className="mt-2 text-[13px] text-mint-ink">{t.notesSaved}</p> : null}
      <textarea
        name="body"
        defaultValue={note}
        maxLength={4000}
        rows={7}
        placeholder={t.notesPlaceholder}
        aria-label={t.tabs.notes}
        className="mt-3 block w-full rounded-2xl bg-white/80 p-4 text-[15px] leading-relaxed text-ink ring-1 ring-black/[0.06] outline-none focus:ring-2 focus:ring-rose-300"
      />
      <button type="submit" className={`${BUTTON_SMALL} mt-3`}>{t.saveNotes}</button>
    </form>
  );
}

