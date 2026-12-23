// Replay a real saved response with PORTFOLIO_REPLAY, otherwise isolate the UI with a fixture. Never bill an API from tests.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { compose } from "../training/creative-portfolio.mjs";
import { fitIntent } from "../training/portfolio-intent.mjs";
import { strFromU8, unzipSync } from "fflate";
const fixture = compose(
  {
    goal: "commission",
    reason: "Trưng bày đàn trước.",
    name: "Lê Mây",
    role: "Thợ đàn",
    bio: "Làm đàn bằng tay",
    cta: "Đặt đàn",
    asset: "Đàn",
    more: "Gỗ",
    portrait: false,
    badges: [],
    skills: [],
    services: [],
    work: [["Sương", "Dây", "Nhạc cụ", "Gỗ"]],
    sections: [
      ["work", "Đàn", []],
      [
        "steps",
        "Đặt đàn",
        [
          ["Thử", "Chọn gỗ"],
          ["Chế tác", "Làm thân"],
          ["Giao", "So dây"],
        ],
      ],
      ["intro", "Giới thiệu", []],
    ],
    choice: {},
  },
  fitIntent([]),
);
const result = process.env.PORTFOLIO_REPLAY
  ? JSON.parse(await readFile(process.env.PORTFOLIO_REPLAY, "utf8"))
  : fixture;
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({
    viewport: { width: 1340, height: 880 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(6000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  let requests = 0;
  const prompt =
    "Tôi là Lê Mây, nghệ nhân làm đàn. Khách cần đặt đàn theo yêu cầu. Chỉ ba phần, mở bằng một tác phẩm duy nhất, sau đó ba bước đặt đàn rồi mới kể về tôi. Không dùng hình người. Văn bản cực ngắn.";
  await p.route("**/api/v1/portfolio", async (route) => {
    assert.deepEqual(route.request().postDataJSON(), {
      prompt,
      creative: true,
    });
    requests++;
    await route.fulfill({ json: result });
  });
  await p.goto(process.env.URL || "http://127.0.0.1:4179");
  await p.getByLabel("Portfolio AI · Sáng tạo").check();
  const input = p.getByLabel("Ý tưởng website");
  await input.fill(prompt);
  await input.press("Enter");
  const f = p.frameLocator(".pf-editor iframe");
  await f.locator("body:not([inert]) #work:first-child").waitFor();
  assert.equal(await f.locator("main>section").count(), 3);
  assert.equal(await f.locator(".photo").count(), 0);
  assert.equal(await f.locator(".card").count(), 1);
  assert.equal(await f.locator(".rows>div").count(), 3);
  await f.locator(".card").first().press("Enter");
  await f.locator("#project[open]").waitFor();
  await p.keyboard.press("Escape");
  await p
    .getByRole("button", { name: /Đưa xuống/ })
    .first()
    .click();
  await f.locator("main>.chapter:first-child").waitFor();
  await p.getByLabel("Khung chân dung").check();
  await f.locator(".photo").waitFor();
  await p.getByRole("button", { name: "Lưu thay đổi" }).click();
  await p.getByRole("button", { name: "Đã lưu", exact: true }).waitFor();
  await p.getByRole("button", { name: "Dự án", exact: true }).click();
  await p.getByText("Tiếp tục chỉnh sửa").first().click();
  await f.locator("main>.chapter:first-child").waitFor();
  const dl = p.waitForEvent("download");
  await p.getByText("Tải mã").click();
  const html = strFromU8(
    unzipSync(await readFile(await (await dl).path()))["index.html"],
  );
  await p.goto("data:text/html;charset=utf-8," + encodeURIComponent(html));
  for (const width of [1440, 768, 390, 320]) {
    await p.setViewportSize({ width, height: 840 });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await p.locator("footer button").tap();
  await p.locator("#contact[open]").waitFor();
  assert.equal(requests, 1);
  assert.deepEqual(errors, []);
  console.log(
    "Creative editor, page order, portrait, save, ZIP and touch OK",
    result.brief.name,
  );
} finally {
  await browser.close();
}
