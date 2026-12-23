import test from "node:test";
import assert from "node:assert/strict";
import { portfolioIntent } from "../src/portfolioIntent.js";
import { planPortfolio } from "../training/portfolio-project.mjs";
import { wireframe } from "../training/showcase.mjs";
import { variants } from "../training/variants.mjs";

const regions = ["layout", "projects", "typography"];
function generate(text, direction = 1) {
  const model = {
    version: 1,
    trainingIds: ["sample"],
    weights: Object.fromEntries(regions.map((k) => [k, { value: direction }])),
  };
  const features = [0, 1, 2].map((i) => ({
    id: "P11-" + i,
    ...Object.fromEntries(regions.map((k) => [k, { value: i }])),
  }));
  return planPortfolio(
    "Portfolio Frontend Developer, tên Minh An. " + text,
    model,
    features,
  );
}
test("Portfolio only handles personal prompts and follows measured rankings", () => {
  assert(portfolioIntent("Tạo PORTFOLIO"));
  assert(!portfolioIntent("Tạo cửa hàng thời trang"));
  assert.deepEqual(generate("").choice, variants("P11")[2]);
  assert.deepEqual(generate("", -1).choice, variants("P11")[0]);
  const result = generate("Ảnh trái, danh sách, serif nghiêng, 2 dự án");
  assert.deepEqual(result.choice, { layout: 1, projects: 2, typography: 2 });
  assert.equal(result.brief.work.length, 2);
  assert.deepEqual(result.learned, []);
});
test("Portfolio preserves safe text in standalone markup and work data", () => {
  const { brief, choice } = generate("Bio: A & B <b>test</b>");
  brief.work[0][0] = "</template><b>test</b>";
  const html = wireframe(brief, {
    ...choice,
    reference: { figure: "", navigation: "", portrait: "" },
  });
  assert(!html.includes("<b>test"));
  assert(html.includes("A &amp; B &lt;b&gt;"));
});
