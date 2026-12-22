"use client";

import { useState } from "react";

type Filter = "all" | "appointment" | "treatment";

/**
 * The All / Appointments / Treatments switch above a patient's timeline.
 *
 * The entries are rendered on the server; this only hides the kinds not
 * asked for, through the `data-filter` attribute and the CSS beside it, so
 * switching is instant and needs no request.
 */
export function TimelineFilter({
  labels,
  children,
}: {
  labels: Record<Filter, string>;
  children: React.ReactNode;
}) {
  const [filter, setFilter] = useState<Filter>("all");

  return (
    <div data-filter={filter} className="admin-timeline">
      <div role="radiogroup" className="admin-card mx-4 mt-3 inline-flex overflow-hidden p-0.5 sm:mx-5">
        {(Object.keys(labels) as Filter[]).map((key) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={filter === key}
            onClick={() => setFilter(key)}
            className={
              "rounded-sm px-3 py-1 text-[0.8125rem] font-medium transition-colors " +
              (filter === key ? "bg-solid text-solid-fg" : "text-fg-muted hover:text-fg")
            }
          >
            {labels[key]}
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}
