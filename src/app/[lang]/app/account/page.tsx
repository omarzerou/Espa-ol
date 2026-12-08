import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { AccountPage } from "@/components/account/account-page";
import { isLocale } from "@/i18n/config";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function Page({ params, searchParams }: PageProps<"/[lang]/app/account">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { status } = await searchParams;
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AccountPage lang={lang} status={status} />
    </Suspense>
  );
}
