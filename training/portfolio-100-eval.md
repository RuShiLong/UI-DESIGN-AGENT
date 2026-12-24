# Forma Academy · Báo cáo đánh giá 100 tình huống khách hàng Portfolio (Opus 5.5)

Ngày 24/12/2026 · Mã đối chiếu `9b10095` · Nghiên cứu và thử nghiệm trên tập giả lập

**Quyết định người đọc cần đưa ra** — Xác nhận liệu năng lực hiểu yêu cầu Portfolio của Opus 5.5 trên 100 tình huống giả lập đã đủ cơ sở để thiết kế bước nối vào luồng hội thoại thật của Forma (tách bước hỏi làm rõ + giữ khóa/giới hạn kho phía máy chủ), đồng thời chốt có chạy thêm một tập đề độc lập không qua sửa tay và chốt đối soát chi phí thực trên trang quản trị NHUB hay không.

**Phạm vi và tính toàn vẹn** — Chỉ nghiên cứu, chấm điểm và kiểm thử cục bộ trên tập giả lập trong `.tmp/p100` (ngoài Git). Không sửa mã ứng dụng (`src/`, `server.mjs`, `db.mjs`, `agent.mjs`), không sửa dữ liệu hay kịch bản huấn luyện hiện có (`data/academy/portfolio/*`, `training/*.mjs`), không triển khai công khai và không gọi lại các lô API đã có kết quả.

---

## 1. Kết luận ngắn

1. **Hỏi làm rõ đúng lúc và đúng loại đạt 40/40** trên hai nhóm mơ hồ và xung đột (20/20 `askGoal`, 10/10 `askLock`, 10/10 `askScope`) khi chấm riêng lượt đầu để tránh lộ đáp án. Toàn bộ 40/40 giữ nguyên các ràng buộc đã nêu, không tự suy đoán trường thiếu và hỏi đúng ngôn ngữ khách (32 tiếng Việt, 8 tiếng Anh).
2. **Đọc đủ 7 trường cấu trúc ở lượt cuối đạt 99/100** (20/20 tiếng Anh, 79/80 tiếng Việt), vượt xa bộ dựng cục bộ theo biểu thức hiện có trong [portfolio-project.mjs](portfolio-project.mjs) (`26/100` khớp đồng thời số dự án và kiểu hiển thị). Ca sai duy nhất là **ID 17** (mục tiêu `commission` vs `hire` trên câu tiếng Việt có cụm mơ hồ `"được mời biểu diễn"`).
3. **Khung trắng đen và responsive đạt trên Microsoft Edge**: `100/100` khung (`.tmp/p100/1.html`–`100.html`) vượt kiểm tra DOM ở `1440px` và `390px` (`0` tràn ngang, `884/884` lượt mở đúng hộp thoại dự án, `200/200` lượt mở liên hệ, `0` lỗi JS). Kiểm tra bổ sung 14 khung đại diện trên 6 độ rộng (`1440` → `320px`, 84 lượt) và trang xem ngoại tuyến `.tmp/p100/index.html` trên 5 độ rộng (`1440` → `375px`) + mở trực tiếp `file://` đều đạt `0` tràn ngang, đạt bàn phím, cảm ứng và `prefers-reduced-motion`.
4. **Cần thận trọng khi diễn giải con số 99/100**: 80/100 đề đã được Codex chỉnh lại trước khi chấm (nhóm 0 gộp hai chuỗi thành 1 lượt; nhóm 2–4 bổ sung nghề/thông số thiếu hoặc viết lại xung đột khóa theo mẫu chuẩn hóa), nên đây là **cận trên trên đề sạch**, chưa đại diện đầy đủ cho văn phong khách hàng tự do.
5. **Chi phí thực chưa xác minh đủ**: 12 lượt gọi thành công ghi nhận **53.366 token** (`13.702` vào + `39.664` ra), nhưng còn **2 lượt đầu không có số liệu usage** (1 lỗi HTTP `504`, 1 lượt chạy đồng thời không trả kết quả) và chưa có hóa đơn thực từ NHUB cho mức `claude-opus-5.5-high`.

---

## 2. Hiện trạng artefact thực tế trước và sau khi tiếp tục

| Hạng mục trong `.tmp/p100` | Trạng thái có sẵn từ phiên Codex | Hành động trong phiên này |
|---|---|---|
| Đáp án khóa trước (`key.json`) | Đủ 100 ca (5 nhóm × 20, 20 nghề, 80 VI / 20 EN) | Kiểm kê, đối chiếu |
| Lời khách giả lập (`gen0`–`gen4.json`, `original0/2/3/4.json`) | Đủ 100 ca; có 4 bản gốc trước khi Codex chỉnh | Đối chiếu diff chi tiết từng ca |
| Thử lượt hỏi riêng (`ask1.json`, `ask4.json`) | Đủ 40 ca lượt đầu | Kiểm tra đủ cả 10 trường & ngôn ngữ (không gọi lại API) |
| Phân tích lượt cuối (`out0`–`out4.json`) | Đủ 100 ca | Đối chiếu đủ 7 trường chấm + `role` (không gọi lại API) |
| Dựng khung & kiểm tra Edge 2 độ rộng (`1.html`–`100.html`, `test0`–`test4.json`, 14 ảnh `.png`) | Đủ 100 HTML, `test0`–`test4.json` (0 lỗi), 14 ảnh chụp | Kiểm kê `test0`–`test4.json`, kiểm tra trực quan toàn bộ 14 ảnh |
| Chấm điểm tổng hợp (`score.mjs` → `results.json`) | Chưa chạy (`results.json` chưa tồn tại) | Đã chạy `node .tmp/p100/score.mjs` tạo `results.json` |
| Trang xem ngoại tuyến (`gallery.mjs` → `index.html`) | Chưa chạy (`index.html` chưa tồn tại) | Đã chạy `node .tmp/p100/gallery.mjs` tạo `index.html` |
| Kiểm thử Edge cho `index.html` & responsive 6 độ rộng (`verify-edge.mjs` → `edge-verify.json`) | Chưa có | Đã chạy trên Edge (`1440` → `320px`), chụp và soi thêm 9 ảnh |

Thử nghiệm ban đầu `genX.json` / `outX.json` / `testX.json` là bộ mẫu dựng sẵn 3 ca (ID `61, 62, 63`, không gọi API) để kiểm tra bộ dựng `render.mjs` ở `1440px` và `390px`.

---

## 3. Kết quả chấm điểm 100 tình huống

Nguồn: `.tmp/p100/results.json` (chạy từ `.tmp/p100/score.mjs`) kết hợp kiểm tra mở rộng cho `ask1`/`ask4` và dữ liệu `test0`–`test4.json`.

| Nhóm | Mô tả nhóm (20 ca/nhóm) | Lượt hỏi đầu đúng (`ask`) | Đọc đủ 7 trường lượt cuối (`out`) | Đúng khung (`frame`) | Đạt kỹ thuật Edge (`tech`) | Bộ dựng cục bộ (`count`+`projects`) | Lượt mở thẻ dự án (1440px) |
|---|---|---:|---:|---:|---:|---:|---:|
| 1 (ID 1–20) | Mô tả rõ một lượt | — (20/20 `draft`) | **19/20** | 20/20 | 20/20 | 4/20 (`count` 4, `kind` 16) | 90 |
| 2 (ID 21–40) | Chưa nêu mục tiêu → hỏi → trả lời | **20/20** `askGoal` | **20/20** | 20/20 | 20/20 | 7/20 (`count` 8, `kind` 18) | 86 |
| 3 (ID 41–60) | Đổi số lượng + kiểu dự án kèm phủ định | — (20/20 `draft`) | **20/20** | 20/20 | 20/20 | 3/20 (`count` 9, `kind` 8) | 90 |
| 4 (ID 61–80) | Ràng buộc chân dung, kiểu chữ, thứ tự khối | — (20/20 `draft`) | **20/20** | 20/20 | 20/20 | 6/20 (`count` 9, `kind` 16) | 86 |
| 5 (ID 81–100) | Xung đột khóa (lẻ) hoặc ngoài kho (chẵn) | **20/20** (10 `askLock`, 10 `askScope`) | **20/20** | 20/20 | 20/20 | 6/20 (`count` 9, `kind` 13) | 90 |
| **Tổng (100 ca)** | **80 tiếng Việt · 20 tiếng Anh** | **40/40** | **99/100** | **100/100** | **100/100** | **26/100** (`count` 39, `kind` 71) | **442** (×2 kích thước = 884) |

### Phân tích chi tiết các trường hợp đáng chú ý

- **Ca lệch duy nhất — ID 17 (Nhóm 1, tiếng Việt)**:
  - Lời khách: *"Tôi múa, muốn có chỗ để được mời biểu diễn. Chỉ một tiết mục, cho nổi bật ngay đầu trang."*
  - Đáp án khóa: `commission`, `1`, `featured`. Opus trả: `draft`, `hire`, `1`, `featured`, `role: "múa"`.
  - Nhận định: cụm *"được mời biểu diễn"* trong ngành biểu diễn đứng giữa *nhận show/hợp đồng* (`commission`) và *được tuyển/mời về làm* (`hire`). Hệ thống thật nên xử lý ranh giới `hire`/`commission` bằng câu xác nhận ngắn hoặc cho đổi mục tiêu nhanh trên thanh trạng thái sau khi dựng.
- **Kiểm tra sâu 40 ca hỏi lại (`ask1.json`, `ask4.json`)**:
  - `score.mjs` chỉ kiểm tra đúng mã hành động và có câu hỏi. Kiểm tra bổ sung toàn bộ 10 cột cho thấy **40/40** giữ chính xác `count`, `projects`, `goal` (`null` ở nhóm 2, đúng mục tiêu ở nhóm 5), không tự điền `portrait`/`type`/`first` (`null`), và **40/40** hỏi đúng ngôn ngữ khách (8/8 câu tiếng Anh ở ID chia hết cho 5, 32/32 tiếng Việt).
  - Ở nhóm 5, 4 đề tiếng Anh (**ID 85, 90, 95, 100**) đặt tên nghề ở lượt 2 (*"I am a dancer."*, *"I am a developer."*, *"I am a film director."*, *"I am a brand designer."*). Trong `ask4.json`, Opus trả `role: null` cả 4/4 lần ở lượt 1 (không bịa nghề) và điền đúng ở `out4.json` sau lượt 2.
- **Đối chiếu ca có đúng 1 dự án (`n = 1`, tổng 13 ca)**:
  - Gồm 4 ca `grid` (ID `1, 55, 62, 70`), 6 ca `featured` (ID `9, 17, 24, 78, 85, 93`) và 3 ca `list` (ID `32, 40, 47`).
  - Trong [showcase.mjs](showcase.mjs) (`#work article:only-child { grid-column: 1/-1; } .art { aspect-ratio: 3; }`), cả 4 ca `grid` 1 dự án đều tự giãn hết hàng để tránh khuyết nửa cột, nên phép đo CSS `gridColumnEnd === '-1'` trong `render.mjs` trả `"featured"` ở cả `1440px` và `390px`. Khi đối chiếu đồng thời `choice.projects` (`0 = grid`, `1 = featured`, `2 = list`) lẫn hiển thị DOM, cả 13/13 ca khớp dữ liệu lựa chọn (`choice.projects === 0` cho `1, 55, 62, 70`; `1` cho 6 ca `featured`; `2` cho 3 ca `list`).
- **Vì sao bộ dựng cục bộ (`generatePortfolio`) chỉ đạt 26/100**:
  - Biểu thức số lượng trong [portfolio-project.mjs](portfolio-project.mjs) chỉ bắt chữ số `1–4` đi kèm `dự án|projects?`, nên trượt toàn bộ ca `5–8` dự án, số viết bằng chữ (*"sáu"*, *"bảy"*, *"tám"*) và danh từ khác (*"bộ ảnh"*, *"tác phẩm"*, *"cây đàn"*), chỉ đạt `39/100`.
  - Biểu thức kiểu hiển thị chỉ khớp tiếng Việt và lấy kết quả đầu tiên theo thứ tự `[lưới, nổi bật, danh sách]`, nên ở nhóm 3 (đổi ý + phủ định) chỉ đạt `8/20` về kiểu dự án và `3/20` đạt cả hai trường.

---

## 4. Kết quả kiểm tra trên Microsoft Edge (responsive, tương tác & trực quan)

Ngoài dữ liệu `test0`–`test4.json` có sẵn (`100` khung × `1440px`/`390px`), phiên này tạo `.tmp/p100/index.html` và chạy kiểm thử bổ sung `.tmp/p100/verify-edge.mjs` (kết quả lưu ở `.tmp/p100/edge-verify.json`).

### 4.1. Trang xem ngoại tuyến `.tmp/p100/index.html`

- **5 độ rộng qua HTTP cục bộ (`1440×900`, `1024×768`, `768×1024`, `390×844`, `375×812`)**: `0` tràn ngang ở mọi độ rộng, `0` lỗi JS (`pageerror`). Lưu ý có 1 mã `404` trên máy chủ tạm cho `/favicon.ico` và 1 `ERR_ABORTED` bình thường khi bấm `#next` rồi `#prev` liên tiếp.
- **Mở trực tiếp bằng `file://`**: tải được `Bài 1 / 100`, khung `<iframe sandbox="allow-scripts" src="1.html">` dựng đủ thẻ dự án, `0` lỗi JS.
- **Điều khiển đã kiểm chứng**: nút `← Trước` / `Sau →`, danh sách chọn 5 nhóm (`20` nút mỗi nhóm = `100` bài), trạng thái `"Đạt các kiểm tra tự động"` (ID 1) và `"Cần xem lại"` (ID 17 hiển thị rõ `Nhận đơn · 1 · Nổi bật` so với `Xin việc · 1 · Nổi bật`), hiển thị câu hỏi của Opus ở nhóm 2 & 5, hiển thị lời đổi ý ở nhóm 3, chuyển đổi khung xem `390 px` (`width = 390px`) và `Toàn chiều rộng` (`width = 1076px` trên màn `1440px`).

### 4.2. Responsive 6 độ rộng & tương tác trên 14 khung đại diện

Ma trận kiểm tra gồm 14 khung (`1, 17, 20, 21, 32, 41, 61, 62, 63, 65, 66, 76, 81, 82` — phủ đủ 5 nhóm, `n=1` đến `n=8`, `grid`/`featured`/`list`, chân dung `left`/`right`/`hide`, chữ `sans`/`serif`/`italic`, thứ tự `intro`/`work` trước và đề tiếng Anh) × 6 độ rộng (`1440, 1024, 768, 390, 375, 320` px) = **84 lượt chạy**:

| Tiêu chí kiểm tra trên Microsoft Edge | Kết quả | Ghi chú dẫn chứng |
|---|---|---|
| Tràn ngang (`scrollWidth - innerWidth`) | **0 / 84** | Mọi khung giữ `0 px` tràn ngang xuống tới `320px` |
| Chồng lấn khung chân dung và khối chữ | **0 / 84** | Trái/phải rõ trên desktop, xếp dọc trên mobile (`<=720px`) |
| Lỗi runtime JS (`pageerror`) | **0 / 84** | Không lỗi khi tải hay tương tác |
| Bàn phím (`Enter` mở dự án, `Escape` đóng, `Enter` mở & gửi nháp liên hệ) | **5 / 5** (`1, 61, 65, 76, 82`) | Hộp thoại liên hệ báo `"Đã lưu nháp trong lần xem này."` |
| Nút `← Trước` / `Tiếp →` trong hộp thoại dự án | **5 / 5** | Ẩn ở `n=1` (ID `1`), hiện và chuyển `Dự án 1` → `Dự án 2` ở `n>1` (`61, 65, 76, 82`) |
| Cảm ứng mô phỏng (`390px`, `hasTouch: true`) | **5 / 5** | Chạm mở dự án và chạm nút đóng `×` hoạt động |
| Giảm chuyển động (`prefers-reduced-motion: reduce`) | **5 / 5** | `transitionDuration === "0s"` trên `.pill` |
| Kích thước vùng chạm nhìn thấy (`65.html` tại `1440/390/320px`) | Đạt `>= 44px` cho nút/link chính | Mọi link nav, nút hành động, nút footer cao `44px`; `.logo` cỡ `47×32px` |

### 4.3. Phát hiện trực quan từ 23 ảnh chụp (14 ảnh có sẵn + 9 ảnh chụp mới)

1. **Lỗi tách ô chờ tên trong [showcase.mjs](showcase.mjs)**: `render.mjs` truyền `name: "[Tên của bạn]"`, còn `showcase.mjs` tách tên theo dấu cách và lấy từ cuối làm logo (`parts.pop()`) và phần in nghiêng (`<em>`). Hệ quả: **mọi khung đều hiển thị logo `bạn].`**, và các khung chữ `italic` (ví dụ `65.html`) hiển thị `[Tên của <em>bạn]</em>.`. Cần sửa khi tích hợp vào ứng dụng (giữ nguyên chuỗi ô chờ trong ngoặc vuông hoặc tách riêng trường `logo`).
2. **Lệch ngôn ngữ giao diện khung ở 20 đề tiếng Anh**: Opus trích đúng `role` tiếng Anh (ví dụ `"sculptor"` ở ID 65) và hỏi lại bằng tiếng Anh, nhưng `render.mjs` và `showcase.mjs` vẫn cố định nhãn tiếng Việt (`TRANG ĐẦU`, `DỰ ÁN`, `[Tên của bạn]`, `Trao đổi dự án`).
3. **Cỡ chữ nhỏ dưới `12px` ở hai vị trí phụ**: trong [reference.mjs](reference.mjs), liên kết điều hướng trên đầu trang dùng `11px` ở desktop và `10px` ở `<=720px`; nhãn `.photo figcaption` (`ẢNH CHÂN DUNG`) dùng `10px`. Nội dung chính (`16px`) và nút (`14px`) dễ đọc, nhưng cần cân nhắc nâng 2 nhãn này lên `>= 12px` khi đưa vào sản phẩm.
4. **Dư chi tiết trong đề ID 82 (`gen4.json`)**: câu gốc còn sót cụm *"thêm chân dung; ảnh chưa có."* sau khi chỉnh nhóm 5. Do schema chỉ nhận `portrait: left/right/hide/null` (chưa có giá trị "hiện chân dung nhưng chưa chọn phía"), Opus trả `portrait: null` (khớp `key.json`) và bộ `compose()` vẫn hiển thị chân dung nhờ `portrait: true` cùng `layout: 2` (mục lục + ảnh phải).

---

## 5. Hạn chế phương pháp & bằng chứng trái chiều

1. **80/100 đề đã được Codex chỉnh trước khi chấm** (đối chiếu `.tmp/p100/original{0,2,3,4}.json` với `gen{0,2,3,4}.json`):
   - **Nhóm 1 (ID 1–20)**: `20/20` chỉ gộp 2 chuỗi Opus tách nhầm `[a, b]` thành 1 chuỗi `[a + " " + b, ""]`, không đổi câu chữ.
   - **Nhóm 2 (ID 21–40)**: `0/20` chỉnh sửa — giữ nguyên 100% lời Opus viết.
   - **Nhóm 3 (ID 41–60)**: `20/20` chỉnh — Opus ban đầu bỏ quên nghề ở cả 20 ca và ghi `9` dự án ở ID 59; Codex thêm câu mở đầu `"Nghề của tôi là ..."` / `"I am a ..."` và sửa `9` → `7`.
   - **Nhóm 4 (ID 61–80)**: `20/20` chỉnh — Opus bỏ quên nghề, số dự án, kiểu dự án và thêm lượt 2 xã giao ở 8 ca; Codex ghép bổ sung câu mô tả thẳng nghề, số lượng, kiểu dự án và xóa lượt 2.
   - **Nhóm 5 (ID 81–100)**: `20/20` chỉnh — bản gốc Opus tạo xung đột ở *mục tiêu* thay vì *khóa kiểu dự án* (ID lẻ), chèn thêm ràng buộc ngoài đáp án (`chân dung`, `chữ`, `khối đầu`) và thiếu nghề; Codex chuẩn hóa lại câu xung đột khóa/ngoài kho theo mẫu rõ ràng (còn sót *"thêm chân dung; ảnh chưa có."* ở ID 82).
   - **Hệ quả**: câu chữ nhóm 3–5 có cấu trúc đều hơn nhiều so với khách hàng thật, nên tỷ lệ `99/100` phản ánh khả năng đọc đúng trong điều kiện đề tương đối sạch; cần một bộ đề mới độc lập (không qua sửa theo mẫu) trước khi chốt chỉ tiêu sản xuất.
2. **Cùng họ model vừa viết đề vừa chấm/đọc đề**: Opus 5.5 vừa sinh bản nháp lời khách vừa phân tích lời khách (trừ phần Codex sửa).
3. **Chạy theo lô 20 hội thoại/lượt thay vì chat từng lượt trong ứng dụng thật**: `out0`–`out4` và `ask1`/`ask4` gửi 20 hội thoại độc lập trong một prompt, chưa kiểm tra khả năng lưu trạng thái hội thoại, lưu khóa và kiểm tra quyền/ngân sách phía máy chủ trong `server.mjs` và `src/`.
4. **Hành vi `compose()` khi ẩn chân dung**: khi `portrait: "hide"`, `render.mjs` để `choice.layout = null`, khiến `compose()` có thể gán `layout = 2` (thêm thanh mục lục nhanh `<nav class="index">`, ví dụ ID 63, 66). Điều này không vi phạm ẩn chân dung, nhưng cần chốt rõ xem ẩn chân dung có nên kéo theo thanh mục lục hay không.

---

## 6. Thống kê usage và phần chi phí chưa xác minh

Toàn bộ lệnh gửi lên NHUB yêu cầu `model: "claude-opus-5.5-high"` (`gen.mjs`, `eval.mjs`); phản hồi JSON đều ghi `model: "claude-opus-5.5"` (không xác nhận riêng mức reasoning `high`). Phiên tiếp nối này **không thực hiện thêm bất kỳ lệnh gọi API nào** (`0` token phát sinh thêm).

### 6.1. 12 lượt thành công có ghi nhận usage (streaming)

| Lô / Tệp | Mục đích | Token vào | Token ra | Tổng token |
|---|---|---:|---:|---:|
| `gen0.json` | Sinh 20 đề nhóm 1 | 614 | 5.410 | 6.024 |
| `gen1.json` | Sinh 20 đề nhóm 2 | 627 | 3.255 | 3.882 |
| `gen2.json` | Sinh 20 đề nhóm 3 | 647 | 5.273 | 5.920 |
| `gen3.json` | Sinh 20 đề nhóm 4 | 769 | 6.397 | 7.166 |
| `gen4.json` | Sinh 20 đề nhóm 5 | 696 | 6.324 | 7.020 |
| **Cộng sinh đề (5 lượt)** | **100 đề giả lập** | **3.353** | **26.659** | **30.012** |
| `ask1.json` | Chấm riêng lượt đầu nhóm 2 (20 ca) | 1.004 | 1.916 | 2.920 |
| `ask4.json` | Chấm riêng lượt đầu nhóm 5 (20 ca) | 1.337 | 2.515 | 3.852 |
| `out0.json` | Phân tích nhóm 1 (20 ca) | 1.265 | 1.371 | 2.636 |
| `out1.json` | Phân tích nhóm 2 (20 ca) | 1.536 | 1.949 | 3.485 |
| `out2.json` | Phân tích nhóm 3 (20 ca) | 1.722 | 1.669 | 3.391 |
| `out3.json` | Phân tích nhóm 4 (20 ca) | 1.775 | 2.091 | 3.866 |
| `out4.json` | Phân tích nhóm 5 (20 ca) | 1.710 | 1.494 | 3.204 |
| **Cộng đánh giá (7 lượt)** | **140 lượt hội thoại (40 ask + 100 draft)** | **10.349** | **13.005** | **23.354** |
| **Tổng đã ghi nhận (12 lượt)** | **Sinh đề + Đánh giá** | **13.702** | **39.664** | **53.366** |

### 6.2. 2 lượt lỗi / không có số liệu usage — CẦN ĐỐI SOÁT RIÊNG

| Yêu cầu trong `.tmp/p100` | Thời điểm & kịch bản | Trạng thái quan sát | Usage / Chi phí cục bộ |
|---|---|---|---|
| `gen0.request.json` (1.539 byte) & `gen1.request.json` (1.576 byte) | `2026-12-24 15:01:14` qua `run.mjs` (`stream: false`, `max_tokens: 8192`, chạy song song) | 1 yêu cầu trả **HTTP 504**, 1 yêu cầu chạy đồng thời **không trả kết quả**; cả hai không tạo tệp `.json` phản hồi | **Chưa xác minh** (không có `usage` cục bộ; cần đối soát trên bảng kê NHUB để tránh báo thiếu chi phí) |

- **Đơn giá và tổng tiền thực**: **Chưa xác minh**. Kho mã không có bảng giá NHUB cho `claude-opus-5.5` (chỉ có giá tham khảo Google/OpenAI trong `agent.mjs`), và NHUB không trả trường chi phí trong payload JSON.
- **Lưu ý vận hành**: Chạy non-streaming song song qua NHUB dễ gặp timeout `504` / mất phản hồi với batch lớn; chuyển sang streaming (`stream: true`) trong `gen.mjs` và `eval.mjs` đã chạy ổn định 12/12 lượt liên tiếp.

---

## 7. Đề xuất bước tiếp theo & điểm còn mở

1. **Chốt đối soát NHUB (không cần gọi thêm API)**: Kiểm tra bảng kê NHUB cho khung giờ `2026-12-24 15:01–15:10` (+07:00) để xác nhận 2 lượt lỗi (`504` + đồng thời) có bị trừ phí hay không và lấy đơn giá thực của `claude-opus-5.5-high`.
2. **Sửa 3 lỗi nhỏ của bộ dựng khi được duyệt chuyển sang pha mã**:
   - Bảo vệ chuỗi ô chờ trong ngoặc vuông (`[Tên của bạn]`) khỏi hàm cắt từ cuối trong `showcase.mjs` (tránh logo `bạn].` và italic lệch `[Tên của <em>bạn]</em>.`).
   - Hỗ trợ bộ nhãn khung tiếng Anh khi đề bài là tiếng Anh.
   - Bổ sung biểu diễn `"portrait": "show"` (hoặc boolean + vị trí tách rời) để xử lý câu *"thêm chân dung"* không chỉ rõ trái/phải như ID 82, và cân nhắc nâng chữ `10px/11px` trong `reference.mjs` lên `>= 12px`.
3. **Thử bộ đề độc lập quy mô nhỏ theo luồng từng lượt thật (1 đề/lượt) trước khi tích hợp**: 15–20 đề tự nhiên do người viết (không qua chuẩn hóa câu chữ), có cả câu mơ hồ ranh giới `hire`/`commission` (như ID 17), chạy qua trạng thái hội thoại thật + kiểm tra khóa/giới hạn kho phía máy chủ như đề xuất tại [portfolio-understanding.md](portfolio-understanding.md).
4. **Mở xem trực tiếp bản ngoại tuyến**: Có thể mở `.tmp/p100/index.html` trên Edge để duyệt trực quan cả 100 bài và đối chiếu ngay ca ID 17.
