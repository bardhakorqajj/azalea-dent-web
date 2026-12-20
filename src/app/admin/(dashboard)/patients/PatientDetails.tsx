"use client";

import { useState } from "react";

import type { AdminDictionary } from "@/admin/get-dictionary";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { IconEdit, IconTrash } from "@/components/admin/Icons";
import { Card, CardBody, CardHeader, Dash, FieldValue, buttonClass } from "@/components/admin/Ui";
import type { PatientRow } from "@/lib/db/types";

import { deletePatientAction, updatePatientAction } from "./actions";
import { PatientForm } from "./PatientForm";

/**
 * A patient's details, read first and edited on request.
 *
 * Opening a patient shows what is on file as plain text; "Ndrysho" swaps the
 * card for the edit form in place, and Cancel swaps it back. "Ndrysho" and
 * "Fshi" sit at the top right of the card. After a good save the page is
 * rendered afresh with a new `key` (the row's last change), so it opens on
 * the details again; a failed save keeps the form, with the errors in it.
 */
export function PatientDetails({
  patient,
  csrf,
  dateOfBirth,
  labels,
}: {
  patient: PatientRow;
  csrf: string;
  /** Already formatted for the admin's language, or null. */
  dateOfBirth: string | null;
  labels: {
    patients: AdminDictionary["patients"];
    common: AdminDictionary["common"];
  };
}) {
  const [editing, setEditing] = useState(false);
  const { patients: t, common } = labels;

  if (editing) {
    return (
      <PatientForm
        action={updatePatientAction}
        csrfToken={csrf}
        patient={patient}
        cancelHref={`/patients/${patient.id}`}
        onCancel={() => setEditing(false)}
        labels={labels}
      />
    );
  }

  return (
    <Card>
      <CardHeader
        title={t.details}
        actions={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className={buttonClass("secondary", "sm")}
            >
              <IconEdit className="h-3.5 w-3.5" />
              {t.editDetails}
            </button>
            <form action={deletePatientAction}>
              <input type="hidden" name="csrf" value={csrf} />
              <input type="hidden" name="id" value={patient.id} />
              <ConfirmSubmit
                label={common.delete}
                title={t.deleteConfirm}
                body={t.deleteConfirmBody}
                confirmLabel={common.delete}
                cancelLabel={common.cancel}
                icon={<IconTrash className="h-3.5 w-3.5" />}
              />
            </form>
          </div>
        }
      />
      <CardBody>
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          <FieldValue label={t.fullName}>{patient.full_name}</FieldValue>
          <FieldValue label={common.phone}>
            {patient.phone ? (
              <a href={`tel:${patient.phone.replace(/\s+/g, "")}`} className="tnum hover:underline">
                {patient.phone}
              </a>
            ) : (
              <Dash />
            )}
          </FieldValue>
          <FieldValue label={common.email}>
            {patient.email ? (
              <a href={`mailto:${patient.email}`} className="break-all hover:underline">
                {patient.email}
              </a>
            ) : (
              <Dash />
            )}
          </FieldValue>
          <FieldValue label={t.dateOfBirth}>{dateOfBirth ?? <Dash />}</FieldValue>
          <FieldValue label={t.address}>{patient.address || <Dash />}</FieldValue>
          <FieldValue label={t.internalNotes} className="sm:col-span-2">
            {patient.notes ? (
              <span className="whitespace-pre-line">{patient.notes}</span>
            ) : (
              <Dash />
            )}
          </FieldValue>
        </dl>
      </CardBody>
    </Card>
  );
}
