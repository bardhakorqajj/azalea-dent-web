import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getAdminContext } from "@/admin/locale";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { IconCheck, IconExternal, IconTrash } from "@/components/admin/Icons";
import { Toast } from "@/components/admin/Toast";
import { ActionLink, Breadcrumbs, PageHeader, buttonClass } from "@/components/admin/Ui";
import { localeNames, path } from "@/i18n/config";
import { readCsrfToken } from "@/lib/admin/session";
import { getService } from "@/lib/db/repos/services";
import { serviceWithShippedTranslations } from "@/lib/public/translations";
import { asUuid } from "@/lib/db/sql";
import { text } from "@/lib/db/types";
import { siteUrl } from "@/lib/site";

import { deleteServiceAction, updateServiceAction } from "../actions";
import { ServiceForm } from "../ServiceForm";

export const metadata: Metadata = { title: "Shërbimi" };

const FORM_ID = "service-form";

export default async function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: raw } = await params;
  const id = asUuid(raw);
  if (!id) notFound();

  const { dict, locale } = await getAdminContext();
  const [service, csrfToken] = await Promise.all([getService(id), readCsrfToken()]);

  if (!service) notFound();

  const csrf = csrfToken ?? "";
  const title = text(service.title, locale) || service.slug;

  return (
    <>
      <Breadcrumbs
        items={[
          { label: dict.nav.breadcrumbHome, href: "/" },
          { label: dict.services.title, href: "/services" },
          { label: title },
        ]}
      />

      <PageHeader
        title={title}
        description={dict.services.editTitle}
        actions={
          /* The form is long, so its buttons are also here, where they are
             seen without scrolling: they act on the form through its id.
             Delete sits apart from Save, on the far side of Cancel. */
          <>
            {/* First in the page, so Enter in any field saves (a form's
                default button is its first submit button in the document,
                and this one comes before the form); `order-last` still shows
                it at the end of the row. */}
            <button
              type="submit"
              form={FORM_ID}
              className={buttonClass("primary", "md", "order-last")}
            >
              <IconCheck className="h-4 w-4" />
              {dict.common.save}
            </button>
            {service.is_active && (
              <ActionLink
                href={`${siteUrl()}${path(locale, `/services/${service.slug}`)}`}
                tone="quiet"
                external
              >
                <IconExternal className="h-4 w-4" />
                {/* Icon only on a phone, so the row fits on one line. */}
                <span className="sr-only sm:not-sr-only">{dict.common.onPublicSite}</span>
              </ActionLink>
            )}
            <ConfirmSubmit
              form={FORM_ID}
              formAction={deleteServiceAction}
              label={dict.common.delete}
              title={dict.services.deleteConfirm}
              body={dict.services.deleteConfirmBody}
              confirmLabel={dict.common.delete}
              cancelLabel={dict.common.cancel}
              size="md"
              icon={<IconTrash className="h-4 w-4" />}
            />
            <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-line sm:block" />
            <ActionLink href="/services" tone="secondary">
              {dict.common.cancel}
            </ActionLink>
          </>
        }
      />

      <Toast
        closeLabel={dict.common.close}
        messages={{ saved: dict.services.savedNotice, error: dict.errors.body }}
      />

      <div className="mt-5">
        <ServiceForm
          action={updateServiceAction}
          csrfToken={csrf}
          service={serviceWithShippedTranslations(service)}
          cancelHref="/services"
          localeLabels={localeNames}
          labels={{
            services: dict.services,
            common: dict.common,
            gallery: dict.gallery,
          }}
          id={FORM_ID}
        />
      </div>
    </>
  );
}
