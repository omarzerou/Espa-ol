import { notFound } from "next/navigation";
import { Badge, EmptyState, FormContext, PageHeader, SectionTitle, StatusBanner } from "@/components/admin/ui";
import { BUTTON_DANGER } from "@/components/ui/styles";
import { isLocale, type Locale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { revokeSession } from "@/lib/admin/actions";
import { listActivity, listSessions, type ActivityRow } from "@/lib/admin/queries";
import { formatDateTime } from "@/lib/format";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

// Short device label from a user agent ("Chrome · Android").
function deviceOf(ua: string | null): string {
  if (!ua) return "—";
  const browser = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const os = /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
  return os ? `${browser} · ${os}` : browser;
}

export default async function AdminSecurityPage({ params, searchParams }: PageProps<"/[lang]/admin/security">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = ADMIN_COPY[lang];
  const { status } = await searchParams;
  const back = `/${lang}/admin/security`;
  const [failed, sessions, activity] = await Promise.all([
    listActivity(lang, true),
    listSessions(lang),
    listActivity(lang, false),
  ]);

  return (
    <>
      <PageHeader title={copy.security.title} />
      <StatusBanner lang={lang} status={status} />

      <section>
        <SectionTitle>{copy.security.failed}</SectionTitle>
        {failed.length === 0 ? <EmptyState>{copy.security.emptyFailed}</EmptyState> : <LogList lang={lang} rows={failed} />}
      </section>

      <section className="mt-8">
        <SectionTitle>{copy.security.sessions}</SectionTitle>
        <ul className="divide-y divide-rose-100 rounded-3xl bg-white text-[14px] ring-1 ring-rose-100">
          {sessions.map((s) => (
            <li key={s.session_id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
              <span className="min-w-0">
                <span className="block font-medium text-ink">
                  {s.full_name || s.email} <span className="text-[12.5px] font-normal text-subtle">· {copy.common.roles[s.role]}</span>
                </span>
                <span className="block text-[12.5px] text-subtle">
                  {deviceOf(s.user_agent)} · <span dir="ltr">{s.ip ?? "—"}</span> · {copy.security.lastSeen} {formatDateTime(s.refreshed_at ?? s.created_at, lang)}
                  {s.aal === "aal2" ? <> · <Badge tone="mint">{copy.security.mfa}</Badge></> : null}
                </span>
              </span>
              <form action={revokeSession}>
                <FormContext lang={lang} back={back} />
                <input type="hidden" name="sessionId" value={s.session_id} />
                <button type="submit" className={BUTTON_DANGER}>{copy.security.signOut}</button>
              </form>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <SectionTitle>{copy.security.activity}</SectionTitle>
        <LogList lang={lang} rows={activity} />
      </section>
    </>
  );
}

function LogList({ lang, rows }: { lang: Locale; rows: ActivityRow[] }) {
  return (
    <ul className="divide-y divide-rose-100 rounded-3xl bg-white text-[13.5px] ring-1 ring-rose-100">
      {rows.map((r) => (
        <li key={r.id} className="grid gap-0.5 px-5 py-2.5 md:grid-cols-[1fr_1.4fr_1fr_1fr] md:gap-4">
          <span className="font-mono text-[12.5px] text-rose-800" dir="ltr">{r.action}</span>
          <span className="truncate text-ink" dir="ltr">{r.email ?? "—"}</span>
          <span className="text-muted"><span dir="ltr">{r.ip ?? "—"}</span> · {deviceOf(r.user_agent)}</span>
          <span className="text-subtle">{formatDateTime(r.created_at, lang)}</span>
        </li>
      ))}
    </ul>
  );
}
