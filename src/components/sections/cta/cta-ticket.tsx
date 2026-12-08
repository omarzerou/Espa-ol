// CTA 3 · "Ticket": the invitation as a boarding pass, from Arabic to Español, level A1, leaving
// today. The paper, stamp, route and barcode are SVG artwork (ticket-art.tsx); the text and the
// two buttons are real HTML laid over it. Wide pass on desktop, tall pass on phones.
import type { Locale } from "@/i18n/config";
import base from "../how-it-works/how.module.css";
import { RegisterCta } from "../how-it-works/shared";
import { CTA_COPY } from "../faq/copy";
import styles from "../faq/faq.module.css";
import { WhatsappPill } from "../whatsapp-pill";
import { FlightRoute, TicketBarcode, TicketShape } from "./ticket-art";

function Field({ label, value, latin = false }: { label: string; value: string; latin?: boolean }) {
  return (
    <div className="min-w-0">
      <p className={styles.ticketLabel}>{label}</p>
      <p className={`${base.display} mt-1 text-[24px] leading-none md:text-[30px]`}>
        {latin ? <bdi dir="ltr">{value}</bdi> : value}
      </p>
    </div>
  );
}

export function CtaTicket({ lang, copy: edited, whatsapp }: { lang: Locale; copy?: (typeof CTA_COPY)[Locale]; whatsapp?: string }) {
  const copy = edited ?? CTA_COPY[lang];
  const { ticket } = copy;

  return (
    <section aria-labelledby="cta-title" className={`${base.root} bg-surface px-4 py-14 md:px-8 md:py-16`}>
      <div className="mx-auto max-w-4xl">
        <header data-reveal className="text-center">
          <p className={`${base.mono} text-rose-600`}>{copy.eyebrow}</p>
          <h2 id="cta-title" className={`${base.display} mx-auto mt-3 max-w-2xl text-[38px] md:text-[52px]`}>
            {copy.title}
          </h2>
          <p className={`${base.body} mx-auto mt-3 max-w-md`}>{copy.lead}</p>
        </header>

        <div data-reveal className={`${styles.ticket} relative mx-auto mt-9 aspect-[360/540] max-w-[400px] lg:mt-11 lg:aspect-[960/330] lg:max-w-[900px]`}>
          <TicketShape orientation="tall" className="lg:hidden" />
          <TicketShape orientation="wide" className="hidden lg:block rtl:-scale-x-100" />

          <div className="absolute inset-0 grid grid-rows-[330fr_210fr] lg:grid-cols-[690fr_270fr] lg:grid-rows-1">
            <div className="flex flex-col justify-between p-6 lg:px-10 lg:py-8">
              <div className="flex items-start justify-between gap-4">
                <p className={`${base.mono} pt-1 text-rose-600`}>ESPAÑOL CON SARA</p>
              </div>

              <div className="flex items-end gap-3 lg:gap-5">
                <Field label={ticket.labels.from} value={ticket.from} />
                <FlightRoute />
                <Field label={ticket.labels.to} value={ticket.to} latin />
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-rose-100 pt-5">
                <Field label={ticket.labels.passenger} value={ticket.passenger} />
                <Field label={ticket.labels.level} value={ticket.level} latin />
                <Field label={ticket.labels.when} value={ticket.when} />
              </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-3 px-6 py-5 lg:px-7">
              {/* Both buttons share one size: same width, same height, one line each. */}
              <div className="flex w-full max-w-[220px] flex-col gap-3">
                <RegisterCta lang={lang} label={copy.register} className="w-full justify-center whitespace-nowrap" />
                <WhatsappPill
                  number={whatsapp}
                  label={copy.whatsappShort}
                  message={copy.message}
                  notConfigured={copy.notConfigured}
                  tone="outline"
                  className="h-12! w-full justify-center whitespace-nowrap text-[15px]!"
                />
              </div>
              <TicketBarcode code="ECS · A1 · 0001" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
