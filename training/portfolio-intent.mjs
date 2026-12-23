import { variants } from "./variants.mjs";

// The task, not the user's vote, determines the training group.
const tasks = {
  P01: "hire",
  P02: "commission",
  P03: "hire",
  P04: "exhibit",
  P05: "exhibit",
  P06: "commission",
  P07: "commission",
  P08: "hire",
  P09: "commission",
  P10: "commission",
  P11: "hire",
  P12: "commission",
  P13: "commission",
  P14: "hire",
  P15: "commission",
};
export const goals = ["hire", "commission", "exhibit"];
export const regions = ["layout", "projects", "typography"];
export function fitIntent(samples) {
  const counts = Object.fromEntries(
    ["all", ...goals].map((g) => [
      g,
      Object.fromEntries(regions.map((k) => [k, [0, 0, 0]])),
    ]),
  );
  let count = 0;
  for (const { id, choices } of samples) {
    const goal = tasks[id];
    if (!goal) continue;
    let included = false;
    for (const k of regions) {
      // Layout codes changed from P07. Earlier layouts cannot vote on portrait position.
      if (k === "layout" && id < "P07") continue;
      if (!choices[k]) continue;
      const i = Number(choices[k].split("-").at(-1));
      const value = variants(id)[i][k];
      counts.all[k][value]++;
      counts[goal][k][value]++;
      included = true;
    }
    if (included) count++;
  }
  return { version: 1, count, counts };
}
export function preference(profile, goal, k) {
  const global = profile.counts.all[k],
    group = profile.counts[goal][k];
  const n = global.reduce((a, b) => a + b, 0);
  // Smooth small groups toward the aggregate, including one pseudo-count per design.
  const scores = global.map((x, i) => group[i] + (3 * (x + 1)) / (n + 3));
  const best = Math.max(...scores);
  return scores.filter((x) => x === best).length === 1
    ? scores.indexOf(best)
    : null;
}
