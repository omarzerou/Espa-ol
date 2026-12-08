import Link from "next/link";
import { notFound } from "next/navigation";
import { PaymentForm } from "@/components/admin/payment-form";
import { EmptyState, PageHeader, SectionTitle, StatusBanner } from "@/components/admin/ui";
import { CARD } from "@/components/ui/styles";
import { isLocale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { listPayments, listPeople } from "@/lib/admin/queries";
import { formatDate } from "@/lib/format";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function AdminPaymentsPage({ params, searchParams }: PageProps<"/[lang]/admin/payments">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = ADMIN_COPY[lang];
  const { status } = await searchParams;
  const [people, payments] = await Promise.all([listPeople(lang), listPayments(lang)]);
  const students = people.filter((p) => p.role === "student");
  const nameOf = new Map(people.map((p) => [p.id, p.full_name || p.email]));

  return (
    <>
      <PageHeader title={copy.payments.title} />
      <StatusBanner lang={lang} status={status} />
      <section className={CARD}>
        <SectionTitle>{copy.payments.record}</SectionTitle>
        <PaymentForm lang={lang} back={`/${lang}/admin/payments`} students={students} />
      </section>

      <section className="mt-6">
        <SectionTitle>{copy.payments.recent}</SectionTitle>
        {payments.length === 0 ? (
          <EmptyState>{copy.payments.empty}</EmptyState>
        ) : (
          <ul className="divide-y divide-rose-100 rounded-3xl bg-white text-[14px] ring-1 ring-rose-100">
            {payments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                <Link href={`/${lang}/admin/users/${p.student_id}`} className="font-medium text-ink hover:text-rose-700">
                  {nameOf.get(p.student_id) ?? "—"}
                </Link>
                <span className="text-muted">
                  {formatDate(p.paid_at, lang)} · {copy.common.methods[p.method]} ·{" "}
                  <span dir="ltr" className="tabular-nums">{p.amount !== null ? `${p.amount} ${p.currency}` : "—"}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
