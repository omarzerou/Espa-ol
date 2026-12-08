// Variation 1 · "Pair": two cards side by side. Basic is a quiet white card; Pro is plum,
// with a sticker pinned to its corner and the "most popular" chip.
import type { CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import base from "../how-it-works/how.module.css";
import { Sticker } from "../how-it-works/shared";
import { PLAN_IDS, PLANS_COPY, planFeatures } from "./copy";
import { CheckMark, PayMethods, PlanButton, PlansHeader } from "./parts";
import styles from "./plans.module.css";

const STAGGER_MS = 110;

export function PlansPair({ lang, copy: edited, whatsapp }: { lang: Locale; copy?: (typeof PLANS_COPY)[Locale]; whatsapp?: string }) {
  const copy = edited ?? PLANS_COPY[lang];

  return (
    <section aria-labelledby="plans-title" className={`${base.root} bg-white py-14 md:py-16`}>
      <div className="mx-auto max-w-4xl px-5 md:px-8">
        <PlansHeader copy={copy} />

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {PLAN_IDS.map((plan, index) => {
            const isPro = plan === "pro";
            return (
              <article
                key={plan}
                data-reveal
                aria-labelledby={`plan-${plan}`}
                style={{ "--reveal-delay": `${index * STAGGER_MS}ms` } as CSSProperties}
                className={`${styles.card} ${isPro ? styles.cardPro : ""}`}
              >
                {isPro && <Sticker name="sparkles" size={44} className={styles.cardSticker} />}
                <div className="flex items-center justify-between gap-3">
                  <h3 id={`plan-${plan}`} className={`${base.display} text-[30px]`}>
                    {copy.plans[plan].name}
                  </h3>
                  {isPro && (
                    <span className="rounded-full bg-white/15 px-2.5 py-1 text-[12px]">{copy.popular}</span>
                  )}
                </div>
                <p className={`mt-1 text-[14px] ${isPro ? "text-rose-200" : "text-muted"}`}>{copy.plans[plan].tagline}</p>
                <p className={`${styles.price} mt-5`}>{copy.priceSoon}</p>

                <ul className={`mt-5 flex-1 space-y-2.5 border-t pt-5 text-[14.5px] ${isPro ? "border-white/15" : "border-line"}`}>
                  {planFeatures(copy, plan).map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <CheckMark className={`mt-1 shrink-0 ${isPro ? "text-rose-300" : "text-rose-600"}`} />
                      {feature}
                    </li>
                  ))}
                </ul>
                <PlanButton number={whatsapp} copy={copy} plan={plan} tone={isPro ? "light" : "solid"} className="mt-6 w-full" />
              </article>
            );
          })}
        </div>

        <PayMethods copy={copy} className="mt-6 justify-center" />
      </div>
    </section>
  );
}
