"use client";

import { useState } from "react";

import type { AdminDictionary } from "@/admin/get-dictionary";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { IconCheck, IconEdit, IconExternal, IconTrash } from "@/components/admin/Icons";
import {
  ActionLink,
  Badge,
  Card,
  CardBody,
  CardHeader,
  Dash,
  FieldValue,
  PageHeader,
  buttonClass,
} from "@/components/admin/Ui";
import { locales, type Locale } from "@/i18n/config";
import type { LocalisedValue, TeamMemberRow } from "@/lib/db/types";

import { deleteTeamMemberAction, updateTeamMemberAction } from "./actions";
import { TeamMemberForm } from "./TeamMemberForm";

const FORM_ID = "team-member-form";
const DELETE_FORM_ID = "team-member-delete";

/**
 * One team member: the profile first, the form on request.
 *
 * Opening a member shows what the website shows — photo, role, biography in
 * each language, qualifications, links — with Ndrysho and Fshi in the page
 * header. Ndrysho swaps the profile for the form in place, and the header
 * then holds Fshi, Anulo and Ruaj, seen without scrolling the form; Ruaj and
 * Anulo also end the form. After a good save the page renders afresh with a
 * new `key` (the row's last change), so it opens on the profile again; a
 * failed save keeps the form and its errors.
 *
 * Delete posts its own small form, so it works the same in both modes and is
 * never the form's default button: Enter in a field saves.
 */
export function TeamMemberDetails({
  member,
  csrf,
  publicHref,
  labels,
  localeLabels,
}: {
  member: TeamMemberRow;
  csrf: string;
  /** The member's section on the website, when they are shown there. */
  publicHref: string | null;
  labels: {
    team: AdminDictionary["team"];
    common: AdminDictionary["common"];
    gallery: AdminDictionary["gallery"];
  };
  localeLabels: Record<Locale, string>;
}) {
  const [editing, setEditing] = useState(false);
  const { team: t, common } = labels;

  const deleteButton = (
    <ConfirmSubmit
      form={DELETE_FORM_ID}
      label={common.delete}
      title={t.deleteConfirm}
      body={t.deleteConfirmBody}
      confirmLabel={common.delete}
      cancelLabel={common.cancel}
      size="md"
      icon={<IconTrash className="h-4 w-4" />}
    />
  );
  const divider = <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-line sm:block" />;

  return (
    <>
      <form id={DELETE_FORM_ID} action={deleteTeamMemberAction} hidden>
        <input type="hidden" name="csrf" value={csrf} />
        <input type="hidden" name="id" value={member.id} />
      </form>

      <PageHeader
        title={member.name}
        description={editing ? t.editTitle : undefined}
        actions={
          editing ? (
            <>
              {/* First in the page, so it is the edit form's default button
                  (Enter in a field saves); `order-last` shows it at the end. */}
              <button
                type="submit"
                form={FORM_ID}
                className={buttonClass("primary", "md", "order-last")}
              >
                <IconCheck className="h-4 w-4" />
                {common.save}
              </button>
              {deleteButton}
              {divider}
              {/* Keyed apart from Ndrysho, so React swaps the button rather
                  than fading one colour into the other. */}
              <button
                key="cancel"
                type="button"
                onClick={() => setEditing(false)}
                className={buttonClass("secondary", "md")}
              >
                {common.cancel}
              </button>
            </>
          ) : (
            <>
              {publicHref && (
                <ActionLink href={publicHref} tone="quiet" external>
                  <IconExternal className="h-4 w-4" />
                  <span className="sr-only sm:not-sr-only">{common.onPublicSite}</span>
                </ActionLink>
              )}
              {deleteButton}
              {divider}
              <button
                key="edit"
                type="button"
                onClick={() => setEditing(true)}
                className={buttonClass("primary", "md")}
              >
                <IconEdit className="h-4 w-4" />
                {t.editDetails}
              </button>
            </>
          )
        }
      />

      <div className="mt-5">
        {editing ? (
          <TeamMemberForm
            id={FORM_ID}
            action={updateTeamMemberAction}
            csrfToken={csrf}
            member={member}
            cancelHref={`/team/${member.id}`}
            onCancel={() => setEditing(false)}
            localeLabels={localeLabels}
            labels={labels}
          />
        ) : (
          <Profile member={member} labels={labels} localeLabels={localeLabels} />
        )}
      </div>
    </>
  );
}

function Profile({
  member,
  labels,
  localeLabels,
}: {
  member: TeamMemberRow;
  labels: { team: AdminDictionary["team"]; common: AdminDictionary["common"] };
  localeLabels: Record<Locale, string>;
}) {
  const { team: t, common } = labels;
  const socials = (
    [
      ["instagram", t.instagram],
      ["facebook", t.facebook],
      ["linkedin", t.linkedin],
      ["tiktok", t.tiktok],
    ] as const
  ).filter(([field]) => member.socials?.[field]);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="min-w-0 space-y-5">
        <Card>
          <CardHeader title={t.profile} />
          <CardBody>
            <div className="flex items-start gap-4">
              {member.photo_id ? (
                // eslint-disable-next-line @next/next/no-img-element -- a dashboard thumbnail from an id-addressed route
                <img
                  src={`/api/media/${member.photo_id}`}
                  alt=""
                  className="h-20 w-20 shrink-0 rounded-2xl object-cover ring-1 ring-line"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-accent/14 font-display text-[1.75rem] text-accent-fg"
                >
                  {member.name.trim().charAt(0).toUpperCase()}
                </span>
              )}
              <dl className="grid min-w-0 flex-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                <FieldValue label={common.name}>{member.name}</FieldValue>
                <FieldValue label={common.slug}>
                  <code className="text-[0.8125rem] text-fg-muted">{member.slug}</code>
                </FieldValue>
              </dl>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={`${t.role} · ${t.bio}`} />
          <CardBody>
            <dl className="space-y-4">
              {locales.map((locale) => (
                <FieldValue key={locale} label={localeLabels[locale]}>
                  <span className="block font-medium">{say(member.role, locale) ?? <Dash />}</span>
                  {say(member.bio, locale) && (
                    <span className="mt-1 block text-[0.875rem] leading-relaxed whitespace-pre-line text-fg-muted">
                      {say(member.bio, locale)}
                    </span>
                  )}
                </FieldValue>
              ))}
            </dl>
          </CardBody>
        </Card>

        {(member.qualifications.length > 0 || member.specialties.length > 0) && (
          <Card>
            <CardHeader title={t.qualifications} />
            <CardBody>
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                <FieldValue label={t.qualifications}>
                  <List items={member.qualifications} />
                </FieldValue>
                <FieldValue label={t.specialties}>
                  <List items={member.specialties} />
                </FieldValue>
              </dl>
            </CardBody>
          </Card>
        )}
      </div>

      <div className="min-w-0 space-y-5">
        <Card>
          <CardHeader title={common.status} />
          <CardBody>
            <Badge tone={member.is_active ? "positive" : "neutral"}>
              {member.is_active ? common.active : common.inactive}
            </Badge>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={t.socials} />
          <CardBody>
            {socials.length === 0 ? (
              <Dash />
            ) : (
              <ul className="space-y-2 text-[0.875rem]">
                {socials.map(([field, label]) => (
                  <li key={field}>
                    <a
                      href={member.socials[field]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:underline"
                    >
                      {label}
                      <IconExternal className="h-3.5 w-3.5 text-fg-subtle" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

/** One language of a field, or null when it is empty. */
function say(value: LocalisedValue | null | undefined, locale: Locale): string | null {
  const text = (value?.[locale] ?? "").trim();
  return text === "" ? null : text;
}

/** The points as a list, each in Albanian or else the first language that has it. */
function List({ items }: { items: LocalisedValue[] }) {
  const shown = items
    .map((item) => say(item, "sq") ?? say(item, "en") ?? say(item, "de"))
    .filter((item): item is string => item !== null);
  if (shown.length === 0) return <Dash />;
  return (
    <ul className="list-disc space-y-1 pl-4 text-[0.9375rem]">
      {shown.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}
