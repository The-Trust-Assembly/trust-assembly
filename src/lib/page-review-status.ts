export interface PageReviewCounts {
  completed?: unknown;
  pending?: unknown;
  corrections?: unknown;
  affirmations?: unknown;
  last_reviewed_at?: unknown;
}
export function pageReviewStatus(row: PageReviewCounts = {}) {
  const count = (value: unknown) => Math.max(0, Number(value) || 0);
  const completed = count(row.completed);
  const pending = count(row.pending);
  return {
    state: completed > 0 ? "reviewed" : pending > 0 ? "pending" : "no_public_record",
    completedReviews: completed,
    pendingReviews: pending,
    approvedCorrections: count(row.corrections),
    approvedAffirmations: count(row.affirmations),
    lastReviewedAt: row.last_reviewed_at || null,
    scope: "published_submissions",
  };
}
