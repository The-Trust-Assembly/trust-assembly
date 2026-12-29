import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import ts from "typescript";
import { pageReviewStatus } from "../src/lib/page-review-status.ts";

const source = await readFile(new URL("../src/app/api/corrections/route.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
async function lookup(counts) {
  const queries = [];
  const sql = async (strings, ...values) => {
    const query = strings.join("?"); queries.push({ query, values });
    return { rows: query.includes("AS completed") ? [counts] : [] };
  };
  const exports = {};
  vm.runInNewContext(compiled, { exports, URL, console: { error() {} }, require(name) {
    if (name === "@/lib/db") return { sql };
    if (name === "@/lib/page-review-status") return { pageReviewStatus };
    if (name === "@/lib/normalize-url") return { normalizeUrl: url => url };
    if (name === "@/lib/sanitize") return { escapeHtml: value => value };
    if (name === "@/lib/api-utils") return { ok: value => value, err: (error, status) => ({ error, status }) };
    throw new Error(`Unexpected dependency ${name}`);
  } });
  const result = await exports.GET({ url: "https://trustassembly.org/api/corrections?url=https%3A%2F%2Fnews.example.org%2Fstory" });
  return { result, queries };
}
test("public lookup returns explicit missing/pending/reviewed status even without corrections", async () => {
  for (const [counts, expected] of [[{}, "no_public_record"], [{ pending: "1" }, "pending"], [{ completed: "1", corrections: "0", affirmations: "0" }, "reviewed"]]) {
    const { result, queries } = await lookup(counts);
    assert.equal(result.meta.review.state, expected); assert.equal(result.corrections.length, 0);
    assert.ok(queries.every(q => !/INSERT|UPDATE|DELETE/i.test(q.query)));
    assert.ok(queries.filter(q => q.query.includes("submissions")).every(q => q.values.includes("https://news.example.org/story")));
  }
});
