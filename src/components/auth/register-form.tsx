"use client";
import { useActionState } from "react";
import type { Locale } from "@/i18n/config";
import type { AuthCopy } from "@/i18n/app/auth-copy";
import { signUp, type AuthFormState } from "@/lib/auth/actions";
import { BUTTON_PRIMARY } from "@/components/ui/styles";
import { FormError, FormNotice, TextField } from "./form-parts";

export function RegisterForm({ lang, copy }: { lang: Locale; copy: AuthCopy }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(signUp, {});

  if (state.done) {
    return (
      <div className="mt-7 space-y-3">
        <h2 className="text-[18px] font-semibold text-rose-900">{copy.register.checkEmailTitle}</h2>
        <FormNotice message={copy.register.checkEmailText} />
        <p className="text-[14px] text-muted" dir="ltr">{state.email}</p>
      </div>
    );
  }

  return (
    <form action={action} className="mt-7 space-y-5" noValidate>
      <input type="hidden" name="lang" value={lang} />
      <FormError message={state.error ? copy.errors[state.error] : undefined} />
      <TextField label={copy.fullName} name="fullName" autoComplete="name" required maxLength={120} />
      <TextField label={copy.email} type="email" name="email" autoComplete="email" dir="ltr" required defaultValue={state.email} />
      <TextField label={copy.password} hint={copy.passwordHint} type="password" name="password" autoComplete="new-password" dir="ltr" required minLength={8} />
      <button type="submit" disabled={pending} className={`${BUTTON_PRIMARY} w-full`}>
        {copy.register.submit}
      </button>
    </form>
  );
}
