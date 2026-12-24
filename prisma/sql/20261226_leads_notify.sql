-- Telegram alert for every new website enquiry (contact form, project requests, internal API).
-- Additive only: every existing lead gets notify_status 'NONE' and is never alerted (no retroactive alerts).
-- Runbook: back up (Neon branch + pg_dump), apply BEFORE deploying the code (Prisma reads these columns
-- on every lead query), then `npm run db:diff` must be empty.
-- Rollback: redeploy the previous build; the old code ignores these columns, so they can stay.
-- Full removal (only after that rollback): DROP INDEX "leads_notify_status_idx"; ALTER TABLE "leads"
--   DROP COLUMN "notify_status", DROP COLUMN "notify_attempts", DROP COLUMN "notify_claimed_at", DROP COLUMN "notified_at";
BEGIN;
ALTER TABLE "leads"
  ADD COLUMN "notify_status" TEXT NOT NULL DEFAULT 'NONE',
  ADD COLUMN "notify_attempts" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "notify_claimed_at" TIMESTAMP(3),
  ADD COLUMN "notified_at" TIMESTAMP(3);
CREATE INDEX "leads_notify_status_idx" ON "leads"("notify_status");
COMMIT;
