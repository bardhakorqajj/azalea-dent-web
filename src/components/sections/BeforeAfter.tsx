"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { cn } from "@/lib/utils";

export type BeforeAfterItem = {
  before: StaticImageData;
  after: StaticImageData;
  category: string;
  alt: string;
  caption: string;
};

type Labels = {
  before: string;
  after: string;
  slider: string;
  filter: string;
  all: string;
};

/**
 * One comparison: the "after" photograph with the "before" one laid over it
 * and clipped at a movable line. The line follows a drag or a tap anywhere on
 * the photo, and is a real slider for the keyboard and screen readers (arrow
 * keys, Page Up/Down, Home, End).
 */
function Comparison({ item, labels }: { item: BeforeAfterItem; labels: Labels }) {
  const frame = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);

  function moveTo(clientX: number) {
    const rect = frame.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    setPosition(Math.round(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100))));
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    moveTo(event.clientX);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const steps: Record<string, number> = {
      ArrowLeft: -2,
      ArrowDown: -2,
      ArrowRight: 2,
      ArrowUp: 2,
      PageDown: -10,
      PageUp: 10,
    };
    if (event.key in steps) setPosition((current) => Math.min(100, Math.max(0, current + steps[event.key]!)));
    else if (event.key === "Home") setPosition(0);
    else if (event.key === "End") setPosition(100);
    else return;
    event.preventDefault();
  }

  return (
    <figure>
      <div
        ref={frame}
        onPointerDown={onPointerDown}
        onPointerMove={(event) => dragging && moveTo(event.clientX)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className="relative aspect-[4/3] cursor-ew-resize touch-pan-y overflow-hidden rounded-lg bg-ink-900 select-none"
      >
        <Image
          src={item.after}
          alt={item.alt}
          placeholder="blur"
          sizes="(min-width: 1024px) 45vw, 100vw"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <Image
            src={item.before}
            alt=""
            placeholder="blur"
            sizes="(min-width: 1024px) 45vw, 100vw"
            draggable={false}
            className="h-full w-full object-cover"
          />
        </div>

        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-ink-950/55 px-3 py-1 text-[0.72rem] tracking-[0.12em] text-bone-50 uppercase backdrop-blur-sm">
          {labels.before}
        </span>
        <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-ink-950/55 px-3 py-1 text-[0.72rem] tracking-[0.12em] text-bone-50 uppercase backdrop-blur-sm">
          {labels.after}
        </span>

        <div
          role="slider"
          tabIndex={0}
          aria-label={`${labels.slider}: ${item.caption}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={position}
          aria-valuetext={`${labels.before} ${position}%, ${labels.after} ${100 - position}%`}
          onKeyDown={onKeyDown}
          className="group absolute inset-y-0 -ml-5 flex w-10 justify-center focus:outline-none"
          style={{ left: `${position}%` }}
        >
          <span aria-hidden="true" className="h-full w-0.5 bg-bone-50 shadow-[0_0_10px_rgba(20,23,26,0.4)]" />
          <span
            aria-hidden="true"
            className="absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border-2 border-bone-50 bg-ink-950/50 text-bone-50 backdrop-blur-sm transition-transform group-focus-visible:ring-2 group-focus-visible:ring-gold-400 group-focus-visible:ring-offset-2"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
              <path d="m9 7-5 5 5 5M15 7l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      </div>
      <figcaption className="mt-3 text-[0.95rem] leading-relaxed text-ink-600 dark:text-bone-300">
        {item.caption}
      </figcaption>
    </figure>
  );
}

/**
 * Before and after sliders with category chips. Renders nothing when there
 * are no cases, so the gallery page needs no special handling.
 */
export function BeforeAfter({
  items,
  categories,
  labels,
}: {
  items: BeforeAfterItem[];
  /** Chip id and label, in display order; only categories with a case are shown. */
  categories: { id: string; label: string }[];
  labels: Labels;
}) {
  const [category, setCategory] = useState("all");
  if (items.length === 0) return null;

  const present = categories.filter((chip) => items.some((item) => item.category === chip.id));
  const shown = items.filter((item) => category === "all" || item.category === category);

  return (
    <>
      {present.length > 1 && (
        <div role="group" aria-label={labels.filter} className="mb-8 flex flex-wrap gap-2">
          {[{ id: "all", label: labels.all }, ...present].map((chip) => (
            <button
              key={chip.id}
              type="button"
              aria-pressed={category === chip.id}
              onClick={() => setCategory(chip.id)}
              className={cn(
                "min-h-10 rounded-full border px-4 text-[0.82rem] transition-colors duration-300",
                category === chip.id
                  ? "border-ink-900 bg-ink-900 text-bone-50 dark:border-gold-400 dark:bg-gold-400 dark:text-ink-950"
                  : "border-ink-900/15 text-ink-700 hover:border-ink-900/40 dark:border-bone-100/15 dark:text-bone-200 dark:hover:border-bone-100/40",
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-10 md:grid-cols-2">
        {shown.map((item) => (
          <Comparison key={item.caption} item={item} labels={labels} />
        ))}
      </div>
    </>
  );
}
