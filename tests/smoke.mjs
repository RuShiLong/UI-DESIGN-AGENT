import { chromium } from "playwright-core";
import { unzipSync, strFromU8 } from "fflate";
import assert from "node:assert/strict";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
fs.mkdirSync(".tmp", { recursive: true });
const b = await chromium.launch({ channel: "msedge" });
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 940 } });
  let errors = [];
  p.on("response", (r) => {
    if (r.status() >= 400) console.log(r.url().slice(0, 125));
  });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text().slice(0, 120));
  });
  p.setDefaultTimeout(4500);
  const click = (s) =>
    p.getByRole("button", { name: s, exact: true }).first().click();
  const root = process.env.URL || "http://127.0.0.1:4173";
  await p.goto(root);
  await click("Lưu mẫu");
  await click("Đã lưu");
  await click("Mở Alpine");
  await click("Xem điện thoại");
  await click("Dùng mẫu này");
  await p.locator(".canvas .title").first().click();
  await p.getByLabel("Nội dung", { exact: true }).fill("ALPS");
  await click("Khóa khối");
  await click("Đổi phong cách");
  await click("Maison");
  assert.equal(await p.locator(".canvas .title").first().innerText(), "ALPS");
  await click("Mở khóa");
  await click("Lưu khối");
  await p.locator('[title="Lưu dự án"]').click();
  await click("Quay lại");
  await click("Mở Alpine");
  assert.equal(await p.locator(".canvas .title").first().innerText(), "ALPS");
  await p.locator(".canvas .title").first().click();
  await p.screenshot({ path: ".tmp/editor.png" });
  await click("Xem & tải mã");
  for (const [btn, count] of [
    ["Tải toàn trang", 3],
    ["Tải khối đã chọn", 1],
  ]) {
    let dl = p.waitForEvent("download");
    await click(btn);
    let files = unzipSync(fs.readFileSync(await (await dl).path()));
    let html = strFromU8(files["index.html"]);
    assert.equal(html.match(/<section/g).length, count);
    assert.ok(
      html.includes("ALPS") &&
        files["assets/photo-0.jpg"] &&
        files["style.css"],
    );
    fs.mkdirSync(".tmp/export/assets", { recursive: true });
    for (const [k, v] of Object.entries(files)) {
      assert.ok(
        /^(index.html|README.txt|style.css|assets\/photo-\d+.jpg)$/.test(k),
      );
      fs.writeFileSync(".tmp/export/" + k, v);
    }
    const filePage = await b.newPage();
    await filePage.goto(pathToFileURL(".tmp/export/index.html").href);
    assert.ok(
      await filePage.evaluate(
        () =>
          Array.from(document.images).every((img) => img.naturalWidth > 0) &&
          getComputedStyle(document.querySelector(".scene")).position ===
            "relative",
      ),
    );
    await filePage.close();
  }
  await click("Đóng");
  await click("Quay lại");
  await click("Khám phá");
  await p.locator("textarea").fill("Trang giới thiệu tai nghe không dây");
  await p
    .locator("input[type=file]")
    .setInputFiles(["public/11.jpg", "public/1.jpg"]);
  await p.locator(".composer img").first().waitFor();
  await click("Tạo website");
  await p.locator(".wire").first().waitFor();
  await p.screenshot({ path: ".tmp/frame.png" });
  await click("Ghép từ mẫu khác");
  await p.locator(".choices button").first().click();
  assert.equal(await p.locator(".canvas .scene").count(), 4);
  await click("Hoàn tác");
  await click("Duyệt & chọn mẫu");
  await click("Pulse");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(850);
  await p.screenshot({ path: ".tmp/small.png" });
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  await click("Điện thoại");
  await p.locator(".canvas .title").first().click();
  await p.locator(".steps .narrow").last().click();
  await p.getByLabel("Nội dung", { exact: true }).fill("Âm thanh");
  await p.locator(".steps .narrow").last().click();
  await click("Quay lại");
  await p.locator("article").nth(1).waitFor();
  assert.equal(await p.locator("article").count(), 2);
  assert.deepEqual(errors, []);
  console.log("Browser smoke passed");
} finally {
  await b.close();
}
