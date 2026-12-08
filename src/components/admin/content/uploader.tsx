"use client";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createUploadTicket, registerUpload } from "@/lib/content/actions";
import { ALLOWED_MIME, FILE_KINDS, MEDIA_BUCKET, type FileKind } from "@/lib/content/types";
import { createClient } from "@/lib/supabase/client";

interface UploaderProps {
  lang: "ar" | "es";
  lessonId: string;
  labels: {
    upload: string;
    uploading: string;
    done: string;
    errorType: string;
    errorSize: string;
    error: string;
    kinds: Record<FileKind, string>;
  };
}

// Uploads straight from the browser to the private bucket with a one-time signed URL, so big
// files never pass through the server. The server checks type and size before and after.
export function Uploader({ lang, lessonId, labels }: UploaderProps) {
  const [kind, setKind] = useState<FileKind>("pdf");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const onFile = (file: File | undefined) => {
    if (!file) return;
    setMessage(null);
    startTransition(async () => {
      const ticket = await createUploadTicket(lang, lessonId, kind, file.name, file.size, file.type);
      if (!ticket.ok || !ticket.path || !ticket.token) {
        setMessage({ ok: false, text: ticket.error === "type" ? labels.errorType : ticket.error === "size" ? labels.errorSize : labels.error });
        return;
      }
      const { error } = await createClient().storage.from(MEDIA_BUCKET).uploadToSignedUrl(ticket.path, ticket.token, file, { contentType: file.type });
      const saved = !error && (await registerUpload(lang, lessonId, kind, ticket.path, file.name));
      setMessage({ ok: !!saved, text: saved ? labels.done : labels.error });
      if (input.current) input.current.value = "";
      if (saved) router.refresh();
    });
  };

  return (
    <div className="rounded-2xl bg-rose-50/60 p-4 ring-1 ring-rose-100">
      <div className="flex flex-wrap items-center gap-2">
        {FILE_KINDS.map((k) => (
          <label key={k} className="cursor-pointer rounded-full bg-white px-3.5 py-1.5 text-[13px] text-muted ring-1 ring-rose-200 has-[:checked]:bg-rose-900 has-[:checked]:text-white has-[:checked]:ring-rose-900">
            <input type="radio" name="upload-kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="sr-only" />
            {labels.kinds[k]}
          </label>
        ))}
      </div>
      <label className={`mt-3 inline-flex h-10 cursor-pointer items-center justify-center rounded-full bg-rose-900 px-4 text-[13.5px] font-medium text-white hover:bg-rose-800 ${pending ? "pointer-events-none opacity-60" : ""}`}>
        {pending ? labels.uploading : `+ ${labels.upload}`}
        <input ref={input} type="file" accept={ALLOWED_MIME[kind].join(",")} className="sr-only" disabled={pending} onChange={(e) => onFile(e.target.files?.[0])} />
      </label>
      {message ? (
        <p role={message.ok ? "status" : "alert"} className={`mt-2 text-[13px] ${message.ok ? "text-mint-ink" : "text-rose-700"}`}>{message.text}</p>
      ) : null}
    </div>
  );
}
