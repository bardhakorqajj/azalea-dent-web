import type { Metadata } from "next";
import Link from "next/link";

import { getAdminContext } from "@/admin/locale";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { CheckboxField, LocalisedField } from "@/components/admin/Fields";
import {
  IconChevronLeft,
  IconChevronRight,
  IconContent,
  IconPlus,
} from "@/components/admin/Icons";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Toast } from "@/components/admin/Toast";
import {
  Badge,
  Callout,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  PageHeader,
  buttonClass,
} from "@/components/admin/Ui";
import { localeNames, locales } from "@/i18n/config";
import { readCsrfToken } from "@/lib/admin/session";
import { blocksInGroup, contentGroups, type ContentGroup } from "@/lib/cms/registry";
import { contentOverrides, listFaqItems } from "@/lib/db/repos/content";
import { faqItemWithShippedTranslations } from "@/lib/public/translations";
import { databaseReady } from "@/lib/db/status";
import { text } from "@/lib/db/types";
import { cn } from "@/lib/utils";

import {
  createFaqItemAction,
  deleteFaqItemAction,
  moveFaqItemAction,
  resetContentBlockAction,
  saveContentGroupAction,
  updateFaqItemAction,
} from "./actions";

export const metadata: Metadata = { title: "Përmbajtja e faqes" };

/**
 * Editable website copy, grouped by the page it appears on, plus the FAQ.
 *
 * Every field shows the site's original text as its placeholder, and clearing
 * a field restores it. That is the safety property of the whole CMS: nothing
 * the clinic does here can leave the public site with an empty heading.
 */
export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const { dict, locale } = await getAdminContext();

  if (!(await databaseReady())) {
    return (
      <>
        <PageHeader title={dict.content.title} />
        <Card className="mt-5">
          <EmptyState
            title={dict.errors.databaseMissing}
            hint={dict.errors.databaseMissingBody}
          />
        </Card>
      </>
    );
  }

  const groupLabels: Record<ContentGroup | "faq", string> = {
    home: dict.content.groupHome,
    about: dict.content.groupAbout,
    contact: dict.content.groupContact,
    footer: dict.content.groupFooter,
    faq: dict.content.groupFaq,
  };

  const requested = params.group ?? "home";
  const tab: ContentGroup | "faq" =
    requested === "faq" || (contentGroups as string[]).includes(requested)
      ? (requested as ContentGroup | "faq")
      : "home";

  const [overrides, faqItems, csrfToken] = await Promise.all([
    contentOverrides(),
    tab === "faq"
      ? listFaqItems().then((items) => items.map(faqItemWithShippedTranslations))
      : Promise.resolve([]),
    readCsrfToken(),
  ]);

  const csrf = csrfToken ?? "";

  return (
    <>
      <PageHeader title={dict.content.title} description={dict.content.subtitle} />

      <Toast
        closeLabel={dict.common.close}
        messages={{
          saved: dict.content.savedNotice,
          deleted: dict.content.savedNotice,
          error: dict.errors.body,
        }}
      />

      <Callout tone="info" className="mt-5">
        {dict.content.hint}
      </Callout>

      {/* Tabs as links, so each group has its own address. */}
      <nav
        aria-label={dict.content.title}
        className="admin-divide mt-4 flex gap-1 overflow-x-auto border-b [scrollbar-width:none]"
      >
        {([...contentGroups, "faq"] as const).map((group) => (
          <Link
            key={group}
            href={`/content?group=${group}`}
            aria-current={tab === group ? "page" : undefined}
            className={cn(
              "-mb-px shrink-0 border-b-2 px-3 pt-1.5 pb-2 text-[0.875rem] font-medium whitespace-nowrap transition-colors",
              tab === group
                ? "border-accent text-fg"
                : "border-transparent text-fg-muted hover:text-fg",
            )}
          >
            {groupLabels[group]}
          </Link>
        ))}
      </nav>

      {tab === "faq" ? (
        <div className="mt-5 space-y-4">
          {faqItems.length === 0 ? (
            <Card>
              <EmptyState title={dict.content.faqEmpty} icon={<IconContent />} />
            </Card>
          ) : (
            faqItems.map((item, index) => (
              <Card key={item.id}>
                <CardHeader
                  title={text(item.question, locale) || dict.content.faqQuestion}
                  actions={
                    <div className="flex items-center gap-1.5">
                      <Badge tone={item.is_active ? "positive" : "neutral"}>
                        {item.is_active ? dict.common.active : dict.common.inactive}
                      </Badge>
                      <FaqMove
                        id={item.id}
                        csrf={csrf}
                        direction="up"
                        label={dict.common.moveUp}
                        disabled={index === 0}
                      />
                      <FaqMove
                        id={item.id}
                        csrf={csrf}
                        direction="down"
                        label={dict.common.moveDown}
                        disabled={index === faqItems.length - 1}
                      />
                    </div>
                  }
                />
                <CardBody>
                  <form action={updateFaqItemAction} className="space-y-4">
                    <input type="hidden" name="csrf" value={csrf} />
                    <input type="hidden" name="id" value={item.id} />

                    <LocalisedField
                      name="question"
                      label={dict.content.faqQuestion}
                      value={item.question}
                      localeLabels={localeNames}
                    />
                    <LocalisedField
                      name="answer"
                      label={dict.content.faqAnswer}
                      value={item.answer}
                      localeLabels={localeNames}
                      multiline
                      rows={3}
                    />
                    <CheckboxField
                      name="isActive"
                      label={dict.common.active}
                      defaultChecked={item.is_active}
                    />

                    <div className="flex items-center gap-3">
                      <SubmitButton
                        pendingLabel={dict.common.saving}
                        size="sm"
                        className="order-last ml-auto"
                      >
                        {dict.common.save}
                      </SubmitButton>
                      <div>
                        <ConfirmSubmit
                          formAction={deleteFaqItemAction}
                          label={dict.common.delete}
                          title={dict.common.delete}
                          confirmLabel={dict.common.delete}
                          cancelLabel={dict.common.cancel}
                        />
                      </div>
                    </div>
                  </form>
                </CardBody>
              </Card>
            ))
          )}

          <Card>
            <CardHeader title={dict.content.faqCreate} />
            <CardBody>
              <form action={createFaqItemAction} className="space-y-4">
                <input type="hidden" name="csrf" value={csrf} />
                <LocalisedField
                  name="question"
                  label={dict.content.faqQuestion}
                  localeLabels={localeNames}
                />
                <LocalisedField
                  name="answer"
                  label={dict.content.faqAnswer}
                  localeLabels={localeNames}
                  multiline
                  rows={3}
                />
                <SubmitButton pendingLabel={dict.common.saving} tone="secondary">
                  <IconPlus className="h-4 w-4" />
                  {dict.content.faqCreate}
                </SubmitButton>
              </form>
            </CardBody>
          </Card>
        </div>
      ) : (
        <form action={saveContentGroupAction} className="mt-5 space-y-4">
          <input type="hidden" name="csrf" value={csrf} />
          <input type="hidden" name="group" value={tab} />

          {/* One row per piece of copy — its name on the left, the three
              languages beside it — so a whole group reads as one table
              rather than a stack of cards. */}
          <Card as="section">
            <div
              aria-hidden="true"
              className="admin-divide hidden gap-4 rounded-t-[0.8125rem] border-b bg-surface-muted px-5 py-2 text-[0.6875rem] font-semibold tracking-[0.08em] text-fg-subtle uppercase lg:grid lg:grid-cols-[12rem_repeat(3,minmax(0,1fr))]"
            >
              <span />
              {locales.map((candidate) => (
                <span key={candidate}>{localeNames[candidate]}</span>
              ))}
            </div>

            <div className="admin-divide divide-y">
              {blocksInGroup(tab).map((block) => {
                const override = overrides.get(block.key);
                const edited = override !== undefined;

                return (
                  <div
                    key={block.key}
                    className="grid gap-x-4 gap-y-2.5 px-4 py-3.5 sm:px-5 lg:grid-cols-[12rem_repeat(3,minmax(0,1fr))]"
                  >
                    <div className="min-w-0">
                      <p className="text-[0.875rem] font-medium text-fg">
                        {text(block.label, locale)}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        {edited ? (
                          <>
                            <Badge tone="gold">{dict.content.edited}</Badge>
                            <ConfirmSubmit
                              formAction={resetContentBlockAction}
                              name="key"
                              value={block.key}
                              label={dict.content.resetToDefault}
                              title={dict.content.resetConfirm}
                              confirmLabel={dict.content.resetToDefault}
                              cancelLabel={dict.common.cancel}
                              tone="quiet"
                              className="min-h-7 px-1.5 text-[0.75rem]"
                            />
                          </>
                        ) : (
                          <span className="text-[0.75rem] text-fg-subtle">
                            {dict.content.usingDefault}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Each language's own field, prefilled with the override
                        and placeholder-ed with the site's original copy — so
                        it is always clear what clearing the field restores. */}
                    {locales.map((candidate) => {
                      const name = `block.${block.key}.${candidate}`;
                      return (
                        <div key={candidate} className="min-w-0">
                          <label
                            htmlFor={name}
                            className="mb-1 block text-[0.6875rem] font-semibold tracking-[0.09em] text-fg-subtle uppercase lg:sr-only"
                          >
                            {localeNames[candidate]}
                          </label>
                          {block.kind === "textarea" ? (
                            <textarea
                              id={name}
                              name={name}
                              rows={2}
                              defaultValue={override?.[candidate] ?? ""}
                              placeholder={block.fallback[candidate] ?? ""}
                              className="admin-control max-h-64 resize-y text-[0.875rem] leading-relaxed [field-sizing:content]"
                            />
                          ) : (
                            <input
                              id={name}
                              name={name}
                              type="text"
                              defaultValue={override?.[candidate] ?? ""}
                              placeholder={block.fallback[candidate] ?? ""}
                              className="admin-control text-[0.875rem]"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="flex items-center justify-end gap-2">
            <SubmitButton pendingLabel={dict.common.saving}>
              {dict.common.saveChanges}
            </SubmitButton>
          </div>
        </form>
      )}
    </>
  );
}

function FaqMove({
  id,
  csrf,
  direction,
  label,
  disabled,
}: {
  id: string;
  csrf: string;
  direction: "up" | "down";
  label: string;
  disabled: boolean;
}) {
  return (
    <form action={moveFaqItemAction}>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="direction" value={direction} />
      <button
        type="submit"
        disabled={disabled}
        aria-label={label}
        title={label}
        className={buttonClass("quiet", "sm", "min-h-7 px-1.5")}
      >
        {direction === "up" ? (
          <IconChevronLeft className="h-3.5 w-3.5 rotate-90" />
        ) : (
          <IconChevronRight className="h-3.5 w-3.5 rotate-90" />
        )}
      </button>
    </form>
  );
}
