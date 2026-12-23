import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { unzipSync, strFromU8 } from "fflate";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({
    viewport: { width: 1320, height: 800 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const errors = [],
    requests = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => requests.push(r.url()));
  p.setDefaultTimeout(6000);
  await p.goto(process.env.URL || "http://127.0.0.1:4178");
  await p.getByText("Thử prompt Portfolio").click();
  const input = p.getByLabel("Ý tưởng website");
  assert.match(await input.inputValue(), /portfolio/i);
  await input.fill(
    "Tạo portfolio cho kiến trúc sư, tên Hà An, ảnh bên trái, với 3 dự án.",
  );
  await input.press("Enter");
  const f = p.frameLocator(".pf-editor iframe");
  await f
    .locator("body:not([inert]) h1")
    .filter({ hasText: "Hà An" })
    .waitFor();
  assert.equal(await f.locator("article").count(), 3);
  assert.equal(await p.getByLabel("Bố cục").inputValue(), "1");
  await f.locator(".info button").press("Enter");
  await f.locator("#contact[open]").waitFor();
  await p.keyboard.press("Escape");
  await p.getByLabel("Họ tên").fill("Trần Hà An");
  await p.getByLabel("Kiểu chữ").selectOption("2");
  await p.getByRole("button", { name: "Điện thoại" }).click();
  await f.locator("body:not([inert]) h1 em").waitFor();
  const card = f.locator(".card").first();
  await card.scrollIntoViewIfNeeded();
  await card.tap();
  await f.locator("#project[open]").waitFor();
  await p.keyboard.press("Escape");
  await p.getByRole("button", { name: "Lưu thay đổi" }).click();
  await p.getByRole("button", { name: "Đã lưu", exact: true }).waitFor();
  await p.getByRole("button", { name: "Dự án", exact: true }).click();
  await p
    .getByRole("button", { name: "Mở Portfolio · Trần Hà An", exact: true })
    .first()
    .click();
  await f.locator("h1").filter({ hasText: "Trần Hà An" }).waitFor();
  await p.setViewportSize({ width: 390, height: 844 });
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  const download = p.waitForEvent("download");
  await p.getByText("Tải mã").click();
  const html = strFromU8(
    unzipSync(await readFile(await (await download).path()))["index.html"],
  );
  assert(!html.includes("/assets/portfolio-actions"));
  await p.goto("data:text/html;charset=utf-8," + encodeURIComponent(html));
  await p.locator(".info button").click();
  await p.locator("#contact[open]").waitFor();
  assert.equal(
    requests.filter((x) => x.endsWith("/api/v1/portfolio")).length,
    1,
  );
  assert(!requests.some((x) => x.endsWith("/api/v1/agent")));
  assert.deepEqual(errors, []);
  console.log(
    "Main Portfolio prompt, interactions, save/reopen, 390 px and standalone ZIP OK",
  );
} finally {
  await browser.close();
}
