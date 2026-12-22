import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { ledger, valid, prompt } from "../training/pilot.mjs";
import { briefs, axes } from "../training/briefs.mjs";
import { variants, combine, lessons, train } from "../training/portfolio.mjs";
import { recommend } from "../training/preferences.mjs";

test("Pilot has a shared pending hold even after missing usage, and enforces the cap", () => {
  const db = new DatabaseSync(":memory:"),
    a = ledger(db),
    b = ledger(db);
  assert.throws(() => a.reserve(30000, NaN));
  assert.throws(() => a.reserve(29999, 150000));
  const id = a.reserve(200000, 150000);
  assert.throws(() => b.reserve(200000, 150000));
  a.record(id, { tokens: null });
  assert.throws(() => b.record(id, {}));
  assert.throws(() => b.settle(200000));
  a.settle(170000);
  assert.equal(b.spent(), 30000);
  assert.throws(() => b.reserve(170000, 50000));
  for (let i = 0; i < 4; i++) {
    a.reserve(170000, 10000000);
    a.settle(140000);
  }
  assert.throws(() => b.reserve(140000, 10000000));
  db.close();
});
test("Pilot only includes synthetic briefs and checks response fields", () => {
  assert.doesNotMatch(prompt, /tiktok|portfolio-001|choices.json/i);
  assert.equal(valid(null), false);
  const x = Object.fromEntries(
    briefs.map((b) => [
      b.id,
      { layout: 0, projects: 1, typography: 2, reason: "x", test: "y" },
    ]),
  );
  assert.ok(valid(x));
  x.P01.layout = 3;
  assert.ok(!valid(x));
});
test("Region votes are mapped per brief, consent and abstentions enforced", () => {
  for (const { id } of briefs)
    for (const k of axes)
      assert.equal(new Set(variants(id).map((v) => v[k])).size, 3);
  assert.deepEqual(combine("P01", { layout: 1, projects: 0, typography: 2 }), {
    layout: 1,
    projects: 1,
    typography: 1,
  });
  const entries = [
    { id: "portfolio-001", localTraining: false },
    { id: "architecture-002", localTraining: true },
  ];
  assert.deepEqual(lessons(entries, []), []);
  const options = [0, 1, 2].map((i) => ({
    id: "P01-" + i,
    layout: { depth: i },
  }));
  const feedback = { version: 1, votes: { P01: { layout: 2, projects: -1 } } };
  assert.throws(() => lessons(entries, options, feedback));
  feedback.localTraining = true;
  const model = train(lessons(entries, options, feedback));
  assert.deepEqual(model.counts, { layout: 1, projects: 0, typography: 0 });
  const r = recommend(model, options, { purpose: "showcase" });
  assert.equal(r.layout.pick, "P01-2");
  assert.equal(r.projects.pick, null);
  feedback.votes.P01.layout = 4;
  assert.throws(() => lessons(entries, options, feedback));
});
