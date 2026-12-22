// Kho đăng ký hiệu ứng website tương tác chuyên sâu bằng mã nguồn (Git).
// Toàn bộ 63 hiệu ứng mẫu dựng sẵn cũ đã được gỡ bỏ — chỉ giữ các hiệu ứng mới
// được chủ dự án phê duyệt / yêu cầu dựng từ mẫu video thực tế.

export const USER_EFFECTS = [
  {
    id: "theme-mood-tri-switch",
    category: "selection",
    name: "Công tắc Sáng · Hoàng hôn · Đêm",
    interaction: "click",
    interactionLabel: "Khi nhấn",
    defaultLabel: "Âm thanh",
    defaultColor: "#7c66dc",
    defaultRadius: 999,
    defaultSpeed: 1.0,
    supported: false,
    applyMode: "snippet",
    customizable: true,
    previewNote:
      "Thử trực tiếp & sao chép mã — Công tắc 3 chế độ (Sáng / Hoàng hôn / Đêm) kèm nút trượt co giãn đàn hồi, đổi nền đồng bộ, điều hướng phím mũi tên và âm thanh Web Audio bật/tắt.",
    summary:
      "Chuyển mượt giữa 3 chế độ Sáng, Hoàng hôn và Đêm với nút trượt đàn hồi, biểu tượng thiên thể xoay chuyển và hỗ trợ phím mũi tên.",
  },
];
