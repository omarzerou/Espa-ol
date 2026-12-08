import type { Locale } from "@/i18n/config";

const DEFAULT_MESSAGE: Record<Locale, { title: string; text: string }> = {
  ar: { title: "نحن نحسّن المنصة", text: "نعود بعد قليل. شكراً على صبركِ." },
  es: { title: "Estamos mejorando la plataforma", text: "Volvemos en un rato. Gracias por tu paciencia." },
};

/** Shown to students and teachers while maintenance mode is on (Admin > Settings). */
export function MaintenanceScreen({ lang, message }: { lang: Locale; message: string }) {
  const copy = DEFAULT_MESSAGE[lang];
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- local SVG sticker */}
      <img src="/stickers/hot-beverage.svg" alt="" width={88} height={88} className="drop-shadow-[0_8px_14px_rgba(94,22,49,0.16)]" />
      <h1 className="mt-4 text-[26px] font-semibold text-rose-900">{copy.title}</h1>
      <p className="mt-2 text-[15px] text-muted">{message || copy.text}</p>
    </div>
  );
}

/** Thin bar on the public site while maintenance mode is on. */
export function MaintenanceBar({ lang, message }: { lang: Locale; message: string }) {
  return (
    <p role="status" className="bg-rose-900 px-4 py-2.5 text-center text-[14px] text-white">
      {message || DEFAULT_MESSAGE[lang].text}
    </p>
  );
}
