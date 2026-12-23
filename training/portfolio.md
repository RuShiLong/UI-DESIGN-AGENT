# Forma Academy · Portfolio 01

Nếu đã có phiếu, đọc [hướng dẫn tiếp tục](portfolio-handoff.md) và bàn giao riêng trước khi chạy. Lệnh không kèm phiếu dưới đây chỉ dành cho khởi tạo, có thể ghi đè kết quả đang dùng.

Mở tại máy cục bộ bằng Node 24, pnpm 11 và Edge. Từ gốc kho đã cài phụ thuộc, chạy lần lượt

~~~sh
node training/portfolio.mjs
node tests/portfolio-smoke.mjs
~~~

Mở `data/academy/portfolio/index.html`. Không cần máy chủ, tài khoản hoặc API để chấm. Ba hồ sơ hư cấu gồm P01 tìm việc UX với dự án bảo mật, P02 chọn bộ ảnh với 24 ô giữ chỗ và P03 thử bộ lọc công việc cùng ba dự án nội bộ. Liên hệ là đường dẫn minh họa. Các mẫu HTML nằm ngoài Editor.

1. Chọn bài, thử A/B/C và đổi chiều rộng. Mỗi bài hoán vị phương án theo vùng. Kiểm tra đường đi từ giới thiệu qua dự án đến liên hệ. Với P02, mở ảnh và quay lại. Với P03, lọc việc chưa xong.
2. Chọn bố cục, cách xem dự án và kiểu chữ riêng. Hòa hoặc bỏ qua không tạo nhãn. Bản D dùng A cho vùng trống để xem thử. Có thể tải một HTML độc lập. Gu cục bộ bỏ chính bài đang xem khi dự đoán. Nếu thiếu dữ liệu hoặc hòa, đề xuất cá nhân có thể không xuất hiện. Đối chiếu AI chỉ hiện khi có đề xuất đã đối soát. Gợi ý AI dựa trên đề bài văn bản, chưa nhìn thấy ảnh chụp đầu ra.
3. Chấm cả ba trong cùng lần mở. Chọn đồng ý học cục bộ và tải phiếu trước khi đóng. Phiếu có ghi chú cá nhân, giữ ngoài Git. Chỉ học các lựa chọn theo vùng, không đưa ghi chú vào model. Lệnh sau tạo lại kết quả từ 001 có quyền và phiếu hiện tại. Thay đường dẫn bằng đường dẫn riêng.

~~~sh
node training/portfolio.mjs "data/academy/portfolio/portfolio-votes.json"
~~~

Chạy không kèm phiếu để bỏ các nhãn mới. Đặt localTraining thành false trong mục 001 của data/academy/choices.json để loại 001 rồi chạy lại. Khi rút quyền, dọn phiếu và những bản tải riêng tương ứng. Lệnh tái tạo ghi đè các kết quả dẫn xuất. Không gộp nhiều phiên chấm thành quan sát độc lập.

## Dữ liệu và giới hạn

- Mỗi khung 001 có tệp JSON chứa lớp HTML bên ngoài và các phần HTML kèm tọa độ. Dựng lại từ từng phần rồi so sánh hộp bao, thứ tự và chiều cao ở 1440, 768, 390, 320 px. Đây là kiểm tra hình học, chưa kiểm chứng giống từng pixel hay chuyển sang khối gốc của Editor.
- features.json chứa đặc trưng DOM. model.json học xếp hạng tuyến tính có điều chuẩn theo từng vùng từ riêng Portfolio. predictions.json giữ dự đoán theo từng bài. validation.json để trống khi chưa có hai bài. Xem số nhãn từng vùng trước khi giải thích dự đoán. Mẫu D, video, phản hồi AI và kiến trúc 002 không trở thành nhãn.
- Chương trình thử kiểm tra tràn ngang và đích liên kết nội trang khi mở trang. 81 tổ hợp là 27 cách phối cho mỗi hồ sơ. Chúng không phải 81 đề độc lập. Các nhiệm vụ thật, lỗi khi nội dung biến đổi và bộ thi kín chưa được nghiệm thu.

## Pilot NHUB theo lô

Chỉ dùng với ngân sách đã cấp. Kiểm tra số dư thật tại [cổng nhà cung cấp](https://nhubcode.io.vn/check-key) trước và sau, không có tác vụ khác dùng cùng khóa trong khoảng đo. Từ gốc kho, lệnh `node training/pilot.mjs status` chỉ đọc trạng thái sau khi khởi tạo sổ. Lệnh `node --env-file=.env training/pilot.mjs review SO_DU_TRUOC` gửi một lượt có phí gồm ba đề giả lập và các hướng thiết kế cố định, không kèm ảnh. Thay SO_DU_TRUOC bằng số nguyên. Ghi nhận bằng `node training/pilot.mjs settle SO_DU_SAU` rồi dựng lại Studio. Không cho khóa vào dòng lệnh.

Sổ SQLite riêng giữ trước 30.000 token mỗi lượt theo ước tính, tối đa 150.000 cho pilot và chịu hạn mức cấu hình thấp hơn. Giữ chỗ dùng giao dịch độc quyền ghi, chỉ cho phép một lượt chưa đối soát trên cùng tệp. Không đồng bộ với web hay máy khác. Nếu lỗi hoặc số dư chưa trừ, giữ nguyên khoản dự phòng, dừng và kiểm tra với nhà cung cấp. Không tự gửi lại. Số usage có thể khác mức khấu trừ. Không mở rộng hàng loạt trước khi có cơ chế chung. Đây là suy luận qua API, trọng số học gu nằm cục bộ.

## Vòng hai

Mở `data/academy/portfolio/next.html` để thử ba bài P04 nhận diện, P05 chuyển động và P06 dịch vụ. Các ô hình và video là minh họa. Chấm từng vùng trước khi đối chiếu gu cục bộ. Lượt này không gọi NHUB. Cảnh báo trên phiếu cho biết bài nào chưa đủ lựa chọn. Tải một phiếu riêng mỗi vòng.

Khi cần giữ cả hai vòng, chạy từ gốc kho với cả hai phiếu có quyền. Chỉ dùng bản cuối cùng của mỗi vòng, không lặp mã bài giữa hai tệp.

~~~sh
node training/portfolio.mjs "data/academy/portfolio/portfolio-votes-P01.json" "data/academy/portfolio/portfolio-votes-P04.json"
~~~

Bản D xuất khi có đủ ba lựa chọn cụ thể. P01-images.html là thử nghiệm riêng cho dự án công khai. Ảnh chọn trên máy chỉ hiện đến lúc tải lại trang. Không học từ ảnh, ghi chú, dự đoán hoặc bản phối. Lưu bản sao predictions.json trước khi bổ sung nhãn để phân biệt dự đoán trước chấm và kiểm tra chéo. Khi rút quyền, xóa riêng các bản D, ảnh thử, phiếu và kết quả dẫn xuất có liên quan. Các tệp HTML xuất trước đó không tự xóa. Kiểm thử Portfolio bao gồm 162 cách phối trên sáu đề.

## Vòng ba · Mẫu theo vùng

Giữ bản D nguyên trạng trong tệp *-D.html. Các bản *-review.html có điều hướng, chi tiết và hộp soạn liên hệ mô phỏng. Nút lưu nháp chỉ giữ văn bản trong lần mở hiện tại. Bản D trong Studio và dự đoán gu có thể dùng thêm mẫu vùng khi có cấu hình. Mẫu A/B/C tiếp tục dùng giao diện đã chấm để so sánh.

Khi chủ dự án cho phép, lưu reference.json trong data/academy/portfolio với localTraining bằng true. Mỗi vùng tùy chọn có đủ các trường tương ứng với inspectRegions trong [reference.mjs](reference.mjs). Dữ liệu đầu vào là thuộc tính đã đối chiếu thủ công, không đọc tệp ảnh tự động. Navigation gồm surface (chuỗi rgb theo CSS), roundBottom, uppercase, serif. Portrait gồm ratio (tỷ lệ CSS), framed và badges (số nhãn). Dùng đúng tên khóa navigation và portrait viết thường. Hiện hỗ trợ kiểu vùng có trong 001D. Nếu cấu hình có cả hai vùng, reference-preview.html minh họa trên hồ sơ 001. Bản điện thoại là phương án suy ra.

Lệnh học lại đối chiếu đặc trưng DOM ở 1440 px, lưu các nguồn khớp vào region-model.json và dùng hình học từ mẫu có sẵn. Không thêm nhãn giả vào ba vùng đã chấm. Khi rút quyền, bỏ cấu hình, chạy lại cùng phiếu còn quyền và dọn các bản HTML đã xuất có chứa sở thích riêng. Các tệp ngoại tuyến cũ không tự cập nhật.

## Vòng bốn · P07–P09

Mở `data/academy/portfolio/showcase.html`. Chọn P07 nhiếp ảnh gia, P08 nhà thiết kế sản phẩm hoặc P09 kiến trúc sư. Các bản A/B/C, bản D phối theo lựa chọn và bản tải HTML đều có thanh điều hướng và khung chân dung theo 001D. Ba cách bố trí gồm ảnh bên phải, ảnh bên trái và phần giới thiệu gọn có mục lục. Trên điện thoại, giới thiệu nằm trước ảnh. Các ô hình là hình học minh họa.

- Mở bộ ảnh P07, thử Trước, Tiếp hoặc phím mũi tên. P08 và P09 chuyển dự án bằng cùng thao tác.
- Mở Về tôi, Kỹ năng, Dịch vụ và chọn một dịch vụ. Liên hệ hỗ trợ lưu nháp theo từng dịch vụ hoặc dự án trong bản đang xem. Đổi phương án hoặc tải lại sẽ mất nháp. Không gửi thư, không kết nối nghiệp vụ.
- Chấm đủ ba bài rồi lưu portfolio-votes-P07.json. Giữ dự đoán cục bộ trước khi chấm, đối chiếu theo mã bài và vùng. Chỉ sau đó mới chạy training/portfolio.mjs với cả ba phiếu có quyền, một phiếu cuối mỗi vòng. Không gộp dự đoán hoặc bản phối thành nhãn.

Kiểm thử Portfolio ở vòng bốn bao phủ 243 tổ hợp trên chín đề. Bộ xếp hạng bổ sung khoảng cách có dấu giữa tâm khung chân dung và tiêu đề, chuẩn hóa theo chiều rộng màn hình. Đặc trưng này giúp phân biệt bố cục phản chiếu. Cần đo trên phiếu mới để kết luận tác động đến độ khớp.

## Vòng năm · P10–P12

Mở `data/academy/portfolio/practice.html`. Tìm ý tưởng bìa Mùa nước, cách xử lý ca trùng trong Lịch ca và vai trò của đạo diễn trong Bến cuối. Mở từng dự án và thử liên hệ mô phỏng. Dùng các phương án A/B/C để chấm độc lập bố cục, cách xem dự án và kiểu chữ. Có thể xem D để kiểm tra bản phối.

Chấm đủ 3/3 trong cùng lần mở, chọn cho phép học cục bộ nếu đồng ý và tải một phiếu portfolio-votes-P10.json. Đối chiếu dự đoán đã khóa trước khi thêm phiếu thứ tư. Xem lệnh đầy đủ trong `data/academy/portfolio/HANDOFF.md` trên máy dự án. Kiểm thử riêng bao phủ 324 tổ hợp của 12 đề ở bốn độ rộng.

## Vòng sáu · P13–P15 và web thử prompt

Từ gốc kho, sau khi chạy đúng lệnh học trong bàn giao cục bộ, chạy `node training/portfolio-web.mjs`. Mở [thử prompt](http://127.0.0.1:43815/) hoặc [chấm bài](http://127.0.0.1:43815/cham). Có thể đặt PORTFOLIO_PORT trước khi chạy. Dừng bằng Ctrl+C. Web chỉ đọc hai trang HTML đã tạo, không nhận phiếu hoặc gửi prompt đến dịch vụ ngoài.

Thử “Tạo portfolio kiến trúc sư, tên Minh An.” rồi thêm “ảnh trái, danh sách, serif nghiêng”. Sáu nghề dùng nội dung minh họa P07–P12. Khi tạo prompt.html, Forma xếp hạng từng vùng theo mô hình và đặc trưng của từng nghề. Trình duyệt đọc từ khóa, thay tên và ưu tiên các vùng được chỉ định. Không dùng trang thử này để tính điểm dự đoán trên đề mới.

Trong fieldwork.html, xem cách dùng logo Mộc, bằng chứng UX ở Mua lại và cách tạo tiếng mưa trong Sương. Chấm ba vùng cho từng bài. Từ P10, cần điền hết các ô và đồng ý học cục bộ mới tải được phiếu. Có thể chọn hòa để bỏ qua có chủ ý. Tải portfolio-votes-P13.json khi đủ 3/3. Không suy ra nhãn từ ô bỏ qua.

## Thử ở trang chính Forma

Cần có model.json và features.json đã học trong data/academy/portfolio. Không đưa hai tệp này lên Git. Từ gốc kho, chạy PowerShell trong phiên riêng khi cổng 4178 trống.

~~~powershell
pnpm build
$env:HOST='127.0.0.1'
$env:PORT='4178'
$env:DB_ENGINE='sqlite'
$env:DB_PATH='data/forma-portfolio-local.sqlite'
$env:MODEL_PROVIDER='disabled'
$env:FORMA_PORTFOLIO='1'
pnpm start
~~~

Mở [trang chính](http://127.0.0.1:4178/), giữ **Dựng khung trước**, bấm **Thử prompt Portfolio** rồi Enter. Ví dụ “Tạo portfolio kiến trúc sư, tên Hà An, ảnh bên trái, 3 dự án”. Thử bỏ yêu cầu về ảnh để xem lựa chọn của Forma. Trình chỉnh sửa Portfolio lưu cùng danh sách dự án của phiên này. Bấm Dự án để lưu và quay lại. Tệp ZIP chứa trang HTML độc lập.

Chỉ bật trong chế độ local trên máy cá nhân. Mỗi lần dựng, máy chủ đọc trọng số và đặc trưng của nhóm nghề tương ứng. Từ khóa chọn hồ sơ mẫu, tên, giới thiệu sau “Bio:”, số dự án từ 1 đến 4 và các vùng được chỉ định. Khi thiếu dự đoán, lấy phương án A cho vùng đó. Tệp đính kèm chỉ lưu tham khảo. Không lấy dự án sinh ra làm nhãn huấn luyện. Các mẫu trùng đề chấm có thể ảnh hưởng đánh giá nếu xem trước.

Chạy node tests/portfolio-main-smoke.mjs để kiểm tra trong phiên trình duyệt thử riêng. Kiểm tra thêm pnpm test, node tests/portfolio-smoke.mjs và kiểm thử chung với biến URL trỏ đến máy chủ đang thử.

## Portfolio AI · Sáng tạo

Sau khi chạy lại lệnh học với toàn bộ phiếu còn quyền theo HANDOFF.md, kiểm tra intent.json trong thư mục Academy riêng. Máy chủ đọc tệp này mỗi lượt. Khi chạy thử nội bộ, đặt khóa NHUB và AI_BUDGET_TOKENS trong .env của máy. Chạy từ gốc kho trên máy cá nhân sau khi build.

~~~powershell
$env:HOST='127.0.0.1'
$env:PORT='4179'
$env:DB_ENGINE='sqlite'
$env:DB_PATH='data/forma-portfolio-local.sqlite'
$env:MODEL_PROVIDER='disabled'
$env:FORMA_PORTFOLIO='1'
$env:FORMA_PORTFOLIO_AI='1'
$env:PORTFOLIO_AI_LIMIT='150000'
$env:SECURE_COOKIE='0'
node --env-file=.env server.mjs
~~~

Mở [trang chính](http://127.0.0.1:4179/), chọn Dựng khung trước, bật Portfolio AI · Sáng tạo rồi gửi mô tả. Chế độ này dùng NHUB riêng, không bật các lệnh AI khác. Chỉ nội dung gõ cùng chỉ dẫn tạo trang được gửi đi. Không nhập thông tin riêng chưa được phép chia sẻ. Phiếu, trọng số, lịch sử và ảnh đính kèm không được gửi. Khi bỏ chọn, prompt Portfolio dùng lại luồng cục bộ.

Mô hình ngôn ngữ dự đoán mục tiêu, viết nội dung và lên thứ tự 2–8 mục với 1–8 dự án. Ngoài giới thiệu và tác phẩm còn có các bước, dòng thời gian, cột nội dung, hỏi đáp, đoạn dẫn và ghi chú. Bộ dựng giới hạn kiểu, kiểm tra dữ liệu và hiển thị văn bản đã mã hóa. Kiểm tra kỹ số liệu, kinh nghiệm và hứa hẹn thương mại do AI soạn trước khi chia sẻ. Liên hệ là mô phỏng.

Hàm fitIntent trong [portfolio-intent.mjs](portfolio-intent.mjs) học phân bố lựa chọn theo ba mục tiêu do nhóm phát triển phân loại từ đề. Chuyển A/B/C về chỉ số thiết kế trước khi đếm. Bỏ 001 vì mã khác, chỉ dùng bố cục từ P07, giữ dự án và kiểu chữ tương thích từ P01. Làm trơn nhóm nhỏ theo phân bố chung. Lựa chọn tường minh ưu tiên hơn gu dự đoán. Khi hòa dùng phương án cơ sở. Đây là học lựa chọn cục bộ và suy luận qua API, chưa tinh chỉnh mô hình ngôn ngữ.

Giới hạn dùng chung cho các phiên trên cùng cơ sở dữ liệu là số nhỏ hơn giữa AI_BUDGET_TOKENS và PORTFOLIO_AI_LIMIT. Dự phòng nguyên tử trong token_usage với uid 0. Hạch toán theo usage nếu có, giữ dự phòng khi thiếu usage hay quá thời gian. Không tự gọi lại. Số hạch toán nội bộ khác số dư thật, cần đối soát riêng với NHUB. Không dùng đồng thời với tác vụ khác dùng cùng khóa khi đo phí.

Chạy node tests/creative-main-smoke.mjs để kiểm tra UI bằng phản hồi mô phỏng. Đặt PORTFOLIO_REPLAY đến phản hồi thử nghệ nhân làm đàn nếu có để kiểm tra lại không phát sinh phí. Các kiểm thử tự động không gọi NHUB.
