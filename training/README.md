# Xếp hạng gu thiết kế cục bộ

Công cụ thử nghiệm ngoại tuyến cho các khung giới thiệu 001 và 002 trong Forma. Node 24, pnpm 11 và Microsoft Edge. Không cần khóa API. Web và dịch vụ tạo nội dung không đọc hồ sơ này. Không tự động đưa kết quả vào kho chung.

## Đầu vào riêng

Tạo data/academy/choices.json tại thư mục gốc trên máy riêng. Mỗi phần tử gồm mã bài duy nhất, localTraining chỉ bật khi được phép, candidates là danh sách ID khung cùng đề bài, choices là ID được chọn riêng cho layout, projects và typography. Định dạng ví dụ giả lập, thay các mã bằng ID của khung thực tế trong danh mục.

~~~json
[
  {
    "id": "example",
    "localTraining": false,
    "candidates": ["first", "second", "third"],
    "choices": {"layout": "second", "projects": "third", "typography": "first"}
  }
]
~~~

Không tính bản phối từ chính các phương án đã chọn thành quan sát độc lập. Không coi phương án còn lại là thiết kế xấu. Mỗi bài có trọng số ngang nhau.

## Chạy thử

~~~sh
node training/academy.mjs train
node training/academy.mjs rank showcase architecture-002-a architecture-002-b architecture-002-c
~~~

Lệnh train đo DOM của khung HTML tích hợp trong Edge ngoại tuyến ở 1440 và 390 px. Ba mô hình lựa chọn có điều kiện học trọng số tuyến tính riêng bằng cực tiểu hóa log loss có điều chuẩn L2. Không dùng tên khung hay chữ A/B/C làm đặc trưng. Dữ liệu và kết quả chỉ lưu trong data/academy, không đưa vào Git hay Docker.

- observations.json chứa số đo và nhãn theo vùng.
- model.json chứa trọng số và thông tin đối chiếu quyền, giữ tệp này riêng tư.
- validation.json tách kết quả trên bài đã học (replay) và kết quả luân phiên giữ lại từng bài (validation). Chỉ một bài thì chưa có kiểm tra chéo.

Lệnh rank trả thứ tự từng vùng và điểm tương đối trong nhóm, không phải phần trăm chất lượng. Trả null khi hòa. Chỉ dùng với khung giới thiệu có cùng cấu trúc đo. Muốn thêm dạng khung khác, cần đối chiếu bộ chọn trong measure trước. Mục đích khác showcase bị chặn bằng quy tắc. API recommend cho phép bỏ qua vùng đã chọn hoặc khóa bằng skip. Không tự ghép hoặc sửa trang.

Khi rút quyền, đặt localTraining thành false. Lệnh rank từ chối hồ sơ cũ nếu phản hồi đã đổi. Huấn luyện lại để thay các tệp dẫn xuất. Nếu rút hết quyền, xóa các tệp dẫn xuất và bản sao riêng theo phạm vi yêu cầu. Chỉ mục, thời hạn lưu, phân quyền nhóm và tinh chỉnh model nhà cung cấp nằm ngoài thử nghiệm này.
