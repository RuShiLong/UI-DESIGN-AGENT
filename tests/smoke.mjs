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
  p.setDefaultTimeout(7000);

  const click = (s) =>
    p.getByRole("button", { name: s, exact: true }).first().click();
  const root = process.env.URL || "http://127.0.0.1:4173";

  // 1. Home + Explore page shows curated Oat & Ember template (zero legacy samples, zero 404s)
  await p.goto(root);
  await p.getByRole("heading", { name: /Mô tả website bạn muốn dựng/i }).waitFor();
  await p.locator(".ai-chat-box textarea").waitFor();
  await p.getByRole("button", { name: "Mở Oat & Ember — Pour in Spirals" }).waitFor();
  await p.locator(".html-thumb-img").first().evaluate((img) =>
    img.complete ? true : new Promise((res) => { img.onload = res; img.onerror = res; }),
  );
  assert.equal(await p.locator(".motion-card").count(), 1);
  assert.equal(await p.locator(".starter-chip").count(), 0);
  await p.screenshot({ path: ".tmp/home-with-oat.png" });

  // Verify Oat & Ember live interactive modal preview, classification analysis & standalone ZIP export
  await p.getByRole("button", { name: "Mở Oat & Ember — Pour in Spirals" }).first().click();
  await p.locator('.html-preview-iframe[src="/templates/oat-and-ember/index.html"]').waitFor();
  await p.locator(".preview-analysis summary").click();
  await p.getByText(/Phân loại vào nhóm #2/i).waitFor();
  await p.waitForTimeout(2400);
  await p.screenshot({ path: ".tmp/oat-preview-modal.png" });
  const oatZipPromise = p.waitForEvent("download");
  await p.getByRole("button", { name: /Tải gói ZIP/i }).click();
  const oatZipFiles = unzipSync(fs.readFileSync(await (await oatZipPromise).path()));
  const oatExportedHtml = strFromU8(oatZipFiles["index.html"]);
  assert.ok(oatExportedHtml.includes("OAT &amp;"));
  assert.ok(oatExportedHtml.includes("data:model/gltf-binary;base64,"));
  assert.ok(oatZipFiles["README.txt"]);
  await click("Đóng");

  // Verify legacy #explore hash opens unified page cleanly
  await p.goto(root + "/#explore");
  await p.locator(".ai-chat-box textarea").waitFor();

  // 2. Add a custom HTML/CSS template via Thiết kế website -> "+ Thêm mẫu mới"
  await click("Thiết kế website");
  await p.getByRole("heading", { name: "Thiết kế website", exact: true }).waitFor();
  const productTab = p.getByRole("tab", { name: /^Sản phẩm/ });
  await productTab.click();
  assert.equal(await productTab.getAttribute("aria-selected"), "true");
  await p.getByRole("button", { name: "Mở Oat & Ember — Pour in Spirals" }).waitFor();
  assert.equal(await p.locator(".designs-view .motion-card").count(), 1);
  await p.waitForTimeout(220);
  await p.screenshot({ path: ".tmp/designs-oat-classified.png" });
  await p.getByRole("tab", { name: /^Tất cả/ }).click();

  await p.getByRole("button", { name: /Thêm mẫu mới/i }).click();
  await p.getByRole("heading", { name: /Thêm mẫu mới vào kho Forma/i }).waitFor();
  await p.getByLabel("Tên mẫu *").fill("Studio Ánh Sáng");
  await p.getByRole("button", { name: /Chèn khung HTML cơ bản/i }).click();
  await p.getByRole("button", { name: "Lưu vào kho mẫu", exact: true }).click();

  // Verify new HTML template appears alongside Oat & Ember in Home gallery
  await click("Khám phá");
  await p.getByRole("button", { name: "Mở Studio Ánh Sáng" }).waitFor();
  assert.equal(await p.locator(".motion-card").count(), 2);
  await p.screenshot({ path: ".tmp/home-with-html-template.png" });

  // Bookmark HTML template, open preview modal, toggle mobile & download standalone ZIP
  await p.getByRole("button", { name: "Lưu mẫu Studio Ánh Sáng" }).first().click();
  await p.getByRole("button", { name: "Mở Studio Ánh Sáng" }).first().click();
  await p.locator(".html-preview-iframe").waitFor();
  await click("Xem điện thoại");
  const htmlDlPromise = p.waitForEvent("download");
  await p.getByRole("button", { name: /Tải gói ZIP/i }).click();
  const htmlFiles = unzipSync(fs.readFileSync(await (await htmlDlPromise).path()));
  const exportedCustomHtml = strFromU8(htmlFiles["index.html"]);
  assert.ok(exportedCustomHtml.includes("FORMA TEMPLATE"));
  assert.ok(htmlFiles["README.txt"]);
  await click("Đóng");

  // 3. Create blank wireframe project from AI Chat Box -> edit -> apply preset -> publish as wireframe -> export ZIP
  await p.locator(".ai-chat-box textarea").fill("Studio Kiến Trúc Tối Giản");
  await p.locator(".chat-send-btn").click();
  await p.locator(".canvas .wire").first().waitFor();
  await p.screenshot({ path: ".tmp/editor-wireframe.png" });

  await p.locator(".canvas .title").first().click();
  await p.getByLabel("Nội dung", { exact: true }).fill("STUDIO FORMA");
  await click("Khóa khối");
  await p.getByRole("button", { name: /Duyệt & chọn phong cách/i }).click();
  await p.getByRole("button", { name: "Sáng Editorial" }).click();
  assert.equal(await p.locator(".canvas .title").first().innerText(), "STUDIO FORMA");
  await click("Mở khóa");
  await click("Lưu khối");

  // Publish current page into Thiết kế website catalog as a Forma-block Wireframe
  await p.locator('[title="Lưu vào kho Thiết kế website"]').click();
  await p.getByRole("heading", { name: "Lưu trang này làm mẫu" }).waitFor();
  await p.getByRole("button", { name: "Khung sườn mẫu", exact: true }).click();
  await p.getByLabel("Tên mẫu *").fill("Khung Studio Kiến Trúc");
  await p.getByRole("button", { name: "Lưu vào kho mẫu", exact: true }).click();

  await p.locator('[title="Lưu dự án"]').click();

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
    assert.ok(html.includes("STUDIO FORMA") && files["style.css"]);
    fs.mkdirSync(".tmp/export", { recursive: true });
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
          getComputedStyle(document.querySelector(".scene")).position ===
          "relative",
      ),
    );
    await filePage.close();
  }
  await click("Đóng");
  await click("Quay lại");

  // 4. Projects page renders cleanly without built-in templates
  await p.locator(".project-card").first().waitFor();
  assert.equal(await p.locator(".project-card").count(), 1);
  await p.screenshot({ path: ".tmp/projects-clean.png" });

  // 5. "Thiết kế website" page: verify Oat & Ember + custom HTML template + published Forma wireframe
  await click("Thiết kế website");
  await p.getByRole("heading", { name: "Thiết kế website", exact: true }).waitFor();
  await p.getByRole("button", { name: "Mở Studio Ánh Sáng" }).waitFor();
  await p.getByRole("button", { name: "Mở Oat & Ember — Pour in Spirals" }).waitFor();
  assert.equal(await p.locator(".designs-view .motion-card").count(), 2);
  await p.screenshot({ path: ".tmp/designs-user-templates.png" });

  // Switch to Khung sườn mẫu -> verify published wireframe
  await p.getByRole("tab", { name: /Khung sườn mẫu/ }).click();
  await p.getByRole("button", { name: "Mở Khung Studio Kiến Trúc" }).waitFor();
  assert.equal(await p.locator(".wireframe-grid .wire-card").count(), 12);
  await p.screenshot({ path: ".tmp/designs-user-wireframes.png" });
  for (const letter of ["A", "C", "B"]) {
    await click("Mở 003" + letter + " · Quản lý đơn hàng");
    const frame = p.frameLocator(".html-preview-iframe");
    await frame.locator('#late[aria-pressed="false"]').press("Enter");
    await frame.locator('#late[aria-pressed="true"]').waitFor();
    assert.equal(await frame.locator("tbody tr:visible").count(), 2);
    await frame.getByRole("button", { name: "Xem đơn 1078" }).press("Enter");
    await frame.locator("[data-detail='1078'] textarea").fill("Đã gọi");
    await frame.locator(".save:visible").click();
    await frame.getByText("Đã lưu trong bản xem thử.").waitFor();
    await frame.locator("#close").click();
    assert.equal(await frame.locator("#status").inputValue(), "0");
    await click("Đóng");
  }
  for (const label of ["002A · Toàn cảnh", "002B · Mục lục công trình", "002C · Tạp chí kiến trúc", "002D · Toàn cảnh tương tác", "A · Sát bố cục clip", "B · Dự án trước", "C · Chân dung tạp chí", "D · Chân dung & dự án"]) {
    await click("Mở " + label);
    const frame = p.frameLocator(".html-preview-iframe");
    if (label.startsWith("002B") || label.startsWith("002D")) {
      if (label.startsWith("002D")) {
        await frame.locator(".feature a").press("Enter");
        await frame.getByRole("heading", { name: "Hiên dưới tán cây" }).waitFor();
      }
      await frame.locator("fieldset label").last().click();
      await frame.getByRole("heading", { name: "Vườn trên mái" }).waitFor();
    } else if (label.startsWith("002")) {
      await frame.locator("article summary").first().press("Enter");
      await frame.locator("article details[open] p").waitFor();
    }
    await frame.locator('nav a').last().press("Enter");
    const contact = frame.locator("#contact");
    const deadline = Date.now() + 5000;
    while (await contact.evaluate(el => el.getBoundingClientRect().top >= innerHeight)) {
      assert.ok(Date.now() < deadline, label + " contact not visible");
      await p.waitForTimeout(100);
    }
    await click("Đóng");
  }

  // Hover card to reveal quick overlay and open wireframe from catalog into Editor
  await p.locator(".wireframe-grid .wire-card").first().hover();
  await p.getByRole("button", { name: "Lấy khung", exact: true }).first().click();
  await p.locator(".canvas .wire").first().waitFor();
  assert.equal(await p.locator(".canvas .scene").count(), 3);
  await click("Quay lại");

  // 6. Saved view opens user HTML template cleanly
  await click("Đã lưu");
  await p.getByRole("button", { name: "Mở Studio Ánh Sáng" }).first().click();
  await p.locator(".html-preview-iframe").waitFor();
  await click("Đóng");

  // 7. "Hiệu ứng website": 16 categories, zero 63 legacy built-in effects, only user-requested mood switch + add custom HTML/CSS effect
  await click("Hiệu ứng website");
  await p.getByRole("heading", { name: "Hiệu ứng website", exact: true }).waitFor();
  assert.equal(await p.locator('.effects-cat-bar [role="tab"]').count(), 17);
  assert.equal(
    await p.locator(".comp-tile").count(),
    1,
    "Should start with only the 1 user-requested effect (63 legacy built-in effects removed)",
  );
  await p.getByRole("heading", { name: "Công tắc Sáng · Hoàng hôn · Đêm" }).waitFor();

  // Interactive test on Công tắc Sáng · Hoàng hôn · Đêm (mouse + keyboard ArrowLeft)
  const moodTile = p.locator(".comp-tile.is-selected .w-mood-stage");
  assert.equal(await moodTile.getAttribute("data-mood"), "night");
  await moodTile.getByRole("radio", { name: "Chế độ Hoàng hôn" }).click();
  assert.equal(await moodTile.getAttribute("data-mood"), "dusk");
  await p.waitForTimeout(260);
  await p.screenshot({ path: ".tmp/effects-clean-dusk.png" });
  await moodTile.getByRole("radio", { name: "Chế độ Sáng" }).click();
  assert.equal(await moodTile.getAttribute("data-mood"), "day");
  await moodTile.getByRole("radio", { name: "Chế độ Sáng" }).press("ArrowLeft");
  assert.equal(await moodTile.getAttribute("data-mood"), "night");

  // Click empty category "Nút" -> verify empty state + add custom effect directly via modal
  await p.getByRole("tab", { name: /^Nút/ }).click();
  await p.getByRole("heading", { name: /Chưa có hiệu ứng nào trong nhóm/i }).waitFor();
  await p.getByRole("button", { name: /Thêm hiệu ứng vào nhóm này/i }).click();
  await p.getByRole("heading", { name: "Thêm hiệu ứng website mới" }).waitFor();
  await p.getByLabel("Tên hiệu ứng *").fill("Nút ánh sáng trượt");
  await p.getByRole("button", { name: /Chèn khung hiệu ứng cơ bản/i }).click();
  await p.getByRole("button", { name: "Lưu hiệu ứng vào kho", exact: true }).click();

  // Verify custom effect appears in "Nút" with live sandboxed preview, and "Tất cả" shows 2 effects
  await p.getByRole("button", { name: "Nút ánh sáng trượt", exact: true }).waitFor();
  await p.locator(".comp-tile .custom-fx-iframe").first().waitFor();
  await p.screenshot({ path: ".tmp/effects-custom-added.png" });
  await p.getByRole("tab", { name: /^Tất cả/ }).click();
  assert.equal(await p.locator(".comp-tile").count(), 2);

  // 8. Responsive 0-overflow check across 1440, 1024, 768, 390, 375px + reduced motion
  for (const [vw, vh] of [
    [1440, 940],
    [1024, 768],
    [768, 900],
    [390, 844],
    [375, 812],
  ]) {
    await p.setViewportSize({ width: vw, height: vh });
    for (const target of ["home", "designs", "effects", "projects", "saved"]) {
      await p.goto(`${root}/#${target}`);
      await p.waitForTimeout(160);
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(sw <= vw, `Horizontal overflow at ${vw}px on #${target}: ${sw}`);
      if (vw === 375 && target === "designs") {
        await p.screenshot({ path: ".tmp/designs-mobile-375.png" });
      }
    }
  }

  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto(`${root}/#effects`);
  await p.waitForTimeout(150);

  assert.deepEqual(errors, []);
  console.log(
    "Browser smoke passed (clean slate + HTML/blocks custom templates + Editor publish + 16 Website Effects + 5 viewports)",
  );
} finally {
  await b.close();
}
