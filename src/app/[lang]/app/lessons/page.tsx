import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import base from "@/components/sections/how-it-works/how.module.css";
import { AccessScreen } from "@/components/student/access-screen";
import { isLocale, type Locale } from "@/i18n/config";
import { STUDENT_COPY } from "@/i18n/app/student-copy";
import { getWhatsappNumber } from "@/lib/settings";
import { lessonTitle, listLessons, requireStudent } from "@/lib/student/queries";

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
  const copy = STUDENT_COPY[lang].lessons;
  const lessons = await listLessons(ctx.userId, ctx.profile.level);

  return (
    <div className={`${base.root} mx-auto max-w-2xl py-6`}>
      <h1 className={`${base.display} text-[28px] md:text-[34px]`}>
        {copy.title} <span dir="ltr">{ctx.profile.level}</span>
      </h1>
      {lessons.length === 0 ? (
        <p className="mt-6 text-subtle">{copy.empty}</p>
      ) : (
        <ol className="mt-6 divide-y divide-rose-100 overflow-hidden rounded-3xl bg-white ring-1 ring-rose-100">
          {lessons.map((lesson) => (
            <li key={lesson.id}>
              <Link href={`/${lang}/app/lessons/${lesson.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-rose-50/50">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[14px] font-semibold tabular-nums ${
                    lesson.done ? "bg-mint text-mint-ink" : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {lesson.done ? "✓" : lesson.sort}
                </span>
                <span className="flex-1 font-medium text-ink">{lessonTitle(lesson, lang)}</span>
                {lesson.done ? <span className="text-[12.5px] text-mint-ink">{copy.done}</span> : null}
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
