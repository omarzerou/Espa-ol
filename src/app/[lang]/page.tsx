// Home page, assembled from the designs the client chose: Sticker Type hero, student notes, the path,
// the level staircase, the two plans, the FAQ index and the boarding-pass invitation.
import { notFound } from "next/navigation";
import { HERO_FONT_VARIABLES } from "@/components/heroes/shared/fonts";
import type { HeroVersion } from "@/components/heroes/sticker-type/versions/copy";
import { StickerTypeVersionHero } from "@/components/heroes/sticker-type/versions/version-hero";
import { CtaTicket } from "@/components/sections/cta";
import { FaqIndex } from "@/components/sections/faq";
import { HowPath } from "@/components/sections/how-it-works";
import { LevelsStairs } from "@/components/sections/levels";
import { PlansPair } from "@/components/sections/plans";
import { SiteFooter } from "@/components/site-footer";
import { TestimonialsSection } from "@/components/testimonials/notes-testimonials";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import styles from "./home.module.css";

// Which Sticker Type hero version leads the page.
const HERO_VERSION: HeroVersion = "v2";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <div className={`${HERO_FONT_VARIABLES} flex min-h-full flex-1 flex-col bg-white`}>
      <div className={`${styles.hero} flex min-h-svh flex-col`}>
        <StickerTypeVersionHero lang={lang} version={HERO_VERSION} />
      </div>
      {/* Each wrapper sets its section's background, alternating so neighbours never match. */}
      <main className="flex-1">
        <div id="reviews" className={`${styles.tone} ${styles.blush}`}>
          <TestimonialsSection lang={lang} items={dict.reviews.items} />
        </div>
        <div id="how" className={`${styles.tone} ${styles.white}`}>
          <HowPath lang={lang} />
        </div>
        <div id="levels" className={`${styles.tone} ${styles.blush}`}>
          <LevelsStairs lang={lang} />
        </div>
        <div id="plans" className={`${styles.tone} ${styles.white}`}>
          <PlansPair lang={lang} />
        </div>
        <div id="faq" className={`${styles.tone} ${styles.blush}`}>
          <FaqIndex lang={lang} />
        </div>
        <div className={`${styles.tone} ${styles.white}`}>
          <CtaTicket lang={lang} />
        </div>
      </main>
      <div className={styles.footer}>
        <SiteFooter lang={lang} dict={dict} />
      </div>
    </div>
  );
}
