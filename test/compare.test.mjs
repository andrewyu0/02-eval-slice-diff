import assert from "node:assert/strict";
import test from "node:test";
import { compare } from "../public/compare.mjs";
import { fixtures, baseline, candidate } from "../public/fixtures.mjs";

test("six passes in both runs hide two losses and two gains", () => {
  const { overall, slices, cases } = compare(fixtures, baseline, candidate);
  assert.deepEqual(overall, { total: 8, before: 6, after: 6 });
  assert.deepEqual(slices, [
    { slice: "Abstention", total: 2, before: 2, after: 0 },
    { slice: "Routing", total: 2, before: 1, after: 2 },
    { slice: "Extraction", total: 2, before: 1, after: 2 },
    { slice: "Sentiment", total: 2, before: 2, after: 2 },
  ]);
  assert.deepEqual(
    cases.filter((row) => row.change !== "unchanged").map((row) => [row.id, row.change]),
    [
      ["AB-01", "regression"],
      ["AB-02", "regression"],
      ["RT-01", "improvement"],
      ["EX-01", "improvement"],
    ],
  );
});

test("pairing follows fixture IDs even when each run is in a different order", () => {
  const reversed = [...baseline].reverse();
  const rotated = [...candidate.slice(1), candidate[0]];
  const result = compare(fixtures, reversed, rotated);
  assert.deepEqual(result, compare(fixtures, baseline, candidate));
  assert.deepEqual(result.cases.map((row) => row.id), fixtures.map((row) => row.id));
  for (const row of result.cases) {
    assert.equal(row.beforeOutput, baseline.find((item) => item.id === row.id).output);
    assert.equal(row.afterOutput, candidate.find((item) => item.id === row.id).output);
  }
});

test("two different wrong answers are both failures, so the verdict is unchanged", () => {
  const { cases, overall } = compare(
    [{ id: "1", slice: "Routing", expected: "Billing" }],
    [{ id: "1", output: "billing" }],
    [{ id: "1", output: "Billing " }],
  );
  assert.deepEqual(overall, { total: 1, before: 0, after: 0 });
  assert.equal(cases[0].change, "unchanged");
});

test("duplicate fixture IDs are ambiguous", () => {
  assert.throws(() => compare([...fixtures, fixtures[0]], baseline, candidate), /Duplicate.*fixtures/);
});

for (const [name, run] of [["baseline", baseline], ["candidate", candidate]]) {
  const score = (rows) => name === "baseline"
    ? compare(fixtures, rows, candidate)
    : compare(fixtures, baseline, rows);

  test(`${name} must contain exactly the fixture IDs, each once`, () => {
    const extra = { id: "UNKNOWN", output: "unused" };
    assert.throws(() => score(run.slice(1)), /Missing case ID/);
    assert.throws(() => score([...run, extra]), /Unexpected case ID/);
    assert.throws(() => score([extra, ...run.slice(1)]), /Missing case ID/);
    assert.throws(() => score([...run, run[0]]), /Duplicate case ID/);
  });
}
