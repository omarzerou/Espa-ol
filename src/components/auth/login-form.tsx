"use client";
import { useActionState } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { AuthCopy, AuthErrorKey } from "@/i18n/app/auth-copy";
import { signIn, type AuthFormState } from "@/lib/auth/actions";
import { BUTTON_PRIMARY } from "@/components/ui/styles";
import { FormError, TextField } from "./form-parts";

interface LoginFormProps {
  lang: Locale;
  copy: AuthCopy;
  next?: string;
  initialError?: AuthErrorKey;
}

export function LoginForm({ lang, copy, next, initialError }: LoginFormProps) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(signIn, { error: initialError });
  const error = state.error ? copy.errors[state.error] : undefined;

  return (
    <form action={action} className="mt-7 space-y-5" noValidate>
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="next" value={next ?? ""} />
      <FormError message={error} />
      <TextField label={copy.email} type="email" name="email" autoComplete="email" dir="ltr" required defaultValue={state.email} />
      <TextField label={copy.password} type="password" name="password" autoComplete="current-password" dir="ltr" required />
      <div className="text-end">
        <Link href={`/${lang}/forgot-password`} className="text-[13.5px] text-rose-700 hover:underline">
          {copy.login.forgot}
        </Link>
      </div>
      <button type="submit" disabled={pending} className={`${BUTTON_PRIMARY} w-full`}>
        {copy.login.submit}
      </button>
    </form>
  );
}
