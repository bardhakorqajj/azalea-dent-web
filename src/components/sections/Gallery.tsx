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

/** Tile shapes: the class for the frame and its height as a share of width. */
const SHAPES = {
  landscape: { aspect: "aspect-[4/3]", ratio: 3 / 4 },
  portrait: { aspect: "aspect-[9/10]", ratio: 10 / 9 },
} as const;

/** Card width for a stage of a given width. */
function cardWidth(stage: number, shape: keyof typeof SHAPES): number {
  if (shape === "portrait") {
    return stage < 640
      ? stage * 0.56
      : Math.min(300, Math.max(220, stage * 0.22));
  }
  return stage < 640
    ? stage * 0.68
    : Math.min(380, Math.max(260, stage * 0.28));
}

/** Gap between neighbouring cards, as a share of the card width. */
const GAP = 0.12;
/** How much bigger the card facing the viewer is drawn. */
const FRONT_GROWTH = 0.12;
/** The fewest faces the ring has: a short set is repeated to make it round. */
const MIN_FACES = 7;

/**
 * Photographs on a slowly turning 3D ring: the cards stand around an upright
 * cylinder, facing outwards, seen straight on. The card facing the viewer is
 * the largest; the others turn away and recede, smaller and darker, towards
 * the back, where they are hidden.
 *
 * The ring turns on its own at a steady pace and stops while someone hovers
 * over it, has focus inside it, is dragging it, or has the lightbox open; it
 * does not turn at all for visitors who ask for reduced motion. There is no
 * entrance animation: the ring appears in place. It can be dragged sideways,
 * turned a card at a time with the arrow buttons or the arrow keys, and a
 * card opens in the lightbox when clicked (Enter opens the front card).
 *
 * Positions are written straight to the cards on each frame rather than
 * through React state, so the turning costs no re-renders. Every photograph
 * is in the server-rendered HTML.
 */
export function Gallery({
  locale,
  dict,
  items = CLINIC_PHOTOS,
  label,
  shape = "landscape",
  interval = 2500,
  fit = "object-cover",
}: {
  locale: Locale;
  dict: Dictionary;
  items?: Photo[];
  label?: string;
  /** Room photographs are landscape; the before/after pairs are portrait. */
  shape?: keyof typeof SHAPES;
  /**
   * Roughly how long, in milliseconds, one card takes to move a place. Give
   * each ring on a page its own, so they do not turn in step.
   */
  interval?: number;
  /**
   * `object-contain` for photographs that must not lose an edge — a
   * before/after pair cropped to a landscape tile would drop half the point.
   */
  fit?: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const total = items.length;
  const { aspect, ratio } = SHAPES[shape];

  /* The stage's width decides the card size and the curve. 0 until measured,
     and the cards stay hidden until then. */
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(0);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setStageWidth(Math.round(entry.contentRect.width));
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const card = stageWidth ? cardWidth(stageWidth, shape) : 0;
  const spacing = card * (1 + GAP);
  /* A short set is repeated so the ring has enough faces to look round. */
  const copies = total ? Math.max(1, Math.ceil(MIN_FACES / total)) : 1;
  const slots = total * copies;
  /* The cards, side by side, make the ring's circumference. */
  const loop = slots * spacing;
  const radius = loop / (2 * Math.PI);
  const perspective = Math.max(900, radius * 1.6);
  /* Room above the front card for the extra size it is drawn at. */
  const topSpace = Math.round((card * ratio * FRONT_GROWTH) / 2) + 12;
  const stageHeight = card ? Math.round(topSpace * 2 + card * ratio + 12) : 0;

  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  /* Distance the ring has turned, along its circumference, in pixels. */
  const offset = useRef(0);
  /* A card-sized turn asked for by a button or key, eased towards. */
  const target = useRef<number | null>(null);
  const [front, setFront] = useState(0);
  const frontRef = useRef(0);

  const hovered = useRef(false);
  const focused = useRef(false);
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(
    null,
  );
  const openRef = useRef(false);
  useEffect(() => {
    openRef.current = openIndex !== null;
  }, [openIndex]);

  /* Lay the cards out for the current turn, and report the front one. */
  const layout = useCallback(() => {
    if (!card) return;
    let nearest = 0;
    let nearestDistance = Infinity;
    for (let slot = 0; slot < slots; slot++) {
      const node = cardRefs.current[slot];
      if (!node) continue;
      /* Position along the arc, wrapped so the set repeats endlessly. */
      let x = (slot * spacing + offset.current) % loop;
      if (x < -loop / 2) x += loop;
      if (x > loop / 2) x -= loop;
      if (Math.abs(x) < nearestDistance) {
        nearestDistance = Math.abs(x);
        nearest = slot % total;
      }
      const angle = x / radius;
      const facing = Math.cos(angle);
      /* Turned past the side: on the far half of the ring, out of sight. */
      if (facing < -0.05) {
        node.style.visibility = "hidden";
        continue;
      }
      const grow = 1 + FRONT_GROWTH * Math.max(0, 1 - Math.abs(x) / spacing);
      node.style.visibility = "visible";
      node.style.transform =
        `translate(-50%, 0) translate3d(${(radius * Math.sin(angle)).toFixed(1)}px, 0, ` +
        `${(radius * (facing - 1)).toFixed(1)}px) rotateY(${angle.toFixed(4)}rad) scale(${grow.toFixed(3)})`;
      node.style.zIndex = String(Math.round(100 + facing * 100));
      const shade = node.querySelector<HTMLElement>("[data-shade]");
      if (shade) shade.style.opacity = ((1 - facing) * 0.45).toFixed(3);
    }
    if (nearest !== frontRef.current) {
      frontRef.current = nearest;
      setFront(nearest);
    }
  }, [card, slots, spacing, loop, total, radius]);

  /* The turning itself: one animation frame loop per ring, idle while the
     ring is off screen. */
  useEffect(() => {
    if (!card || total === 0) return;
    const stage = stageRef.current;
    let onScreen = true;
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
    });
    if (stage) observer.observe(stage);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const speed = spacing / (interval / 1000);
    let last = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      if (onScreen) {
        if (target.current !== null) {
          const gap = target.current - offset.current;
          if (still || Math.abs(gap) < 0.5) {
            offset.current = target.current;
            target.current = null;
          } else {
            offset.current += gap * Math.min(1, dt * 9);
          }
        } else if (
          !still &&
          total > 1 &&
          !hovered.current &&
          !focused.current &&
          !drag.current &&
          !openRef.current
        ) {
          offset.current -= speed * dt;
        }
        layout();
      }
      frame = requestAnimationFrame(tick);
    };
    layout();
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [card, total, spacing, interval, layout]);

  /* One card along, snapping to the next card position. */
  const turn = useCallback(
    (delta: number) => {
      if (!spacing) return;
      const from = target.current ?? offset.current;
      target.current = (Math.round(from / spacing) - delta) * spacing;
    },
    [spacing],
  );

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
          else if (
            event.key === "Enter" &&
            event.target === event.currentTarget
          )
            setOpenIndex(frontRef.current);
          else return;
          event.preventDefault();
        }}
        onMouseEnter={() => (hovered.current = true)}
        onMouseLeave={() => (hovered.current = false)}
        onFocusCapture={() => (focused.current = true)}
        onBlurCapture={() => (focused.current = false)}
        className="relative focus-visible:outline-none"
      >
        <div
          ref={stageRef}
          className="relative -mx-6 cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing sm:mx-0"
          style={{ height: stageHeight || undefined }}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            drag.current = {
              x: event.clientX,
              start: offset.current,
              moved: false,
            };
            target.current = null;
          }}
          onPointerMove={(event) => {
            const current = drag.current;
            if (!current) return;
            const dx = event.clientX - current.x;
            if (!current.moved && Math.abs(dx) > 6) {
              current.moved = true;
              event.currentTarget.setPointerCapture(event.pointerId);
            }
            if (current.moved) offset.current = current.start + dx;
          }}
          onPointerUp={() => {
            /* Keep the flag for the click that follows a drag. */
            if (drag.current && !drag.current.moved) drag.current = null;
            else window.setTimeout(() => (drag.current = null), 0);
          }}
          onPointerCancel={() => (drag.current = null)}
        >
          {/* Before the stage is measured: hold its height. */}
          {!stageWidth && <div className={cn("mx-auto w-[46%]", aspect)} />}
          <ul
            className="absolute inset-0"
            style={{ perspective: `${Math.round(perspective)}px` }}
          >
            {Array.from({ length: stageWidth ? slots : total }, (_, slot) => {
              const index = slot % total;
              const photo = items[index]!;
              const copy = slot >= total;
              return (
                <li
                  key={slot}
                  ref={(node) => {
                    cardRefs.current[slot] = node;
                  }}
                  aria-hidden={copy || undefined}
                  className="invisible absolute left-1/2 origin-center will-change-transform"
                  style={{ width: card || undefined, top: topSpace }}
                >
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => {
                      if (drag.current?.moved) return;
                      setOpenIndex(index);
                    }}
                    className={cn(
                      "relative block w-full cursor-zoom-in overflow-hidden rounded-xl bg-bone-200 shadow-[0_30px_60px_-30px_rgba(20,23,26,0.55)] dark:bg-ink-800",
                      aspect,
                    )}
                  >
                    <span className="sr-only">{dict.gallery.open}</span>
                    <Image
                      src={
                        isImportedPhoto(photo.src) ? photo.src : photo.src.url
                      }
                      alt={copy ? "" : photo.alt[locale]}
                      /* Only a bundled import has blur data; an uploaded
                         file did not exist when the site was built. */
                      placeholder={
                        isImportedPhoto(photo.src) ? "blur" : "empty"
                      }
                      {...(isImportedPhoto(photo.src)
                        ? {}
                        : { width: photo.src.width, height: photo.src.height })}
                      sizes="(min-width: 640px) 380px, 70vw"
                      draggable={false}
                      className={cn("pointer-events-none h-full w-full", fit)}
                      style={{ objectPosition: photo.focus }}
                    />
                    <span
                      aria-hidden="true"
                      data-shade
                      className="pointer-events-none absolute inset-0 bg-ink-950 opacity-0"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* The front card's caption, with the controls either side. */}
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
          <button
            type="button"
            onClick={() => setOpenIndex(front)}
            className="eyebrow flex min-w-0 items-center gap-2.5 text-center text-ink-500 transition-colors hover:text-ink-900 dark:text-bone-300 dark:hover:text-bone-50"
          >
            <span className="shrink-0 whitespace-nowrap text-gold-700 tabular-nums dark:text-gold-400">
              {String(front + 1).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>
            <span className="truncate">{items[front]?.caption[locale]}</span>
          </button>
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
