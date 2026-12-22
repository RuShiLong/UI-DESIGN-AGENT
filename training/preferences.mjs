// Conditional logit: each observation is a choice within one region of one brief.
// IDs, candidate order and document text are never input features.
export const regions = ["layout", "projects", "typography"];

function vector(region, options) {
  const fields = Object.keys(options[0][region]);
  const rows = options.map((option) =>
    fields.map((key) => option[region][key]),
  );
  if (!fields.length || rows.some((row) => !row.every(Number.isFinite))) {
    throw new Error("Thiếu thông số vùng " + region);
  }
  return { fields, rows };
}

export function fit(samples, selectedRegions = regions) {
  if (
    !samples.length ||
    new Set(samples.map((s) => s.id)).size !== samples.length
  )
    throw new Error("Cần bài học có mã riêng");
  const weights = {};
  for (const region of selectedRegions) {
    const examples = samples.map(({ options, choices }) => {
      const selected = options.findIndex((o) => o.id === choices[region]);
      if (
        options.length < 2 ||
        selected < 0 ||
        new Set(options.map((o) => o.id)).size !== options.length
      )
        throw new Error("Lựa chọn không hợp lệ ở " + region);
      return { ...vector(region, options), selected };
    });
    const { fields } = examples[0];
    if (
      examples.some((e) => JSON.stringify(e.fields) !== JSON.stringify(fields))
    )
      throw new Error("Các bài phải cùng bộ thông số");
    // Full-batch gradient descent, mean negative log likelihood + L2 / 2.
    const w = fields.map(() => 0);
    for (let step = 0; step < 160; step++) {
      const gradient = [...w];
      for (const { rows, selected } of examples) {
        const scores = rows.map((row) =>
          row.reduce((s, x, k) => s + x * w[k], 0),
        );
        const exp = scores.map((s) => Math.exp(s - Math.max(...scores)));
        const sum = exp.reduce((a, b) => a + b);
        rows.forEach((row, j) => {
          const error = exp[j] / sum - Number(j === selected);
          row.forEach((x, k) => {
            gradient[k] += (error * x) / examples.length;
          });
        });
      }
      w.forEach((x, k) => {
        w[k] = x - 0.1 * gradient[k];
      });
    }
    weights[region] = Object.fromEntries(fields.map((f, i) => [f, w[i]]));
  }
  return { version: 1, trainingIds: samples.map((s) => s.id), weights };
}

export function recommend(model, options, { purpose, skip = [] } = {}) {
  if (model.version !== 1) throw new Error("Phiên bản mô hình không phù hợp");
  // Explicit guard, not a conclusion learned from two presentation sites.
  if (purpose !== "showcase") return {};
  const result = {};
  for (const region of regions) {
    if (skip.includes(region)) continue;
    const ranked = options
      .map((option) => {
        const factors = Object.entries(model.weights[region]).map(
          ([key, w]) => {
            const value = option[region][key];
            if (!Number.isFinite(value))
              throw new Error("Thiếu thông số " + key);
            return [key, w * value];
          },
        );
        return { id: option.id, score: factors.reduce((s, [, v]) => s + v, 0) };
      })
      .sort((a, b) => b.score - a.score);
    const pick =
      ranked.length > 1 && ranked[0].score - ranked[1].score > 1e-8
        ? ranked[0].id
        : null;
    result[region] = { pick, ranked };
  }
  return result;
}
