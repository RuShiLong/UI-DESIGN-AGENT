import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Search,
  Filter,
  Heart,
  Monitor,
  Smartphone,
  RotateCcw,
  ArrowRight,
  ArrowUpRight,
  Play,
  ChevronDown,
  Lock,
  Check,
  X,
  LoaderCircle,
  Download,
  Undo2,
  Info,
  Menu as MenuIcon,
} from "lucide-react";
import {
  templates,
  applyBlockEffect,
  applyButtonEffect,
} from "../design";
import {
  SITE_EFFECTS,
  COMPONENT_CATEGORIES,
  INTERACTION_FILTERS,
  COMPONENT_EFFECTS,
  TOPICS,
} from "../catalog";
import { Scene } from "../Page";
import { api } from "../io";

const TRIGGER_PILLS = [
  { id: "all", label: "Tất cả" },
  { id: "scroll", label: "Khi cuộn" },
  { id: "appear", label: "Khi xuất hiện" },
  { id: "hover", label: "Di chuột" },
  { id: "click", label: "Khi nhấn" },
];

const SECTION_TYPES = [
  "Tất cả",
  "Hero",
  "Hình ảnh",
  "Văn bản",
  "Chuyển trang",
  "Thư viện ảnh",
  "Nền",
];

function InteractiveButtonDemo({
  comp,
  custom,
  forceActive = false,
  speed = 1,
  onInteract,
}) {
  const [phase, setPhase] = useState("idle");
  const [mag, setMag] = useState({ x: 0, y: 0 });
  const [tapActive, setTapActive] = useState(false);

  const label = custom?.label ?? comp.defaultLabel ?? "Khám phá";
  const bg = custom?.color ?? comp.defaultColor ?? "#111111";
  const radius = custom?.radius ?? comp.defaultRadius ?? 999;
  const iconType = custom?.icon ?? comp.defaultIcon ?? "none";

  const isLightBg = bg.toLowerCase() === "#ffffff";
  const fg = isLightBg ? "#111111" : (comp.defaultTextColor || "#ffffff");

  const active = forceActive || tapActive;

  function triggerSafeSimulation(e) {
    e.stopPropagation();
    onInteract?.();
    if (comp.id === "loading-success") {
      if (phase !== "idle") return;
      setPhase("loading");
      setTimeout(() => setPhase("success"), Math.round(900 / speed));
      setTimeout(() => setPhase("idle"), Math.round(2400 / speed));
      return;
    }
    if (comp.id === "download-progress") {
      if (phase !== "idle") return;
      setPhase("loading");
      setTimeout(() => setPhase("success"), Math.round(1150 / speed));
      setTimeout(() => setPhase("idle"), Math.round(2600 / speed));
      return;
    }
    setTapActive(true);
    setTimeout(() => setTapActive(false), Math.round(650 / speed));
  }

  const iconEl =
    iconType === "arrow-right" ? (
      <ArrowRight size={15} className="demo-arrow" />
    ) : iconType === "arrow-up-right" ? (
      <ArrowUpRight size={15} className="demo-arrow" />
    ) : null;

  return (
    <button
      type="button"
      className={[
        "demo-btn",
        `demo-btn-${comp.id}`,
        active ? "is-forced" : "",
        phase !== "idle" ? `is-${phase}` : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        "--demo-bg": bg,
        "--demo-alt": comp.defaultAltColor || "#00000033",
        "--demo-fg": fg,
        "--demo-radius": radius >= 999 ? "999px" : radius + "px",
        "--demo-speed": String(speed),
        transform:
          comp.id === "magnetic" && !forceActive
            ? `translate(${mag.x}px, ${mag.y}px)`
            : undefined,
      }}
      onClick={triggerSafeSimulation}
      onMouseMove={(e) => {
        if (comp.id !== "magnetic" || forceActive) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * 12;
        setMag({ x, y });
      }}
      onMouseLeave={() => {
        if (comp.id === "magnetic") setMag({ x: 0, y: 0 });
      }}
    >
      {comp.id === "text-slide" ? (
        <span className="demo-slide-wrap">
          <span className="demo-slide-main">{label}</span>
          <span className="demo-slide-clone" aria-hidden="true">
            {label}
          </span>
        </span>
      ) : comp.id === "loading-success" ? (
        <span className="demo-btn-inner">
          {(forceActive || phase === "loading") && (
            <>
              <LoaderCircle size={15} className="spin" />
              <span>Đang xử lý…</span>
            </>
          )}
          {!forceActive && phase === "success" && (
            <>
              <Check size={15} />
              <span>Đã gửi</span>
            </>
          )}
          {!forceActive && phase === "idle" && <span>{label}</span>}
        </span>
      ) : comp.id === "download-progress" ? (
        <span className="demo-btn-inner">
          <span className="demo-progress-bar" aria-hidden="true" />
          {forceActive || phase === "success" ? (
            <>
              <Check size={15} />
              <span>Hoàn tất</span>
            </>
          ) : phase === "loading" ? (
            <>
              <Download size={15} />
              <span>Đang tải 78%…</span>
            </>
          ) : (
            <>
              <Download size={15} />
              <span>{label}</span>
            </>
          )}
        </span>
      ) : (
        <span className="demo-btn-inner">
          <span>{label}</span>
          {iconEl}
        </span>
      )}
    </button>
  );
}

function InteractiveComponentDemo({ comp, forceActive = false, speed = 1 }) {
  const [on, setOn] = useState(forceActive);
  const [tabIdx, setTabIdx] = useState(forceActive ? 1 : 0);
  const [inputVal, setInputVal] = useState(forceActive ? "Forma Studio" : "");

  useEffect(() => {
    setOn(forceActive);
    setTabIdx(forceActive ? 1 : 0);
    setInputVal(forceActive ? "Forma Studio" : "");
  }, [forceActive, comp.id]);

  const style = { "--demo-speed": String(speed) };

  if (comp.id === "icon-heart-pop") {
    return (
      <button
        type="button"
        style={style}
        className={"demo-icon-btn " + (on ? "is-on" : "")}
        aria-pressed={on}
        aria-label="Thử biểu tượng lưu"
        onClick={(e) => {
          e.stopPropagation();
          setOn(!on);
        }}
      >
        <Heart size={22} fill={on ? "currentColor" : "none"} />
      </button>
    );
  }
  if (comp.id === "icon-menu-morph") {
    return (
      <button
        type="button"
        style={style}
        className={"demo-icon-btn " + (on ? "is-on" : "")}
        aria-pressed={on}
        aria-label="Thử biểu tượng menu"
        onClick={(e) => {
          e.stopPropagation();
          setOn(!on);
        }}
      >
        {on ? <X size={21} /> : <MenuIcon size={21} />}
      </button>
    );
  }
  if (comp.id === "card-lift") {
    return (
      <div
        style={style}
        className={"demo-mini-card " + (forceActive || on ? "is-lifted" : "")}
        onClick={(e) => {
          e.stopPropagation();
          setOn(!on);
        }}
      >
        <div className="demo-mini-card-media" />
        <div className="demo-mini-card-line w70" />
        <div className="demo-mini-card-line w45" />
      </div>
    );
  }
  if (comp.id === "input-float") {
    return (
      <div
        style={style}
        className={
          "demo-float-field " + (forceActive || inputVal ? "has-val" : "")
        }
        onClick={(e) => e.stopPropagation()}
      >
        <input
          type="text"
          value={inputVal}
          aria-label="Thử ô nhập nhãn nổi"
          onChange={(e) => setInputVal(e.target.value)}
          placeholder=" "
        />
        <label>Tên dự án</label>
      </div>
    );
  }
  if (comp.id === "switch-spring") {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Thử công tắc đàn hồi"
        style={style}
        className={"toggle-switch demo-switch " + (on ? "is-on" : "")}
        onClick={(e) => {
          e.stopPropagation();
          setOn(!on);
        }}
      >
        <span className="toggle-thumb" />
      </button>
    );
  }
  if (comp.id === "menu-pill-slide") {
    return (
      <div
        style={style}
        className="demo-seg-menu"
        onClick={(e) => e.stopPropagation()}
      >
        {["Tổng quan", "Mẫu", "Xuất mã"].map((lbl, idx) => (
          <button
            key={lbl}
            type="button"
            className={tabIdx === idx ? "is-active" : ""}
            onClick={() => setTabIdx(idx)}
          >
            {lbl}
          </button>
        ))}
      </div>
    );
  }
  if (comp.id === "loading-shimmer") {
    return (
      <div style={style} className="demo-skeleton" aria-label="Khung chờ tải">
        <div className="skel-box" />
        <div className="skel-line w80" />
        <div className="skel-line w55" />
      </div>
    );
  }
  return (
    <div style={style} className="demo-feedback-wrap">
      <button
        type="button"
        className="btn-outline demo-trigger-sm"
        onClick={(e) => {
          e.stopPropagation();
          setOn(!on);
        }}
      >
        {on ? "Ẩn phản hồi" : "Xem phản hồi"}
      </button>
      {on && (
        <div className="demo-toast-pill" role="status">
          <Check size={14} /> Đã lưu thay đổi
        </div>
      )}
    </div>
  );
}

export default function EffectsView({
  examples,
  items,
  save,
  run,
  msg,
  refresh,
  Modal,
  isSavedItem,
  onToggleSaveItem,
  onOpenProject,
  onGoExplore,
  initialSubTab = "site",
  initialEffectId = "zoom",
  initialCompId = "arrow-slide",
}) {
  const [subTab, setSubTab] = useState(initialSubTab);
  const [search, setSearch] = useState("");
  const [triggerFilter, setTriggerFilter] = useState("all");
  const [topicFilter, setTopicFilter] = useState("all");
  const [sectionFilter, setSectionFilter] = useState("Tất cả");
  const [supportFilter, setSupportFilter] = useState("all");
  const [openMenu, setOpenMenu] = useState("");

  // Tab 1 state
  const [selectedEffectId, setSelectedEffectId] = useState(initialEffectId);
  const [viewMode, setViewMode] = useState("design"); // "wire" | "design"
  const [device, setDevice] = useState("desktop"); // "desktop" | "mobile"
  const [enabled, setEnabled] = useState(true);
  const [playTick, setPlayTick] = useState(1);
  const [speed, setSpeed] = useState(0.8);
  const [intensity, setIntensity] = useState(1.2);
  const [previewTemplateId, setPreviewTemplateId] = useState(1); // Pulse mặc định
  const [scrollPct, setScrollPct] = useState(0);
  const scrollStageRef = useRef();

  // Tab 2 state
  const [compCat, setCompCat] = useState("button");
  const [interactionFilter, setInteractionFilter] = useState("all");
  const [selectedCompId, setSelectedCompId] = useState(initialCompId);
  const [compSpeed, setCompSpeed] = useState(1.0);
  const [customBtn, setCustomBtn] = useState({
    label: "Khám phá",
    color: "#111111",
    radius: 999,
    icon: "arrow-right",
  });

  // Apply-to-project modal state
  const [applyTarget, setApplyTarget] = useState(null); // { mode: "site" | "button", item }
  const [chosenProjectId, setChosenProjectId] = useState("");
  const [loadedProject, setLoadedProject] = useState(null);
  const [chosenBlockId, setChosenBlockId] = useState("");
  const [chosenElementId, setChosenElementId] = useState("");
  const [lastUndo, setLastUndo] = useState(null); // { projectBefore, name }

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    const found = SITE_EFFECTS.find((x) => x.id === initialEffectId);
    if (found) selectSiteEffect(found);
  }, [initialEffectId]);

  useEffect(() => {
    const found = COMPONENT_EFFECTS.find((x) => x.id === initialCompId);
    if (found) selectComponent(found);
  }, [initialCompId]);

  function selectSiteEffect(fx) {
    setSelectedEffectId(fx.id);
    setSpeed(fx.defaultSpeed);
    setIntensity(fx.defaultIntensity);
    setPreviewTemplateId(fx.defaultTemplate);
    setScrollPct(0);
    setPlayTick((k) => k + 1);
  }

  function selectComponent(comp) {
    setSelectedCompId(comp.id);
    setCompCat(comp.category);
    setCompSpeed(comp.defaultSpeed ?? 1.0);
    if (comp.category === "button") {
      setCustomBtn({
        label: comp.defaultLabel || "Khám phá",
        color: comp.defaultColor || "#111111",
        radius: comp.defaultRadius ?? 999,
        icon: comp.defaultIcon || "none",
      });
    }
  }

  const activeEffect =
    SITE_EFFECTS.find((x) => x.id === selectedEffectId) || SITE_EFFECTS[0];
  const activeComp =
    COMPONENT_EFFECTS.find((x) => x.id === selectedCompId) ||
    COMPONENT_EFFECTS[0];

  const filteredSiteEffects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SITE_EFFECTS.filter((fx) => {
      if (triggerFilter !== "all" && fx.trigger !== triggerFilter) return false;
      if (topicFilter !== "all" && fx.topicId !== topicFilter) return false;
      if (sectionFilter !== "Tất cả" && fx.sectionType !== sectionFilter)
        return false;
      if (supportFilter === "supported" && !fx.supported) return false;
      if (supportFilter === "preview" && fx.supported) return false;
      if (q) {
        const hay = `${fx.name} ${fx.enName} ${fx.triggerLabel} ${fx.target} ${fx.sectionType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, triggerFilter, topicFilter, sectionFilter, supportFilter]);

  const filteredComponents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COMPONENT_EFFECTS.filter((c) => {
      if (c.category !== compCat) return false;
      if (interactionFilter !== "all" && c.interaction !== interactionFilter)
        return false;
      if (supportFilter === "supported" && !c.supported) return false;
      if (supportFilter === "preview" && c.supported) return false;
      if (q && !`${c.name} ${c.summary} ${c.interactionLabel}`.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [compCat, interactionFilter, supportFilter, search]);

  const userProjects = useMemo(
    () => items.filter((x) => x.kind === "project"),
    [items],
  );

  async function openApplyModal(mode, item) {
    setApplyTarget({ mode, item });
    setLoadedProject(null);
    setChosenBlockId("");
    setChosenElementId("");
    if (userProjects.length > 0) {
      const firstId = userProjects[0].id;
      setChosenProjectId(firstId);
      await loadProjectForApply(firstId, mode);
    } else {
      setChosenProjectId("");
    }
  }

  async function loadProjectForApply(projectId, mode) {
    setChosenProjectId(projectId);
    if (!projectId) {
      setLoadedProject(null);
      return;
    }
    try {
      const proj = await api("items/" + projectId);
      setLoadedProject(proj);
      if (mode === "site") {
        const firstUnlocked = proj.blocks.find((b) => !b.locked);
        setChosenBlockId(firstUnlocked ? firstUnlocked.id : "");
      } else {
        let foundBlock = "";
        let foundEl = "";
        for (const b of proj.blocks) {
          if (b.locked) continue;
          const btn = b.elements.find((e) => e.type === "button");
          if (btn) {
            foundBlock = b.id;
            foundEl = btn.id;
            break;
          }
        }
        setChosenBlockId(foundBlock);
        setChosenElementId(foundEl);
      }
    } catch (e) {
      msg(e.message);
    }
  }

  const previewAppliedProject = useMemo(() => {
    if (!loadedProject || !applyTarget || !chosenBlockId) return null;
    if (applyTarget.mode === "site") {
      return applyBlockEffect(
        loadedProject,
        [chosenBlockId],
        applyTarget.item.id,
        speed,
        intensity,
      );
    }
    if (!chosenElementId) return null;
    return applyButtonEffect(
      loadedProject,
      chosenBlockId,
      chosenElementId,
      applyTarget.item.id,
      compSpeed,
    );
  }, [
    loadedProject,
    applyTarget,
    chosenBlockId,
    chosenElementId,
    speed,
    intensity,
    compSpeed,
  ]);

  async function confirmApply() {
    if (!previewAppliedProject || !loadedProject) return;
    const beforeSnapshot = structuredClone(loadedProject);
    await run(async () => {
      const saved = await save(previewAppliedProject);
      setLastUndo({ projectBefore: { ...beforeSnapshot, updated: saved.updated }, updatedProject: saved });
      await refresh();
      setApplyTarget(null);
      msg(`Đã áp dụng “${applyTarget.item.name}” vào dự án ${saved.name}`);
    }, "Đang áp dụng hiệu ứng vào dự án…");
  }

  async function undoLastApply() {
    if (!lastUndo) return;
    await run(async () => {
      await save(lastUndo.projectBefore);
      await refresh();
      setLastUndo(null);
      msg("Đã hoàn tác hiệu ứng vừa áp dụng");
    }, "Đang hoàn tác…");
  }

  const relatedEffects = activeEffect.related
    .map((id) => SITE_EFFECTS.find((x) => x.id === id))
    .filter(Boolean);

  const highlightZone =
    activeEffect.sectionType === "Hình ảnh"
      ? "image"
      : activeEffect.sectionType === "Văn bản"
        ? "text"
        : "all";

  const scrollDrivenStyle =
    enabled &&
    viewMode === "design" &&
    ["zoom", "parallax", "scale-scroll", "horizontal-scroll"].includes(
      activeEffect.id,
    )
      ? {
          "--scroll-p": String(scrollPct),
        }
      : undefined;

  return (
    <div
      className="effects-view"
      onClick={(e) => {
        if (!e.target.closest(".popover-anchor")) setOpenMenu("");
      }}
    >
      <div className="page-head">
        <h1 className="editorial-heading">
          Thư viện <em>hiệu ứng</em>
        </h1>
        <div className="page-head-controls">
          <div className="search-field">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              aria-label="Tìm hiệu ứng"
              placeholder="Tìm hiệu ứng…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="clear-inline"
                aria-label="Xóa từ khóa tìm kiếm"
                onClick={() => setSearch("")}
              >
                <X size={14} />
              </button>
            )}
          </div>
          <div className="popover-anchor">
            <button
              type="button"
              className={
                "btn-outline filter-trigger " +
                (openMenu === "filter" ||
                sectionFilter !== "Tất cả" ||
                supportFilter !== "all"
                  ? "is-active"
                  : "")
              }
              aria-expanded={openMenu === "filter"}
              onClick={(e) => {
                e.stopPropagation();
                setOpenMenu(openMenu === "filter" ? "" : "filter");
              }}
            >
              <Filter size={15} />
              <span>Bộ lọc</span>
            </button>
            {openMenu === "filter" && (
              <div className="popover-menu right fx-filter-pop">
                <div className="popover-label">Khả năng tích hợp</div>
                {[
                  ["all", "Tất cả hiệu ứng"],
                  ["supported", "Áp dụng được vào dự án"],
                  ["preview", "Chỉ xem thử"],
                ].map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    className={
                      "popover-item " + (supportFilter === k ? "is-selected" : "")
                    }
                    onClick={() => setSupportFilter(k)}
                  >
                    <span>{lbl}</span>
                    {supportFilter === k && <Check size={14} />}
                  </button>
                ))}
                {subTab === "site" && (
                  <>
                    <div className="popover-sep" />
                    <div className="popover-label">Phân loại vùng tác động</div>
                    {SECTION_TYPES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        className={
                          "popover-item " +
                          (sectionFilter === st ? "is-selected" : "")
                        }
                        onClick={() => setSectionFilter(st)}
                      >
                        <span>{st}</span>
                        {sectionFilter === st && <Check size={14} />}
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {lastUndo && (
        <div className="undo-banner" role="status">
          <span>
            Đã cập nhật hiệu ứng cho dự án{" "}
            <strong>{lastUndo.updatedProject.name}</strong>.
          </span>
          <div className="row">
            <button
              type="button"
              className="btn-outline btn-sm"
              onClick={undoLastApply}
            >
              <Undo2 size={14} /> Hoàn tác áp dụng
            </button>
            <button
              type="button"
              className="btn-primary btn-sm"
              onClick={() => onOpenProject(lastUndo.updatedProject)}
            >
              Mở trình chỉnh sửa
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Ẩn thông báo"
              onClick={() => setLastUndo(null)}
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      <div className="subtabs" role="tablist" aria-label="Nhóm thư viện hiệu ứng">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "site"}
          className={subTab === "site" ? "is-active" : ""}
          onClick={() => setSubTab("site")}
        >
          Website &amp; khối giao diện
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "components"}
          className={subTab === "components" ? "is-active" : ""}
          onClick={() => setSubTab("components")}
        >
          Nút &amp; thành phần
        </button>
      </div>

      {subTab === "site" ? (
        <>
          <div className="filter-bar">
            <div className="pill-scroll">
              {TRIGGER_PILLS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={
                    "pill-btn " + (triggerFilter === p.id ? "is-active" : "")
                  }
                  onClick={() => setTriggerFilter(p.id)}
                >
                  {p.label}
                </button>
              ))}
              <div className="popover-anchor">
                <button
                  type="button"
                  className={
                    "pill-btn " + (topicFilter !== "all" ? "is-active" : "")
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenMenu(openMenu === "fx-topic" ? "" : "fx-topic");
                  }}
                >
                  <span>
                    {topicFilter === "all"
                      ? "Chủ đề"
                      : TOPICS.find((x) => x.id === topicFilter)?.shortLabel ||
                        "Chủ đề"}
                  </span>
                  <ChevronDown size={14} />
                </button>
                {openMenu === "fx-topic" && (
                  <div className="popover-menu topic-popover">
                    <button
                      type="button"
                      className={
                        "popover-item " +
                        (topicFilter === "all" ? "is-selected" : "")
                      }
                      onClick={() => {
                        setTopicFilter("all");
                        setOpenMenu("");
                      }}
                    >
                      <span>Tất cả chủ đề</span>
                      {topicFilter === "all" && <Check size={14} />}
                    </button>
                    {TOPICS.filter((tp) =>
                      SITE_EFFECTS.some((fx) => fx.topicId === tp.id),
                    ).map((tp) => (
                      <button
                        key={tp.id}
                        type="button"
                        className={
                          "popover-item " +
                          (topicFilter === tp.id ? "is-selected" : "")
                        }
                        onClick={() => {
                          setTopicFilter(tp.id);
                          setOpenMenu("");
                        }}
                      >
                        <span>{tp.label}</span>
                        {topicFilter === tp.id && <Check size={14} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <section className="studio-card site-fx-studio">
            <div className="studio-stage-col">
              <div className="studio-stage-top">
                <div className="seg-toggle" role="group" aria-label="Chế độ xem">
                  <button
                    type="button"
                    className={viewMode === "wire" ? "is-active" : ""}
                    onClick={() => setViewMode("wire")}
                  >
                    Khung sườn
                  </button>
                  <button
                    type="button"
                    className={viewMode === "design" ? "is-active" : ""}
                    onClick={() => setViewMode("design")}
                  >
                    Giao diện
                  </button>
                </div>

                <div className="device-toggle" role="group" aria-label="Kích thước màn hình">
                  <button
                    type="button"
                    className={device === "desktop" ? "is-active" : ""}
                    aria-label="Xem máy tính"
                    title="Máy tính"
                    onClick={() => setDevice("desktop")}
                  >
                    <Monitor size={16} />
                  </button>
                  <button
                    type="button"
                    className={device === "mobile" ? "is-active" : ""}
                    aria-label="Xem điện thoại"
                    title="Điện thoại"
                    onClick={() => setDevice("mobile")}
                  >
                    <Smartphone size={16} />
                  </button>
                </div>
              </div>

              <div
                ref={scrollStageRef}
                className={[
                  "studio-viewport",
                  device === "mobile" ? "is-mobile" : "",
                  activeEffect.trigger === "scroll" ? "is-scrollable" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onScroll={(e) => {
                  const el = e.currentTarget;
                  const max = el.scrollHeight - el.clientHeight;
                  setScrollPct(max > 0 ? el.scrollTop / max : 0);
                }}
              >
                <div
                  className={
                    "studio-site-frame " +
                    (enabled ? `fx-demo-${activeEffect.id}` : "fx-off")
                  }
                  style={scrollDrivenStyle}
                >
                  {activeEffect.id === "horizontal-scroll" ? (
                    <div className="horiz-demo-track">
                      <div
                        className="horiz-demo-rail"
                        style={{
                          transform: enabled
                            ? `translateX(${-scrollPct * 42 * intensity}%)`
                            : "none",
                        }}
                      >
                        {[0, 1, 2, 7].map((tid) => (
                          <div className="horiz-demo-card" key={tid}>
                            <div className="site">
                              <Scene
                                wide
                                frame={viewMode === "wire"}
                                b={examples[tid].blocks[0]}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      <p className="scroll-hint-bar">
                        Cuộn dọc bên trong khung để xem dải thẻ trượt ngang
                      </p>
                    </div>
                  ) : (
                    <div
                      className={"site " + (enabled ? "play" : "")}
                      key={`${activeEffect.id}-${previewTemplateId}-${viewMode}-${device}-${playTick}-${enabled}`}
                    >
                      <Scene
                        b={examples[previewTemplateId].blocks[0]}
                        frame={viewMode === "wire"}
                        highlightZone={viewMode === "wire" ? highlightZone : ""}
                        fxOverride={{
                          effect: enabled ? activeEffect.id : "none",
                          speed,
                          intensity,
                        }}
                      />
                      {activeEffect.trigger === "scroll" && (
                        <Scene
                          b={examples[previewTemplateId].blocks[1]}
                          frame={viewMode === "wire"}
                          idx={1}
                          fxOverride={{
                            effect: enabled ? activeEffect.id : "none",
                            speed,
                            intensity,
                          }}
                        />
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="studio-stage-foot">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    if (scrollStageRef.current)
                      scrollStageRef.current.scrollTop = 0;
                    setScrollPct(0);
                    setEnabled(true);
                    setPlayTick((k) => k + 1);
                  }}
                >
                  <RotateCcw size={15} />
                  <span>Phát lại</span>
                </button>

                <label className="switch-row">
                  <span>Bật hiệu ứng</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label="Bật hoặc tắt hiệu ứng"
                    className={"toggle-switch " + (enabled ? "is-on" : "")}
                    onClick={() => {
                      setEnabled((v) => !v);
                      setPlayTick((k) => k + 1);
                    }}
                  >
                    <span className="toggle-thumb" />
                  </button>
                </label>
              </div>
            </div>

            <div className="studio-inspector-col">
              <div className="inspector-head">
                <div>
                  <h2>{activeEffect.name}</h2>
                  <p className="inspector-sub">
                    {activeEffect.triggerLabel} · {activeEffect.target}
                  </p>
                </div>
                <button
                  type="button"
                  className={
                    "icon-heart " +
                    (isSavedItem("fx-" + activeEffect.id) ? "is-saved" : "")
                  }
                  aria-label={
                    isSavedItem("fx-" + activeEffect.id)
                      ? "Bỏ lưu hiệu ứng"
                      : "Lưu hiệu ứng"
                  }
                  onClick={() =>
                    onToggleSaveItem({
                      id: "fx-" + activeEffect.id,
                      name: activeEffect.name,
                      theme: activeEffect.defaultTemplate,
                      savedType: "effect",
                      effectId: activeEffect.id,
                    })
                  }
                >
                  <Heart
                    size={18}
                    fill={
                      isSavedItem("fx-" + activeEffect.id)
                        ? "currentColor"
                        : "none"
                    }
                  />
                </button>
              </div>

              <div className="status-row">
                <span
                  className={
                    "status-tag " +
                    (activeEffect.supported ? "is-ready" : "is-preview")
                  }
                >
                  {activeEffect.supported
                    ? "Hỗ trợ áp dụng & xuất mã"
                    : "Chỉ xem thử"}
                </span>
              </div>

              <p className="inspector-desc">{activeEffect.summary}</p>

              <div className="slider-group">
                <label className="slider-row">
                  <div className="slider-meta">
                    <span>Tốc độ</span>
                    <strong>{speed.toFixed(1).replace(".", ",")}×</strong>
                  </div>
                  <input
                    type="range"
                    min="0.4"
                    max="2.0"
                    step="0.1"
                    value={speed}
                    onChange={(e) => {
                      setSpeed(Number(e.target.value));
                      setPlayTick((k) => k + 1);
                    }}
                  />
                </label>

                <label className="slider-row">
                  <div className="slider-meta">
                    <span>{activeEffect.intensityLabel}</span>
                    <strong>{activeEffect.formatIntensity(intensity)}</strong>
                  </div>
                  <input
                    type="range"
                    min={activeEffect.intensityMin}
                    max={activeEffect.intensityMax}
                    step={activeEffect.intensityStep}
                    value={intensity}
                    onChange={(e) => {
                      setIntensity(Number(e.target.value));
                      setPlayTick((k) => k + 1);
                    }}
                  />
                </label>
              </div>

              {activeEffect.supported ? (
                <button
                  type="button"
                  className="btn-primary full-btn"
                  onClick={() => openApplyModal("site", activeEffect)}
                >
                  Áp dụng vào dự án <ArrowRight size={16} />
                </button>
              ) : (
                <div className="preview-only-box" role="note">
                  <Info size={15} />
                  <span>{activeEffect.previewNote}</span>
                </div>
              )}

              <div className="related-section">
                <h3>Hiệu ứng liên quan</h3>
                <div className="related-grid">
                  {relatedEffects.map((rel) => {
                    const tpl = templates[rel.defaultTemplate];
                    return (
                      <button
                        key={rel.id}
                        type="button"
                        className="related-card"
                        onClick={() => selectSiteEffect(rel)}
                      >
                        <img src={"/" + tpl.img + ".jpg"} alt="" />
                        <span className="related-scrim" />
                        <span className="related-name">{rel.name}</span>
                        <span className="related-play" aria-hidden="true">
                          <Play size={10} fill="currentColor" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          <section className="fx-catalog-section">
            <div className="section-head">
              <h2>Danh sách hiệu ứng ({filteredSiteEffects.length})</h2>
            </div>
            {filteredSiteEffects.length > 0 ? (
              <div className="fx-list-grid">
                {filteredSiteEffects.map((fx) => {
                  const isActive = fx.id === activeEffect.id;
                  const saved = isSavedItem("fx-" + fx.id);
                  return (
                    <article
                      key={fx.id}
                      className={"fx-mini-card " + (isActive ? "is-active" : "")}
                    >
                      <button
                        type="button"
                        className="fx-mini-select"
                        onClick={() => selectSiteEffect(fx)}
                      >
                        <div className="fx-mini-top">
                          <strong>{fx.name}</strong>
                          <span
                            className={
                              "mini-badge " +
                              (fx.supported ? "is-ready" : "is-preview")
                            }
                          >
                            {fx.supported ? "Áp dụng được" : "Chỉ xem thử"}
                          </span>
                        </div>
                        <small>
                          {fx.triggerLabel} · {fx.target}
                        </small>
                      </button>
                      <button
                        type="button"
                        className={"icon-heart " + (saved ? "is-saved" : "")}
                        aria-label={saved ? "Bỏ lưu " + fx.name : "Lưu " + fx.name}
                        onClick={() =>
                          onToggleSaveItem({
                            id: "fx-" + fx.id,
                            name: fx.name,
                            theme: fx.defaultTemplate,
                            savedType: "effect",
                            effectId: fx.id,
                          })
                        }
                      >
                        <Heart size={15} fill={saved ? "currentColor" : "none"} />
                      </button>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state compact">
                <p>Không tìm thấy hiệu ứng phù hợp với bộ lọc.</p>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => {
                    setSearch("");
                    setTriggerFilter("all");
                    setTopicFilter("all");
                    setSectionFilter("Tất cả");
                    setSupportFilter("all");
                  }}
                >
                  Xóa bộ lọc
                </button>
              </div>
            )}
          </section>
        </>
      ) : (
        <>
          <div className="filter-bar">
            <div className="pill-scroll">
              {COMPONENT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={"pill-btn " + (compCat === cat.id ? "is-active" : "")}
                  onClick={() => {
                    setCompCat(cat.id);
                    const first = COMPONENT_EFFECTS.find(
                      (x) => x.category === cat.id,
                    );
                    if (first) selectComponent(first);
                  }}
                >
                  {cat.label}
                </button>
              ))}
              <div className="popover-anchor">
                <button
                  type="button"
                  className={
                    "pill-btn " + (interactionFilter !== "all" ? "is-active" : "")
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenMenu(openMenu === "inter" ? "" : "inter");
                  }}
                >
                  <span>
                    {INTERACTION_FILTERS.find((x) => x.id === interactionFilter)
                      ?.label || "Khi di chuột"}
                  </span>
                  <ChevronDown size={14} />
                </button>
                {openMenu === "inter" && (
                  <div className="popover-menu right">
                    {INTERACTION_FILTERS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={
                          "popover-item " +
                          (interactionFilter === f.id ? "is-selected" : "")
                        }
                        onClick={() => {
                          setInteractionFilter(f.id);
                          setOpenMenu("");
                        }}
                      >
                        <span>{f.label}</span>
                        {interactionFilter === f.id && <Check size={14} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <section className="studio-card comp-fx-studio">
            <div className="comp-grid-col">
              {filteredComponents.length > 0 ? (
                <div className="comp-grid">
                  {filteredComponents.map((comp) => {
                    const isSelected = comp.id === activeComp.id;
                    const saved = isSavedItem("comp-" + comp.id);
                    return (
                      <article
                        key={comp.id}
                        className={[
                          "comp-tile",
                          `stage-${comp.stageTheme || "light"}`,
                          isSelected ? "is-selected" : "",
                        ].join(" ")}
                        onClick={() => selectComponent(comp)}
                      >
                        <div className="comp-demo-center">
                          {comp.category === "button" ? (
                            <InteractiveButtonDemo
                              comp={comp}
                              custom={isSelected ? customBtn : undefined}
                              speed={isSelected ? compSpeed : comp.defaultSpeed}
                              onInteract={() => selectComponent(comp)}
                            />
                          ) : (
                            <InteractiveComponentDemo
                              comp={comp}
                              speed={isSelected ? compSpeed : comp.defaultSpeed}
                            />
                          )}
                        </div>
                        <div className="comp-tile-foot">
                          <button
                            type="button"
                            className="comp-name-btn"
                            aria-pressed={isSelected}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectComponent(comp);
                            }}
                          >
                            {comp.name}
                          </button>
                          <button
                            type="button"
                            className={"icon-heart " + (saved ? "is-saved" : "")}
                            aria-label={saved ? "Bỏ lưu " + comp.name : "Lưu " + comp.name}
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleSaveItem({
                                id: "comp-" + comp.id,
                                name: comp.name,
                                theme: 0,
                                savedType: "component",
                                componentId: comp.id,
                              });
                            }}
                          >
                            <Heart size={16} fill={saved ? "currentColor" : "none"} />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state compact">
                  <p>Không có thành phần nào khớp điều kiện lọc.</p>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => {
                      setInteractionFilter("all");
                      setSupportFilter("all");
                      setSearch("");
                    }}
                  >
                    Đặt lại bộ lọc
                  </button>
                </div>
              )}
            </div>

            <div className="studio-inspector-col">
              <div className="inspector-head">
                <div>
                  <h2>{activeComp.name}</h2>
                  <p className="inspector-sub">{activeComp.interactionLabel}</p>
                </div>
                <button
                  type="button"
                  className={
                    "icon-heart " +
                    (isSavedItem("comp-" + activeComp.id) ? "is-saved" : "")
                  }
                  aria-label="Lưu thành phần"
                  onClick={() =>
                    onToggleSaveItem({
                      id: "comp-" + activeComp.id,
                      name: activeComp.name,
                      theme: 0,
                      savedType: "component",
                      componentId: activeComp.id,
                    })
                  }
                >
                  <Heart
                    size={18}
                    fill={
                      isSavedItem("comp-" + activeComp.id)
                        ? "currentColor"
                        : "none"
                    }
                  />
                </button>
              </div>

              <div className="status-row">
                <span
                  className={
                    "status-tag " +
                    (activeComp.supported ? "is-ready" : "is-preview")
                  }
                >
                  {activeComp.supported
                    ? "Áp dụng được vào nút dự án"
                    : "Chỉ xem thử"}
                </span>
              </div>

              <div className="state-compare">
                <div className="state-block">
                  <span className="state-label">Mặc định</span>
                  <div
                    className={
                      "state-box stage-" + (activeComp.stageTheme || "light")
                    }
                  >
                    {activeComp.category === "button" ? (
                      <InteractiveButtonDemo
                        comp={activeComp}
                        custom={customBtn}
                        speed={compSpeed}
                        forceActive={false}
                      />
                    ) : (
                      <InteractiveComponentDemo
                        comp={activeComp}
                        speed={compSpeed}
                        forceActive={false}
                      />
                    )}
                  </div>
                </div>

                <div className="state-block">
                  <span className="state-label">
                    {activeComp.interactionLabel}
                  </span>
                  <div
                    className={
                      "state-box stage-" + (activeComp.stageTheme || "light")
                    }
                  >
                    {activeComp.category === "button" ? (
                      <InteractiveButtonDemo
                        comp={activeComp}
                        custom={customBtn}
                        speed={compSpeed}
                        forceActive={true}
                      />
                    ) : (
                      <InteractiveComponentDemo
                        comp={activeComp}
                        speed={compSpeed}
                        forceActive={true}
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="slider-group">
                <label className="slider-row">
                  <div className="slider-meta">
                    <span>Tốc độ</span>
                    <strong>{compSpeed.toFixed(1).replace(".", ",")}×</strong>
                  </div>
                  <input
                    type="range"
                    min="0.4"
                    max="2.0"
                    step="0.1"
                    value={compSpeed}
                    onChange={(e) => setCompSpeed(Number(e.target.value))}
                  />
                </label>

                {activeComp.customizable && (
                  <div className="btn-customizer">
                    <label className="field-sm">
                      <span>Nhãn nút thử</span>
                      <input
                        type="text"
                        maxLength={32}
                        value={customBtn.label}
                        onChange={(e) =>
                          setCustomBtn((c) => ({ ...c, label: e.target.value }))
                        }
                      />
                    </label>
                    <div className="custom-row-2">
                      <label className="field-sm">
                        <span>Màu nền</span>
                        <input
                          type="color"
                          value={customBtn.color}
                          onChange={(e) =>
                            setCustomBtn((c) => ({
                              ...c,
                              color: e.target.value,
                            }))
                          }
                        />
                      </label>
                      <label className="field-sm">
                        <span>Bo góc</span>
                        <select
                          value={customBtn.radius}
                          onChange={(e) =>
                            setCustomBtn((c) => ({
                              ...c,
                              radius: Number(e.target.value),
                            }))
                          }
                        >
                          <option value={8}>8px</option>
                          <option value={12}>12px</option>
                          <option value={16}>16px</option>
                          <option value={999}>Tròn (Pill)</option>
                        </select>
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {activeComp.supported ? (
                <button
                  type="button"
                  className="btn-primary full-btn"
                  onClick={() => openApplyModal("button", activeComp)}
                >
                  Áp dụng vào dự án <ArrowRight size={16} />
                </button>
              ) : (
                <div className="preview-only-box" role="note">
                  <Info size={15} />
                  <span>{activeComp.previewNote}</span>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {applyTarget && (
        <Modal large close={() => setApplyTarget(null)}>
          <div className="apply-modal">
            <div className="apply-modal-head">
              <h2>Áp dụng “{applyTarget.item.name}” vào dự án</h2>
              <p>
                Giữ nguyên nội dung, đường dẫn nút, bố cục đã duyệt và không
                chạm vào các khối đã khóa.
              </p>
            </div>

            {userProjects.length === 0 ? (
              <div className="empty-state compact">
                <p>
                  Bạn chưa có dự án nào để áp dụng hiệu ứng. Hãy tạo một dự án
                  từ mẫu hoặc dựng khung trước.
                </p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setApplyTarget(null);
                    onGoExplore();
                  }}
                >
                  Đi tới Khám phá mẫu
                </button>
              </div>
            ) : (
              <div className="apply-modal-body">
                <div className="apply-controls">
                  <label className="field-block">
                    <span>1. Chọn dự án hiện có</span>
                    <select
                      value={chosenProjectId}
                      onChange={(e) =>
                        loadProjectForApply(e.target.value, applyTarget.mode)
                      }
                    >
                      {userProjects.map((pr) => (
                        <option key={pr.id} value={pr.id}>
                          {pr.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  {loadedProject && (
                    <div className="field-block">
                      <span>
                        {applyTarget.mode === "site"
                          ? "2. Chọn khối tương thích"
                          : "2. Chọn nút tương thích trong khối mở khóa"}
                      </span>
                      <div className="target-list">
                        {loadedProject.blocks.map((blk) => {
                          if (applyTarget.mode === "site") {
                            return (
                              <button
                                key={blk.id}
                                type="button"
                                disabled={blk.locked}
                                className={
                                  "target-row " +
                                  (chosenBlockId === blk.id ? "is-selected" : "")
                                }
                                onClick={() => setChosenBlockId(blk.id)}
                              >
                                <span>{blk.name}</span>
                                {blk.locked ? (
                                  <span className="locked-tag">
                                    <Lock size={12} /> Đã khóa
                                  </span>
                                ) : chosenBlockId === blk.id ? (
                                  <Check size={14} />
                                ) : null}
                              </button>
                            );
                          }
                          const buttons = blk.elements.filter(
                            (e) => e.type === "button",
                          );
                          if (!buttons.length) return null;
                          return buttons.map((btn) => (
                            <button
                              key={btn.id}
                              type="button"
                              disabled={blk.locked}
                              className={
                                "target-row " +
                                (chosenElementId === btn.id ? "is-selected" : "")
                              }
                              onClick={() => {
                                setChosenBlockId(blk.id);
                                setChosenElementId(btn.id);
                              }}
                            >
                              <span>
                                {blk.name} → Nút “{btn.text}”
                              </span>
                              {blk.locked ? (
                                <span className="locked-tag">
                                  <Lock size={12} /> Đã khóa
                                </span>
                              ) : chosenElementId === btn.id ? (
                                <Check size={14} />
                              ) : null}
                            </button>
                          ));
                        })}
                      </div>
                      {applyTarget.mode === "button" && !chosenElementId && (
                        <p className="warn-note">
                          Dự án này hiện không có nút mở khóa nào phù hợp để áp
                          dụng.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="apply-preview-col">
                  <span className="state-label">3. Xem trước thay đổi</span>
                  {previewAppliedProject ? (
                    <div className="apply-preview-box">
                      <div className="site play">
                        <Scene
                          b={
                            previewAppliedProject.blocks.find(
                              (x) => x.id === chosenBlockId,
                            ) || previewAppliedProject.blocks[0]
                          }
                          frame={previewAppliedProject.frame}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="apply-preview-empty">
                      Chọn một khối hoặc nút mở khóa để xem trước.
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="modal-foot">
              <button
                type="button"
                className="btn-outline"
                onClick={() => setApplyTarget(null)}
              >
                Hủy
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={!previewAppliedProject}
                onClick={confirmApply}
              >
                Xác nhận áp dụng
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
