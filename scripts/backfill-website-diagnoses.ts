/**
 * Creates website_diagnoses rows for historical "Diagnostic gratuit" leads (see src/lib/website-diagnosis.ts).
 * Scores come only from evidence already stored on the lead's latest audited AI run; no site is fetched.
 * Leads without such evidence get NOT_ANALYSED (no score). Existing rows are never changed; re-runs are no-ops.
 *
 * DRY RUN BY DEFAULT: it only counts. Nothing is written without --apply.
 *   BACKFILL_DATABASE_URL=postgresql://... npx tsx scripts/backfill-website-diagnoses.ts [--apply] [--allow-remote-host=<host>]
 *
 * It never reads DATABASE_URL, and it refuses any non-local host unless that exact host is passed.
 * Requires prisma/sql/20261222_website_diagnoses.sql to be applied first.
 */
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { checkMaintenanceDb } from "../src/lib/ai-workforce/retention";
import { backfillWebsiteDiagnoses } from "../src/lib/website-diagnosis";

const argv = process.argv.slice(2);
const apply = argv.includes("--apply");
const allowRemote = argv.find((a) => a.startsWith("--allow-remote-host="))?.split("=")[1];
const unknown = argv.filter((a) => a !== "--apply" && !a.startsWith("--allow-remote-host="));
if (unknown.length) {
  console.error(`ERROR: unknown option(s): ${unknown.join(" ")}`);
  process.exit(1);
}

const db = checkMaintenanceDb(process.env.BACKFILL_DATABASE_URL ?? "", allowRemote);
if (!db.ok) {
  console.error(`ERROR: ${db.reason}.`);
  process.exit(1);
}
console.log(`Database host: ${db.host}${db.remote ? " (REMOTE, explicitly allowed)" : " (local)"}`);

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.BACKFILL_DATABASE_URL! }) });

async function main() {
  try {
    const r = await backfillWebsiteDiagnoses(prisma, { apply });
    const verb = r.applied ? "created" : "would be created";
    console.log(`Diagnosis leads without a row: ${r.candidates} (unparsable site line, skipped: ${r.unparsable})`);
    console.log(`Rows ${verb}: ${r.applied ? r.created : r.rows}`, r.byStatus);
    if (!r.applied) console.log("Dry run: nothing written. Re-run with --apply to write.");
  } finally {
    await prisma.$disconnect();
  }
}
main().catch((e) => {
  console.error("Backfill failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});
