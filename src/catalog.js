import { templates } from "./design.js";
import { USER_WIREFRAMES } from "./userTemplates.js";
import { USER_EFFECTS } from "./userEffects.js";

// 13 chủ đề đã được chủ dự án phê duyệt (theo AGENTS.md và ui-agent-training-priorities.md)
export const TOPICS = [
  {
    id: "business",
    shortLabel: "Doanh nghiệp",
    label: "Doanh nghiệp và dịch vụ",
    featured: true,
    rank: 1,
  },
  {
    id: "product",
    shortLabel: "Sản phẩm",
    label: "Giới thiệu sản phẩm, landing page",
    featured: true,
    rank: 2,
  },
  {
    id: "ecommerce",
    shortLabel: "Bán hàng",
    label: "Thương mại điện tử",
    featured: true,
    rank: 3,
  },
  {
    id: "saas",
    shortLabel: "SaaS & CRM",
    label: "Dashboard, SaaS, CRM",
    featured: false,
    rank: 4,
  },
  {
    id: "booking",
    shortLabel: "Đặt lịch",
    label: "Dịch vụ đặt lịch",
    featured: false,
    rank: 5,
  },
  {
    id: "portfolio",
    shortLabel: "Portfolio",
    label: "Cá nhân, CV, portfolio",
    featured: true,
    rank: 6,
  },
  {
    id: "education",
    shortLabel: "Giáo dục",
    label: "Giáo dục, học trực tuyến",
    featured: false,
    rank: 7,
  },
  {
    id: "ai-tools",
    shortLabel: "Công cụ AI",
    label: "Công cụ AI",
    featured: false,
    rank: 8,
  },
  {
    id: "events",
    shortLabel: "Sự kiện",
    label: "Sự kiện",
    featured: false,
    rank: 9,
  },
  {
    id: "real-estate",
    shortLabel: "Bất động sản",
    label: "Bất động sản",
    featured: false,
    rank: 10,
  },
  {
    id: "fnb",
    shortLabel: "Ẩm thực",
    label: "Nhà hàng, F&B",
    featured: false,
    rank: 11,
  },
  {
    id: "blog",
    shortLabel: "Blog & Tin",
    label: "Blog, tin tức, tài liệu",
    featured: false,
    rank: 12,
  },
  {
    id: "travel",
    shortLabel: "Du lịch",
    label: "Du lịch, lưu trú",
    featured: true,
    rank: 13,
  },
];

// Không còn dữ liệu mẫu dựng sẵn — người dùng tự nạp mẫu riêng vào SQL Server hoặc src/userTemplates.js
export const TEMPLATE_META = {};

export const FILTER_FACETS = {
  style: [
    "Tối giản",
    "Ảnh toàn màn",
    "Sản phẩm nổi bật",
    "Editorial Serif",
    "Tùy chỉnh",
  ],
  color: ["Nền tối", "Nền sáng", "Tông ấm"],
  layout: ["Căn trái", "Căn giữa", "Sản phẩm 2 cột", "Editorial"],
  effect: [
    { id: "fade", label: "Hiện dần" },
    { id: "rise", label: "Trượt lên" },
    { id: "zoom", label: "Phóng ảnh" },
    { id: "none", label: "Không hiệu ứng" },
  ],
  component: ["Đầu trang + CTA", "Khối giới thiệu", "Khối liên hệ"],
};

// Nhãn bộ hiệu ứng cơ bản dùng trong Trình chỉnh sửa (Editor) & xuất ZIP
export const EFFECT_LABELS = {
  none: "Không hiệu ứng",
  fade: "Hiện dần",
  rise: "Trượt lên",
  zoom: "Phóng ảnh",
  "slide-left": "Trượt từ trái",
  "slide-right": "Trượt từ phải",
  "image-reveal": "Hé lộ ảnh",
  "text-reveal": "Hé lộ chữ",
  stagger: "Xuất hiện nối tiếp",
};

export const BUTTON_EFFECT_LABELS = {
  none: "Mặc định",
  "arrow-slide": "Mũi tên trượt",
  "bg-fill": "Đổi màu nền",
  "glow-border": "Viền sáng",
  ripple: "Gợn sóng",
  "text-slide": "Trượt chữ",
  "border-draw": "Vẽ viền",
  "fill-sweep": "Quét nền",
  "icon-rotate": "Xoay biểu tượng",
  "press-depth": "Nhấn chìm",
};

export const TEXT_LINK_EFFECT_LABELS = {
  none: "Mặc định",
  "underline-slide": "Gạch chân trượt",
  "text-highlight": "Nổi nền chữ",
  "link-shift": "Dịch nhẹ liên kết",
  "text-fade-up": "Hiện lên mượt",
};

export function getTemplateMeta(t) {
  if (!t) return null;
  const topic = TOPICS.find((x) => x.id === t.topicId) || TOPICS[0];
  return {
    styleTag: "Tùy chỉnh",
    colorTone: "Nền tối",
    layoutTag: "Căn trái",
    effect: "fade",
    format: Array.isArray(t.blocks)
      ? "blocks"
      : t.html || t.previewUrl
        ? "html"
        : "blocks",
    components: ["Đầu trang + CTA", "Khối giới thiệu", "Khối liên hệ"],
    ...t,
    topicId: topic.id,
    topic,
    blockCount: Array.isArray(t.blocks) ? t.blocks.length : 1,
  };
}

export function filterTemplates({
  query = "",
  topicId = "all",
  style = "",
  color = "",
  layout = "",
  effect = "",
  component = "",
  sort = "featured",
  sourceList = templates,
} = {}) {
  const q = query.trim().toLowerCase();
  let list = sourceList
    .map(getTemplateMeta)
    .filter(Boolean)
    .filter((t) => {
      if (topicId !== "all" && t.topicId !== topicId) return false;
      if (style && t.styleTag !== style) return false;
      if (color && t.colorTone !== color) return false;
      if (layout && t.layoutTag !== layout) return false;
      if (effect && t.effect !== effect) return false;
      if (component && !(t.components || []).includes(component)) return false;
      if (q) {
        const hay = [
          t.name,
          t.cat,
          t.topic.label,
          t.topic.shortLabel,
          t.styleTag,
          t.title,
          t.subtitle,
          ...(t.tags || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  if (sort === "az") {
    list = [...list].sort((a, b) => a.name.localeCompare(b.name, "vi"));
  } else if (sort === "za") {
    list = [...list].sort((a, b) => b.name.localeCompare(a.name, "vi"));
  }
  return list;
}

// Danh mục 16 nhóm thành phần cho trang "Hiệu ứng website" (chuẩn W3C WAI-ARIA APG + MDN + Material 3 Motion)
export const COMPONENT_CATEGORIES = [
  { id: "button", label: "Nút", tier: 1 },
  { id: "link-text", label: "Liên kết & Chữ", tier: 1 },
  { id: "card", label: "Thẻ", tier: 1 },
  { id: "input", label: "Ô nhập", tier: 1 },
  { id: "selection", label: "Công tắc & Chọn", tier: 1 },
  { id: "icon", label: "Biểu tượng", tier: 1 },
  { id: "navbar", label: "Điều hướng", tier: 2 },
  { id: "tabs", label: "Tab & Chuyển", tier: 2 },
  { id: "accordion", label: "Thu gọn / FAQ", tier: 2 },
  { id: "gallery", label: "Ảnh & Thư viện", tier: 2 },
  { id: "table", label: "Bảng & Danh sách", tier: 2 },
  { id: "slider", label: "Thanh trượt", tier: 2 },
  { id: "loading", label: "Trạng thái tải", tier: 3 },
  { id: "feedback", label: "Thông báo & Nhãn", tier: 3 },
  { id: "overlay", label: "Modal & Lớp phủ", tier: 3 },
  { id: "background", label: "Nền & Dải chạy", tier: 3 },
];

export const INTERACTION_FILTERS = [
  { id: "all", label: "Mọi tương tác" },
  { id: "hover", label: "Khi di chuột" },
  { id: "click", label: "Khi nhấn" },
  { id: "focus", label: "Khi focus" },
  { id: "scroll", label: "Cuộn / Kéo" },
  { id: "loading", label: "Đang xử lý" },
  { id: "success", label: "Trạng thái" },
];

// Chỉ nạp hiệu ứng mới của người dùng từ src/userEffects.js (đã gỡ toàn bộ 63 dữ liệu mẫu cũ)
export const COMPONENT_EFFECTS = USER_EFFECTS;

export function getEffectMeta(eff) {
  if (!eff) return null;
  const cat =
    COMPONENT_CATEGORIES.find((c) => c.id === eff.category) ||
    COMPONENT_CATEGORIES[0];
  const inter =
    INTERACTION_FILTERS.find((x) => x.id === eff.interaction) ||
    INTERACTION_FILTERS[2];
  return {
    interaction: inter.id,
    interactionLabel: eff.interactionLabel || inter.label,
    defaultLabel: eff.defaultLabel || eff.name,
    defaultColor: eff.defaultColor || "#f4f4f6",
    defaultRadius: eff.defaultRadius ?? 12,
    defaultSpeed: eff.defaultSpeed ?? 1.0,
    supported: false,
    applyMode: "snippet",
    customizable: false,
    summary: eff.summary || "Hiệu ứng website do bạn lưu trong kho riêng.",
    ...eff,
    category: cat.id,
    categoryObj: cat,
  };
}

// Kho khung sườn mặc định trống — nạp từ src/userTemplates.js hoặc cơ sở dữ liệu của người dùng
export const WIREFRAME_BLUEPRINTS = USER_WIREFRAMES;

export function getWireframeMeta(wf) {
  if (!wf) return null;
  const topic = TOPICS.find((x) => x.id === wf.topicId) || TOPICS[0];
  return {
    format: wf.format || (wf.html ? "html" : "blocks"),
    tags: [],
    ...wf,
    topicId: topic.id,
    topic,
    blockCount: Array.isArray(wf.blocks)
      ? wf.blocks.length
      : 1 + (wf.sections?.length || 0),
  };
}

export function filterWireframes({
  query = "",
  topicId = "all",
  sort = "featured",
  sourceList = WIREFRAME_BLUEPRINTS,
} = {}) {
  const q = query.trim().toLowerCase();
  let list = sourceList
    .map(getWireframeMeta)
    .filter(Boolean)
    .filter((wf) => {
      if (topicId !== "all" && wf.topicId !== topicId) return false;
      if (q) {
        const hay = [
          wf.name,
          wf.topic.label,
          wf.topic.shortLabel,
          wf.heroTitle,
          wf.heroSubtitle,
          ...(wf.tags || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  if (sort === "az") {
    list = [...list].sort((a, b) => a.name.localeCompare(b.name, "vi"));
  } else if (sort === "za") {
    list = [...list].sort((a, b) => b.name.localeCompare(a.name, "vi"));
  }
  return list;
}

// Phân loại mục Đã lưu (khớp định dạng ID của server.mjs không cần đổi schema)
export const SAVED_GROUPS = [
  { id: "all", label: "Tất cả" },
  { id: "website", label: "Website" },
  { id: "frame", label: "Khung sườn" },
  { id: "part", label: "Khối giao diện" },
  { id: "component", label: "Hiệu ứng website" },
  { id: "effect", label: "Hiệu ứng khối cũ", legacyOnly: true },
];

export function classifySavedItem(item) {
  if (!item) return null;
  if (item.kind === "part") return "part";
  if (item.kind !== "saved") return null;
  if (item.id.startsWith("frame-") || item.id.startsWith("wf-")) return "frame";
  if (item.id.startsWith("fx-")) return "effect";
  if (item.id.startsWith("comp-")) return "component";
  return "website"; // fav-* (tương thích 100% dữ liệu cũ)
}
