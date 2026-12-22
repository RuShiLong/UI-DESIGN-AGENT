import React, { useState } from "react";
import { Upload, Sparkles, Info } from "lucide-react";
import { COMPONENT_CATEGORIES, INTERACTION_FILTERS } from "../catalog";
import { uid } from "../design";

const INTERACTION_OPTIONS = INTERACTION_FILTERS.filter((x) => x.id !== "all");

export function buildEffectPreviewDoc({
  html = "",
  css = "",
  title = "Xem trước hiệu ứng",
  reduced = false,
}) {
  const rawHtml = String(html || "").trim();
  const rawCss = String(css || "").trim();
  const safeTitle = String(title).replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const reducedCss = reduced
    ? "*,*::before,*::after{transition-duration:0.01ms!important;animation:none!important;}"
    : "";

  if (/<!doctype|<html/i.test(rawHtml)) {
    const extraStyle =
      rawCss || reducedCss ? `<style>${rawCss}\n${reducedCss}</style>` : "";
    return extraStyle
      ? rawHtml.replace(/<\/head>/i, `${extraStyle}</head>`)
      : rawHtml;
  }

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${safeTitle}</title>
  <style>
    *,*::before,*::after{box-sizing:border-box}
    html,body{height:100%;margin:0}
    body{
      display:flex;align-items:center;justify-content:center;
      background:#0e0e11;color:#f4f4f6;
      font-family:system-ui,-apple-system,sans-serif;
      padding:10px;overflow:hidden;
    }
    ${rawCss}
    ${reducedCss}
  </style>
</head>
<body>${rawHtml}</body>
</html>`;
}

export function CustomEffectPreview({
  html,
  css = "",
  title,
  reduced = false,
  compact = false,
  interactive = true,
}) {
  return (
    <div
      className={
        "custom-fx-stage " +
        (compact ? "is-compact " : "") +
        (!interactive ? "is-static" : "")
      }
      onClick={(e) => e.stopPropagation()}
    >
      <iframe
        sandbox=""
        title={title || "Xem trước hiệu ứng"}
        srcDoc={buildEffectPreviewDoc({ html, css, title, reduced })}
        className="custom-fx-iframe"
        tabIndex={interactive ? 0 : -1}
      />
    </div>
  );
}

const STARTER_FX_HTML = `<button class="fx-pill" type="button">
  <span>Khám phá ngay</span>
  <span class="fx-arrow">→</span>
</button>`;

const STARTER_FX_CSS = `.fx-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 20px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: #f4f4f6;
  color: #0b0b0d;
  font: 600 13.5px/1 system-ui, sans-serif;
  cursor: pointer;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 240ms ease;
}
.fx-pill .fx-arrow {
  display: inline-block;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}
.fx-pill:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(244, 244, 246, 0.18);
}
.fx-pill:hover .fx-arrow {
  transform: translateX(4px);
}
@media (prefers-reduced-motion: reduce) {
  .fx-pill, .fx-pill * { transition-duration: 0.01ms !important; }
}`;

export default function EffectCreatorModal({
  Modal,
  defaultCategory = "button",
  editingItem = null,
  onClose,
  onSave,
}) {
  const isEditing = Boolean(editingItem);
  const [name, setName] = useState(editingItem?.name || "");
  const [category, setCategory] = useState(
    editingItem?.category ||
      (COMPONENT_CATEGORIES.some((c) => c.id === defaultCategory)
        ? defaultCategory
        : COMPONENT_CATEGORIES[0].id),
  );
  const [interaction, setInteraction] = useState(
    editingItem?.interaction || "hover",
  );
  const [summary, setSummary] = useState(editingItem?.summary || "");
  const [html, setHtml] = useState(editingItem?.html || "");
  const [css, setCss] = useState(editingItem?.css || "");
  const [js, setJs] = useState(editingItem?.js || "");
  const [error, setError] = useState("");

  function handleHtmlFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 480_000) {
      setError("Tệp vượt quá giới hạn 480 KB cho một hiệu ứng.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setHtml(String(reader.result || ""));
      if (!name.trim()) {
        setName(file.name.replace(/\.(html?|txt)$/i, "").slice(0, 100));
      }
      setError("");
    };
    reader.readAsText(file, "utf-8");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError("Vui lòng nhập tên hiệu ứng.");
      return;
    }
    if (!html.trim()) {
      setError("Vui lòng dán mã HTML của hiệu ứng (hoặc tải tệp .html).");
      return;
    }
    const interObj =
      INTERACTION_OPTIONS.find((x) => x.id === interaction) ||
      INTERACTION_OPTIONS[0];
    const id = editingItem?.id || "ufx-" + uid().slice(0, 12);

    setError("");
    await onSave({
      id,
      kind: "effect",
      name: cleanName,
      category,
      interaction: interObj.id,
      interactionLabel: interObj.label,
      summary:
        summary.trim() ||
        `Hiệu ứng ${interObj.label.toLowerCase()} trong kho riêng của bạn.`,
      html,
      css,
      js,
      theme: 0,
      updated: editingItem?.updated,
    });
  }

  return (
    <Modal large close={onClose}>
      <form className="template-creator-form" onSubmit={handleSubmit}>
        <div className="creator-head">
          <h2>
            {isEditing
              ? `Chỉnh sửa hiệu ứng “${editingItem.name}”`
              : "Thêm hiệu ứng website mới"}
          </h2>
          <p>
            Hiệu ứng được lưu trực tiếp vào cơ sở dữ liệu SQL Server của bạn và
            phân loại vào đúng 1 trong 16 nhóm thành phần UI.
          </p>
        </div>

        <div className="creator-grid-3">
          <label className="field-block">
            <span>Tên hiệu ứng *</span>
            <input
              required
              maxLength={120}
              placeholder="Ví dụ: Nút mũi tên ánh sáng"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          <label className="field-block">
            <span>Nhóm thành phần (16 nhóm)</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {COMPONENT_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field-block">
            <span>Loại tương tác</span>
            <select
              value={interaction}
              onChange={(e) => setInteraction(e.target.value)}
            >
              {INTERACTION_OPTIONS.map((it) => (
                <option key={it.id} value={it.id}>
                  {it.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="field-block">
          <span>Mô tả ngắn (tùy chọn)</span>
          <input
            maxLength={220}
            placeholder="Mô tả nhanh chuyển động hoặc trạng thái kích hoạt…"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </label>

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
              setHtml(STARTER_FX_HTML);
              setCss(STARTER_FX_CSS);
              setError("");
            }}
          >
            <Sparkles size={14} />
            <span>Chèn khung hiệu ứng cơ bản</span>
          </button>

          <span className="creator-char-count">
            {(html.length + css.length + js.length).toLocaleString("vi-VN")} ký
            tự
          </span>
        </div>

        <div className="creator-html-split">
          <div className="effect-code-fields">
            <label className="field-block">
              <span>Mã HTML *</span>
              <textarea
                aria-label="Mã HTML của hiệu ứng"
                className="creator-code-input compact"
                rows={4}
                placeholder='<button class="fx-btn">Bấm thử</button>'
                value={html}
                onChange={(e) => setHtml(e.target.value)}
              />
            </label>

            <label className="field-block">
              <span>Mã CSS (tùy chọn)</span>
              <textarea
                aria-label="Mã CSS của hiệu ứng"
                className="creator-code-input compact"
                rows={5}
                placeholder=".fx-btn { transition: transform 220ms ease; }"
                value={css}
                onChange={(e) => setCss(e.target.value)}
              />
            </label>

            <label className="field-block">
              <span>Mã JS (tùy chọn — gộp đầy đủ khi Sao chép mã)</span>
              <textarea
                aria-label="Mã JS của hiệu ứng"
                className="creator-code-input compact"
                rows={3}
                placeholder="// Logic sự kiện bổ sung (nếu có)"
                value={js}
                onChange={(e) => setJs(e.target.value)}
              />
            </label>
          </div>

          <div className="creator-live-preview">
            <span className="creator-preview-label">
              Xem trước trực tiếp (HTML/CSS cô lập)
            </span>
            <div className="creator-preview-box effect-creator-preview-box">
              {html.trim() ? (
                <CustomEffectPreview
                  html={html}
                  css={css}
                  title={name || "Xem trước hiệu ứng"}
                />
              ) : (
                <div className="creator-preview-empty">
                  Nhập mã HTML & CSS để xem thử hiệu ứng ngay tại đây
                </div>
              )}
            </div>
            <div className="preview-only-box">
              <Info size={14} />
              <span>
                Khung thử chạy trong <code>iframe sandbox</code> an toàn cho
                HTML/CSS. Nếu hiệu ứng có phần JS phức tạp, mã JS sẽ được gộp đầy
                đủ khi bấm <strong>Sao chép mã</strong>.
              </span>
            </div>
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="modal-foot">
          <button type="button" className="btn-outline" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" className="btn-primary">
            {isEditing ? "Cập nhật hiệu ứng" : "Lưu hiệu ứng vào kho"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
