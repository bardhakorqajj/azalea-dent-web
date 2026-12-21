import type { Metadata } from "next";
import Link from "next/link";

import { galleryKindLabel } from "@/admin/format";
import { getAdminContext } from "@/admin/locale";
import { SelectField } from "@/components/admin/Fields";
import { FilterBar } from "@/components/admin/FilterBar";
import { DialogButton } from "@/components/admin/DialogButton";
import {
  IconChevronLeft,
  IconChevronRight,
  IconGallery,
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
import {
  galleryOrder,
  isImportedPhoto,
  photos as sitePhotos,
  workPhotos,
  type Photo,
} from "@/content/images";
import { formatBytes, MAX_UPLOAD_BYTES } from "@/lib/admin/image";
import { readCsrfToken } from "@/lib/admin/session";
import {
  galleryCounts,
  listGalleryImages,
  type GalleryImageWithMedia,
} from "@/lib/db/repos/gallery";
import { databaseReady } from "@/lib/db/status";
import { GALLERY_KINDS, manyOf, text } from "@/lib/db/types";

import {
  moveGalleryImageAction,
  toggleGalleryPublishedAction,
  uploadGalleryImagesAction,
} from "./actions";

export const metadata: Metadata = { title: "Galeria" };

/**
 * The gallery.
 *
 * A grid rather than a table: these are photographs, and a row of filenames is
 * no way to choose between them.
 *
 * Laid out the way the public Gallery page shows them, section by section:
 * the photos that ship with the site first (read-only here), then the uploads
 * that join them. Uploads of a kind the site has no place for get a section of
 * their own, so nothing looks published that a visitor never sees. The upload form posts straight to a server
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

  /* One type or several; none ticked shows them all. */
  const kinds = manyOf(GALLERY_KINDS, params.kind);

  const [images, counts, csrfToken] = await Promise.all([
    listGalleryImages({ kind: kinds }),
    galleryCounts(),
    readCsrfToken(),
  ]);

  const csrf = csrfToken ?? "";
  const sizeLimit = formatBytes(MAX_UPLOAD_BYTES);

  const kindOptions = GALLERY_KINDS.map((value) => ({
    value,
    label: galleryKindLabel(value, dict),
  }));

  /* The public Gallery page's sections, in its order. A kind filter keeps the
     built-in photos only where they are of that kind. */
  const showAll = kinds.length === 0;
  const sections: Section[] = [
    {
      key: "clinic",
      title: dict.gallery.sectionClinic,
      hint: dict.gallery.sectionClinicHint,
      site: showAll || kinds.includes("clinic") ? galleryOrder.map((key) => sitePhotos[key]) : [],
      uploads: images.filter((image) => image.kind === "clinic" || image.kind === "other"),
      fit: "cover",
    },
    {
      key: "work",
      title: dict.gallery.sectionWork,
      hint: dict.gallery.sectionWorkHint,
      site: showAll || kinds.includes("work") ? workPhotos : [],
      uploads: images.filter((image) => image.kind === "work"),
      fit: "contain",
    },
    {
      key: "team",
      title: dict.gallery.sectionHidden,
      hint: dict.gallery.sectionHiddenHint,
      site: [],
      uploads: images.filter((image) => image.kind === "team"),
      fit: "cover",
    },
  ].filter((section): section is Section => section.site.length + section.uploads.length > 0);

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
            {/* The upload form opens over the page, so the pictures get the
                full width instead of sharing it with a form. */}
            <DialogButton
              label={dict.gallery.upload}
              title={dict.gallery.upload}
              closeLabel={dict.common.close}
              icon={<IconUpload className="h-4 w-4" />}
              tone="primary"
            >
              <form
                action={uploadGalleryImagesAction}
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

                <SelectField
                  name="kind"
                  label={dict.gallery.kind}
                  defaultValue="clinic"
                  options={kindOptions}
                />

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
        <Card>
          <FilterBar
            action="/gallery"
            clearHref="/gallery"
            clearLabel={dict.common.clearFilters}
            hasFilters={kinds.length > 0}
            panel={{
              label: dict.common.filters,
              applyLabel: dict.common.apply,
              cancelLabel: dict.common.cancel,
              allLabel: dict.common.all,
              selectedLabel: dict.common.selectedCount,
            }}
            selects={[
              {
                name: "kind",
                label: dict.gallery.kind,
                values: kinds,
                options: kindOptions,
              },
            ]}
          >
            <span className="tnum ml-auto text-[0.8125rem] text-fg-subtle">
              {sections.reduce((sum, section) => sum + section.site.length + section.uploads.length, 0)}
            </span>
          </FilterBar>
        </Card>

        {sections.length === 0 ? (
          <Card>
            <EmptyState
              title={dict.gallery.empty}
              hint={dict.gallery.emptyHint.replace("{size}", sizeLimit)}
              icon={<IconGallery />}
            />
          </Card>
        ) : (
          sections.map((section) => (
            <section key={section.key} aria-labelledby={`gallery-${section.key}`}>
              <div className="mb-2.5 flex items-baseline gap-2 px-0.5">
                <h2 id={`gallery-${section.key}`} className="text-[0.9375rem] font-semibold">
                  {section.title}
                </h2>
                <span className="tnum text-[0.8125rem] text-fg-subtle">
                  {section.site.length + section.uploads.length}
                </span>
              </div>
              <p className="-mt-1.5 mb-3 px-0.5 text-[0.8125rem] text-fg-muted">{section.hint}</p>

              <div className="admin-list-dim grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
                {section.site.map((photo, index) => (
                  <SitePhotoTile
                    key={`site-${index}`}
                    photo={photo}
                    fit={section.fit}
                    alt={photo.alt[locale]}
                    caption={photo.caption[locale]}
                    label={dict.gallery.sitePhoto}
                    hint={dict.gallery.sitePhotoHint}
                    publishedLabel={dict.common.published}
                  />
                ))}

                {section.uploads.map((image, index) => (
                  <Card key={image.id} className="overflow-hidden" as="article">
                    <Link href={`/gallery/${image.id}`} className="block">
                      {/* eslint-disable-next-line @next/next/no-img-element -- a dashboard thumbnail from an id-addressed route */}
                      <img
                        src={`/api/media/${image.media_id}`}
                        alt={text(image.alt, locale)}
                        className={`aspect-[4/3] w-full bg-surface-muted ${
                          section.fit === "contain" ? "object-contain" : "object-cover"
                        }`}
                      />
                    </Link>

                    <div className="px-3 py-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone={image.is_published ? "positive" : "neutral"}>
                          {image.is_published ? dict.common.published : dict.common.unpublished}
                        </Badge>
                        {image.kind === "work" && (
                          <Badge tone={image.consent_on_file ? "info" : "danger"}>
                            {galleryKindLabel(image.kind, dict)}
                          </Badge>
                        )}
                        {image.kind === "other" && (
                          <Badge tone="neutral">{galleryKindLabel(image.kind, dict)}</Badge>
                        )}
                        {image.is_featured && <Badge tone="gold">{dict.common.featured}</Badge>}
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
                            disabled={index === section.uploads.length - 1}
                          />
                        </div>

                        <form action={toggleGalleryPublishedAction}>
                          <input type="hidden" name="csrf" value={csrf} />
                          <input type="hidden" name="id" value={image.id} />
                          <button
                            type="submit"
                            className={buttonClass("quiet", "sm", "min-h-7 px-2 text-[0.75rem]")}
                          >
                            {image.is_published ? dict.reviews.unpublish : dict.reviews.publish}
                          </button>
                        </form>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </>
  );
}

type Section = {
  key: "clinic" | "work" | "team";
  title: string;
  hint: string;
  /** Photos that ship with the site and always show; read-only here. */
  site: Photo[];
  uploads: GalleryImageWithMedia[];
  /** Before/after pairs are tall, so their tiles show the whole frame. */
  fit: "cover" | "contain";
};

/** A photo bundled with the site: shown as it appears, with no controls. */
function SitePhotoTile({
  photo,
  fit,
  alt,
  caption,
  label,
  hint,
  publishedLabel,
}: {
  photo: Photo;
  fit: Section["fit"];
  alt: string;
  caption: string;
  label: string;
  hint: string;
  publishedLabel: string;
}) {
  const src = isImportedPhoto(photo.src) ? photo.src.src : photo.src.url;

  return (
    <Card className="overflow-hidden" as="article">
      {/* eslint-disable-next-line @next/next/no-img-element -- a dashboard thumbnail of a bundled asset */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`aspect-[4/3] w-full bg-surface-muted ${
          fit === "contain" ? "object-contain" : "object-cover"
        }`}
        style={photo.focus ? { objectPosition: photo.focus } : undefined}
      />
      <div className="px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone="positive">{publishedLabel}</Badge>
          <span title={hint}>
            <Badge tone="neutral">{label}</Badge>
          </span>
        </div>
        <p className="mt-1.5 truncate text-[0.75rem] text-fg-muted" title={caption}>
          {caption}
        </p>
      </div>
    </Card>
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
