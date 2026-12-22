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

export const templates = [
  [
    "Alpine",
    "Du lịch",
    10,
    "ALPINE",
    "ALPINE",
    "The mountains are calling.",
    "Explore journeys ↗",
    "#ffffff",
    "#ffffff",
    "center",
    "zoom",
  ],
  [
    "Pulse",
    "Sản phẩm",
    11,
    "pulse.",
    "PULSE",
    "Feel every beat.",
    "Shop now ↗",
    "#171108",
    "#171108",
    "product",
    "rise",
  ],
  [
    "Maison",
    "Nội thất",
    1,
    "maison",
    "Quiet Living",
    "Timeless objects for modern spaces.",
    "View collection ↗",
    "#2a251e",
    "#29251e",
    "serif",
    "fade",
  ],
  [
    "Studio Nord",
    "Nội thất",
    4,
    "NORD®",
    "The Art of Space",
    "Design for the way you live.",
    "Our work ↗",
    "#ffffff",
    "#e5caae",
    "center",
    "rise",
  ],
  [
    "Élan",
    "Thời trang",
    7,
    "ÉLAN",
    "ÉLAN",
    "PARIS   /   COLLECTION 26",
    "Explore ↗",
    "#ffffff",
    "#ffffff",
    "center",
    "fade",
  ],
  [
    "Atlas",
    "Du lịch",
    9,
    "Atlas®",
    "Into the Wild",
    "Discover a world beyond the road.",
    "Plan a trip ↗",
    "#ffffff",
    "#ec7947",
    "left",
    "zoom",
  ],
  [
    "Mộc",
    "Ẩm thực",
    5,
    "MỘC",
    "Cà phê Mộc",
    "Từ những mùa hạt chín trên cao nguyên.",
    "Khám phá ↗",
    "#ffffff",
    "#e9c6a3",
    "center",
    "fade",
  ],
  [
    "Studio 08",
    "Portfolio",
    8,
    "08 STUDIO",
    "Independent Studio",
    "Art direction and visual identities.",
    "Selected work ↗",
    "#ffffff",
    "#ebfa69",
    "left",
    "rise",
  ],
  [
    "Sonic",
    "Sản phẩm",
    3,
    "sonic",
    "Pure sound.",
    "Wireless audio for everyday life.",
    "View product ↗",
    "#171717",
    "#232323",
    "product",
    "zoom",
  ],
  [
    "Altitude",
    "Du lịch",
    6,
    "altitude",
    "Go further",
    "Guided hikes and intimate escapes.",
    "Explore ↗",
    "#ffffff",
    "#ffffff",
    "center",
    "rise",
  ],
  [
    "Via",
    "Thời trang",
    2,
    "Via.",
    "Via Milano",
    "New season essentials.",
    "Collection ↗",
    "#ffffff",
    "#ffffff",
    "left",
    "fade",
  ],
  [
    "Horizon",
    "Portfolio",
    0,
    "HORIZON",
    "Horizon",
    "Outdoor photography portfolio",
    "Discover ↗",
    "#ffffff",
    "#d7fcac",
    "center",
    "zoom",
  ],
].map(
  (
    [
      name,
      cat,
      img,
      brand,
      title,
      subtitle,
      button,
      color,
      accent,
      layout,
      effect,
    ],
    id,
  ) => ({
    id,
    name,
    cat,
    img,
    brand,
    title,
    subtitle,
    button,
    color,
    accent,
    layout,
    effect,
    font: layout === "serif" || id === 4 ? "serif" : "sans",
  }),
);
export const uid = () => crypto.randomUUID();
export function suggest(s) {
  return [
    /núi|travel|du lịch|tour|nghỉ|lưu trú|khách sạn/i,
    /tai nghe|nhạc|điện tử|công nghệ|sản phẩm|loa|đồng hồ|landing/i,
    /nội thất|ghế|gỗ|bán hàng|cửa hàng|shop/i,
    /studio|kiến trúc|doanh nghiệp|công ty|dịch vụ|tư vấn|agency/i,
    /thời trang|áo|quần|mỹ phẩm/i,
    /phượt|dã ngoại/i,
    /cà phê|cafe|ăn|coffee|bánh|nhà hàng|ẩm thực|f&b/i,
    /portfolio|cá nhân|cv|freelancer|nhiếp ảnh/i,
  ].findIndex((x) => x.test(s));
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
export function skin(t, p) {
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
  i,
  brief = "",
  frame = false,
  plan = {},
  photos = [],
) {
  const t = templates[i],
    mid = t.layout === "center",
    prod = t.layout === "product",
    light = prod || t.layout === "serif";
  let title = txt(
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
  const x = mid ? 5 : 6,
    w = mid ? 90 : light ? 47 : 78,
    sz = Math.min(
      mid ? 14 : prod ? 12 : 8,
      (w * 1.55) / Math.min(title.length, 14),
    );
  const brand = txt(
    plan?.brand,
    brief ? title.split(" ").slice(0, 3).join(" ") : t.brand,
  );
  const hero = {
    id: uid(),
    name: "Đầu trang",
    photo: photos[0] || "/" + t.img + ".jpg",
    look: i,
    style: skin(t),
    elements: [
      element("brand", brand, 5, 5, 32, 2.8),
      element(
        "link",
        brief ? "Giới thiệu      Liên hệ ↗" : "About      Contact ↗",
        59,
        6,
        36,
        1.55,
        { align: "right", url: "#more" },
      ),
      element(
        "title",
        title,
        x,
        mid ? 29 : 33,
        w,
        Math.max(
          2.6,
          Math.min(sz, title.length > 30 ? 4.6 : title.length > 16 ? 6 : sz),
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
        61,
        w,
        1.9,
        { align: mid ? "center" : "left" },
      ),
      element(
        "button",
        txt(plan?.button, brief ? "Khám phá ↗" : t.button),
        mid ? 39 : x,
        77,
        22,
        1.65,
        { url: "#more" },
      ),
    ],
  };
  let sections =
    Array.isArray(plan?.sections) && plan.sections.length
      ? plan.sections.slice(0, 4)
      : [
          {
            title: brief ? "Về " + brand : "About " + brand,
            subtitle: brief ? brief : t.subtitle,
          },
          {
            title: brief ? "Liên hệ" : "Get in touch",
            subtitle: brief
              ? "Hãy trò chuyện với chúng tôi."
              : "Start a conversation.",
          },
        ];
  const blocks = [
    hero,
    ...sections.map((s, j) =>
      section(
        txt(s?.title, "Giới thiệu"),
        txt(s?.subtitle, brief),
        photos[j + 1] || (!j ? hero.photo : null),
        i,
      ),
    ),
  ];
  return {
    kind: "project",
    id: uid(),
    name: brief ? title : t.name,
    theme: i,
    brief,
    frame,
    blocks,
  };
}
export function section(title, body, photo, i) {
  const t = templates[i];
  return {
    id: uid(),
    name: title.slice(0, 25),
    style: skin(t),
    look: i,
    photo,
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
  const themeIdx =
    typeof blueprint?.defaultTemplate === "number" &&
    templates[blueprint.defaultTemplate]
      ? blueprint.defaultTemplate
      : 1;
  const t = templates[themeIdx];
  const heroTitle = txt(
    plan?.title,
    brief
      ? brief
          .replace(
            /^(tạo|làm|thiết kế)?\s*(một )?(website|trang web|trang giới thiệu|landing page)\s*(cho )?/i,
            "",
          )
          .slice(0, 55) || brief.slice(0, 50)
      : blueprint.heroTitle,
  );
  const brand = txt(
    plan?.brand,
    brief ? heroTitle.split(" ").slice(0, 3).join(" ") : blueprint.brand,
  );
  const heroSub = txt(plan?.subtitle, blueprint.heroSubtitle);
  const heroCta = txt(plan?.button, blueprint.ctaLabel);
  const hero = {
    id: uid(),
    name: blueprint.heroBlockName || "Đầu trang",
    photo: photos[0] || "/" + t.img + ".jpg",
    look: themeIdx,
    style: skin(t),
    elements: [
      element("brand", brand, 5, 5, 34, 2.6),
      element("link", blueprint.navText || "Giới thiệu    Dịch vụ    Liên hệ ↗", 52, 6, 43, 1.45, {
        align: "right",
        url: "#more",
      }),
      element(
        "title",
        heroTitle,
        6,
        28,
        50,
        heroTitle.length > 28 ? 4.4 : 5.6,
        { align: "left" },
      ),
      element("text", heroSub, 6, 57, 48, 1.85, { align: "left" }),
      element("button", heroCta, 6, 76, 26, 1.6, { url: "#more" }),
    ],
  };
  const srcSections =
    Array.isArray(plan?.sections) && plan.sections.length
      ? plan.sections.slice(0, 4)
      : blueprint.sections || [];
  const blocks = [
    hero,
    ...srcSections.map((s, j) =>
      section(
        txt(s?.title, "Khối nội dung"),
        txt(s?.subtitle, brief || "Nội dung khung sườn có thể chỉnh sửa."),
        s?.hasPhoto === false ? null : photos[j + 1] || "/" + t.img + ".jpg",
        themeIdx,
      ),
    ),
  ];
  return {
    kind: "project",
    id: uid(),
    name: brief ? heroTitle : blueprint.name,
    theme: themeIdx,
    brief,
    frame: true,
    blueprintId: blueprint.id,
    blocks,
  };
}
export function applySkin(p, i, style) {
  return {
    ...p,
    theme: i,
    frame: false,
    blocks: p.blocks.map((b) =>
      b.locked ? b : { ...b, style: skin(templates[i], style) },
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
  return parseInt(c.slice(1, 3), 16) * 0.299 +
    parseInt(c.slice(3, 5), 16) * 0.587 +
    parseInt(c.slice(5, 7), 16) * 0.114 >
    145
    ? "#111"
    : "#ffffff";
}
