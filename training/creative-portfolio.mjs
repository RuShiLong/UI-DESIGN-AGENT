import { readFile } from "node:fs/promises";
import { nhubAgent } from "../agent.mjs";
import { regions, goals, preference } from "./portfolio-intent.mjs";
import { PORTFOLIO_INSTRUCTION } from "./portfolio-patterns.mjs";

const ALLOWED_SECTIONS = [
  "intro",
  "about",
  "work",
  "cards",
  "skills",
  "timeline",
  "steps",
  "split",
  "faq",
  "note",
  "contact",
];

function requirePlan(ok) {
  if (!ok)
    throw Object.assign(
      Error(
        "AI trả về cấu trúc chưa hợp lệ. Chưa tạo dự án và không tự gọi lại.",
      ),
      { status: 422 },
    );
}
function text(value, max = 180) {
  requirePlan(typeof value === "string" && value.trim() && value.length <= max);
  return value.trim();
}
function optText(value, max = 180) {
  if (value == null || value === "") return "";
  requirePlan(typeof value === "string" && value.length <= max);
  return value.trim();
}
function list(value, min, max, parse) {
  requirePlan(
    Array.isArray(value) && value.length >= min && value.length <= max,
  );
  return value.map((v) => parse(v));
}
function optList(value, max, parse) {
  if (value == null) return [];
  requirePlan(Array.isArray(value));
  return value.slice(0, max).map((v) => parse(v));
}
export function compose(plan, profile) {
  requirePlan(goals.includes(plan?.goal) && typeof plan.portrait === "boolean");
  const sections = list(plan.sections, 2, 8, (row) => {
    requirePlan(Array.isArray(row));
    const [kind, title, items] = row;
    requirePlan(ALLOWED_SECTIONS.includes(kind));
    return [
      kind,
      text(title, 100),
      ["intro", "work"].includes(kind)
        ? []
        : list(items, 1, 8, (entry) => {
            requirePlan(
              Array.isArray(entry) && entry.length >= 2 && entry.length <= 3,
            );
            const [a, b, c] = entry;
            return c != null && String(c).trim()
              ? [text(a, 160), optText(b, 360), text(c, 140)]
              : [text(a, 160), optText(b, 360)];
          }),
    ];
  });
  for (const key of ["intro", "work"])
    requirePlan(sections.filter((r) => r[0] === key).length === 1);
  const lang = plan.lang === "en" ? "en" : "vi";
  const brief = {
    id: "creative",
    lang,
    sections,
    portrait: plan.portrait,
    name: text(plan.name, 90),
    logo: optText(plan.logo, 48),
    eyebrow: optText(plan.eyebrow, 120),
    role: text(plan.role, 90),
    bio: text(plan.bio, 400),
    cta: text(plan.cta, 80),
    cta2: optText(plan.cta2, 80),
    contactNote: optText(plan.contactNote, 280),
    asset: optText(plan.asset, 64) || (lang === "en" ? "PROJECT" : "ẢNH DỰ ÁN"),
    more: optText(plan.more, 80) || (lang === "en" ? "Details" : "Chi tiết"),
    badges: optList(plan.badges, 2, (x) => text(x, 70)),
    stats: optList(plan.stats, 4, (pair) => {
      requirePlan(Array.isArray(pair) && pair.length === 2);
      return [text(pair[0], 48), text(pair[1], 80)];
    }),
    links: optList(plan.links, 6, (x) =>
      text(Array.isArray(x) ? x[0] : x, 64),
    ),
    skills: optList(plan.skills, 10, (x) => text(x, 100)),
    services: optList(plan.services, 8, (x) => text(x, 100)),
    work: list(plan.work, 1, 8, (row) => {
      requirePlan(Array.isArray(row) && row.length >= 3 && row.length <= 4);
      return [
        text(row[0], 140),
        text(row[1], 140),
        text(row[2], 480),
        row[3] != null ? optText(row[3], 480) : "",
      ];
    }),
  };
  const validCodes = {
    layout: [0, 1, 2, 3],
    projects: [0, 1, 2, 3],
    typography: [0, 1, 2],
  };
  const choice = {},
    learned = [];
  for (const k of regions) {
    const explicit = plan.choice?.[k];
    requirePlan(explicit == null || validCodes[k].includes(explicit));
    const picked = preference(profile, plan.goal, k);
    if (explicit == null && picked !== null) learned.push(k);
    choice[k] = explicit ?? picked ?? 0;
  }
  const explicitSurface = plan.choice?.surface;
  requirePlan(explicitSurface == null || [0, 1, 2].includes(explicitSurface));
  choice.surface = explicitSurface ?? 0;
  return {
    brief,
    choice,
    learned,
    goal: plan.goal,
    reason: text(plan.reason, 450),
    count: profile.count,
  };
}
export async function creativePortfolio({
  prompt,
  store,
  key,
  limit,
  call = nhubAgent,
  profile,
}) {
  if (!profile)
    profile = JSON.parse(
      await readFile(
        new URL("../data/academy/portfolio/intent.json", import.meta.url),
        "utf8",
      ),
    );
  const message = PORTFOLIO_INSTRUCTION + "\n" + JSON.stringify(prompt);
  const hold = Buffer.byteLength(message) + 10240;
  // Local Portfolio uses one shared budget across guest sessions. No automatic retries.
  if (!(await store.reserveTokens(0, hold, limit)))
    throw Object.assign(Error("Không đủ hạn mức dự phòng cho Portfolio AI."), {
      status: 402,
    });
  let result;
  try {
    result = await call(key, message, [], 270000);
  } catch (error) {
    const reason =
      error.name === "TimeoutError"
        ? "NHUB chưa trả kết quả sau 270 giây."
        : error.status === 503
          ? error.message
          : "Mất kết nối với NHUB.";
    throw Object.assign(
      Error(
        reason +
          " Đã giữ lại hạn mức dự phòng. Mô tả vẫn còn, chưa tự gửi lại.",
      ),
      { status: 503 },
    );
  }
  const used = result.tokens ?? hold;
  await store.adjustTokens(0, used - hold);
  return {
    ...compose(result.plan, profile),
    usage: result.tokens,
    inputTokens: result.input ?? null,
    outputTokens: result.output ?? null,
    model: result.model ?? null,
    reserved: used,
  };
}
