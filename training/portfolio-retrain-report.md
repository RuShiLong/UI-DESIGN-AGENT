# Forma · Báo cáo rà soát bản sinh viên, đối chiếu Portfolio A–D và thiết lập lại AI tạo wireframe

Ngày 24/12/2026 · Mã gốc đối chiếu `f905753` · Nghiên cứu, cải thiện cục bộ và kiểm chứng trực tiếp qua API Opus 5.5 & Microsoft Edge

**Quyết định người đọc cần đưa ra** — Xác nhận chất lượng wireframe Portfolio sau cải thiện (đã chạy trên máy cục bộ `http://127.0.0.1:4173`), kiểm tra trực tiếp bằng một đề tự nhập mới nếu muốn và đối soát 2 lượt gọi bị từ chối `422` cùng đơn giá thực trên trang quản trị NHUB. Chưa triển khai công khai.

**Làm rõ phương pháp “huấn luyện”** — NHUB (`claude-opus-5.5-high`) chỉ cung cấp API Chat Completions, **không có fine-tuning trọng số model**. “Huấn luyện lại AI” trong phiên này là thiết lập **API grounding có cấu trúc** (thư viện mẫu kiến trúc trích từ Portfolio A–D trong [portfolio-patterns.mjs](portfolio-patterns.mjs), lược đồ khối phong phú, quy tắc chống sao chép mẫu D và quy tắc tuyệt đối không bịa thông tin cá nhân) kết hợp **bộ xếp hạng sở thích cục bộ theo mục tiêu** ([portfolio-intent.mjs](portfolio-intent.mjs)), **trình kết xuất đơn sắc nâng cấp** ([showcase.mjs](showcase.mjs)) và **công cụ sửa trực tiếp** ([PortfolioEditor.jsx](../src/PortfolioEditor.jsx)).

---

## 1. Kiểm tra thực tế bản sinh viên (TRƯỚC) đối chiếu Portfolio A, B, C, D

Đã đọc trực tiếp bản ghi trong SQL Server (`HOANGLONG\SQLEXPRESS / UI DESIGN AGENT`, bảng `dbo.items`, ID `82851b5a-7e53-41f5-82c8-afe1caffb6f0`, `uid: 21`, `token_usage: 1.427`) và dựng đối chiếu với 4 mẫu A, B, C, D từ [portfolioFrames.js](../src/portfolioFrames.js) trên Microsoft Edge ở `1440×900` và `390×844` (dữ liệu đo lưu tại `.tmp/audit-student/before-audit.json`).

### 1.1. Nguyên nhân gốc khiến bản sinh viên chưa đạt
1. **Đi nhầm luồng khung chung**: [server.mjs](../server.mjs) cũ chỉ bật luồng Portfolio khi truyền thủ công `FORMA_PORTFOLIO=1` và `FORMA_PORTFOLIO_AI=1`. Khi chạy mặc định, yêu cầu sinh viên đi vào `/api/v1/agent` (`stage: "frame"`, giới hạn tối đa 4 mục chữ `title`/`subtitle`) → `makeProject()` ([design.js](../src/design.js)) → `Scene` ([Page.jsx](../src/Page.jsx) + [page.css](../src/page.css)).
2. **Lỗi chồng lấn hình học thực tế ở Hero (cả desktop lẫn mobile)**:
   - Trong JSON lưu ở CSDL, tiêu đề hero *"Xin chào, đây là portfolio của tôi"* có `x: 6%`, `y: 31%`, **`w: 78%`** (`6% → 84%`), còn khung `.placeholder` (`ẢNH`) đặt ở `right: 4%`, `top: 16%`, `width: 39%`, `height: 38%` (`57% → 96%`).
   - **Đo trực tiếp ở `1440px`**: hộp tiêu đề `(86, 277) → (1210, 340)` đè thẳng vào hộp `ẢNH` `(821, 143) → (1382, 482)` — vùng chồng **`389 × 63 px` (`24.507 px²`)**.
   - **Đo trực tiếp ở `390px`**: `@container (max-width:550px)` trong `page.css` chỉ đẩy `.placeholder` xuống dưới cho `.light:not(.plain)`, bỏ sót layout mặc định `"left"`. Hộp tiêu đề `(23, 146) → (328, 167)` đè lên hộp `ẢNH` `(222, 76) → (374, 255)` — vùng chồng **`106 × 21 px` (`2.226 px²`)**, chữ *"tôi"* in đè trực tiếp lên chữ *"ẢNH"*.
3. **Cấu trúc nghèo nàn so với A–D**: 4 khối còn lại đều là `plain: true` chỉ chứa đúng 2 nút văn bản (`title` + `text`) trong khung viền đen; riêng *Học vấn* và *Kỹ năng* bị gộp làm 1 khối vì giới hạn 4 mục của `stage: "frame"`.

### 1.2. Bảng so sánh đo thực tế (1440px & 390px)

| Tiêu chí đo trên Edge | Bản sinh viên TRƯỚC (`82851b5a`) | Mẫu A (`portfolioFrames`) | Mẫu B (`portfolioFrames`) | Mẫu C (`portfolioFrames`) | Mẫu D (`portfolioFrames`) | Bản sinh viên SAU (`after-student-exact`) |
|---|---:|---:|---:|---:|---:|---:|
| Nền đơn sắc (`1440px`) | Trắng `#fff` | Tối `#090909` | Trắng `#fff` | Giấy `#f5f5f5` | Tối `#090909` | Trắng `#fff` (`surface=1`) |
| Số phần trang | 5 (gộp Học vấn & Kỹ năng) | 6 | 6 | 6 | 6 | **5 đúng đề** (tách riêng Học vấn & Kỹ năng) |
| Chồng lấn Hero `1440px` | **Có (`389×63 px`)** | 0 | 0 | Có chủ ý (kiểu tạp chí) | 0 | **0** |
| Chồng lấn Hero `390px` | **Có (`106×21 px`)** | 0 | 0 | Có chủ ý (kiểu tạp chí) | 0 | **0** |
| Tràn ngang `1440 / 390 / 320px` | 0 / 0 / — | 0 / 0 / — | 0 / 0 / — | 0 / 0 / — | 0 / 0 / — | **0 / 0 / 0** |
| Ô ảnh chân dung & dự án | 1 (`ẢNH` bị đè) | 8 | 8 | 8 | 8 | **4** (1 chân dung + 3 dự án) |
| Thẻ số liệu (`stats`) | 0 | 3 | 3 | 3 | 3 | **3** (đều để ô chờ `[...]`) |
| Nhãn nổi trên ảnh | 0 | 3 | 1 | 1 | 3 | **2** (`Sinh viên`, `[Ngành học]`) |
| Nút CTA / liên kết hành động | 1 | 4 | 4 | 3 | 4 | **3** (2 CTA hero + nút lưu nháp) + 3 chip hồ sơ |
| Ô kỹ năng đánh số | 0 | 6 | 6 | 6 | 6 | **4** (`01`–`04`, ô chờ) |
| Biểu mẫu liên hệ mẫu | 0 ô nhập | 3 ô nhập | 3 ô nhập | 3 ô nhập | 3 ô nhập | **3 ô nhập** + 3 dải thông tin |
| Không bịa thông tin cá nhân | Đạt | Hồ sơ giả định Minh An | Hồ sơ giả định Minh An | Hồ sơ giả định Minh An | Hồ sơ giả định Minh An | **Đạt** (dùng `[...]` cho toàn bộ trường thiếu) |

---

## 2. Những cải thiện đã triển khai

1. **Sửa triệt để lỗi chồng lấn trên khung khối chung** ([design.js](../src/design.js), [Page.jsx](../src/Page.jsx), [page.css](../src/page.css)):
   - `makeProject()` thu độ rộng `title`/`text` còn `48%` khi dựng khung trắng đen không căn giữa, chừa khoảng cách sạch trước `.placeholder` (`57% → 96%`).
   - `page.css` bổ sung giới hạn `max-width: min(var(--w), 49%)` cho `.scene.wire:not(.plain)` trên màn hình rộng và đẩy `.placeholder` xuống đáy (`bottom: 5%; width: 88%; height: 34%`) trên `@container (max-width:550px)` kết hợp `placement()` xếp dọc brand/link/title/text/button phía trên ô ảnh.
   - Kiểm chứng lại chính JSON dự án sinh viên cũ `82851b5a` cùng `makeProject()` mới: vùng chồng lấn giảm từ `24.507 px²` (`1440px`) và `2.226 px²` (`390px`) xuống **`0 px²`** cả hai kích thước.
2. **Nâng cấp trình kết xuất khung Portfolio đơn sắc lên ngang tầm A–D** ([showcase.mjs](showcase.mjs), [portfolio-actions.js](../src/portfolio-actions.js)):
   - Hỗ trợ **3 tông đơn sắc** (`surface`: `0` tối A/D, `1` sáng B, `2` giấy C), **4 bố cục hero** (`0` ảnh phải, `1` ảnh trái, `2` mục lục nhanh, `3` tạp chí kiểu C không gây đè chữ), **4 kiểu dự án** (`0` lưới 2 cột, `1` nổi bật 2×2 kiểu B/D, `2` danh sách, `3` so le kiểu C) và **3 kiểu chữ** (`0` sans, `1` serif đứng, `2` serif nghiêng).
   - Bổ sung đủ thành phần của A–D: thẻ số liệu (`stats`), chip liên kết (`links`), khối `about` 2 cột kèm dải thông tin (`strips`), thẻ `cards` có biểu tượng đơn sắc, lưới `skills` đánh số, `timeline` 2 cột và khối `contact` 2 cột kèm biểu mẫu lưu nháp cục bộ (`#reach`, vẫn giữ nguyên hộp thoại `#contact` ở chân trang).
   - Sửa lỗi CSS cascade (`reference.navigation` từng đè nền `body` về `#090909` trên ca nền sáng), sửa lỗi cắt logo `bạn].` với tên dạng `[Họ và tên]`, sửa lặp nhãn eyebrow ở `layout=3` và bổ sung bộ nhãn giao diện tiếng Anh khi `lang="en"`.
3. **Thiết lập lại AI qua API Opus 5.5 + nối luồng mặc định & chỉnh sửa đầy đủ** ([agent.mjs](../agent.mjs), [portfolio-patterns.mjs](portfolio-patterns.mjs), [creative-portfolio.mjs](creative-portfolio.mjs), [portfolioIntent.js](../src/portfolioIntent.js), [server.mjs](../server.mjs), [HomeView.jsx](../src/components/HomeView.jsx), [main.jsx](../src/main.jsx), [PortfolioEditor.jsx](../src/PortfolioEditor.jsx)):
   - Chuyển `nhubAgent()` sang `stream: true` (giống cấu hình curl NHUB) để tránh lỗi gateway timeout `504`, vẫn hỗ trợ phản hồi JSON chuẩn cho unit test.
   - Nới lỏng an toàn kiểm tra mảng trang trí (`optList` cắt gọn `badges`, `stats`, `links` về giới hạn hiển thị thay vì từ chối `422` cả bản nháp khi AI trả dư 1 nhãn).
   - Bật sẵn luồng Portfolio cục bộ ở chế độ `local` khi chưa đặt `FORMA_PORTFOLIO=0` và tự động chọn **Portfolio AI** cho prompt portfolio khi máy chủ có `NHUB_API_KEY` + ngân sách (người dùng vẫn có thể bỏ chọn để dùng bộ cục bộ miễn phí).
   - Mở rộng `PortfolioEditor` cho phép đổi tông nền đơn sắc, 4 bố cục, 4 kiểu dự án, 3 kiểu chữ, bật/tắt chân dung, sửa số liệu, thêm/xóa/sắp xếp mục, thêm/xóa dự án, xem `390px`, lưu CSDL và tải gói ZIP độc lập.

---

## 3. Kết quả thử nghiệm thực tế với API Opus 5.5 & Microsoft Edge (5 tình huống đa dạng)

Chạy bằng `.tmp/audit-student/run-live-eval.mjs` (lưu kết quả tại `.tmp/audit-student/live-eval-summary.json`, sổ ngân sách tạm trong bộ nhớ — không ghi rác vào SQL Server hay thay đổi `data/academy/portfolio/*`).

| Ca thử | Mục tiêu & ràng buộc | Cấu hình Opus chọn (`surface/layout/projects/type`) | Thứ tự khối (`sections`) | Kiểm tra Edge `1440/768/390/320px` | Token thực tế (`vào / ra / tổng`) |
|---|---|---|---|---|---:|
| 1. `student-exact` | Đề thật của sinh viên (`82851b5a`), 5 phần, không bịa | `1 (Sáng) / 0 (Ảnh phải) / 0 (Lưới) / 0 (Sans)` | `intro → timeline → skills → work → contact` | 0 tràn, 0 chồng, 0 lỗi JS; `bg #fff` | 2.034 / 1.677 / **3.711** |
| 2. `dev-list-noportrait` | Lập trình viên xin việc, phủ định lưới & ảnh, 3 dự án trước intro | `0 (Tối) / 0 / 2 (Danh sách) / 0 (Sans)`, `portrait=false` | `work → intro → skills → contact` | 0 tràn, 0 chồng, 0 lỗi JS; 0 ảnh chân dung | 1.981 / 1.667 / **3.648** |
| 3. `photo-editorial-en` | Nhiếp ảnh gia EN, triển lãm editorial, 5 bộ ảnh, serif nghiêng | `2 (Giấy) / 3 (Tạp chí C) / 3 (So le C) / 2 (Nghiêng)` | `intro → work → about → contact` | 0 tràn, 0 chồng, 0 lỗi JS; 100% nhãn EN | 1.941 / 1.577 / **3.518** |
| 4. `artisan-commission` | Nghệ nhân **Lê Mây** nhận đơn, giữ tên riêng, ảnh trái, 2 đàn + 3 bước | `1 (Sáng) / 1 (Ảnh trái) / 0 (Lưới) / 1 (Serif đứng)` | `intro → work → steps → about → contact` | 0 tràn, 0 chồng, 0 lỗi JS; giữ `Lê Mây` | 1.976 / 2.672 / **4.648** |
| 5. `designer-dark-d` | UI/UX nền tối, nổi bật dự án đầu / 4 dự án, số liệu, dịch vụ, kỹ năng | `0 (Tối) / 0 (Ảnh phải) / 1 (Nổi bật 2×2) / 0 (Sans)` | `intro → work → cards → skills → about → contact` | 0 tràn, 0 chồng, 0 lỗi JS; thẻ 1 chiếm `2×2` | 1.979 / 2.958 / **4.937** |

- **Tính đa dạng (không sao chép D)**: 5 tình huống tạo ra **5 tổ hợp cấu hình khác nhau hoàn toàn**, phủ đủ 3/3 tông đơn sắc (`Tối`, `Sáng`, `Giấy`), 3/4 bố cục hero (`Ảnh phải`, `Ảnh trái`, `Tạp chí`), 4/4 kiểu dự án (`Lưới`, `Nổi bật 2×2`, `Danh sách`, `So le`) và 3/3 kiểu chữ (`Sans`, `Serif đứng`, `Serif nghiêng`).
- **Tương tác & chỉnh sửa thực tế trong Forma**:
  - Mở hộp thoại dự án bằng bàn phím (`Enter`/`Escape`), mở bằng chạm cảm ứng (`390px`), lưu nháp biểu mẫu liên hệ (`#reach` và `#contact`) và `prefers-reduced-motion: reduce` (`transitionDuration = 0s`) đều đạt `5/5`.
  - Thử trực tiếp `after-student-exact.json` trong `PortfolioEditor` trên Edge: prompt sinh viên tự kích hoạt `Portfolio AI`, đổi tên thành `Nguyễn An`, đổi tông sáng → tối, đổi lưới → nổi bật, thêm dự án thứ 4, chuyển xem `390px` (`0` tràn ngang), lưu/mở lại và tải gói ZIP độc lập thành công (`0` lỗi JS).
- **Kiểm thử tự động của kho mã**:
  - `node --test tests/*.test.mjs`: **25/25 đạt** (gồm 2 test mới cho SSE streaming & khung đơn sắc giàu cấu trúc + kiểm tra chống chồng lấn trong `makeProject`).
  - `vite build` + `node src/buildDashboards.mjs`: **đạt** (`dist/` đã dựng lại và nạp vào máy chủ `http://127.0.0.1:4173`).
  - Smoke Edge: `tests/portfolio-main-smoke.mjs` (**đạt**), `tests/creative-main-smoke.mjs` (**đạt**), kiểm thử chỉnh sửa sinh viên trong `PortfolioEditor` (**đạt**); `tests/smoke.mjs` vượt phần Khám phá/Editor/ZIP và dừng tại lỗi sẵn có của Dashboard 003 đơn `1078` (đã ghi từ 2026-12-23 trong [ui-agent-plan.md](../ui-agent-plan.md)).

---

## 4. Thống kê usage thực tế & phần chi phí chưa xác minh

- **5 lượt gọi Opus 5.5 thành công đã ghi nhận** (qua NHUB streaming `claude-opus-5.5-high`, phản hồi `model: "claude-opus-5.5"`):
  - Tổng: **`9.911` token vào + `10.551` token ra = `20.462` token** (trung bình **~4.092 token/wireframe hoàn chỉnh**).
- **2 lượt gọi bị từ chối cục bộ `422` trước khi sửa ràng buộc `compose()` — CẦN ĐỐI SOÁT RIÊNG**:
  1. Lượt thử 1 của `dev-list-noportrait` (NHUB đã trả JSON nhưng bị `compose()` chặn vì giới hạn `links` 24 ký tự).
  2. Lượt thử 1 của `photo-editorial-en` (NHUB đã trả JSON nhưng bị `compose()` chặn vì `badges` cũ ép đúng 2 phần tử không cắt gọn).
  - Do lỗi `422` ném ra trước bước ghi log ở script thử, **chưa có con số token chính xác của 2 lượt này ở phía máy cục bộ**; cần đối soát trên bảng kê NHUB (khung giờ `2026-12-24 15:39–15:43 +07:00`) để tính đúng tổng chi phí thực.
- **Đơn giá VND/USD**: chưa xác minh (NHUB không trả chi phí trong payload JSON).

---

## 5. Giới hạn còn lại & đề xuất bước tiếp theo

1. **Đảo nhẹ hai nhãn CTA ở ca tiếng Anh `photo-editorial-en`**: Opus đặt `cta` là `"View the five series"` (nút mở liên hệ) và `cta2` là `"Contact about the work"` (nút cuộn tới dự án). Đã bổ sung câu làm rõ vai trò `cta` vs `cta2` vào `PORTFOLIO_INSTRUCTION` (chưa gọi lại API thêm chỉ để thử dòng sửa này).
2. **Suy diễn nhẹ bối cảnh trong câu văn mẫu**: ở `student-exact`, Opus viết *"đang tìm cơ hội thực tập"* trong bio và dùng khung năm `[2023 – 2027]`/`[2020 – 2023]` trong ngoặc vuông dù đề chưa nói tới thực tập; ở `artisan-commission`, Opus giữ `intro` làm khối đầu trang trước `work` thay vì đặt `work` trên cùng (khác với `dev-list-noportrait` có cụm *"lên trước phần giới thiệu"*). Mọi văn bản và thứ tự khối đều chỉnh sửa trực tiếp được trong `PortfolioEditor`.
3. **Phạm vi chỉnh sửa của `PortfolioEditor`**: hỗ trợ sửa nội dung, bố cục, tông đơn sắc, thứ tự và thêm/xóa mục/dự án theo cấu trúc (chưa kéo thả tọa độ tự do từng phần tử như `Editor.jsx`).
4. **Bước tiếp theo**: mở http://127.0.0.1:4173 và thử nhập lại đúng prompt sinh viên của bạn để nghiệm thu trực tiếp bản tạo mới ngay trong Forma; sau đó đối soát bảng kê NHUB cho 2 lượt `422` và quyết định có bổ sung bước hỏi làm rõ mục tiêu (`askGoal`) trước khi dựng vào `HomeView` hay không.
