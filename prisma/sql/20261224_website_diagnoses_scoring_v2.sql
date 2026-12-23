-- Website diagnoses V3 Phase 1 (scoring version 2). ADDITIVE ONLY; needs 20261222 and 20261223 first.
-- Existing rows keep their score and get scoring_version 1 (the rules they were scored with) and
-- result_quality NULL (scored before quality existed). No existing value is recomputed or changed.
--
-- Runbook (NOT applied by this change; needs explicit approval):
--   1. Neon backup branch + pg_dump "$PROD_URL" -Fc -f backup_pre_wdv2_YYYYMMDD.dump && pg_restore --list ...
--   2. DATABASE_URL="$PROD_URL" npm run db:diff   -> must print exactly this file's statements.
--   3. psql "$PROD_URL" -v ON_ERROR_STOP=1 -f prisma/sql/20261224_website_diagnoses_scoring_v2.sql
--   4. DATABASE_URL="$PROD_URL" npm run db:diff   -> empty.
-- Apply BEFORE deploying the code that writes these columns.
--
-- Rollback: roll the code back; the two columns can stay (old code ignores them). Dropping them is
-- not needed and would lose the version of rows scored with V2.
BEGIN;

ALTER TABLE "website_diagnoses"
  ADD COLUMN "result_quality" TEXT,
  ADD COLUMN "scoring_version" INTEGER NOT NULL DEFAULT 1;

COMMIT;
