import { cn } from "@/lib/utils";

import { DateRangeField, type DateRangeLabels } from "./DateRangeField";
import { FilterForm } from "./FilterForm";
import { FilterPanel } from "./FilterPanel";
import { FilterTabs } from "./FilterTabs";
import { IconSearch } from "./Icons";
import { ListLink } from "./ListNavigation";
import { buttonClass } from "./Ui";

/**
 * Search and filters over a list, in one row.
 *
 * A GET form: the filters end up in the address, so a filtered view can be
 * bookmarked or shared, and Back behaves. With JavaScript it applies in place
 * — the list changes, the page does not reload (`ListNavigation.tsx`).
 * Submitting resets to page 1 simply by not carrying `page`.
 *
 * - `tabs` turns one filter (status, usually) into tabs above the search.
 * - `selects` sit in the toolbar and apply as they change, with each "all"
 *   option saying what it filters ("Status: All").
 * - With `panel`, the selects and the `dateRange` move into a "Filters"
 *   dropdown instead, applied together with its Apply button — for lists with
 *   more filters than fit in a row.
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
  panel,
  dateRange,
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
  /** Puts the selects and the date range in a "Filters" dropdown. */
  panel?: { label: string; applyLabel: string; cancelLabel: string };
  dateRange?: {
    label: string;
    from?: string;
    to?: string;
    today: string;
    locale: string;
    labels: DateRangeLabels;
  };
  submitLabel: string;
  clearHref: string;
  clearLabel: string;
  hasFilters: boolean;
  children?: React.ReactNode;
}) {
  /* What a tab's link carries over: every other filter as it is now. */
  const carried = new URLSearchParams();
  if (search) carried.set("q", search);
  for (const select of selects) if (select.value) carried.set(select.name, select.value);
  if (dateRange?.from) carried.set("from", dateRange.from);
  if (dateRange?.to) carried.set("to", dateRange.to);

  const tabHref = (value: string) => {
    const params = new URLSearchParams(carried);
    if (tabs && value) params.set(tabs.name, value);
    const query = params.toString();
    return query ? `${action}?${query}` : action;
  };

  const selectFields = selects.map((select) =>
    panel ? (
      <div key={select.name}>
        <label htmlFor={`filter-${select.name}`} className="admin-label mb-1">
          {select.label}
        </label>
        <select
          id={`filter-${select.name}`}
          name={select.name}
          defaultValue={select.value}
          className="admin-control admin-select"
        >
          {select.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    ) : (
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
    ),
  );

  const panelCount =
    selects.filter((select) => select.value).length +
    (dateRange?.from || dateRange?.to ? 1 : 0);

  return (
    <div className="admin-filterbar admin-divide border-b">
      {tabs && (
        <FilterTabs
          label={tabs.label}
          value={tabs.value}
          options={tabs.options.map((option) => ({ ...option, href: tabHref(option.value) }))}
        />
      )}

      <FilterForm action={action} className="flex flex-wrap items-center gap-2 px-3 py-2.5 sm:px-4">
        {tabs?.value && <input type="hidden" name={tabs.name} value={tabs.value} />}

        {/* Beside the Filtrat button the search stays compact, so the toolbar
            reads as two controls rather than one long field. */}
        <div
          className={cn(
            "relative min-w-0",
            panel ? "flex-1 sm:w-52 sm:flex-none" : "flex-1 basis-56",
          )}
        >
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

        {panel ? (
          <FilterPanel
            label={panel.label}
            applyLabel={panel.applyLabel}
            cancelLabel={panel.cancelLabel}
            activeCount={panelCount}
          >
            {selectFields}
            {dateRange && (
              <DateRangeField
                label={dateRange.label}
                defaultFrom={dateRange.from}
                defaultTo={dateRange.to}
                today={dateRange.today}
                {...calendarNames(dateRange.locale)}
                labels={dateRange.labels}
              />
            )}
          </FilterPanel>
        ) : (
          selectFields
        )}

        {children}

        <div className="flex flex-none gap-1">
          {/* With a panel there is no separate button: Enter in the search
              submits through the panel's Apply, the form's first submit. */}
          {!panel && (
            <button type="submit" className={buttonClass("secondary", "sm", "min-h-9")}>
              {submitLabel}
            </button>
          )}
          {hasFilters && (
            <ListLink href={clearHref} className={buttonClass("quiet", "sm", "min-h-9")}>
              {clearLabel}
            </ListLink>
          )}
        </div>
      </FilterForm>
    </div>
  );
}

/** Month and weekday names for the date picker, in the admin's language. */
function calendarNames(locale: string) {
  const name = (options: Intl.DateTimeFormatOptions, date: Date) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(date);
  return {
    monthNames: Array.from({ length: 12 }, (_, month) =>
      name({ month: "long" }, new Date(Date.UTC(2026, month, 1))),
    ),
    /* 5 January 2026 is a Monday. */
    weekdayNames: Array.from({ length: 7 }, (_, day) =>
      name({ weekday: "short" }, new Date(Date.UTC(2026, 0, 5 + day))),
    ),
  };
}
