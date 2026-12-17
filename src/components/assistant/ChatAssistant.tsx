"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";

import { OPEN_ASSISTANT_EVENT } from "@/components/assistant/AskAssistantLink";
import { useBooking } from "@/components/booking/BookingDrawer";
import { Close, Facebook, Instagram, Viber, WhatsApp } from "@/components/ui/Icons";
import { clinic, viberHref, whatsappHref } from "@/content/clinic";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { cn } from "@/lib/utils";

type Turn = { role: "user" | "assistant"; content: string };

function ChatIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M20 12.5c0 3.6-3.6 6.5-8 6.5-1 0-2-.15-2.9-.43L5 20l1.2-3.3C4.8 15.5 4 14.1 4 12.5 4 8.9 7.6 6 12 6s8 2.9 8 6.5Z" />
      <path d="M8.8 12.5h.01M12 12.5h.01M15.2 12.5h.01" strokeWidth={2.2} />
    </svg>
  );
}

function SendIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M5 12h13M13 6l6 6-6 6" />
    </svg>
  );
}

/**
 * The website chat assistant: a round button in the corner of every page that
 * opens a small chat window. Replies stream in from `/api/assistant`, which
 * answers only from the clinic's published content.
 *
 * The conversation is kept in this component's state alone. Nothing is saved
 * in the browser or on the server, and closing the tab ends it.
 */
export function ChatAssistant({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const copy = dict.assistant;
  const { openBooking } = useBooking();
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const titleId = useId();
  const inputId = useId();
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);

  /* The clinic's channels, shown under the question box. Each appears only
     when the clinic has that channel. */
  const channels = [
    { label: "WhatsApp", href: whatsappHref(), Icon: WhatsApp, external: true },
    { label: "Viber", href: viberHref(), Icon: Viber, external: false },
    { label: "Instagram", href: clinic.social.instagram?.url ?? null, Icon: Instagram, external: true },
    { label: "Facebook", href: clinic.social.facebook, Icon: Facebook, external: true },
  ].filter((channel): channel is typeof channel & { href: string } => Boolean(channel.href));

  const close = useCallback(() => {
    setOpen(false);
    /* The launcher is hidden while the window is open: focus it once it shows. */
    requestAnimationFrame(() => launcher.current?.focus());
  }, []);

  /* Focus the question box on open; Escape closes the window. */
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  /* Keep the newest text in view while a reply streams in. */
  useEffect(() => {
    const element = log.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [turns, busy, notice]);

  /* Links elsewhere on the page (AskAssistantLink) open the window too. */
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_ASSISTANT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_ASSISTANT_EVENT, onOpen);
  }, []);

  /* Stop a reply that is still streaming if the page goes away. */
  useEffect(() => () => request.current?.abort(), []);

  async function ask(question: string) {
    const text = question.trim();
    if (!text || busy) return;

    const history: Turn[] = [...turns, { role: "user", content: text }];
    setTurns([...history, { role: "assistant", content: "" }]);
    setDraft("");
    setNotice(null);
    setBusy(true);

    const controller = new AbortController();
    request.current = controller;

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, messages: history }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        setTurns(history);
        setNotice(response.status === 429 ? copy.rateLimited : copy.error);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setTurns([...history, { role: "assistant", content: reply }]);
      }
      reply += decoder.decode();
      if (!reply.trim()) {
        setTurns(history);
        setNotice(copy.error);
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        setTurns(history);
        setNotice(copy.error);
      }
    } finally {
      setBusy(false);
      request.current = null;
    }
  }

  function reset() {
    request.current?.abort();
    setTurns([]);
    setNotice(null);
    setDraft("");
    input.current?.focus();
  }

  const bubble = "max-w-[85%] rounded-2xl px-4 py-2.5 text-[0.92rem] leading-relaxed whitespace-pre-line";

  return (
    <>
      <button
        ref={launcher}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-label={copy.open}
        className={cn(
          "fixed right-4 bottom-[calc(var(--mobile-bar)+1rem)] z-[46] flex h-14 items-center gap-2.5 rounded-full bg-ink-900 pr-5 pl-4 text-bone-50 shadow-[0_14px_34px_-14px_rgba(12,14,15,0.7)] transition-transform duration-300 hover:-translate-y-0.5 sm:right-6 dark:bg-gold-400 dark:text-ink-950",
          open && "hidden",
        )}
      >
        <ChatIcon className="h-6 w-6" />
        <span className="text-[0.85rem] font-medium max-sm:sr-only">{copy.open}</span>
      </button>

      {open && (
        <section
          role="dialog"
          aria-labelledby={titleId}
          className="fixed inset-x-3 bottom-[calc(var(--mobile-bar)+0.75rem)] z-[46] flex h-[min(32rem,calc(100dvh-var(--mobile-bar)-7.5rem))] sm:h-[min(32rem,calc(100dvh-9rem))] flex-col overflow-hidden rounded-3xl border border-ink-900/10 bg-bone-50 shadow-[0_30px_70px_-30px_rgba(12,14,15,0.55)] sm:inset-x-auto sm:right-6 sm:bottom-[calc(var(--mobile-bar)+1.5rem)] sm:w-[24rem] dark:border-bone-100/12 dark:bg-ink-900"
        >
          <header className="flex items-start justify-between gap-3 border-b border-ink-900/8 bg-bone-100 px-5 py-4 dark:border-bone-100/10 dark:bg-ink-800">
            <div>
              <h2 id={titleId} className="font-display text-[1.15rem] leading-tight text-ink-900 dark:text-bone-50">
                {copy.title}
              </h2>
              <p className="mt-1 text-[0.8rem] leading-snug text-ink-600 dark:text-bone-300">{copy.subtitle}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {turns.length > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-full px-3 py-1.5 text-[0.75rem] text-ink-600 hover:bg-ink-900/8 dark:text-bone-300 dark:hover:bg-bone-100/10"
                >
                  {copy.reset}
                </button>
              )}
              <button
                type="button"
                onClick={close}
                aria-label={copy.close}
                className="flex h-9 w-9 items-center justify-center rounded-full text-ink-700 hover:bg-ink-900/8 dark:text-bone-200 dark:hover:bg-bone-100/10"
              >
                <Close className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div ref={log} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-4 py-5">
            <p className={cn(bubble, "bg-bone-100 text-ink-800 dark:bg-ink-800 dark:text-bone-100")}>{copy.greeting}</p>

            {turns.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {copy.suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => ask(suggestion)}
                    className="rounded-full border border-ink-900/12 px-3.5 py-2 text-left text-[0.8rem] text-ink-700 transition-colors hover:border-gold-500 dark:border-bone-100/15 dark:text-bone-200 dark:hover:border-gold-400"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {turns.map((turn, index) =>
              turn.role === "user" ? (
                <p key={index} className={cn(bubble, "ml-auto bg-ink-900 text-bone-50 dark:bg-gold-400 dark:text-ink-950")}>
                  {turn.content}
                </p>
              ) : turn.content ? (
                <p key={index} className={cn(bubble, "bg-bone-100 text-ink-800 dark:bg-ink-800 dark:text-bone-100")}>
                  {turn.content}
                </p>
              ) : (
                <p key={index} className={cn(bubble, "bg-bone-100 text-ink-500 dark:bg-ink-800 dark:text-bone-300")}>
                  <span className="inline-flex items-center gap-2">
                    <span aria-hidden="true" className="flex gap-1">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current [animation-delay:300ms]" />
                    </span>
                    <span className="sr-only">{copy.typing}</span>
                  </span>
                </p>
              ),
            )}

            {notice && (
              <p role="alert" className="rounded-2xl border border-red-700/25 px-4 py-2.5 text-[0.85rem] text-red-800 dark:border-red-400/30 dark:text-red-300">
                {notice}
              </p>
            )}

          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void ask(draft);
            }}
            className="border-t border-ink-900/8 px-3 pt-3 pb-2 dark:border-bone-100/10"
          >
            <div className="flex items-end gap-2">
              <label htmlFor={inputId} className="sr-only">
                {copy.placeholder}
              </label>
              <textarea
                id={inputId}
                ref={input}
                rows={1}
                value={draft}
                maxLength={1000}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void ask(draft);
                  }
                }}
                placeholder={copy.placeholder}
                className="max-h-28 min-h-11 flex-1 resize-none rounded-2xl border border-ink-900/12 bg-white px-4 py-2.5 text-[0.92rem] text-ink-900 placeholder:text-ink-500 focus:border-gold-500 focus:outline-none dark:border-bone-100/12 dark:bg-ink-950 dark:text-bone-50 dark:placeholder:text-bone-400 dark:focus:border-gold-400"
              />
              <button
                type="submit"
                disabled={busy || !draft.trim()}
                aria-label={copy.send}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink-900 text-bone-50 transition-opacity disabled:opacity-35 dark:bg-gold-400 dark:text-ink-950"
              >
                <SendIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 px-1">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openBooking();
                }}
                className="rounded-full bg-ink-900 px-4 py-2 text-[0.8rem] font-medium text-bone-50 transition-colors hover:bg-ink-700 dark:bg-gold-400 dark:text-ink-950 dark:hover:bg-gold-300"
              >
                {copy.book}
              </button>
              <ul className="flex items-center gap-1.5">
                {channels.map(({ label, href, Icon, external }) => (
                  <li key={label}>
                    <a
                      href={href}
                      aria-label={label}
                      title={label}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-900/12 text-ink-700 transition-colors hover:border-gold-500 hover:text-ink-900 dark:border-bone-100/15 dark:text-bone-200 dark:hover:border-gold-400 dark:hover:text-bone-50"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-2.5 px-1 text-[0.7rem] leading-snug text-ink-500 dark:text-bone-400">{copy.note}</p>
          </form>
        </section>
      )}
    </>
  );
}
