"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { ChevronLeft, ChevronRight, Close } from "@/components/ui/Icons";
import {
  galleryOrder,
  isImportedPhoto,
  photos,
  type Photo,
} from "@/content/images";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { cn, interpolate } from "@/lib/utils";

/** The clinic's rooms, in the order a patient meets them. */
const CLINIC_PHOTOS: Photo[] = galleryOrder.map((key) => photos[key]);

/** Where a tile sits relative to the front one, on a ring: 0 is the front. */
function ringOffset(index: number, front: number, total: number): number {
  let d = (((index - front) % total) + total) % total;
  if (d > total / 2) d -= total;
  return d;
}

/* Per distance from the front: sideways shift (in tile widths, %), turn,
   size and how much the tile is dimmed. Beyond two places a tile is hidden. */
const SHIFT = [0, 62, 108, 140];
const TURN = [0, 30, 42, 48];
const SCALE = [1, 0.8, 0.66, 0.55];
const OPACITY = [1, 1, 0.55, 0];
const DIM = [0, 0.28, 0.5, 0.6];

/**
 * Photographs on a turning ring: the one in front is full size and the ones
 * beside it step back, smaller, angled and dimmer, as if set around a circle.
 * The ring turns on its own every few seconds and holds still while someone
 * is hovering, has focus inside it, has the lightbox open, or has asked for
 * reduced motion. Arrow buttons, the arrow keys and a swipe turn it by hand;
 * a side photo comes to the front when chosen, and the front one opens in a
 * lightbox.
 *
 * Every photograph is in the server-rendered HTML. Takes its photographs as a
 * prop so the same ring serves both the clinic rooms and the treatment
 * gallery, each with its own accessible name, tile shape and fit.
 */
export function Gallery({
  locale,
  dict,
  items = CLINIC_PHOTOS,
  label,
  aspect = "aspect-[4/3]",
  tileWidth = "w-[78%] sm:w-[58%] lg:w-[46%]",
  interval = 2500,
  fit = "object-cover",
}: {
  locale: Locale;
  dict: Dictionary;
  items?: Photo[];
  label?: string;
  /** Tile shape. Room photographs are landscape; before/after pairs are not. */
  aspect?: string;
  /** Width of the front tile, as classes; narrower for portrait tiles. */
  tileWidth?: string;
  /**
   * Milliseconds between turns. Give each ring on a page its own, so they
   * drift apart instead of turning in step.
   */
  interval?: number;
  /**
   * `object-contain` for photographs that must not lose an edge — a
   * before/after pair cropped to a landscape tile would drop half the point.
   */
  fit?: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const total = items.length;

  /* `front` is the photo facing the viewer; `from` is where it was before the
     last turn, so a tile that wraps round the back of the ring can jump
     there without being seen to fly across the front. */
  const [ring, setRing] = useState({ front: 0, from: 0 });
  const turn = useCallback(
    (delta: number) =>
      setRing((current) => ({
        front: (current.front + delta + total) % total,
        from: current.front,
      })),
    [total],
  );
  const bringToFront = (index: number) =>
    setRing((current) => ({ front: index, from: current.front }));

  /* Turns on its own, and holds still while someone is looking closely. */
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (total < 2 || paused || openIndex !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) turn(1);
    }, interval);
    return () => window.clearInterval(timer);
  }, [paused, openIndex, total, turn, interval]);

  /* A horizontal swipe turns the ring; the click that ends it is ignored. */
  const swipe = useRef<{ x: number; moved: boolean } | null>(null);

  const close = useCallback(() => setOpenIndex(null), []);
  const step = useCallback(
    (delta: number) => {
      setOpenIndex((current) =>
        current === null ? current : (current + delta + total) % total,
      );
    },
    [total],
  );

  useEffect(() => {
    if (openIndex === null) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      } else if (event.key === "ArrowRight") {
        step(1);
      } else if (event.key === "ArrowLeft") {
        step(-1);
      } else if (event.key === "Tab") {
        // Keep focus inside the dialog.
        const focusable =
          dialogRef.current?.querySelectorAll<HTMLElement>("button");
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = bodyOverflow;
      previouslyFocused?.focus?.();
    };
  }, [openIndex, close, step]);

  const activePhoto = openIndex === null ? null : (items[openIndex] ?? null);

  return (
    <>
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={label ?? dict.gallery.title}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") turn(1);
          else if (event.key === "ArrowLeft") turn(-1);
          else return;
          event.preventDefault();
        }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
        className="relative -mx-6 overflow-hidden px-6 focus-visible:outline-none sm:mx-0 sm:px-0"
      >
        <ul
          className="relative mx-auto touch-pan-y select-none"
          style={{ perspective: "1600px" }}
          onPointerDown={(event) => {
            swipe.current = { x: event.clientX, moved: false };
            setPaused(true);
          }}
          onPointerUp={(event) => {
            const start = swipe.current;
            if (!start) return;
            const dx = event.clientX - start.x;
            if (Math.abs(dx) > 40) {
              start.moved = true;
              turn(dx < 0 ? 1 : -1);
            }
          }}
          onPointerCancel={() => {
            swipe.current = null;
          }}
        >
          {/* Holds the ring's height: an invisible copy of the front tile. */}
          <li
            aria-hidden="true"
            className={cn("invisible mx-auto py-4", tileWidth)}
          >
            <div className={aspect} />
          </li>

          {items.map((photo, index) => {
            const d = ringOffset(index, ring.front, total);
            const before = ringOffset(index, ring.from, total);
            const travel = ringOffset(ring.front, ring.from, total);
            /* Moved by more than the ring turned: it wrapped round the back. */
            const wrapped = Math.abs(before - d) !== Math.abs(travel);
            const far = Math.min(Math.abs(d), 3);
            const side = Math.sign(d);
            const hidden = far > 2;
            const isFront = d === 0;

            return (
              <li
                key={`${index}-${photo.caption.sq}`}
                aria-hidden={hidden || undefined}
                className={cn(
                  "absolute top-4 left-1/2 will-change-transform",
                  tileWidth,
                  hidden && "pointer-events-none",
                  !wrapped &&
                    "transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                )}
                style={{
                  zIndex: 10 - far,
                  opacity: OPACITY[far],
                  transform: `translateX(calc(-50% + ${side * SHIFT[far]!}%)) rotateY(${-side * TURN[far]!}deg) scale(${SCALE[far]})`,
                }}
              >
                <figure className="group">
                  <button
                    type="button"
                    tabIndex={hidden ? -1 : 0}
                    ref={(node) => {
                      triggerRefs.current[index] = node;
                    }}
                    onClick={() => {
                      if (swipe.current?.moved) {
                        swipe.current = null;
                        return;
                      }
                      swipe.current = null;
                      if (isFront) setOpenIndex(index);
                      else bringToFront(index);
                    }}
                    className={cn(
                      "relative block w-full overflow-hidden rounded-lg bg-bone-200 transition-shadow duration-700 dark:bg-ink-800",
                      isFront
                        ? "cursor-zoom-in shadow-[0_40px_80px_-40px_rgba(20,23,26,0.6)]"
                        : "cursor-pointer",
                      aspect,
                    )}
                  >
                    <span className="sr-only">
                      {isFront ? dict.gallery.open : photo.caption[locale]}
                    </span>
                    <Image
                      src={
                        isImportedPhoto(photo.src) ? photo.src : photo.src.url
                      }
                      alt={photo.alt[locale]}
                      /* Only a bundled import has blur data; an uploaded
                         file did not exist when the site was built. */
                      placeholder={
                        isImportedPhoto(photo.src) ? "blur" : "empty"
                      }
                      {...(isImportedPhoto(photo.src)
                        ? {}
                        : { width: photo.src.width, height: photo.src.height })}
                      sizes="(min-width: 1024px) 46vw, (min-width: 640px) 58vw, 80vw"
                      draggable={false}
                      className={cn("h-full w-full", fit)}
                      style={{ objectPosition: photo.focus }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-ink-950 transition-opacity duration-700"
                      style={{ opacity: DIM[far] }}
                    />
                  </button>
                </figure>
              </li>
            );
          })}
        </ul>

        {/* The front photo's caption, with the controls either side. */}
        <div className="mt-6 flex items-center justify-center gap-4 sm:gap-6">
          {total > 1 && (
            <button
              type="button"
              onClick={() => turn(-1)}
              aria-label={dict.gallery.previous}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink-900/15 text-ink-800 transition-colors hover:border-ink-900 dark:border-bone-100/20 dark:text-bone-100 dark:hover:border-gold-400"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          <p
            aria-live="polite"
            className="eyebrow flex min-w-0 items-center gap-2.5 text-center text-ink-500 dark:text-bone-300"
          >
            <span className="text-gold-700 tabular-nums dark:text-gold-400">
              {String(ring.front + 1).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>
            <span className="truncate">
              {items[ring.front]?.caption[locale]}
            </span>
          </p>
          {total > 1 && (
            <button
              type="button"
              onClick={() => turn(1)}
              aria-label={dict.gallery.next}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink-900/15 text-ink-800 transition-colors hover:border-ink-900 dark:border-bone-100/20 dark:text-bone-100 dark:hover:border-gold-400"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {activePhoto && openIndex !== null && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.caption[locale]}
          className="fixed inset-0 z-[70] flex flex-col bg-ink-950/96 backdrop-blur-sm"
          data-surface="dark"
        >
          <button
            type="button"
            aria-label={dict.gallery.close}
            onClick={close}
            className="absolute inset-0 h-full w-full cursor-zoom-out"
            tabIndex={-1}
          />

          <div className="relative flex items-center justify-between px-5 py-4 sm:px-8">
            <p className="text-[0.75rem] tracking-[0.16em] text-bone-300/70 uppercase tabular-nums">
              {interpolate(dict.gallery.counter, {
                current: openIndex + 1,
                total,
              })}
            </p>
            <button
              type="button"
              ref={closeRef}
              onClick={close}
              className="inline-flex h-12 w-12 items-center justify-center text-bone-100 transition-colors hover:text-gold-300"
            >
              <span className="sr-only">{dict.gallery.close}</span>
              <Close className="h-6 w-6" />
            </button>
          </div>

          <div className="pointer-events-none relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 sm:px-10">
            <Image
              src={
                isImportedPhoto(activePhoto.src)
                  ? activePhoto.src
                  : activePhoto.src.url
              }
              alt={activePhoto.alt[locale]}
              placeholder={isImportedPhoto(activePhoto.src) ? "blur" : "empty"}
              {...(isImportedPhoto(activePhoto.src)
                ? {}
                : {
                    width: activePhoto.src.width,
                    height: activePhoto.src.height,
                  })}
              sizes="100vw"
              className="max-h-full w-auto max-w-full object-contain"
            />
          </div>

          <div className="relative flex items-center justify-between gap-4 px-5 pb-6 sm:px-8">
            <button
              type="button"
              onClick={() => step(-1)}
              className="min-h-12 rounded-sm border border-bone-100/25 px-5 text-[0.7rem] tracking-[0.14em] text-bone-100 uppercase transition-colors hover:border-gold-400 hover:text-gold-300"
            >
              {dict.gallery.previous}
            </button>
            <p className="hidden text-center text-[0.85rem] text-bone-200/70 sm:block">
              {activePhoto.caption[locale]}
            </p>
            <button
              type="button"
              onClick={() => step(1)}
              className="min-h-12 rounded-sm border border-bone-100/25 px-5 text-[0.7rem] tracking-[0.14em] text-bone-100 uppercase transition-colors hover:border-gold-400 hover:text-gold-300"
            >
              {dict.gallery.next}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
