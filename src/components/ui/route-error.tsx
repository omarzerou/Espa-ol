"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { stickerSrc } from "@/config/avatars";
import { isLocale } from "@/i18n/config";

const COPY = {
  ar: { title: "حدث خطأ ما", text: "لم نتمكن من تحميل هذه الصفحة. حاولي مرة أخرى بعد لحظة.", retry: "إعادة المحاولة", home: "العودة إلى البداية" },
  es: { title: "Algo ha fallado", text: "No hemos podido cargar esta página. Prueba otra vez en un momento.", retry: "Reintentar", home: "Volver al inicio" },
} as const;

interface RouteErrorProps {
  /** Next passes the error too; the server already logged it, so it is not shown. */
  error?: Error & { digest?: string };
  reset: () => void;
  /** Where "back to start" goes, without the language prefix (e.g. "/app"). */
  home: string;
}

// Friendly error screen for each area (student, teacher, admin), in the page's language.
export function RouteError({ reset, home }: RouteErrorProps) {
  const params = useParams<{ lang?: string }>();
  const lang = params.lang && isLocale(params.lang) ? params.lang : "ar";
  const copy = COPY[lang];
  return (
    <div role="alert" className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- local SVG sticker */}
      <img src={stickerSrc("hot-beverage")} alt="" width={72} height={72} />
      <h1 className="mt-4 text-[22px] font-semibold text-rose-900">{copy.title}</h1>
      <p className="mt-2 text-[14.5px] text-muted">{copy.text}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={reset} className="rounded-2xl bg-rose-900 px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-rose-800">{copy.retry}</button>
        <Link href={`/${lang}${home}`} className="rounded-2xl px-5 py-2.5 text-[14px] font-semibold text-rose-900 ring-1 ring-rose-200 hover:bg-rose-50">{copy.home}</Link>
      </div>
    </div>
  );
}
