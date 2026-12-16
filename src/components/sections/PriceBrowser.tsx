"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { ArrowRight, ChevronDown } from "@/components/ui/Icons";
import {
  formatPrice,
  lowestPrice,
  popularPriceNames,
  type PriceGroup,
} from "@/content/prices";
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
  popularTitle: string;
  from: string;
  aboutCategory: string;
};

/**
 * The price list: category chips, a search box and collapsible groups.
 *
 * Every row is in the server-rendered HTML whether its group is open or not
 * (closed groups use `hidden`), so search engines and no-JS visitors still get
 * the whole list. While a search is typed, only matching rows show and their
 * groups open on their own; clearing it returns to what the visitor had open.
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
  /** Treatment page for each group id, linked under its prices. */
  groupHrefs: Record<string, string>;
}) {
  const baseId = useId();
  // Every group starts open: the prices are what the visitor came for.
  const [open, setOpen] = useState<Set<string>>(
    () => new Set(groups.map((group) => group.id)),
  );
  const popular = popularPriceNames.flatMap((name) => {
    for (const group of groups) {
      const item = group.items.find((entry) => entry.name.sq === name);
      if (item) return [{ item, group }];
    }
    return [];
  });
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
      {popular.length > 0 && (
        <div className="mb-10">
          <h2 className="eyebrow font-sans text-gold-700 dark:text-gold-400">
            {labels.popularTitle}
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {popular.map(({ item, group }) => (
              <li key={item.name.sq}>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategory(group.id);
                    setOpen((current) => new Set(current).add(group.id));
                  }}
                  className="flex h-full w-full flex-col justify-between gap-4 rounded-2xl border border-ink-900/10 bg-bone-50 p-4 text-left transition-colors duration-300 hover:border-gold-500 dark:border-bone-100/12 dark:bg-ink-900 dark:hover:border-gold-400"
                >
                  <span className="text-[0.88rem] leading-snug text-ink-700 dark:text-bone-200">
                    {item.name[locale]}
                  </span>
                  <span className="font-display text-[1.6rem] leading-none text-ink-900 tabular-nums dark:text-bone-50">
                    {formatPrice(item.price)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-10">
        <p className="max-w-2xl border-l-2 border-gold-500 pl-5 text-[0.95rem] leading-relaxed text-ink-600 dark:border-gold-400 dark:text-bone-300">
          {labels.note}
        </p>

        <div className="relative w-full shrink-0 md:w-72">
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
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-500 dark:text-bone-300"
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
            className="h-11 w-full rounded-full border border-ink-900/15 bg-bone-50 pr-4 pl-10 text-[0.9rem] text-ink-900 placeholder:text-ink-500/80 focus:border-gold-500 focus:outline-none dark:border-bone-100/15 dark:bg-ink-900 dark:text-bone-50 dark:placeholder:text-bone-300/70 dark:focus:border-gold-400"
          />
        </div>
      </div>

      <div
        role="group"
        aria-label={labels.filterLabel}
        className="-mx-6 mt-7 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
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
            onClick={() => {
              setCategory(chip.id);
              if (chip.id !== "all")
                setOpen((current) => new Set(current).add(chip.id));
            }}
            className={cn(
              "min-h-10 shrink-0 rounded-full border px-4 text-[0.82rem] whitespace-nowrap transition-colors duration-300",
              category === chip.id
                ? "border-ink-900 bg-ink-900 text-bone-50 dark:border-gold-400 dark:bg-gold-400 dark:text-ink-950"
                : "border-ink-900/15 text-ink-700 hover:border-ink-900/40 dark:border-bone-100/15 dark:text-bone-200 dark:hover:border-bone-100/40",
            )}
          >
            {chip.label}
          </button>
        ))}
      </div>

      <div className="mt-8 grid items-start gap-x-12 lg:grid-cols-2">
        {visible.map(({ group, items }) => {
          const expanded =
            searching || category === group.id || open.has(group.id);
          const panelId = `${baseId}-${group.id}`;
          const href = groupHrefs[group.id];
          return (
            <section key={group.id} aria-labelledby={`${panelId}-title`}>
              <h2 id={`${panelId}-title`} className="m-0">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => toggle(group.id)}
                  disabled={searching || category === group.id}
                  className="eyebrow flex w-full items-center justify-between gap-4 border-b border-ink-900/15 py-4 text-left font-sans text-gold-700 transition-colors hover:text-ink-900 disabled:cursor-default dark:border-bone-100/15 dark:text-gold-400 dark:hover:text-bone-50"
                >
                  <span>{group.title[locale]}</span>
                  <span className="flex items-center gap-3 text-ink-500 dark:text-bone-300">
                    <span className="tabular-nums">
                      {labels.from} {formatPrice(lowestPrice(group))}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        expanded && "rotate-180",
                      )}
                    />
                  </span>
                </button>
              </h2>

              <div id={panelId} hidden={!expanded} className="pb-4">
                <dl>
                  {items.map(({ item, key }) => (
                    <div
                      key={key}
                      className="flex items-baseline justify-between gap-6 border-b border-ink-900/8 py-3 dark:border-bone-100/10"
                    >
                      <dt className="text-[0.95rem] leading-snug text-ink-700 dark:text-bone-200">
                        {item.name[locale]}
                      </dt>
                      <dd className="shrink-0 text-[0.95rem] font-medium whitespace-nowrap text-ink-900 tabular-nums dark:text-bone-50">
                        {formatPrice(item.price)}
                      </dd>
                    </div>
                  ))}
                </dl>
                {href && (
                  <Link
                    href={href}
                    className="mt-3 inline-flex items-center gap-2 text-[0.85rem] font-medium text-gold-700 hover:text-ink-900 dark:text-gold-400 dark:hover:text-bone-50"
                  >
                    {labels.aboutCategory}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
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
