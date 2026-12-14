/** Progress from milestones: the share done, rounded; null when there are none (keep the stored value). */
export function milestoneProgress(list: readonly { status: string }[]): number | null {
  if (!list.length) return null;
  return Math.round((100 * list.filter((m) => m.status === "DONE").length) / list.length);
}
