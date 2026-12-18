import type { Metadata } from "next";
import Link from "next/link";

import { galleryKindLabel } from "@/admin/format";
import { getAdminContext } from "@/admin/locale";
import { LocalisedField, SelectField, TextField } from "@/components/admin/Fields";
import { FilterForm } from "@/components/admin/FilterForm";
import { ListLink } from "@/components/admin/ListNavigation";
import { DialogButton } from "@/components/admin/DialogButton";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import {
  IconChevronLeft,
  IconChevronRight,
  IconGallery,
  IconPlus,
  IconUpload,
} from "@/components/admin/Icons";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Toast } from "@/components/admin/Toast";
import {
  Badge,
  Callout,
  Card,
  EmptyState,
  PageHeader,
  buttonClass,
} from "@/components/admin/Ui";
import { localeNames } from "@/i18n/config";
import { formatBytes, MAX_UPLOAD_BYTES } from "@/lib/admin/image";
import { readCsrfToken } from "@/lib/admin/session";
import {
  galleryCounts,
  listGalleryCategories,
  listGalleryImages,
} from "@/lib/db/repos/gallery";
import { databaseReady } from "@/lib/db/status";
import { GALLERY_KINDS, oneOf, text } from "@/lib/db/types";

import {
  createGalleryCategoryAction,
  deleteGalleryCategoryAction,
  moveGalleryImageAction,
  toggleGalleryPublishedAction,
  uploadGalleryImagesAction,
} from "./actions";

export const metadata: Metadata = { title: "Galeria" };

/**
 * The gallery.
 *
 * A grid rather than a table: these are photographs, and a row of filenames is
 * no way to choose between them. The upload form posts straight to a server
 * action with `multiple`, so several photos can be added at once and it works
 * without JavaScript.
 */
export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const { dict, locale } = await getAdminContext();

  if (!(await databaseReady())) {
    return (
      <>
        <PageHeader title={dict.gallery.title} />
        <Card className="mt-5">
          <EmptyState
            title={dict.errors.databaseMissing}
            hint={dict.errors.databaseMissingBody}
          />
        </Card>
      </>
    );
  }

  const kind = oneOf(GALLERY_KINDS, params.kind);

  const [images, categories, counts, csrfToken] = await Promise.all([
    listGalleryImages({
      categoryId: params.category,
      kind: kind ?? "all",
    }),
    listGalleryCategories(),
    galleryCounts(),
    readCsrfToken(),
  ]);

  const csrf = csrfToken ?? "";
  const sizeLimit = formatBytes(MAX_UPLOAD_BYTES);

  const categoryOptions = [
    { value: "", label: dict.gallery.noCategory },
    ...categories.map((category) => ({
      value: category.id,
      label: text(category.name, locale) || category.slug,
    })),
  ];

  const kindOptions = GALLERY_KINDS.map((value) => ({
    value,
    label: galleryKindLabel(value, dict),
  }));

  return (
    <>
      <PageHeader
        title={dict.gallery.title}
        description={
          counts.total > 0
            ? `${counts.published}/${counts.total} ${dict.common.published.toLowerCase()}`
            : dict.gallery.subtitle
        }
        actions={
          <>
            {/* Categories and uploads open over the page, so the pictures
                get the full width instead of sharing it with two forms. */}
            <DialogButton
              label={dict.gallery.categories}
              title={dict.gallery.categories}
              closeLabel={dict.common.close}
            >
              {categories.length > 0 && (
                <ul className="admin-divide -mx-5 -mt-4 mb-4 divide-y border-b">
                  {categories.map((category) => (
                    <li
                      key={category.id}
                      className="flex items-center justify-between gap-2 px-5 py-2"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[0.875rem]">
                          {text(category.name, locale) || category.slug}
                        </span>
                        <span className="tnum block text-[0.75rem] text-fg-subtle">
                          {category.image_count}
                        </span>
                      </span>
                      <form action={deleteGalleryCategoryAction}>
                        <input type="hidden" name="csrf" value={csrf} />
                        <input type="hidden" name="id" value={category.id} />
                        <ConfirmSubmit
                          label={dict.common.delete}
                          title={dict.common.delete}
                          confirmLabel={dict.common.delete}
                          cancelLabel={dict.common.cancel}
                          tone="quiet"
                        />
                      </form>
                    </li>
                  ))}
                </ul>
              )}
              <form action={createGalleryCategoryAction} className="space-y-3.5">
                <input type="hidden" name="csrf" value={csrf} />
                <LocalisedField
                  name="name"
                  label={dict.gallery.createCategory}
                  localeLabels={localeNames}
                />
                <TextField name="slug" label={dict.common.slug} />
                <SubmitButton pendingLabel={dict.common.saving} tone="secondary">
                  <IconPlus className="h-4 w-4" />
                  {dict.common.create}
                </SubmitButton>
              </form>
            </DialogButton>

            <DialogButton
              label={dict.gallery.upload}
              title={dict.gallery.upload}
              closeLabel={dict.common.close}
              icon={<IconUpload className="h-4 w-4" />}
              tone="primary"
            >
              <form
                action={uploadGalleryImagesAction}
                encType="multipart/form-data"
                className="space-y-3.5"
              >
                <input type="hidden" name="csrf" value={csrf} />

                <div>
                  <label htmlFor="gallery-files" className="admin-label mb-1">
                    {dict.common.image}
                  </label>
                  <input
                    id="gallery-files"
                    name="files"
                    type="file"
                    multiple
                    required
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="admin-control py-1.5 text-[0.8125rem] file:mr-3 file:rounded-md file:border-0 file:bg-solid file:px-3 file:py-1.5 file:text-solid-fg"
                  />
                  <p className="mt-1 text-[0.75rem] leading-relaxed text-fg-muted">
                    {dict.gallery.emptyHint.replace("{size}", sizeLimit)}
                  </p>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <SelectField
                    name="kind"
                    label={dict.gallery.kind}
                    defaultValue="clinic"
                    options={kindOptions}
                  />
                  <SelectField
                    name="categoryId"
                    label={dict.gallery.category}
                    options={categoryOptions}
                  />
                </div>

                <SubmitButton pendingLabel={dict.gallery.uploading} className="w-full">
                  <IconUpload className="h-4 w-4" />
                  {dict.gallery.upload}
                </SubmitButton>
              </form>
            </DialogButton>
          </>
        }
      />

      <Toast
        closeLabel={dict.common.close}
        messages={{
          saved: dict.gallery.savedNotice,
          deleted: dict.gallery.savedNotice,
          imported: dict.services.importDone,
          error: dict.gallery.uploadFailed,
        }}
      />

      <Callout tone="warning" className="mt-4">
        {dict.gallery.privacyNotice}
      </Callout>

      {counts.awaitingConsent > 0 && (
        <Callout tone="info" className="mt-2.5">
          {dict.gallery.consentHint}
        </Callout>
      )}

      <div className="mt-4 space-y-4">
          {/* --- Filters ------------------------------------------------- */}
          <Card>
            <FilterForm
              action="/gallery"
              className="flex flex-wrap items-center gap-2 px-3 py-2.5 sm:px-4"
            >
              <label htmlFor="filter-category" className="sr-only">
                {dict.gallery.category}
              </label>
              <select
                id="filter-category"
                name="category"
                defaultValue={params.category ?? ""}
                className="admin-control admin-select min-h-9 w-auto max-w-[15rem] py-1.5 text-[0.875rem]"
              >
                <option value="">{`${dict.gallery.category}: ${dict.common.all}`}</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {text(category.name, locale) || category.slug}
                  </option>
                ))}
              </select>

              <label htmlFor="filter-kind" className="sr-only">
                {dict.gallery.kind}
              </label>
              <select
                id="filter-kind"
                name="kind"
                defaultValue={params.kind ?? ""}
                className="admin-control admin-select min-h-9 w-auto max-w-[15rem] py-1.5 text-[0.875rem]"
              >
                <option value="">{`${dict.gallery.kind}: ${dict.common.all}`}</option>
                {kindOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <button type="submit" className={buttonClass("secondary", "sm", "min-h-9")}>
                {dict.common.filter}
              </button>
              {(params.category || params.kind) && (
                <ListLink href="/gallery" className={buttonClass("quiet", "sm", "min-h-9")}>
                  {dict.common.clearFilters}
                </ListLink>
              )}
              <span className="tnum ml-auto text-[0.8125rem] text-fg-subtle">
                {images.length}
              </span>
            </FilterForm>
          </Card>

          {/* --- The grid ----------------------------------------------- */}
      {images.length === 0 ? (
        <Card>
          <EmptyState
            title={dict.gallery.empty}
            hint={dict.gallery.emptyHint.replace("{size}", sizeLimit)}
            icon={<IconGallery />}
          />
        </Card>
      ) : (
        <div className="admin-list-dim grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
          {images.map((image, index) => (
            <Card key={image.id} className="overflow-hidden" as="article">
              <Link href={`/gallery/${image.id}`} className="block">
                {/* eslint-disable-next-line @next/next/no-img-element -- a dashboard thumbnail from an id-addressed route */}
                <img
                  src={`/api/media/${image.media_id}`}
                  alt={text(image.alt, locale)}
                  className="aspect-[4/3] w-full bg-surface-muted object-cover"
                />
              </Link>

              <div className="px-3 py-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone={image.is_published ? "positive" : "neutral"}>
                    {image.is_published
                      ? dict.common.published
                      : dict.common.unpublished}
                  </Badge>
                  {image.kind === "work" && (
                    <Badge tone={image.consent_on_file ? "info" : "danger"}>
                      {galleryKindLabel(image.kind, dict)}
                    </Badge>
                  )}
                  {image.is_featured && (
                    <Badge tone="gold">{dict.common.featured}</Badge>
                  )}
                </div>

                {!text(image.alt, locale) && (
                  <p className="mt-1.5 text-[0.75rem] text-danger">
                    {dict.gallery.altText}: {dict.errors.required.toLowerCase()}
                  </p>
                )}

                <div className="mt-2 flex items-center justify-between gap-1">
                  <div className="flex gap-1">
                    <MoveButton
                      id={image.id}
                      csrf={csrf}
                      direction="up"
                      label={dict.common.moveUp}
                      disabled={index === 0}
                    />
                    <MoveButton
                      id={image.id}
                      csrf={csrf}
                      direction="down"
                      label={dict.common.moveDown}
                      disabled={index === images.length - 1}
                    />
                  </div>

                  <form action={toggleGalleryPublishedAction}>
                    <input type="hidden" name="csrf" value={csrf} />
                    <input type="hidden" name="id" value={image.id} />
                    <button
                      type="submit"
                      className={buttonClass("quiet", "sm", "min-h-7 px-2 text-[0.75rem]")}
                    >
                      {image.is_published
                        ? dict.reviews.unpublish
                        : dict.reviews.publish}
                    </button>
                  </form>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      </div>
    </>
  );
}

function MoveButton({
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
    <form action={moveGalleryImageAction}>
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
