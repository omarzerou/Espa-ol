import { notFound } from "next/navigation";
import { FormContext, PageHeader, StatusBanner } from "@/components/admin/ui";
import { BUTTON_SMALL, CARD, SELECT } from "@/components/ui/styles";
import { isLocale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { saveSettings } from "@/lib/admin/actions";
import { requireSuperadmin } from "@/lib/auth/dal";
import { getPublicSettings } from "@/lib/public-settings";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

const LABEL = "block text-[13.5px] text-muted";

export default async function AdminSettingsPage({ params, searchParams }: PageProps<"/[lang]/admin/settings">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = ADMIN_COPY[lang];
  const t = copy.settings;
  const { status } = await searchParams;
  await requireSuperadmin(lang);
  const s = await getPublicSettings();

  return (
    <>
      <PageHeader title={t.title} />
      <StatusBanner lang={lang} status={status} />
      <form action={saveSettings} className="max-w-2xl space-y-4">
        <FormContext lang={lang} back={`/${lang}/admin/settings`} />
        <section className={`${CARD} space-y-4`}>
          <h2 className="text-[16px] font-semibold text-rose-900">{t.contact}</h2>
          <label className={LABEL}>
            {t.whatsapp}
            <input type="tel" name="whatsapp" defaultValue={s.whatsappNumber} dir="ltr" inputMode="numeric" placeholder="212600000000" className={`${SELECT} mt-1.5`} />
            <span className="mt-1.5 block text-[12.5px] text-subtle">{t.whatsappHint}</span>
          </label>
          <label className={LABEL}>
            {t.contactEmail}
            <input type="email" name="contactEmail" defaultValue={s.contactEmail} dir="ltr" className={`${SELECT} mt-1.5`} />
          </label>
          {([["instagramUrl", t.instagram, s.instagramUrl], ["tiktokUrl", t.tiktok, s.tiktokUrl], ["youtubeUrl", t.youtube, s.youtubeUrl]] as const).map(([name, label, value]) => (
            <label key={name} className={LABEL}>
              {label}
              <input type="url" name={name} defaultValue={value} dir="ltr" placeholder="https://" className={`${SELECT} mt-1.5`} />
            </label>
          ))}
        </section>

        <section className={`${CARD} space-y-4`}>
          <h2 className="text-[16px] font-semibold text-rose-900">{t.school}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={LABEL}>
              {t.expiryWarningDays}
              <input type="number" name="expiryWarningDays" min={0} max={30} defaultValue={s.expiryWarningDays} className={`${SELECT} mt-1.5`} />
            </label>
            <label className={LABEL}>
              {t.liveMaxStudents}
              <input type="number" name="liveMaxStudents" min={1} max={50} defaultValue={s.liveMaxStudents} className={`${SELECT} mt-1.5`} />
            </label>
          </div>
          <label className="flex items-start gap-2 text-[14px] text-ink">
            <input type="checkbox" name="teachersEditLessons" defaultChecked={s.teachersEditLessons} className="mt-1 h-4 w-4 accent-rose-700" />
            {t.teachersEditLessons}
          </label>
        </section>

        <section className={`${CARD} space-y-4`}>
          <h2 className="text-[16px] font-semibold text-rose-900">{t.maintenance}</h2>
          <label className="flex items-start gap-2 text-[14px] text-ink">
            <input type="checkbox" name="maintenance" defaultChecked={s.maintenance} className="mt-1 h-4 w-4 accent-rose-700" />
            {t.maintenanceOn}
          </label>
          <label className={LABEL}>
            {t.maintenanceMessage}
            <textarea name="maintenanceMessage" defaultValue={s.maintenanceMessage} maxLength={500} rows={2} className={`${SELECT} mt-1.5 h-auto py-2`} />
          </label>
        </section>

        <p className="text-[12.5px] text-subtle">{t.invalidHint}</p>
        <button type="submit" className={BUTTON_SMALL}>{copy.common.save}</button>
      </form>
    </>
  );
}
