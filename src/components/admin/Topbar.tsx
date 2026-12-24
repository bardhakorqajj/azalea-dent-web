import Link from "next/link";

import { setAdminLocaleAction, signOutAction } from "@/app/admin/(dashboard)/actions";
import type { AdminDictionary } from "@/admin/get-dictionary";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { locales, localeNames, type Locale } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

import { AccountMenu } from "./AccountMenu";
import { CommandPalette } from "./CommandPalette";
import { IconExternal, IconLogout, IconSearch } from "./Icons";
import { NotificationsMenu, type NotificationItem } from "./NotificationsMenu";
import { SidebarToggle } from "./SidebarToggle";
import { buttonClass } from "./Ui";

/**
 * The bar across the top: the mobile menu button, global search (and the
 * command palette behind ⌘K), notifications, and the language and theme
 * switches, and the signed-in account with signing out (`AccountMenu`). The
 * account is also at the foot of the sidebar — see `AccountCard`.
 *
 * Search is a GET form pointing at `/search`, so it works before hydration and
 * a result page has a real address.
 */
export function Topbar({
  dict,
  locale,
  csrfToken,
  sidebar,
  notifications,
  unreadCount,
  searchQuery,
  account,
}: {
  dict: AdminDictionary;
  locale: Locale;
  csrfToken: string;
  /** The same sidebar markup, for the mobile panel. */
  sidebar: React.ReactNode;
  notifications: NotificationItem[];
  unreadCount: number;
  searchQuery?: string;
  account: { email: string | null; name: string | null };
}) {
  const otherLocale: Locale = locales.find((candidate) => candidate !== locale) ?? locale;

  return (
    <header className="admin-divide sticky top-0 z-30 border-b bg-canvas/80 backdrop-blur-md backdrop-saturate-150">
      <div className="flex h-[var(--admin-topbar)] items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <SidebarToggle openLabel={dict.nav.openMenu} closeLabel={dict.nav.closeMenu}>
          {sidebar}
        </SidebarToggle>

        <form action="/search" method="get" className="min-w-0 flex-1 sm:max-w-md">
          <label htmlFor="admin-search" className="sr-only">
            {dict.common.search}
          </label>
          <div className="relative">
            <IconSearch className="pointer-events-none absolute top-1/2 left-3 h-[1.0625rem] w-[1.0625rem] -translate-y-1/2 text-fg-subtle" />
            <input
              id="admin-search"
              name="q"
              type="search"
              defaultValue={searchQuery ?? ""}
              placeholder={dict.common.searchPlaceholder}
              className="admin-control min-h-10 rounded-full bg-surface pr-3 pl-10 sm:pr-20 text-[0.875rem] dark:bg-surface"
            />
            <CommandPalette
              labels={dict.palette}
              nav={dict.nav}
              dashboard={{
                newAppointment: dict.dashboard.newAppointment,
                newPatient: dict.dashboard.newPatient,
                viewCalendar: dict.dashboard.viewCalendar,
              }}
              siteUrl={siteUrl()}
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
          <NotificationsMenu
            labels={dict.notifications}
            items={notifications}
            unreadCount={unreadCount}
            csrfToken={csrfToken}
          />

          {/* Opens the public website, so a change can be checked at once. */}
          <a
            href={siteUrl()}
            target="_blank"
            rel="noopener noreferrer"
            title={dict.common.onPublicSite}
            aria-label={dict.common.onPublicSite}
            className={cn(buttonClass("quiet", "sm"), "hidden sm:inline-flex")}
          >
            <IconExternal />
          </a>

          <ThemeToggle labels={dict.theme} />

          {/* One button per switch rather than a select, so it works with no
              JavaScript: the action sets a cookie and the layout re-renders. */}
          <form action={setAdminLocaleAction}>
            <input type="hidden" name="csrf" value={csrfToken} />
            <input type="hidden" name="locale" value={otherLocale} />
            <button
              type="submit"
              title={localeNames[otherLocale]}
              className={cn(
                buttonClass("quiet", "sm"),
                "text-[0.6875rem] font-semibold tracking-[0.1em] uppercase",
              )}
            >
              {otherLocale}
            </button>
          </form>

          <AccountMenu
            email={account.email}
            name={account.name}
            csrfToken={csrfToken}
            labels={dict.nav}
          />
        </div>
      </div>
    </header>
  );
}

/**
 * The signed-in account, pinned to the foot of the sidebar: initials, the
 * address (a link to the account settings) and a sign-out button.
 */
export function AccountCard({
  email,
  csrfToken,
  labels,
}: {
  email: string | null;
  csrfToken: string;
  labels: Pick<AdminDictionary["nav"], "account" | "signOut" | "signedInAs">;
}) {
  const initials = (email ?? "?").slice(0, 2).toUpperCase();

  return (
    <div className="flex items-center gap-2.5 rounded-xl p-1.5">
      <Link
        href="/settings?tab=account"
        title={email ?? labels.account}
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1 transition-colors hover:bg-fg/[0.05]"
      >
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold-300 to-oak-500 text-[0.75rem] font-semibold text-ink-950"
        >
          {initials}
        </span>
        <span className="min-w-0">
          <span className="block text-[0.6875rem] text-fg-subtle">{labels.signedInAs}</span>
          <span className="block truncate text-[0.8125rem] font-medium text-fg">
            {email ?? labels.account}
          </span>
        </span>
      </Link>

      <form action={signOutAction}>
        <input type="hidden" name="csrf" value={csrfToken} />
        <button
          type="submit"
          title={labels.signOut}
          aria-label={labels.signOut}
          className={buttonClass("quiet", "sm", "w-9 px-0")}
        >
          <IconLogout />
        </button>
      </form>
    </div>
  );
}
