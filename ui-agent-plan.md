# UI DESIGN AGENT · Kế hoạch toàn dự án

**Đích đến** — Nhóm nhỏ dùng web để tạo giao diện, chỉnh trực quan, so với mẫu và tải mã. Người mới hoàn thành được cả hai lối bắt đầu. Xem [quy tắc và hai quy trình](AGENTS.md) và [13 bài thử](ui-agent-training-priorities.md).

Đây là các mốc sản phẩm. Khi bắt đầu mỗi mốc, dùng plan-writing chia phần việc cụ thể thành tối đa 10 việc nhỏ có thể kiểm tra riêng, khoảng 2–5 phút mỗi việc nếu phù hợp. Chỉ đánh dấu hoàn tất khi có bằng chứng. Ký hiệu # trong cột chủ đề dùng thứ hạng nghiên cứu.

| Mốc | Phụ thuộc | Công việc và điều kiện đạt |
|---|---|---|
| [ ] A · Chuẩn bị | — | Chọn nơi đặt mã, định dạng mẫu, đầu ra và cách đo. Gom mô tả sản phẩm, hai ảnh và một video có quyền dùng. Có bảng vùng nguồn A/B, mốc chuyển động và tiêu chí đối chiếu. |
| [ ] B · Web nhóm nhỏ | A | Thiết lập đăng nhập, thành viên, tệp riêng, lưu phiên bản, ngân sách và môi trường thử. Hai tài khoản thử mở lại đúng dự án, bị chặn khi truy cập dữ liệu ngoài quyền. |
| [ ] C · Mẫu và dữ liệu | A | Chuẩn hóa khối, trường sửa, nguồn, khóa, bố cục theo màn hình, phong cách và chuyển động. Lưu rồi đọc lại một mẫu #2, dựng được bản trắng đen và bản có phong cách từ cùng nội dung. |
| [ ] D · Hai lối bắt đầu | B, C | Hiển thị ô ý tưởng và kho mẫu. Thử chọn mẫu trước, nhập chữ rồi chọn mẫu và chỉ nhập ý tưởng. Nội dung được giữ, lối tự tạo mở khung chỉnh được. |
| [ ] E · Trình sửa và hai agent | D | Thử chuột, chat, đổi ảnh, thêm/xóa, sắp xếp, kéo tự do, đổi kích thước và khóa. Duyệt khung, phối hai ảnh với video, đổi phong cách. Đối chiếu hình học và vùng khóa trên hai màn hình. |
| [ ] F · Kho riêng và chi phí | E | Lưu một khối, kiểm tra nhãn và gợi ý ở dự án khác. Từ chối ghi nhớ gu. Thử hai tác vụ sát trần. Ghi phút, token, tín dụng, phí dự kiến, phí thực và lỗi theo từng lượt phân tích, dựng, sửa và xuất. |
| [ ] G · Xuất và thử trang đầu | E, F | Chạy độc lập cả trang và một khối kèm tài nguyên. So với bản xem trước, ghi lỗi, thời gian, số lần sửa, chi phí thực. Dùng số đo để đề xuất trần và dự toán 20/50/100 trang. |
| [ ] H · Mở rộng đầu vào | G | Thử URL, mã nguồn và Figma bằng mẫu biết trước. Kiểm tra nguồn từng vùng và trường hợp thiếu quyền hoặc thiếu tài nguyên. |
| [ ] I · Phủ 13 chủ đề | G | Hoàn thiện #2, #1, #6 rồi #3–5, #7–10 và #11–13. Mỗi nhóm có mẫu, đề bài độc lập, trạng thái lỗi và kết quả thử. Thử thêm studio xăm bằng #1, #5, #6. |
| [ ] J · Kiểm chứng cuối | H, I | Cho người mới hoàn thành cả hai lối trên web nhóm nhỏ. Kiểm tra hai màn hình, bàn phím, giảm chuyển động, khóa, quyền, chi phí và hai gói xuất. Ghi bằng chứng, lỗi còn lại và quyết định sẵn sàng theo từng luồng. |

**Đường triển khai** — A → B và C song song → D → E → F → G → H và I song song → J. Có thể chuẩn bị mẫu cho I từ C. Thử trên nhóm nhỏ ngay khi có luồng chạy được. Kế hoạch này chưa cấp quyền phát sinh phí hoặc công khai website.

**Bàn giao mỗi mốc** — Ghi ngày, phiên bản, việc đã thử, kết quả quan sát, đường dẫn bằng chứng, phần chưa đạt và việc tiếp theo dưới đây. Khi tiếp tục, đối chiếu với mã thực tế trước khi chọn việc.

## Nhật ký

- 2026-12-21 · [Kiểm tra mã cdbbdf7 theo A–J](ui-agent-audit-2026-12-21.md). Build, 2/2 test và smoke Edge đạt. D đạt ba tình huống cục bộ. Ưu tiên sửa đối soát dự phòng F, giới hạn 390 px và liên kết gói lẻ G, lệnh đổi cỡ chữ E. Tiếp theo kiểm chứng một trang #2 với nguồn A/B và video. Chưa thực hiện các sửa đổi này.

- Mốc tham chiếu [Forma c40ec13](https://github.com/RuShiLong/UI-DESIGN-AGENT/tree/c40ec1387be9ac6d8a6da8bea5818fc2959d03f4). README và package.json mô tả React, Vite, Express, SQLite, hai lối bắt đầu, lưu theo tài khoản, AI tùy chọn và xuất ZIP tĩnh. Đã có nền cho A–G. Dấu trống biểu thị còn chờ đối chiếu đầy đủ. Bắt đầu bằng kiểm kê phần đã có, chạy thử và ghi khoảng thiếu, tránh dựng lại. Theo README tại mốc này, nhập URL, mã ngoài, Figma, tái hiện video chính xác và ghi nhớ gu vẫn còn mở.
- Đã chốt 13 chủ đề và quy tắc làm việc Codex/Antigravity. Chủ động commit và push thay đổi đã kiểm tra. Chờ đồng ý trước khi triển khai môi trường chạy.
