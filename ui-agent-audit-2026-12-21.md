# Forma · Kiểm tra tiến độ ngày 21/12/2026

**Quyết định đề xuất** — Sửa cách tính hạn mức và gói xuất trước khi mở thử nghiệm có phí. Sau đó dùng một trang sản phẩm để kiểm chứng khả năng phân tích giao diện và chuyển động. Hai cách bắt đầu đã chạy được ở chế độ cục bộ.

**Phạm vi** — [Mã nguồn main tại cdbbdf7](https://github.com/RuShiLong/UI-DESIGN-AGENT/tree/cdbbdf7f261f0047b19d0ec1f13824c9df2f67a4), đối chiếu [kế hoạch](ui-agent-plan.md) và [13 chủ đề](ui-agent-training-priorities.md). Kiểm kê cây tệp, rà các luồng frontend, CSS, lưu trữ, API, tích hợp AI, xuất ZIP, cấu hình build và kiểm thử. Chạy bản sao cục bộ với dữ liệu thử, Node 24.24.0 và pnpm 11.25.0. Chưa nghiệm thu Docker, môi trường công khai, tài khoản nhà cung cấp thật hoặc người dùng mới.

## Những lỗi cần xử lý trước

| Ưu tiên | Bằng chứng tái hiện | Điều kiện đóng lỗi |
|---|---|---|
| 1 · F | Giả lập nhà cung cấp trả 429, dùng SQLite trong bộ nhớ, hạn mức 0,03 USD. API Forma trả 500. Bộ đếm từ 0 lên 0,024216 USD và lần sau bị chặn 402. Mã giữ tiền trước khi gọi, chỉ đối soát khi hàm trả về. Đây là số nội bộ, thử nghiệm không gọi API thật. [server.mjs](https://github.com/RuShiLong/UI-DESIGN-AGENT/blob/cdbbdf7/server.mjs#L228) | Phân biệt dự phòng, đã tính và chờ xác minh. Hoàn khoản bị từ chối chắc chắn chưa dùng, đối soát riêng khi mất kết nối. Thử lỗi, thành công, gửi lại và hai lượt đồng thời gần trần. |
| 2 · G | Mở Alpine → Dùng mẫu này → Xem & tải mã → Mobile → tải ZIP. Cả hai gói giữ max-width 390px. Mở HTML toàn trang với CSS xuất ở màn hình 1440 px vẫn chỉ rộng 390 px. [Editor.jsx](https://github.com/RuShiLong/UI-DESIGN-AGENT/blob/cdbbdf7/src/Editor.jsx#L208) và [Page.jsx](https://github.com/RuShiLong/UI-DESIGN-AGENT/blob/cdbbdf7/src/Page.jsx#L186) | Bỏ giới hạn của trình xem khi xuất. Xuất từ Desktop và Mobile rồi mở mỗi gói ở 390 và 1440 px. Bố cục phải theo màn hình đích. |
| 3 · G | Gói riêng khối đầu Alpine còn hai liên kết đến #more, trong khi đích nằm ở khối thứ hai đã bị loại. [Page.jsx](https://github.com/RuShiLong/UI-DESIGN-AGENT/blob/cdbbdf7/src/Page.jsx#L191) | Kiểm tra đích nội bộ của từng gói, cho chọn liên kết thay thế hoặc hiển thị rõ phần cần cấu hình trước khi xuất. |
| 4 · E | Chọn tiêu đề Alpine, chat cục bộ “To hơn” làm cỡ chữ từ 14 xuống 13 cqw. “to hơn” đưa về 14. Biểu thức nhận lệnh bỏ qua hoa thường nhưng phép so sánh tiếp theo phân biệt. [Editor.jsx](https://github.com/RuShiLong/UI-DESIGN-AGENT/blob/cdbbdf7/src/Editor.jsx#L178) | Kiểm tra chữ hoa, chữ thường cho cả tăng và giảm, thử lại với khối khóa. |

## Đối chiếu từng mốc

| Mốc | Kết quả quan sát | Còn thiếu để nghiệm thu |
|---|---|---|
| A · Một phần | Có kho, định dạng khối, ZIP tĩnh, ảnh mẫu và kịch bản. | Chốt bộ hai ảnh, video, quyền dùng, vùng A/B, mốc thời gian và tiêu chí so khớp. |
| B · Một phần | Test hai tài khoản xác nhận đăng nhập, cách ly dự án, mở lại, xung đột lưu và đăng xuất. Có SQLite, Dockerfile và mã mời. | Kiểm chứng trên môi trường nhóm, phục hồi phiên bản cũ và dữ liệu sau khởi động lại. Kiểm tra xung đột hiện tại dựa trên updated, lưu thay thế bản hiện có. |
| C · Một phần | Có mã khối, nội dung, tọa độ riêng cho mobile, khóa và lớp phong cách. Test đổi kiểu giữ cấu trúc. | Lưu liên kết nguồn và mốc video theo khối. So lại mẫu #2 sau khi lưu rồi mở lại cả hai trạng thái. |
| D · Đạt cục bộ | Chọn Alpine trực tiếp, nhập “Tai nghe Forma 123” rồi chọn Alpine, hoặc chỉ nhập mô tả. Trường hợp cuối tạo ba khối trắng đen. Đổi tiêu đề rồi chọn Pulse vẫn giữ chữ đã sửa. | Kiểm tra lại khi dùng model thật và người mới ở J. |
| E · Một phần | Có kéo, đổi kích thước, sửa ảnh, khóa, chat, ghép khối, hoàn tác. Có chỉ dẫn frame, style và edit. | Khung AI chủ yếu sinh chữ và danh sách mục. Video lấy 4 ảnh ở 5%, 35%, 65%, 95%. Phong cách chỉ chọn rise, fade, zoom hoặc none. Thiếu ánh xạ thời gian, phối vùng và so khớp tự động. Chat AI nhận trường effect trong chỉ dẫn nhưng trình sửa chưa áp dụng trường này. |
| F · Một phần | Lưu mẫu, khối riêng, chèn lại, dự phòng và chặn vượt trần. | Sửa đối soát lỗi. Bổ sung nhãn, gợi ý chéo dự án, đồng ý hoặc từ chối ghi nhớ gu và lịch sử phí từng tác vụ. |
| G · Một phần | Smoke giải nén hai ZIP, kiểm tra 3 khối và 1 khối, mở HTML, kiểm tra ảnh và CSS. | Sửa lỗi xuất trên, so bản xem trước với gói chạy độc lập, đo thời gian và chi phí thực trên một trang trước khi dự toán 20/50/100 trang. |
| H · Chưa có luồng nhập | Có chọn ảnh và video từ máy. | Nhập URL, mã và Figma, xử lý thiếu quyền, kiểm tra nguồn từng vùng. |
| I · Nền mẫu | Đếm 12 mẫu, 6 nhãn ngành và 4 kiểu bố cục trong src/design.js. Các mẫu dùng cùng cách dựng trang giới thiệu. | Chưa có bằng chứng nghiệm thu đủ luồng cho từng chủ đề. Ưu tiên #2, #1, #6 rồi mới mở rộng sang giỏ hàng, dashboard và đặt lịch. |
| J · Chưa nghiệm thu | Edge đã chạy hai lối. CSS có quy tắc giảm chuyển động. | Thử với người mới, bàn phím, thiết bị cảm ứng, giảm chuyển động thực, quyền nhóm, chi phí và xuất mã sau sửa. |

## Bằng chứng và bước tiếp theo

- pnpm install --frozen-lockfile và pnpm build đạt. Vite cảnh báo hai chỉ thị use client của lucide-react. pnpm test đạt 2/2. [Bài kiểm tra API và giữ khung](https://github.com/RuShiLong/UI-DESIGN-AGENT/blob/cdbbdf7/tests/api.test.mjs)
- node tests/smoke.mjs đạt trên Edge ở 1440×940 và 390×844. Bài có sẵn kiểm tra chiều rộng trình sửa trên điện thoại sau bước xuất. Cần thêm trường hợp xuất khi đang xem Mobile. [Kịch bản trình duyệt](https://github.com/RuShiLong/UI-DESIGN-AGENT/blob/cdbbdf7/tests/smoke.mjs)
- Các thử nghiệm bổ sung trong báo cáo chạy riêng, chưa được đưa vào bộ test tự động. Đối chiếu [mẫu và dữ liệu](https://github.com/RuShiLong/UI-DESIGN-AGENT/blob/cdbbdf7/src/design.js), [tạo dự án](https://github.com/RuShiLong/UI-DESIGN-AGENT/blob/cdbbdf7/src/main.jsx), [lấy khung hình](https://github.com/RuShiLong/UI-DESIGN-AGENT/blob/cdbbdf7/src/io.js), [gọi AI](https://github.com/RuShiLong/UI-DESIGN-AGENT/blob/cdbbdf7/agent.mjs) và [hiệu ứng](https://github.com/RuShiLong/UI-DESIGN-AGENT/blob/cdbbdf7/src/page.css).
- Sau khi đóng bốn lỗi, chọn Pulse làm bài thử #2. Gán vùng theo ảnh A/B, lưu mốc video, khóa đầu trang, đổi kiểu, so cả hai màn hình rồi xuất và mở lại. Ghi số lần sửa, sai lệch nhìn thấy, thời gian và phí trên mỗi bản được duyệt. Dùng kết quả để quyết định mở rộng chủ đề.
