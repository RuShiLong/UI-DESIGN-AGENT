# Forma · UI Design Agent

Ứng dụng tiếng Việt tạo trang giới thiệu từ mẫu của riêng bạn hoặc từ khung trắng đen. React, Vite, Express kết nối **Microsoft SQL Server Express** (tùy chọn qua `DB_ENGINE=mssql`) hoặc SQLite cục bộ chạy cùng máy chủ. Phiên bản đầu dành cho thử nghiệm nhóm nhỏ.

## Chạy trên máy

Cần Node.js 24 và pnpm 11. Từ thư mục gốc chạy

~~~sh
pnpm install --frozen-lockfile
pnpm build
pnpm start
~~~

Mở http://127.0.0.1:4173. Chạy lại lệnh build sau khi sửa frontend. Phiên khách trên máy có hiệu lực 7 ngày. Bấm avatar rồi đăng ký trong cùng phiên để chuyển dự án khách sang tài khoản. Nếu đăng nhập tài khoản khác, dự án khách sẽ không đi theo. Lưu trước khi đóng tab.

## Cơ sở dữ liệu (SQL Server Express hoặc SQLite)

Mặc định ứng dụng dùng SQLite cục bộ tại `data/forma.sqlite`. Để kết nối Microsoft SQL Server Express trên Windows (Windows Authentication), sao chép `.env.example` thành `.env` và cấu hình:

~~~env
DB_ENGINE=mssql
MSSQL_SERVER=HOANGLONG\SQLEXPRESS
MSSQL_DATABASE=UI DESIGN AGENT
MSSQL_DRIVER=ODBC Driver 18 for SQL Server
~~~

Khởi chạy bằng `node --env-file=.env server.mjs`. Tầng `db.mjs` tự tạo 4 bảng (`dbo.users`, `dbo.token_usage`, `dbo.sessions`, `dbo.items`) nếu chưa tồn tại.

## Kho mẫu riêng (không chứa dữ liệu mẫu dựng sẵn)

Toàn bộ dữ liệu mẫu dựng sẵn và ảnh mẫu mặc định đã được gỡ bỏ để bạn chủ động nạp kho mẫu riêng theo 13 chủ đề:

- **Thêm trực tiếp trên giao diện (`+ Thêm mẫu mới`)**: hỗ trợ hai định dạng là **HTML/CSS tự do** (dán mã hoặc tải tệp `.html`, xem trước PC/Mobile trong `iframe sandbox=""`, sao chép HTML và tải ZIP độc lập) và **Khối Forma** (chỉnh kéo thả, khóa khối, đổi phong cách và xuất ZIP trong Editor).
- **Lưu từ trình chỉnh sửa (`Lưu làm mẫu`)**: dựng xong một trang hoặc khung sườn trắng đen trong Editor rồi xuất bản thẳng vào kho `Thiết kế website`.
- **Nạp cố định qua Git**: khai báo thêm mẫu lâu dài tại `src/userTemplates.js` (`USER_TEMPLATES` và `USER_WIREFRAMES`). Hiện có mẫu tương tác 3D/WebGL **Oat & Ember — Pour in Spirals** (`public/templates/oat-and-ember/index.html`, phân loại nhóm **#2 Giới thiệu sản phẩm, landing page**, hỗ trợ xem trực tiếp PC/Mobile, mở toàn màn hình, xem phân tích kiến trúc, sao chép HTML và tải ZIP độc lập).

## Thử hai quy trình

- Mở **Thiết kế website → + Thêm mẫu mới** (hoặc **Thêm mẫu đầu tiên** ở trang chính) để nạp mẫu HTML/CSS hoặc khối Forma theo 13 chủ đề. Với mẫu khối Forma, chọn **Dùng mẫu này** để mở trình sửa, kéo/đổi kích thước, khóa khối, lưu khối hoặc bấm **Lưu làm mẫu** để đưa ngược vào kho.
- Nhập ý tưởng trực tiếp vào khung chat ở trang **Khám phá** (kèm ảnh/video tùy chọn) rồi gửi ở chế độ **Dựng khung trước** để mở khung trắng đen 3 khối, đổi sang bảng màu trong **Duyệt & chọn phong cách** và xuất gói ZIP độc lập.
- Mục **Hiệu ứng website** đã gỡ toàn bộ 63 hiệu ứng mẫu dựng sẵn cũ, giữ đủ **16 nhóm thành phần UI** và kho hiệu ứng riêng của bạn: hỗ trợ thêm hiệu ứng trực tiếp qua nút **+ Thêm hiệu ứng mới** (lưu vào SQL Server, dán HTML/CSS/JS, xem trước cô lập và sao chép mã) cùng tệp [src/userEffects.js](src/userEffects.js) (hiện có hiệu ứng **Công tắc Sáng · Hoàng hôn · Đêm**). Bộ chọn hiệu ứng khối/nút/chữ cơ bản bên trong **Editor** vẫn được giữ để chỉnh sửa dự án và xuất ZIP bình thường.
- Các dự án, mẫu riêng và mục đã lưu nằm theo từng tài khoản trong SQL Server hoặc SQLite. Xung đột phiên bản khi lưu sẽ được báo thay vì ghi đè.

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

Font Manrope từ Fontsource. Biểu tượng Lucide. Kho mẫu mặc định trống để người dùng nạp mẫu có quyền sử dụng.

## Claude qua NHUB (tùy chọn)

Đặt MODEL_PROVIDER=nhub, NHUB_API_KEY ở môi trường máy chủ và AI_BUDGET_TOKENS thành số token dự phòng cho mỗi tài khoản. Bản thử dùng 100000. Kết nối qua endpoint Chat Completions của api.nhubcode.io.vn, yêu cầu claude-opus-5.5-high. Cổng có thể trả tên cơ sở trong trường model. Chỉ gửi dữ liệu được phép chia sẻ với cổng trung gian. Không nhập khóa này vào trình chạy Google.

Ứng dụng cộng usage của phản hồi vào sổ token riêng, không chuyển sang USD. Số token do cổng khấu trừ có thể khác usage. Kiểm tra số dư thực tế tại trang kiểm tra của nhà cung cấp. Khoản giữ trước là ước tính, có thể vẫn được tính nếu mất phản hồi. Không bật chế độ khách với khóa thật cho dịch vụ chia sẻ.
