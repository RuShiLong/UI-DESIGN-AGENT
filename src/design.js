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
    /núi|travel|du lịch|tour|nghỉ/i,
    /tai nghe|nhạc|điện tử|công nghệ|sản phẩm/i,
    /nội thất|ghế|gỗ/i,
    /studio|kiến trúc/i,
    /thời trang|áo|quần/i,
    /phượt/i,
    /cà phê|cafe|ăn|coffee|bánh/i,
    /portfolio|cá nhân/i,
  ].findIndex((x) => x.test(s));
}
export const validHex = (x) =>
  typeof x === "string" && /^#[a-f\d]{6}$/i.test(x);
export const txt = (s, d) =>
  typeof s === "string" && s.trim() ? s.trim().slice(0, 240) : d;
export function skin(t, p) {
  return {
    color: validHex(p?.color) ? p.color : t.color,
    accent: validHex(p?.accent) ? p.accent : t.accent,
    effect: ["fade", "rise", "none", "zoom"].includes(p?.effect)
      ? p.effect
      : t.effect,
    font: ["serif", "sans"].includes(p?.font) ? p.font : t.font,
  };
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
export function ink(c) {
  return parseInt(c.slice(1, 3), 16) * 0.299 +
    parseInt(c.slice(3, 5), 16) * 0.587 +
    parseInt(c.slice(5), 16) * 0.114 >
    145
    ? "#111"
    : "#ffffff";
}
