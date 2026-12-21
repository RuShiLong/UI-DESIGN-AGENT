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
    if (r.status() >= 400) errors.push(`${r.status()} ${r.url().slice(0, 120)}`);
  });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text().slice(0, 160));
  });
  p.setDefaultTimeout(6000);

  const click = (s) =>
    p.getByRole("button", { name: s, exact: true }).first().click();
  const root = process.env.URL || "http://127.0.0.1:4173";

  // 1. Home page & two starting methods
  await p.goto(root);
  await p.getByRole("heading", { name: /Bạn muốn tạo website gì/i }).waitFor();
  await p.getByRole("button", { name: "Chọn mẫu", exact: true }).waitFor();
  await p.getByRole("button", { name: "Dựng khung", exact: true }).waitFor();

  // Save Alpine on Home, verify in Saved, open detail preview & toggle Wireframe/Design
  await p.getByRole("button", { name: "Lưu mẫu Alpine" }).first().click();
  await click("Đã lưu");
  await click("Mở Alpine");
  await click("Khung sườn");
  await p.locator(".modal .wire").first().waitFor();
  await click("Giao diện");
  await click("Xem điện thoại");
  await click("Dùng mẫu này");

  // 2. Editor flow: edit title, test uppercase "To hơn" local chat, lock block, change style, export ZIP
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

  // Export from Mobile view and verify exported HTML strips max-width: 390px
  await click("Xem & tải mã");
  await click("Mobile");
  for (const [btn, count] of [
    ["Tải toàn trang", 3],
    ["Tải khối đã chọn", 1],
  ]) {
    let dl = p.waitForEvent("download");
    await click(btn);
    let files = unzipSync(fs.readFileSync(await (await dl).path()));
    let html = strFromU8(files["index.html"]);
    assert.equal(html.match(/<section/g).length, count);
    assert.ok(!html.includes("max-width: 390px"), "Exported HTML must not hardcode 390px");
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

  // 3. Idea + attachments preservation across pages + Wireframe flow
  await p.getByRole("button", { name: "Forma — Về trang chủ" }).click();
  await p.locator("textarea").fill("Trang giới thiệu tai nghe không dây");
  await p
    .locator("input[type=file]")
    .setInputFiles(["public/11.jpg", "public/1.jpg"]);
  await p.locator(".composer-files img").first().waitFor();

  // Pressing Enter must NOT auto-start a flow
  await p.locator("textarea").press("Enter");
  await p.getByText("Chọn một cách bắt đầu bên dưới").waitFor();

  // Switching to Explore must preserve idea & attachments
  await click("Khám phá");
  await p.getByText("Trang giới thiệu tai nghe không dây").waitFor();
  await p.getByText("2 tệp đính kèm").waitFor();

  // Return Home and start Wireframe flow
  await p.getByRole("button", { name: "Forma — Về trang chủ" }).click();
  await click("Dựng khung");
  await p.locator(".wire").first().waitFor();
  await p.screenshot({ path: ".tmp/frame.png" });
  await click("Ghép từ mẫu khác");
  await p.locator(".choices button").first().click();
  assert.equal(await p.locator(".canvas .scene").count(), 4);
  await click("Hoàn tác");
  await click("Duyệt & chọn mẫu");
  await click("Pulse");

  // 4. Mobile editor responsive check (390px & 375px)
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(450);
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

  // Verify 2 projects exist
  await p.locator(".project-card").nth(1).waitFor();
  assert.equal(await p.locator(".project-card").count(), 2);

  // 5. Effects Library check (Site Effects + Button Effects + 375px overflow check)
  await p.setViewportSize({ width: 1440, height: 940 });
  await click("Hiệu ứng");
  await p.getByRole("heading", { name: "Phóng ảnh" }).waitFor();
  await click("Khung sườn");
  await p.locator(".studio-viewport .wire").first().waitFor();
  await click("Giao diện");
  await p.getByRole("tab", { name: "Nút & thành phần", exact: true }).click();
  await p.getByRole("heading", { name: "Mũi tên trượt" }).waitFor();

  // Check 375px mobile overflow on Home, Explore, Effects
  await p.setViewportSize({ width: 375, height: 812 });
  for (const label of ["Forma — Về trang chủ", "Khám phá", "Hiệu ứng"]) {
    if (label === "Forma — Về trang chủ") {
      await p.getByRole("button", { name: label }).click();
    } else {
      await p.locator(".mobile-bottom-nav").getByRole("button", { name: label }).click();
    }
    await p.waitForTimeout(200);
    const sw = await p.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(sw <= 375, `Horizontal overflow at 375px on ${label}: ${sw}`);
  }

  assert.deepEqual(errors, []);
  console.log("Browser smoke passed");
} finally {
  await b.close();
}
