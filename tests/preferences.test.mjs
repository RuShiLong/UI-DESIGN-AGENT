import { test } from "node:test";
import assert from "node:assert/strict";
import { fit, recommend } from "../training/preferences.mjs";

const options = [0, 1, 2].map((n) => ({
  id: "example-" + n,
  layout: { width: Number(n === 1) },
  projects: { focus: Number(n === 2) },
  typography: { italic: Number(n === 0) },
}));
const choices = {
  layout: options[1].id,
  projects: options[2].id,
  typography: options[0].id,
};
const sample = { id: "synthetic", choices, options };
const model = fit([sample]);

test("Preference model uses measurements, not IDs or order, and survives JSON roundtrip", () => {
  const unseen = options.map((x, i) => ({ ...x, id: "new-" + i })).reverse();
  const out = recommend(JSON.parse(JSON.stringify(model)), unseen, {
    purpose: "showcase",
  });
  assert.equal(out.layout.pick, "new-1");
  assert.equal(out.projects.pick, "new-2");
  assert.equal(out.typography.pick, "new-0");
});

test("No defaults for dashboard, requested exclusions or identical candidates", () => {
  assert.deepEqual(recommend(model, options, { purpose: "dashboard" }), {});
  assert.deepEqual(recommend(model, options), {});
  const out = recommend(model, [options[0], { ...options[0], id: "same" }], {
    purpose: "showcase",
    skip: ["typography"],
  });
  assert.equal(out.layout.pick, null);
  assert.ok(!out.typography);
});

test("Refuse duplicate evidence, missing choices or malformed measurements", () => {
  assert.throws(() => fit([sample, sample]));
  assert.throws(() => fit([{ ...sample, choices: {} }]));
  assert.throws(() =>
    fit([
      {
        ...sample,
        options: [
          options[0],
          { ...options[1], layout: { width: NaN } },
          options[2],
        ],
      },
    ]),
  );
});
