"use client";
import { useActionState } from "react";
import type { Locale } from "@/i18n/config";
import type { AuthCopy } from "@/i18n/app/auth-copy";
import { requestPasswordReset, updatePassword, type AuthFormState } from "@/lib/auth/actions";
import { BUTTON_PRIMARY } from "@/components/ui/styles";
import { FormError, FormNotice, TextField } from "./form-parts";

export function ForgotPasswordForm({ lang, copy }: { lang: Locale; copy: AuthCopy }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(requestPasswordReset, {});
  if (state.done) return <div className="mt-7"><FormNotice message={copy.forgot.sent} /></div>;

  return (
    <form action={action} className="mt-7 space-y-5" noValidate>
      <input type="hidden" name="lang" value={lang} />
      <FormError message={state.error ? copy.errors[state.error] : undefined} />
      <TextField label={copy.email} type="email" name="email" autoComplete="email" dir="ltr" required defaultValue={state.email} />
      <button type="submit" disabled={pending} className={`${BUTTON_PRIMARY} w-full`}>
        {copy.forgot.submit}
      </button>
    </form>
  );
}

export function ResetPasswordForm({ lang, copy }: { lang: Locale; copy: AuthCopy }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(updatePassword, {});

  return (
    <form action={action} className="mt-7 space-y-5" noValidate>
      <input type="hidden" name="lang" value={lang} />
      <FormError message={state.error ? copy.errors[state.error] : undefined} />
      <TextField label={copy.password} hint={copy.passwordHint} type="password" name="password" autoComplete="new-password" dir="ltr" required minLength={8} />
      <TextField label={copy.reset.confirm} type="password" name="confirm" autoComplete="new-password" dir="ltr" required minLength={8} />
      <button type="submit" disabled={pending} className={`${BUTTON_PRIMARY} w-full`}>
        {copy.reset.submit}
      </button>
    </form>
  );
}
