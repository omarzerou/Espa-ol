"use client";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { AdminCopy } from "@/i18n/app/admin-copy";
import { createClient } from "@/lib/supabase/client";
import { FIELD, BUTTON_PRIMARY } from "@/components/ui/styles";
import { FormError } from "@/components/auth/form-parts";

interface MfaFormProps {
  copy: AdminCopy["mfa"];
  /** Verified TOTP factor; when missing, the user enrols a new one. */
  factorId: string | null;
  adminHref: string;
}

interface Enrolment {
  factorId: string;
  qr: string;
  secret: string;
}

// Enrol (first time) or verify an authenticator code. Runs in the browser so the
// upgraded (aal2) session is written straight to the auth cookie.
export function MfaForm({ copy, factorId, adminHref }: MfaFormProps) {
  const router = useRouter();
  const [enrolment, setEnrolment] = useState<Enrolment | null>(null);
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (factorId) return;
    let cancelled = false;
    async function enrol() {
      const supabase = createClient();
      // Drop half-finished enrolments so a new one can start.
      const { data: list } = await supabase.auth.mfa.listFactors();
      const stale = (list?.all ?? []).filter((f) => f.factor_type === "totp" && f.status === "unverified");
      await Promise.all(stale.map((f) => supabase.auth.mfa.unenroll({ factorId: f.id })));
      const { data, error: enrolError } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: `admin-${Date.now()}`,
      });
      if (cancelled) return;
      if (enrolError || !data) {
        setError(copy.error);
        return;
      }
      setEnrolment({ factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
    }
    void enrol();
    return () => {
      cancelled = true;
    };
  }, [factorId, copy.error]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = factorId ?? enrolment?.factorId;
    const code = String(new FormData(event.currentTarget).get("code") ?? "").replace(/\s/g, "");
    if (!id || !/^\d{6}$/.test(code)) {
      setError(copy.invalid);
      return;
    }
    setPending(true);
    setError(undefined);
    const { error: verifyError } = await createClient().auth.mfa.challengeAndVerify({ factorId: id, code });
    if (verifyError) {
      setPending(false);
      setError(copy.invalid);
      return;
    }
    router.replace(adminHref);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5">
      <FormError message={error} />
      {!factorId && enrolment ? (
        <div className="space-y-3">
          {/* The QR comes from Supabase as an SVG data URL. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={enrolment.qr} alt="QR" width={180} height={180} className="mx-auto rounded-2xl bg-white p-2 ring-1 ring-rose-100" />
          <p className="text-[13px] text-muted">{copy.secret}</p>
          <code dir="ltr" className="block break-all rounded-xl bg-rose-50 px-3 py-2 text-center text-[13px] tracking-wider text-rose-900">
            {enrolment.secret}
          </code>
        </div>
      ) : null}
      <label className="block text-[14px] text-muted">
        {copy.code}
        <input
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d{6}"
          maxLength={6}
          dir="ltr"
          required
          className={`${FIELD} text-center text-[20px] tracking-[0.4em]`}
        />
      </label>
      <button type="submit" disabled={pending || (!factorId && !enrolment)} className={`${BUTTON_PRIMARY} w-full`}>
        {copy.verify}
      </button>
    </form>
  );
}
