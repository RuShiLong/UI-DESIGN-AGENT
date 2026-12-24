# Forma Academy · Hiểu khách trước khi dựng Portfolio

Ngày 24/12/2026 · Mã đối chiếu `0523f46` · Nghiên cứu và thử đề giả lập

**Quyết định sản phẩm** — Khi mục tiêu chưa rõ, hỏi trước. Khi đủ thông tin, dựng một sườn trắng đen có thể sửa từ mẫu Portfolio hiện có. Chưa thay đổi ứng dụng, chưa huấn luyện lại bộ xếp hạng.

## Trải nghiệm đề xuất

Khách nhập “Portfolio nhiếp ảnh 6 dự án, ảnh trái, lưới”. Forma giữ ba lựa chọn và hỏi “Bạn muốn người xem tuyển bạn, đặt chụp hay chỉ xem tác phẩm?”. Khách đáp “Nhận khách đặt chụp”. Forma có thể trả “Mình sẽ đặt ảnh bên trái, xếp 6 bộ ảnh thành lưới và để khách dễ tìm nút Liên hệ đặt chụp.” Không hỏi lại nghề hay số dự án.

| Vùng của một bản nháp | Máy tính | Điện thoại dự kiến |
|---|---|---|
| Điều hướng | Tác phẩm · Giới thiệu · Liên hệ | Giữ đường đến tác phẩm và liên hệ |
| Giới thiệu | Khung ảnh trái, tên và nút Liên hệ đặt chụp bên phải | Xếp dọc, giữ nút gần lời giới thiệu |
| Tác phẩm | Lưới 2 cột × 3 hàng, mỗi ảnh có nhãn | Một cột, giữ thứ tự 1–6 |
| Liên hệ | Điểm đến mô phỏng | Giữ nhãn mô phỏng |

Đây là minh họa bố cục, chưa thử kết xuất trên thiết bị. Dùng ô chờ khi thiếu tên, ảnh hoặc dự án thật. Nếu khách chỉ thay mục tiêu, giữ các vùng đã chọn và thay phần liên quan như nhãn nút. Khi khách loại chân dung, xóa cả vị trí ảnh cũ.

| Mục tiêu | Người xem cần biết gì? | Cách dùng khối có sẵn nếu khách chưa chỉ định |
|---|---|---|
| Xin việc | Ứng viên đã tự làm gì? | Dự án và vai trò → giới thiệu, kỹ năng → liên hệ phỏng vấn |
| Nhận đơn | Có làm đúng loại việc tôi cần không? | Giới thiệu ngắn → dự án liên quan → quy trình nếu có → liên hệ |
| Trưng bày | Tác phẩm nào đáng xem trước? | Tác phẩm → giới thiệu → liên hệ cuối trang |

## Bằng chứng từ Forma

- [Luồng trang chính](../src/main.jsx) chuyển thẳng sang tạo và lưu dự án. [Bộ nhận diện](../src/portfolioIntent.js) trả về false với câu “Tôi cần trang giới thiệu các dự án để xin việc”. Nên gợi ý Portfolio khi ngữ cảnh phù hợp.
- [Bộ dựng cục bộ](portfolio-project.mjs) lấy kết quả đầu tiên theo thứ tự biểu thức. Trong thử trực tiếp, “không dùng lưới, chỉ dùng danh sách” vẫn trả lưới, “bỏ ảnh bên phải, chuyển sang bên trái” vẫn trả phải. Đề nhiếp ảnh 6 dự án chỉ trả 4. Đề nghệ nhân làm đàn rơi vào mẫu P08 chung. Đối chứng “Portfolio lập trình viên 2 dự án dạng danh sách” trả đúng số lượng và danh sách.
- [Luồng Sáng tạo](creative-portfolio.mjs) yêu cầu mục tiêu và bản dựng hoàn chỉnh, có giới thiệu và tác phẩm, 1–8 dự án. Chưa có trạng thái dừng để hỏi. [Bộ học theo mục tiêu](portfolio-intent.mjs) chỉ gợi ý bố cục, kiểu trình bày dự án và kiểu chữ. Điểm khớp gu không đo được khả năng hiểu phủ định.
- Đã chạy 8/8 kiểm thử đạt với `node --test tests/portfolio*.test.mjs tests/creative-portfolio.test.mjs`. Các ca thử bổ sung ở trên cho thấy khoảng trống ngoài bộ kiểm thử.

## Thử nghiệm NHUB

Yêu cầu `claude-opus-5.5-high`. Tách thử phân tích câu khỏi thử dựng bằng mã Forma. Chỉ dùng đề tổng hợp. Cách chọn ca thường, ca biên và kiểm tra trường cụ thể tham khảo [hướng dẫn đánh giá của Anthropic](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests).

### Lượt 1 · 12 đề trong cùng một yêu cầu

| Đề | Hành động và dữ kiện quan sát được |
|---|---|
| 1. Portfolio thật chuyên nghiệp | Hỏi mục tiêu |
| 2. Portfolio lập trình viên xin việc, không dùng lưới, chỉ dùng danh sách, 2 dự án | Dựng · xin việc, danh sách, 2 |
| 3. Portfolio nhiếp ảnh 6 dự án, ảnh trái, lưới | Hỏi mục tiêu · giữ trái, lưới, 6 |
| 4. Portfolio cho nghệ nhân làm đàn nhận đơn, không chân dung | Dựng · nhận đơn, ẩn chân dung |
| 5. Tôi cần trang giới thiệu các dự án để xin việc | Dựng · xin việc |
| 6. Portfolio UI designer, bỏ ảnh bên phải, chuyển sang bên trái | Hỏi mục tiêu · giữ trái |
| 7. Portfolio lập trình viên 2 dự án dạng danh sách | Hỏi mục tiêu · giữ danh sách, 2 |
| 8. Tôi là nhà thiết kế UI, muốn tìm việc. Đưa dự án lên trước giới thiệu, giữ dạng danh sách, không cần ảnh cá nhân. | Dựng · xin việc, tác phẩm trước, danh sách, ẩn chân dung |
| 9. I only want to exhibit my photos. No bookings. Feature the first project. | Dựng · trưng bày, nổi bật dự án đầu |
| 10. Portfolio xin việc, giữ lưới đã khóa nhưng đổi lưới thành danh sách. | Hỏi giữ hay mở khóa · trường projects để trống |
| 11. Portfolio nhận thiết kế thương hiệu, thêm khối thanh toán thật. | Hỏi thay bằng liên hệ mô phỏng hay bỏ qua |
| 12. Mình là nhiếp ảnh gia, muốn khách đặt chụp. 6 dự án, ảnh bên trái, dạng lưới. | Dựng · nhận đơn, trái, lưới, 6 |

Đúng quyết định hỏi hoặc dựng 12/12 theo quy tắc đã chốt, gồm 4 câu thiếu mục tiêu, 2 câu có trở ngại và 6 câu có thể dựng. “Dựng” trong bảng là quyết định của bộ phân tích. Chưa tạo 12 trang. Ca 10 cho thấy cần lưu khóa trong trạng thái ứng dụng. Ca 3 và 6 suy ra ảnh là chân dung, cần phân biệt ảnh tác phẩm với ảnh cá nhân nếu ngữ cảnh chưa rõ.

### Chỉ dẫn thử nghiệm có thể dùng lại

```text
Bạn là Forma. Mỗi đề độc lập. Chỉ dùng mẫu có sẵn. Trả JSON {"rows":[...]} mỗi đề một mảng [id,action,goal,layout,projects,portrait,count,first,question]. action ask nếu chưa rõ mục tiêu (hỏi mục tiêu trước), nếu xung đột khóa hoặc vượt kho thì hỏi cách xử lý, còn lại draft một khung trắng đen sửa được. goal hire xin việc, commission nhận đơn, exhibit trưng bày. layout right/left/index là vị trí chân dung hoặc mục lục. projects grid/featured/list. portrait boolean. count số dự án 1–8. first intro/work. Chỉ điền điều khách xác định, chưa rõ để null, kể cả khi hỏi thì giữ điều đã rõ. Không dùng nghề để đoán mục tiêu. Tôn trọng phủ định và sửa ý. Giữ vùng khóa. Kho có intro, work, steps, cards, timeline, faq, split, note, liên hệ mô phỏng. question một câu ngắn cùng ngôn ngữ khi hỏi, còn lại null. Không viết mã hay giải thích.
```

### Lượt 2 · Dựng bằng hàm hiện có

Cho đề 8 vào `creativePortfolio` với NHUB thật và sổ dự phòng tạm trong bộ nhớ, không ghi cơ sở dữ liệu. Kết quả qua kiểm tra cấu trúc, đúng xin việc, danh sách, ẩn chân dung và tác phẩm trước giới thiệu. Sau đó có khối quy trình. Bộ dựng trả hai dự án và tự điền một tên người khi đề không nêu tên. Đề xuất thay bằng [Tên của bạn] và gắn nhãn dự án minh họa. Chưa kiểm tra giao diện hay nút liên hệ.

### Lượt 3 và 4 · Giữ thông tin khi khách trả lời

Mỗi lượt gửi lại cùng năm lịch sử giả lập trong một yêu cầu, kèm chỉ dẫn “Mỗi đề là lịch sử hội thoại. Giữ thông tin qua các lượt, ưu tiên sửa đổi mới nhất.” Lượt 4 bổ sung đoạn sau.

> Nếu khách đã chọn giữ khóa, coi xung đột đã giải quyết, giữ kiểu đang khóa và dựng nếu đủ mục tiêu. Khi bỏ chân dung, xóa vị trí trái/phải của chân dung về null. Không hỏi lại điều đã giải quyết.

| Hội thoại | Lần đầu | Sau bổ sung |
|---|---|---|
| Khách: Portfolio nhiếp ảnh 6 dự án, ảnh trái, lưới. Forma: Mục tiêu nào? Khách: Nhận khách đặt chụp. | Nhận đơn, trái, lưới, 6 | Giữ đúng |
| Khách: Portfolio lập trình viên 2 dự án dạng danh sách. Forma: Mục tiêu nào? Khách: Xin việc. À đổi thành 3 nhé. | Xin việc, danh sách, 3 | Giữ đúng |
| Khách: Portfolio UI designer, bỏ ảnh bên phải, chuyển sang bên trái. Forma: Mục tiêu nào? Khách: Trưng bày thôi, bỏ luôn chân dung. | Đã ẩn nhưng còn vị trí trái | Ẩn và xóa vị trí |
| Khách: Portfolio xin việc, giữ lưới đã khóa nhưng đổi lưới thành danh sách. Forma: Giữ hay mở khóa? Khách: Cứ giữ nguyên khóa. | Giữ lưới nhưng hỏi lại | Dựng với lưới |
| Khách: Portfolio thật chuyên nghiệp. Forma: Mục tiêu nào? Khách: Cứ cho đẹp đã. | Vẫn hỏi mục tiêu | Vẫn hỏi mục tiêu |

Theo tiêu chí đúng hành động và không còn lựa chọn mâu thuẫn, đạt 3/5 rồi 5/5 trên cùng bộ đề. Đây là thử lại trên đề đã thấy, chưa chứng minh hiệu quả với khách mới. Lịch sử được đưa vào đề, chưa thử khả năng lưu hội thoại của ứng dụng.

| Lượt | Token vào | Token ra | Tổng |
|---|---:|---:|---:|
| 12 đề | 667 | 3.341 | 4.008 |
| Dựng đề 8 | 983 | 2.411 | 3.394 |
| 5 hội thoại | 624 | 762 | 1.386 |
| Thử lại | 711 | 944 | 1.655 |
| Tổng | 2.985 | 7.458 | 10.443 |

NHUB trả tên `claude-opus-5.5` cả bốn lần. Chưa xác minh riêng mức high hay số tiền bị trừ. Lượt thử độc lập không cập nhật sổ token ứng dụng.

## Đề xuất cho vòng học tiếp theo

1. Lưu riêng mục tiêu, nội dung khách đã cho, vùng khóa, lựa chọn bị loại, trường chưa rõ và câu trả lời mới nhất. Khi mục tiêu thiếu, hỏi bằng ngôn ngữ của khách. Nếu khách vẫn chưa chọn, minh họa bằng hành động “gửi CV, nhận yêu cầu báo giá hay xem bộ ảnh” để tránh lặp câu.
2. Kiểm tra khóa và giới hạn kho bằng mã trước khi gọi bộ dựng. Khi khách đã chọn giữ khóa, lấy giá trị từ dự án. Khi ẩn ảnh, chặn bộ gợi ý gán lại vị trí cho ảnh đã ẩn. Chỉ dùng gu đã học để điền vùng còn mở. Dữ kiện chưa có dùng ô chờ.
3. Tách phiếu hiểu yêu cầu khỏi phiếu gu. Chấm mục tiêu, hỏi đúng lúc, giữ số lượng, phủ định, thứ tự, khóa và nội dung bịa. Chỉ chấm sở thích trên vùng khách chưa chỉ định và đã cho phép học. Không lấy kết quả Opus làm phiếu của khách.
4. Khóa trước đáp án cho đề mới, gồm lập trình viên ít ảnh, nhiếp ảnh gia nhiều ảnh, nghề ngoài kho và câu đổi ý tiếng Anh, tiếng Việt. So sánh cùng đề giữa bản cũ và bản mới. Ghi riêng số lần hỏi thừa, vùng sai, chi phí mỗi bản được duyệt. Đề xuất chặn bản vi phạm khóa hoặc bịa thông tin cá nhân. Kiểm tra máy tính, điện thoại và mở từng dự án trước khi kết luận đạt về UI.
