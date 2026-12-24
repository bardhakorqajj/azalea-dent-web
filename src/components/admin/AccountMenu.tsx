"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { signOutAction } from "@/app/admin/(dashboard)/actions";
import type { AdminDictionary } from "@/admin/get-dictionary";
import { cn } from "@/lib/utils";

import { IconLogout, IconSettings } from "./Icons";

/**
 * The signed-in account in the top bar: the initials as a button, opening a
 * small menu with the address, the account settings and signing out. The
 * same account also sits at the foot of the sidebar (`AccountCard`).
 */
export function AccountMenu({
  email,
  name,
  csrfToken,
  labels,
}: {
  email: string | null;
  name: string | null;
  csrfToken: string;
  labels: Pick<AdminDictionary["nav"], "account" | "signOut" | "signedInAs">;
}) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const initials = (name?.trim() || email || "?").slice(0, 2).toUpperCase();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const item =
    "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[0.875rem] text-fg transition-colors hover:bg-fg/[0.05]";

  return (
    <div ref={container} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`${labels.signedInAs} ${email ?? labels.account}`}
        className="ml-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-gold-300 to-oak-500 text-[0.75rem] font-semibold text-ink-950 ring-offset-2 ring-offset-canvas transition-shadow hover:ring-2 hover:ring-line-strong focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
      >
        {initials}
      </button>

      {open && (
        <div
          role="menu"
          className="admin-card absolute right-0 z-40 mt-2 w-64 overflow-hidden p-1.5 shadow-overlay"
        >
          <div className="admin-divide mb-1.5 border-b px-2.5 pt-1.5 pb-2.5">
            <p className="text-[0.6875rem] text-fg-subtle">{labels.signedInAs}</p>
            {name?.trim() && (
              <p className="truncate text-[0.875rem] font-medium text-fg">{name}</p>
            )}
            <p className={cn("truncate text-[0.8125rem]", name?.trim() ? "text-fg-muted" : "font-medium text-fg")}>
              {email ?? labels.account}
            </p>
          </div>
          <Link
            href="/settings?tab=account"
            role="menuitem"
            onClick={() => setOpen(false)}
            className={item}
          >
            <IconSettings className="h-4 w-4 text-fg-muted" />
            {labels.account}
          </Link>
          <form action={signOutAction}>
            <input type="hidden" name="csrf" value={csrfToken} />
            <button type="submit" role="menuitem" className={item}>
              <IconLogout className="h-4 w-4 text-fg-muted" />
              {labels.signOut}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
