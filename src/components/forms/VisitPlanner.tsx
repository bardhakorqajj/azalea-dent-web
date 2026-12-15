"use client";

import { useId, useState } from "react";

import { DateField } from "@/components/forms/DateTimeFields";
import { WhatsApp } from "@/components/ui/Icons";
import { planVisitCopy, planVisitMessage } from "@/content/plan-visit";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { REFERRAL_OPTIONS, isReferral } from "@/lib/referral";
import { cn } from "@/lib/utils";

const fieldClasses =
  "min-h-12 w-full rounded-sm border border-ink-900/20 bg-bone-50 px-4 py-3 text-[0.95rem] text-ink-900 transition-colors placeholder:text-ink-500 hover:border-ink-900/35 focus:border-ink-900 focus:outline-none dark:border-bone-100/20 dark:bg-ink-900 dark:text-bone-50 dark:placeholder:text-bone-400 dark:hover:border-bone-100/35 dark:focus:border-bone-100";

const labelClasses = "eyebrow block text-ink-500 dark:text-bone-300";

/**
 * Writes the "plan my visit" WhatsApp message from a few optional fields and
 * opens WhatsApp with it. Nothing is sent to or stored by the website: the
 * patient sends the message from their own phone.
 */
export function VisitPlanner({
  locale,
  dict,
  whatsappNumber,
  treatments,
}: {
  locale: Locale;
  dict: Dictionary;
  /** Digits only, as `wa.me` wants them. */
  whatsappNumber: string;
  treatments: { id: string; label: string }[];
}) {
  const uid = useId();
  const copy = planVisitCopy[locale];
  const referralLabels = dict.appointment.form.referralOptions;

  const [arrival, setArrival] = useState("");
  const [departure, setDeparture] = useState("");
  const [treatment, setTreatment] = useState("");
  const [name, setName] = useState("");
  const [referral, setReferral] = useState("");

  const today = new Date().toISOString().slice(0, 10);
  const datesWrong = arrival !== "" && departure !== "" && departure < arrival;

  const treatmentLabel =
    treatment === "unsure"
      ? copy.treatmentUnsure
      : (treatments.find((option) => option.id === treatment)?.label ?? "");

  const message = planVisitMessage(locale, {
    arrival,
    departure: datesWrong ? "" : departure,
    treatment: treatmentLabel,
    name,
    referral: isReferral(referral) ? referralLabels[referral] : "",
  });
  const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  const id = (field: string) => `${uid}-${field}`;

  return (
    <div className="rounded-lg border border-ink-900/15 bg-bone-100 p-6 sm:p-8 dark:border-bone-100/15 dark:bg-ink-900">
      <h2 className="font-display text-[1.5rem] text-ink-900 dark:text-bone-50">
        {copy.plannerTitle}
      </h2>
      <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-600 dark:text-bone-300">
        {copy.plannerLead}
      </p>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <div>
          <label id={`${id("arrival")}-label`} htmlFor={id("arrival")} className={labelClasses}>
            {copy.arrival}
          </label>
          <div className="mt-3">
            <DateField
              id={id("arrival")}
              labelId={`${id("arrival")}-label`}
              name="arrival"
              min={today}
              value={arrival}
              onChange={setArrival}
              labels={dict.calendar}
              className={fieldClasses}
            />
          </div>
        </div>

        <div>
          <label
            id={`${id("departure")}-label`}
            htmlFor={id("departure")}
            className={labelClasses}
          >
            {copy.departure}
          </label>
          <div className="mt-3">
            <DateField
              id={id("departure")}
              labelId={`${id("departure")}-label`}
              name="departure"
              min={arrival || today}
              value={departure}
              onChange={setDeparture}
              labels={dict.calendar}
              invalid={datesWrong}
              describedBy={datesWrong ? id("dates-error") : undefined}
              className={cn(fieldClasses, datesWrong && "border-red-700 dark:border-red-500")}
            />
          </div>
          {datesWrong && (
            <p id={id("dates-error")} className="mt-2 text-[0.85rem] text-red-700 dark:text-red-400">
              {copy.datesError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={id("treatment")} className={labelClasses}>
            {copy.treatment}
          </label>
          <select
            id={id("treatment")}
            value={treatment}
            onChange={(event) => setTreatment(event.target.value)}
            className={cn(fieldClasses, "mt-3 appearance-none pr-10")}
          >
            <option value="">{copy.treatmentPlaceholder}</option>
            {treatments.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
            <option value="unsure">{copy.treatmentUnsure}</option>
          </select>
        </div>

        <div>
          <label htmlFor={id("name")} className={labelClasses}>
            {copy.name}
          </label>
          <input
            id={id("name")}
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={copy.namePlaceholder}
            className={cn(fieldClasses, "mt-3")}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={id("referral")} className={labelClasses}>
            {dict.appointment.form.referral}
          </label>
          <select
            id={id("referral")}
            value={referral}
            onChange={(event) => setReferral(event.target.value)}
            className={cn(fieldClasses, "mt-3 appearance-none pr-10 sm:max-w-[calc(50%-0.625rem)]")}
          >
            <option value="">{dict.appointment.form.referralPlaceholder}</option>
            {REFERRAL_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {referralLabels[option]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-sm bg-[#1f8a4c] px-6 text-[0.8rem] font-medium tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#18703d] sm:w-auto"
      >
        <WhatsApp className="h-5 w-5" />
        {copy.send}
      </a>
      <p className="mt-4 text-[0.85rem] leading-relaxed text-ink-500 dark:text-bone-300">
        {copy.privacy}
      </p>
    </div>
  );
}
