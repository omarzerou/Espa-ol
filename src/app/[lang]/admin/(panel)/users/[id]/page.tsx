import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, FormContext, PageHeader, SectionTitle, StatusBanner, AccessBadge } from "@/components/admin/ui";
import { BUTTON_DANGER, BUTTON_GHOST, BUTTON_SMALL, CARD, SELECT } from "@/components/ui/styles";
import { isLocale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { activatePlan, assignTeacher, removePlan, renewPlan, setAccountPassword, setBlocked, updateLevel, updatePhone, updateRole } from "@/lib/admin/actions";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { WhatsappLink } from "@/components/ui/whatsapp-link";
import { PAYMENT_METHODS } from "@/lib/auth/types";
import { PasswordField } from "@/components/admin/password-field";
import { getPerson, listPayments, listPeople } from "@/lib/admin/queries";
import { requireSuperadmin } from "@/lib/auth/dal";
import { LEVEL_CODES } from "@/lib/auth/types";
import { formatDate, toDateInput } from "@/lib/format";
import { PaymentForm } from "@/components/admin/payment-form";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function AdminUserPage({ params, searchParams }: PageProps<"/[lang]/admin/users/[id]">) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const copy = ADMIN_COPY[lang];
  const { status } = await searchParams;
  const ctx = await requireSuperadmin(lang);

  const [person, people, payments] = await Promise.all([getPerson(lang, id), listPeople(lang), listPayments(lang, id)]);
  if (!person) notFound();

  const back = `/${lang}/admin/users/${person.id}`;
  const teachers = people.filter((p) => p.role === "teacher");
  const isSelf = person.id === ctx.userId;
  const isStudent = person.role === "student";
  const isTeacher = person.role === "teacher";
  const nameOf = (p: { full_name: string | null; email: string }) => p.full_name || p.email;
  const myStudents = people.filter((p) => p.role === "student" && p.teacher_id === person.id);
  const otherStudents = people.filter((p) => p.role === "student" && p.teacher_id !== person.id);

  return (
    <>
      <Link href={`/${lang}/admin/users`} className="text-[13.5px] text-rose-700 hover:underline"><span aria-hidden="true" className="inline-block rtl:rotate-180">←</span> {copy.common.back}</Link>
      <PageHeader title={person.full_name || person.email}>
        <span className="flex flex-wrap items-center gap-2">
          <Badge tone="gray">{copy.common.roles[person.role]}</Badge>
          {person.blocked ? <Badge tone="rose">{copy.common.blocked}</Badge> : null}
          {isStudent ? <AccessBadge lang={lang} access={person.access} /> : null}
          <WhatsappLink phone={person.phone} label={copy.users.writeWhatsapp} showLabel />
        </span>
      </PageHeader>
      <StatusBanner lang={lang} status={status} />
      <p className="-mt-3 mb-6 text-[13.5px] text-subtle">
        <span dir="ltr">{person.email}</span> · {copy.users.joined} {formatDate(person.created_at, lang)}
      </p>

      {isTeacher ? (
        <section className={`${CARD} mb-4`}>
          <SectionTitle>{copy.users.teacherStudents} ({myStudents.length})</SectionTitle>
          {myStudents.length === 0 ? (
            <p className="mb-4 text-[13.5px] text-subtle">{copy.users.noTeacherStudents}</p>
          ) : (
            <ul className="mb-4 divide-y divide-rose-100">
              {myStudents.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-2.5">
                  <Link href={`/${lang}/admin/users/${s.id}`} className="min-w-0 flex-1 truncate text-[14px] text-ink hover:underline">
                    {nameOf(s)} <span className="text-[12.5px] text-subtle" dir="ltr">· {s.level}</span>
                  </Link>
                  <AccessBadge lang={lang} access={s.access} />
                  <form action={assignTeacher}>
                    <FormContext lang={lang} back={back} />
                    <input type="hidden" name="userId" value={s.id} />
                    <input type="hidden" name="teacherId" value="" />
                    <button type="submit" className={BUTTON_SMALL}>{copy.users.unassign}</button>
                  </form>
                </li>
              ))}
            </ul>
          )}
          {otherStudents.length > 0 ? (
            <form action={assignTeacher} className="flex items-end gap-2 border-t border-rose-100 pt-4">
              <FormContext lang={lang} back={back} />
              <input type="hidden" name="teacherId" value={person.id} />
              <label className="flex-1 text-[13px] text-muted">
                {copy.users.addStudent}
                <select name="userId" required defaultValue="" className={`${SELECT} mt-1.5`}>
                  <option value="" disabled>{copy.users.pickStudent}</option>
                  {otherStudents.map((s) => {
                    const current = s.teacher_id ? teachers.find((t) => t.id === s.teacher_id) : undefined;
                    return (
                      <option key={s.id} value={s.id}>
                        {nameOf(s)} ({s.level}){current ? ` · ${copy.users.currentTeacher} ${nameOf(current)}` : ""}
                      </option>
                    );
                  })}
                </select>
              </label>
              <button type="submit" className={BUTTON_GHOST}>{copy.common.save}</button>
            </form>
          ) : null}
        </section>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className={CARD}>
          <SectionTitle>{copy.users.profile}</SectionTitle>
          <div className="space-y-4">
            {person.role === "superadmin" ? (
              <p className="text-[13.5px] text-subtle">{copy.users.superadminNote}</p>
            ) : (
              <form action={updateRole} className="flex items-end gap-2">
                <FormContext lang={lang} back={back} />
                <input type="hidden" name="userId" value={person.id} />
                <label className="flex-1 text-[13px] text-muted">
                  {copy.users.changeRole}
                  <select name="role" defaultValue={person.role} className={`${SELECT} mt-1.5`}>
                    <option value="student">{copy.common.roles.student}</option>
                    <option value="teacher">{copy.common.roles.teacher}</option>
                  </select>
                </label>
                <ConfirmButton message={copy.users.confirmRole} className={BUTTON_GHOST}>{copy.common.save}</ConfirmButton>
              </form>
            )}

            <form action={updatePhone} className="flex items-end gap-2">
              <FormContext lang={lang} back={back} />
              <input type="hidden" name="userId" value={person.id} />
              <label className="flex-1 text-[13px] text-muted">
                {copy.users.phone}
                <input name="phone" type="tel" inputMode="tel" dir="ltr" maxLength={20} defaultValue={person.phone ?? ""} className={`${SELECT} mt-1.5`} />
                <span className="mt-1 block text-[12px] text-subtle">{copy.users.phoneHint}</span>
              </label>
              <button type="submit" className={`${BUTTON_GHOST} mb-6`}>{copy.common.save}</button>
            </form>

            {isStudent ? (
              <>
                <form action={assignTeacher} className="flex items-end gap-2">
                  <FormContext lang={lang} back={back} />
                  <input type="hidden" name="userId" value={person.id} />
                  <label className="flex-1 text-[13px] text-muted">
                    {copy.users.assignTeacher}
                    <select name="teacherId" defaultValue={person.teacher_id ?? ""} className={`${SELECT} mt-1.5`}>
                      <option value="">{copy.users.noTeacher}</option>
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>{t.full_name || t.email}</option>
                      ))}
                    </select>
                  </label>
                  <button type="submit" className={BUTTON_GHOST}>{copy.common.save}</button>
                </form>

                <form action={updateLevel} className="flex items-end gap-2">
                  <FormContext lang={lang} back={back} />
                  <input type="hidden" name="userId" value={person.id} />
                  <label className="flex-1 text-[13px] text-muted">
                    {copy.common.level}
                    <select name="level" defaultValue={person.level} className={`${SELECT} mt-1.5`} dir="ltr">
                      {LEVEL_CODES.map((l) => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                  </label>
                  <button type="submit" className={BUTTON_GHOST}>{copy.common.save}</button>
                </form>
              </>
            ) : null}

            {!isSelf && person.role !== "superadmin" ? (
              <form action={setAccountPassword} className="space-y-2 border-t border-rose-100 pt-4">
                <FormContext lang={lang} back={back} />
                <input type="hidden" name="userId" value={person.id} />
                <PasswordField
                  label={copy.users.resetPassword}
                  hint={copy.users.resetHint}
                  generateLabel={copy.users.generate}
                  copyLabel={copy.users.copy}
                  copiedLabel={copy.users.copied}
                />
                <button type="submit" className={BUTTON_GHOST}>{copy.users.setPassword}</button>
              </form>
            ) : null}

            {!isSelf ? (
              <form action={setBlocked} className="border-t border-rose-100 pt-4">
                <FormContext lang={lang} back={back} />
                <input type="hidden" name="userId" value={person.id} />
                <input type="hidden" name="blocked" value={person.blocked ? "false" : "true"} />
                {person.blocked ? (
                  <button type="submit" className={BUTTON_GHOST}>{copy.users.unblock}</button>
                ) : (
                  <ConfirmButton message={copy.users.confirmBlock} className={BUTTON_DANGER}>{copy.users.block}</ConfirmButton>
                )}
                {!person.blocked ? <p className="mt-2 text-[12.5px] text-subtle">{copy.users.blockHint}</p> : null}
              </form>
            ) : null}
          </div>
        </section>

        {isStudent ? (
          <section className={CARD}>
            <SectionTitle>{copy.users.activate}</SectionTitle>
            <form action={activatePlan} className="space-y-3">
              <FormContext lang={lang} back={back} />
              <input type="hidden" name="userId" value={person.id} />
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[13px] text-muted">
                  {copy.users.startDate}
                  <input type="date" name="startsAt" defaultValue={toDateInput(new Date())} required className={`${SELECT} mt-1.5`} />
                </label>
                <label className="text-[13px] text-muted">
                  {copy.users.months}
                  <input type="number" name="months" min={1} max={12} defaultValue={1} required className={`${SELECT} mt-1.5`} />
                </label>
              </div>
              <fieldset className="rounded-2xl bg-rose-50/60 px-4 py-3 text-[13px] text-muted">
                <label className="inline-flex items-center gap-2 text-ink">
                  <input type="checkbox" name="alsoPayment" className="size-4 accent-rose-600" />
                  {copy.users.alsoPayment}
                </label>
                <span className="mt-0.5 block text-[12px] text-subtle">{copy.users.alsoPaymentHint}</span>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <label>
                    {copy.payments.amount}
                    <input type="text" name="amount" inputMode="decimal" dir="ltr" className={`${SELECT} mt-1.5`} />
                  </label>
                  <label>
                    {copy.payments.currency}
                    <select name="currency" defaultValue="MAD" className={`${SELECT} mt-1.5`} dir="ltr">
                      <option>MAD</option>
                      <option>EUR</option>
                      <option>USD</option>
                    </select>
                  </label>
                  <label>
                    {copy.payments.method}
                    <select name="method" defaultValue="bank_transfer" className={`${SELECT} mt-1.5`}>
                      {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{copy.common.methods[m]}</option>)}
                    </select>
                  </label>
                </div>
              </fieldset>
              {/* One click: the button pressed decides the plan. */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button type="submit" name="plan" value="basic" className={BUTTON_SMALL}>{copy.users.activateBasic}</button>
                <button type="submit" name="plan" value="pro" className={BUTTON_SMALL}>{copy.users.activatePro}</button>
              </div>
              <p className="text-[12.5px] text-subtle">{copy.users.changeHint}</p>
            </form>

            {person.access.status === "active" ? (
              <form action={removePlan} className="mt-4 border-t border-rose-100 pt-4">
                <FormContext lang={lang} back={back} />
                <input type="hidden" name="userId" value={person.id} />
                <ConfirmButton message={copy.users.confirmRemovePlan} className={BUTTON_DANGER}>{copy.users.removePlan}</ConfirmButton>
                <p className="mt-2 text-[12.5px] text-subtle">{copy.users.removePlanHint}</p>
              </form>
            ) : null}

            {person.subscriptions.length > 0 ? (
              <form action={renewPlan} className="mt-4 border-t border-rose-100 pt-4">
                <FormContext lang={lang} back={back} />
                <input type="hidden" name="userId" value={person.id} />
                <button type="submit" className={BUTTON_GHOST}>{copy.users.renew}</button>
                <p className="mt-2 text-[12.5px] text-subtle">{copy.users.renewHint}</p>
              </form>
            ) : null}

            <h3 className="mt-5 text-[14px] font-medium text-rose-900">{copy.users.history}</h3>
            {person.subscriptions.length === 0 ? (
              <p className="mt-2 text-[13.5px] text-subtle">{copy.users.noPlans}</p>
            ) : (
              <ul className="mt-2 divide-y divide-rose-100 text-[13.5px]">
                {person.subscriptions.map((s) => (
                  <li key={s.id} className="flex justify-between gap-2 py-2">
                    <span className="font-medium text-ink">{copy.common.plans[s.plan]}</span>
                    <span className="text-muted">{formatDate(s.starts_at, lang)} <span aria-hidden="true" className="inline-block rtl:rotate-180">→</span> {formatDate(s.expires_at, lang)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {isStudent ? (
          <section className={`${CARD} lg:col-span-2`}>
            <SectionTitle>{copy.users.payments}</SectionTitle>
            <PaymentForm lang={lang} back={back} students={[person]} />
            {payments.length > 0 ? (
              <ul className="mt-5 divide-y divide-rose-100 text-[13.5px]">
                {payments.map((p) => (
                  <li key={p.id} className="flex flex-wrap justify-between gap-2 py-2">
                    <span className="text-ink">{formatDate(p.paid_at, lang)} · {copy.common.methods[p.method]}</span>
                    <span className="text-muted tabular-nums" dir="ltr">{p.amount !== null ? `${p.amount} ${p.currency}` : "—"}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ) : null}
      </div>
    </>
  );
}
