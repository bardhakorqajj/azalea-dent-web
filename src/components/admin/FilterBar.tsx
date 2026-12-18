import Link from "next/link";

import { cn } from "@/lib/utils";

import { AutoSubmitForm } from "./AutoSubmitForm";
import { IconSearch } from "./Icons";
import { buttonClass } from "./Ui";

/**
 * Search and filters over a list, in one row.
 *
 * A plain GET form: the filters end up in the address, so a filtered view can
 * be bookmarked or shared, the Back button behaves, and none of it needs
 * JavaScript. Submitting resets to page 1 simply by not carrying `page`.
 *
 * With JavaScript a dropdown or date applies as soon as it changes, so the
 * Filter button is only needed after typing a search (and Enter does that).
 *
 * Labels are kept for screen readers but not shown: each dropdown's "all"
 * option says what it filters ("Status: All"), which tells a sighted user the
 * same thing in a third of the space.
 *
 * `tabs` turns one of the selects into a row of tabs above the search — for
 * the filter people switch most, usually status — each with its own link so it
 * works with one click and without JavaScript.
 */

export type FilterSelect = {
  name: string;
  label: string;
  value: string;
  options: { value: string; label: string; count?: number }[];
};

export function FilterBar({
  action,
  search,
  searchPlaceholder,
  searchLabel,
  selects = [],
  tabs,
  dateFrom,
  dateTo,
  dateLabels,
  submitLabel,
  clearHref,
  clearLabel,
  hasFilters,
  children,
}: {
  action: string;
  search?: string;
  searchPlaceholder: string;
  searchLabel: string;
  selects?: FilterSelect[];
  /** Shown as tabs rather than a dropdown. */
  tabs?: FilterSelect;
  dateFrom?: string;
  dateTo?: string;
  dateLabels?: { from: string; to: string };
  submitLabel: string;
  clearHref: string;
  clearLabel: string;
  hasFilters: boolean;
  children?: React.ReactNode;
}) {
  /* What the tabs' links carry over: every other filter as it is now. */
  const carried = new URLSearchParams();
  if (search) carried.set("q", search);
  for (const select of selects) if (select.value) carried.set(select.name, select.value);
  if (dateFrom) carried.set("from", dateFrom);
  if (dateTo) carried.set("to", dateTo);

  const tabHref = (value: string) => {
    const params = new URLSearchParams(carried);
    if (tabs && value) params.set(tabs.name, value);
    const query = params.toString();
    return query ? `${action}?${query}` : action;
  };

  return (
    <div className="admin-divide border-b">
      {tabs && (
        <nav
          aria-label={tabs.label}
          className="admin-divide flex gap-1 overflow-x-auto border-b px-3 pt-2 [scrollbar-width:none] sm:px-4"
        >
          {tabs.options.map((option) => {
            const current = option.value === tabs.value;
            return (
              <Link
                key={option.value}
                href={tabHref(option.value)}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "relative -mb-px inline-flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 pt-1.5 pb-2 text-[0.8125rem] font-medium whitespace-nowrap transition-colors",
                  current
                    ? "border-accent text-fg"
                    : "border-transparent text-fg-muted hover:text-fg",
                )}
              >
                {option.label}
                {option.count !== undefined && option.count > 0 && (
                  <span
                    className={cn(
                      "tnum rounded-full px-1.5 py-px text-[0.6875rem] font-semibold",
                      current ? "bg-accent/20 text-accent-fg" : "bg-fg/[0.07] text-fg-muted",
                    )}
                  >
                    {option.count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      )}

      <AutoSubmitForm action={action} method="get" className="flex flex-wrap items-center gap-2 px-3 py-2.5 sm:px-4">
        {tabs?.value && <input type="hidden" name={tabs.name} value={tabs.value} />}

        <div className="relative min-w-0 flex-1 basis-56">
          <label htmlFor="filter-q" className="sr-only">
            {searchLabel}
          </label>
          <IconSearch className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
          <input
            id="filter-q"
            name="q"
            type="search"
            defaultValue={search ?? ""}
            placeholder={searchPlaceholder}
            className="admin-control min-h-9 py-1.5 pl-9 text-[0.875rem]"
          />
        </div>

        {selects.map((select) => (
          <div key={select.name} className="min-w-0 flex-none">
            <label htmlFor={`filter-${select.name}`} className="sr-only">
              {select.label}
            </label>
            <select
              id={`filter-${select.name}`}
              name={select.name}
              defaultValue={select.value}
              className={cn(
                "admin-control admin-select min-h-9 w-auto max-w-[15rem] py-1.5 text-[0.875rem]",
                select.value && "border-accent/60 bg-accent/[0.06]",
              )}
            >
              {select.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.value === "" ? `${select.label}: ${option.label}` : option.label}
                </option>
              ))}
            </select>
          </div>
        ))}

        {dateLabels && (
          <div className="flex flex-none items-center gap-1.5">
            <label htmlFor="filter-from" className="text-[0.8125rem] text-fg-muted">
              {dateLabels.from}
            </label>
            <input
              id="filter-from"
              name="from"
              type="date"
              defaultValue={dateFrom ?? ""}
              className="admin-control min-h-9 w-[9.75rem] py-1.5 text-[0.875rem]"
            />
            <label htmlFor="filter-to" className="text-[0.8125rem] text-fg-muted">
              {dateLabels.to}
            </label>
            <input
              id="filter-to"
              name="to"
              type="date"
              defaultValue={dateTo ?? ""}
              className="admin-control min-h-9 w-[9.75rem] py-1.5 text-[0.875rem]"
            />
          </div>
        )}

        {children}

        <div className="flex flex-none gap-1">
          <button type="submit" className={buttonClass("secondary", "sm", "min-h-9")}>
            {submitLabel}
          </button>
          {hasFilters && (
            <Link href={clearHref} className={buttonClass("quiet", "sm", "min-h-9")}>
              {clearLabel}
            </Link>
          )}
        </div>
      </AutoSubmitForm>
    </div>
  );
}
