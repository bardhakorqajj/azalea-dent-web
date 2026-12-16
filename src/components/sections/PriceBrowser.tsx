"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { ChevronRight } from "@/components/ui/Icons";
import { formatPrice, type PriceGroup } from "@/content/prices";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

/** Lower-case and strip accents, so "mbushje" finds "Mbushje" and "kurore" finds "kurorë". */
function fold(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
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
    .map((word) =>
      word.length >= 4 ? word.replace(/[aeiouy]{1,2}$/, "") : word,
    );
}

/** Every query word must appear in the text. */
function matches(text: string, words: string[]): boolean {
  const haystack = fold(text);
  return words.every((word) => haystack.includes(word));
}

export type PriceBrowserLabels = {
  note: string;
  searchLabel: string;
  searchPlaceholder: string;
  noResults: string;
  filterLabel: string;
  all: string;
  aboutCategory: string;
};

/**
 * The price list: a search box, category chips and one numbered card per
 * category with its prices in two columns. Every row is in the server-rendered
 * HTML, so search engines and no-JS visitors get the whole list; typing a
 * search or picking a chip only narrows what shows.
 */
export function PriceBrowser({
  groups,
  locale,
  labels,
  groupHrefs,
}: {
  groups: PriceGroup[];
  locale: Locale;
  labels: PriceBrowserLabels;
  /** Treatment page for each group id, linked from its card heading. */
  groupHrefs: Record<string, string>;
}) {
  const baseId = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const words = stems(query);
  const searching = words.length > 0;

  const visible = groups
    .filter((group) => category === "all" || group.id === category)
    .map((group) => {
      const items = group.items.map((item, index) => ({
        item,
        key: `${group.id}/${index}`,
      }));
      if (!searching) return { group, items };
      const groupMatches =
        matches(group.title[locale], words) || matches(group.title.sq, words);
      return {
        group,
        items: groupMatches
          ? items
          : items.filter(
              ({ item }) =>
                matches(item.name[locale], words) ||
                matches(item.name.sq, words),
            ),
      };
    })
    .filter(({ items }) => items.length > 0);

  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <label htmlFor={`${baseId}-search`} className="sr-only">
            {labels.searchLabel}
          </label>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-ink-500 dark:text-bone-300"
          >
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            id={`${baseId}-search`}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={labels.searchPlaceholder}
            autoComplete="off"
            className="block h-12 w-full rounded-2xl border border-ink-900/10 bg-white pr-4 pl-11 text-[0.92rem] text-ink-900 shadow-[0_1px_2px_rgb(20_23_26/0.04)] placeholder:text-ink-500/80 focus:border-gold-500 focus:outline-none dark:border-bone-100/12 dark:bg-ink-900 dark:text-bone-50 dark:placeholder:text-bone-300/70 dark:focus:border-gold-400"
          />
        </div>
        <p className="flex items-center gap-2.5 rounded-2xl border border-ink-900/8 bg-bone-100 px-4 py-3 text-[0.82rem] leading-snug text-ink-600 md:max-w-sm dark:border-bone-100/10 dark:bg-ink-900 dark:text-bone-300">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500"
          />
          {labels.note}
        </p>
      </div>

      <div
        role="group"
        aria-label={labels.filterLabel}
        className="-mx-6 mt-4 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0"
      >
        {[
          { id: "all", label: labels.all },
          ...groups.map((group) => ({
            id: group.id,
            label: group.title[locale],
          })),
        ].map((chip) => (
          <button
            key={chip.id}
            type="button"
            aria-pressed={category === chip.id}
            onClick={() => setCategory(chip.id)}
            className={cn(
              "min-h-10 shrink-0 rounded-xl border px-4 text-[0.8rem] font-medium whitespace-nowrap transition-colors duration-300",
              category === chip.id
                ? "border-ink-900 bg-ink-900 text-bone-50 dark:border-gold-400 dark:bg-gold-400 dark:text-ink-950"
                : "border-ink-900/8 bg-bone-100 text-ink-700 hover:border-ink-900/30 dark:border-bone-100/10 dark:bg-ink-900 dark:text-bone-200 dark:hover:border-bone-100/40",
            )}
          >
            {chip.label}
          </button>
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-6">
        {visible.map(({ group, items }) => {
          const titleId = `${baseId}-${group.id}-title`;
          const href = groupHrefs[group.id];
          const number = String(groups.indexOf(group) + 1).padStart(2, "0");
          return (
            <section
              key={group.id}
              aria-labelledby={titleId}
              className="overflow-hidden rounded-3xl border border-ink-900/8 bg-white dark:border-bone-100/10 dark:bg-ink-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-ink-900/6 bg-bone-100 px-5 py-4 sm:px-6 dark:border-bone-100/8 dark:bg-ink-800">
                <div className="flex items-center gap-3.5">
                  <span className="rounded-md border border-ink-900/8 bg-bone-50 px-2 py-1 font-mono text-[0.7rem] font-medium text-gold-700 tabular-nums dark:border-bone-100/10 dark:bg-ink-900 dark:text-gold-400">
                    {number}
                  </span>
                  <h2
                    id={titleId}
                    className="font-display text-[1.3rem] leading-tight text-ink-900 sm:text-[1.45rem] dark:text-bone-50"
                  >
                    {group.title[locale]}
                  </h2>
                </div>
                {href && (
                  <Link
                    href={href}
                    className="inline-flex items-center gap-1.5 text-[0.8rem] font-medium text-gold-700 hover:text-ink-900 dark:text-gold-400 dark:hover:text-bone-50"
                  >
                    {labels.aboutCategory}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>

              <dl className="grid gap-x-16 px-5 py-4 sm:px-9 sm:py-6 md:grid-cols-2">
                {items.map(({ item, key }) => (
                  <div
                    key={key}
                    className="flex items-baseline justify-between gap-6 py-3"
                  >
                    <dt className="text-[0.92rem] leading-snug text-ink-700 dark:text-bone-200">
                      {item.name[locale]}
                    </dt>
                    <dd className="shrink-0 text-[0.98rem] font-semibold whitespace-nowrap text-ink-900 tabular-nums dark:text-bone-50">
                      {formatPrice(item.price)}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}
        {visible.length === 0 && (
          <p
            className="text-[0.95rem] text-ink-600 dark:text-bone-300"
            role="status"
          >
            {labels.noResults}
          </p>
        )}
      </div>
    </>
  );
}
