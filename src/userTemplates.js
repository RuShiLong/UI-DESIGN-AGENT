// Kho đăng ký mẫu cố định bằng mã nguồn (Git).
// Hỗ trợ 2 định dạng:
// 1) format: "html"   -> { id, name, topicId, format: "html", html | previewUrl, previewImage?, interactive?, styleTag, colorTone, layoutTag, analysis? }
// 2) format: "blocks" -> { id, name, topicId, format: "blocks", blocks: [...], styleTag, colorTone, layoutTag }

export const USER_TEMPLATES = [
  {
    id: "oat-and-ember-pour-in-spirals",
    name: "Oat & Ember — Pour in Spirals",
    cat: "Giới thiệu sản phẩm · Cà phê rang xay",
    topicId: "product",
    format: "html",
    interactive: true,
    previewUrl: "/templates/oat-and-ember/index.html",
    previewImage: "/templates/oat-and-ember/cover.webp",
    styleTag: "Sản phẩm nổi bật",
    colorTone: "Tông ấm",
    layoutTag: "Editorial",
    effect: "zoom",
    components: ["Đầu trang + CTA", "Khối giới thiệu"],
    title: "POUR IN SPIRALS.",
    subtitle:
      "93°C · 9 BAR · 28 SEC — Landing page kể chuyện bằng phim cuộn WebGL chroma-key, thẻ 3D và vòng xoay 6 túi cà phê Three.js.",
    tags: [
      "Cà phê rang xay",
      "F&B",
      "3D Three.js",
      "Scroll Film",
      "WebGL Chroma Key",
      "Single HTML",
    ],
    analysis: {
      primaryTopicReason:
        "Phân loại vào nhóm #2 (Giới thiệu sản phẩm, landing page) theo hành động chính của người dùng cuối: kể chuyện trực quan theo cuộn trang, trưng bày 6 dòng hạt cà phê 3D và dẫn về CTA chuyển đổi (“Taste the Spiral”). Thuộc ngành ngách F&B / Cà phê rang xay (#11 phụ trợ) nhưng không có thực đơn/đặt bàn hay giỏ hàng thanh toán.",
      acts: [
        "Mở màn Splash 2,05 giây (Canvas 2D): giọt cà phê hổ phách vào nét, dòng xoáy bóng ôm quanh rồi vỡ vòng cắt nền tối lộ trang.",
        "Hồi 1 · Phim cuộn 500vh (WebGL Chroma Key + Canvas 2D): tách nền xanh trực tiếp trên trình duyệt, dòng rót chạy đè trước thanh điều hướng, chữ viền “CREMA” và 7 thanh thẻ 3D phóng ra từ xoáy crema.",
        "Hồi 2 · Lặn & hé mở tròn vào vòng xoay 3D (Three.js): 6 túi cà phê GLB dán nhãn DecalGeometry động, ly sứ 3D hiện theo vị trí trái/phải, quỹ đạo sáng Catmull-Rom shader, nhãn cong SVG textPath, 6 chấm chuyển trang và CTA “Taste the Spiral”.",
      ],
      techStack: [
        "Một tệp HTML độc lập (plain HTML/CSS + ES Module, không bước build)",
        "Three.js 0.170 (GLTFLoader + MeshoptDecoder, RoomEnvironment, DecalGeometry)",
        "WebGL Chroma Key 2 lượt + bộ nhớ đệm khung video requestVideoFrameCallback (LRU 14 khung)",
        "2 mô hình 3D GLB nén meshopt + WebP 1024 và 3 phông Fraunces / Manrope / Anton nhúng base64",
        "Đầy đủ prefers-reduced-motion và kiểm chuẩn 1440×900, 768×1024, 390×844",
      ],
      assetNote:
        "2 mô hình GLB (bag 302 KB, cup 265 KB) và 3 phông WOFF2 đã nhúng trực tiếp vào index.html. Video MP4 (CloudFront), ảnh tĩnh (images.higgs.ai) và Three.js (jsDelivr) tải từ CDN — cần xác nhận quyền sử dụng thương mại trước khi xuất bản công khai.",
    },
  },
];

import { portfolioFrames } from "./portfolioFrames.js";
import { architectureFrames } from "./architectureFrames.js";

import { dashboardFrames } from "./dashboardFrames.js";

export const USER_WIREFRAMES = [...dashboardFrames, ...architectureFrames, ...portfolioFrames];
