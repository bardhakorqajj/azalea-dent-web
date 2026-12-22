"use client";

import type { ActionState } from "@/lib/admin/forms";

/**
 * Keeps what was typed in a form whose save the server turned down.
 *
 * React 19 calls the form's native `reset()` once an action passed to
 * `<form action>` finishes, whatever it returned. After a successful save
 * that is harmless (the action redirects), but after an error it empties
 * every field the person filled in, and they have to type it all again
 * to fix one mistake.
 *
 * `reset()` fires a cancellable `reset` event, so this returns a handler
 * for the form's `onReset` that cancels it when the result is an error.
 * React commits the new result's props before it resets the form, so the
 * handler that runs is the one from the render that shows the error.
 *
 *   const onReset = useKeepValuesOnError(state);
 *   <form action={formAction} onReset={onReset}>
 */
export function useKeepValuesOnError(
  state: ActionState,
): (event: React.FormEvent<HTMLFormElement>) => void {
  const failed = state.status === "error";
  return (event) => {
    if (failed) event.preventDefault();
  };
}
