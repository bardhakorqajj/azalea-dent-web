"use client";

import type { ReactNode } from "react";

/** The window event that opens the chat assistant from anywhere on the page. */
export const OPEN_ASSISTANT_EVENT = "azalea:open-assistant";

/**
 * A text link that opens the chat assistant. Safe inside a `<summary>`: the
 * click does not also fold or unfold the surrounding box.
 */
export function AskAssistantLink({ children }: { children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        window.dispatchEvent(new Event(OPEN_ASSISTANT_EVENT));
      }}
      className="font-medium text-gold-700 underline decoration-gold-500/50 underline-offset-4 transition-colors hover:text-ink-900 hover:decoration-current dark:text-gold-300 dark:hover:text-bone-50"
    >
      {children}
    </button>
  );
}
