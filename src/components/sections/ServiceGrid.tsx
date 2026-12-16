"use client";

import Link from "next/link";
import { useState } from "react";

import {
  SERVICE_CATEGORIES,
  serviceCategory,
  type ServiceCategory,
} from "@/content/service-categories";
import { cn } from "@/lib/utils";

type Item = { slug: string; href: string; title: string; summary: string; number: number };

/**
 * The treatment cards, with a row of category chips above them that narrow
 * the grid in place. "All" is the default, so every treatment is visible and
 * linked before anyone touches a filter.
 */
export function ServiceGrid({
  items,
  categories,
  filterLabel,
  filterable,
}: {
  items: Item[];
  categories: Record<"all" | ServiceCategory, string>;
  filterLabel: string;
  filterable: boolean;
}) {
  const [filter, setFilter] = useState<"all" | ServiceCategory>("all");

  /* Only the groups that have a treatment in them get a chip. */
  const present = SERVICE_CATEGORIES.filter((category) =>
    items.some((item) => serviceCategory[item.slug] === category),
  );
  const shown =
    filter === "all" ? items : items.filter((item) => serviceCategory[item.slug] === filter);

  return (
    <div className="mt-9 lg:mt-11">
      {filterable && present.length > 1 && (
        <div
          role="group"
          aria-label={filterLabel}
          className="-mx-6 mb-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {(["all", ...present] as const).map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={filter === category}
              onClick={() => setFilter(category)}
              className={cn(
                "min-h-10 shrink-0 rounded-full border px-4 text-[0.82rem] whitespace-nowrap transition-colors duration-300",
                filter === category
                  ? "border-ink-900 bg-ink-900 text-bone-50 dark:border-gold-400 dark:bg-gold-400 dark:text-ink-950"
                  : "border-ink-900/15 text-ink-700 hover:border-ink-900/40 dark:border-bone-100/15 dark:text-bone-200 dark:hover:border-bone-100/40",
              )}
            >
              {categories[category]}
            </button>
          ))}
        </div>
      )}

      <ul aria-live="polite" className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {shown.map((item) => (
          <li key={item.slug} className="flex animate-[fade-up_0.4s_var(--ease-out-quint)]">
            <Link
              href={item.href}
              className="group flex w-full flex-col rounded-lg border border-ink-900/10 bg-bone-100/70 px-5 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-500/60 hover:bg-bone-100 hover:shadow-[0_18px_40px_-24px_rgba(20,23,26,0.35)] sm:p-6 dark:border-bone-100/10 dark:bg-ink-900/60 dark:hover:border-gold-400/50 dark:hover:bg-ink-900"
            >
              <span className="hidden items-center justify-between sm:flex">
                <span
                  aria-hidden="true"
                  className="font-display text-[0.9rem] text-gold-700 tabular-nums dark:text-gold-400"
                >
                  {String(item.number).padStart(2, "0")}
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-ink-900/12 text-ink-500 transition-colors duration-300 group-hover:border-gold-500 group-hover:bg-gold-500 group-hover:text-ink-950 dark:border-bone-100/15 dark:text-bone-300 dark:group-hover:border-gold-400 dark:group-hover:bg-gold-400"
                >
                  &rarr;
                </span>
              </span>
              {/* On a phone the number row is dropped and a small arrow sits
                  beside the title, so each card stays short. */}
              <span className="flex items-start justify-between gap-4 sm:mt-4">
                <span className="font-display text-[1.2rem] leading-snug text-ink-900 sm:text-[1.3rem] dark:text-bone-50">
                  {item.title}
                </span>
                <span aria-hidden="true" className="mt-0.5 text-gold-700 sm:hidden dark:text-gold-400">
                  &rarr;
                </span>
              </span>
              <span className="mt-1.5 block text-[0.9rem] leading-relaxed text-ink-600 sm:mt-2 sm:text-[0.92rem] dark:text-bone-300">
                {item.summary}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
