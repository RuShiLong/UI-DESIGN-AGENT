import { axes } from "./briefs.mjs";
export function variants(id) {
  const offset = Number(id.slice(1)) - 1;
  // Stable, independent permutations per region. Keep older ballots unchanged.
  const permutations = {
    P13: [
      [0, 2, 1],
      [2, 1, 0],
      [1, 0, 2],
    ],
    P14: [
      [2, 1, 0],
      [1, 0, 2],
      [0, 2, 1],
    ],
    P15: [
      [1, 0, 2],
      [0, 2, 1],
      [2, 1, 0],
    ],
    P10: [
      [2, 1, 0],
      [0, 2, 1],
      [2, 0, 1],
    ],
    P11: [
      [1, 0, 2],
      [2, 0, 1],
      [1, 2, 0],
    ],
    P12: [
      [0, 2, 1],
      [1, 2, 0],
      [0, 1, 2],
    ],
  }[id];
  if (permutations)
    return [0, 1, 2].map((i) => ({
      layout: permutations[0][i],
      projects: permutations[1][i],
      typography: permutations[2][i],
    }));
  const order =
    offset < 3
      ? [0, 1, 2]
      : [
          [2, 1, 0],
          [1, 0, 2],
          [0, 2, 1],
          [0, 2, 1],
          [1, 2, 0],
          [0, 2, 1],
        ][offset - 3];
  return order.map((i) => ({
    layout: (i + offset) % 3,
    projects: (i + offset + 1) % 3,
    typography: (i + 2 * offset + 2) % 3,
  }));
}
export function combine(id, votes) {
  return Object.fromEntries(
    axes.map((k) => [k, variants(id)[votes[k]]?.[k] ?? variants(id)[0][k]]),
  );
}
