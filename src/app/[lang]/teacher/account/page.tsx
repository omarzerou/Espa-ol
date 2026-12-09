import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AccountPage } from "@/components/account/account-page";
import { isLocale } from "@/i18n/config";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function Page({ params, searchParams }: PageProps<"/[lang]/teacher/account">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { status } = await searchParams;
  return (
    <div className="w-full max-w-4xl">
      <Suspense fallback={null}>
        <AccountPage lang={lang} status={status} />
      </Suspense>
    </div>
  );
}
