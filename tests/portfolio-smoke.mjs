import {
  inspectRegions,
  learnRegions,
  referenceCss,
  portraitCss,
} from "../training/reference.mjs";
import { portfolioFrames } from "../src/portfolioFrames.js";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { briefs, axes, followups } from "../training/briefs.mjs";
import {
  root,
  measure,
  variants,
  combine,
  train,
  lessons,
} from "../training/portfolio.mjs";
import { studio } from "../training/studio.mjs";
import { wireframe } from "../training/wireframe.mjs";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({
    offline: true,
    reducedMotion: "reduce",
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(4000);
  const fake = Object.fromEntries(
    briefs.map((b) => [
      b.id,
      { ...variants(b.id)[0], reason: "Test", test: "Test" },
    ]),
  );
  await p.goto(
    "data:text/html;charset=utf-8," +
      encodeURIComponent(studio(variants, combine, fake, fake)),
  );
  const f = p.frameLocator("iframe");
  for (const b of briefs) {
    await p.selectOption("#brief", b.id);
    assert.equal(await p.isDisabled("#judge"), true);
    for (const [i, k] of axes.entries())
      await p.selectOption("#" + k, String(i));
    for (const button of await p.locator("[data-choice]").all()) {
      await button.click();
      await f.locator("h1").filter({ hasText: b.name }).waitFor();
    }
  }
  await f.locator("summary").first().press("Enter");
  if (!(await f.locator("#todo").isVisible()))
    await f.locator("summary").first().click();
  await f.locator("#todo").check();
  assert.equal(await f.locator(".done").isVisible(), false);
  await p.selectOption("#brief", "P02");
  await p.setViewportSize({ width: 390, height: 844 });
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await p.selectOption("#size", "320px");
  const images = f.locator(".gallery button");
  await f.locator("summary").first().tap();
  await images.first().waitFor();
  assert.equal(await images.count(), 24);
  await images.first().tap();
  await f.locator("dialog[open]").waitFor();
  await p.keyboard.press("Escape");
  await f.locator("dialog").waitFor({ state: "hidden" });
  assert.ok(await p.isDisabled("#export"));
  await p.check("#consent");
  const result = p.waitForEvent("download");
  await p.click("#export");
  const feedback = JSON.parse(
    await readFile(await (await result).path(), "utf8"),
  );
  const options = JSON.parse(
    await readFile(new URL("features.json", root), "utf8"),
  );
  assert.equal(train(lessons([], options, feedback)).trainingIds.length, 3);
  await p.goto(new URL("index.html", root).href);
  await f.locator("h1").waitFor();
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.goto(new URL("next.html", root).href);
  for (const b of followups) {
    await p.selectOption("#brief", b.id);
    await f.locator("h1").filter({ hasText: b.name }).waitFor();
    for (const k of axes) await p.selectOption("#" + k, "1");
    await p.locator("[data-choice]").nth(3).click();
    await f.locator("h1").filter({ hasText: b.name }).waitFor();
  }
  assert.match(await p.innerText("#counter"), /3 . 3/);
  await p.locator("#consent").press("Space");
  const download = p.waitForEvent("download");
  await p.click("#export");
  const next = JSON.parse(
    await readFile(await (await download).path(), "utf8"),
  );
  assert.deepEqual(train(lessons([], options, next)).trainingIds, [
    "P04",
    "P05",
    "P06",
  ]);
  for (const b of followups) {
    for (const layout of [0, 2]) {
      await measure(
        p,
        b.id,
        wireframe(b, { layout, projects: 1, typography: 1, revised: true }),
      );
      if (layout === 0)
        assert.equal(
          await p.locator("main>*").first().getAttribute("class"),
          "intro",
        );
      else {
        await p.locator(".index a").nth(1).tap();
        await p.locator("#w1 details[open]").waitFor();
        await p.locator("#w1 .back").click();
      }
      await p.locator("header nav a").nth(1).press("Enter");
      await p.locator("#w0 .tile").tap();
      await p.locator("#w0 details[open]").waitFor();
      await p.locator("#w0 summary").press("Enter");
      await p.locator("#w0 details[open]").waitFor({ state: "hidden" });
      await p.locator("header .cta").click();
      await p.fill("textarea", "Test draft");
      await p.locator("form button").last().click();
      assert.match(await p.innerText("[role=status]"), /Chưa gửi/);
      await p.keyboard.press("Escape");
      await p.locator(".intro .cta").press("Enter");
      assert.equal(await p.inputValue("textarea"), "Test draft");
      await p.click("#close");
    }
  }
  const sources = [];
  for (const item of portfolioFrames) {
    await p.setViewportSize({ width: 1440, height: 900 });
    await p.setContent(item.html);
    sources.push({ id: item.id, ...(await p.evaluate(inspectRegions)) });
  }
  const prototype = {
    localTraining: true,
    navigation: {
      surface: "rgb(23, 23, 23)",
      roundBottom: true,
      uppercase: true,
      serif: true,
    },
    portrait: { ratio: "9 / 16", framed: true, badges: 2 },
  };
  assert.equal(
    learnRegions({ ...prototype, localTraining: false }, sources),
    null,
  );
  assert.deepEqual(learnRegions(prototype, sources).navigation.sources, [
    "portfolio-001-d",
  ]);
  const reference = {
    navigation: referenceCss(),
    portrait: portraitCss(),
    figure: await p.locator(".hero figure").evaluate((e) => e.outerHTML),
  };
  for (const b of [...briefs, ...followups]) {
    await measure(
      p,
      b.id,
      wireframe(b, {
        layout: 0,
        projects: 1,
        typography: 1,
        revised: true,
        reference,
      }),
    );
    assert.equal(await p.locator(".photo").count(), b.id === "P01" ? 0 : 1);
    for (const width of [320, 390, 721, 745, 980, 1440]) {
      await p.setViewportSize({ width, height: 850 });
      assert.ok(
        await p.evaluate(() => {
          const box = (s) => document.querySelector(s)?.getBoundingClientRect();
          return (
            document.documentElement.scrollWidth <= innerWidth &&
            (!box(".photo") ||
              box(".photo strong+strong").bottom < box(".photo figcaption").top)
          );
        }),
        b.id + " " + width,
      );
    }
    await p.locator('header nav a[href="#work"]').press("Enter");
    await p.locator("header .cta").click();
    await p.locator("#draft").waitFor();
    await p.keyboard.press("Escape");
    if (b.id === "P02") {
      await p.locator(".gallery button").first().click();
      await p.locator("#lightbox[open]").waitFor();
      await p.keyboard.press("Escape");
    }
  }
  const compact = wireframe(briefs[0], {
    ...variants("P01")[0],
    compact: true,
  });
  await measure(p, "P01-images", compact);
  assert.equal(await p.locator("details[open]").count(), 0);
  assert.equal(await p.locator("#w1 input").count(), 0);
  await p
    .locator(".slot input")
    .first()
    .setInputFiles({
      name: "test.png",
      mimeType: "image/png",
      buffer: await p.screenshot(),
    });
  assert.match(await p.locator(".slot").first().innerText(), /Đổi ảnh/);
  assert.deepEqual(errors, []);
  let n = 0;
  for (const b of [...briefs, ...followups])
    for (let layout = 0; layout < 3; layout++)
      for (let projects = 0; projects < 3; projects++)
        for (let typography = 0; typography < 3; typography++) {
          await measure(
            p,
            b.id,
            wireframe(b, { layout, projects, typography }),
          );
          n++;
        }
  console.log(
    n + " combinations x 4 widths, studio download, votes, gallery, demo OK",
  );
} finally {
  await browser.close();
}
