// A light sheen that sweeps across a button on hover (pure CSS, skipped with reduced motion).
const SHEEN =
  "relative overflow-hidden before:pointer-events-none before:absolute before:inset-y-0 before:left-0 before:w-1/3 before:-translate-x-[160%] before:skew-x-[-20deg] before:bg-white/25 before:transition-transform before:duration-700 before:ease-out hover:before:translate-x-[420%] motion-reduce:before:hidden";

// Main call-to-action: solid pink with a darker bottom edge that "presses" on click.
export const PRIMARY_BUTTON = `${SHEEN} inline-flex items-center justify-center rounded-2xl border-b-4 border-brand-dark bg-brand font-extrabold text-white shadow-[0_10px_30px_-12px_rgb(210_60_110/0.7)] transition-[background-color,transform] hover:bg-[#c8346a] active:translate-y-0.5 active:border-b-2 motion-reduce:transition-none`;

// The same button for dark/pink panels: white with pink text.
export const PRIMARY_BUTTON_ON_COLOR = `${SHEEN} inline-flex items-center justify-center rounded-2xl border-b-4 border-brand-soft bg-white font-extrabold text-brand-dark shadow-[0_10px_30px_-12px_rgb(0_0_0/0.35)] transition-transform active:translate-y-0.5 active:border-b-2 motion-reduce:transition-none`;

// Large size shared by the main button and the WhatsApp button, so they always match.
export const LARGE_BUTTON_SIZE = "min-h-14 px-8 py-3 text-lg sm:min-w-60";
