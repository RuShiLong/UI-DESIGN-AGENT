# Bài 003 · Kora — Quản lý đơn hàng

[Nhóm 4 · Dashboard, SaaS, CRM](ui-agent-training-priorities.md). Mở Thiết kế website → Khung sườn mẫu, tìm **Bài 003**, giữ sắp xếp Nổi bật. Ba mẫu được gán nhãn và xáo trộn một lần. Thứ tự mặc định **003A → 003C → 003B** giữ nguyên giữa các phiên để chấm theo đúng mã.

## Thử cùng tác vụ trên cả ba mẫu

Bộ dữ liệu minh họa dùng chung gồm 12 đơn từ 16 đến 22/12/2026. Chỉ số tổng quan theo khoảng ngày. Tìm kiếm và lọc trạng thái tác động lên danh sách. Thao tác ghi chú chỉ là mô phỏng trong trang hiện tại.

1. Xác định có bao nhiêu đơn trễ. Mở đơn #1078, thêm ghi chú và quay về danh sách. Kiểm tra xem bộ lọc còn được giữ không.
2. Chuyển sang ngày 22/12 và chọn Hoàn tất để xem trạng thái trống. Bấm Đặt lại. Thử tìm khách hàng Mộc Atelier.
3. Dùng menu Bản mẫu để thử Chỉ xem và Lỗi tải. Kiểm tra nút Thử lại. Lặp lại trên điện thoại.

## Phiếu chấm độc lập

| Tiêu chí | 003A | 003C | 003B |
|---|---|---|---|
| Bố cục và thứ tự chú ý | | | |
| Tìm, đọc và xử lý đơn hàng | | | |
| Kiểu chữ và khả năng đọc số | | | |
| Đánh giá tổng thể | | | |

Chọn một mã cho mỗi hàng hoặc đánh dấu ngang nhau, chưa ưng. Ghi lý do và thiết bị. Chưa dùng bài 003 để huấn luyện.

## Đối chiếu sau khi chấm

Bộ xếp hạng 001–002 từ chối dashboard theo quy tắc phạm vi. Dự đoán định tính của Codex được ghi riêng trên máy tại data/academy/prediction-003.json trước khi dựng khung. Không tính đây là kết quả dự báo của mô hình xếp hạng. Không có phản hồi mới trong tệp dự đoán.

Dấu SHA-256 của tệp dự đoán gốc, bao gồm chuỗi ngẫu nhiên để tránh lộ lựa chọn qua việc thử các đáp án.

~~~text
E2FA18892B9C014035239A590AD3D962E31F5C90D2C6A0D7584EA4FC87650AA2
~~~

Sau khi chấm, đối chiếu dấu bằng Get-FileHash, rồi mở tệp và so từng tiêu chí. Ghi điểm thực tế trong tệp riêng và giữ nguyên dự đoán. Chưa có dữ liệu để suy ra tỷ lệ chính xác trên dashboard khác.

[Mẫu và dữ liệu](src/dashboardFrames.js) · [Tạo bản HTML độc lập khi build](src/buildDashboards.mjs). Mỗi mẫu dùng hình thu nhỏ tĩnh. Bản xem thử có tương tác dùng tuyến /templates/ hiện có của Forma. Không kết nối dữ liệu doanh nghiệp thật.
