import Link from "next/link";
import { notFound } from "next/navigation";
import { PasswordField } from "@/components/admin/password-field";
import { FormContext, PageHeader, SectionTitle } from "@/components/admin/ui";
import { BUTTON_PRIMARY, CARD, SELECT } from "@/components/ui/styles";
import { isLocale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { createAccount } from "@/lib/admin/actions";
import { listPeople } from "@/lib/admin/queries";
import { LEVEL_CODES, PLANS } from "@/lib/auth/types";
import { toDateInput } from "@/lib/format";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function NewAccountPage({ params, searchParams }: PageProps<"/[lang]/admin/users/new">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = ADMIN_COPY[lang];
  const { status, role } = await searchParams;
  const teachers = (await listPeople(lang)).filter((p) => p.role === "teacher");
  const errorText = status === "exists" ? copy.users.emailExists : status === "error" ? copy.common.error : null;

  return (
    <>
      <Link href={`/${lang}/admin/users`} className="text-[13.5px] text-rose-700 hover:underline"><span aria-hidden="true" className="inline-block rtl:rotate-180">←</span> {copy.common.back}</Link>
      <PageHeader title={copy.users.newTitle} />
      {errorText ? <p role="alert" className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-[14px] text-rose-800 ring-1 ring-rose-200">{errorText}</p> : null}
      <p className="-mt-2 mb-5 max-w-2xl text-[14px] text-muted">{copy.users.newHint}</p>

      <form action={createAccount} className={`${CARD} grid max-w-2xl gap-4`}>
        <FormContext lang={lang} back={`/${lang}/admin/users/new`} />
        <label className="text-[13px] text-muted">
          {copy.common.name}
          <input name="fullName" required maxLength={120} className={`${SELECT} mt-1.5`} />
        </label>
        <label className="text-[13px] text-muted">
          {copy.common.email}
          <input name="email" type="email" required dir="ltr" autoComplete="off" className={`${SELECT} mt-1.5`} />
        </label>
        <PasswordField
          label={copy.users.password}
          hint={copy.users.passwordHint}
          generateLabel={copy.users.generate}
          copyLabel={copy.users.copy}
          copiedLabel={copy.users.copied}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-[13px] text-muted">
            {copy.common.role}
            <select name="role" defaultValue={role === "teacher" ? "teacher" : "student"} className={`${SELECT} mt-1.5`}>
              <option value="student">{copy.common.roles.student}</option>
              <option value="teacher">{copy.common.roles.teacher}</option>
            </select>
          </label>
          <label className="text-[13px] text-muted">
            {copy.common.level}
            <select name="level" defaultValue="A1" className={`${SELECT} mt-1.5`} dir="ltr">
              {LEVEL_CODES.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </label>
          <label className="text-[13px] text-muted">
            {copy.common.teacher}
            <select name="teacherId" defaultValue={teachers.length === 1 ? teachers[0].id : ""} className={`${SELECT} mt-1.5`}>
              <option value="">{copy.users.noTeacher}</option>
              {teachers.map((t) => <option key={t.id} value={t.id}>{t.full_name || t.email}</option>)}
            </select>
          </label>
        </div>

        <fieldset className="border-t border-rose-100 pt-4">
          <SectionTitle>{copy.users.planOptional}</SectionTitle>
          <p className="-mt-1 mb-3 text-[12.5px] text-subtle">{copy.users.planRequired}</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-[13px] text-muted">
              {copy.common.plan}
              <select name="plan" defaultValue="basic" className={`${SELECT} mt-1.5`}>
                {PLANS.map((p) => <option key={p} value={p}>{copy.common.plans[p]}</option>)}
              </select>
            </label>
            <label className="text-[13px] text-muted">
              {copy.users.startDate}
              <input type="date" name="startsAt" defaultValue={toDateInput(new Date())} className={`${SELECT} mt-1.5`} />
            </label>
            <label className="text-[13px] text-muted">
              {copy.users.months}
              <input type="number" name="months" min={1} max={12} defaultValue={1} className={`${SELECT} mt-1.5`} />
            </label>
          </div>
        </fieldset>

        <div>
          <button type="submit" className={BUTTON_PRIMARY}>{copy.users.create}</button>
        </div>
      </form>
    </>
  );
}
