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

  // 1. Unified Home + Explore page (MotionSites layout + AI chat box)
  await p.goto(root);
  await p.getByRole("heading", { name: /Mô tả website bạn muốn dựng/i }).waitFor();
  await p.locator(".ai-chat-box textarea").waitFor();
  await p.getByRole("button", { name: "Dựng khung trước", exact: true }).waitFor();
  await p.getByRole("button", { name: "Tạo nhanh từ mẫu", exact: true }).waitFor();
  assert.equal(await p.locator(".motion-card").count(), 12);
  await p.screenshot({ path: ".tmp/home-unified.png" });

  // Verify legacy #explore hash opens unified page cleanly
  await p.goto(root + "/#explore");
  await p.locator(".ai-chat-box textarea").waitFor();

  // Save Alpine on unified page, verify in Saved, open preview & toggle Wireframe/Design
  await p.getByRole("button", { name: "Lưu mẫu Alpine" }).first().click();
  await click("Đã lưu");
  await click("Mở Alpine");
  await click("Khung sườn");
  await p.locator(".modal .wire").first().waitFor();
  await click("Giao diện");
  await click("Xem điện thoại");
  await click("Dùng mẫu này");

  // 2. Editor flow: edit title, lock block, change style, save block, export ZIP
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
    assert.ok(
      !html.includes("max-width: 390px"),
      "Exported HTML must not hardcode 390px",
    );
    assert.ok(
      html.includes("ALPS") && files["assets/photo-0.jpg"] && files["style.css"],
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

  // 3. AI Chat Box idea + attachments + Wireframe flow
  await p.getByRole("button", { name: "Forma — Về trang chính" }).click();
  await p.locator(".ai-chat-box textarea").fill("Trang giới thiệu tai nghe không dây");
  await p
    .locator(".ai-chat-box input[type=file]")
    .setInputFiles(["public/11.jpg", "public/1.jpg"]);
  await p.locator(".composer-files img").first().waitFor();
  await p.getByText("2 tệp đính kèm").waitFor();

  // Submit in default "Dựng khung trước" mode via circular submit button
  await p.locator(".chat-send-btn").click();
  await p.locator(".wire").first().waitFor();
  await p.screenshot({ path: ".tmp/frame.png" });
  await click("Ghép từ mẫu khác");
  await p.locator(".choices button").first().click();
  assert.equal(await p.locator(".canvas .scene").count(), 4);
  await click("Hoàn tác");
  await click("Duyệt & chọn mẫu");
  await click("Pulse");

  // 4. Mobile editor responsive check (390px)
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(400);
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
  await p.setViewportSize({ width: 1440, height: 940 });
  await p.screenshot({ path: ".tmp/projects.png" });

  // 5. "Hiệu ứng website" verification (NO "Website & khối giao diện" tab, 16 categories, interactive + apply + code)
  await click("Hiệu ứng website");
  await p.getByRole("heading", { name: "Hiệu ứng website", exact: true }).waitFor();
  assert.equal(
    await p.getByText("Website & khối giao diện").count(),
    0,
    "Old Website & khối giao diện section must be removed",
  );
  // 16 component categories + "Tất cả" = 17 tabs
  assert.equal(await p.locator('.effects-cat-bar [role="tab"]').count(), 17);
  await p.getByRole("heading", { name: "Mũi tên trượt" }).waitFor();
  await p.screenshot({ path: ".tmp/effects-website.png" });

  // Switch to Liên kết & Chữ (applies directly to project) & Thu gọn / FAQ (standalone snippet)
  await p.getByRole("tab", { name: /Liên kết & Chữ/ }).click();
  await p.getByRole("heading", { name: "Gạch chân trượt" }).waitFor();
  await p.getByRole("button", { name: /Áp dụng vào dự án/ }).click();
  await p.getByRole("button", { name: "Xác nhận áp dụng", exact: true }).click();
  await p.getByRole("button", { name: "Hoàn tác", exact: true }).waitFor();

  await p.getByRole("tab", { name: /Thu gọn \/ FAQ/ }).click();
  await p.getByRole("heading", { name: "Mở mượt chiều cao" }).waitFor();
  await p.locator('[title="Xem hoặc ẩn mã"]').click();
  await p.locator(".snippet-box").waitFor();

  // 6. Responsive overflow checks across 1440, 1024, 768, 390, 375px + reduced motion
  for (const [vw, vh] of [
    [1440, 940],
    [1024, 768],
    [768, 900],
    [390, 844],
    [375, 812],
  ]) {
    await p.setViewportSize({ width: vw, height: vh });
    for (const target of ["home", "effects", "projects", "saved"]) {
      await p.goto(`${root}/#${target}`);
      await p.waitForTimeout(160);
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(sw <= vw, `Horizontal overflow at ${vw}px on #${target}: ${sw}`);
    }
  }
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto(`${root}/#effects`);
  await p.waitForTimeout(150);

  assert.deepEqual(errors, []);
  console.log("Browser smoke passed (all flows + 16 Website Effects categories + 5 viewports)");
} finally {
  await b.close();
}
