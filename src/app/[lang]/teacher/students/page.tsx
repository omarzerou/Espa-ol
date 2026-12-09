import { notFound } from "next/navigation";
import { StudentsTable, type StudentWithPhoto } from "@/components/teacher/dashboard";
import { isLocale } from "@/i18n/config";
import { TEACHER_COPY } from "@/i18n/app/teacher-copy";
import { plural } from "@/i18n/plural";
import { signedPhotoUrl } from "@/lib/account/photo";
import { schoolDay } from "@/lib/student/engagement";
import { daysBetween } from "@/lib/teacher/days";
import { listMyStudents, requireTeacher } from "@/lib/teacher/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

// Every student of the teacher ("See all" from the home).
export default async function TeacherStudentsPage({ params }: PageProps<"/[lang]/teacher/students">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = TEACHER_COPY[lang].students;
  const ctx = await requireTeacher(lang);
  const now = new Date();
  const today = schoolDay(now);
  const list = await listMyStudents(ctx, now);
  // RLS already limited these profiles to her own students, so the photos may be signed.
  const students: StudentWithPhoto[] = await Promise.all(list.map(async (s) => ({ ...s, photo: await signedPhotoUrl(s.photo_path) })));

  return (
    <>
      <h1 className="text-[32px] leading-[1.1] font-bold tracking-[-0.04em] md:text-[40px]">{copy.title}</h1>
      <div className="grid grid-cols-12">
        <StudentsTable
          lang={lang}
          title={copy.title}
          badge={students.length > 0 ? plural(lang, students.length, copy.count) : undefined}
          students={students}
          today={today}
          daysSince={(day) => daysBetween(day, today)}
          wide
        />
      </div>
    </>
  );
}
