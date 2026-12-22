-- Website diagnoses (2026-12-22). ADDITIVE ONLY: one new table, its indexes and one foreign key to leads.
-- No existing table, column, row or constraint is changed. leads and ai_runs are untouched.
--
-- Runbook (NOT applied by this change; needs explicit approval):
--   1. Fresh Neon backup branch + verified pg_dump.
--   2. `npm run db:diff` (prod → schema) must print exactly this file's statements.
--   3. psql "$URL" -v ON_ERROR_STOP=1 -f prisma/sql/20261222_website_diagnoses.sql
--   4. `npm run db:diff` must then be empty.
--   5. Backfill: `npx tsx scripts/backfill-website-diagnoses.ts` (dry run), then with --apply.
--
-- Rollback: no automatic table deletion. Roll the code back first (the app tolerates the table being
-- absent or present). The table may then be left in place, unused. Dropping it is a separate, manual,
-- approved step after a backup:  DROP TABLE "website_diagnoses";  (leads and ai_runs are unaffected).

BEGIN;

-- CreateTable
CREATE TABLE "website_diagnoses" (
    "id" TEXT NOT NULL,
    "lead_id" TEXT NOT NULL,
    "site_url" TEXT NOT NULL,
    "site_host" TEXT NOT NULL,
    "locale" TEXT NOT NULL DEFAULT 'fr',
    "source" TEXT NOT NULL DEFAULT 'FORM',
    "status" TEXT NOT NULL DEFAULT 'NOT_ANALYSED',
    "audit_outcome" TEXT,
    "score" INTEGER,
    "coverage_known" INTEGER,
    "coverage_total" INTEGER,
    "findings" JSONB,
    "ai_run_id" TEXT,
    "analysed_at" TIMESTAMP(3),
    "submitted_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "website_diagnoses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "website_diagnoses_lead_id_key" ON "website_diagnoses"("lead_id");

-- CreateIndex
CREATE INDEX "website_diagnoses_site_host_submitted_at_idx" ON "website_diagnoses"("site_host", "submitted_at");

-- CreateIndex
CREATE INDEX "website_diagnoses_submitted_at_idx" ON "website_diagnoses"("submitted_at");

-- AddForeignKey
ALTER TABLE "website_diagnoses" ADD CONSTRAINT "website_diagnoses_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE CASCADE ON UPDATE CASCADE;


COMMIT;
