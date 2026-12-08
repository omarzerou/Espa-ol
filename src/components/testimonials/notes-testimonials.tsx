// Testimonials section ("ماذا تقول طالباتنا"), "Notes" design: the four reviews as paper notes pinned with a sticker, slightly tilted.
// Hover straightens a note, the sticker bounces and the hero's vocabulary chip appears.
// Mobile: a horizontal row that snaps note by note.
import Link from "next/link";
import { HERO_FONT_VARIABLES } from "@/components/heroes/shared/fonts";
import type { Locale } from "@/i18n/config";
import { REVIEW_EXTRAS, TESTIMONIALS_COPY, stickerPath, type Review, type TestimonialsData } from "./copy";
import { FOCUS, Highlighted, SERIF, SectionHeading, Signature, Stars, VocabChip, textFont } from "./shared";
import { NotesRail } from "./notes-rail";
import { RevealItem } from "./reveal-item";
import styles from "./testimonials.module.css";

interface TestimonialsSectionProps {
  lang: Locale;
  /** Reviews as stored in the dictionaries (reviews.items). */
  items: readonly { text: string; dir: string }[];
}

/** Drop-in for any page: brings its own fonts, so the host page needs nothing else. */
export function TestimonialsSection({ lang, items }: TestimonialsSectionProps) {
  const reviews: Review[] = items.map((item) => ({ text: item.text, dir: item.dir === "rtl" ? "rtl" : "ltr" }));
  return (
    <div className={HERO_FONT_VARIABLES}>
      <NotesTestimonials lang={lang} copy={TESTIMONIALS_COPY[lang]} reviews={reviews} />
    </div>
  );
}

function NotesTestimonials({ lang, copy, reviews }: TestimonialsData) {
  return (
    <section aria-labelledby="t2-title" className={`${styles.root} overflow-hidden bg-canvas`}>
      <div className="mx-auto max-w-[1280px] py-14 lg:py-24">
        <div className="px-5 md:px-8">
          <SectionHeading id="t2-title" lang={lang} copy={copy} align="center" />
        </div>

        <NotesRail
          dotLabels={reviews.map((_, i) => `${i + 1} / ${reviews.length}`)}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-[9vw] pt-[4.5rem] pb-6 [scrollbar-width:none] md:px-8 lg:mt-4 lg:grid lg:grid-cols-4 lg:items-start lg:gap-7 lg:overflow-visible lg:pt-16 lg:pb-10 [&::-webkit-scrollbar]:hidden"
        >
          {reviews.map((review, i) => {
            const extra = REVIEW_EXTRAS[i];
            return (
              <RevealItem
                key={i}
                delayMs={i * 90}
                className={`w-[82vw] max-w-[340px] flex-none snap-center lg:w-auto lg:max-w-none ${i % 2 === 1 ? "lg:mt-10" : ""}`}
              >
                <article
                  tabIndex={0}
                  style={{ ["--tilt" as string]: extra.tilt }}
                  className={`${styles.note} relative flex h-full min-h-[280px] flex-col rounded-[6px] bg-white px-6 pt-12 pb-6 lg:h-auto shadow-[0_1px_2px_rgba(94,22,49,0.05),0_14px_30px_-20px_rgba(94,22,49,0.22)] ring-1 ring-line outline-none ${FOCUS}`}
                >
                  {/* The sticker "pin" and the chip that pops above it. */}
                  <div className="absolute left-1/2 top-0 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
                    <VocabChip es={extra.chip.es} ar={extra.chip.ar} className={`${styles.noteChip} absolute bottom-full mb-1.5`} />
                    <img
                      src={stickerPath(extra.sticker)}
                      alt=""
                      width={64}
                      height={64}
                      className={`${styles.sticker} ${styles.noteSticker} h-16 w-16`}
                    />
                  </div>

                  <span aria-hidden className={`${SERIF} -mb-3 text-[56px] leading-none text-rose-200`}>
                    {lang === "ar" ? "”" : "“"}
                  </span>
                  <blockquote dir={review.dir} className={`flex-1 text-pretty text-[15.5px] leading-[1.75] text-ink ${textFont(review.dir)}`}>
                    <Highlighted text={review.text} phrase={extra.highlight[lang]} />
                  </blockquote>

                  <footer className="mt-6 flex flex-col gap-2 border-t border-dashed border-line pt-4">
                    <Stars label={copy.rating} />
                    <Signature lang={lang} copy={copy} index={i} />
                  </footer>
                </article>
              </RevealItem>
            );
          })}
        </NotesRail>

        <div className="mt-6 flex justify-center px-5 lg:mt-2">
          <Link
            href={`/${lang}/register`}
            className={`group inline-flex items-center gap-2 rounded-sm text-[15px] font-medium text-rose-700 transition-colors hover:text-rose-800 ${FOCUS} ${textFont(lang === "ar" ? "rtl" : "ltr")}`}
          >
            {copy.cta}
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
