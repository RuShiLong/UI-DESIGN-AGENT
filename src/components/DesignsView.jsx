import React, { useState, useMemo, useRef } from "react";
import {
  Eye,
  LayoutTemplate,
  Heart,
  SlidersHorizontal,
  ChevronRight,
  X,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { templates, suggest } from "../design";
import {
  TOPICS,
  FILTER_FACETS,
  filterTemplates,
  filterWireframes,
  getTemplateMeta,
  WIREFRAME_BLUEPRINTS,
} from "../catalog";
import { Scene } from "../Page";

export default function DesignsView({
  prompt,
  files,
  onClearBrief,
  query = "",
  setQuery,
  examples,
  wireframeExamples,
  isSavedTemplate,
  isSavedItem,
  onToggleSaveTemplate,
  onToggleSaveItem,
  onOpenPreview,
  onOpenBlueprint,
  onUseBlueprint,
  onStartWireframe,
}) {
  const [subTab, setSubTab] = useState("designs"); // "designs" | "wireframes"
  const [topicId, setTopicId] = useState("all");
  const [sort, setSort] = useState("featured");
  const [styleFilter, setStyleFilter] = useState("");
  const [colorFilter, setColorFilter] = useState("");
  const [layoutFilter, setLayoutFilter] = useState("");
  const [effectFilter, setEffectFilter] = useState("");
  const [componentFilter, setComponentFilter] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);

  const railRef = useRef();

  const designTopicCounts = useMemo(() => {
    const counts = { all: templates.length };
    TOPICS.forEach((tp) => {
      counts[tp.id] = 0;
    });
    templates.forEach((t) => {
      const m = getTemplateMeta(t);
      counts[m.topicId] = (counts[m.topicId] || 0) + 1;
    });
    return counts;
  }, []);

  const wireTopicCounts = useMemo(() => {
    const counts = { all: WIREFRAME_BLUEPRINTS.length };
    TOPICS.forEach((tp) => {
      counts[tp.id] = WIREFRAME_BLUEPRINTS.filter(
        (wf) => wf.topicId === tp.id,
      ).length;
    });
    return counts;
  }, []);

  const suggestedIdx = prompt.trim() ? suggest(prompt) : -1;
  const suggestedTopicId =
    suggestedIdx >= 0 ? getTemplateMeta(templates[suggestedIdx]).topicId : "";

  const designList = useMemo(() => {
    let list = filterTemplates({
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
      const idx = list.findIndex((x) => x.id === suggestedIdx);
      if (idx > 0) {
        list = [list[idx], ...list.slice(0, idx), ...list.slice(idx + 1)];
      }
    }
    return list;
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

  const wireframeList = useMemo(() => {
    let list = filterWireframes({ query, topicId, sort });
    if (sort === "featured" && suggestedTopicId) {
      const idx = list.findIndex((x) => x.topicId === suggestedTopicId);
      if (idx > 0) {
        list = [list[idx], ...list.slice(0, idx), ...list.slice(idx + 1)];
      }
    }
    return list;
  }, [query, topicId, sort, suggestedTopicId]);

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
    setQuery?.("");
    setTopicId("all");
    setStyleFilter("");
    setColorFilter("");
    setLayoutFilter("");
    setEffectFilter("");
    setComponentFilter("");
  }

  const activeCounts =
    subTab === "designs" ? designTopicCounts : wireTopicCounts;

  return (
    <div className="designs-view">
      <div className="page-head">
        <div>
          <h1 className="page-title">Thiết kế website</h1>
          <p className="page-sub">
            {templates.length} giao diện làm sẵn và{" "}
            {WIREFRAME_BLUEPRINTS.length} khung sườn chuẩn phủ đủ 13 chủ đề —
            xem trước hai màn hình và mở thẳng vào trình chỉnh sửa.
          </p>
        </div>

        <div
          className="designs-tabs"
          role="tablist"
          aria-label="Loại mẫu thiết kế website"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "designs"}
            className={subTab === "designs" ? "is-active" : ""}
            onClick={() => setSubTab("designs")}
          >
            <Eye size={14} />
            <span>Giao diện mẫu</span>
            <span className="pill-count">{templates.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "wireframes"}
            className={subTab === "wireframes" ? "is-active" : ""}
            onClick={() => {
              setSubTab("wireframes");
              setFilterOpen(false);
            }}
          >
            <LayoutTemplate size={14} />
            <span>Khung sườn mẫu</span>
            <span className="pill-count">{WIREFRAME_BLUEPRINTS.length}</span>
          </button>
        </div>
      </div>

      {(prompt.trim() || files.length > 0) && (
        <div className="brief-inline-bar" role="status">
          <div className="row">
            <Sparkles size={14} />
            <span>
              <strong>Đang giữ ý tưởng của bạn:</strong>{" "}
              {prompt.trim() ? `“${prompt.trim()}”` : "Tài nguyên đính kèm"}
              {files.length > 0 ? ` · ${files.length} tệp đính kèm` : ""}
            </span>
          </div>
          <button
            type="button"
            className="brief-reset-btn"
            onClick={onClearBrief}
          >
            Xóa nháp
          </button>
        </div>
      )}

      <div className="discovery-bar">
        <div className="sort-seg" role="group" aria-label="Sắp xếp mẫu">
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
            aria-label="Phân loại theo 13 chủ đề"
          >
            <button
              type="button"
              role="tab"
              aria-selected={topicId === "all"}
              className={"pill-btn " + (topicId === "all" ? "is-active" : "")}
              onClick={() => setTopicId("all")}
            >
              <span>Tất cả</span>
              <span className="pill-count">{activeCounts.all}</span>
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
                <span>{tp.shortLabel}</span>
                <span className="pill-count">{activeCounts[tp.id] || 0}</span>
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

        {subTab === "designs" && (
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
        )}
      </div>

      {subTab === "designs" && filterOpen && (
        <div
          className="filter-drawer"
          role="region"
          aria-label="Bảng bộ lọc chi tiết"
        >
          <div className="filter-drawer-head">
            <strong>Lọc kết hợp ({designList.length} mẫu phù hợp)</strong>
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
              <span className="facet-title">Thành phần</span>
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

      {subTab === "designs" ? (
        designList.length > 0 ? (
          <div className="showcase-grid">
            {designList.map((t) => {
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
                      className={"card-heart-btn " + (saved ? "is-saved" : "")}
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
            <h3>Chưa có giao diện mẫu cho bộ lọc hiện tại</h3>
            <p>
              {topicId !== "all" && (designTopicCounts[topicId] || 0) === 0
                ? `Chủ đề “${TOPICS.find((x) => x.id === topicId)?.label}” hiện chưa có mẫu giao diện hoàn chỉnh trong kho v1 — nhưng đã có sẵn khung sườn trắng đen chuẩn ngành.`
                : "Thử nới lỏng điều kiện lọc hoặc tìm theo từ khóa khác."}
            </p>
            <div className="empty-actions">
              {topicId !== "all" && (wireTopicCounts[topicId] || 0) > 0 && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setSubTab("wireframes")}
                >
                  <LayoutTemplate size={15} />
                  Xem khung sườn{" "}
                  {TOPICS.find((x) => x.id === topicId)?.shortLabel}
                </button>
              )}
              <button
                type="button"
                className="btn-outline"
                onClick={clearAllFilters}
              >
                Xóa bộ lọc
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={onStartWireframe}
              >
                Dựng khung từ ý tưởng <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )
      ) : wireframeList.length > 0 ? (
        <div className="showcase-grid wireframe-grid">
          {wireframeList.map((wf) => {
            const saved = isSavedItem(wf.id);
            const isSuggested = suggestedTopicId === wf.topicId;
            const wfProj = wireframeExamples[wf.id];
            return (
              <article
                className={
                  "motion-card wire-card " + (isSuggested ? "is-suggested" : "")
                }
                key={wf.id}
              >
                <div className="motion-card-media wire-card-media">
                  <button
                    type="button"
                    className="tpl-thumb"
                    aria-label={"Mở " + wf.name}
                    onClick={() => onOpenBlueprint(wf)}
                  >
                    <div className="site">
                      <Scene wide frame b={wfProj.blocks[0]} />
                    </div>
                  </button>

                  <button
                    type="button"
                    className={"card-heart-btn " + (saved ? "is-saved" : "")}
                    aria-label={
                      saved ? "Bỏ lưu " + wf.name : "Lưu " + wf.name
                    }
                    onClick={() =>
                      onToggleSaveItem({
                        id: wf.id,
                        name: wf.name,
                        theme: wf.defaultTemplate,
                        savedType: "frame",
                        blueprintId: wf.id,
                      })
                    }
                  >
                    <Heart size={14} fill={saved ? "currentColor" : "none"} />
                  </button>

                  <div className="tpl-overlay-actions">
                    <button
                      type="button"
                      onClick={() => onOpenBlueprint(wf)}
                    >
                      <Eye size={13} /> Xem khung
                    </button>
                    <span className="tpl-divider" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => onUseBlueprint(wf)}
                    >
                      <ArrowRight size={13} /> Lấy khung
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className="motion-card-foot"
                  onClick={() => onOpenBlueprint(wf)}
                >
                  <span className="motion-card-name">{wf.name}</span>
                  <span className="motion-card-cat">{wf.topic.shortLabel}</span>
                </button>
                <div className="wire-card-tags">
                  {wf.blockCount} khối · {wf.tags.join(" · ")}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <h3>Không tìm thấy khung sườn khớp từ khóa</h3>
          <p>Thử xóa từ khóa tìm kiếm hoặc chuyển về tất cả 13 chủ đề.</p>
          <div className="empty-actions">
            <button
              type="button"
              className="btn-outline"
              onClick={clearAllFilters}
            >
              Hiển thị đủ 13 khung sườn
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
