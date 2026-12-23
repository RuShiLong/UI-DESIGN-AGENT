import { promptPage } from "./prompt.mjs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { portfolioFrames } from "../src/portfolioFrames.js";
import { briefs, axes, followups } from "./briefs.mjs";
import { wireframe } from "./wireframe.mjs";
import { fit, recommend } from "./preferences.mjs";
import { pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { ledger, valid } from "./pilot.mjs";
import { studio } from "./studio.mjs";

import {
  inspectRegions,
  learnRegions,
  referenceCss,
  portraitCss,
} from "./reference.mjs";
import {
  fieldwork,
  showcase,
  practice,
  wireframe as showcaseFrame,
} from "./showcase.mjs";
const interactive = [...showcase, ...practice, ...fieldwork];
const tasks = [...briefs, ...followups, ...interactive];
export const root = new URL("../data/academy/portfolio/", import.meta.url);
const save = (name, data) =>
  writeFile(
    new URL(name, root),
    typeof data === "string" ? data : JSON.stringify(data, null, 2),
  );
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
// Executed in a clean offline browser on our own HTML only.
function inspect() {
  const get = (s) => document.querySelector(s);
  const rect = (e) => e.getBoundingClientRect();
  const h = get("h1"),
    font = getComputedStyle(h),
    work = get("#work");
  const portrait = get(".hero .photo");
  const cards = [...work.querySelectorAll("article")].map(rect);
  const first = cards[0],
    second = cards[1];
  const parts = [...document.querySelectorAll("header,main>*,footer")];
  return {
    width: innerWidth,
    height: document.documentElement.scrollHeight,
    overflow: document.documentElement.scrollWidth > innerWidth,
    broken: [...document.querySelectorAll('a[href^="#"]')].filter(
      (a) => !document.getElementById(a.hash.slice(1)),
    ).length,
    blocks: parts.map((e) => ({
      key: e.id || e.className || e.localName,
      box: rect(e).toJSON(),
      html: e.outerHTML,
    })),
    shell: [document.head.innerHTML, document.body.className, document.body.id],
    layout: {
      // Signed distance distinguishes mirrored heroes with the same section order.
      portraitOffset: portrait
        ? (rect(portrait).left +
            rect(portrait).width / 2 -
            rect(h).left -
            rect(h).width / 2) /
          innerWidth
        : 0,
      early: Number(rect(work).top < innerHeight),
      beforeBio: Number(rect(work).top < rect(get("#about,.intro")).top),
      index: Number(!!get(".index")),
      depth: Math.min(1, rect(work).top / 5000),
    },
    projects: {
      feature: Number(
        first.width > second.width * 1.2 || first.height > second.height * 1.5,
      ),
      stack: Number(first.bottom <= second.top),
      share: first.width / rect(work).width,
    },
    typography: {
      serif: Number(
        !font.fontFamily.includes("sans-serif") &&
          /serif|Georgia|Times/.test(font.fontFamily),
      ),
      italic: Number(
        getComputedStyle(h.querySelector("em") || h).fontStyle === "italic",
      ),
      scale: parseFloat(font.fontSize) / innerWidth,
    },
  };
}
export function rebuild({ blocks, shell: [head, cls, id] }) {
  const [header, ...rest] = blocks,
    footer = rest.pop();
  return `<!doctype html><html lang="vi"><head>${head}</head><body id="${id}" class="${cls}">${header.html}<main>${rest.map((x) => x.html).join("")}</main>${footer.html}</body></html>`;
}
export async function measure(page, id, html, archive = false) {
  const result = { id, layout: {}, projects: {}, typography: {}, checks: [] };
  await page.goto("about:blank");
  await page.setContent(html);
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const m = await page.evaluate(inspect);
    if (m.overflow || m.broken)
      throw Error(id + " lỗi hiển thị hoặc liên kết " + width);
    result.checks.push({
      width,
      height: m.height,
      blocks: m.blocks.map(({ key, box }) => ({ key, box })),
    });
    if (archive && width === 1440)
      result.archive = { blocks: m.blocks, shell: m.shell };
    for (const k of axes)
      for (const [field, value] of Object.entries(m[k]))
        result[k][width + "-" + field] = value;
  }
  return result;
}
export function lessons(entries, options, feedback) {
  const samples = [];
  const seed = entries.find(
    (x) => x.id === "portfolio-001" && x.localTraining === true,
  );
  if (seed) {
    const ids = ["a", "b", "c"].map((c) => "portfolio-001-" + c);
    if (!ids.every((id) => seed.candidates.includes(id)))
      throw Error("Sai mẫu 001");
    samples.push({
      id: seed.id,
      choices: seed.choices,
      options: ids.map((id) => options.find((x) => x.id === id)),
    });
  }
  if (feedback) {
    if (feedback.version !== 1 || feedback.localTraining !== true)
      throw Error("Thiếu quyền học hoặc sai phiên bản");
    for (const b of tasks) {
      const votes = feedback.votes?.[b.id];
      if (!votes) continue;
      const choices = {};
      for (const k of axes) {
        const v = votes[k];
        if (v == null || v === -1) continue;
        if (![0, 1, 2].includes(v)) throw Error("Sai lựa chọn");
        choices[k] = b.id + "-" + v;
      }
      if (Object.keys(choices).length)
        samples.push({
          id: b.id,
          choices,
          options: options.filter((x) => x.id.startsWith(b.id + "-")),
        });
    }
  }
  return samples;
}
export function train(samples) {
  const weights = {},
    counts = {};
  for (const k of axes) {
    const labeled = samples.filter((x) => x.choices[k] != null);
    counts[k] = labeled.length;
    // Other regions are ignored when the reviewer abstains.
    weights[k] = labeled.length ? fit(labeled, [k]).weights[k] : {};
  }
  return { version: 1, weights, counts, trainingIds: samples.map((x) => x.id) };
}
async function main() {
  await mkdir(root, { recursive: true });
  const browser = await chromium.launch({ channel: "msedge" });
  const options = [],
    sources = [];
  const config = await readFile(new URL("reference.json", root), "utf8")
    .then(JSON.parse)
    .catch((e) => {
      if (e.code !== "ENOENT") throw e;
      return null;
    });
  let reference = null,
    showcaseReference;
  try {
    const page = await browser.newPage({
      offline: true,
      reducedMotion: "reduce",
    });
    for (const f of portfolioFrames) {
      const { archive, ...features } = await measure(page, f.id, f.html, true);
      await save(f.id + ".json", archive);
      const html = rebuild(archive),
        copy = await measure(page, f.id, html);
      if (JSON.stringify(copy.checks) !== JSON.stringify(features.checks))
        throw Error("Lệch hình học " + f.id);
      await save(f.id + ".html", html);
      if (config?.localTraining === true) {
        await page.setViewportSize({ width: 1440, height: 900 });
        sources.push({
          id: f.id,
          ...(await page.evaluate(inspectRegions)),
          figure: await page
            .locator(".hero figure")
            .evaluate((e) => e.outerHTML),
        });
      }
      options.push(features);
    }
    const learned = learnRegions(config, sources);
    if (learned) {
      reference = {
        navigation: learned.navigation?.sources.includes("portfolio-001-d")
          ? referenceCss()
          : "",
        portrait: learned.portrait?.sources.includes("portfolio-001-d")
          ? portraitCss()
          : "",
        figure: sources.find((s) => s.id === learned.portrait?.sources[0])
          ?.figure,
      };
      if (
        (learned.navigation && !reference.navigation) ||
        (learned.portrait && !reference.portrait)
      )
        throw Error("Mẫu vùng chưa được hỗ trợ");
      if (reference.navigation && reference.portrait) {
        const source = portfolioFrames.find(
          (f) => f.id === "portfolio-001-d",
        ).html;
        await save(
          "reference-preview.html",
          source.replace(
            "</style>",
            reference.navigation + reference.portrait + "</style>",
          ),
        );
      }
    }
    await save("region-model.json", learned);
    // The three new exercises always share the same reference, including A/B/C and exports.
    const defaults = portfolioFrames.find((f) => f.id === "portfolio-001-d");
    await page.setContent(defaults.html);
    const fixed = {
      navigation: reference?.navigation || referenceCss(),
      portrait: reference?.portrait || portraitCss(),
      figure:
        reference?.figure ||
        (await page.locator(".hero figure").evaluate((e) => e.outerHTML)),
    };
    showcaseReference = fixed;
    for (const b of tasks)
      for (const [i, v] of variants(b.id).entries()) {
        const id = b.id + "-" + i,
          html = interactive.includes(b)
            ? showcaseFrame(b, { ...v, reference: fixed })
            : wireframe(b, v);
        options.push(await measure(page, id, html));
        await save(id + ".html", html);
      }
  } finally {
    await browser.close();
  }
  const read = async (file) => JSON.parse(await readFile(file, "utf8"));
  const entries = await read(new URL("../choices.json", root)).catch((e) => {
    if (e.code === "ENOENT") return [];
    throw e;
  });
  const feedback = { version: 1, localTraining: true, votes: {} };
  for (const path of process.argv.slice(2)) {
    const input = await read(path);
    if (input.version !== 1 || input.localTraining !== true || !input.votes)
      throw Error("Phiếu thiếu quyền học hoặc sai phiên bản");
    for (const [id, votes] of Object.entries(input.votes)) {
      if (!tasks.some((b) => b.id === id)) throw Error("Mã bài không hợp lệ");
      if (Object.hasOwn(feedback.votes, id))
        throw Error("Chỉ nhận một phiếu mỗi bài");
      feedback.votes[id] = votes;
    }
  }
  const samples = lessons(entries, options, feedback),
    model = train(samples);
  const validation = samples
    .map((s) => ({
      held: s.id,
      predicted: recommend(train(samples.filter((x) => x !== s)), s.options, {
        purpose: "showcase",
      }),
      expected: s.choices,
    }))
    .filter((_, i) => samples.length > 1);
  await save("features.json", options);
  await save("model.json", model);
  await save("validation.json", validation);
  const personal = {},
    predictions = {};
  for (const b of tasks) {
    const ranking = recommend(
      train(samples.filter((s) => s.id !== b.id)),
      options.filter((o) => o.id.startsWith(b.id + "-")),
      { purpose: "showcase" },
    );
    predictions[b.id] = ranking;
    if (axes.every((k) => ranking[k].pick))
      personal[b.id] = combine(
        b.id,
        Object.fromEntries(
          axes.map((k) => [k, Number(ranking[k].pick.split("-").pop())]),
        ),
      );
  }
  for (const b of tasks) {
    const votes = feedback.votes[b.id];
    if (!axes.every((k) => [0, 1, 2].includes(votes?.[k]))) continue;
    const choice = combine(b.id, votes);
    if (interactive.includes(b)) {
      await save(
        b.id + "-D.html",
        showcaseFrame(b, { ...choice, reference: showcaseReference }),
      );
      continue;
    }
    await save(b.id + "-D.html", wireframe(b, choice));
    if (reference || followups.includes(b))
      await save(
        b.id + "-review.html",
        wireframe(b, {
          ...choice,
          revised: true,
          reference,
          compact: b.id === "P01",
        }),
      );
    if (b.id === "P01")
      await save("P01-images.html", wireframe(b, { ...choice, compact: true }));
  }
  await save(
    "next.html",
    studio(variants, combine, null, personal, followups, reference),
  );
  await save(
    "showcase.html",
    studio(
      variants,
      combine,
      null,
      personal,
      showcase,
      showcaseReference,
      showcaseFrame,
    ),
  );
  await save(
    "practice.html",
    studio(
      variants,
      combine,
      null,
      personal,
      practice,
      showcaseReference,
      showcaseFrame,
    ),
  );
  await save(
    "fieldwork.html",
    studio(
      variants,
      combine,
      null,
      personal,
      fieldwork,
      showcaseReference,
      showcaseFrame,
    ),
  );
  await save(
    "prompt.html",
    promptPage(model, options, showcaseReference, combine),
  );
  await save("predictions.json", predictions);
  const db = new DatabaseSync(new URL("pilot.sqlite", root));
  const row = ledger(db).latest();
  db.close();
  const plan = JSON.parse(row?.response || "null")?.plan;
  await save(
    "index.html",
    studio(
      variants,
      combine,
      row?.end != null && valid(plan) ? plan : null,
      personal,
      briefs,
      reference,
    ),
  );
  console.log({
    frames: options.length,
    viewports: options.length * 4,
    rebuilt: portfolioFrames.length,
    trained: model.trainingIds,
    labels: model.counts,
    validation: validation.length,
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await main();
