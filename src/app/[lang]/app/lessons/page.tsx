import { Suspense } from "react";
import { notFound } from "next/navigation";
import { fill, LevelPath } from "@/components/student/learn/dashboard-cards";
import styles from "@/components/student/learn/learn.module.css";
import { AccessScreen } from "@/components/student/access-screen";
import { isLocale, type Locale } from "@/i18n/config";
import { STUDENT_COPY } from "@/i18n/app/student-copy";
import { getWhatsappNumber } from "@/lib/settings";
import { listLessons, nextLesson, requireStudent } from "@/lib/student/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function LessonsPage({ params }: PageProps<"/[lang]/app/lessons">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={null}>
      <Lessons lang={lang} />
    </Suspense>
  );
}

async function Lessons({ lang }: { lang: Locale }) {
  const { ctx, access } = await requireStudent(lang);
  if (access.status !== "active") {
    return <AccessScreen lang={lang} name={ctx.profile.full_name} access={access} whatsappNumber={await getWhatsappNumber()} />;
  }
  const copy = STUDENT_COPY[lang];
  const lessons = await listLessons(ctx.userId, ctx.profile.level);
  const next = nextLesson(lessons);
  const done = lessons.filter((l) => l.done).length;

  return (
    <div className="mx-auto max-w-xl py-4">
      <header className={`${styles.hero} rounded-[32px] p-6 ring-1 ring-rose-100`}>
        <h1 className={`${styles.display} text-[28px] md:text-[34px]`}>
          {copy.lessons.title} <span dir="ltr">{ctx.profile.level}</span>
        </h1>
        <p className="mt-2 text-[14px] text-muted">{fill(copy.lessons.progressOf, { done, total: lessons.length })}</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuemin={0} aria-valuemax={lessons.length} aria-valuenow={done}>
          <div className="h-full rounded-full bg-rose-500" style={{ width: `${lessons.length ? (done / lessons.length) * 100 : 0}%` }} />
        </div>
      </header>
      {lessons.length === 0 ? (
        <p className="mt-6 text-subtle">{copy.lessons.empty}</p>
      ) : (
        <div className="mt-6">
          <LevelPath
            lang={lang}
            lessons={lessons}
            next={next}
            labels={{ current: copy.lessons.current, done: copy.lessons.done, locked: copy.lessons.locked }}
          />
        </div>
      )}
    </div>
  );
}
