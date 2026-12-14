"use client";

import { useId, useState } from "react";

import { ChevronDown } from "@/components/ui/Icons";
import { formatPrice, type PriceGroup } from "@/content/prices";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

/** Lower-case and strip accents, so "mbushje" finds "Mbushje" and "kurore" finds "kurorë". */
function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Query words reduced to a stem: Albanian endings change with the article
 * ("kurorë", "kurora", "kurorat"), so a trailing vowel or two is dropped from
 * any word long enough to keep its meaning.
 */
function stems(query: string): string[] {
  return fold(query)
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => (word.length >= 4 ? word.replace(/[aeiouy]{1,2}$/, "") : word));
}

/** Every query word must appear in the text. */
function matches(text: string, words: string[]): boolean {
  const haystack = fold(text);
  return words.every((word) => haystack.includes(word));
}

/**
 * The price list as collapsible groups, with a search box beside the note.
 *
 * Every row is in the server-rendered HTML whether its group is open or not
 * (closed groups use `hidden`), so search engines and no-JS visitors still get
 * the whole list. While a search is typed, only matching rows show and their
 * groups open on their own; clearing it returns to what the visitor had open.
 */
export function PriceBrowser({
  groups,
  locale,
  note,
  searchLabel,
  searchPlaceholder,
  noResults,
}: {
  groups: PriceGroup[];
  locale: Locale;
  note: string;
  searchLabel: string;
  searchPlaceholder: string;
  noResults: string;
}) {
  const baseId = useId();
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const [query, setQuery] = useState("");
  const words = stems(query);
  const searching = words.length > 0;

  const visible = groups
    .map((group) => {
      if (!searching) return { group, items: group.items };
      const groupMatches =
        matches(group.title[locale], words) || matches(group.title.sq, words);
      const items = groupMatches
        ? group.items
        : group.items.filter(
            (item) =>
              matches(item.name[locale], words) || matches(item.name.sq, words),
          );
      return { group, items };
    })
    .filter(({ items }) => items.length > 0);

  function toggle(id: string) {
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <>
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-10">
        <p className="max-w-2xl border-l-2 border-gold-500 pl-5 text-[0.95rem] leading-relaxed text-ink-600 dark:border-gold-400 dark:text-bone-300">
          {note}
        </p>

        <div className="relative w-full shrink-0 md:w-72">
          <label htmlFor={`${baseId}-search`} className="sr-only">
            {searchLabel}
          </label>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-500 dark:text-bone-300"
          >
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            id={`${baseId}-search`}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
            autoComplete="off"
            className="h-10 w-full rounded-sm border border-ink-900/15 bg-transparent pr-3 pl-9 text-[0.9rem] text-ink-900 placeholder:text-ink-500/80 focus:border-gold-500 focus:outline-none dark:border-bone-100/15 dark:text-bone-50 dark:placeholder:text-bone-300/70 dark:focus:border-gold-400"
          />
        </div>
      </div>

      <div className="mt-8 grid items-start gap-x-16 lg:grid-cols-2">
        {visible.map(({ group, items }) => {
          const expanded = searching || open.has(group.id);
          const panelId = `${baseId}-${group.id}`;
          return (
            <section key={group.id} aria-labelledby={`${panelId}-title`}>
              <h2 id={`${panelId}-title`} className="m-0">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => toggle(group.id)}
                  disabled={searching}
                  className="eyebrow flex w-full items-center justify-between gap-4 border-b border-ink-900/15 py-4 text-left font-sans text-gold-700 transition-colors hover:text-ink-900 disabled:cursor-default dark:border-bone-100/15 dark:text-gold-400 dark:hover:text-bone-50"
                >
                  <span>{group.title[locale]}</span>
                  <span className="flex items-center gap-3 text-ink-500 dark:text-bone-300">
                    <span className="tabular-nums">{items.length}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        expanded && "rotate-180",
                      )}
                    />
                  </span>
                </button>
              </h2>

              <dl id={panelId} hidden={!expanded} className="pb-4">
                {items.map((item) => (
                  <div
                    key={item.name.sq}
                    className="flex items-baseline justify-between gap-6 border-b border-ink-900/8 py-3.5 dark:border-bone-100/10"
                  >
                    <dt className="text-[0.98rem] leading-snug text-ink-700 dark:text-bone-200">
                      {item.name[locale]}
                    </dt>
                    <dd className="shrink-0 text-[0.98rem] font-medium whitespace-nowrap text-ink-900 tabular-nums dark:text-bone-50">
                      {formatPrice(item.price)}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}
      </div>

      {visible.length === 0 && (
        <p className="mt-8 text-[0.95rem] text-ink-600 dark:text-bone-300" role="status">
          {noResults}
        </p>
      )}
    </>
  );
}
