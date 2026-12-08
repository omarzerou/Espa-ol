import { Avatar } from "@/components/account/avatar";
import { BUTTON_DANGER, BUTTON_GHOST, BUTTON_SMALL, CARD, FIELD } from "@/components/ui/styles";
import { AVATARS, stickerSrc } from "@/config/avatars";
import type { Locale } from "@/i18n/config";
import { ACCOUNT_COPY } from "@/i18n/app/account-copy";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { changeMyPassword, signOutEverywhere, updateMyProfile } from "@/lib/account/actions";
import { computeAccess } from "@/lib/auth/access";
import { requireUser } from "@/lib/auth/dal";
import type { Subscription } from "@/lib/auth/types";
import { formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

const STATUS_KEYS = ["saved", "error", "passwordChanged", "wrongPassword", "passwordShort", "phone"] as const;
type StatusKey = (typeof STATUS_KEYS)[number];

function Hidden({ lang }: { lang: Locale }) {
  return <input type="hidden" name="lang" value={lang} />;
}

// "My account" for every role: profile (name, sticker avatar, language), password,
// plan and history (students), and sign-out on every device.
export async function AccountPage({ lang, status }: { lang: Locale; status?: string | string[] }) {
  const ctx = await requireUser(lang);
  const copy = ACCOUNT_COPY[lang];
  const plans = ADMIN_COPY[lang].common.plans;
  const isStudent = ctx.profile.role === "student";
  const name = ctx.profile.full_name || ctx.email;

  let subs: Subscription[] = [];
  if (isStudent) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("subscriptions")
      .select("id, student_id, plan, starts_at, expires_at, notes")
      .eq("student_id", ctx.userId)
      .order("starts_at", { ascending: false })
      .returns<Subscription[]>();
    subs = data ?? [];
  }
  const access = computeAccess(subs);
  const statusKey = STATUS_KEYS.find((k) => k === status) as StatusKey | undefined;
  const good = statusKey === "saved" || statusKey === "passwordChanged";

  return (
    <div className="mx-auto max-w-2xl space-y-4 py-4">
      <header className="flex items-center gap-4">
        <Avatar name={name} avatar={ctx.profile.avatar} size={64} />
        <div className="min-w-0">
          <h1 className="text-[26px] font-semibold text-rose-900">{copy.title}</h1>
          <p className="text-[14px] text-muted">{copy.intro}</p>
        </div>
      </header>

      {statusKey ? (
        <p role={good ? "status" : "alert"} className={`rounded-2xl px-4 py-3 text-[14px] ${good ? "bg-mint text-mint-ink" : "bg-rose-50 text-rose-800 ring-1 ring-rose-200"}`}>
          {copy.status[statusKey]}
        </p>
      ) : null}

      <section className={CARD}>
        <h2 className="mb-4 text-[16px] font-semibold text-rose-900">{copy.profile}</h2>
        <form action={updateMyProfile} className="space-y-5">
          <Hidden lang={lang} />
          <label className="block text-[13.5px] text-muted">
            {copy.name}
            <input name="fullName" defaultValue={ctx.profile.full_name} maxLength={80} autoComplete="name" className={FIELD} />
          </label>
          <p className="text-[13px] text-subtle">{copy.email}: <span dir="ltr">{ctx.email}</span></p>
          <label className="block text-[13.5px] text-muted">
            {copy.phone}
            <input name="phone" type="tel" inputMode="tel" dir="ltr" defaultValue={ctx.profile.phone ?? ""} maxLength={20} autoComplete="tel" className={FIELD} />
            <span className="mt-1 block text-[12.5px] text-subtle">{copy.phoneHint}</span>
          </label>

          <fieldset>
            <legend className="text-[13.5px] text-muted">{copy.avatar}</legend>
            <p className="mt-0.5 text-[12.5px] text-subtle">{copy.avatarHint}</p>
            <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-9">
              <label className="flex aspect-square cursor-pointer items-center justify-center rounded-2xl bg-rose-50 text-[11px] text-rose-800 ring-1 ring-rose-100 has-[:checked]:ring-2 has-[:checked]:ring-rose-500 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-rose-400">
                <input type="radio" name="avatar" value="" defaultChecked={!ctx.profile.avatar} className="sr-only" />
                <span className="text-center font-semibold" title={copy.noAvatar}>Aa</span>
              </label>
              {AVATARS.map((a) => (
                <label key={a} className="flex aspect-square cursor-pointer items-center justify-center rounded-2xl bg-white ring-1 ring-rose-100 transition hover:bg-rose-50 has-[:checked]:bg-rose-50 has-[:checked]:ring-2 has-[:checked]:ring-rose-500 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-rose-400">
                  <input type="radio" name="avatar" value={a} defaultChecked={ctx.profile.avatar === a} className="sr-only" aria-label={a} />
                  {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVG sticker */}
                  <img src={stickerSrc(a)} alt="" width={30} height={30} />
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-[13.5px] text-muted">{copy.language}</legend>
            <div className="mt-2 flex gap-2">
              {(["ar", "es"] as const).map((l) => (
                <label key={l} className="cursor-pointer rounded-full px-4 py-2 text-[14px] ring-1 ring-rose-200 has-[:checked]:bg-rose-900 has-[:checked]:text-white has-[:checked]:ring-rose-900">
                  <input type="radio" name="locale" value={l} defaultChecked={lang === l} className="sr-only" />
                  {l === "ar" ? "العربية" : "Español"}
                </label>
              ))}
            </div>
          </fieldset>
          <button type="submit" className={BUTTON_SMALL}>{copy.save}</button>
        </form>
      </section>

      {isStudent ? (
        <section id="plan" className={`${CARD} scroll-mt-20`}>
          <h2 className="mb-3 text-[16px] font-semibold text-rose-900">{copy.plan}</h2>
          {access.status === "active" && access.plan ? (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-rose-50 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- local sticker */}
              <img src={stickerSrc(access.plan === "pro" ? "glowing-star" : "open-book")} alt="" width={40} height={40} />
              <div>
                <p className="text-[18px] font-semibold text-rose-900">{plans[access.plan]}</p>
                <p className="text-[13.5px] text-muted">{copy.validUntil} {formatDate(access.expiresAt, lang)}</p>
              </div>
            </div>
          ) : (
            <p className="text-[14px] text-muted">{copy.planNone}</p>
          )}
          {subs.length > 0 ? (
            <>
              <h3 className="mt-5 text-[13.5px] font-medium text-muted">{copy.history}</h3>
              <ul className="mt-2 divide-y divide-rose-100 text-[13.5px]">
                {subs.map((s) => (
                  <li key={s.id} className="flex justify-between gap-3 py-2">
                    <span className="font-medium text-ink">{plans[s.plan]}</span>
                    <span className="text-subtle">{formatDate(s.starts_at, lang)} <span aria-hidden="true" className="inline-block rtl:rotate-180">→</span> {formatDate(s.expires_at, lang)}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </section>
      ) : null}

      <section id="password" className={`${CARD} scroll-mt-20`}>
        <h2 className="mb-4 text-[16px] font-semibold text-rose-900">{copy.password}</h2>
        <form action={changeMyPassword} className="space-y-3">
          <Hidden lang={lang} />
          <input type="text" name="username" value={ctx.email} autoComplete="username" readOnly hidden />
          <label className="block text-[13.5px] text-muted">
            {copy.currentPassword}
            <input type="password" name="current" required autoComplete="current-password" className={FIELD} />
          </label>
          <label className="block text-[13.5px] text-muted">
            {copy.newPassword}
            <input type="password" name="password" required minLength={8} maxLength={72} autoComplete="new-password" className={FIELD} />
          </label>
          <label className="block text-[13.5px] text-muted">
            {copy.confirmPassword}
            <input type="password" name="confirm" required minLength={8} maxLength={72} autoComplete="new-password" className={FIELD} />
          </label>
          <button type="submit" className={BUTTON_GHOST}>{copy.changePassword}</button>
        </form>
      </section>

      <section className={CARD}>
        <h2 className="text-[16px] font-semibold text-rose-900">{copy.sessions}</h2>
        <p className="mt-1 text-[13.5px] text-muted">{copy.sessionsText}</p>
        <form action={signOutEverywhere} className="mt-4">
          <Hidden lang={lang} />
          <button type="submit" className={BUTTON_DANGER}>{copy.signOutAll}</button>
        </form>
      </section>
    </div>
  );
}
