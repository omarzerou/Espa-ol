import base from "@/components/sections/how-it-works/how.module.css";
import { WhatsappButton } from "@/components/whatsapp-button";
import { CARD } from "@/components/ui/styles";
import type { Locale } from "@/i18n/config";
import { ACCESS_COPY, type AccessCopy } from "@/i18n/app/access-copy";
import type { Access } from "@/lib/auth/access";
import { formatDate } from "@/lib/format";

interface AccessScreenProps {
  lang: Locale;
  name: string;
  access: Access;
  whatsappNumber: string;
}

// What a student sees according to their plan. No prices: everything goes through WhatsApp.
export function AccessScreen({ lang, name, access, whatsappNumber }: AccessScreenProps) {
  const copy = ACCESS_COPY[lang];
  const greeting = name ? `${copy.hello}${lang === "ar" ? "،" : ","} ${name}` : copy.hello;

  const whatsapp = (message: string) => (
    <WhatsappButton
      label={copy.whatsappCta}
      message={message}
      notConfiguredLabel={copy.whatsappNotConfigured}
      number={whatsappNumber}
      className="mt-6 min-h-12 w-full px-5 py-3 text-[15px] sm:w-auto"
    />
  );

  return (
    <div className={`${base.root} mx-auto max-w-2xl py-6 md:py-10`}>
      <p className={`${base.mono} text-rose-600`}>{greeting}</p>

      {access.status === "none" ? (
        <section className={`${CARD} mt-4`}>
          <h1 className={`${base.display} text-[30px] md:text-[36px]`}>{copy.none.title}</h1>
          <p className="mt-3 text-[15.5px] leading-relaxed text-muted">{copy.none.text}</p>
          <div>{whatsapp(copy.whatsappActivate)}</div>
        </section>
      ) : null}

      {access.status === "expired" ? (
        <section className={`${CARD} mt-4`}>
          <h1 className={`${base.display} text-[30px] md:text-[36px]`}>{copy.expired.title}</h1>
          <p className="mt-3 text-[15.5px] leading-relaxed text-muted">{copy.expired.text}</p>
          <div>{whatsapp(copy.whatsappRenew)}</div>
        </section>
      ) : null}

      {access.status === "active" && access.plan ? (
        <section className={`${CARD} mt-4`}>
          <span className="inline-flex rounded-full bg-rose-50 px-3 py-1 text-[13px] font-medium text-rose-700">
            {copy.planNames[access.plan]}
          </span>
          <h1 className={`${base.display} mt-3 text-[30px] md:text-[36px]`}>{copy.active.title}</h1>
          <p className="mt-2 text-[15px] text-muted">
            {copy.active.until} {formatDate(access.expiresAt, lang)}
          </p>
          {access.expiringSoon ? (
            <div className="mt-5 rounded-2xl bg-peach px-4 py-3 text-[14.5px] text-peach-ink" role="status">
              <p>{expiryWarning(copy, access.daysLeft ?? 0)}</p>
              <div>{whatsapp(copy.whatsappRenew)}</div>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}

// Arabic has a dual ("two days"), so 1 and 2 get their own sentences.
export function expiryWarning(copy: AccessCopy, days: number): string {
  if (days <= 1) return copy.active.soonOne;
  if (days === 2) return copy.active.soonTwo;
  if (days >= 11) return copy.active.soonMany.replace("{days}", String(days));
  return copy.active.soon.replace("{days}", String(days));
}
