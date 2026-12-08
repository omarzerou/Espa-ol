// Intro choreography (Web Animations API): counter climbs to 100 while stickers pop into a ring,
// the ring collapses, the seven letter stickers fly onto their letters and pop away, revealing type.
import { RING, RING_TILT } from "./stickers";

/** Raise to slow the whole intro down when inspecting it (1 = real speed). */
const SLOWMO = 1;
const ms = (value: number) => value * SLOWMO;

const COUNT_MS = 1500;
const POP_MS = 520;
const COUNTER_EXIT_AT = 1560;
const COUNTER_EXIT_MS = 320;
const RING_EXIT_AT = 1480;
const RING_EXIT_STAGGER = 8;
const RING_EXIT_MS = 260;
const FLY_AT = 1600;
const FLY_STAGGER = 45;
const FLY_MS = 620;
const REVEAL_AT = 2280;
const REVEAL_STAGGER = 80;
const STICKER_OUT_MS = 300;
const GLYPH_IN_MS = 520;
const GLYPH_DELAY = 60;
const AFTER_AT = 2850;
const AFTER_MS = 800;
export const INTRO_END_MS = ms(AFTER_AT + AFTER_MS);

/** Ring starts at about one o'clock and runs clockwise. */
const RING_START_DEG = 28;
const RING_STICKER_PX = 70;
const LAND_TILTS = [-6, 5, -4, 7, -5, 4, -7] as const;
/** Size of a landed sticker relative to the word font size. */
const LAND_EM = 0.56;
/** Vertical glyph centre inside the 1em line box; keep in sync with --glyph-centre. */
export const GLYPH_CENTRE_EM = 0.56;

const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const MOVE = "cubic-bezier(0.22, 1, 0.36, 1)";
const EASE_IN = "cubic-bezier(0.5, 0, 0.75, 0)";

export interface IntroElements {
  stage: HTMLElement;
  word: HTMLElement;
  counter: HTMLElement;
  counterValue: HTMLElement;
  after: HTMLElement;
  ringStickers: HTMLElement[];
  glyphs: HTMLElement[];
}

const place = (x: number, y: number, deg: number, scale: number) =>
  `translate(${x}px, ${y}px) rotate(${deg}deg) scale(${scale})`;

/** Starts the intro and returns a function that stops it (all animations cancelled). */
export function runIntro(els: IntroElements, onDone: () => void): () => void {
  const stageRect = els.stage.getBoundingClientRect();
  const wordRect = els.word.getBoundingClientRect();
  const fontSize = parseFloat(getComputedStyle(els.word).fontSize);
  // Per-word override (the Arabic word sits higher in its line box); falls back to the Latin value.
  const glyphCentre =
    parseFloat(getComputedStyle(els.word).getPropertyValue("--glyph-centre")) ||
    GLYPH_CENTRE_EM;
  const land = fontSize * LAND_EM;
  const cx = wordRect.left - stageRect.left + wordRect.width / 2;
  const cy = wordRect.top - stageRect.top + wordRect.height / 2;
  const radius = Math.min(250, stageRect.height * 0.31);
  const ringScale = RING_STICKER_PX / land;
  const half = land / 2;
  const animations: Animation[] = [];
  const animate = (
    el: Element,
    frames: Keyframe[],
    options: KeyframeAnimationOptions,
  ) =>
    animations.push(
      el.animate(frames, {
        ...options,
        duration: ms(Number(options.duration)),
        delay: ms(options.delay ?? 0),
      }),
    );

  els.ringStickers.forEach((el, i) => {
    el.style.width = `${land}px`;
    el.style.height = `${land}px`;
    const angle = ((RING_START_DEG + (i * 360) / RING.length) * Math.PI) / 180;
    const x = cx + radius * Math.sin(angle) - half;
    const y = cy - radius * Math.cos(angle) - half;
    const tilt = RING_TILT[i % RING_TILT.length];
    const popAt = ((i + 1) / RING.length) * COUNT_MS - POP_MS * 0.35;
    animate(
      el,
      [
        { transform: place(x, y, tilt - 20, 0), opacity: 0 },
        { transform: place(x, y, tilt, ringScale), opacity: 1 },
      ],
      {
        duration: POP_MS,
        delay: Math.max(0, popAt),
        easing: SPRING,
        fill: "both",
      },
    );

    const letter = RING[i].letter;
    if (letter === undefined || !els.glyphs[letter]) {
      // Leftover ring stickers drift outward a touch and pop away.
      const out = 1.12;
      const ox = cx + radius * out * Math.sin(angle) - half;
      const oy = cy - radius * out * Math.cos(angle) - half;
      animate(
        el,
        [
          { transform: place(x, y, tilt, ringScale), opacity: 1 },
          { transform: place(ox, oy, tilt, 0), opacity: 0 },
        ],
        {
          duration: RING_EXIT_MS,
          delay: RING_EXIT_AT + i * RING_EXIT_STAGGER,
          easing: EASE_IN,
          fill: "forwards",
        },
      );
      return;
    }

    const glyphRect = els.glyphs[letter].getBoundingClientRect();
    const lx = glyphRect.left - stageRect.left + glyphRect.width / 2 - half;
    const ly = glyphRect.top - stageRect.top + fontSize * glyphCentre - half;
    const landTilt = LAND_TILTS[letter];
    animate(
      el,
      [
        { transform: place(x, y, tilt, ringScale) },
        { transform: place(lx, ly, landTilt, 1) },
      ],
      {
        duration: FLY_MS,
        delay: FLY_AT + letter * FLY_STAGGER,
        easing: MOVE,
        fill: "forwards",
      },
    );
    const revealAt = REVEAL_AT + letter * REVEAL_STAGGER;
    animate(
      el,
      [
        { transform: place(lx, ly, landTilt, 1), opacity: 1 },
        { transform: place(lx, ly, landTilt, 1.1), opacity: 1, offset: 0.35 },
        { transform: place(lx, ly, landTilt + 10, 0.2), opacity: 0 },
      ],
      {
        duration: STICKER_OUT_MS,
        delay: revealAt,
        easing: EASE_IN,
        fill: "forwards",
      },
    );
    animate(
      els.glyphs[letter],
      [
        { transform: "translateY(0.08em) scale(0.4)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      {
        duration: GLYPH_IN_MS,
        delay: revealAt + GLYPH_DELAY,
        easing: SPRING,
        fill: "both",
      },
    );
  });

  animate(
    els.counter,
    [
      { transform: "none", opacity: 1, filter: "blur(0px)" },
      { transform: "scale(0.9)", opacity: 0, filter: "blur(6px)" },
    ],
    {
      duration: COUNTER_EXIT_MS,
      delay: COUNTER_EXIT_AT,
      easing: EASE_IN,
      fill: "forwards",
    },
  );
  animate(
    els.after,
    [
      { transform: "translateY(10px)", opacity: 0 },
      { transform: "none", opacity: 1 },
    ],
    { duration: AFTER_MS, delay: AFTER_AT, easing: MOVE, fill: "both" },
  );

  const start = performance.now();
  let frame = requestAnimationFrame(function tick(now) {
    const progress = Math.min(1, (now - start) / ms(COUNT_MS));
    els.counterValue.textContent = String(Math.round(progress * 100));
    if (progress < 1) frame = requestAnimationFrame(tick);
  });
  els.counterValue.textContent = "0";

  // onDone must commit the idle phase synchronously: the CSS idle state takes over from the fills.
  const done = window.setTimeout(() => {
    onDone();
    animations.forEach((animation) => animation.cancel());
  }, INTRO_END_MS);

  return () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(done);
    animations.forEach((animation) => animation.cancel());
  };
}
