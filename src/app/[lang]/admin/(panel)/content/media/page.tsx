import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, EmptyState, FormContext, PageHeader, StatusBanner } from "@/components/admin/ui";
import { isLocale } from "@/i18n/config";
import { CONTENT_COPY } from "@/i18n/app/content-copy";
import { deleteFile } from "@/lib/content/actions";
import { listMedia } from "@/lib/content/admin-queries";
import { formatBytes } from "@/lib/content/media";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function MediaPage({ params, searchParams }: PageProps<"/[lang]/admin/content/media">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { status } = await searchParams;
  const copy = CONTENT_COPY[lang];
  const media = await listMedia(lang);
  const total = media.reduce((sum, m) => sum + m.size_bytes, 0);
  const back = `/${lang}/admin/content/media`;

  return (
    <>
      <Link href={`/${lang}/admin/content`} className="text-[13.5px] text-rose-700 hover:underline"><span aria-hidden="true" className="inline-block rtl:rotate-180">←</span> {copy.backToContent}</Link>
      <PageHeader title={copy.media}>
        <span className="rounded-full bg-white px-3 py-1.5 text-[13px] text-muted ring-1 ring-rose-100 tabular-nums">{formatBytes(total)} / 1 GB</span>
      </PageHeader>
      <p className="-mt-3 mb-2 max-w-3xl text-[14px] text-muted">{copy.mediaIntro}</p>
      <p className="mb-5 max-w-3xl text-[12.5px] text-subtle">{copy.storageNote}</p>
      <StatusBanner lang={lang} status={status} />
      {media.length === 0 ? (
        <EmptyState>{copy.noMedia}</EmptyState>
      ) : (
        <ul className="divide-y divide-rose-100 overflow-hidden rounded-3xl bg-white ring-1 ring-rose-100">
          {media.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
              <Badge tone="rose">{copy.kinds[m.kind]}</Badge>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] text-ink" dir="ltr">{m.name}</span>
                <span className="block text-[12.5px] text-subtle">
                  {copy.usedIn}:{" "}
                  <Link href={`/${lang}/admin/content/lessons/${m.lesson_id}`} className="text-rose-700 hover:underline">
                    {m.level} · {m.lessonTitle[lang] || m.lessonTitle.es || "—"}
                  </Link>
                </span>
              </span>
              <span className="text-[12.5px] text-subtle tabular-nums">{formatBytes(m.size_bytes)}</span>
              <form action={deleteFile}>
                <FormContext lang={lang} back={back} />
                <input type="hidden" name="fileId" value={m.id} />
                <button type="submit" className="text-[13px] text-rose-700 hover:underline">{copy.delete}</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
