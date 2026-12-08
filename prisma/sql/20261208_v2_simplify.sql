-- Ibda3 OS V2 simplification (2026-12-08). ADDITIVE ONLY: new nullable/defaulted columns, one new table,
-- indexes and SET NULL foreign keys. No existing column, row, table or constraint is changed or removed.
-- ai_controls / ai_runs are untouched.
--
-- Runbook: fresh Neon backup branch + pg_dump verified; `prisma migrate diff` prod → this schema must equal
-- this file; apply with: psql "$URL" -v ON_ERROR_STOP=1 -f prisma/sql/20261208_v2_simplify.sql
-- then `prisma migrate diff` must be empty.
--
-- Rollback (only if the V2 simplification code is rolled back too; drops the new data in these columns):
--   BEGIN;
--   ALTER TABLE "invoices" DROP CONSTRAINT "invoices_client_id_fkey", DROP CONSTRAINT "invoices_project_id_fkey",
--     DROP COLUMN "client_id", DROP COLUMN "project_id";
--   ALTER TABLE "prospects" DROP CONSTRAINT "prospects_ad_campaign_id_fkey", DROP COLUMN "ad_campaign_id",
--     DROP COLUMN "archived_at", DROP COLUMN "archived_by_name", DROP COLUMN "archived_reason",
--     DROP COLUMN "business_need", DROP COLUMN "next_step";
--   ALTER TABLE "clients" DROP COLUMN "instagram";
--   DROP TABLE "app_settings";
--   COMMIT;

BEGIN;

ALTER TABLE "clients" ADD COLUMN     "instagram" TEXT NOT NULL DEFAULT '';
ALTER TABLE "invoices" ADD COLUMN     "client_id" TEXT,
ADD COLUMN     "project_id" TEXT;
ALTER TABLE "prospects" ADD COLUMN     "ad_campaign_id" TEXT,
ADD COLUMN     "archived_at" TIMESTAMP(3),
ADD COLUMN     "archived_by_name" TEXT,
ADD COLUMN     "archived_reason" TEXT,
ADD COLUMN     "business_need" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "next_step" TEXT NOT NULL DEFAULT '';
CREATE TABLE "app_settings" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by_name" TEXT,
    CONSTRAINT "app_settings_pkey" PRIMARY KEY ("key")
);
CREATE INDEX "invoices_client_id_idx" ON "invoices"("client_id");
CREATE INDEX "invoices_project_id_idx" ON "invoices"("project_id");
CREATE INDEX "prospects_archived_at_idx" ON "prospects"("archived_at");
CREATE INDEX "prospects_ad_campaign_id_idx" ON "prospects"("ad_campaign_id");
ALTER TABLE "prospects" ADD CONSTRAINT "prospects_ad_campaign_id_fkey" FOREIGN KEY ("ad_campaign_id") REFERENCES "ad_campaigns"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "client_projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

COMMIT;
