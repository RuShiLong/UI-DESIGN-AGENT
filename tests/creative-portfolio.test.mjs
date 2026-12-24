import test from "node:test";
import assert from "node:assert/strict";
import { fitIntent, preference } from "../training/portfolio-intent.mjs";
import { compose, creativePortfolio } from "../training/creative-portfolio.mjs";
import { wireframe } from "../training/showcase.mjs";
import { variants } from "../training/variants.mjs";

const profile = fitIntent([
  {
    id: "P07",
    choices: { layout: "P07-1", projects: "P07-1", typography: "P07-1" },
  },
  { id: "P02", choices: { layout: "P02-0" } },
  { id: "P08", choices: { projects: "P08-1" } },
]);
const demo = {
  goal: "commission",
  reason: "Người đặt đàn muốn xem tác phẩm trước.",
  name: "Mộc",
  role: "Nghệ nhân",
  bio: "Đàn thủ công",
  cta: "Đặt đàn",
  asset: "Nhạc cụ",
  more: "Chất liệu",
  portrait: false,
  badges: [],
  skills: [],
  services: [],
  work: [["Bình minh", "Đàn bầu", "Khung nhẹ", "Tre"]],
  sections: [
    ["work", "Tác phẩm", []],
    ["steps", "Cách đặt", [["Thử âm", "Chọn tiếng đàn"]]],
    ["intro", "Tôi", []],
  ],
  choice: { typography: 0 },
};
test("learns canonical preferences per visitor goal and ignores incompatible earlier layouts", () => {
  assert.equal(
    profile.counts.all.layout.reduce((a, b) => a + b),
    1,
  );
  assert.equal(
    preference(profile, "commission", "projects"),
    variants("P07")[1].projects,
  );
  assert.equal(
    preference(profile, "hire", "projects"),
    variants("P08")[1].projects,
  );
  assert.equal(
    preference(profile, "hire", "typography"),
    variants("P07")[1].typography,
  );
});
test("novel page preserves order, exclusions, user overrides and escaped content", () => {
  const p = compose(demo, profile);
  assert.equal(p.choice.typography, 0);
  assert.deepEqual(p.learned, ["layout", "projects"]);
  p.brief.sections[1][2][0][1] = "</div><img src=x>";
  const html = wireframe(p.brief, {
    ...p.choice,
    reference: { navigation: "", portrait: "", figure: "NO_PERSON" },
  });
  assert(!html.includes("NO_PERSON"));
  assert(!html.includes("<img"));
  assert(html.indexOf('id="work"') < html.indexOf('class="chapter steps"'));
  assert(html.indexOf('class="chapter steps"') < html.indexOf('id="intro"'));
  for (const bad of [
    null,
    {
      ...demo,
      sections: [
        ["work", "A", []],
        ["intro", "B", []],
        ["script", "X", []],
      ],
    },
    { ...demo, work: [] },
    { ...demo, choice: { layout: 7 } },
  ])
    assert.throws(() => compose(bad, profile), { status: 422 });
});
test("creative request stays within a shared reservation and never includes training votes", async () => {
  let spent = 0,
    calls = 0;
  const store = {
    async reserveTokens(id, n, limit) {
      assert.equal(id, 0);
      if (spent + n > limit) return false;
      spent += n;
      return true;
    },
    async adjustTokens(id, delta) {
      spent += delta;
    },
  };
  const args = {
    store,
    profile,
    prompt: "Hãy giúp tôi kể chuyện nghề",
    limit: 20000,
    call: async (key, msg, images) => {
      calls++;
      assert(msg.includes("kể chuyện nghề"));
      assert(!msg.includes("P07"));
      assert.deepEqual(images, []);
      return { plan: demo, tokens: 321 };
    },
  };
  const results = await Promise.allSettled([
    creativePortfolio(args),
    creativePortfolio(args),
  ]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.equal(calls, 1);
  assert.equal(spent, 321);
  await assert.rejects(
    creativePortfolio({
      ...args,
      call: async () => ({ plan: null, tokens: 99 }),
    }),
    { status: 422 },
  );
  assert.equal(spent, 420);
  await assert.rejects(
    creativePortfolio({
      ...args,
      call: async () => {
        throw new Error();
      },
    }),
    { status: 503 },
  );
  assert(spent > 10000);
});
test("rich monochrome portfolio supports A-D sections, light/paper surfaces, EN chrome and safe placeholder logos", () => {
  const rich = compose(
    {
      lang: "vi",
      goal: "hire",
      reason: "Bố cục sáng đơn giản cho sinh viên.",
      eyebrow: "SINH VIÊN · [NGÀNH HỌC]",
      logo: "Portfolio",
      name: "[Họ và tên]",
      role: "Sinh viên [Ngành học]",
      bio: "[Mô tả ngắn về bản thân]",
      cta: "Liên hệ",
      cta2: "Xem dự án",
      portrait: true,
      badges: ["[Ngành học]", "[Năm học]"],
      stats: [
        ["[Số dự án]", "Dự án"],
        ["[Năm học]", "Năm học"],
      ],
      links: ["Email", "GitHub"],
      asset: "ẢNH DỰ ÁN",
      more: "Chi tiết",
      work: [
        ["[Dự án 1]", "[Vai trò]", "[Mô tả ngắn]", "[Công cụ]"],
        ["[Dự án 2]", "[Vai trò]", "[Mô tả ngắn]", "[Công cụ]"],
        ["[Dự án 3]", "[Vai trò]", "[Mô tả ngắn]", "[Công cụ]"],
      ],
      sections: [
        ["intro", "Giới thiệu", []],
        [
          "about",
          "Về tôi",
          [
            ["⌖ Trường", "[Tên trường]"],
            ["✉ Email", "[Email]"],
          ],
        ],
        ["timeline", "Học vấn", [["[2023–2027]", "[Mô tả]", "[Tên trường]"]]],
        ["skills", "Kỹ năng", [["[Kỹ năng 1]", "[Nhóm]"]]],
        ["work", "Dự án & Hoạt động", []],
        ["contact", "Liên hệ", [["✉ Email", "[Email]"]]],
      ],
      choice: { surface: 1, layout: 0, projects: 1, typography: 2 },
    },
    profile,
  );
  assert.equal(rich.choice.surface, 1);
  const html = wireframe(rich.brief, {
    ...rich.choice,
    reference: {
      navigation: "",
      portrait: "",
      figure: "<figure><figcaption>ẢNH CHÂN DUNG</figcaption></figure>",
    },
  });
  assert.ok(
    !html.includes("tên]."),
    "Placeholder name must not split into broken logo",
  );
  assert.ok(html.includes(">Portfolio.</a>"));
  assert.ok(html.includes("<em>[Họ và tên]</em>"));
  assert.ok(html.includes('class="chapter about-grid"'));
  assert.ok(html.includes('class="chapter skills-sec"'));
  assert.ok(html.includes('class="chapter contact-grid"'));
  assert.ok(html.includes('class="stats"'));
  assert.throws(
    () => compose({ ...demo, choice: { surface: 5 } }, profile),
    { status: 422 },
  );
});
