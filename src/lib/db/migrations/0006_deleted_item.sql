-- ---------------------------------------------------------------------------
-- Undo after delete.
--
-- A delete in the dashboard first copies the row here, with the rows the
-- delete cascades to and the links it clears, so "Kthe" can put everything
-- back. Entries are kept for a day and then purged.
--
-- Until this is applied, deletes work exactly as before, with no undo.
-- ---------------------------------------------------------------------------

create table deleted_item (
  id          uuid        primary key default gen_random_uuid(),
  entity      text        not null,
  entity_id   uuid        not null,
  data        jsonb       not null,
  deleted_at  timestamptz not null default now()
);

create index deleted_item_deleted_at on deleted_item (deleted_at);
