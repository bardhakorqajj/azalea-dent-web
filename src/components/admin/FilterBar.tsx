import { DateRangeField, type DateRangeLabels } from "./DateRangeField";
import { FilterForm } from "./FilterForm";
import { FilterPanel } from "./FilterPanel";
import { IconSearch } from "./Icons";
import { ListLink } from "./ListNavigation";
import { MultiSelectField } from "./MultiSelectField";
import { buttonClass } from "./Ui";

/**
 * Search and filters over a list, in one row — the same on every list page.
 *
 * A compact search field, and beside it a "Filtrat" button whose dropdown
 * holds every other filter (status, service, dates…), applied together with
 * its Apply button and put back as they were with Cancel. A page with nothing
 * but a search shows no button.
 *
 * A GET form: the filters end up in the address, so a filtered view can be
 * bookmarked or shared, and Back behaves. With JavaScript it applies in place
 * — the list changes, the page does not reload (`ListNavigation.tsx`).
 * Submitting resets to page 1 simply by not carrying `page`. Enter in the
 * search submits too: through the dropdown's Apply, the form's first submit
 * button, or with no dropdown as a form with a single field does.
 */

/**
 * A filter that can hold several values: a dropdown of options to tick, any
 * number at once, and none ticked means no filter. An option with an empty
 * value (an old "All") is left out, since ticking nothing is "all".
 */
export type FilterSelect = {
  name: string;
  label: string;
  /** The values ticked now. */
  values: string[];
  options: { value: string; label: string }[];
};

export function FilterBar({
  action,
  search,
  searchPlaceholder,
  searchLabel,
  selects = [],
  panel,
  dateRange,
  clearHref,
  clearLabel,
  hasFilters,
  children,
}: {
  action: string;
  search?: string;
  /** Leave out, with the label, for a list that has no search. */
  searchPlaceholder?: string;
  searchLabel?: string;
  selects?: FilterSelect[];
  /** The "Filtrat" dropdown's words; needed whenever there are selects. */
  panel?: {
    label: string;
    applyLabel: string;
    cancelLabel: string;
    /** A multi-select with nothing ticked: "Të gjitha". */
    allLabel: string;
    /** "{count} të zgjedhura". */
    selectedLabel: string;
  };
  dateRange?: {
    label: string;
    from?: string;
    to?: string;
    today: string;
    locale: string;
    labels: DateRangeLabels;
  };
  clearHref: string;
  clearLabel: string;
  hasFilters: boolean;
  /** At the end of the row, e.g. how many items the list holds. */
  children?: React.ReactNode;
}) {
  const activeCount =
    selects.filter((select) => select.values.length > 0).length +
    (dateRange?.from || dateRange?.to ? 1 : 0);
  const hasPanel = panel && (selects.length > 0 || dateRange);

  return (
    <div className="admin-divide border-b last:border-b-0">
      <FilterForm action={action} className="relative flex flex-wrap items-center gap-2 px-3 py-2.5 sm:px-4">
        {searchLabel && (
          <div className="relative min-w-0 flex-1 sm:w-52 sm:flex-none">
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
        )}

        {hasPanel && (
          <FilterPanel
            label={panel.label}
            applyLabel={panel.applyLabel}
            cancelLabel={panel.cancelLabel}
            activeCount={activeCount}
          >
            {selects.map((select) => (
              <MultiSelectField
                key={select.name}
                name={select.name}
                label={select.label}
                options={select.options.filter((option) => option.value !== "")}
                defaultValues={select.values}
                allLabel={panel.allLabel}
                selectedLabel={panel.selectedLabel}
              />
            ))}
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
        )}

        {hasFilters && (
          <ListLink href={clearHref} className={buttonClass("quiet", "sm", "min-h-9")}>
            {clearLabel}
          </ListLink>
        )}

        {children}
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
