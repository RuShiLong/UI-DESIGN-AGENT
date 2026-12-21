import React, { useState, useMemo } from "react";
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  Eye,
  LayoutTemplate,
  Heart,
  X,
  Check,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { templates, suggest } from "../design";
import {
  TOPICS,
  FILTER_FACETS,
  filterTemplates,
  getTemplateMeta,
} from "../catalog";
import { Scene } from "../Page";

export default function ExploreView({
  prompt,
  files,
  onClearBrief,
  examples,
  isSavedTemplate,
  onToggleSaveTemplate,
  onOpenPreview,
  onStartWireframe,
  initialTopic = "all",
}) {
  const [query, setQuery] = useState("");
  const [topicId, setTopicId] = useState(initialTopic);
  const [styleFilter, setStyleFilter] = useState("");
  const [colorFilter, setColorFilter] = useState("");
  const [layoutFilter, setLayoutFilter] = useState("");
  const [effectFilter, setEffectFilter] = useState("");
  const [componentFilter, setComponentFilter] = useState("");
  const [sort, setSort] = useState("featured");
  const [openPanel, setOpenPanel] = useState("");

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

  const featuredTopics = TOPICS.filter((x) => x.featured);
  const extraTopics = TOPICS.filter((x) => !x.featured);
  const activeExtraTopic = extraTopics.find((x) => x.id === topicId);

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

  return (
    <div
      className="explore-view"
      onClick={(e) => {
        if (!e.target.closest(".popover-anchor")) setOpenPanel("");
      }}
    >
      <div className="page-head">
        <h1 className="editorial-heading">
          Khám phá <em>thiết kế</em>
        </h1>
        <div className="page-head-controls">
          <div className="search-field">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              aria-label="Tìm mẫu website"
              placeholder="Tìm mẫu website…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className="clear-inline"
                aria-label="Xóa từ khóa tìm kiếm"
                onClick={() => setQuery("")}
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button
            type="button"
            className={
              "btn-outline filter-trigger " +
              (openPanel === "filters" || activeFacetCount > 0 ? "is-active" : "")
            }
            aria-expanded={openPanel === "filters"}
            onClick={(e) => {
              e.stopPropagation();
              setOpenPanel(openPanel === "filters" ? "" : "filters");
            }}
          >
            <SlidersHorizontal size={15} />
            <span>Bộ lọc</span>
            {activeFacetCount > 0 && (
              <span className="count-pill">{activeFacetCount}</span>
            )}
          </button>
        </div>
      </div>

      {(prompt.trim() || files.length > 0) && (
        <div className="brief-banner" role="status">
          <div className="brief-banner-info">
            <Sparkles size={15} />
            <span>
              <strong>Đang giữ ý tưởng của bạn:</strong>{" "}
              {prompt.trim() ? `“${prompt.trim()}”` : "Tài nguyên đính kèm"}
              {files.length > 0 ? ` · ${files.length} tệp đính kèm` : ""}
              {suggestedIdx >= 0
                ? ` — Gợi ý hàng đầu: ${templates[suggestedIdx].name}`
                : ""}
            </span>
          </div>
          <button
            type="button"
            className="brief-clear"
            onClick={onClearBrief}
          >
            Xóa nháp
          </button>
        </div>
      )}

      <div className="filter-bar">
        <div className="pill-scroll" role="tablist" aria-label="Chủ đề mẫu">
          <button
            type="button"
            role="tab"
            aria-selected={topicId === "all"}
            className={"pill-btn " + (topicId === "all" ? "is-active" : "")}
            onClick={() => setTopicId("all")}
          >
            Tất cả
          </button>
          {featuredTopics.map((tp) => (
            <button
              key={tp.id}
              type="button"
              role="tab"
              aria-selected={topicId === tp.id}
              className={"pill-btn " + (topicId === tp.id ? "is-active" : "")}
              onClick={() => setTopicId(tp.id)}
            >
              {tp.shortLabel}
            </button>
          ))}

          <div className="popover-anchor">
            <button
              type="button"
              className={"pill-btn " + (activeExtraTopic ? "is-active" : "")}
              aria-expanded={openPanel === "more"}
              onClick={(e) => {
                e.stopPropagation();
                setOpenPanel(openPanel === "more" ? "" : "more");
              }}
            >
              <span>{activeExtraTopic ? activeExtraTopic.shortLabel : "Thêm"}</span>
              <ChevronDown size={14} />
            </button>
            {openPanel === "more" && (
              <div className="popover-menu topic-popover" role="menu">
                <div className="popover-label">Chủ đề khác (13 nhóm chuẩn)</div>
                {extraTopics.map((tp) => (
                  <button
                    key={tp.id}
                    type="button"
                    role="menuitem"
                    className={
                      "popover-item " + (topicId === tp.id ? "is-selected" : "")
                    }
                    onClick={() => {
                      setTopicId(tp.id);
                      setOpenPanel("");
                    }}
                  >
                    <span>{tp.label}</span>
                    <span className="item-count">{topicCounts[tp.id] || 0}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="popover-anchor sort-anchor">
          <button
            type="button"
            className="pill-btn sort-pill"
            aria-expanded={openPanel === "sort"}
            onClick={(e) => {
              e.stopPropagation();
              setOpenPanel(openPanel === "sort" ? "" : "sort");
            }}
          >
            <span>
              {sort === "featured"
                ? "Đề xuất"
                : sort === "az"
                  ? "Tên A–Z"
                  : "Tên Z–A"}
            </span>
            <ChevronDown size={14} />
          </button>
          {openPanel === "sort" && (
            <div className="popover-menu right" role="menu">
              {[
                ["featured", "Đề xuất"],
                ["az", "Tên A–Z"],
                ["za", "Tên Z–A"],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="menuitem"
                  className={
                    "popover-item " + (sort === key ? "is-selected" : "")
                  }
                  onClick={() => {
                    setSort(key);
                    setOpenPanel("");
                  }}
                >
                  <span>{label}</span>
                  {sort === key && <Check size={14} />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {openPanel === "filters" && (
        <div className="filter-drawer popover-anchor" role="region" aria-label="Bảng bộ lọc chi tiết">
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
                onClick={() => setOpenPanel("")}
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
                    className={"chip-btn " + (styleFilter === v ? "is-active" : "")}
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
                    className={"chip-btn " + (colorFilter === v ? "is-active" : "")}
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
                    className={"chip-btn " + (layoutFilter === v ? "is-active" : "")}
                    onClick={() => setLayoutFilter(layoutFilter === v ? "" : v)}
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
              <span className="facet-title">Thành phần giao diện</span>
              <div className="facet-chips">
                {FILTER_FACETS.component.map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={
                      "chip-btn " + (componentFilter === v ? "is-active" : "")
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
        <div className="template-grid">
          {list.map((t) => {
            const saved = isSavedTemplate(t.id);
            const isSuggested = suggestedIdx === t.id;
            return (
              <article
                className={"tpl-card " + (isSuggested ? "is-suggested" : "")}
                key={t.id}
              >
                <div className="tpl-preview-wrap">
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
                  <div className="tpl-overlay-actions">
                    <button
                      type="button"
                      onClick={() => onOpenPreview(t, "design")}
                    >
                      <Eye size={14} /> Xem giao diện
                    </button>
                    <span className="tpl-divider" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => onOpenPreview(t, "wire")}
                    >
                      <LayoutTemplate size={14} /> Xem khung
                    </button>
                  </div>
                </div>
                <div className="tpl-meta">
                  <button
                    type="button"
                    className="tpl-title-btn"
                    onClick={() => onOpenPreview(t, "design")}
                  >
                    <strong>{t.name}</strong>
                    <span className="dot" aria-hidden="true">
                      •
                    </span>
                    <span className="tpl-topic">{t.topic.shortLabel}</span>
                  </button>
                  <button
                    type="button"
                    className={"icon-heart " + (saved ? "is-saved" : "")}
                    aria-label={saved ? "Bỏ lưu mẫu " + t.name : "Lưu mẫu " + t.name}
                    onClick={() => onToggleSaveTemplate(t, "website")}
                  >
                    <Heart size={17} fill={saved ? "currentColor" : "none"} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <h3>Chưa có mẫu phù hợp với bộ lọc hiện tại</h3>
          <p>
            {topicId !== "all" && (topicCounts[topicId] || 0) === 0
              ? `Nhóm chủ đề “${TOPICS.find((x) => x.id === topicId)?.label}” hiện chưa có mẫu dựng sẵn trong kho v1. Bạn có thể bỏ lọc hoặc bắt đầu bằng quy trình dựng khung.`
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
              onClick={onStartWireframe}
            >
              Dựng khung từ ý tưởng <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
