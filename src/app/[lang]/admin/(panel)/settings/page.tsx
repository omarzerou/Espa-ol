import { notFound } from "next/navigation";
import { FormContext, PageHeader, StatusBanner } from "@/components/admin/ui";
import { BUTTON_SMALL, CARD, SELECT } from "@/components/ui/styles";
import { isLocale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { saveSettings } from "@/lib/admin/actions";
import { getSetting } from "@/lib/admin/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function AdminSettingsPage({ params, searchParams }: PageProps<"/[lang]/admin/settings">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = ADMIN_COPY[lang];
  const { status } = await searchParams;
  const whatsapp = await getSetting(lang, "whatsapp_number");

  return (
    <>
      <PageHeader title={copy.settings.title} />
      <StatusBanner lang={lang} status={status} />
      <form action={saveSettings} className={`${CARD} max-w-xl space-y-4`}>
        <FormContext lang={lang} back={`/${lang}/admin/settings`} />
        <label className="block text-[13.5px] text-muted">
          {copy.settings.whatsapp}
          <input type="tel" name="whatsapp" defaultValue={whatsapp} dir="ltr" inputMode="numeric" placeholder="212600000000" className={`${SELECT} mt-1.5`} />
          <span className="mt-1.5 block text-[12.5px] text-subtle">{copy.settings.whatsappHint}</span>
        </label>
        <button type="submit" className={BUTTON_SMALL}>{copy.common.save}</button>
      </form>
    </>
  );
}
