/**
 * V2 project stages: five simple steps shown on the Projects board. A DISPLAY layer over the stored
 * ClientProject.status (kept as is, with its history); moving a card writes the stage's `writeStatus`.
 */
export type ProjectStageKey = "NOT_STARTED" | "IN_PROGRESS" | "WAITING" | "READY" | "COMPLETED";
export type ProjectStage = { key: ProjectStageKey; en: string; fr: string; statuses: readonly string[]; writeStatus: string };

export const PROJECT_STAGES: readonly ProjectStage[] = [
  { key: "NOT_STARTED", en: "Not started",        fr: "Pas commencé",       statuses: ["NEW"],                                       writeStatus: "NEW" },
  { key: "IN_PROGRESS", en: "In progress",        fr: "En cours",           statuses: ["DISCOVERY", "DESIGN", "DEVELOPMENT", "REVIEW"], writeStatus: "DEVELOPMENT" },
  { key: "WAITING",     en: "Waiting for client", fr: "En attente du client", statuses: ["CLIENT_FEEDBACK", "ON_HOLD"],              writeStatus: "CLIENT_FEEDBACK" },
  { key: "READY",       en: "Ready to deliver",   fr: "Prêt à livrer",      statuses: ["READY_TO_LAUNCH"],                           writeStatus: "READY_TO_LAUNCH" },
  { key: "COMPLETED",   en: "Completed",          fr: "Terminé",            statuses: ["LIVE", "COMPLETED"],                         writeStatus: "COMPLETED" },
];

export function projectStageOf(status: string | null | undefined): ProjectStage {
  return PROJECT_STAGES.find((s) => s.statuses.includes(status ?? "")) ?? PROJECT_STAGES[0];
}

/** Payment status of a project from its linked invoices (finance roles only). */
export function projectPaymentStatus(budget: number, received: number): "NOT_INVOICED" | "UNPAID" | "PART_PAID" | "PAID" {
  if (received <= 0) return budget > 0 ? "UNPAID" : "NOT_INVOICED";
  if (budget > 0 && received + 0.005 < budget) return "PART_PAID";
  return "PAID";
}
