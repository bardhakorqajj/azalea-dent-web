"use client";

import Image, { type StaticImageData } from "next/image";
import { useId, useState } from "react";

import { cn } from "@/lib/utils";

export type Hotspot = {
  title: string;
  body: string;
  /** The photograph the point sits on. */
  photo: { key: string; src: StaticImageData; alt: string };
  /** Position on a square crop of that photograph, in percent. */
  x: number;
  y: number;
};

/**
 * The clinic's rooms with a few marked points. Choosing a point, on the photo
 * or in the list beside it, shows its note and, when the point belongs to
 * another room, fades to that photograph. Every note is in the HTML from the
 * start; the list is the accessible way in, the dots are a shortcut.
 */
export function ClinicHotspots({
  hotspots,
  label,
}: {
  hotspots: Hotspot[];
  /** Accessible name for a dot, with `{title}` for the point's title. */
  label: string;
}) {
  const baseId = useId();
  const [active, setActive] = useState(0);
  const current = hotspots[active] ?? hotspots[0];
  const photos = hotspots
    .map((spot) => spot.photo)
    .filter((photo, index, all) => all.findIndex((other) => other.key === photo.key) === index);

  if (!current) return null;

  return (
    <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-ink-900 lg:col-span-7">
        {photos.map((photo) => (
          <Image
            key={photo.key}
            src={photo.src}
            alt={photo.alt}
            placeholder="blur"
            sizes="(min-width: 1024px) 55vw, 100vw"
            aria-hidden={photo.key !== current.photo.key}
            className={cn(
              "absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out-quint",
              photo.key === current.photo.key ? "opacity-100" : "opacity-0",
            )}
          />
        ))}

        {hotspots.map((spot, index) =>
          spot.photo.key === current.photo.key ? (
            <button
              key={spot.title}
              type="button"
              onClick={() => setActive(index)}
              aria-label={label.replace("{title}", spot.title)}
              aria-controls={`${baseId}-note-${index}`}
              aria-pressed={index === active}
              className="group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute h-9 w-9 rounded-full bg-bone-50/35 motion-safe:animate-ping",
                  index !== active && "hidden",
                )}
              />
              <span
                aria-hidden="true"
                className={cn(
                  "relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-bone-50 text-[0.72rem] font-medium shadow-[0_6px_18px_rgba(20,23,26,0.45)] transition-colors",
                  index === active
                    ? "bg-gold-500 text-bone-50"
                    : "bg-ink-950/55 text-bone-50 backdrop-blur-sm group-hover:bg-ink-950/80",
                )}
              >
                {index + 1}
              </span>
            </button>
          ) : null,
        )}
      </div>

      <div className="lg:col-span-5">
        <ol className="space-y-2">
          {hotspots.map((spot, index) => (
            <li key={spot.title}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-expanded={index === active}
                aria-controls={`${baseId}-note-${index}`}
                className={cn(
                  "flex w-full items-center gap-4 rounded-lg border px-4 py-3.5 text-left transition-colors duration-300",
                  index === active
                    ? "border-gold-500/60 bg-bone-50 dark:border-gold-400/50 dark:bg-ink-900"
                    : "border-transparent hover:border-ink-900/10 dark:hover:border-bone-100/12",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[0.8rem] font-medium tabular-nums transition-colors",
                    index === active
                      ? "bg-gold-500 text-bone-50"
                      : "bg-ink-900/6 text-ink-700 dark:bg-bone-100/10 dark:text-bone-200",
                  )}
                >
                  {index + 1}
                </span>
                <span className="text-[1.02rem] leading-snug text-ink-900 dark:text-bone-50">{spot.title}</span>
              </button>
              <p
                id={`${baseId}-note-${index}`}
                hidden={index !== active}
                className="px-4 pt-2 pb-3 pl-16 text-[0.98rem] leading-relaxed text-ink-600 motion-safe:animate-[fade-up_0.4s_ease-out] dark:text-bone-300"
              >
                {spot.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
