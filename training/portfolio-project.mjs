import { readFile } from "node:fs/promises";
import { showcase, practice, fieldwork } from "./showcase.mjs";
import { recommend } from "./preferences.mjs";
import { combine } from "./variants.mjs";

const roles = [
  [/nhiếp ảnh|photograph|chụp ảnh/, "P07"],
  [/kiến trúc|architect/, "P09"],
  [/minh họa|illustrat|họa sĩ/, "P10"],
  [/lập trình|front[ -]?end|developer|kỹ sư phần mềm/, "P11"],
  [/âm thanh|sound design/, "P15"],
  [/đạo diễn|phim|filmmaker/, "P12"],
  [/thương hiệu|brand design|đồ họa|graphic design/, "P13"],
  [/nghiên cứu ux|ux research/, "P14"],
  [/designer|thiết kế sản phẩm|\bux\b|\bui\b/, "P08"],
];
const overrides = {
  layout: [/bên phải|ảnh phải/, /bên trái|ảnh trái/, /mục lục|giới thiệu gọn/],
  projects: [/lưới|hai cột|2 cột/, /nổi bật|dự án lớn/, /danh sách/],
  typography: [/sans|không chân/, /serif đứng|chữ đứng/, /nghiêng/],
};
export function planPortfolio(text, model, features) {
  const prompt = text.trim().normalize("NFC"),
    q = prompt.toLowerCase();
  const id = roles.find(([rule]) => rule.test(q))?.[1] || "P08";
  const brief = structuredClone(
    [...showcase, ...practice, ...fieldwork].find((x) => x.id === id),
  );
  const title =
    prompt.match(
      /(?:[Tt]ên(?: là)?|[Hh]ọ tên)\s*[:\-]?\s*([\p{Lu}][\p{L}]*(?:\s+[\p{Lu}][\p{L}]*){0,4})/u,
    )?.[1] ||
    prompt.match(
      /(?:cho|của)\s+([\p{Lu}][\p{L}]*(?:\s+[\p{Lu}][\p{L}]*){1,3})/u,
    )?.[1];
  if (title && !roles.some(([rule]) => rule.test(title.toLowerCase())))
    brief.name = title.slice(0, 70);
  if (id === "P08" && /ui\/ux|ux\/ui|ui designer|ux designer/.test(q))
    brief.role = "UI/UX Designer";
  if (!roles.some(([rule]) => rule.test(q))) {
    brief.role = "Portfolio cá nhân";
    brief.bio = "Một số dự án tôi đã thực hiện và cách tôi làm việc.";
  }
  const intro = prompt.match(/(?:giới thiệu|bio)\s*:\s*([^;\n]+)/i)?.[1];
  if (intro) brief.bio = intro.trim().slice(0, 220);
  const count = Number(q.match(/([1-4])\s*(?:dự án|projects?)/)?.[1]);
  if (count) brief.work = brief.work.slice(0, count);
  const ranking = recommend(
    model,
    features.filter((o) => o.id.startsWith(id + "-")),
    { purpose: "showcase" },
  );
  const choice = combine(
    id,
    Object.fromEntries(
      Object.entries(ranking).map(([key, x]) => [
        key,
        x.pick ? Number(x.pick.split("-").pop()) : 0,
      ]),
    ),
  );
  const learned = [];
  for (const [k, rules] of Object.entries(overrides)) {
    let index = rules.findIndex((r) => r.test(q));
    if (k === "typography" && index < 0 && /serif|có chân/.test(q)) index = 1;
    if (index >= 0) choice[k] = index;
    else if (ranking[k].pick) learned.push(k);
  }
  return { brief, choice, learned, count: model.trainingIds.length };
}
export async function generatePortfolio(prompt) {
  const [model, features] = await Promise.all(
    ["model", "features"].map(async (file) =>
      JSON.parse(
        await readFile(
          new URL(
            "../data/academy/portfolio/" + file + ".json",
            import.meta.url,
          ),
          "utf8",
        ),
      ),
    ),
  );
  return planPortfolio(prompt, model, features);
}
