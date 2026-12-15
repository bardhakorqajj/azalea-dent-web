"use client";

import { useId, useState } from "react";

import { useBooking } from "@/components/booking/BookingDrawer";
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

/** Which treatment each price group belongs to, so an estimate can preselect it in the booking drawer. */
const GROUP_SERVICE: Record<string, string> = {
  "e-pergjithshme": "stomatologji-e-pergjithshme",
  pedodonci: "pedodonci",
  "kirurgji-orale": "kirurgji-orale",
  endodonci: "endodonci",
  protetike: "protetike",
  estetike: "estetike-dentare",
  ortodonci: "ortodonci",
  parodontologji: "parodontologji",
};

export type PriceBrowserLabels = {
  note: string;
  searchLabel: string;
  searchPlaceholder: string;
  noResults: string;
  filterLabel: string;
  all: string;
  estimateTitle: string;
  estimateNote: string;
  countOne: string;
  countMany: string;
  estimateTotal: string;
  estimateSend: string;
  estimateClear: string;
  add: string;
  remove: string;
  estimateMessage: string;
  estimateEmpty: string;
};

/**
 * The price list: category chips, a search box and collapsible groups, with a
 * small + / - stepper on every row that adds the treatment to a non-binding
 * estimate. The estimate's total can be sent straight into the booking
 * drawer, where it arrives as the request's note.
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
}: {
  groups: PriceGroup[];
  locale: Locale;
  labels: PriceBrowserLabels;
}) {
  const baseId = useId();
  const { openBooking } = useBooking();
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  /* Quantity per item, keyed `groupId/index`. */
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const words = stems(query);
  const searching = words.length > 0;

  const visible = groups
    .filter((group) => category === "all" || group.id === category)
    .map((group) => {
      const items = group.items.map((item, index) => ({ item, key: `${group.id}/${index}` }));
      if (!searching) return { group, items };
      const groupMatches =
        matches(group.title[locale], words) || matches(group.title.sq, words);
      return {
        group,
        items: groupMatches
          ? items
          : items.filter(
              ({ item }) => matches(item.name[locale], words) || matches(item.name.sq, words),
            ),
      };
    })
    .filter(({ items }) => items.length > 0);

  const selected = groups.flatMap((group) =>
    group.items
      .map((item, index) => ({ group, item, qty: quantities[`${group.id}/${index}`] ?? 0 }))
      .filter(({ qty }) => qty > 0),
  );
  const count = selected.reduce((sum, { qty }) => sum + qty, 0);
  const total = selected.reduce((sum, { item, qty }) => sum + item.price * qty, 0);

  function toggle(id: string) {
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function change(key: string, delta: number) {
    setQuantities((current) => {
      const next = Math.max(0, Math.min(9, (current[key] ?? 0) + delta));
      return { ...current, [key]: next };
    });
  }

  function send() {
    const lines = selected.map(
      ({ item, qty }) => `- ${item.name[locale]}${qty > 1 ? ` x${qty}` : ""}: ${formatPrice(item.price * qty)}`,
    );
    const message = `${labels.estimateMessage}:\n${lines.join("\n")}\n${labels.estimateTotal}: ${formatPrice(total)}`;
    const services = new Set(selected.map(({ group }) => GROUP_SERVICE[group.id] ?? "other"));
    openBooking({
      service: services.size === 1 ? [...services][0] : "other",
      message,
    });
  }

  const countLabel = count === 1 ? labels.countOne : labels.countMany.replace("{count}", String(count));

  return (
    <>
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
        {[{ id: "all", label: labels.all }, ...groups.map((group) => ({ id: group.id, label: group.title[locale] }))].map(
          (chip) => (
            <button
              key={chip.id}
              type="button"
              aria-pressed={category === chip.id}
              onClick={() => {
                setCategory(chip.id);
                if (chip.id !== "all") setOpen((current) => new Set(current).add(chip.id));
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
          ),
        )}
      </div>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {visible.map(({ group, items }) => {
            const expanded = searching || category === group.id || open.has(group.id);
            const panelId = `${baseId}-${group.id}`;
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
                      <span className="tabular-nums">{items.length}</span>
                      <ChevronDown
                        className={cn("h-4 w-4 transition-transform duration-200", expanded && "rotate-180")}
                      />
                    </span>
                  </button>
                </h2>

                <dl id={panelId} hidden={!expanded} className="pb-4">
                  {items.map(({ item, key }) => {
                    const qty = quantities[key] ?? 0;
                    return (
                      <div
                        key={key}
                        className={cn(
                          "-mx-3 flex items-center justify-between gap-4 rounded-sm border-b border-ink-900/8 px-3 py-2.5 transition-colors dark:border-bone-100/10",
                          qty > 0 && "bg-gold-500/10 dark:bg-gold-400/10",
                        )}
                      >
                        <dt className="text-[0.95rem] leading-snug text-ink-700 dark:text-bone-200">
                          {item.name[locale]}
                        </dt>
                        <dd className="flex shrink-0 items-center gap-3">
                          <span className="text-[0.95rem] font-medium whitespace-nowrap text-ink-900 tabular-nums dark:text-bone-50">
                            {formatPrice(item.price)}
                          </span>
                          <span className="flex items-center rounded-full border border-ink-900/12 dark:border-bone-100/15">
                            <button
                              type="button"
                              onClick={() => change(key, -1)}
                              disabled={qty === 0}
                              aria-label={labels.remove.replace("{item}", item.name[locale])}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-[1rem] text-ink-700 transition-colors hover:bg-ink-900/6 disabled:opacity-30 dark:text-bone-200 dark:hover:bg-bone-100/10"
                            >
                              −
                            </button>
                            <span
                              aria-live="polite"
                              className="w-4 text-center text-[0.82rem] text-ink-900 tabular-nums dark:text-bone-50"
                            >
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => change(key, 1)}
                              aria-label={labels.add.replace("{item}", item.name[locale])}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-[1rem] text-ink-700 transition-colors hover:bg-ink-900/6 dark:text-bone-200 dark:hover:bg-bone-100/10"
                            >
                              +
                            </button>
                          </span>
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </section>
            );
          })}
          {visible.length === 0 && (
            <p className="text-[0.95rem] text-ink-600 dark:text-bone-300" role="status">
              {labels.noResults}
            </p>
          )}
        </div>

        {/* The estimate: a card beside the list on a wide screen, a bar along
            the bottom edge on a phone once something is added. */}
        <aside
          aria-label={labels.estimateTitle}
          className={cn(
            "lg:sticky lg:top-32 lg:col-span-4 lg:block",
            count === 0 && "hidden",
          )}
        >
          <div className="fixed inset-x-3 bottom-[calc(var(--mobile-bar)+0.5rem)] z-30 rounded-lg border border-ink-900/10 bg-bone-50/95 p-4 shadow-[0_20px_50px_-20px_rgba(20,23,26,0.45)] backdrop-blur-md lg:static lg:inset-auto lg:bg-bone-100 lg:p-6 lg:shadow-none lg:backdrop-blur-none dark:border-bone-100/12 dark:bg-ink-900/95 lg:dark:bg-ink-900">
            <p className="eyebrow hidden text-ink-500 lg:block dark:text-bone-300">{labels.estimateTitle}</p>
            {count === 0 ? (
              <p className="mt-3 text-[0.92rem] leading-relaxed text-ink-600 dark:text-bone-300">
                {labels.estimateEmpty}
              </p>
            ) : (
              <>
                <ul className="mt-3 hidden max-h-64 space-y-2 overflow-y-auto lg:block">
                  {selected.map(({ group, item, qty }) => (
                    <li
                      key={`${group.id}-${item.name.sq}`}
                      className="flex justify-between gap-4 text-[0.88rem] leading-snug text-ink-700 dark:text-bone-200"
                    >
                      <span>
                        {item.name[locale]}
                        {qty > 1 && <span className="text-ink-500 dark:text-bone-400"> x{qty}</span>}
                      </span>
                      <span className="shrink-0 tabular-nums">{formatPrice(item.price * qty)}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex items-end justify-between gap-4 lg:mt-5 lg:border-t lg:border-ink-900/10 lg:pt-4 lg:dark:border-bone-100/12">
                  <div>
                    <p className="text-[0.78rem] text-ink-500 dark:text-bone-300">
                      {labels.estimateTotal} · {countLabel}
                    </p>
                    <p className="mt-0.5 font-display text-[1.7rem] leading-none text-ink-900 tabular-nums dark:text-bone-50">
                      {formatPrice(total)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuantities({})}
                    className="text-[0.82rem] text-ink-600 underline underline-offset-4 hover:text-ink-900 dark:text-bone-300 dark:hover:text-bone-50"
                  >
                    {labels.estimateClear}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={send}
                  className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-sm bg-ink-900 px-6 text-[0.75rem] font-medium tracking-[0.14em] text-bone-50 uppercase transition-colors hover:bg-ink-700 dark:bg-gold-400 dark:text-ink-950 dark:hover:bg-gold-300"
                >
                  {labels.estimateSend}
                </button>
                <p className="mt-3 hidden text-[0.8rem] leading-relaxed text-ink-500 lg:block dark:text-bone-300">
                  {labels.estimateNote}
                </p>
              </>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
