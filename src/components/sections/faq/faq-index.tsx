"use client";

// FAQ 2 · "Index": the questions are a numbered list; the chosen one's answer opens in a soft pink
// panel next to it with its own sticker. Fixed height, so the section never jumps. On phones the
// panel sits under the list, so a tap there scrolls the answer into view.
import { useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import base from "../how-it-works/how.module.css";
import { Sticker } from "../how-it-works/shared";
import { WhatsappPill } from "../whatsapp-pill";
import { FAQ_COPY } from "./copy";
import styles from "./faq.module.css";

const PHONE_QUERY = "(max-width: 767px)";

export function FaqIndex({ lang, copy: edited, whatsapp }: { lang: Locale; copy?: (typeof FAQ_COPY)[Locale]; whatsapp?: string }) {
  const copy = edited ?? FAQ_COPY[lang];
  const [active, setActive] = useState(0);
  const item = copy.items[active];
  const panelRef = useRef<HTMLDivElement>(null);

  // On phones the answer is below the list: bring it into view so the tap visibly does something.
  function choose(index: number) {
    setActive(index);
    const panel = panelRef.current;
    if (!panel || !window.matchMedia(PHONE_QUERY).matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panel.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  return (
    <section aria-labelledby="faq-title" className={`${base.root} bg-white py-14 md:py-16`}>
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <header data-reveal className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-10">
          <div>
            <p className={`${base.mono} text-rose-600`}>{copy.eyebrow}</p>
            <h2 id="faq-title" className={`${base.display} mt-3 text-[40px] md:text-[52px]`}>
              {copy.title}
            </h2>
          </div>
          <p className={`${base.body} max-w-sm md:pb-2`}>{copy.lead}</p>
        </header>

        <div data-reveal className="mt-8 grid gap-4 md:mt-10 md:grid-cols-2 md:gap-8">
          <div role="tablist" aria-orientation="vertical" aria-label={copy.title} className="flex flex-col gap-1">
            {copy.items.map((entry, index) => (
              <button
                key={entry.q}
                type="button"
                role="tab"
                id={`faq-tab-${index}`}
                aria-selected={index === active}
                aria-controls="faq-panel"
                onClick={() => choose(index)}
                className={styles.qButton}
              >
                <span className={styles.qNum}>0{index + 1}</span>
                {entry.q}
              </button>
            ))}
          </div>

          <div
            id="faq-panel"
            ref={panelRef}
            role="tabpanel"
            aria-labelledby={`faq-tab-${active}`}
            className={`${styles.panel} flex min-h-[260px] scroll-mt-6 flex-col p-7 md:p-9`}
          >
            <Sticker key={`s-${active}`} name={item.sticker} size={56} className={styles.panelSticker} />
            <div key={`p-${active}`} className={`${styles.panelInner} mt-5 flex-1`}>
              <h3 className={`${base.display} text-[24px] md:text-[28px]`}>{item.q}</h3>
              <p className={`${base.body} mt-3`}>{item.a}</p>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="text-[13.5px] text-muted">{copy.more}</span>
              <WhatsappPill number={whatsapp} label={copy.ask} message={copy.message} notConfigured={copy.notConfigured} tone="outline" className="h-10! text-[13.5px]!" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
