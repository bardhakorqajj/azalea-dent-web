"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The open state every dropdown in the dashboard shares: a press anywhere
 * outside closes it, and so does Escape, which hands focus back to the
 * trigger. Mark the root with `data-popover-open={open || undefined}`, so a
 * Filtrat panel around it leaves Escape to it.
 *
 * `placeUp` is set on opening when there is more room above the trigger than
 * below, so a list near the bottom of the screen opens upwards.
 */
export function usePopover<T extends HTMLElement = HTMLButtonElement>(listHeight = 260) {
  const [open, setOpenState] = useState(false);
  const [placeUp, setPlaceUp] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<T>(null);

  function setOpen(next: boolean) {
    if (next && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom;
      setPlaceUp(below < listHeight && rect.top > below);
    }
    setOpenState(next);
  }

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpenState(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpenState(false);
      triggerRef.current?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return { open, setOpen, placeUp, rootRef, triggerRef };
}
