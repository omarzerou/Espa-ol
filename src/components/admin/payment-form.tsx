import { FormContext } from "@/components/admin/ui";
import { BUTTON_SMALL, SELECT } from "@/components/ui/styles";
import type { Locale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { recordPayment } from "@/lib/admin/actions";
import { PAYMENT_METHODS, type Profile } from "@/lib/auth/types";
import { toDateInput } from "@/lib/format";

interface PaymentFormProps {
  lang: Locale;
  back: string;
  /** One student: the field is fixed. Several: a picker. */
  students: Pick<Profile, "id" | "full_name" | "email">[];
}

// Manual payment record (WhatsApp, bank transfer...). Amount is optional.
export function PaymentForm({ lang, back, students }: PaymentFormProps) {
  const copy = ADMIN_COPY[lang];
  const single = students.length === 1 ? students[0] : null;

  return (
    <form action={recordPayment} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6 lg:items-end">
      <FormContext lang={lang} back={back} />
      {single ? (
        <input type="hidden" name="userId" value={single.id} />
      ) : (
        <label className="text-[13px] text-muted sm:col-span-2">
          {copy.payments.student}
          <select name="userId" required defaultValue="" className={`${SELECT} mt-1.5`}>
            <option value="" disabled>{copy.payments.chooseStudent}</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.full_name || s.email}</option>
            ))}
          </select>
        </label>
      )}
      <label className="text-[13px] text-muted">
        {copy.payments.amount}
        <input type="text" name="amount" inputMode="decimal" dir="ltr" className={`${SELECT} mt-1.5`} />
      </label>
      <label className="text-[13px] text-muted">
        {copy.payments.currency}
        <select name="currency" defaultValue="MAD" className={`${SELECT} mt-1.5`} dir="ltr">
          <option>MAD</option>
          <option>EUR</option>
          <option>USD</option>
        </select>
      </label>
      <label className="text-[13px] text-muted">
        {copy.payments.method}
        <select name="method" defaultValue="bank_transfer" className={`${SELECT} mt-1.5`}>
          {PAYMENT_METHODS.map((m) => (
            <option key={m} value={m}>{copy.common.methods[m]}</option>
          ))}
        </select>
      </label>
      <label className="text-[13px] text-muted">
        {copy.common.date}
        <input type="date" name="paidAt" defaultValue={toDateInput(new Date())} required className={`${SELECT} mt-1.5`} />
      </label>
      <label className={`text-[13px] text-muted ${single ? "lg:col-span-1" : "lg:col-span-2"}`}>
        {copy.common.note}
        <input type="text" name="note" maxLength={300} className={`${SELECT} mt-1.5`} />
      </label>
      <button type="submit" className={`${BUTTON_SMALL} sm:col-span-2 lg:col-span-1`}>{copy.payments.record}</button>
    </form>
  );
}
