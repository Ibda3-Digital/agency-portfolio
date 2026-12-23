-- Website diagnoses Phase 3-5 (2026-12-23). ADDITIVE ONLY, and needs 20261222_website_diagnoses.sql first.
-- Adds nullable/defaulted columns and two indexes to website_diagnoses. No existing column, row or
-- other table is changed. Existing rows get notify_status 'NONE', so they never trigger an alert.
--
-- Runbook (NOT applied by this change; needs explicit approval). Same tooling as 20261222:
--   1. Neon backup branch + pg_dump "$PROD_URL" -Fc -f backup_pre_wdjobs_YYYYMMDD.dump && pg_restore --list ...
--   2. DATABASE_URL="$PROD_URL" npm run db:diff   -> must print exactly this file's statements.
--   3. psql "$PROD_URL" -v ON_ERROR_STOP=1 -f prisma/sql/20261223_website_diagnoses_jobs.sql
--   4. DATABASE_URL="$PROD_URL" npm run db:diff   -> empty.
-- Then, separately approved: DIAGNOSIS_AUTORUN=on and the Telegram variables (see HANDOFF.md).
--
-- Rollback: no automatic deletion. Set DIAGNOSIS_AUTORUN off (or unset) and/or roll the code back;
-- the columns may stay in place unused. Dropping them is a separate, manual, approved step after a
-- backup: ALTER TABLE "website_diagnoses" DROP COLUMN ... ; DROP INDEX ... ;

BEGIN;
-- AlterTable
ALTER TABLE "website_diagnoses" ADD COLUMN     "attempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "claimed_at" TIMESTAMP(3),
ADD COLUMN     "evidence" JSONB,
ADD COLUMN     "ip_hash" TEXT,
ADD COLUMN     "last_error" TEXT,
ADD COLUMN     "last_repeat_at" TIMESTAMP(3),
ADD COLUMN     "notified_at" TIMESTAMP(3),
ADD COLUMN     "notify_attempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "notify_status" TEXT NOT NULL DEFAULT 'NONE',
ADD COLUMN     "repeat_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "repeat_history" JSONB;

-- CreateIndex
CREATE INDEX "website_diagnoses_ip_hash_created_at_idx" ON "website_diagnoses"("ip_hash", "created_at");

-- CreateIndex
CREATE INDEX "website_diagnoses_status_claimed_at_idx" ON "website_diagnoses"("status", "claimed_at");
COMMIT;
