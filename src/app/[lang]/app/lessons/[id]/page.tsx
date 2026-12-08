import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import base from "@/components/sections/how-it-works/how.module.css";
import { AccessScreen } from "@/components/student/access-screen";
import { BUTTON_GHOST, BUTTON_PRIMARY } from "@/components/ui/styles";
import { isLocale, type Locale } from "@/i18n/config";
import { STUDENT_COPY } from "@/i18n/app/student-copy";
import { getWhatsappNumber } from "@/lib/settings";
import { setLessonDone } from "@/lib/student/actions";
import { lessonTitle, listLessons, requireStudent } from "@/lib/student/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function LessonPage({ params }: PageProps<"/[lang]/app/lessons/[id]">) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={null}>
      <Lesson lang={lang} id={id} />
    </Suspense>
  );
}

async function Lesson({ lang, id }: { lang: Locale; id: string }) {
  const { ctx, access } = await requireStudent(lang);
  if (access.status !== "active") {
    return <AccessScreen lang={lang} name={ctx.profile.full_name} access={access} whatsappNumber={await getWhatsappNumber()} />;
  }
  const copy = STUDENT_COPY[lang].lessons;
  const lessons = await listLessons(ctx.userId, ctx.profile.level);
  const index = lessons.findIndex((l) => l.id === id);
  if (index === -1) notFound();
  const lesson = lessons[index];
  const next = lessons[index + 1];

  return (
    <div className={`${base.root} mx-auto max-w-3xl py-6`}>
      <Link href={`/${lang}/app/lessons`} className="text-[13.5px] text-rose-700 hover:underline">← {copy.back}</Link>
      <h1 className={`${base.display} mt-3 text-[28px] md:text-[34px]`}>{lessonTitle(lesson, lang)}</h1>

      <div className="mt-5 overflow-hidden rounded-3xl bg-white ring-1 ring-rose-100">
        {lesson.video_url ? (
          <video src={lesson.video_url} controls controlsList="nodownload" playsInline className="aspect-video w-full bg-black" />
        ) : (
          <div className="flex aspect-video w-full items-center justify-center bg-rose-50 px-6 text-center text-[15px] text-rose-800">
            {copy.videoSoon}
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <form action={setLessonDone}>
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="lessonId" value={lesson.id} />
          <input type="hidden" name="done" value={lesson.done ? "false" : "true"} />
          <button type="submit" className={lesson.done ? BUTTON_GHOST : BUTTON_PRIMARY}>
            {lesson.done ? copy.markUndone : copy.markDone}
          </button>
        </form>
        {next ? (
          <Link href={`/${lang}/app/lessons/${next.id}`} className={BUTTON_GHOST}>{copy.next} →</Link>
        ) : null}
      </div>
    </div>
  );
}
