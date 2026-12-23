-- Diagnosis V3 Phase 2: mobile performance (PageSpeed Insights + CrUX), stored apart from the score.
-- Additive only: existing rows get perf_status 'NONE' (never requested) and keep every other value.
-- Runbook: back up (Neon branch + pg_dump), apply BEFORE deploying the code, then `npm run db:diff` must be empty.
-- Rollback: the old code ignores these columns; they can stay.
BEGIN;
ALTER TABLE "website_diagnoses"
  ADD COLUMN "perf_status" TEXT NOT NULL DEFAULT 'NONE',
  ADD COLUMN "perf_attempts" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "perf_claimed_at" TIMESTAMP(3),
  ADD COLUMN "perf_fetched_at" TIMESTAMP(3),
  ADD COLUMN "perf_error" TEXT,
  ADD COLUMN "perf_data" JSONB;
COMMIT;
