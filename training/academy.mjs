import { chromium } from "playwright-core";
import { readFile, writeFile } from "node:fs/promises";
import { portfolioFrames } from "../src/portfolioFrames.js";
import { architectureFrames } from "../src/architectureFrames.js";
import { fit, recommend, regions } from "./preferences.mjs";

const catalog = [...portfolioFrames, ...architectureFrames];
const root = new URL("../data/academy/", import.meta.url);
const read = async (file) =>
  JSON.parse(await readFile(new URL(file, root), "utf8"));
const save = (file, data) =>
  writeFile(new URL(file, root), JSON.stringify(data, null, 2) + "\n", {
    mode: 0o600,
  });

// Measure only the bundled static wireframes. No remote resources or user scripts.
function measure() {
  const heading = document.querySelector("h1");
  const work = document.querySelector("#work");
  const firstArt = document.querySelector(
    ".hero figure,.feature .print,.spread figure,.index article .print",
  );
  const rect = (el) => el.getBoundingClientRect();
  const art = rect(firstArt),
    title = rect(heading);
  const allProjects = [
    ...document.querySelectorAll("article .art,article .print"),
  ];
  const projects = allProjects.map(rect).filter((r) => r.width > 0);
  const areas = projects.map((r) => r.width * r.height);
  const h1 = getComputedStyle(heading);
  return {
    layout: {
      visualWidth: art.width / innerWidth,
      visualHeight: Math.min(1, art.height / innerHeight),
      sideBySide: Number(
        art.top < title.bottom &&
          art.bottom > title.top &&
          (art.left >= title.right - 1 || art.right <= title.left + 1),
      ),
      projectsFirst: Number(
        rect(work).top < rect(document.querySelector("#about,#studio")).top,
      ),
      imageAboveFold: Math.max(
        0,
        Math.min(1, (innerHeight - art.top) / art.height),
      ),
      imageCount: Math.min(
        1,
        document.querySelectorAll(
          ".hero figure,.feature .print,.spread figure,.index article",
        ).length / 6,
      ),
      introStats: Number(!!document.querySelector(".hero .lead .stats")),
    },
    projects: {
      selectable: Number(!!work.querySelector("input[type=radio]")),
      largestShare: Math.max(...areas) / areas.reduce((a, b) => a + b, 0),
      visibleShare: projects.length / allProjects.length,
      opensDetails: Number(!!work.querySelector("details")),
    },
    typography: {
      serif: Number(
        /Times New Roman|Georgia|\bserif\b/.test(h1.fontFamily) &&
          !h1.fontFamily.includes("sans-serif"),
      ),
      italicAccent: Number(!!heading.querySelector("em")),
      italicShare:
        (heading.querySelector("em")?.textContent.length || 0) /
        heading.textContent.length,
      lineCount: Math.min(1, title.height / parseFloat(h1.lineHeight) / 4),
      titleScale: Math.min(1, (parseFloat(h1.fontSize) / innerWidth) * 4),
      italicSections: Number(
        [...document.querySelectorAll("h2")].some(
          (h) =>
            getComputedStyle(h).fontStyle === "italic" || h.querySelector("em"),
        ),
      ),
    },
  };
}

async function extract(ids) {
  const browser = await chromium.launch({ channel: "msedge" });
  try {
    const page = await browser.newPage({
      javaScriptEnabled: false,
      offline: true,
      reducedMotion: "reduce",
    });
    const options = [];
    for (const id of new Set(ids)) {
      const item = catalog.find((x) => x.id === id);
      if (!item) throw new Error("Không tìm thấy khung " + id);
      const option = { id };
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 900 });
        await page.setContent(item.html);
        const features = await page.evaluate(measure);
        for (const region of regions) {
          option[region] ??= {};
          for (const [key, value] of Object.entries(features[region]))
            option[region][width + "-" + key] = value;
        }
      }
      options.push(option);
    }
    return options;
  } finally {
    await browser.close();
  }
}

function evaluate(model, sample) {
  const predictions = recommend(model, sample.options, { purpose: "showcase" });
  return {
    evaluated: sample.id,
    trainedOn: model.trainingIds,
    results: regions.map((region) => {
      const expected = sample.choices[region],
        predicted = predictions[region].pick;
      return { region, expected, predicted, matched: expected === predicted };
    }),
  };
}

async function allowedLessons() {
  const entries = await read("choices.json");
  const allowed = entries.filter((e) => e.localTraining === true);
  if (!allowed.length) throw new Error("Không có bài được phép huấn luyện");
  return allowed.map(({ id, candidates, choices }) => ({
    id,
    candidates,
    choices,
  }));
}
const [command, ...args] = process.argv.slice(2);
if (command === "train") {
  const allowed = await allowedLessons();
  const options = await extract(allowed.flatMap((e) => e.candidates));
  const samples = allowed.map(({ id, candidates, choices }) => ({
    id,
    choices,
    options: candidates.map((key) => options.find((o) => o.id === key)),
  }));
  const model = fit(samples);
  const replay = samples.map((s) => evaluate(model, s));
  const validation =
    samples.length < 2
      ? []
      : samples.map((held) =>
          evaluate(fit(samples.filter((x) => x !== held)), held),
        );
  await save("observations.json", samples);
  await save("validation.json", { replay, validation });
  await save("model.json", { ...model, lessons: allowed });
  console.log(JSON.stringify({ replay, validation }));
} else if (command === "rank" && args.length >= 3) {
  const [purpose, ...ids] = args;
  const model = await read("model.json");
  if (JSON.stringify(model.lessons) !== JSON.stringify(await allowedLessons()))
    throw new Error("Quyền hoặc phản hồi đã thay đổi. Cần huấn luyện lại.");
  const result =
    purpose === "showcase"
      ? recommend(model, await extract(ids), { purpose })
      : {};
  console.log(JSON.stringify(result, null, 2));
} else {
  throw new Error(
    "node training/academy.mjs train | rank showcase <id1> <id2> ...",
  );
}
