// Home page. Top: playful (soft dotted background, floating word stickers, chunky buttons).
// Below: calm white sections; sections rise softly into view as you scroll.
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChatIcon, CheckIcon, LockIcon, PlayCircleIcon, UserPlusIcon } from "@/components/icons";
import { ReviewsCarousel } from "@/components/reviews-carousel";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { LARGE_BUTTON_SIZE, PRIMARY_BUTTON, PRIMARY_BUTTON_ON_COLOR } from "@/components/styles";
import { WhatsappButton } from "@/components/whatsapp-button";
import { LEVELS } from "@/config/levels";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/get-dictionary";

// Example words on the cover: Spanish = Arabic. Each floats with its own rhythm.
const STICKERS = [
  { es: "¡Hola!", ar: "مرحباً", className: "bg-peach -rotate-6", delay: "0s" },
  { es: "Gracias", ar: "شكراً", className: "bg-brand-soft rotate-3", delay: "-2.3s" },
  { es: "¿Qué tal?", ar: "كيف حالك؟", className: "bg-mint -rotate-2", delay: "-4.6s" },
] as const;

const STEP_STYLES = [
  { icon: UserPlusIcon, badge: "bg-brand-soft text-brand-dark" },
  { icon: ChatIcon, badge: "bg-peach text-peach-ink" },
  { icon: PlayCircleIcon, badge: "bg-mint text-mint-ink" },
] as const;

const STAGGER_MS = 90;

// Delay for staggered scroll reveals (read by globals.css).
function revealDelay(index: number): CSSProperties {
  return { "--reveal-delay": `${index * STAGGER_MS}ms` } as CSSProperties;
}

interface SectionProps {
  lang: Locale;
  dict: Dictionary;
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <div className="flex min-h-full flex-col bg-white">
      <SiteHeader lang={lang} dict={dict} />
      <main className="flex-1">
        <Hero lang={lang} dict={dict} />
        <Reviews dict={dict} />
        <Steps dict={dict} />
        <Levels dict={dict} />
        <Plans dict={dict} />
        <Faq dict={dict} />
        <FinalCta lang={lang} dict={dict} />
      </main>
      <SiteFooter lang={lang} dict={dict} />
    </div>
  );
}

function SectionTitle({ id, title, subtitle }: { id: string; title: string; subtitle?: string }) {
  return (
    <div data-reveal className="mx-auto max-w-2xl px-4 text-center">
      <h2 id={id} className="text-balance text-3xl font-extrabold tracking-tight text-ink md:text-[2.6rem] md:leading-tight">
        {title}
      </h2>
      {subtitle && <p className="mt-3 text-lg leading-relaxed text-muted">{subtitle}</p>}
    </div>
  );
}

function CallToActions({ lang, dict, onColor = false }: SectionProps & { onColor?: boolean }) {
  // Mobile: stacked. From tablet up: side by side.
  return (
    <div className="mx-auto mt-9 flex max-w-md flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
      <Link href={`/${lang}/register`} className={`${onColor ? PRIMARY_BUTTON_ON_COLOR : PRIMARY_BUTTON} ${LARGE_BUTTON_SIZE}`}>
        {dict.hero.ctaPrimary}
      </Link>
      <WhatsappButton
        label={dict.hero.ctaSecondary}
        message={dict.whatsapp.message}
        notConfiguredLabel={dict.whatsapp.notConfigured}
        className={LARGE_BUTTON_SIZE}
      />
    </div>
  );
}

function Hero({ lang, dict }: SectionProps) {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      {/* Background: a soft pink glow that drifts slowly, and dots that fade out towards the edges. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-30%] h-[42rem] w-[60rem] -translate-x-1/2 animate-glow-drift rounded-full bg-[radial-gradient(closest-side,rgb(253_231_239/0.95),rgb(255_232_218/0.5),transparent)] motion-reduce:animate-none" />
        <div className="absolute inset-0 bg-[radial-gradient(#ecb3c7_1.2px,transparent_1.2px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_70%_65%_at_50%_40%,#000_30%,transparent_80%)]" />
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-20 pt-12 text-center md:pb-28 md:pt-20">
        <ul aria-hidden="true" className="flex flex-wrap justify-center gap-4">
          {STICKERS.map((sticker) => (
            <li
              key={sticker.es}
              style={{ animationDelay: sticker.delay }}
              className={`flex animate-float flex-col rounded-2xl px-4 py-2 leading-tight text-ink shadow-[0_8px_24px_-10px_rgb(35_26_32/0.3)] ring-1 ring-black/5 motion-reduce:animate-none ${sticker.className}`}
            >
              <span lang="es" dir="ltr" className="text-lg font-extrabold">{sticker.es}</span>
              <span lang="ar" dir="rtl" className="text-sm font-semibold text-muted">{sticker.ar}</span>
            </li>
          ))}
        </ul>

        <p data-rise className="mt-10 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-sm font-bold text-brand-dark shadow-sm ring-1 ring-brand/15 backdrop-blur">
          <span aria-hidden="true" className="relative flex h-2 w-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-brand/60 motion-reduce:hidden" />
            <span className="relative h-2 w-2 rounded-full bg-brand" />
          </span>
          {dict.hero.badge}
        </p>

        <h1
          id="hero-title"
          data-rise
          style={revealDelay(1)}
          className="mx-auto mt-5 max-w-4xl text-balance text-[2.6rem] font-extrabold leading-[1.15] tracking-tight text-ink md:text-7xl md:leading-[1.1]"
        >
          {dict.hero.titleStart}{" "}
          <span className="relative inline-block whitespace-nowrap text-brand">
            {dict.hero.titleHighlight}
            {/* Hand-drawn underline that draws itself in. */}
            <svg aria-hidden="true" viewBox="0 0 200 16" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-2 h-3 w-full text-brand/45 md:-bottom-3 md:h-4">
              <path
                d="M3 11C40 4 92 3 197 8"
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1"
                className="animate-draw motion-reduce:animate-none"
              />
            </svg>
          </span>{" "}
          {dict.hero.titleEnd}
        </h1>

        <p data-rise style={revealDelay(2)} className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted md:text-xl">
          {dict.hero.subtitle}
        </p>
        <div data-rise style={revealDelay(3)}>
          <CallToActions lang={lang} dict={dict} />
        </div>
        <ul data-rise style={revealDelay(4)} className="mx-auto mt-7 flex max-w-2xl flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-semibold text-muted">
          {dict.hero.points.map((point) => (
            <li key={point} className="flex items-center gap-1.5">
              <CheckIcon className="h-5 w-5 text-mint-ink" />
              {point}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Reviews({ dict }: { dict: Dictionary }) {
  return (
    <section aria-labelledby="reviews-title" className="bg-blush py-20 md:py-24">
      <SectionTitle id="reviews-title" title={dict.reviews.title} subtitle={dict.reviews.subtitle} />
      <div data-reveal style={revealDelay(1)} className="mx-auto mt-10 max-w-[96rem]">
        <ReviewsCarousel
          reviews={dict.reviews.items}
          author={dict.reviews.author}
          labels={{
            region: dict.reviews.label,
            pause: dict.reviews.pause,
            play: dict.reviews.play,
            prev: dict.reviews.prev,
            next: dict.reviews.next,
            rating: dict.reviews.rating,
          }}
        />
      </div>
    </section>
  );
}

function Steps({ dict }: { dict: Dictionary }) {
  return (
    <section id="how" aria-labelledby="how-title" className="py-20 md:py-24">
      <SectionTitle id="how-title" title={dict.steps.title} />
      <ol className="relative mx-auto mt-12 grid max-w-5xl gap-5 px-4 md:grid-cols-3">
        {/* Dashed path linking the three steps on wide screens. */}
        <li aria-hidden="true" className="pointer-events-none absolute inset-x-[16%] top-[3.25rem] hidden border-t-2 border-dashed border-line md:block" />
        {dict.steps.items.map((step, index) => {
          const { icon: Icon, badge } = STEP_STYLES[index % STEP_STYLES.length];
          return (
            <li
              key={step.title}
              data-reveal
              style={revealDelay(index)}
              className="group relative rounded-3xl bg-white p-7 ring-1 ring-line transition-[box-shadow,translate] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgb(35_26_32/0.25)] motion-reduce:transition-none"
            >
              <div className="flex items-center justify-between">
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${badge}`}>
                  <Icon />
                </span>
                <span className="text-sm font-extrabold tabular-nums text-muted/60">0{index + 1}</span>
              </div>
              <h3 className="mt-5 text-xl font-bold text-ink">{step.title}</h3>
              <p className="mt-1.5 leading-relaxed text-muted">{step.text}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Levels({ dict }: { dict: Dictionary }) {
  return (
    <section id="levels" aria-labelledby="levels-title" className="bg-surface py-20 md:py-24">
      <SectionTitle id="levels-title" title={dict.levels.title} subtitle={dict.levels.subtitle} />
      <ul className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-3 px-4 md:grid-cols-3 lg:grid-cols-6">
        {LEVELS.map((level, index) => (
          <li
            key={level.code}
            data-reveal
            style={revealDelay(index)}
            className={`rounded-2xl p-4 transition-[box-shadow,translate] duration-300 motion-reduce:transition-none ${
              level.available
                ? "bg-white shadow-sm ring-1 ring-mint-ink/25 hover:-translate-y-1 hover:shadow-[0_14px_30px_-16px_rgb(28_107_82/0.45)]"
                : "bg-white/60 ring-1 ring-line"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span dir="ltr" className={`text-2xl font-extrabold ${level.available ? "text-ink" : "text-muted"}`}>
                {level.code}
              </span>
              {level.available ? (
                <span className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-bold text-mint-ink">{dict.levels.available}</span>
              ) : (
                <span className="flex items-center gap-1 text-xs font-semibold text-muted">
                  <LockIcon className="h-3.5 w-3.5" />
                  {dict.levels.soon}
                </span>
              )}
            </div>
            <p className={`mt-2 text-sm font-semibold ${level.available ? "text-ink" : "text-muted"}`}>{dict.levels.names[level.code]}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PlanFeatures({ features }: { features: readonly string[] }) {
  return (
    <ul className="mt-6 flex-1 space-y-3.5 border-t border-line pt-6">
      {features.map((feature) => (
        <li key={feature} className="flex items-start gap-2.5 text-ink">
          <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          {feature}
        </li>
      ))}
    </ul>
  );
}

function Plans({ dict }: { dict: Dictionary }) {
  const { basic, pro } = dict.plans;
  const whatsappProps = { message: dict.whatsapp.message, notConfiguredLabel: dict.whatsapp.notConfigured };

  return (
    <section id="plans" aria-labelledby="plans-title" className="py-20 md:py-24">
      <SectionTitle id="plans-title" title={dict.plans.title} subtitle={dict.plans.subtitle} />
      <div className="mx-auto mt-14 grid max-w-4xl items-stretch gap-6 px-4 md:grid-cols-2">
        <article data-reveal aria-labelledby="plan-basic" className="flex flex-col rounded-3xl bg-white p-8 ring-1 ring-line">
          <h3 id="plan-basic" className="text-2xl font-extrabold text-ink">{basic.name}</h3>
          <p className="mt-1 font-semibold text-muted">{dict.plans.priceSoon}</p>
          <PlanFeatures features={basic.features} />
          <WhatsappButton
            label={dict.plans.choose}
            {...whatsappProps}
            message={`${whatsappProps.message} (${basic.name})`}
            className="mt-8 min-h-12 w-full px-6 py-3"
          />
        </article>

        {/* Featured plan: white card framed by a slowly rotating pink gradient border. */}
        <div
          data-reveal
          style={revealDelay(1)}
          className="relative rounded-3xl bg-[conic-gradient(from_var(--border-angle),#d23c6e,#f9a8c6,#ffd2bd,#f9a8c6,#d23c6e)] p-[2px] shadow-[0_30px_70px_-30px_rgb(210_60_110/0.55)] animate-border-spin motion-reduce:animate-none"
        >
          <span className="absolute -top-3.5 start-8 z-10 rounded-full bg-brand px-3.5 py-1 text-xs font-extrabold text-white shadow-[0_6px_16px_-6px_rgb(210_60_110/0.8)]">
            {dict.plans.popular}
          </span>
          <article aria-labelledby="plan-pro" className="flex h-full flex-col rounded-[calc(1.5rem-2px)] bg-[linear-gradient(180deg,#fff5f8,#fff_45%)] p-8">
            <h3 id="plan-pro" className="text-2xl font-extrabold text-ink">{pro.name}</h3>
            <p className="mt-1 font-semibold text-muted">{dict.plans.priceSoon}</p>
            <PlanFeatures features={pro.features} />
            <WhatsappButton
              label={dict.plans.choose}
              {...whatsappProps}
              message={`${whatsappProps.message} (${pro.name})`}
              className="mt-8 min-h-12 w-full px-6 py-3"
            />
          </article>
        </div>
      </div>
    </section>
  );
}

// FAQ: a line between each question; answers glide open. Works without JavaScript.
function Faq({ dict }: { dict: Dictionary }) {
  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-surface py-20 md:py-24">
      <SectionTitle id="faq-title" title={dict.faq.title} subtitle={dict.faq.subtitle} />
      <div data-reveal style={revealDelay(1)} className="mx-auto mt-12 max-w-3xl divide-y divide-line border-y border-line px-4">
        {dict.faq.items.map((item) => (
          <details key={item.q} className="group">
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-4 text-lg font-bold text-ink transition-colors hover:text-brand-dark [&::-webkit-details-marker]:hidden">
              {item.q}
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-brand-dark ring-1 ring-line transition-[rotate,background-color,color] duration-300 group-open:rotate-45 group-open:bg-brand group-open:text-white group-open:ring-brand motion-reduce:transition-none"
              >
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M10 4v12M4 10h12" />
                </svg>
              </span>
            </summary>
            <p className="pb-6 pe-14 leading-relaxed text-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

// Closing invitation: one bold pink panel, so the page ends with a clear next step.
function FinalCta({ lang, dict }: SectionProps) {
  return (
    <section aria-labelledby="cta-title" className="px-4 py-20 md:py-24">
      <div
        data-reveal
        className="relative isolate mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#e04a80_0%,#d23c6e_40%,#8e1f47_100%)] px-6 py-16 text-center shadow-[0_40px_80px_-40px_rgb(142_31_71/0.7)] md:px-12 md:py-20"
      >
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div className="absolute -right-24 -top-24 h-80 w-80 animate-glow-drift rounded-full bg-[radial-gradient(closest-side,rgb(255_210_189/0.55),transparent)] motion-reduce:animate-none" />
          <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.16)_1.2px,transparent_1.2px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
        </div>
        <h2 id="cta-title" className="mx-auto max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-white md:text-5xl">
          {dict.cta.title}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-white/90">{dict.cta.subtitle}</p>
        <CallToActions lang={lang} dict={dict} onColor />
      </div>
    </section>
  );
}
