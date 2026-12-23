function indexById(rows, name, field) {
  const index = new Map();
  for (const row of rows) {
    const { id } = row;
    if (typeof id !== "string" || !id.trim()) {
      throw new Error(`Missing case ID in ${name}`);
    }
    if (index.has(id)) throw new Error(`Duplicate case ID in ${name}: ${id}`);
    if (typeof row[field] !== "string") {
      throw new Error(`Invalid ${field} in ${name}: ${id}`);
    }
    index.set(id, row);
  }
  return index;
}

function pairRun(rows, name, fixtures) {
  const run = indexById(rows, name, "output");
  for (const id of fixtures.keys()) {
    if (!run.has(id)) throw new Error(`Missing case ID in ${name}: ${id}`);
  }
  for (const id of run.keys()) {
    if (!fixtures.has(id)) throw new Error(`Unexpected case ID in ${name}: ${id}`);
  }
  return run;
}

function tally(score, beforePass, afterPass) {
  score.total++;
  if (beforePass) score.before++;
  if (afterPass) score.after++;
}

export function compare(fixtures, baseline, candidate) {
  const labels = indexById(fixtures, "fixtures", "expected");
  const before = pairRun(baseline, "baseline", labels);
  const after = pairRun(candidate, "candidate", labels);
  const overall = { total: 0, before: 0, after: 0 };
  const slices = new Map();

  const cases = fixtures.map((fixture) => {
    const { id, slice, expected } = fixture;
    const beforeOutput = before.get(id).output;
    const afterOutput = after.get(id).output;
    const beforePass = beforeOutput === expected;
    const afterPass = afterOutput === expected;
    let change = "unchanged";
    if (beforePass && !afterPass) change = "regression";
    if (!beforePass && afterPass) change = "improvement";

    if (!slices.has(slice)) {
      slices.set(slice, { slice, total: 0, before: 0, after: 0 });
    }
    tally(overall, beforePass, afterPass);
    tally(slices.get(slice), beforePass, afterPass);
    return { ...fixture, beforeOutput, afterOutput, beforePass, afterPass, change };
  });

  return { overall, slices: [...slices.values()], cases };
}
