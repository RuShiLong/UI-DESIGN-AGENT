import React, { useState, useMemo } from "react";
import {
  Plus,
  ArrowRight,
  Copy,
  Pencil,
  Trash2,
  Folder,
  Bookmark,
  Sparkles,
  LayoutTemplate,
  MousePointerClick,
  Layers,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { makeProject } from "../design";
import { SAVED_GROUPS, classifySavedItem } from "../catalog";
import { Scene } from "../Page";
import { HtmlCardThumb } from "./TemplateCreatorModal";
import { CustomEffectPreview } from "./EffectCreatorModal";

const FALLBACK_BLOCK = makeProject(null, "Dự án Forma", true).blocks[0];

function formatDate(ts) {
  if (!ts) return "";
  try {
    return new Date(ts).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export function ProjectsView({
  items,
  covers,
  query = "",
  setQuery,
  onCreateNew,
  onOpenProject,
  onRenameProject,
  onDuplicateProject,
  onDeleteProject,
  Modal,
}) {
  const [sort, setSort] = useState("recent");
  const [renameTarget, setRenameTarget] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const projects = useMemo(
    () => items.filter((x) => x.kind === "project"),
    [items],
  );

  const recentProject = projects[0] || null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = projects.filter((p) =>
      q ? p.name.toLowerCase().includes(q) : true,
    );
    if (sort === "az") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, "vi"));
    }
    return list;
  }, [projects, query, sort]);

  return (
    <div className="projects-view">
      <div className="page-head">
        <div>
          <h1 className="page-title">Dự án của tôi</h1>
          <p className="page-sub">
            {projects.length} dự án lưu trong tài khoản · xuất bản tên miền là
            bước riêng sau khi tải mã.
          </p>
        </div>

        <div className="page-head-controls">
          <div className="sort-seg" role="group" aria-label="Sắp xếp dự án">
            <button
              type="button"
              className={sort === "recent" ? "is-active" : ""}
              onClick={() => setSort("recent")}
            >
              Gần đây
            </button>
            <button
              type="button"
              className={sort === "az" ? "is-active" : ""}
              onClick={() => setSort("az")}
            >
              A–Z
            </button>
          </div>

          <button type="button" className="btn-primary" onClick={onCreateNew}>
            <Plus size={15} />
            <span>Tạo website</span>
          </button>
        </div>
      </div>

      {recentProject && !query && (
        <section
          className="resume-card"
          aria-label="Tiếp tục công việc gần nhất"
        >
          <div className="resume-thumb">
            <div className="site">
              <Scene
                wide
                frame={covers[recentProject.id]?.frame ?? true}
                b={covers[recentProject.id]?.blocks?.[0] || FALLBACK_BLOCK}
              />
            </div>
          </div>
          <div className="resume-body">
            <span className="eyebrow-tag">Tiếp tục gần nhất</span>
            <h2>{recentProject.name}</h2>
            <div className="project-status-row">
              <span
                className={
                  "status-tag " +
                  (covers[recentProject.id]?.frame ? "is-wire" : "is-design")
                }
              >
                {covers[recentProject.id]?.frame
                  ? "Đang dựng khung"
                  : "Đang thiết kế"}
              </span>
              <span className="meta-date">
                <Clock size={13} /> {formatDate(recentProject.updated)}
              </span>
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onOpenProject(recentProject)}
            >
              Tiếp tục chỉnh sửa <ArrowRight size={15} />
            </button>
          </div>
        </section>
      )}

      {filtered.length > 0 ? (
        <div className="showcase-grid projects-grid">
          {filtered.map((item) => {
            const cover = covers[item.id];
            const isWire = cover ? cover.frame === true : true;
            return (
              <article className="motion-card project-card" key={item.id}>
                <div className="motion-card-media">
                  <button
                    type="button"
                    className="tpl-thumb"
                    aria-label={"Mở " + item.name}
                    onClick={() => onOpenProject(item)}
                  >
                    <div className="site">
                      <Scene
                        wide
                        frame={isWire}
                        b={cover?.blocks?.[0] || FALLBACK_BLOCK}
                      />
                    </div>
                  </button>
                  <span
                    className={
                      "project-card-badge " + (isWire ? "is-wire" : "is-design")
                    }
                  >
                    {isWire ? "Khung" : "Giao diện"}
                  </span>
                </div>

                <div className="project-card-meta">
                  <div className="project-card-info">
                    <button
                      type="button"
                      className="project-name-btn"
                      onClick={() => onOpenProject(item)}
                    >
                      {item.name}
                    </button>
                    <small>{formatDate(item.updated)}</small>
                  </div>
                  <div className="project-card-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      title="Đổi tên"
                      aria-label={"Đổi tên " + item.name}
                      onClick={() => {
                        setRenameTarget(item);
                        setRenameValue(item.name);
                      }}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      title="Nhân bản"
                      aria-label={"Nhân bản " + item.name}
                      onClick={() => onDuplicateProject(item)}
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      title="Xóa dự án"
                      aria-label={"Xóa " + item.name}
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <Folder size={32} className="empty-icon" />
          <h3>
            {query
              ? "Không tìm thấy dự án khớp từ khóa"
              : "Bạn chưa có dự án nào"}
          </h3>
          <p>
            {query
              ? "Thử tìm bằng tên khác hoặc xóa từ khóa trên thanh tìm kiếm."
              : "Bắt đầu nhanh từ một mẫu trong kho của bạn hoặc dựng khung trắng đen theo ý tưởng."}
          </p>
          <div className="empty-actions">
            {query ? (
              <button
                type="button"
                className="btn-outline"
                onClick={() => setQuery?.("")}
              >
                Xóa tìm kiếm
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary"
                onClick={onCreateNew}
              >
                <Plus size={15} /> Tạo website đầu tiên
              </button>
            )}
          </div>
        </div>
      )}

      {renameTarget && (
        <Modal close={() => setRenameTarget(null)}>
          <h2>Đổi tên dự án</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const next = renameValue.trim();
              if (!next) return;
              await onRenameProject(renameTarget, next);
              setRenameTarget(null);
            }}
          >
            <input
              autoFocus
              required
              maxLength={100}
              aria-label="Tên dự án mới"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
            />
            <div className="modal-foot">
              <button
                type="button"
                className="btn-outline"
                onClick={() => setRenameTarget(null)}
              >
                Hủy
              </button>
              <button type="submit" className="btn-primary">
                Lưu tên mới
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <Modal close={() => setDeleteTarget(null)}>
          <h2>Xóa dự án “{deleteTarget.name}”?</h2>
          <p>
            Hành động này sẽ xóa vĩnh viễn dự án khỏi tài khoản của bạn và không
            thể hoàn tác.
          </p>
          <div className="modal-foot">
            <button
              type="button"
              className="btn-outline"
              onClick={() => setDeleteTarget(null)}
            >
              Giữ lại
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={async () => {
                const target = deleteTarget;
                setDeleteTarget(null);
                await onDeleteProject(target.id);
              }}
            >
              Xác nhận xóa
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export function SavedView({
  items,
  covers,
  allTemplates = [],
  allWireframes = [],
  allEffects = [],
  query = "",
  setQuery,
  onOpenTemplate,
  onOpenBlueprint,
  onOpenPart,
  onOpenComponent,
  onRemoveSaved,
  onGoExplore,
  onGoEffects,
  msg,
}) {
  const [group, setGroup] = useState("all");

  const catalogById = useMemo(() => {
    const map = new Map();
    allTemplates.forEach((t) => map.set(String(t.id), t));
    allWireframes.forEach((w) => map.set(String(w.id), w));
    return map;
  }, [allTemplates, allWireframes]);

  const savedItems = useMemo(() => {
    return items
      .filter((x) => x.kind === "saved" || x.kind === "part")
      .map((item) => ({ ...item, savedGroup: classifySavedItem(item) }))
      .filter((x) => x.savedGroup);
  }, [items]);

  const counts = useMemo(() => {
    const c = { all: savedItems.length };
    SAVED_GROUPS.forEach((g) => {
      if (g.id !== "all") c[g.id] = 0;
    });
    savedItems.forEach((x) => {
      c[x.savedGroup] = (c[x.savedGroup] || 0) + 1;
    });
    return c;
  }, [savedItems]);

  const visibleGroups = useMemo(
    () => SAVED_GROUPS.filter((g) => !g.legacyOnly || (counts[g.id] || 0) > 0),
    [counts],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return savedItems.filter((item) => {
      if (group !== "all" && item.savedGroup !== group) return false;
      if (q && !item.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [savedItems, group, query]);

  const groupLabels = {
    website: "Website",
    frame: "Khung sườn",
    part: "Khối giao diện",
    component: "Hiệu ứng website",
    effect: "Hiệu ứng khối cũ",
  };

  function resolveCatalogTarget(item) {
    const rawId = item.id.replace(/^(fav-|frame-)/, "");
    return catalogById.get(rawId) || catalogById.get(item.id) || null;
  }

  function handleOpen(item) {
    if (item.savedGroup === "website") {
      const target = resolveCatalogTarget(item);
      if (target) {
        onOpenTemplate(target, "design");
      } else {
        msg?.("Mẫu gốc đã bị xóa khỏi kho. Bạn có thể bỏ lưu mục này.");
      }
      return;
    }
    if (item.savedGroup === "frame") {
      const target = resolveCatalogTarget(item);
      if (target) {
        if (target.kind === "wireframe") {
          onOpenBlueprint?.(target);
        } else {
          onOpenTemplate(target, "wire");
        }
      } else {
        msg?.("Khung sườn gốc đã bị xóa khỏi kho. Bạn có thể bỏ lưu mục này.");
      }
      return;
    }
    if (item.savedGroup === "part") {
      onOpenPart(item);
      return;
    }
    if (item.savedGroup === "component") {
      const compId = item.id.replace(/^comp-/, "");
      onOpenComponent(compId);
      return;
    }
    if (item.savedGroup === "effect") {
      onGoEffects();
    }
  }

  return (
    <div className="saved-view">
      <div className="page-head">
        <div>
          <h1 className="page-title">Đã lưu</h1>
          <p className="page-sub">
            Kho riêng cho mẫu, khung sườn, khối giao diện và hiệu ứng website
            bạn đánh dấu.
          </p>
        </div>
      </div>

      <div className="privacy-note">
        <ShieldCheck size={15} />
        <span>
          Tài nguyên bạn lưu chỉ thuộc kho riêng của tài khoản này — Forma không
          tự động ghi nhớ gu hay dùng dữ liệu để huấn luyện AI.
        </span>
      </div>

      <div className="discovery-bar">
        <div
          className="topic-rail"
          role="tablist"
          aria-label="Nhóm tài nguyên đã lưu"
        >
          {visibleGroups.map((g) => (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={group === g.id}
              className={"pill-btn " + (group === g.id ? "is-active" : "")}
              onClick={() => setGroup(g.id)}
            >
              <span>{g.label}</span>
              <span className="pill-count">{counts[g.id] || 0}</span>
            </button>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="showcase-grid">
          {filtered.map((item) => {
            const grp = item.savedGroup;
            const target = resolveCatalogTarget(item);
            const compObj =
              grp === "component"
                ? allEffects.find(
                    (x) => x.id === item.id.replace(/^comp-/, ""),
                  )
                : null;

            return (
              <article className="motion-card saved-card" key={item.id}>
                <div className="motion-card-media">
                  <button
                    type="button"
                    className="tpl-thumb"
                    aria-label={"Mở " + item.name}
                    onClick={() => handleOpen(item)}
                  >
                    {grp === "component" ? (
                      compObj?.source === "user" && compObj?.html ? (
                        <CustomEffectPreview
                          html={compObj.html}
                          css={compObj.css}
                          title={item.name}
                          interactive={false}
                        />
                      ) : (
                        <div className="saved-comp-thumb">
                          <span className="saved-comp-pill">
                            {compObj?.name || item.name}
                          </span>
                          <small>
                            {compObj?.interactionLabel || "Hiệu ứng website"}
                          </small>
                        </div>
                      )
                    ) : target?.format === "html" ? (
                      <HtmlCardThumb
                        html={target.thumbnailHtml || target.html}
                        previewImage={target.previewImage}
                        title={item.name}
                      />
                    ) : grp === "part" && covers[item.id]?.blocks?.[0] ? (
                      <div className="site">
                        <Scene
                          wide
                          frame={covers[item.id]?.frame}
                          b={covers[item.id].blocks[0]}
                        />
                      </div>
                    ) : target?.blocks?.[0] ? (
                      <div className="site">
                        <Scene
                          wide
                          frame={grp === "frame"}
                          b={target.blocks[0]}
                        />
                      </div>
                    ) : (
                      <div className="saved-comp-thumb">
                        <span className="saved-comp-pill">{item.name}</span>
                        <small>{groupLabels[grp]}</small>
                      </div>
                    )}
                  </button>
                  <span className="project-card-badge is-neutral">
                    {grp === "effect" && <Sparkles size={11} />}
                    {grp === "frame" && <LayoutTemplate size={11} />}
                    {grp === "part" && <Layers size={11} />}
                    {grp === "component" && <MousePointerClick size={11} />}
                    {groupLabels[grp]}
                  </span>
                </div>

                <div className="project-card-meta">
                  <div className="project-card-info">
                    <button
                      type="button"
                      className="project-name-btn"
                      onClick={() => handleOpen(item)}
                    >
                      {item.name}
                    </button>
                    <small>
                      {compObj ? compObj.interactionLabel : groupLabels[grp]}
                    </small>
                  </div>
                  <button
                    type="button"
                    className="icon-btn danger"
                    title="Bỏ lưu"
                    aria-label={"Bỏ lưu " + item.name}
                    onClick={() => onRemoveSaved(item.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <Bookmark size={32} className="empty-icon" />
          <h3>
            {query
              ? "Không có mục đã lưu khớp từ khóa"
              : group === "all"
                ? "Bạn chưa lưu tài nguyên nào"
                : `Chưa có mục nào trong nhóm ${SAVED_GROUPS.find((x) => x.id === group)?.label}`}
          </h3>
          <p>
            Nhấn biểu tượng trái tim trên mẫu thiết kế, khung sườn, hiệu ứng
            website hoặc đánh dấu khối trong trình chỉnh sửa để lưu vào đây.
          </p>
          <div className="empty-actions">
            {query ? (
              <button
                type="button"
                className="btn-outline"
                onClick={() => setQuery?.("")}
              >
                Xóa tìm kiếm
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={onGoExplore}
                >
                  Mở Thiết kế website
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={onGoEffects}
                >
                  Mở Hiệu ứng website
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
