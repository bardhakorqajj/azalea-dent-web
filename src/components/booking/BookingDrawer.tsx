"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { DateField } from "@/components/forms/DateTimeFields";
import { Check, Close, WhatsApp } from "@/components/ui/Icons";
import { whatsappHref } from "@/content/clinic";
import { path, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import {
  bookingSlots,
  emptyAppointment,
  formatRequest,
  isOpenDay,
  validateAppointment,
  type AppointmentRequest,
  type FieldName,
} from "@/lib/appointment";
import { cn } from "@/lib/utils";

/** What another part of the site can hand the drawer when it opens it. */
export type BookingPrefill = { service?: string; message?: string };

type BookingContextValue = { openBooking: (prefill?: BookingPrefill) => void };

const BookingContext = createContext<BookingContextValue>({
  openBooking: () => {},
});

/** Opens the booking drawer from anywhere inside `BookingProvider`. */
export function useBooking() {
  return useContext(BookingContext);
}

type Status = "idle" | "submitting" | "success" | "unconfigured" | "failed" | "error";

const STEP_FIELDS: FieldName[][] = [["service"], ["date", "time"], ["name", "phone", "email", "consent"]];

const fieldClasses =
  "min-h-12 w-full rounded-sm border border-ink-900/15 bg-bone-50 px-4 py-3 text-[0.95rem] text-ink-900 transition-colors placeholder:text-ink-500 hover:border-ink-900/30 focus:border-ink-900 focus:outline-none dark:border-bone-100/15 dark:bg-ink-950 dark:text-bone-50 dark:placeholder:text-bone-400 dark:hover:border-bone-100/30 dark:focus:border-bone-100";

/**
 * The booking drawer. Every link to the booking page anywhere on the site
 * opens it instead of leaving the page, unless the visitor asked for a new tab
 * or is already on that page. The page itself stays, for links shared from
 * outside and for browsers without JavaScript.
 */
export function BookingProvider({
  locale,
  dict,
  options,
  children,
}: {
  locale: Locale;
  dict: Dictionary;
  options: { slug: string; label: string }[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [prefill, setPrefill] = useState<BookingPrefill | null>(null);
  /* Bumped on every open, so the drawer starts from a clean form each time. */
  const [session, setSession] = useState(0);
  const returnFocus = useRef<HTMLElement | null>(null);

  const bookingPath = path(locale, "/appointment");

  const openBooking = useCallback((next?: BookingPrefill) => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setPrefill(next ?? null);
    setSession((current) => current + 1);
    setOpen(true);
  }, []);

  useEffect(() => {
    if (pathname === bookingPath) return;
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target === "_blank") return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== bookingPath) return;
      event.preventDefault();
      openBooking();
    };
    /* Capture phase: it runs before the link's own handler, which would
       otherwise start a page navigation first. */
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [bookingPath, openBooking, pathname]);

  const close = useCallback(() => {
    setOpen(false);
    returnFocus.current?.focus?.();
  }, []);

  return (
    <BookingContext.Provider value={{ openBooking }}>
      {children}
      <Drawer
        key={session}
        open={open}
        onClose={close}
        locale={locale}
        dict={dict}
        options={options}
        prefill={prefill}
      />
    </BookingContext.Provider>
  );
}

function Drawer({
  open,
  onClose,
  locale,
  dict,
  options,
  prefill,
}: {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  dict: Dictionary;
  options: { slug: string; label: string }[];
  prefill: BookingPrefill | null;
}) {
  const uid = useId();
  const panel = useRef<HTMLDivElement>(null);
  const labels = dict.appointment.form;
  const copy = dict.booking;

  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [values, setValues] = useState<AppointmentRequest>(() => ({
    ...emptyAppointment,
    service:
      prefill?.service && [...options.map((option) => option.slug), "other"].includes(prefill.service)
        ? prefill.service
        : "",
    message: prefill?.message ?? "",
  }));
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});

  const today = new Date().toISOString().slice(0, 10);
  const id = (name: string) => `${uid}-${name}`;

  /* Scroll lock, Escape to close, Tab kept inside the drawer, focus moved in. */
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const node = panel.current;
    node?.querySelector<HTMLElement>("[data-autofocus]")?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        /* An open calendar inside closes first, on its own Escape. */
        if (node?.querySelector("[role='combobox'][aria-expanded='true']")) return;
        onClose();
        return;
      }
      if (event.key !== "Tab" || !node) return;
      const focusable = Array.from(
        node.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled]), input:not([disabled]):not([type='hidden']), select, textarea, [tabindex='0']",
        ),
      ).filter((element) => element.offsetParent !== null);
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
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  /* Keeps the heading of a new step in view and focused for screen readers. */
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>("[data-step-heading]")?.focus();
  }, [step, status, open]);

  const update = <K extends keyof AppointmentRequest>(key: K, value: AppointmentRequest[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key as FieldName];
      return next;
    });
  };

  const checkStep = (index: number) => {
    const found = validateAppointment(
      values,
      new Date(),
      options.map((option) => option.slug),
    );
    const fields = STEP_FIELDS[index] ?? [];
    const translated: Partial<Record<FieldName, string>> = {};
    for (const field of fields) {
      const key = found[field];
      if (key) translated[field] = dict.appointment.errors[key];
    }
    /* In the drawer a time slot is part of the request, not a preference. */
    if (index === 1 && !values.time) translated.time = copy.slotRequired;
    setErrors(translated);
    return Object.keys(translated).length === 0;
  };

  const next = () => {
    if (checkStep(step)) setStep((current) => Math.min(2, current + 1));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!checkStep(2)) return;
    setStatus("submitting");
    try {
      const response = await fetch("/api/appointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, locale }),
      });
      if (response.ok) setStatus("success");
      else if (response.status === 501) setStatus("unconfigured");
      else if (response.status === 502) setStatus("failed");
      else setStatus("error");
    } catch {
      setStatus("error");
    }
  };

  const serviceLabel =
    values.service === "other"
      ? labels.serviceOther
      : (options.find((option) => option.slug === values.service)?.label ?? "");

  const summary = formatRequest(
    { ...values, service: serviceLabel },
    {
      name: labels.name,
      phone: labels.phone,
      email: labels.email,
      service: labels.service,
      date: labels.date,
      time: labels.time,
      message: labels.message,
    },
  );
  const whatsapp = whatsappHref(`${copy.title}\n\n${summary}`);
  const done = status === "success" || status === "unconfigured" || status === "failed";

  return (
    <div
      className={cn(
        "fixed inset-0 z-[60] transition-[visibility] duration-500",
        open ? "visible" : "invisible",
      )}
      aria-hidden={!open}
    >
      <div
        onClick={onClose}
        className={cn(
          "absolute inset-0 bg-ink-950/40 backdrop-blur-[2px] transition-opacity duration-500",
          open ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id("title")}
        className={cn(
          "absolute inset-y-0 right-0 flex w-full max-w-[30rem] flex-col bg-bone-50 shadow-[-30px_0_80px_-30px_rgba(20,23,26,0.35)] transition-transform duration-500 ease-out-quint dark:bg-ink-900",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink-900/8 px-6 pt-6 pb-5 sm:px-8 dark:border-bone-100/10">
          <div>
            <h2 id={id("title")} className="text-[1.6rem] leading-tight text-ink-900 dark:text-bone-50">
              {copy.title}
            </h2>
            <p className="mt-1.5 text-[0.9rem] leading-relaxed text-ink-600 dark:text-bone-300">
              {copy.lead}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            data-autofocus
            className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-ink-900/6 dark:text-bone-200 dark:hover:bg-bone-100/10"
          >
            <span className="sr-only">{copy.close}</span>
            <Close className="h-5 w-5" />
          </button>
        </div>

        {!done && (
          <ol className="flex gap-2 px-6 pt-5 sm:px-8" aria-label={copy.stepOf.replace("{step}", String(step + 1)).replace("{total}", "3")}>
            {copy.steps.map((label, index) => (
              <li key={label} className="flex-1">
                <span
                  className={cn(
                    "block h-1 rounded-full transition-colors duration-500",
                    index <= step ? "bg-gold-500 dark:bg-gold-400" : "bg-ink-900/10 dark:bg-bone-100/12",
                  )}
                />
                <span
                  className={cn(
                    "mt-2 block text-[0.72rem] leading-snug",
                    index === step
                      ? "font-medium text-ink-900 dark:text-bone-50"
                      : "text-ink-500 dark:text-bone-400",
                  )}
                  aria-current={index === step ? "step" : undefined}
                >
                  {label}
                </span>
              </li>
            ))}
          </ol>
        )}

        <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6 sm:px-8">
            {done ? (
              <div>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-ink-900 text-bone-50 dark:bg-gold-400 dark:text-ink-950">
                  <Check className="h-6 w-6" />
                </span>
                <h3 data-step-heading tabIndex={-1} className="mt-5 text-[1.4rem] text-ink-900 outline-none dark:text-bone-50">
                  {status === "success" ? dict.appointment.success.title : dict.appointment[status as "unconfigured" | "failed"].title}
                </h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-600 dark:text-bone-300">
                  {status === "success" ? dict.appointment.success.body : dict.appointment[status as "unconfigured" | "failed"].body}
                </p>
                <Summary title={copy.summaryTitle} text={summary} />
                {whatsapp && (
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-sm bg-[#1f8a4c] px-6 text-[0.78rem] font-medium tracking-[0.12em] text-white uppercase transition-colors hover:bg-[#18703d]"
                  >
                    <WhatsApp className="h-5 w-5" />
                    {copy.whatsappLabel}
                  </a>
                )}
              </div>
            ) : step === 0 ? (
              <fieldset>
                <legend data-step-heading tabIndex={-1} className="eyebrow text-ink-500 outline-none dark:text-bone-300">
                  {copy.serviceTitle}
                </legend>
                <div className="mt-4 grid gap-2.5" role="radiogroup">
                  {[...options, { slug: "other", label: labels.serviceOther }].map((option) => {
                    const selected = values.service === option.slug;
                    return (
                      <label
                        key={option.slug}
                        className={cn(
                          "flex min-h-13 cursor-pointer items-center justify-between gap-3 rounded-sm border px-4 py-3 text-[0.95rem] leading-snug transition-colors",
                          selected
                            ? "border-ink-900 bg-ink-900 text-bone-50 dark:border-gold-400 dark:bg-gold-400 dark:text-ink-950"
                            : "border-ink-900/12 text-ink-800 hover:border-ink-900/35 dark:border-bone-100/12 dark:text-bone-100 dark:hover:border-bone-100/35",
                        )}
                      >
                        <input
                          type="radio"
                          name="service"
                          value={option.slug}
                          checked={selected}
                          onChange={() => update("service", option.slug)}
                          className="sr-only"
                        />
                        {option.label}
                        {selected && <Check className="h-4 w-4 shrink-0" />}
                      </label>
                    );
                  })}
                </div>
                <FieldError id={id("service-error")} message={errors.service} />
                {values.message && prefill?.message && (
                  <Summary title={copy.estimateLabel} text={values.message} />
                )}
              </fieldset>
            ) : step === 1 ? (
              <div>
                <p data-step-heading tabIndex={-1} className="eyebrow text-ink-500 outline-none dark:text-bone-300">
                  {copy.dateTitle}
                </p>
                <p className="mt-2 text-[0.88rem] leading-relaxed text-ink-600 dark:text-bone-300">
                  {copy.hoursNote}
                </p>
                <label id={`${id("date")}-label`} htmlFor={id("date")} className="eyebrow mt-6 block text-ink-500 dark:text-bone-300">
                  {labels.date}
                </label>
                <div className="mt-3">
                  <DateField
                    id={id("date")}
                    labelId={`${id("date")}-label`}
                    name="date"
                    min={today}
                    isDisabled={(iso) => !isOpenDay(iso)}
                    value={values.date}
                    onChange={(value) => update("date", value)}
                    labels={dict.calendar}
                    invalid={Boolean(errors.date)}
                    describedBy={errors.date ? id("date-error") : undefined}
                    className={fieldClasses}
                  />
                </div>
                <FieldError id={id("date-error")} message={errors.date} />

                <fieldset className="mt-7">
                  <legend className="eyebrow text-ink-500 dark:text-bone-300">{copy.slotsLabel}</legend>
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {bookingSlots().map((slot) => {
                      const selected = values.time === slot;
                      return (
                        <label
                          key={slot}
                          className={cn(
                            "flex min-h-11 cursor-pointer items-center justify-center rounded-sm border text-[0.88rem] tabular-nums transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold-500",
                            selected
                              ? "border-ink-900 bg-ink-900 text-bone-50 dark:border-gold-400 dark:bg-gold-400 dark:text-ink-950"
                              : "border-ink-900/12 text-ink-800 hover:border-ink-900/35 dark:border-bone-100/12 dark:text-bone-100 dark:hover:border-bone-100/35",
                          )}
                        >
                          <input
                            type="radio"
                            name="time"
                            value={slot}
                            checked={selected}
                            onChange={() => update("time", slot)}
                            className="sr-only"
                          />
                          {slot}
                        </label>
                      );
                    })}
                  </div>
                  <FieldError id={id("time-error")} message={errors.time} />
                </fieldset>
              </div>
            ) : (
              <div>
                <p data-step-heading tabIndex={-1} className="eyebrow text-ink-500 outline-none dark:text-bone-300">
                  {copy.detailsTitle}
                </p>
                <div className="mt-4 grid gap-4">
                  <TextField id={id("name")} label={labels.name} required requiredLabel={labels.required} error={errors.name}>
                    <input
                      id={id("name")}
                      type="text"
                      autoComplete="name"
                      placeholder={labels.namePlaceholder}
                      value={values.name}
                      onChange={(event) => update("name", event.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? `${id("name")}-error` : undefined}
                      className={fieldClasses}
                    />
                  </TextField>
                  <TextField id={id("phone")} label={labels.phone} required requiredLabel={labels.required} error={errors.phone}>
                    <input
                      id={id("phone")}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder={labels.phonePlaceholder}
                      value={values.phone}
                      onChange={(event) => update("phone", event.target.value)}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? `${id("phone")}-error` : undefined}
                      className={fieldClasses}
                    />
                  </TextField>
                  <TextField id={id("email")} label={labels.email} error={errors.email}>
                    <input
                      id={id("email")}
                      type="email"
                      autoComplete="email"
                      placeholder={labels.emailPlaceholder}
                      value={values.email}
                      onChange={(event) => update("email", event.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? `${id("email")}-error` : undefined}
                      className={fieldClasses}
                    />
                  </TextField>
                  <TextField id={id("message")} label={labels.message}>
                    <textarea
                      id={id("message")}
                      rows={3}
                      placeholder={labels.messagePlaceholder}
                      value={values.message}
                      onChange={(event) => update("message", event.target.value)}
                      className={cn(fieldClasses, "resize-y")}
                    />
                  </TextField>
                </div>

                <Summary
                  title={copy.summaryTitle}
                  text={[serviceLabel, values.date && `${values.date}${values.time ? `, ${values.time}` : ""}`]
                    .filter(Boolean)
                    .join("\n")}
                />

                <label className="mt-5 flex cursor-pointer items-start gap-3 text-[0.88rem] leading-relaxed text-ink-600 dark:text-bone-300">
                  <input
                    type="checkbox"
                    checked={values.consent}
                    onChange={(event) => update("consent", event.target.checked)}
                    aria-invalid={Boolean(errors.consent)}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-ink-900 dark:accent-gold-400"
                  />
                  <span>{labels.consent}</span>
                </label>
                <FieldError id={id("consent-error")} message={errors.consent} />

                {status === "error" && (
                  <p role="alert" className="mt-5 rounded-sm border-l-2 border-red-700 bg-red-50 px-4 py-3 text-[0.9rem] text-red-900 dark:border-red-500 dark:bg-red-950/40 dark:text-red-200">
                    {dict.appointment.errors.generic}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 border-t border-ink-900/8 px-6 py-4 sm:px-8 dark:border-bone-100/10">
            {done ? (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-12 flex-1 items-center justify-center rounded-sm bg-ink-900 px-6 text-[0.75rem] font-medium tracking-[0.14em] text-bone-50 uppercase dark:bg-gold-400 dark:text-ink-950"
              >
                {copy.close}
              </button>
            ) : (
              <>
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setErrors({});
                      setStep((current) => current - 1);
                    }}
                    className="inline-flex min-h-12 items-center justify-center rounded-sm border border-ink-900/20 px-5 text-[0.75rem] font-medium tracking-[0.14em] text-ink-900 uppercase transition-colors hover:border-ink-900 dark:border-bone-100/25 dark:text-bone-50 dark:hover:border-bone-100"
                  >
                    {copy.back}
                  </button>
                )}
                {step < 2 ? (
                  <button
                    type="button"
                    onClick={next}
                    className="inline-flex min-h-12 flex-1 items-center justify-center rounded-sm bg-ink-900 px-6 text-[0.75rem] font-medium tracking-[0.14em] text-bone-50 uppercase transition-colors hover:bg-ink-700 dark:bg-gold-400 dark:text-ink-950 dark:hover:bg-gold-300"
                  >
                    {copy.next}
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="inline-flex min-h-12 flex-1 items-center justify-center rounded-sm bg-ink-900 px-6 text-[0.75rem] font-medium tracking-[0.14em] text-bone-50 uppercase transition-colors hover:bg-ink-700 disabled:opacity-60 dark:bg-gold-400 dark:text-ink-950 dark:hover:bg-gold-300"
                  >
                    {status === "submitting" ? labels.submitting : labels.submit}
                  </button>
                )}
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

function Summary({ title, text }: { title: string; text: string }) {
  if (!text.trim()) return null;
  return (
    <div className="mt-6 rounded-sm bg-bone-100 px-4 py-3.5 dark:bg-ink-950/60">
      <p className="eyebrow text-ink-500 dark:text-bone-300">{title}</p>
      <p className="mt-2 text-[0.9rem] leading-relaxed whitespace-pre-line text-ink-800 dark:text-bone-100">{text}</p>
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-[0.85rem] text-red-700 dark:text-red-400">
      {message}
    </p>
  );
}

function TextField({
  id,
  label,
  required,
  requiredLabel,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  requiredLabel?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow block text-ink-500 dark:text-bone-300">
        {label}
        {required && (
          <span className="ml-1.5 text-gold-700 dark:text-gold-400" title={requiredLabel}>
            *
          </span>
        )}
      </label>
      <div className="mt-2.5">{children}</div>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
