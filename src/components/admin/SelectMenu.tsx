"use client";

import { useId, useState } from "react";

import { cn } from "@/lib/utils";

import { IconCheck } from "./Icons";
import { useAnnounceChange } from "./useAnnounceChange";
import { usePopover } from "./usePopover";

export type SelectMenuOption = { value: string; label: string; disabled?: boolean };

/**
 * A single-choice dropdown in the dashboard's own style, in place of the
 * browser's select: the same button look as every other field, and a list
 * that floats under it with the chosen option ticked.
 *
 * It behaves like a select from the keyboard too: arrows move, Enter or
 * Space picks, Home and End jump, typing a letter goes to the next option
 * starting with it, Escape closes.
 *
 * The value posts under `name` from an input the browser still validates,
 * so `required` stops an empty submit as before. Uncontrolled with
 * `defaultValue`, or controlled with `value` and `onValueChange`.
 */
export function SelectMenu({
  id,
  name,
  options,
  defaultValue,
  value: controlled,
  onValueChange,
  placeholder,
  required,
  invalid,
  describedBy,
  ariaLabel,
  className,
}: {
  id?: string;
  name: string;
  options: SelectMenuOption[];
  defaultValue?: string | null;
  value?: string;
  onValueChange?: (value: string) => void;
  /** An empty first choice, as a select's `<option value="">` was. */
  placeholder?: string;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const autoId = useId();
  const baseId = id ?? autoId;
  const listId = `${baseId}-list`;

  const all: SelectMenuOption[] =
    placeholder !== undefined ? [{ value: "", label: placeholder }, ...options] : options;

  const [own, setOwn] = useState(() => {
    const start = defaultValue ?? "";
    /* Like a select with no empty option: the first option is chosen. */
    if (placeholder === undefined && !all.some((option) => option.value === start)) {
      return all.find((option) => !option.disabled)?.value ?? "";
    }
    return start;
  });
  const value = controlled ?? own;
  const { open, setOpen, placeUp, rootRef, triggerRef } = usePopover();
  const postedRef = useAnnounceChange(value);
  const [active, setActive] = useState(-1);

  const selected = all.find((option) => option.value === value);
  const shown = selected && selected.value !== "" ? selected.label : (placeholder ?? "");

  function choose(next: string) {
    if (controlled === undefined) setOwn(next);
    onValueChange?.(next);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function openList() {
    setActive(Math.max(0, all.findIndex((option) => option.value === value)));
    setOpen(true);
  }

  function move(from: number, step: 1 | -1) {
    for (let index = from + step; index >= 0 && index < all.length; index += step) {
      if (!all[index]?.disabled) return index;
    }
    return from;
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const key = event.key;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) {
        event.preventDefault();
        openList();
      }
      return;
    }
    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => move(current, key === "ArrowDown" ? 1 : -1));
    } else if (key === "Home" || key === "End") {
      event.preventDefault();
      setActive(key === "Home" ? move(-1, 1) : move(all.length, -1));
    } else if (key === "Enter" || key === " ") {
      event.preventDefault();
      const option = all[active];
      if (option && !option.disabled) choose(option.value);
    } else if (key === "Tab") {
      setOpen(false);
    } else if (key.length === 1 && /\S/.test(key)) {
      const letter = key.toLocaleLowerCase();
      const order = [...all.keys()].map((offset) => (active + 1 + offset) % all.length);
      const found = order.find(
        (index) => {
          const option = all[index];
          return option !== undefined && !option.disabled && option.label.toLocaleLowerCase().startsWith(letter);
        },
      );
      if (found !== undefined) setActive(found);
    }
  }

  return (
    <div ref={rootRef} data-popover-open={open || undefined} className={cn("relative min-w-0", className)}>
      {/* Not `type="hidden"`, so `required` still stops an empty submit;
          focus on it is handed to the button. */}
      <input
        ref={postedRef}
        name={name}
        value={value}
        required={required}
        onChange={() => {}}
        onFocus={() => triggerRef.current?.focus()}
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-4 h-px w-px opacity-0"
      />
      <button
        ref={triggerRef}
        id={baseId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? `${baseId}-option-${active}` : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        aria-label={ariaLabel}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className="admin-control admin-select flex items-center text-left"
      >
        <span className={cn("truncate", (!selected || selected.value === "") && "text-fg-subtle")}>
          {shown || "\u00a0"}
        </span>
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={baseId}
          className={cn(
            "absolute inset-x-0 z-40 max-h-64 min-w-[10rem] overflow-y-auto rounded-xl border border-line bg-surface-raised p-1 shadow-overlay",
            placeUp ? "bottom-full mb-1" : "top-full mt-1",
          )}
        >
          {all.map((option, index) => {
            const isSelected = option.value === value;
            return (
              <li
                key={option.value}
                id={`${baseId}-option-${index}`}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                ref={(element) => {
                  /* Keep the active option in view, moving the list, not the page. */
                  const list = element?.parentElement;
                  if (!element || !list || index !== active) return;
                  if (element.offsetTop < list.scrollTop) list.scrollTop = element.offsetTop;
                  else if (element.offsetTop + element.offsetHeight > list.scrollTop + list.clientHeight)
                    list.scrollTop = element.offsetTop + element.offsetHeight - list.clientHeight;
                }}
                onPointerEnter={() => !option.disabled && setActive(index)}
                onClick={() => !option.disabled && choose(option.value)}
                className={cn(
                  "flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-[0.875rem] select-none",
                  index === active && !option.disabled && "bg-fg/[0.06]",
                  option.disabled && "cursor-not-allowed opacity-45",
                  isSelected ? "font-medium text-fg" : "text-fg-muted",
                  option.value === "" && !isSelected && "text-fg-subtle",
                )}
              >
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                {isSelected && <IconCheck className="h-4 w-4 shrink-0 text-accent-fg" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
