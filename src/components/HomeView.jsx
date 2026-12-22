import React, { useState, useMemo, useRef } from "react";
import {
  Paperclip,
  ArrowUp,
  ArrowRight,
  X,
  Heart,
  Eye,
  LayoutTemplate,
  SlidersHorizontal,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { templates, suggest } from "../design";
import {
  TOPICS,
  FILTER_FACETS,
  filterTemplates,
  getTemplateMeta,
} from "../catalog";
import { Scene } from "../Page";
import { sample } from "../io";

const STARTER_PROMPTS = [
  {
    label: "Landing tai nghe",
    text: "Trang giới thiệu tai nghe không dây chuẩn studio kèm ảnh sản phẩm và bảng giá",
  },
  {
    label: "Studio thiết kế",
    text: "Website doanh nghiệp studio kiến trúc tối giản, trưng bày dự án và nhận báo giá",
  },
  {
    label: "Cửa hàng nội thất",
    text: "Cửa hàng trực tuyến bán đồ nội thất gỗ tối giản có bộ sưu tập và xem nhanh sản phẩm",
  },
  {
    label: "Portfolio cá nhân",
    text: "Portfolio nhà thiết kế giao diện giới thiệu dự án chọn lọc và liên hệ hợp tác",
  },
];

export default function HomeView({
  prompt,
  setPrompt,
  files,
  setFiles,
  query,
  setQuery,
  me,
  run,
  examples,
  isSavedTemplate,
  onToggleSaveTemplate,
  onOpenPreview,
  onQuickStart,
  onWireframeStart,
  inputRef,
}) {
  const [startMode, setStartMode] = useState("wire"); // "wire" | "quick"
  const [topicId, setTopicId] = useState("all");
  const [sort, setSort] = useState("featured");
  const [styleFilter, setStyleFilter] = useState("");
  const [colorFilter, setColorFilter] = useState("");
  const [layoutFilter, setLayoutFilter] = useState("");
  const [effectFilter, setEffectFilter] = useState("");
  const [componentFilter, setComponentFilter] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);

  const railRef = useRef();

  const topicCounts = useMemo(() => {
    const counts = {};
    TOPICS.forEach((tp) => {
      counts[tp.id] = 0;
    });
    templates.forEach((t) => {
      const m = getTemplateMeta(t);
      counts[m.topicId] = (counts[m.topicId] || 0) + 1;
    });
    return counts;
  }, []);

  const suggestedIdx = prompt.trim() ? suggest(prompt) : -1;

  const list = useMemo(() => {
    let items = filterTemplates({
      query,
      topicId,
      style: styleFilter,
      color: colorFilter,
      layout: layoutFilter,
      effect: effectFilter,
      component: componentFilter,
      sort,
    });
    if (sort === "featured" && suggestedIdx >= 0) {
      const idx = items.findIndex((x) => x.id === suggestedIdx);
      if (idx > 0) {
        items = [items[idx], ...items.slice(0, idx), ...items.slice(idx + 1)];
      }
    }
    return items;
  }, [
    query,
    topicId,
    styleFilter,
    colorFilter,
    layoutFilter,
    effectFilter,
    componentFilter,
    sort,
    suggestedIdx,
  ]);

  const activeFacetCount = [
    styleFilter,
    colorFilter,
    layoutFilter,
    effectFilter,
    componentFilter,
  ].filter(Boolean).length;

  const hasAnyFilter =
    Boolean(query.trim()) || topicId !== "all" || activeFacetCount > 0;

  function clearAllFilters() {
    setQuery("");
    setTopicId("all");
    setStyleFilter("");
    setColorFilter("");
    setLayoutFilter("");
    setEffectFilter("");
    setComponentFilter("");
  }

  function handleSubmit() {
    if (startMode === "wire") {
      onWireframeStart();
    } else {
      onQuickStart();
    }
  }

  return (
    <div className="unified-home">
      <section className="motion-hero" aria-label="Tạo website bằng AI">
        <div className="hero-heading-group">
          <h1 className="hero-title">Mô tả website bạn muốn dựng</h1>
          <p className="hero-subtitle">
            Nhập ý tưởng, đính kèm ảnh hoặc video để dựng khung trắng đen trước,
            hoặc chọn ngay một mẫu bên dưới để giữ nguyên nội dung đã viết.
          </p>
        </div>

        <div className="ai-chat-box">
          <textarea
            ref={inputRef}
            maxLength={1400}
            rows={2}
            aria-label="Ý tưởng website"
            placeholder="Ví dụ: Trang giới thiệu tai nghe không dây kèm ảnh sản phẩm, bảng giá và đặt lịch trải nghiệm…"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                handleSubmit();
              }
            }}
          />

          {files.length > 0 && (
            <div className="composer-files">
              {files.map((f, i) => (
                <div className="file-chip" key={i}>
                  <img src={f.frames[0]} alt="" />
                  <span>{f.video ? "Video" : f.name || "Ảnh"}</span>
                  <button
                    type="button"
                    aria-label={"Xóa tệp " + (f.name || i + 1)}
                    onClick={() => setFiles(files.filter((x) => x !== f))}
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="ai-chat-foot">
            <div className="ai-chat-left">
              <label className="chat-attach-btn">
                <Paperclip size={15} />
                <span>Đính kèm</span>
                <input
                  hidden
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={(e) => {
                    const a = [...e.target.files];
                    e.target.value = "";
                    run(async () => {
                      const all = [
                        ...files,
                        ...(await Promise.all(a.slice(0, 3).map(sample))),
                      ];
                      if (
                        all.flatMap((x) => x.frames).length > 6 ||
                        all.length > 3
                      )
                        throw Error("Tối đa 2 ảnh và 1 video hoặc 3 ảnh");
                      setFiles(all);
                    }, "Đang xử lý tệp đính kèm…");
                  }}
                />
              </label>

              <div
                className="mode-pill-switch"
                role="group"
                aria-label="Chọn lối bắt đầu"
              >
                <button
                  type="button"
                  aria-pressed={startMode === "wire"}
                  className={startMode === "wire" ? "is-active" : ""}
                  onClick={() => setStartMode("wire")}
                >
                  Dựng khung trước
                </button>
                <button
                  type="button"
                  aria-pressed={startMode === "quick"}
                  className={startMode === "quick" ? "is-active" : ""}
                  onClick={() => setStartMode("quick")}
                >
                  Tạo nhanh từ mẫu
                </button>
              </div>
            </div>

            <div className="ai-chat-right">
              <span className="chat-status-tag">
                {me.model ? me.model : "Chế độ cục bộ"}
              </span>
              <button
                type="button"
                className="chat-send-btn"
                aria-label={
                  startMode === "wire"
                    ? "Dựng khung trắng đen"
                    : "Bắt đầu từ mẫu gợi ý"
                }
                title={
                  startMode === "wire"
                    ? "Dựng khung trắng đen"
                    : "Mở mẫu phù hợp"
                }
                onClick={handleSubmit}
              >
                <ArrowUp size={17} strokeWidth={2.2} />
              </button>
            </div>
          </div>
        </div>

        <div className="hero-starters" aria-label="Gợi ý nhanh">
          {STARTER_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              className="starter-chip"
              onClick={() => {
                setPrompt(item.text);
                inputRef?.current?.focus();
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {(prompt.trim() || files.length > 0) && (
          <div className="hero-brief-line" role="status">
            <Sparkles size={13} />
            <span>
              Đang giữ ý tưởng
              {files.length > 0 ? ` · ${files.length} tệp đính kèm` : ""}
              {suggestedIdx >= 0
                ? ` · Gợi ý đầu danh sách: ${templates[suggestedIdx].name}`
                : ""}
              {files.length > 0 && me.model
                ? ` · Gửi ảnh & 4 khung video tới ${me.model} khi tạo`
                : ""}
            </span>
            <button
              type="button"
              className="brief-reset-btn"
              onClick={() => {
                setPrompt("");
                setFiles([]);
              }}
            >
              Xóa nháp
            </button>
          </div>
        )}
      </section>

      <section
        id="template-gallery"
        className="showcase-section"
        aria-label="Kho mẫu giao diện"
      >
        <div className="discovery-bar">
          <div
            className="sort-seg"
            role="group"
            aria-label="Sắp xếp mẫu"
          >
            {[
              ["featured", "Nổi bật"],
              ["az", "A–Z"],
              ["za", "Z–A"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={sort === key ? "is-active" : ""}
                onClick={() => setSort(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="topic-rail-wrap">
            <div
              ref={railRef}
              className="topic-rail"
              role="tablist"
              aria-label="13 chủ đề website"
            >
              <button
                type="button"
                role="tab"
                aria-selected={topicId === "all"}
                className={"pill-btn " + (topicId === "all" ? "is-active" : "")}
                onClick={() => setTopicId("all")}
              >
                Tất cả
              </button>
              {TOPICS.map((tp) => (
                <button
                  key={tp.id}
                  type="button"
                  role="tab"
                  aria-selected={topicId === tp.id}
                  className={
                    "pill-btn " + (topicId === tp.id ? "is-active" : "")
                  }
                  onClick={() => setTopicId(tp.id)}
                >
                  {tp.shortLabel}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="rail-scroll-btn"
              aria-label="Xem thêm chủ đề"
              onClick={() =>
                railRef.current?.scrollBy({ left: 260, behavior: "smooth" })
              }
            >
              <ChevronRight size={15} />
            </button>
          </div>

          <button
            type="button"
            className={
              "pill-btn filter-pill " +
              (filterOpen || activeFacetCount > 0 ? "is-active" : "")
            }
            aria-expanded={filterOpen}
            onClick={() => setFilterOpen((v) => !v)}
          >
            <SlidersHorizontal size={14} />
            <span>Bộ lọc</span>
            {activeFacetCount > 0 && (
              <span className="count-pill">{activeFacetCount}</span>
            )}
          </button>
        </div>

        {filterOpen && (
          <div
            className="filter-drawer"
            role="region"
            aria-label="Bảng bộ lọc chi tiết"
          >
            <div className="filter-drawer-head">
              <strong>Lọc kết hợp ({list.length} mẫu phù hợp)</strong>
              <div className="row">
                {hasAnyFilter && (
                  <button
                    type="button"
                    className="text-btn"
                    onClick={clearAllFilters}
                  >
                    Xóa bộ lọc
                  </button>
                )}
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Đóng bảng bộ lọc"
                  onClick={() => setFilterOpen(false)}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="filter-facets-grid">
              <div className="facet-group">
                <span className="facet-title">Phong cách</span>
                <div className="facet-chips">
                  {FILTER_FACETS.style.map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={
                        "chip-btn " + (styleFilter === v ? "is-active" : "")
                      }
                      onClick={() => setStyleFilter(styleFilter === v ? "" : v)}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div className="facet-group">
                <span className="facet-title">Màu sắc</span>
                <div className="facet-chips">
                  {FILTER_FACETS.color.map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={
                        "chip-btn " + (colorFilter === v ? "is-active" : "")
                      }
                      onClick={() => setColorFilter(colorFilter === v ? "" : v)}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div className="facet-group">
                <span className="facet-title">Bố cục</span>
                <div className="facet-chips">
                  {FILTER_FACETS.layout.map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={
                        "chip-btn " + (layoutFilter === v ? "is-active" : "")
                      }
                      onClick={() =>
                        setLayoutFilter(layoutFilter === v ? "" : v)
                      }
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div className="facet-group">
                <span className="facet-title">Chuyển động</span>
                <div className="facet-chips">
                  {FILTER_FACETS.effect.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      className={
                        "chip-btn " + (effectFilter === v.id ? "is-active" : "")
                      }
                      onClick={() =>
                        setEffectFilter(effectFilter === v.id ? "" : v.id)
                      }
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="facet-group">
                <span className="facet-title">Thành phần</span>
                <div className="facet-chips">
                  {FILTER_FACETS.component.map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={
                        "chip-btn " +
                        (componentFilter === v ? "is-active" : "")
                      }
                      onClick={() =>
                        setComponentFilter(componentFilter === v ? "" : v)
                      }
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {list.length > 0 ? (
          <div className="showcase-grid">
            {list.map((t) => {
              const saved = isSavedTemplate(t.id);
              const isSuggested = suggestedIdx === t.id;
              return (
                <article
                  className={
                    "motion-card " + (isSuggested ? "is-suggested" : "")
                  }
                  key={t.id}
                >
                  <div className="motion-card-media">
                    <button
                      type="button"
                      className="tpl-thumb"
                      aria-label={"Mở " + t.name}
                      onClick={() => onOpenPreview(t, "design")}
                    >
                      <div className="site">
                        <Scene wide b={examples[t.id].blocks[0]} />
                      </div>
                    </button>

                    {isSuggested && (
                      <span className="suggested-badge">Phù hợp ý tưởng</span>
                    )}

                    <button
                      type="button"
                      className={
                        "card-heart-btn " + (saved ? "is-saved" : "")
                      }
                      aria-label={
                        saved ? "Bỏ lưu mẫu " + t.name : "Lưu mẫu " + t.name
                      }
                      onClick={() => onToggleSaveTemplate(t, "website")}
                    >
                      <Heart
                        size={14}
                        fill={saved ? "currentColor" : "none"}
                      />
                    </button>

                    <div className="tpl-overlay-actions">
                      <button
                        type="button"
                        onClick={() => onOpenPreview(t, "design")}
                      >
                        <Eye size={13} /> Giao diện
                      </button>
                      <span className="tpl-divider" aria-hidden="true" />
                      <button
                        type="button"
                        onClick={() => onOpenPreview(t, "wire")}
                      >
                        <LayoutTemplate size={13} /> Khung
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="motion-card-foot"
                    onClick={() => onOpenPreview(t, "design")}
                  >
                    <span className="motion-card-name">{t.name}</span>
                    <span className="motion-card-cat">
                      {t.topic.shortLabel}
                    </span>
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <h3>Chưa có mẫu phù hợp với bộ lọc hiện tại</h3>
            <p>
              {topicId !== "all" && (topicCounts[topicId] || 0) === 0
                ? `Nhóm chủ đề “${TOPICS.find((x) => x.id === topicId)?.label}” hiện chưa có mẫu dựng sẵn trong kho v1. Bạn có thể bỏ lọc hoặc nhập ý tưởng phía trên để dựng khung.`
                : "Thử nới lỏng điều kiện lọc hoặc tìm theo từ khóa khác."}
            </p>
            <div className="empty-actions">
              <button
                type="button"
                className="btn-outline"
                onClick={clearAllFilters}
              >
                Xóa bộ lọc
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={onWireframeStart}
              >
                Dựng khung từ ý tưởng <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
