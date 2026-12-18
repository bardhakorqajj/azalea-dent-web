"use client";

/**
 * A GET form that submits itself when a dropdown or a date changes.
 *
 * Text inputs are left alone — submitting on every keystroke would reload the
 * list mid-word — so a search still goes on Enter or the button. Without
 * JavaScript this is an ordinary form with a submit button.
 */
export function AutoSubmitForm(props: React.ComponentProps<"form">) {
  return (
    <form
      {...props}
      onChange={(event) => {
        const target = event.target;
        const applies =
          target instanceof HTMLSelectElement ||
          (target instanceof HTMLInputElement && target.type === "date");
        if (applies) event.currentTarget.requestSubmit();
      }}
    />
  );
}
