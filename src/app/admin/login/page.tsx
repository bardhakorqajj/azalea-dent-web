import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getAdminContext } from "@/admin/locale";
import { Callout } from "@/components/admin/Ui";
import { AzaleaMark } from "@/components/ui/AzaleaMark";
import { clinic } from "@/content/clinic";
import { adminAccountAvailable } from "@/lib/admin/account";
import { getAdminSession } from "@/lib/admin/auth";
import { adminHostConfigured } from "@/lib/admin/host";
import { databaseStatus } from "@/lib/db/status";

import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Hyr",
  robots: { index: false, follow: false },
};

/**
 * The one page of the dashboard that is served without a session.
 *
 * It reports an unconfigured deployment plainly — a missing database, an
 * un-migrated schema, no admin account yet — because those are the operator's
 * problem and a generic "wrong password" would send them looking in the wrong
 * place. It never reveals whether a particular *email* exists.
 */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; notice?: string }>;
}) {
  const { next, notice } = await searchParams;
  const { dict } = await getAdminContext();

  /* Already signed in: no reason to show a login form. */
  if (await getAdminSession()) redirect("/admin");

  const status = await databaseStatus();
  const accountReady = status.state === "ready" ? await adminAccountAvailable() : false;

  return (
    <div className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 py-12">
      {/* A soft wash of the oak accent behind the card — the only decoration
          on the page, and gone for anyone printing it. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60rem_32rem_at_50%_-8rem,color-mix(in_oklab,var(--admin-accent)_22%,transparent),transparent_70%)] print:hidden"
      />

      <main className="w-full max-w-[25rem]">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface shadow-raised ring-1 ring-line">
            <AzaleaMark className="h-9 w-9 text-accent" />
          </span>
          <h1 className="mt-6 font-display text-[1.875rem] leading-tight text-fg">
            {dict.auth.signInTitle}
          </h1>
          <p className="mt-1.5 text-[0.9375rem] text-fg-muted">{dict.auth.signInSubtitle}</p>
        </div>

        <div className="admin-card px-6 py-7 shadow-raised sm:px-8">
          {notice === "signed_out" && (
            <Callout tone="success" className="mb-5">
              {dict.auth.signedOut}
            </Callout>
          )}

          {status.state === "missing" && (
            <Callout tone="warning" title={dict.errors.databaseMissing}>
              {dict.errors.databaseMissingBody}
            </Callout>
          )}

          {status.state === "unreachable" && (
            <Callout tone="danger" title={dict.errors.databaseMissing}>
              {dict.auth.noDatabase}
            </Callout>
          )}

          {status.state === "unmigrated" && (
            <Callout tone="warning" title={dict.errors.migrationsMissing}>
              {dict.errors.migrationsMissingBody}
            </Callout>
          )}

          {status.state === "ready" && !accountReady && (
            <Callout tone="warning">{dict.auth.notConfigured}</Callout>
          )}

          {status.state === "ready" && accountReady && (
            <LoginForm labels={dict.auth} next={next} />
          )}
        </div>

        {/* On a development machine the dashboard shares the site's hostname.
            Saying so avoids the impression that the domain split is missing. */}
        {!adminHostConfigured() && (
          <p className="mt-6 text-center text-[0.75rem] leading-relaxed text-fg-subtle">
            ADMIN_HOST is not set, so the dashboard is being served from this
            hostname. In production it answers only on its own subdomain.
          </p>
        )}

        <p className="mt-8 text-center text-[0.75rem] text-fg-subtle">
          {clinic.name} · {clinic.descriptor}
        </p>
      </main>
    </div>
  );
}
