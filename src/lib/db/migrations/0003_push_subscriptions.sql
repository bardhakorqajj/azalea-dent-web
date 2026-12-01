-- ---------------------------------------------------------------------------
-- Push notifications to the clinic's phones.
--
-- One row per device that switched notifications on in Settings: the address
-- its push service gave it, and the two keys every message is encrypted to.
-- A row is deleted when the push service says the device has gone (the app
-- was removed, or notifications were switched off in the phone's settings).
--
-- The dashboard's own signing key pair lives in `setting` under
-- `push.vapid`, created the first time a device subscribes.
-- ---------------------------------------------------------------------------

create table push_subscription (
  id            uuid        primary key default gen_random_uuid(),
  endpoint      text        not null unique,
  p256dh        text        not null,
  auth          text        not null,
  -- Which phone or browser it is, so Settings can list them recognisably.
  user_agent    text,
  created_at    timestamptz not null default now(),
  last_sent_at  timestamptz
);
