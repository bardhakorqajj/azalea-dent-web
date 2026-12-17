"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

import { adminNavigation, type AdminNavItem } from "@/admin/navigation";
import type { AdminDictionary } from "@/admin/get-dictionary";
import { cn } from "@/lib/utils";

import {
  IconAnalytics,
  IconArrowRight,
  IconCalendar,
  IconContent,
  IconDashboard,
  IconEnter,
  IconExternal,
  IconGallery,
  IconMessages,
  IconPatients,
  IconPlus,
  IconPromotions,
  IconReviews,
  IconSearch,
  IconServices,
  IconSettings,
  IconSocial,
  IconTeam,
  IconTreatments,
} from "./Icons";

/**
 * The command palette: ⌘K (Ctrl+K elsewhere) or "/" from anywhere in the
 * dashboard, then type to jump to a section, start a common task, or search
 * every record.
 *
 * It is an addition, not a replacement. The search field in the top bar is
 * still a plain GET form and works with no JavaScript; this is the faster
 * path for someone at a keyboard, and its last entry hands the query to the
 * same `/search` page.
 *
 * A native `<dialog>` opened with `showModal()`, so the focus trap, Escape
 * and the inert page behind it are the browser's work. The list follows the
 * combobox pattern — focus stays in the input, the arrow keys move
 * `aria-activedescendant` — so a screen reader announces each option as it
 * is reached.
 */

type PaletteLabels = AdminDictionary["palette"];
type NavLabels = AdminDictionary["nav"];
type DashboardLabels = Pick<
  AdminDictionary["dashboard"],
  "newAppointment" | "newPatient" | "viewCalendar"
>;

type Command = {
  id: string;
  label: string;
  group: "actions" | "navigate" | "search";
  icon: React.ReactNode;
  /** Extra words it should be found by, beyond its label. */
  keywords?: string;
  href: string;
  /** Opens in a new tab rather than navigating the dashboard. */
  external?: boolean;
};

const navIcons: Record<AdminNavItem["icon"], (props: { className?: string }) => React.ReactElement> = {
  dashboard: IconDashboard,
  calendar: IconCalendar,
  patients: IconPatients,
  services: IconServices,
  team: IconTeam,
  treatments: IconTreatments,
  social: IconSocial,
  content: IconContent,
  promotions: IconPromotions,
  reviews: IconReviews,
  gallery: IconGallery,
  messages: IconMessages,
  analytics: IconAnalytics,
  settings: IconSettings,
};

/** Lower case with accents stripped, so "pacientet" finds "Pacientët". */
function fold(value: string): string {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/**
 * The commands that match a query, best first: label starts with it, then
 * label contains it, then one of its keywords does. An empty query matches
 * everything, in the order given.
 */
function filterCommands(commands: Command[], query: string): Command[] {
  const needle = fold(query.trim());
  if (needle === "") return [...commands];

  return commands
    .map((command) => {
      const label = fold(command.label);
      const rank = label.startsWith(needle)
        ? 0
        : label.includes(needle)
          ? 1
          : fold(command.keywords ?? "").includes(needle)
            ? 2
            : -1;
      return { command, rank };
    })
    .filter((entry) => entry.rank >= 0)
    .sort((a, b) => a.rank - b.rank)
    .map((entry) => entry.command);
}

/* Whether this is a Mac, for the shortcut hint. Read through
   useSyncExternalStore so the server render ("Ctrl") and the first client
   render agree, and the hint corrects itself straight after hydration. */
const noop = () => () => {};
function useIsMac(): boolean {
  return useSyncExternalStore(
    noop,
    () => /Mac|iPhone|iPad/.test(navigator.userAgent),
    () => false,
  );
}

export function CommandPalette({
  labels,
  nav,
  dashboard,
  siteUrl,
}: {
  labels: PaletteLabels;
  nav: NavLabels;
  dashboard: DashboardLabels;
  siteUrl: string;
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listId = useId();
  const isMac = useIsMac();

  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const close = () => dialog.current?.close();

  const open = () => {
    const element = dialog.current;
    if (!element || element.open) return;
    setQuery("");
    setActive(0);
    element.showModal();
    input.current?.focus();
  };

  /* The global shortcuts. "/" only when nothing editable has focus, so it
     never swallows a slash typed into a form. */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.current?.open) close();
        else open();
        return;
      }

      if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const target = event.target as HTMLElement | null;
        const editable =
          target?.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName ?? "");
        if (editable) return;
        event.preventDefault();
        open();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  /* The commands are plain data — where each one goes — and `run` below is
     the one place that acts on them, from a click or Enter. */
  const actions: Command[] = [
    {
      id: "new-appointment",
      label: dashboard.newAppointment,
      group: "actions",
      icon: <IconPlus />,
      href: "/appointments/new",
    },
    {
      id: "new-patient",
      label: dashboard.newPatient,
      group: "actions",
      icon: <IconPlus />,
      href: "/patients/new",
    },
    {
      id: "calendar",
      label: dashboard.viewCalendar,
      group: "actions",
      icon: <IconCalendar />,
      href: "/appointments?view=calendar",
    },
    {
      id: "public-site",
      label: labels.openSite,
      group: "actions",
      icon: <IconExternal />,
      href: siteUrl,
      external: true,
    },
  ];

  const sections: Command[] = adminNavigation.flatMap((group) =>
    group.items.map((item) => {
      const Icon = navIcons[item.icon];
      return {
        id: `nav-${item.key}`,
        label: nav[item.label],
        group: "navigate" as const,
        icon: <Icon />,
        keywords: [item.key, group.label ? nav[group.label] : ""].join(" "),
        href: item.href,
      };
    }),
  );

  const results = filterCommands([...actions, ...sections], query);

  /* Always offered last, once something is typed: the full search, across
     every kind of record. */
  const trimmed = query.trim();
  if (trimmed !== "") {
    results.push({
      id: "search",
      label: labels.searchFor.replace("{query}", trimmed),
      group: "search",
      icon: <IconSearch />,
      href: `/search?q=${encodeURIComponent(trimmed)}`,
    });
  }

  const run = (command: Command | undefined) => {
    if (!command) return;
    dialog.current?.close();
    if (command.external) window.open(command.href, "_blank", "noopener,noreferrer");
    else router.push(command.href);
  };

  const current = Math.min(active, results.length - 1);

  /* Keep the highlighted option in view as the arrow keys move it. */
  useEffect(() => {
    list.current
      ?.querySelector<HTMLElement>(`[data-index="${current}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [current]);

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      run(results[current]);
    }
  };

  const groupLabel: Record<Command["group"], string> = {
    actions: labels.actions,
    navigate: labels.navigate,
    search: labels.search,
  };

  const optionId = (index: number) => `${listId}-option-${index}`;

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={labels.open}
        title={labels.open}
        className="admin-kbd absolute top-1/2 right-2 hidden -translate-y-1/2 cursor-pointer gap-0.5 hover:text-fg sm:inline-flex"
      >
        <span>{isMac ? "⌘" : "Ctrl"}</span>
        <span>K</span>
      </button>

      <dialog
        ref={dialog}
        aria-label={labels.open}
        className="admin-dialog admin-palette overflow-hidden"
        /* A click on the backdrop lands on the dialog element itself. */
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="admin-divide flex items-center gap-3 border-b px-4">
          <IconSearch className="h-5 w-5 shrink-0 text-fg-subtle" />
          <input
            ref={input}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={results.length > 0 ? optionId(current) : undefined}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKeyDown}
            placeholder={labels.placeholder}
            autoComplete="off"
            spellCheck={false}
            className="h-14 min-w-0 flex-1 bg-transparent text-[1rem] text-fg outline-none placeholder:text-fg-subtle focus-visible:outline-none"
          />
          <kbd className="admin-kbd">Esc</kbd>
        </div>

        <ul
          ref={list}
          id={listId}
          role="listbox"
          aria-label={labels.open}
          className="max-h-[min(60vh,26rem)] overflow-y-auto p-2"
        >
          {results.map((command, index) => {
            const startsGroup = index === 0 || results[index - 1]?.group !== command.group;
            const selected = index === current;

            return (
              <li key={command.id} role="presentation">
                {startsGroup && (
                  <p
                    role="presentation"
                    className="px-3 pt-2.5 pb-1.5 text-[0.6875rem] font-semibold tracking-[0.12em] text-fg-subtle uppercase"
                  >
                    {groupLabel[command.group]}
                  </p>
                )}
                <div
                  id={optionId(index)}
                  role="option"
                  aria-selected={selected}
                  data-index={index}
                  onMouseMove={() => {
                    if (!selected) setActive(index);
                  }}
                  onClick={() => run(command)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-[0.9375rem] text-fg",
                    selected && "bg-accent/14",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-line ring-inset",
                      selected ? "bg-surface-raised text-accent-fg" : "text-fg-muted",
                    )}
                  >
                    {command.icon}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{command.label}</span>
                  {selected && <IconArrowRight className="h-4 w-4 shrink-0 text-fg-subtle" />}
                </div>
              </li>
            );
          })}

          {results.length === 0 && (
            <li role="presentation" className="px-3 py-10 text-center text-[0.875rem] text-fg-subtle">
              {labels.empty}
            </li>
          )}
        </ul>

        <div className="admin-divide flex items-center gap-4 border-t bg-surface-muted px-4 py-2.5 text-[0.75rem] text-fg-subtle">
          <span className="flex items-center gap-1.5">
            <kbd className="admin-kbd">↑</kbd>
            <kbd className="admin-kbd">↓</kbd>
            {labels.hintNavigate}
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="admin-kbd">
              <IconEnter className="h-3 w-3" />
            </kbd>
            {labels.hintSelect}
          </span>
          <span className="ml-auto flex items-center gap-1.5">
            <kbd className="admin-kbd">Esc</kbd>
            {labels.hintClose}
          </span>
        </div>
      </dialog>
    </>
  );
}
