-- Ibda3 OS V2 — Money and Marketing tables (payments, expenses, ad campaigns and weekly results)
-- and a channel column for content posts.
--
-- Reviewed manual migration. NOT applied by builds. Apply once, only after ALL of:
--   1. A verified backup of the production database (Neon branch or pg_dump restored and counted).
--   2. npm run db:diff  -- against production must show exactly the statements below and nothing else
--      (if it shows anything else, the real schema has drifted: stop and reconcile first).
--   3. Then: npx prisma db execute --file prisma/sql/20261207_v2_money_marketing.sql
--   4. npm run db:diff  -- must then be an empty migration.
--   5. Only after that, deploy the application code that uses these tables.
--
-- Safety:
-- - Additive only. New tables: invoice_payments, expenses, ad_campaigns, ad_results.
--   One new column: content_posts.channel TEXT NOT NULL DEFAULT 'INSTAGRAM' (PostgreSQL 11+
--   stores the default without rewriting the table).
-- - No existing row is changed. Inserts no rows: historical invoices marked PAID get NO invented
--   payments; the app reports them separately as "marked paid before payment tracking".
-- - The invoice_payments → invoices foreign key is ON DELETE RESTRICT, so an invoice with
--   payments cannot be deleted by accident.
-- - One transaction: if any statement fails, nothing is created.
-- - Running it twice fails at the first statement and changes nothing.
-- - Rollback (only while the new tables are still empty):
--     BEGIN;
--     DROP TABLE "ad_results"; DROP TABLE "ad_campaigns"; DROP TABLE "expenses"; DROP TABLE "invoice_payments";
--     ALTER TABLE "content_posts" DROP COLUMN "channel";
--     COMMIT;
-- - Statements are exactly what `prisma migrate diff` generates for the schema change.

BEGIN;

-- AlterTable
ALTER TABLE "content_posts" ADD COLUMN     "channel" TEXT NOT NULL DEFAULT 'INSTAGRAM';

-- CreateTable
CREATE TABLE "invoice_payments" (
    "id" TEXT NOT NULL,
    "invoice_id" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "method" TEXT NOT NULL,
    "paid_at" TIMESTAMP(3) NOT NULL,
    "reference" TEXT NOT NULL DEFAULT '',
    "idempotency_key" TEXT,
    "created_by_id" TEXT NOT NULL,
    "created_by_name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invoice_payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "expenses" (
    "id" TEXT NOT NULL,
    "spent_at" TIMESTAMP(3) NOT NULL,
    "category" TEXT NOT NULL,
    "vendor" TEXT NOT NULL DEFAULT '',
    "amount" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'MAD',
    "method" TEXT NOT NULL DEFAULT 'BANK_TRANSFER',
    "notes" TEXT NOT NULL DEFAULT '',
    "created_by_id" TEXT NOT NULL,
    "created_by_name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "expenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ad_campaigns" (
    "id" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "daily_budget" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'MAD',
    "created_by_id" TEXT NOT NULL,
    "created_by_name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ad_campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ad_results" (
    "id" TEXT NOT NULL,
    "campaign_id" TEXT NOT NULL,
    "week_start" TIMESTAMP(3) NOT NULL,
    "spend" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "conversations" INTEGER NOT NULL DEFAULT 0,
    "qualified" INTEGER NOT NULL DEFAULT 0,
    "conversions" INTEGER NOT NULL DEFAULT 0,
    "revenue" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ad_results_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "invoice_payments_idempotency_key_key" ON "invoice_payments"("idempotency_key");

-- CreateIndex
CREATE INDEX "invoice_payments_invoice_id_idx" ON "invoice_payments"("invoice_id");

-- CreateIndex
CREATE INDEX "invoice_payments_paid_at_idx" ON "invoice_payments"("paid_at");

-- CreateIndex
CREATE INDEX "expenses_spent_at_idx" ON "expenses"("spent_at");

-- CreateIndex
CREATE UNIQUE INDEX "ad_results_campaign_id_week_start_key" ON "ad_results"("campaign_id", "week_start");

-- AddForeignKey
ALTER TABLE "invoice_payments" ADD CONSTRAINT "invoice_payments_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ad_results" ADD CONSTRAINT "ad_results_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "ad_campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;


COMMIT;
