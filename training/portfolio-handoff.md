# Tiếp tục Forma Academy · Portfolio với AI khác

## Lời nhắn có thể sao chép

> Tiếp tục Forma Wireframe AI chủ đề Portfolio trong kho RuShiLong/UI-DESIGN-AGENT. Đọc AGENTS.md, nhật ký ui-agent-plan.md, ui-agent-training-priorities.md, training/portfolio.md và data/academy/portfolio/HANDOFF.md. Kiểm tra đúng kho, Git và dữ liệu cục bộ trước khi chạy. Đối chiếu phiếu mới với dự đoán đã lưu trước khi học. Học lại từ đủ các vòng còn quyền, tạo ba đề mới để tôi chấm và lưu riêng dự đoán trước khi tôi mở bài. Giữ wireframe đen trắng, thanh điều hướng và khung chân dung 001D, nội dung ngắn và nút bấm hoạt động. Kiểm tra cả máy tính lẫn điện thoại. Báo số lựa chọn khớp từng vùng, giới hạn, đường dẫn bài mới và cập nhật bàn giao. Chỉ xử lý cục bộ, không dùng API tính phí, không gửi dữ liệu riêng hay triển khai.

## Chọn môi trường

- AI có quyền chạy lệnh trên máy dự án cần đọc được cả kho và dữ liệu cục bộ được phép dùng. GitHub chỉ chứa mã và tài liệu chung. Kiểm tra quyền trước khi đưa dữ liệu cho công cụ khác.
- Với AI chỉ có cửa sổ chat, yêu cầu soạn đề, tiêu chí và rà soát kết quả tổng hợp đã ẩn danh. Không gửi khóa, tệp môi trường, phiếu riêng hoặc bản sao cơ sở dữ liệu. AI đó không thể tự cập nhật mô hình trên máy.
- Nếu thiếu lịch sử, chỉ rõ tệp thiếu và tiếp tục chuẩn bị đề độc lập. Không chạy lệnh khởi tạo trống trên thư mục đang dùng.

## Quy trình cho người thực hiện

1. Xem trạng thái Git, kiểm tra Node, pnpm và Edge theo README. Đọc bàn giao cục bộ để xác định vòng, tệp nguồn và dấu kiểm SHA-256. Sao lưu kết quả trước khi chạy lại.
2. Mỗi vòng chỉ dùng một phiếu cuối có version 1 và localTraining bằng true. Kiểm tra mã đề và đủ ba số nguyên 0–2 cho layout, projects, typography. So sánh nội dung khi có nhiều bản tải. Nếu các bản khác nhau và chưa rõ bản cuối, hỏi người chấm. Không tự điền ô thiếu.
3. Đối chiếu từng lựa chọn với holdout.json đã khóa, theo đúng mã bài và vùng. Ví dụ, giá trị 1 của P10 tương ứng P10-1. Tách trường hợp không dự đoán. Nếu thiếu bản khóa, ghi chưa đo được. Không dùng dự đoán tạo lại để báo độ khớp trước học.
4. Bảo toàn ánh xạ A/B/C từng bài. Dùng combine để phân tích kiểu thiết kế thật. Bản D phối từ lựa chọn, nháp liên hệ và dự đoán không phải nhãn mới. Đọc ghi chú để chỉnh tương tác riêng.
5. Thêm ba tình huống mới trong training/showcase.mjs, nối vào training/portfolio.mjs và Studio, giữ các vòng cũ. Dùng thứ tự A/B/C riêng từng vùng. Chạy lại với toàn bộ phiếu còn quyền theo lệnh trong bàn giao. Đây là học xếp hạng theo vùng từ đặc trưng giao diện, không tinh chỉnh mô hình nền.
6. Kiểm tra số hồ sơ, nhãn và validation.json khi lần lượt bỏ từng hồ sơ. Tách kết quả này khỏi điểm trước học. Lưu dự đoán chỉ của đề mới vào thư mục vòng mới bằng chế độ tạo độc quyền, lưu dấu kiểm và phiên bản. Không ghi đè bản đã khóa hoặc tiết lộ đáp án trước khi chấm.
7. Mở bài ngoại tuyến, thử bàn phím, cảm ứng, giảm chuyển động, xem dự án, liên hệ mô phỏng, tải HTML và phiếu. Mở rộng tests/portfolio-smoke.mjs, chạy node tests/portfolio-smoke.mjs và kiểm tra chung theo AGENTS.md. Cập nhật nhật ký và HANDOFF.md. Chỉ đưa mã cùng tài liệu chung lên Git.
