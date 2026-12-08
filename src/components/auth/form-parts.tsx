import type { InputHTMLAttributes } from "react";
import { FIELD } from "@/components/ui/styles";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
}

export function TextField({ label, hint, ...input }: TextFieldProps) {
  return (
    <label className="block text-[14px] text-muted">
      {label}
      <input {...input} className={FIELD} />
      {hint ? <span className="mt-1.5 block text-[12.5px] text-subtle">{hint}</span> : null}
    </label>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-2xl bg-rose-50 px-4 py-3 text-[14px] text-rose-800 ring-1 ring-rose-200">
      {message}
    </p>
  );
}

export function FormNotice({ message }: { message: string }) {
  return (
    <p role="status" className="rounded-2xl bg-mint px-4 py-3 text-[14px] text-mint-ink">
      {message}
    </p>
  );
}
