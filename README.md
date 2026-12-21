# Forma · UI Design Agent

Ứng dụng tiếng Việt tạo trang giới thiệu từ mẫu hoặc từ khung trắng đen. React, Vite, Express và SQLite chạy cùng máy chủ. Phiên bản đầu dành cho thử nghiệm nhóm nhỏ.

## Chạy trên máy

Cần Node.js 24 và pnpm 11. Từ thư mục gốc chạy

~~~sh
pnpm install --frozen-lockfile
pnpm build
pnpm start
~~~

Mở http://127.0.0.1:4173. Chạy lại lệnh build sau khi sửa frontend. Phiên khách trên máy có hiệu lực 7 ngày. Bấm avatar rồi đăng ký trong cùng phiên để chuyển dự án khách sang tài khoản. Nếu đăng nhập tài khoản khác, dự án khách sẽ không đi theo. Lưu trước khi đóng tab.

## Thử hai quy trình

- Chọn **Alpine → Dùng mẫu này** để mở trực tiếp trình sửa. Bấm một chữ rồi sửa ở Thuộc tính hoặc nhấp đúp. Kéo phần tử, dùng chấm ở góc để đổi kích thước, khóa cả khối. Lưu khối bằng biểu tượng đánh dấu. Chọn **Ghép từ mẫu khác** để chèn phần đầu hoặc phần giới thiệu.
- Nhập ý tưởng, ví dụ trang giới thiệu tai nghe. **Tạo website** dựng khung trước. Thay nội dung, chuyển giữa điện thoại và máy tính, rồi **Duyệt & chọn mẫu**. Phong cách đổi độc lập với tọa độ và nội dung. Kiểm tra lại vị trí sau khi thay phông.
- Ở màn hình nhỏ, hai nút bên cạnh tên bước mở các bảng điều khiển. **Xem & tải mã** tạo ZIP toàn trang hoặc khối đã chọn. Giải nén và mở index.html. Sửa liên kết mẫu trước khi xuất bản.
- Các dự án và mẫu yêu thích nằm trong tài khoản riêng. Không có cộng tác thời gian thực. Xung đột phiên bản khi lưu sẽ được báo thay vì ghi đè.

## Bật AI tùy chọn

Mặc định không gọi model. Chế độ cục bộ khớp từ khóa với mẫu và hỗ trợ các lệnh như “Thêm khối Dịch vụ”, “Đổi chữ thành Xin chào”, “To hơn”, “Nhỏ hơn” hoặc mã màu hex đủ sáu chữ số. Chưa có huấn luyện riêng.

Sao chép .env.example thành .env, sau đó dùng **node --env-file=.env server.mjs** thay cho pnpm start. Chọn một nhà cung cấp.

| MODEL_PROVIDER | Khóa phía máy chủ | Model |
|---|---|---|
| openai | OPENAI_API_KEY | gpt-5.4-mini |
| google | GEMINI_API_KEY | gemini-4-neon |

Đặt AI_BUDGET_USD lớn hơn 0 để bật AI. Giới hạn ước tính tích lũy theo tài khoản, không đặt lại hàng tháng. Server giữ trước khoản dự phòng cho mỗi lệnh rồi tính lại theo token trả về. Lỗi hoặc timeout có thể giữ lại khoản dự phòng. Giá trong agent.mjs phải được đối chiếu lại với nhà cung cấp. Đây không phải trần thanh toán cứng. Cấu hình thêm kiểm soát tại nhà cung cấp và dùng mã mời khi bật AI.

Bước khung sinh văn bản và danh sách khối. Bước giao diện đề xuất phông, màu và chuyển động. Khóa không gửi xuống trình duyệt. Yêu cầu bật AI gửi thông tin liên quan cho nhà cung cấp, bao gồm ảnh đã nén và bốn khung hình mỗi video nếu có đính kèm. Thử với hai ảnh và một video. Không tải dữ liệu nhạy cảm. Không lưu video gốc. Giới hạn request 12 MB.

## Nhóm nhỏ

Chạy một tiến trình với ổ đĩa bền vững cho data/. Dùng HOST=0.0.0.0 và đặt INVITE_CODE thành chuỗi ngẫu nhiên mạnh chỉ chia sẻ cho nhóm. Thiết lập HTTPS ở reverse proxy, PUBLIC_ORIGIN trùng chính xác origin bên ngoài không có dấu / cuối và SECURE_COOKIE=1. Đặt giới hạn request ở proxy và sao lưu SQLite. Nếu dùng Docker, build từ Dockerfile, truyền biến môi trường lúc chạy và gắn volume vào /app/data. Không đưa khóa, tệp .env, cơ sở dữ liệu hoặc tài liệu riêng vào Git.

API cùng origin tại /api/v1. Gửi header X-Forma bằng 1 cho thay đổi. GET me trả phiên. POST auth đăng nhập hoặc đăng ký. DELETE session đăng xuất. GET items trả danh sách, GET/PUT/DELETE items/{id} thao tác tài liệu. PUT cập nhật cần updated của lần đọc gần nhất. POST agent nhận stage, prompt, context, images. Lỗi 401 chưa đăng nhập, 402 dự phòng không đủ, 409 xung đột, 413 quá lớn.

## Kiểm thử

- pnpm test kiểm tra phân quyền, vòng đời phiên, giới hạn, xung đột và giữ khung.
- Sau khi bật server ở chế độ khách mặc định, chạy node tests/smoke.mjs với Microsoft Edge để kiểm tra hai luồng, lưu và xuất tệp. Test dùng phiên khách mới và lưu ảnh kiểm thử trong .tmp.

## Giới hạn v1

Trình chỉnh sửa dùng khối định sẵn và vị trí tương đối. Văn bản dài hoặc kéo chồng cần duyệt thủ công. Hỗ trợ xuất trang tĩnh, chưa nhập URL, Figma hay mã ngoài, chưa tái hiện chính xác video, chưa tự sửa mọi lỗi responsive, chưa xuất bản tên miền và chưa học gu qua các lần dùng. Form nghiệp vụ và chức năng thanh toán của website xuất ra cần triển khai riêng.

Ảnh minh họa [Unsplash](https://unsplash.com/license) được liệt kê theo thứ tự từ 0.jpg trong assets.txt. Font Manrope từ Fontsource. Biểu tượng Lucide.

## Claude qua NHUB (tùy chọn)

Đặt MODEL_PROVIDER=nhub, NHUB_API_KEY ở môi trường máy chủ và AI_BUDGET_TOKENS thành số token dự phòng cho mỗi tài khoản. Bản thử dùng 100000. Kết nối qua endpoint Chat Completions của api.nhubcode.io.vn, yêu cầu claude-opus-5.5-high. Cổng có thể trả tên cơ sở trong trường model. Chỉ gửi dữ liệu được phép chia sẻ với cổng trung gian. Không nhập khóa này vào trình chạy Google.

Ứng dụng cộng usage của phản hồi vào sổ token riêng, không chuyển sang USD. Số token do cổng khấu trừ có thể khác usage. Kiểm tra số dư thực tế tại trang kiểm tra của nhà cung cấp. Khoản giữ trước là ước tính, có thể vẫn được tính nếu mất phản hồi. Không bật chế độ khách với khóa thật cho dịch vụ chia sẻ.
