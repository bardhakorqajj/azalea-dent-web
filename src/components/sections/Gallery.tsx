"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { Close } from "@/components/ui/Icons";
import { galleryOrder, isImportedPhoto, photos, type Photo } from "@/content/images";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { cn, interpolate } from "@/lib/utils";

/** The clinic's rooms, in the order a patient meets them. */
const CLINIC_PHOTOS: Photo[] = galleryOrder.map((key) => photos[key]);

/**
 * Photographs as a horizontal strip: every tile the same size, scrolled
 * sideways with the scrollbar hidden. Arrow buttons and the native keyboard
 * scroll both work, so the strip is reachable without a trackpad gesture.
 * Each tile opens in a lightbox.
 *
 * Takes its photographs as a prop so the same strip serves both the clinic
 * rooms and the treatment gallery, each with its own accessible name, tile
 * shape and fit.
 */
export function Gallery({
  locale,
  dict,
  items = CLINIC_PHOTOS,
  label,
  aspect = "aspect-[4/3]",
  fit = "object-cover",
}: {
  locale: Locale;
  dict: Dictionary;
  items?: Photo[];
  label?: string;
  /** Tile shape. Room photographs are landscape; before/after pairs are not. */
  aspect?: string;
  /**
   * `object-contain` for photographs that must not lose an edge — a
   * before/after pair cropped to a landscape tile would drop half the point.
   */
  fit?: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dialogRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const total = items.length;

  /* The strip advances on its own, and holds still while someone is reading
     it, has the lightbox open, or has asked for reduced motion. */
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip || paused || openIndex !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      const tile = strip.querySelector("li");
      if (!tile) return;
      const gap =
        parseFloat(getComputedStyle(tile.parentElement!).columnGap) || 0;
      const atEnd =
        strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4;
      strip.scrollTo({
        left: atEnd ? 0 : strip.scrollLeft + tile.clientWidth + gap,
        behavior: "smooth",
      });
    }, 2000);

    return () => window.clearInterval(timer);
  }, [paused, openIndex]);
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
      <div className="relative">
        {/* The scroll container carries the region role; the list inside keeps
            its own list semantics. */}
        <div
          ref={stripRef}
          tabIndex={0}
          role="region"
          aria-label={label ?? dict.gallery.title}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          className="scrollbar-none overflow-x-auto overscroll-x-contain scroll-smooth pb-2"
        >
          <ul className="flex snap-x snap-mandatory gap-5 sm:gap-6">
            {items.map((photo, index) => {
              return (
                <li
                  key={photo.caption.sq}
                  className="w-[80%] shrink-0 snap-start sm:w-[46%] lg:w-[31%]"
                >
                  <figure className="group">
                    <button
                      type="button"
                      ref={(node) => {
                        triggerRefs.current[index] = node;
                      }}
                      onClick={() => setOpenIndex(index)}
                      className={cn(
                        "relative block w-full cursor-zoom-in overflow-hidden rounded-lg bg-bone-200 dark:bg-ink-800",
                        aspect,
                      )}
                    >
                      <span className="sr-only">{dict.gallery.open}</span>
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
                        sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 80vw"
                        className={cn(
                          "h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]",
                          fit,
                        )}
                        style={{ objectPosition: photo.focus }}
                      />
                    </button>
                    <figcaption className="eyebrow mt-3 flex items-center gap-2.5 text-ink-500 dark:text-bone-300">
                      <span className="text-gold-700 tabular-nums dark:text-gold-400">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {photo.caption[locale]}
                    </figcaption>
                  </figure>
                </li>
              );
            })}
          </ul>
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
