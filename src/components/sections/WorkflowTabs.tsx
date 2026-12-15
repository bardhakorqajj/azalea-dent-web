"use client";

import { useId, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * The four steps of how the clinic works, as tabs: one short text at a time
 * instead of four paragraphs in a column. Arrow keys move between the tabs,
 * as in any tab list.
 */
export function WorkflowTabs({ items }: { items: { title: string; body: string }[] }) {
  const uid = useId();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (index: number) => {
    const next = (index + items.length) % items.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  const current = items[active];

  return (
    <div>
      <div
        role="tablist"
        aria-orientation="horizontal"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowDown") {
            event.preventDefault();
            select(active + 1);
          } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
            event.preventDefault();
            select(active - 1);
          } else if (event.key === "Home") {
            event.preventDefault();
            select(0);
          } else if (event.key === "End") {
            event.preventDefault();
            select(items.length - 1);
          }
        }}
      >
        {items.map((item, index) => {
          const selected = index === active;
          return (
            <button
              key={item.title}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`${uid}-tab-${index}`}
              aria-selected={selected}
              aria-controls={`${uid}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(index)}
              className={cn(
                "flex min-h-[5.5rem] flex-col items-start justify-between rounded-sm border p-4 text-left transition-all duration-300",
                selected
                  ? "border-gold-400/70 bg-bone-100/10 text-bone-50"
                  : "border-bone-100/12 text-bone-200/70 hover:border-bone-100/30 hover:text-bone-50",
              )}
            >
              <span
                className={cn(
                  "font-display text-[0.85rem] tabular-nums",
                  selected ? "text-gold-400" : "text-bone-300/60",
                )}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="mt-3 text-[0.95rem] leading-snug font-medium">{item.title}</span>
            </button>
          );
        })}
      </div>

      {current && (
        <div
          role="tabpanel"
          id={`${uid}-panel`}
          aria-labelledby={`${uid}-tab-${active}`}
          key={active}
          className="animate-[fade-up_0.45s_var(--ease-out-quint)] mt-6 rounded-sm border border-bone-100/10 bg-bone-100/[0.04] p-6 sm:p-7"
        >
          <h3 className="text-[1.35rem] leading-snug text-bone-50">{current.title}</h3>
          <p className="mt-3 max-w-xl text-[1rem] leading-relaxed text-bone-200/80">{current.body}</p>
        </div>
      )}
    </div>
  );
}
