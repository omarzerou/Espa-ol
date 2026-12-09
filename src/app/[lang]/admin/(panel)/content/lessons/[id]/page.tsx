import Link from "next/link";
import { notFound } from "next/navigation";
import { Bilingual } from "@/components/admin/content/bilingual";
import { Uploader } from "@/components/admin/content/uploader";
import { Badge, FormContext, PageHeader, StatusBanner } from "@/components/admin/ui";
import { BUTTON_DANGER, BUTTON_SMALL, CARD, FIELD, SELECT } from "@/components/ui/styles";
import { isLocale } from "@/i18n/config";
import { CONTENT_COPY } from "@/i18n/app/content-copy";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { deleteFile, deleteLesson, saveLessonBody, saveLessonExercises, saveLessonMeta, saveLessonVideo, saveLessonVocab } from "@/lib/content/actions";
import { getLessonAdmin } from "@/lib/content/admin-queries";
import { audioKey } from "@/lib/content/audio";
import { exercisesToText, vocabToText } from "@/lib/content/format";
import type { LessonFile, VocabItem } from "@/lib/content/types";
import { formatBytes } from "@/lib/content/media";
import { pick } from "@/lib/content/types";
import { formatDateTime } from "@/lib/format";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

const TEXTAREA = `${FIELD} h-auto py-3 font-mono text-[13.5px] leading-relaxed`;

export default async function LessonEditorPage({ params, searchParams }: PageProps<"/[lang]/admin/content/lessons/[id]">) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const { status } = await searchParams;
  const copy = CONTENT_COPY[lang];
  const plans = ADMIN_COPY[lang].common.plans;
  const data = await getLessonAdmin(lang, id);
  if (!data) notFound();
  const { lesson, units, files } = data;
  const back = `/${lang}/admin/content/lessons/${lesson.id}`;
  const labels = { ar: copy.arabic, es: copy.spanish };
  const ex = exercisesToText(lesson.exercises);
  const hidden = (
    <>
      <FormContext lang={lang} back={back} />
      <input type="hidden" name="id" value={lesson.id} />
    </>
  );

  return (
    <>
      <Link href={`/${lang}/admin/content/${lesson.level}`} className="text-[13.5px] text-rose-700 hover:underline"><span aria-hidden="true" className="inline-block rtl:rotate-180">←</span> {copy.title} · {lesson.level}</Link>
      <PageHeader title={pick(lesson.title, lang) || copy.editor}>
        <span className="flex flex-wrap items-center gap-2">
          <Badge tone={lesson.published ? "mint" : "gray"}>{lesson.published ? copy.live : copy.draft}</Badge>
          <Badge tone={lesson.min_plan === "pro" ? "peach" : "rose"}>{lesson.min_plan === "pro" ? copy.proOnly : copy.forAll}</Badge>
        </span>
      </PageHeader>
      <p className="-mt-3 mb-4 text-[12.5px] text-subtle">{copy.updated}: {formatDateTime(lesson.updated_at, lang)}</p>
      <StatusBanner lang={lang} status={status} />

      <nav className="mb-4 flex flex-wrap gap-2 text-[13px]">
        {[["meta", copy.meta], ["video", copy.video], ["files", copy.files], ["reading", copy.reading], ["vocab", copy.vocab], ["exercises", copy.exercises]].map(([anchor, label]) => (
          <a key={anchor} href={`#${anchor}`} className="rounded-full bg-white px-3 py-1.5 text-muted ring-1 ring-rose-100 hover:text-rose-800">{label}</a>
        ))}
      </nav>

      <div className="space-y-4">
        <form id="meta" action={saveLessonMeta} className={`${CARD} scroll-mt-20 space-y-4`}>
          <h2 className="text-[16px] font-semibold text-rose-900">{copy.meta}</h2>
          {hidden}
          <Bilingual name="title" label={copy.lessonTitle} value={lesson.title} labels={labels} required />
          <Bilingual name="description" label={copy.description} value={lesson.description} labels={labels} multiline rows={2} maxLength={2000} />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-[13px] text-muted">
              {copy.unit}
              <select name="unitId" defaultValue={lesson.unit_id ?? ""} className={`${SELECT} mt-1.5`}>
                <option value="">{copy.noUnit}</option>
                {units.map((u) => <option key={u.id} value={u.id}>{pick(u.title, lang)}</option>)}
              </select>
            </label>
            <label className="block text-[13px] text-muted">
              {copy.minPlan}
              <select name="minPlan" defaultValue={lesson.min_plan} className={`${SELECT} mt-1.5`}>
                <option value="basic">{copy.forAll}</option>
                <option value="pro">{copy.proOnly} ({plans.pro})</option>
              </select>
            </label>
          </div>
          <label className="flex items-center gap-2 text-[14px] text-ink">
            <input type="checkbox" name="published" defaultChecked={lesson.published} className="h-4 w-4 accent-rose-700" />
            {copy.publishedLabel}
          </label>
          <button type="submit" className={BUTTON_SMALL}>{copy.save}</button>
        </form>

        <form id="video" action={saveLessonVideo} className={`${CARD} scroll-mt-20 space-y-3`}>
          <h2 className="text-[16px] font-semibold text-rose-900">{copy.video}</h2>
          {hidden}
          <div className="flex flex-wrap gap-2">
            {(["none", "upload", "url"] as const).map((k) => (
              <label key={k} className="cursor-pointer rounded-full px-3.5 py-1.5 text-[13.5px] ring-1 ring-rose-200 has-[:checked]:bg-rose-900 has-[:checked]:text-white has-[:checked]:ring-rose-900">
                <input type="radio" name="videoKind" value={k} defaultChecked={lesson.video_kind === k} className="sr-only" />
                {k === "none" ? copy.videoNone : k === "upload" ? copy.videoUpload : copy.videoUrl}
              </label>
            ))}
          </div>
          <input type="url" name="videoUrl" defaultValue={lesson.video_url ?? ""} placeholder="https://…" dir="ltr" className={FIELD} />
          <p className="text-[12.5px] text-subtle">{copy.videoUrlHint}</p>
          <button type="submit" className={BUTTON_SMALL}>{copy.save}</button>
        </form>

        <section id="files" className={`${CARD} scroll-mt-20 space-y-3`}>
          <h2 className="text-[16px] font-semibold text-rose-900">{copy.files}</h2>
          <p className="text-[13px] text-muted">{copy.filesIntro}</p>
          <p className="rounded-2xl bg-rose-50/70 px-4 py-3 text-[13px] text-rose-900">🎙️ {copy.wordAudioHint}</p>
          <p className="text-[12.5px] text-subtle">{copy.storageNote}</p>
          <Uploader
            lang={lang}
            lessonId={lesson.id}
            labels={{
              upload: copy.upload,
              uploading: copy.uploading,
              done: copy.uploadDone,
              errorType: copy.uploadErrorType,
              errorSize: copy.uploadErrorSize,
              error: copy.uploadError,
              kinds: copy.kinds,
            }}
          />
          {files.length ? (
            <ul className="divide-y divide-rose-100">
              {files.map((f) => (
                <li key={f.id} className="flex flex-wrap items-center gap-3 py-2.5">
                  <Badge tone="rose">{copy.kinds[f.kind]}</Badge>
                  <span className="min-w-0 flex-1 truncate text-[14px] text-ink" dir="ltr">{f.name}</span>
                  <span className="text-[12.5px] text-subtle">{formatBytes(f.size_bytes)}</span>
                  <form action={deleteFile}>
                    <FormContext lang={lang} back={back} />
                    <input type="hidden" name="fileId" value={f.id} />
                    <button type="submit" className="text-[13px] text-rose-700 hover:underline">{copy.delete}</button>
                  </form>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13.5px] text-subtle">{copy.noFiles}</p>
          )}
        </section>

        <form id="reading" action={saveLessonBody} className={`${CARD} scroll-mt-20 space-y-3`}>
          <h2 className="text-[16px] font-semibold text-rose-900">{copy.reading}</h2>
          <p className="text-[12.5px] text-subtle">{copy.readingHint}</p>
          {hidden}
          <Bilingual name="body" label={copy.reading} value={lesson.body} labels={labels} multiline rows={10} maxLength={20000} />
          <button type="submit" className={BUTTON_SMALL}>{copy.save}</button>
        </form>

        <form id="vocab" action={saveLessonVocab} className={`${CARD} scroll-mt-20 space-y-3`}>
          <h2 className="text-[16px] font-semibold text-rose-900">{copy.vocab} <span className="text-[13px] font-normal text-subtle">({lesson.vocab.length})</span></h2>
          <p className="text-[12.5px] text-subtle">{copy.vocabHint}</p>
          {lesson.vocab.length > 0 ? <WordAudioStatus vocab={lesson.vocab} files={files} labels={{ with: copy.wordsWithAudio, without: copy.wordsWithoutAudio }} /> : null}
          {hidden}
          <textarea name="vocab" rows={10} defaultValue={vocabToText(lesson.vocab)} dir="auto" className={TEXTAREA} placeholder="hola | مرحبا" />
          <button type="submit" className={BUTTON_SMALL}>{copy.save}</button>
        </form>

        <form id="exercises" action={saveLessonExercises} className={`${CARD} scroll-mt-20 space-y-4`}>
          <h2 className="text-[16px] font-semibold text-rose-900">{copy.exercises} <span className="text-[13px] font-normal text-subtle">({lesson.exercises.length})</span></h2>
          <p className="text-[12.5px] text-subtle">{copy.exercisesHint}</p>
          {hidden}
          {([["choose", copy.choose, copy.chooseHint, ex.choose], ["order", copy.order, copy.orderHint, ex.order], ["fill", copy.fill, copy.fillHint, ex.fill]] as const).map(([name, label, hint, value]) => (
            <label key={name} className="block text-[13.5px] font-medium text-muted">
              {label}
              <span className="mt-0.5 block text-[12px] font-normal text-subtle">{hint}</span>
              <textarea name={name} rows={5} defaultValue={value} dir="auto" className={TEXTAREA} />
            </label>
          ))}
          <button type="submit" className={BUTTON_SMALL}>{copy.save}</button>
        </form>

        <form action={deleteLesson} className="rounded-3xl bg-white p-5 ring-1 ring-rose-300 md:p-6">
          <h2 className="text-[16px] font-semibold text-rose-800">{copy.danger}</h2>
          <p className="mt-1 text-[13px] text-muted">{copy.deleteHint}</p>
          {hidden}
          <div className="mt-3 flex flex-wrap gap-2">
            <input name="confirm" required pattern="DELETE" placeholder="DELETE" dir="ltr" className={`${SELECT} w-40`} />
            <button type="submit" className={BUTTON_DANGER}>{copy.deleteLesson}</button>
          </div>
        </form>
      </div>
    </>
  );
}

function WordAudioStatus({ vocab, files, labels }: { vocab: VocabItem[]; files: LessonFile[]; labels: { with: string; without: string } }) {
  const recorded = new Set(files.filter((f) => f.kind === "audio").map((f) => audioKey(f.name)));
  const withAudio = vocab.filter((v) => recorded.has(audioKey(v.es)));
  const without = vocab.filter((v) => !recorded.has(audioKey(v.es)));
  return (
    <div className="grid gap-2 text-[12.5px] sm:grid-cols-2">
      <p className="rounded-xl bg-mint/60 px-3 py-2 text-mint-ink">
        🎙️ {labels.with} ({withAudio.length}){withAudio.length ? ": " : ""}<span dir="ltr">{withAudio.map((v) => v.es).join(", ")}</span>
      </p>
      <p className="rounded-xl bg-surface px-3 py-2 text-muted">
        {labels.without} ({without.length}){without.length ? ": " : ""}<span dir="ltr">{without.map((v) => v.es).join(", ")}</span>
      </p>
    </div>
  );
}
