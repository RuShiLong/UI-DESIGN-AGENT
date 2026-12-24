import { USER_TEMPLATES } from "./userTemplates.js";

export const BLOCK_EFFECTS = [
  "none",
  "fade",
  "rise",
  "zoom",
  "slide-left",
  "slide-right",
  "image-reveal",
  "text-reveal",
  "stagger",
];

export const BUTTON_EFFECTS = [
  "none",
  "arrow-slide",
  "bg-fill",
  "glow-border",
  "ripple",
  "text-slide",
  "border-draw",
  "fill-sweep",
  "icon-rotate",
  "press-depth",
];

export const TEXT_LINK_EFFECTS = [
  "none",
  "underline-slide",
  "text-highlight",
  "link-shift",
  "text-fade-up",
];

// Cấu hình giao diện trung tính mặc định khi kho mẫu chưa có dữ liệu sẵn
export const DEFAULT_LOOK = {
  id: 0,
  name: "Khung cơ bản",
  cat: "Tùy chỉnh",
  img: null,
  brand: "FORMA",
  title: "Tiêu đề website của bạn",
  subtitle: "Mô tả ngắn gọn giá trị cốt lõi và hành động chính.",
  button: "Bắt đầu ↗",
  color: "#ffffff",
  accent: "#f4f4f6",
  layout: "left",
  effect: "fade",
  font: "sans",
};

// Bộ bảng màu & phông chữ trung tính dùng trong Editor khi kho mẫu đang trống
export const STYLE_PRESETS = [
  {
    id: "graphite",
    name: "Tối Graphite",
    color: "#ffffff",
    accent: "#f4f4f6",
    font: "sans",
    effect: "fade",
    layout: "left",
  },
  {
    id: "editorial-light",
    name: "Sáng Editorial",
    color: "#171717",
    accent: "#171717",
    font: "serif",
    effect: "rise",
    layout: "serif",
  },
  {
    id: "warm-studio",
    name: "Ấm Studio",
    color: "#ffffff",
    accent: "#e5caae",
    font: "sans",
    effect: "rise",
    layout: "center",
  },
  {
    id: "clean-product",
    name: "Sản phẩm 2 cột",
    color: "#171717",
    accent: "#171717",
    font: "sans",
    effect: "zoom",
    layout: "product",
  },
];

// Kho mẫu tích hợp trong repo mặc định trống — nạp từ src/userTemplates.js
export const templates = USER_TEMPLATES;

export const uid = () => crypto.randomUUID();

export function getLook(source, list = templates) {
  if (source && typeof source === "object") {
    return { ...DEFAULT_LOOK, ...source };
  }
  if (typeof source === "number" && list[source]) {
    return { ...DEFAULT_LOOK, ...list[source] };
  }
  return DEFAULT_LOOK;
}

export function suggest(s, list = templates) {
  if (!s || !list.length) return -1;
  const q = s.trim().toLowerCase();
  if (!q) return -1;
  const words = q.split(/\s+/).filter((w) => w.length > 1);
  let bestIdx = -1;
  let bestScore = 0;
  list.forEach((t, idx) => {
    const hay = [
      t.name,
      t.cat,
      t.topicId,
      t.topic?.label,
      t.topic?.shortLabel,
      t.styleTag,
      t.title,
      t.subtitle,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    let score = 0;
    for (const w of words) {
      if (hay.includes(w)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

export const validHex = (x) =>
  typeof x === "string" && /^#[a-f\d]{6}$/i.test(x);

export const txt = (s, d) =>
  typeof s === "string" && s.trim() ? s.trim().slice(0, 240) : d;

export function clampNum(v, min, max) {
  return typeof v === "number" && Number.isFinite(v)
    ? Math.min(max, Math.max(min, v))
    : undefined;
}

export function skin(source, p) {
  const t = getLook(source);
  const out = {
    color: validHex(p?.color) ? p.color : t.color,
    accent: validHex(p?.accent) ? p.accent : t.accent,
    effect: BLOCK_EFFECTS.includes(p?.effect) ? p.effect : t.effect,
    font: ["serif", "sans"].includes(p?.font) ? p.font : t.font,
  };
  const speed = clampNum(p?.effectSpeed, 0.35, 2.5);
  const intensity = clampNum(p?.effectIntensity, 0.5, 2.0);
  if (speed !== undefined) out.effectSpeed = speed;
  if (intensity !== undefined) out.effectIntensity = intensity;
  return out;
}

export function element(type, text, x, y, w, size, extra = {}) {
  return { id: uid(), type, text, x, y, w, size, ...extra };
}

export function makeProject(
  source = null,
  brief = "",
  frame = false,
  plan = {},
  photos = [],
) {
  // Nếu source là mẫu người dùng có sẵn mảng blocks (format: "blocks"), nhân bản sạch
  if (
    source &&
    typeof source === "object" &&
    Array.isArray(source.blocks) &&
    source.blocks.length > 0
  ) {
    const clonedBlocks = structuredClone(source.blocks).map((blk, idx) => ({
      ...blk,
      id: uid(),
      photo: photos[idx] || blk.photo || null,
      elements: (blk.elements || []).map((el) => ({ ...el, id: uid() })),
    }));
    if (brief && clonedBlocks[0]) {
      const cleanTitle = txt(
        plan?.title,
        brief
          .replace(
            /^(tạo|làm|thiết kế)?\s*(một )?(website|trang web|trang giới thiệu|landing page)\s*(cho )?/i,
            "",
          )
          .slice(0, 55) || brief.slice(0, 50),
      );
      const tNode = clonedBlocks[0].elements.find((e) => e.type === "title");
      if (tNode) tNode.text = cleanTitle;
      const sNode = clonedBlocks[0].elements.find((e) => e.type === "text");
      if (sNode && plan?.subtitle) sNode.text = txt(plan.subtitle, sNode.text);
      const bNode = clonedBlocks[0].elements.find((e) => e.type === "brand");
      if (bNode && plan?.brand) bNode.text = txt(plan.brand, bNode.text);
    }
    return {
      kind: "project",
      id: uid(),
      name: brief ? txt(plan?.title, brief.slice(0, 55)) : source.name,
      theme: 0,
      brief,
      frame,
      blocks: clonedBlocks,
    };
  }

  const t = getLook(source);
  const mid = t.layout === "center";
  const prod = t.layout === "product";
  const light = prod || t.layout === "serif";
  const title = txt(
    plan?.title,
    brief
      ? brief
          .replace(
            /^(tạo|làm|thiết kế)?\s*(một )?(website|trang web|trang giới thiệu|landing page)\s*(cho )?/i,
            "",
          )
          .slice(0, 55) || brief.slice(0, 50)
      : t.title,
  );
  const x = mid ? 5 : 6;
  const w = mid ? 90 : light ? 47 : frame ? 48 : 78;
  const sz = Math.min(
    mid ? 12 : prod ? 10 : frame ? 5.6 : 7.5,
    (w * 1.5) / Math.min(Math.max(title.length, 4), 14),
  );
  const brand = txt(
    plan?.brand,
    brief ? title.split(" ").slice(0, 3).join(" ") : t.brand,
  );
  const basePhoto = photos[0] || t.coverPhoto || (t.img ? "/" + t.img + ".jpg" : null);
  const hero = {
    id: uid(),
    name: "Đầu trang",
    photo: basePhoto,
    look: 0,
    layout: t.layout || "left",
    style: skin(t),
    elements: [
      element("brand", brand, 5, 5, 40, 2.5),
      element(
        "link",
        brief ? "Giới thiệu      Liên hệ ↗" : "Giới thiệu      Dịch vụ      Liên hệ ↗",
        50,
        6,
        45,
        1.5,
        { align: "right", url: "#more" },
      ),
      element(
        "title",
        title,
        x,
        mid ? 29 : frame ? 22 : 31,
        w,
        Math.max(
          2.6,
          Math.min(
            sz,
            title.length > 30 ? (frame ? 3.8 : 4.4) : title.length > 16 ? (frame ? 4.8 : 5.8) : sz,
          ),
        ),
        { align: mid ? "center" : "left" },
      ),
      element(
        "text",
        txt(
          plan?.subtitle,
          brief
            ? "Khám phá câu chuyện và những điều làm nên " + brand + "."
            : t.subtitle,
        ),
        x,
        frame ? 54 : 60,
        w,
        1.9,
        { align: mid ? "center" : "left" },
      ),
      element(
        "button",
        txt(plan?.button, brief ? "Khám phá ↗" : t.button),
        mid ? 39 : x,
        frame ? 76 : 77,
        frame ? 28 : 24,
        1.65,
        { url: "#more" },
      ),
    ],
  };
  const sections =
    Array.isArray(plan?.sections) && plan.sections.length
      ? plan.sections.slice(0, 4)
      : [
          {
            title: brief ? "Về " + brand : "Giới thiệu",
            subtitle: brief || "Mô tả điểm nổi bật và nội dung chính của khối này.",
          },
          {
            title: "Liên hệ",
            subtitle: "Để lại thông tin hoặc kết nối trực tiếp với chúng tôi.",
          },
        ];
  const blocks = [
    hero,
    ...sections.map((s, j) =>
      section(
        txt(s?.title, "Giới thiệu"),
        txt(s?.subtitle, brief || "Nội dung có thể chỉnh sửa trực tiếp."),
        photos[j + 1] || null,
        t,
      ),
    ),
  ];
  return {
    kind: "project",
    id: uid(),
    name: brief ? title : t.name,
    theme: 0,
    brief,
    frame,
    blocks,
  };
}

export function section(title, body, photo, source = null) {
  const t = getLook(source);
  return {
    id: uid(),
    name: title.slice(0, 25),
    style: skin(t),
    look: 0,
    layout: t.layout || "left",
    photo: photo || null,
    plain: true,
    elements: [
      element("title", title, 6, 21, photo ? 44 : 88, 4.5),
      element("text", body, 6, 53, photo ? 42 : 85, 2.1),
    ],
  };
}

export function makeWireframeProject(
  blueprint,
  brief = "",
  plan = {},
  photos = [],
) {
  return makeProject(blueprint, brief, true, plan, photos);
}

export function applySkin(p, source, style) {
  const look = getLook(source);
  const nextStyle = skin(look, style);
  return {
    ...p,
    theme: 0,
    frame: false,
    blocks: p.blocks.map((b) =>
      b.locked
        ? b
        : {
            ...b,
            layout: look.layout || b.layout || "left",
            style: nextStyle,
          },
    ),
  };
}

export function applyBlockEffect(
  project,
  targetBlockIds,
  effect,
  speed = 1,
  intensity = 1,
) {
  if (!BLOCK_EFFECTS.includes(effect)) return project;
  const targets = new Set(targetBlockIds);
  const safeSpeed = clampNum(speed, 0.35, 2.5) ?? 1;
  const safeIntensity = clampNum(intensity, 0.5, 2.0) ?? 1;
  return {
    ...project,
    blocks: project.blocks.map((b) => {
      if (b.locked || !targets.has(b.id)) return b;
      return {
        ...b,
        style: {
          ...b.style,
          effect,
          effectSpeed: safeSpeed,
          effectIntensity: safeIntensity,
        },
      };
    }),
  };
}

export function applyButtonEffect(
  project,
  blockId,
  elementId,
  btnEffect,
  btnEffectSpeed = 1,
) {
  if (!BUTTON_EFFECTS.includes(btnEffect)) return project;
  const safeSpeed = clampNum(btnEffectSpeed, 0.35, 2.5) ?? 1;
  return {
    ...project,
    blocks: project.blocks.map((b) => {
      if (b.locked || b.id !== blockId) return b;
      return {
        ...b,
        elements: b.elements.map((el) => {
          if (el.id !== elementId || el.type !== "button") return el;
          return {
            ...el,
            btnEffect,
            btnEffectSpeed: safeSpeed,
          };
        }),
      };
    }),
  };
}

export function applyElementEffect(
  project,
  blockId,
  elementId,
  elEffect,
  elEffectSpeed = 1,
) {
  if (!TEXT_LINK_EFFECTS.includes(elEffect)) return project;
  const safeSpeed = clampNum(elEffectSpeed, 0.35, 2.5) ?? 1;
  return {
    ...project,
    blocks: project.blocks.map((b) => {
      if (b.locked || b.id !== blockId) return b;
      return {
        ...b,
        elements: b.elements.map((el) => {
          if (
            el.id !== elementId ||
            !["link", "title", "text"].includes(el.type)
          )
            return el;
          return {
            ...el,
            elEffect,
            elEffectSpeed: safeSpeed,
          };
        }),
      };
    }),
  };
}

export function ink(c) {
  if (typeof c !== "string" || !c.startsWith("#") || c.length < 7)
    return "#ffffff";
  return parseInt(c.slice(1, 3), 16) * 0.299 +
    parseInt(c.slice(3, 5), 16) * 0.587 +
    parseInt(c.slice(5, 7), 16) * 0.114 >
    145
    ? "#111"
    : "#ffffff";
}
