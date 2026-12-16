"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";

import { cn } from "@/lib/utils";

export type PreviewSpace = {
  key: string;
  src: StaticImageData;
  alt: string;
  caption: string;
  focus?: string;
};

/**
 * The clinic's spaces in the hero: one large photograph, with a small switch
 * underneath to step between the treatment room, the waiting area and the
 * entrance. Every photo is rendered once and faded in place, so switching is
 * instant after the first load.
 */
export function HeroPreview({ spaces, label }: { spaces: PreviewSpace[]; label: string }) {
  const [active, setActive] = useState(0);

  return (
    <div className="relative h-full">
      <div className="relative h-full min-h-[20rem] overflow-hidden rounded-lg bg-ink-900 shadow-[0_40px_90px_-45px_rgba(20,23,26,0.55)] sm:min-h-[26rem]">
        {spaces.map((space, index) => (
          <Image
            key={space.key}
            src={space.src}
            alt={space.alt}
            placeholder="blur"
            priority={index === 0}
            fetchPriority={index === 0 ? "high" : "low"}
            sizes="(min-width: 1024px) 58vw, 100vw"
            aria-hidden={index !== active}
            className={cn(
              "absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out-quint",
              index === active ? "scale-100 opacity-100" : "scale-[1.03] opacity-0",
            )}
            style={{ objectPosition: space.focus }}
          />
        ))}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink-950/65 to-transparent"
        />

        <div
          role="group"
          aria-label={label}
          className="absolute inset-x-4 bottom-4 flex gap-1 overflow-x-auto rounded-full border border-bone-100/20 bg-ink-950/45 p-1 backdrop-blur-md [scrollbar-width:none] sm:inset-x-auto sm:left-5 sm:bottom-5"
        >
          {spaces.map((space, index) => (
            <button
              key={space.key}
              type="button"
              aria-pressed={index === active}
              onClick={() => setActive(index)}
              className={cn(
                "min-h-10 shrink-0 rounded-full px-4 text-[0.78rem] whitespace-nowrap transition-colors duration-300",
                index === active
                  ? "bg-bone-50 text-ink-900"
                  : "text-bone-100/85 hover:bg-bone-100/15 hover:text-bone-50",
              )}
            >
              {space.caption}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
