import type { PoolClient } from "pg";

import { query, transaction } from "@/lib/db/client";
import { deleteMediaIfUnused } from "@/lib/db/repos/media";

/**
 * Undo after delete.
 *
 * Deleting through `deleteWithUndo` copies the row into `deleted_item` in the
 * same transaction as the delete, together with everything the delete
 * changes elsewhere, found from the database's own foreign keys:
 *
 *  - rows removed with it by `on delete cascade` (a patient's treatment
 *    history), copied whole, and theirs in turn;
 *  - rows whose link to it is cleared by `on delete set null` (a deleted
 *    service's appointments), remembered by id.
 *
 * `restoreDeleted` puts the row back, then the cascaded rows, then re-links
 * the rows that pointed at it (only those still pointing nowhere, so a link
 * changed since is left alone), all in one transaction.
 *
 * Copies are kept for a day. Without migration 0006 the table is missing and
 * a delete simply happens with no undo, as before.
 */

export type TrashTable =
  | "service"
  | "team_member"
  | "treatment"
  | "patient"
  | "patient_treatment"
  | "appointment"
  | "social_post"
  | "promotion"
  | "review"
  | "gallery_image"
  | "gallery_category"
  | "faq_item"
  | "message";

const TABLES: readonly TrashTable[] = [
  "service",
  "team_member",
  "treatment",
  "patient",
  "patient_treatment",
  "appointment",
  "social_post",
  "promotion",
  "review",
  "gallery_image",
  "gallery_category",
  "faq_item",
  "message",
];

/** How long a deleted row can still be brought back. */
const KEEP_HOURS = 24;

type Snapshot = {
  table: string;
  row: Record<string, unknown>;
  /** Rows deleted with it, in the order to put them back. */
  cascaded: { table: string; rows: Record<string, unknown>[] }[];
  /** Rows whose link to it (or to a cascaded row) was cleared, and to what. */
  unlinked: { table: string; column: string; links: { id: string; ref: string }[] }[];
};

type Reference = { child: string; column: string; action: "c" | "n" | string };

const IDENTIFIER = /^[a-z_][a-z0-9_]*$/;

function safe(name: string): string {
  if (!IDENTIFIER.test(name)) throw new Error(`Unexpected identifier: ${name}`);
  return name;
}

/** Foreign keys that point at a table, from the catalogue. */
async function referencesTo(client: PoolClient, table: string): Promise<Reference[]> {
  const result = await client.query<Reference>(
    `select c.conrelid::regclass::text as child, a.attname as column, c.confdeltype as action
       from pg_constraint c
       join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
      where c.contype = 'f' and c.confrelid = $1::regclass`,
    [table],
  );
  return result.rows;
}

/** The rows a delete of these ids takes with it, deepest last. */
async function collect(
  client: PoolClient,
  table: string,
  ids: string[],
  snapshot: Snapshot,
  depth: number,
): Promise<void> {
  if (ids.length === 0 || depth > 3) return;
  for (const reference of await referencesTo(client, table)) {
    const child = safe(reference.child);
    const column = safe(reference.column);
    if (reference.action === "c") {
      const rows = await client.query<{ row: Record<string, unknown> }>(
        `select to_jsonb(t) as row from ${child} t where ${column} = any($1::uuid[])`,
        [ids],
      );
      if (rows.rows.length === 0) continue;
      snapshot.cascaded.push({ table: child, rows: rows.rows.map((r) => r.row) });
      await collect(client, child, rows.rows.map((r) => String(r.row.id)), snapshot, depth + 1);
    } else if (reference.action === "n") {
      const rows = await client.query<{ id: string; ref: string }>(
        `select id::text, ${column}::text as ref from ${child} where ${column} = any($1::uuid[])`,
        [ids],
      );
      if (rows.rows.length > 0) {
        snapshot.unlinked.push({ table: child, column, links: rows.rows });
      }
    }
  }
}

function isMissingTable(error: unknown): boolean {
  return (error as { code?: string })?.code === "42P01";
}

export type DeleteResult = { deleted: boolean; undoId: string | null };

/** Deletes one row by id, keeping a copy to undo it with. */
export async function deleteWithUndo(table: TrashTable, id: string): Promise<DeleteResult> {
  const name = safe(table);
  try {
    const result = await transaction(async (client) => {
      const found = await client.query<{ row: Record<string, unknown> }>(
        `select to_jsonb(t) as row from ${name} t where id = $1::uuid`,
        [id],
      );
      const row = found.rows[0]?.row;
      if (!row) return { deleted: false, undoId: null };

      const snapshot: Snapshot = { table: name, row, cascaded: [], unlinked: [] };
      await collect(client, name, [id], snapshot, 0);

      const saved = await client.query<{ id: string }>(
        `insert into deleted_item (entity, entity_id, data) values ($1, $2::uuid, $3::jsonb) returning id`,
        [name, id, JSON.stringify(snapshot)],
      );
      await client.query(`delete from ${name} where id = $1::uuid`, [id]);
      return { deleted: true, undoId: saved.rows[0]?.id ?? null };
    });
    await purgeExpired();
    return result;
  } catch (error) {
    if (!isMissingTable(error)) throw error;
    /* Migration 0006 not applied: delete as before, with no undo. */
    const deleted = await query<{ id: string }>(`delete from ${name} where id = $1::uuid returning id`, [id]);
    return { deleted: deleted.length > 0, undoId: null };
  }
}

export type RestoreResult =
  | { ok: true; table: TrashTable; row: Record<string, unknown> }
  | { ok: false; reason: "gone" | "conflict" };

/** Puts a deleted row back, with what went with it. */
export async function restoreDeleted(undoId: string): Promise<RestoreResult> {
  try {
    return await transaction(async (client) => {
      const found = await client.query<{ entity: string; entity_id: string; data: Snapshot }>(
        `delete from deleted_item where id = $1::uuid returning entity, entity_id::text, data`,
        [undoId],
      );
      const item = found.rows[0];
      if (!item || !(TABLES as readonly string[]).includes(item.entity)) {
        return { ok: false, reason: "gone" } as const;
      }
      const { data } = item;

      const insert = async (table: string, row: Record<string, unknown>) => {
        const name = safe(table);
        await client.query(
          `insert into ${name} select * from jsonb_populate_record(null::${name}, $1::jsonb)`,
          [JSON.stringify(row)],
        );
      };

      try {
        await insert(data.table, data.row);
        for (const group of data.cascaded) {
          for (const row of group.rows) await insert(group.table, row);
        }
      } catch (error) {
        /* Something now holds its place (the same slug, say), or a row it
           points at has gone since. The transaction rolls back, so the copy
           stays where it was. */
        const code = (error as { code?: string })?.code;
        if (code === "23505" || code === "23503") {
          throw Object.assign(new Error("conflict"), { conflict: true });
        }
        throw error;
      }

      for (const group of data.unlinked) {
        const column = safe(group.column);
        for (const link of group.links) {
          await client.query(
            `update ${safe(group.table)} set ${column} = $2::uuid
              where id = $1::uuid and ${column} is null`,
            [link.id, link.ref],
          );
        }
      }

      return { ok: true, table: item.entity as TrashTable, row: data.row } as const;
    });
  } catch (error) {
    if ((error as { conflict?: boolean }).conflict) return { ok: false, reason: "conflict" };
    if (isMissingTable(error)) return { ok: false, reason: "gone" };
    throw error;
  }
}

/** What a deleted row still holds that only it used, for clean-up on purge. */
export type PurgedItem = { entity: string; data: Snapshot };

/**
 * Forgets copies older than a day. Gallery images keep their file until
 * then, so an undo can bring the picture back; the files no row uses any
 * more are cleaned up by the caller once the copies are gone.
 */
export async function purgeExpired(): Promise<PurgedItem[]> {
  try {
    const purged = await query<PurgedItem>(
      `delete from deleted_item
        where deleted_at < now() - make_interval(hours => $1)
        returning entity, data`,
      [KEEP_HOURS],
    );
    /* A gallery image's file was kept so an undo could show it again; once
       the copy is gone, so is the file, unless something else uses it. */
    for (const item of purged) {
      const mediaId = item.entity === "gallery_image" ? item.data.row.media_id : null;
      if (typeof mediaId === "string") await deleteMediaIfUnused(mediaId);
    }
    return purged;
  } catch (error) {
    if (isMissingTable(error)) return [];
    throw error;
  }
}

/** Where `href` lands with the undo bar for this delete, if there is one. */
export function withUndo(href: string, result: DeleteResult | null): string {
  if (!result?.undoId) return href;
  return `${href}${href.includes("?") ? "&" : "?"}undo=${result.undoId}`;
}

/** Whether a media file is still held by a deleted row that can come back. */
export async function mediaHeldByTrash(mediaId: string): Promise<boolean> {
  try {
    const rows = await query<{ id: string }>(
      `select id from deleted_item
        where entity = 'gallery_image' and data -> 'row' ->> 'media_id' = $1
        limit 1`,
      [mediaId],
    );
    return rows.length > 0;
  } catch (error) {
    if (isMissingTable(error)) return false;
    throw error;
  }
}
