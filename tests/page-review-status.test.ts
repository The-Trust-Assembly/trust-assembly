import assert from "node:assert/strict";
import test from "node:test";
import { pageReviewStatus } from "../src/lib/page-review-status.ts";

test("no public submissions is a missing record, never an accuracy verdict", () => {
  const status = pageReviewStatus();
  assert.equal(status.state, "no_public_record");
  assert.equal(status.completedReviews, 0); assert.equal(status.scope, "published_submissions");
});
test("pending and completed submission reviews are distinct", () => {
  assert.equal(pageReviewStatus({ pending: "2", completed: "0" }).state, "pending");
  const rejected = pageReviewStatus({ completed: "1", corrections: "0", affirmations: "0" });
  assert.equal(rejected.state, "reviewed");
  assert.equal(rejected.approvedAffirmations, 0);
  assert.equal(pageReviewStatus({ completed: "2", affirmations: "1" }).approvedAffirmations, 1);
});
