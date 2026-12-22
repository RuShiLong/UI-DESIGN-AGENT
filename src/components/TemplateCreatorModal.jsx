import React, { useState, useEffect, useRef } from "react";
import { Upload, Code2, LayoutTemplate, ImagePlus, X, Sparkles } from "lucide-react";
import { TOPICS, FILTER_FACETS } from "../catalog";
import { STYLE_PRESETS, makeProject, uid } from "../design";
import { sample } from "../io";

export function wrapHtmlDocument(html, title = "Forma Template") {
  const raw = String(html || "").trim();
  if (!raw) return "";
  if (/<!doctype|<html/i.test(raw)) return raw;
  const safeTitle = title.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeTitle}</title><style>*,*::before,*::after{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#0b0b0d;color:#f4f4f6}</style></head><body>${raw}</body></html>`;
}

function isSafeTemplateUrl(url) {
  return (
    typeof url === "string" &&
    /^\/templates\/[a-z0-9/_-]+\.html$/i.test(url) &&
    !url.includes("..")
  );
}

export function HtmlCardThumb({ html, title, previewImage }) {
  const boxRef = useRef(null);
  const [scale, setScale] = useState(0.26);

  useEffect(() => {
    if (previewImage) return;
    const el = boxRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(Math.max(0.12, w / 1280));
    };
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
  }, [previewImage]);

  if (previewImage) {
    return (
      <div className="html-thumb-stage">
        <img
          src={previewImage}
          alt={title || "Xem trước mẫu HTML"}
          className="html-thumb-img"
        />
      </div>
    );
  }

  return (
    <div ref={boxRef} className="html-thumb-stage">
      <iframe
        sandbox=""
        title={title || "Xem trước mẫu HTML"}
        srcDoc={wrapHtmlDocument(html, title)}
        className="html-thumb-iframe"
        style={{ transform: `scale(${scale})` }}
        tabIndex={-1}
      />
    </div>
  );
}

export function HtmlPreviewFrame({
  html,
  previewUrl,
  interactive = false,
  title,
  mobile = false,
}) {
  const useLiveUrl = interactive && isSafeTemplateUrl(previewUrl);
  return (
    <div
      className={"html-preview-shell " + (mobile ? "is-mobile" : "")}
      style={{ maxWidth: mobile ? 380 : undefined }}
    >
      {useLiveUrl ? (
        <iframe
          key={`${previewUrl}-${mobile ? "m" : "d"}`}
          sandbox="allow-scripts"
          src={previewUrl}
          title={title || "Xem trước mẫu tương tác"}
          className="html-preview-iframe"
        />
      ) : (
        <iframe
          sandbox=""
          title={title || "Xem trước toàn trang"}
          // Fragment links in srcdoc otherwise resolve against the host app URL.
          srcDoc={wrapHtmlDocument(html, title).replace(
            /(<a\b[^>]*?\shref=["'])#/gi,
            "$1about:srcdoc#",
          )}
          className="html-preview-iframe"
        />
      )}
    </div>
  );
}

const STARTER_HTML_SKELETON = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #0e0e11; color: #f4f4f6; }
    .hero { min-height: 100vh; padding: 64px 8%; display: flex; flex-direction: column; justify-content: center; gap: 20px; }
    .tag { font-size: 13px; letter-spacing: .08em; text-transform: uppercase; color: #9a9aa6; }
    h1 { margin: 0; font-size: clamp(36px, 6vw, 72px); line-height: 1.05; letter-spacing: -.03em; max-width: 14ch; }
    p { margin: 0; max-width: 52ch; color: #b5b5c2; font-size: 18px; line-height: 1.6; }
    .cta { display: inline-block; width: fit-content; padding: 14px 26px; border-radius: 999px; background: #f4f4f6; color: #0e0e11; font-weight: 600; text-decoration: none; }
  </style>
</head>
<body>
  <main class="hero">
    <span class="tag">FORMA TEMPLATE</span>
    <h1>Tiêu đề trang mẫu của bạn</h1>
    <p>Thay nội dung, bố cục và CSS tại đây để lưu vào kho mẫu riêng trong cơ sở dữ liệu SQL Server.</p>
    <a class="cta" href="#more">Khám phá ngay →</a>
  </main>
</body>
</html>`;

export default function TemplateCreatorModal({
  Modal,
  defaultKind = "template",
  editingItem = null,
  onClose,
  onSave,
  run,
}) {
  const isEditing = Boolean(editingItem);
  const [kind, setKind] = useState(editingItem?.kind || defaultKind);
  const [format, setFormat] = useState(
    editingItem?.format || (editingItem?.html ? "html" : "html"),
  );
  const [name, setName] = useState(editingItem?.name || "");
  const [topicId, setTopicId] = useState(editingItem?.topicId || TOPICS[0].id);
  const [styleTag, setStyleTag] = useState(
    editingItem?.styleTag || FILTER_FACETS.style[0],
  );
  const [colorTone, setColorTone] = useState(
    editingItem?.colorTone || FILTER_FACETS.color[0],
  );
  const [layoutTag, setLayoutTag] = useState(
    editingItem?.layoutTag || FILTER_FACETS.layout[0],
  );
  const [tagsText, setTagsText] = useState(
    Array.isArray(editingItem?.tags) ? editingItem.tags.join(", ") : "",
  );
  const [html, setHtml] = useState(editingItem?.html || "");

  // Cấu hình khởi tạo cho định dạng "blocks" (Khối Forma kéo thả)
  const [presetId, setPresetId] = useState(STYLE_PRESETS[0].id);
  const [brand, setBrand] = useState("");
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [buttonText, setButtonText] = useState("Khám phá ↗");
  const [sectionsText, setSectionsText] = useState("Giới thiệu\nLiên hệ");
  const [coverPhoto, setCoverPhoto] = useState(null);
  const [error, setError] = useState("");

  function handleHtmlFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 1_800_000) {
      setError("Tệp HTML vượt quá giới hạn 1,8 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || "");
      setHtml(content);
      if (!name.trim()) {
        setName(file.name.replace(/\.(html?|txt)$/i, "").slice(0, 100));
      }
      setError("");
    };
    reader.readAsText(file, "utf-8");
  }

  function handleCoverFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    run(async () => {
      const res = await sample(file);
      setCoverPhoto(res.frames[0] || null);
    }, "Đang tối ưu ảnh bìa…");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError("Vui lòng nhập tên mẫu.");
      return;
    }

    const tags = tagsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);

    const id =
      editingItem?.id ||
      (kind === "wireframe" ? "wf-" : "tpl-") + uid().slice(0, 12);

    if (format === "html") {
      if (!html.trim()) {
        setError("Vui lòng dán mã HTML/CSS hoặc tải tệp .html lên.");
        return;
      }
      if (html.length > 2_000_000) {
        setError("Mã HTML vượt quá 2 MB.");
        return;
      }
      setError("");
      await onSave({
        id,
        kind,
        name: cleanName,
        topicId,
        format: "html",
        html,
        styleTag,
        colorTone,
        layoutTag,
        effect: "none",
        tags,
        theme: 0,
        frame: kind === "wireframe",
        updated: editingItem?.updated,
      });
      return;
    }

    // Format "blocks" — giữ nguyên blocks hiện có nếu đang sửa mẫu khối Forma, hoặc dựng mới từ biểu mẫu
    let blocks = editingItem?.blocks;
    if (!Array.isArray(blocks) || blocks.length === 0) {
      const preset =
        STYLE_PRESETS.find((p) => p.id === presetId) || STYLE_PRESETS[0];
      const sectionLines = sectionsText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4);
      const built = makeProject(
        {
          ...preset,
          name: cleanName,
          brand: brand.trim() || cleanName.slice(0, 18).toUpperCase(),
          title: heroTitle.trim() || cleanName,
          subtitle:
            heroSubtitle.trim() ||
            "Mô tả ngắn gọn giá trị sản phẩm hoặc dịch vụ.",
          button: buttonText.trim() || "Khám phá ↗",
          coverPhoto,
        },
        "",
        kind === "wireframe",
        {
          brand: brand.trim() || cleanName.slice(0, 18).toUpperCase(),
          title: heroTitle.trim() || cleanName,
          subtitle:
            heroSubtitle.trim() ||
            "Mô tả ngắn gọn giá trị sản phẩm hoặc dịch vụ.",
          button: buttonText.trim() || "Khám phá ↗",
          sections: sectionLines.map((t) => ({
            title: t,
            subtitle: "Nội dung chi tiết có thể chỉnh sửa trực tiếp trong Editor.",
          })),
        },
        coverPhoto ? [coverPhoto] : [],
      );
      blocks = built.blocks;
    }

    setError("");
    await onSave({
      id,
      kind,
      name: cleanName,
      topicId,
      format: "blocks",
      blocks,
      styleTag,
      colorTone,
      layoutTag,
      effect: blocks[0]?.style?.effect || "fade",
      tags,
      theme: 0,
      frame: kind === "wireframe",
      updated: editingItem?.updated,
    });
  }

  return (
    <Modal large close={onClose}>
      <form className="template-creator-form" onSubmit={handleSubmit}>
        <div className="creator-head">
          <h2>
            {isEditing
              ? `Chỉnh sửa mẫu “${editingItem.name}”`
              : "Thêm mẫu mới vào kho Forma"}
          </h2>
          <p>
            Mẫu được lưu trực tiếp vào cơ sở dữ liệu của bạn, phân loại theo 13
            chủ đề và hiển thị ngay trên Khám phá & Thiết kế website.
          </p>
        </div>

        <div className="creator-switches">
          <div className="field-block">
            <span>Nhóm kho</span>
            <div className="seg-toggle" role="group" aria-label="Chọn nhóm kho">
              <button
                type="button"
                disabled={isEditing}
                className={kind === "template" ? "is-active" : ""}
                onClick={() => setKind("template")}
              >
                Giao diện mẫu
              </button>
              <button
                type="button"
                disabled={isEditing}
                className={kind === "wireframe" ? "is-active" : ""}
                onClick={() => setKind("wireframe")}
              >
                Khung sườn mẫu
              </button>
            </div>
          </div>

          <div className="field-block">
            <span>Định dạng mẫu</span>
            <div
              className="seg-toggle"
              role="group"
              aria-label="Chọn định dạng mẫu"
            >
              <button
                type="button"
                disabled={isEditing && editingItem?.format === "blocks"}
                className={format === "html" ? "is-active" : ""}
                onClick={() => setFormat("html")}
              >
                <Code2 size={14} /> HTML / CSS tự do
              </button>
              <button
                type="button"
                disabled={isEditing && editingItem?.format === "html"}
                className={format === "blocks" ? "is-active" : ""}
                onClick={() => setFormat("blocks")}
              >
                <LayoutTemplate size={14} /> Khối Forma (kéo thả)
              </button>
            </div>
          </div>
        </div>

        <div className="creator-grid-2">
          <label className="field-block">
            <span>Tên mẫu *</span>
            <input
              required
              maxLength={120}
              placeholder="Ví dụ: Landing Studio Ánh Sáng"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          <label className="field-block">
            <span>Chủ đề (13 chủ đề)</span>
            <select
              value={topicId}
              onChange={(e) => setTopicId(e.target.value)}
            >
              {TOPICS.map((tp) => (
                <option key={tp.id} value={tp.id}>
                  {tp.rank}. {tp.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="creator-grid-3">
          <label className="field-block">
            <span>Phong cách</span>
            <select
              value={styleTag}
              onChange={(e) => setStyleTag(e.target.value)}
            >
              {FILTER_FACETS.style.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>

          <label className="field-block">
            <span>Tông màu</span>
            <select
              value={colorTone}
              onChange={(e) => setColorTone(e.target.value)}
            >
              {FILTER_FACETS.color.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>

          <label className="field-block">
            <span>Bố cục</span>
            <select
              value={layoutTag}
              onChange={(e) => setLayoutTag(e.target.value)}
            >
              {FILTER_FACETS.layout.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="field-block">
          <span>Nhãn mô tả nhanh (phân cách bằng dấu phẩy, tùy chọn)</span>
          <input
            maxLength={160}
            placeholder="Hero, Bảng giá, Form báo giá"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
          />
        </label>

        {format === "html" ? (
          <div className="creator-html-section">
            <div className="creator-html-toolbar">
              <label className="btn-outline upload-pill">
                <Upload size={14} />
                <span>Tải tệp .html</span>
                <input
                  hidden
                  type="file"
                  accept=".html,.htm,text/html"
                  onChange={handleHtmlFile}
                />
              </label>

              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  setHtml(STARTER_HTML_SKELETON);
                  setError("");
                }}
              >
                <Sparkles size={14} />
                <span>Chèn khung HTML cơ bản</span>
              </button>

              <span className="creator-char-count">
                {html.length.toLocaleString("vi-VN")} ký tự
              </span>
            </div>

            <div className="creator-html-split">
              <textarea
                aria-label="Mã HTML/CSS của mẫu"
                className="creator-code-input"
                rows={10}
                placeholder="Dán mã HTML + <style> của mẫu tại đây, hoặc bấm “Tải tệp .html” ở trên…"
                value={html}
                onChange={(e) => setHtml(e.target.value)}
              />
              <div className="creator-live-preview">
                <span className="creator-preview-label">Xem trước nhanh</span>
                <div className="creator-preview-box">
                  {html.trim() ? (
                    <HtmlCardThumb html={html} title={name || "Xem trước"} />
                  ) : (
                    <div className="creator-preview-empty">
                      Chưa có mã HTML để hiển thị
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : isEditing && Array.isArray(editingItem?.blocks) ? (
          <div className="creator-blocks-note">
            Mẫu khối Forma này đang có{" "}
            <strong>{editingItem.blocks.length} khối</strong>. Bạn có thể cập
            nhật tên và phân loại tại đây, hoặc mở mẫu vào trình chỉnh sửa để
            sửa chi tiết từng khối rồi chọn “Lưu làm mẫu”.
          </div>
        ) : (
          <div className="creator-blocks-fields">
            <div className="creator-grid-2">
              <label className="field-block">
                <span>Tên thương hiệu (góc trên)</span>
                <input
                  maxLength={40}
                  placeholder="FORMA STUDIO"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                />
              </label>
              <label className="field-block">
                <span>Bảng màu khởi tạo</span>
                <select
                  value={presetId}
                  onChange={(e) => setPresetId(e.target.value)}
                >
                  {STYLE_PRESETS.map((pr) => (
                    <option key={pr.id} value={pr.id}>
                      {pr.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="creator-grid-2">
              <label className="field-block">
                <span>Tiêu đề khối đầu trang</span>
                <input
                  maxLength={120}
                  placeholder="Giải pháp thiết kế cho doanh nghiệp"
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                />
              </label>
              <label className="field-block">
                <span>Chữ nút hành động chính</span>
                <input
                  maxLength={40}
                  placeholder="Nhận báo giá ↗"
                  value={buttonText}
                  onChange={(e) => setButtonText(e.target.value)}
                />
              </label>
            </div>

            <label className="field-block">
              <span>Mô tả ngắn khối đầu trang</span>
              <input
                maxLength={220}
                placeholder="Tóm tắt giá trị nổi bật trong 1–2 câu ngắn gọn."
                value={heroSubtitle}
                onChange={(e) => setHeroSubtitle(e.target.value)}
              />
            </label>

            <div className="creator-grid-2">
              <label className="field-block">
                <span>Các khối tiếp theo (mỗi dòng 1 tiêu đề, tối đa 4)</span>
                <textarea
                  rows={3}
                  value={sectionsText}
                  onChange={(e) => setSectionsText(e.target.value)}
                />
              </label>

              <div className="field-block">
                <span>Ảnh bìa tùy chọn (cho Giao diện mẫu)</span>
                <div className="creator-cover-row">
                  <label className="btn-outline upload-pill">
                    <ImagePlus size={14} />
                    <span>{coverPhoto ? "Đổi ảnh bìa" : "Chọn ảnh bìa"}</span>
                    <input
                      hidden
                      type="file"
                      accept="image/*"
                      onChange={handleCoverFile}
                    />
                  </label>
                  {coverPhoto && (
                    <div className="creator-cover-chip">
                      <img src={coverPhoto} alt="Ảnh bìa đã chọn" />
                      <button
                        type="button"
                        aria-label="Gỡ ảnh bìa"
                        onClick={() => setCoverPhoto(null)}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {error && <p className="form-error">{error}</p>}

        <div className="modal-foot">
          <button type="button" className="btn-outline" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" className="btn-primary">
            {isEditing ? "Cập nhật mẫu" : "Lưu vào kho mẫu"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
