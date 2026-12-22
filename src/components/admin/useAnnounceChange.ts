"use client";

import { useEffect, useRef } from "react";

/**
 * Fires a bubbling `change` event from a custom control's posting input when
 * its value changes, as a native select or date input would. A form can then
 * listen for `change` and hear every field, custom or not (the appointment
 * form re-checks its time for clashes that way).
 *
 * Not on the first render: only a change the person made.
 */
export function useAnnounceChange(value: string) {
  const ref = useRef<HTMLInputElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    ref.current?.dispatchEvent(new Event("change", { bubbles: true }));
  }, [value]);

  return ref;
}
