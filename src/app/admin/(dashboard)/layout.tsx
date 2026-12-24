import { Suspense } from "react";

import { getAdminContext } from "@/admin/locale";
import { NavigationPending } from "@/components/admin/NavigationPending";
import { Sidebar, type NavCounts } from "@/components/admin/Sidebar";
import { AccountCard, Topbar } from "@/components/admin/Topbar";
import { Callout } from "@/components/admin/Ui";
import { UndoBar } from "@/components/admin/UndoBar";
import { getAdminAccount } from "@/lib/admin/account";
import { requireAdmin } from "@/lib/admin/auth";
import { readCsrfToken } from "@/lib/admin/session";
import { activityHref, recentActivity, unreadActivityCount } from "@/lib/db/repos/activity";
import { pendingAppointmentCount } from "@/lib/db/repos/appointments";
import { unreadMessageCount } from "@/lib/db/repos/messages";
import { postsForApprovalCount } from "@/lib/db/repos/social";
import { databaseStatus } from "@/lib/db/status";

/**
 * The dashboard shell: sidebar, top bar, and the guard in front of everything.
 *
 * `requireAdmin()` runs here, so every page in this route group is behind it —
 * but it is not the *only* place it runs. Each server action and API route
 * checks again, because those are reachable by a direct POST without this
 * layout ever rendering.
 */

/**
 * Nothing in the dashboard can be prerendered: every page of it is a view of
 * one signed-in person's data, read from the request's own cookie. Saying so
 * here keeps the build from attempting it — and from a build machine, which
 * has no session and may have no database, ever producing a cached page of it.
 */
export const dynamic = "force-dynamic";

import DashboardLoading from "./loading";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  const { dict, locale } = await getAdminContext();
  const status = await databaseStatus();

  /* The badge counts and the notification list, fetched together rather than
     one after another — they are independent, and the shell renders on every
     page in the dashboard. */
  const [pending, unreadMessages, forApproval, activity, unreadActivity, account, csrfToken] =
    await Promise.all([
      pendingAppointmentCount(),
      unreadMessageCount(),
      postsForApprovalCount(),
      recentActivity(8),
      unreadActivityCount(),
      getAdminAccount(),
      readCsrfToken(),
    ]);

  const counts: NavCounts = {
    pendingAppointments: pending,
    unreadMessages,
    postsForApproval: forApproval,
  };

  const dateFormatter = new Intl.DateTimeFormat("sq-AL", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

  const notifications = activity.map((row) => ({
    id: row.id,
    summary: row.summary,
    href: activityHref(row),
    createdAt: dateFormatter.format(row.created_at),
    unread: row.read_at === null,
  }));

  /* Rendered once and used twice: the fixed desktop aside, and the mobile
     panel inside the top bar's toggle. */
  const sidebar = (
    <Sidebar
      nav={dict.nav}
      counts={counts}
      footer={
        <AccountCard
          email={account?.email ?? null}
          csrfToken={csrfToken ?? ""}
          labels={dict.nav}
        />
      }
    />
  );

  return (
    <div className="min-h-screen lg:flex">
      <a
        href="#admin-main"
        className="sr-only rounded-lg bg-solid px-5 py-3 text-solid-fg focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100]"
      >
        {dict.nav.skipToContent}
      </a>

      {/* The fixed sidebar, desktop only. The mobile panel renders the same
          component inside the toggle in the top bar. */}
      <aside className="admin-divide hidden w-[var(--admin-sidebar)] shrink-0 border-r bg-surface lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebar}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          dict={dict}
          locale={locale}
          csrfToken={csrfToken ?? ""}
          sidebar={sidebar}
          notifications={notifications}
          unreadCount={unreadActivity}
          account={{ email: account?.email ?? null, name: account?.name ?? null }}
        />

        <main
          id="admin-main"
          className="mx-auto w-full max-w-[90rem] min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6"
        >
          {status.state !== "ready" && (
            <Callout tone="warning" title={dict.errors.databaseMissing} className="mb-6">
              {status.state === "unmigrated"
                ? dict.errors.migrationsMissingBody
                : dict.errors.databaseMissingBody}
            </Callout>
          )}

          <NavigationPending fallback={<DashboardLoading />}>{children}</NavigationPending>
        </main>

        {/* One undo bar for every section's deletes. */}
        <Suspense fallback={null}>
          <UndoBar
            csrfToken={csrfToken ?? ""}
            labels={{
              undo: dict.common.undo,
              undoDeleted: dict.common.undoDeleted,
              undone: dict.common.undone,
              undoGone: dict.common.undoGone,
              undoConflict: dict.common.undoConflict,
              close: dict.common.close,
              saving: dict.common.saving,
            }}
          />
        </Suspense>
      </div>
    </div>
  );
}
