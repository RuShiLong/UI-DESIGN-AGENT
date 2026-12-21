import React, { useState, useMemo } from "react";
import {
  Search,
  Plus,
  ArrowRight,
  ChevronDown,
  Copy,
  Pencil,
  Trash2,
  Folder,
  Bookmark,
  Sparkles,
  LayoutTemplate,
  MousePointerClick,
  Layers,
  Check,
  X,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { templates } from "../design";
import {
  SAVED_GROUPS,
  classifySavedItem,
  SITE_EFFECTS,
  COMPONENT_EFFECTS,
  getTemplateMeta,
} from "../catalog";
import { Scene } from "../Page";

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
  examples,
  onCreateNew,
  onOpenProject,
  onRenameProject,
  onDuplicateProject,
  onDeleteProject,
  Modal,
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  const [openMenu, setOpenMenu] = useState("");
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
    <div
      className="projects-view"
      onClick={(e) => {
        if (!e.target.closest(".popover-anchor")) setOpenMenu("");
      }}
    >
      <div className="page-head">
        <h1 className="editorial-heading">
          Dự án <em>của tôi</em>
        </h1>
        <div className="page-head-controls">
          <div className="search-field">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              aria-label="Tìm dự án"
              placeholder="Tìm dự án…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className="clear-inline"
                aria-label="Xóa từ khóa tìm dự án"
                onClick={() => setQuery("")}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="popover-anchor">
            <button
              type="button"
              className="btn-outline"
              onClick={(e) => {
                e.stopPropagation();
                setOpenMenu(openMenu === "sort" ? "" : "sort");
              }}
            >
              <span>{sort === "recent" ? "Gần đây nhất" : "Tên A–Z"}</span>
              <ChevronDown size={14} />
            </button>
            {openMenu === "sort" && (
              <div className="popover-menu right">
                {[
                  ["recent", "Gần đây nhất"],
                  ["az", "Tên A–Z"],
                ].map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    className={
                      "popover-item " + (sort === k ? "is-selected" : "")
                    }
                    onClick={() => {
                      setSort(k);
                      setOpenMenu("");
                    }}
                  >
                    <span>{lbl}</span>
                    {sort === k && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={onCreateNew}
          >
            <Plus size={16} />
            <span>Tạo website</span>
          </button>
        </div>
      </div>

      {recentProject && !query && (
        <section className="resume-card" aria-label="Tiếp tục công việc gần nhất">
          <div className="resume-thumb">
            <div className="site">
              <Scene
                wide
                frame={covers[recentProject.id]?.frame}
                b={
                  covers[recentProject.id]?.blocks[0] ||
                  examples[recentProject.theme || 0].blocks[0]
                }
              />
            </div>
          </div>
          <div className="resume-body">
            <span className="eyebrow-tag">Tiếp tục công việc gần nhất</span>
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
                <Clock size={13} /> Chỉnh sửa {formatDate(recentProject.updated)}
              </span>
            </div>
            <p className="resume-note">
              Bản lưu cục bộ trong tài khoản của bạn. Việc xuất bản tên miền là
              bước riêng biệt sau khi tải mã nguồn.
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onOpenProject(recentProject)}
            >
              Tiếp tục chỉnh sửa <ArrowRight size={16} />
            </button>
          </div>
        </section>
      )}

      {filtered.length > 0 ? (
        <div className="template-grid projects-grid">
          {filtered.map((item) => {
            const cover = covers[item.id];
            const isWire = cover?.frame === true;
            const tpl = templates[item.theme] || templates[0];
            return (
              <article className="tpl-card project-card" key={item.id}>
                <div className="tpl-preview-wrap">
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
                        b={cover?.blocks[0] || examples[tpl.id].blocks[0]}
                      />
                    </div>
                  </button>
                  <span
                    className={
                      "project-card-badge " + (isWire ? "is-wire" : "is-design")
                    }
                  >
                    {isWire ? "Đang dựng khung" : "Đang thiết kế"}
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
                    <small>Chỉnh sửa {formatDate(item.updated)}</small>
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
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      title="Nhân bản"
                      aria-label={"Nhân bản " + item.name}
                      onClick={() => onDuplicateProject(item)}
                    >
                      <Copy size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      title="Xóa dự án"
                      aria-label={"Xóa " + item.name}
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <Folder size={36} className="empty-icon" />
          <h3>
            {query
              ? "Không tìm thấy dự án khớp từ khóa"
              : "Bạn chưa có dự án nào"}
          </h3>
          <p>
            {query
              ? "Thử tìm bằng tên khác hoặc xóa từ khóa tìm kiếm."
              : "Bắt đầu nhanh từ một mẫu có sẵn hoặc dựng khung trắng đen theo ý tưởng của bạn."}
          </p>
          <div className="empty-actions">
            {query ? (
              <button
                type="button"
                className="btn-outline"
                onClick={() => setQuery("")}
              >
                Xóa tìm kiếm
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary"
                onClick={onCreateNew}
              >
                <Plus size={16} /> Tạo website đầu tiên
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
  examples,
  onOpenTemplate,
  onOpenPart,
  onOpenEffect,
  onOpenComponent,
  onRemoveSaved,
  onGoExplore,
  onGoEffects,
}) {
  const [group, setGroup] = useState("all");
  const [query, setQuery] = useState("");

  const savedItems = useMemo(() => {
    return items
      .filter((x) => x.kind !== "project")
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
    effect: "Hiệu ứng",
    component: "Nút & thành phần",
  };

  function handleOpen(item) {
    if (item.savedGroup === "website") {
      const t = templates[item.theme] || templates[0];
      onOpenTemplate(getTemplateMeta(t), "design");
      return;
    }
    if (item.savedGroup === "frame") {
      const t = templates[item.theme] || templates[0];
      onOpenTemplate(getTemplateMeta(t), "wire");
      return;
    }
    if (item.savedGroup === "part") {
      onOpenPart(item);
      return;
    }
    if (item.savedGroup === "effect") {
      const fxId = item.id.replace(/^fx-/, "");
      onOpenEffect(fxId);
      return;
    }
    if (item.savedGroup === "component") {
      const compId = item.id.replace(/^comp-/, "");
      onOpenComponent(compId);
    }
  }

  return (
    <div className="saved-view">
      <div className="page-head">
        <h1 className="editorial-heading">
          Kho <em>đã lưu</em>
        </h1>
        <div className="page-head-controls">
          <div className="search-field">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              aria-label="Tìm mục đã lưu"
              placeholder="Tìm trong mục đã lưu…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className="clear-inline"
                aria-label="Xóa từ khóa"
                onClick={() => setQuery("")}
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="privacy-note">
        <ShieldCheck size={15} />
        <span>
          Tài nguyên bạn lưu chỉ thuộc kho riêng của tài khoản này để mở lại
          nhanh — Forma không tự động ghi nhớ gu hay dùng dữ liệu để huấn luyện
          AI.
        </span>
      </div>

      <div className="filter-bar">
        <div className="pill-scroll" role="tablist" aria-label="Nhóm tài nguyên đã lưu">
          {SAVED_GROUPS.map((g) => (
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
        <div className="template-grid">
          {filtered.map((item) => {
            const grp = item.savedGroup;
            const tpl = templates[item.theme] || templates[0];
            const fxObj =
              grp === "effect"
                ? SITE_EFFECTS.find((x) => x.id === item.id.replace(/^fx-/, ""))
                : null;
            const compObj =
              grp === "component"
                ? COMPONENT_EFFECTS.find(
                    (x) => x.id === item.id.replace(/^comp-/, ""),
                  )
                : null;

            return (
              <article className="tpl-card saved-card" key={item.id}>
                <div className="tpl-preview-wrap">
                  <button
                    type="button"
                    className="tpl-thumb"
                    aria-label={"Mở " + item.name}
                    onClick={() => handleOpen(item)}
                  >
                    {grp === "component" ? (
                      <div className="saved-comp-thumb">
                        <span className="saved-comp-pill">
                          {compObj?.defaultLabel || item.name}
                        </span>
                        <small>{compObj?.interactionLabel || "Thành phần"}</small>
                      </div>
                    ) : (
                      <div className="site">
                        <Scene
                          wide
                          frame={
                            grp === "frame" ||
                            (grp === "part" && covers[item.id]?.frame)
                          }
                          b={
                            grp === "part" && covers[item.id]?.blocks?.[0]
                              ? covers[item.id].blocks[0]
                              : examples[tpl.id].blocks[0]
                          }
                        />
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

                <div className="tpl-meta">
                  <button
                    type="button"
                    className="tpl-title-btn"
                    onClick={() => handleOpen(item)}
                  >
                    <strong>{item.name}</strong>
                    <span className="dot" aria-hidden="true">
                      •
                    </span>
                    <span className="tpl-topic">
                      {fxObj
                        ? fxObj.triggerLabel
                        : compObj
                          ? compObj.interactionLabel
                          : groupLabels[grp]}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    title="Bỏ lưu"
                    aria-label={"Bỏ lưu " + item.name}
                    onClick={() => onRemoveSaved(item.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <Bookmark size={36} className="empty-icon" />
          <h3>
            {query
              ? "Không có mục đã lưu khớp từ khóa"
              : group === "all"
                ? "Bạn chưa lưu tài nguyên nào"
                : `Chưa có mục nào trong nhóm ${SAVED_GROUPS.find((x) => x.id === group)?.label}`}
          </h3>
          <p>
            Nhấn biểu tượng trái tim trên mẫu thiết kế, khung sườn, hiệu ứng
            hoặc đánh dấu khối trong trình chỉnh sửa để lưu vào đây.
          </p>
          <div className="empty-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={onGoExplore}
            >
              Khám phá thiết kế
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={onGoEffects}
            >
              Mở Thư viện hiệu ứng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
