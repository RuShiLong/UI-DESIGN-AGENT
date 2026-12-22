import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Heart,
  ChevronDown,
  ChevronRight,
  Check,
  Info,
  Copy,
  Code2,
  Plus,
  Pencil,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { COMPONENT_CATEGORIES, INTERACTION_FILTERS } from "../catalog";
import { generateEffectSnippet } from "../effectSnippets";
import { CustomEffectPreview } from "./EffectCreatorModal";

const MOOD_STATES = [
  { id: "day", label: "Sáng" },
  { id: "dusk", label: "Hoàng hôn" },
  { id: "night", label: "Đêm" },
];

let sharedMoodAudioCtx = null;

function playMoodChime(mood) {
  try {
    if (
      typeof window === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!sharedMoodAudioCtx) sharedMoodAudioCtx = new Ctx();
    if (sharedMoodAudioCtx.state === "suspended") {
      sharedMoodAudioCtx.resume().catch(() => {});
    }
    const now = sharedMoodAudioCtx.currentTime;
    const osc = sharedMoodAudioCtx.createOscillator();
    const gain = sharedMoodAudioCtx.createGain();
    const freqs = {
      day: [587.33, 880],
      dusk: [440, 523.25],
      night: [349.23, 261.63],
    }[mood] || [440, 523.25];
    osc.type = "sine";
    osc.frequency.setValueAtTime(freqs[0], now);
    osc.frequency.exponentialRampToValueAtTime(freqs[1], now + 0.085);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.035, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    osc.connect(gain);
    gain.connect(sharedMoodAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  } catch {
    // Bỏ qua nếu trình duyệt chặn phát âm thanh tự động
  }
}

function MoodStopGlyph({ mood }) {
  if (mood === "day") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" />
        <path
          d="M12 3.2v2.1M12 18.7v2.1M3.2 12h2.1M18.7 12h2.1M5.8 5.8l1.5 1.5M16.7 16.7l1.5 1.5M18.2 5.8l-1.5 1.5M7.3 16.7l-1.5 1.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (mood === "dusk") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M7.5 14a4.5 4.5 0 0 1 9 0"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M12 6.2v1.8M6.6 8.6l1.3 1.3M17.4 8.6l-1.3 1.3M4.5 14.2h15M7.5 17h9M10 19.5h4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M17.6 14.9A6.4 6.4 0 0 1 9.1 6.4a6.5 6.5 0 1 0 8.5 8.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MoodOrbGlyph({ mood }) {
  if (mood === "day") {
    return (
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="w-mood-svg is-day"
      >
        <circle cx="14" cy="14" r="5.2" fill="#f59e0b" />
        <path
          d="M14 4.2v2.4M14 21.4v2.4M4.2 14h2.4M21.4 14h2.4M7.1 7.1l1.7 1.7M19.2 19.2l1.7 1.7M20.9 7.1l-1.7 1.7M8.8 19.2l-1.7 1.7"
          stroke="#f59e0b"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (mood === "dusk") {
    return (
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="w-mood-svg is-dusk"
      >
        <path d="M8.4 15.5a5.6 5.6 0 0 1 11.2 0Z" fill="#f7b377" />
        <path
          d="M5.5 16h17"
          stroke="#fde0b6"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M8.8 19h10.4M11.6 21.6h4.8"
          stroke="#f59e6c"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.78"
        />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="w-mood-svg is-night"
    >
      <path
        d="M19.2 16.9A6.9 6.9 0 0 1 10.6 8.3a7.1 7.1 0 1 0 8.6 8.6Z"
        fill="#f1f2ff"
      />
      <path
        className="w-mood-star s1"
        d="M19.8 6.8l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6.6-1.5Z"
        fill="#ffffff"
      />
      <path
        className="w-mood-star s2"
        d="M22.2 12.6l.4 1 1 .4-1 .4-.4 1-.4-1-1-.4 1-.4.4-1Z"
        fill="#c4b5fd"
      />
    </svg>
  );
}

function TriMoodSwitchDemo({ comp, custom, forceActive, speed = 1, onInteract }) {
  const initialMood = forceActive ? "dusk" : "night";
  const [mood, setMood] = useState(initialMood);
  const [moving, setMoving] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const stopsRef = useRef([]);
  const moveTimerRef = useRef();

  useEffect(() => {
    setMood(forceActive ? "dusk" : "night");
  }, [forceActive]);

  useEffect(() => () => clearTimeout(moveTimerRef.current), []);

  const moodIndex = MOOD_STATES.findIndex((m) => m.id === mood);
  const label = custom?.label ?? comp.defaultLabel ?? "Âm thanh";
  const radius =
    (custom?.radius ?? comp.defaultRadius ?? 999) >= 999
      ? "999px"
      : `${custom?.radius ?? comp.defaultRadius}px`;

  function selectMood(nextMood, withSound = true) {
    onInteract?.();
    if (nextMood === mood) return;
    const prevIdx = MOOD_STATES.findIndex((m) => m.id === mood);
    const nextIdx = MOOD_STATES.findIndex((m) => m.id === nextMood);
    const jump = Math.max(1, Math.abs(nextIdx - prevIdx));
    setMoving(jump);
    setMood(nextMood);
    if (withSound && soundOn) playMoodChime(nextMood);
    clearTimeout(moveTimerRef.current);
    moveTimerRef.current = setTimeout(
      () => setMoving(0),
      Math.round(360 / Math.max(speed, 0.4)),
    );
  }

  function handleKeyDown(e) {
    const i = MOOD_STATES.findIndex((m) => m.id === mood);
    let next = {
      ArrowRight: i + 1,
      ArrowDown: i + 1,
      ArrowLeft: i - 1,
      ArrowUp: i - 1,
      Home: 0,
      End: MOOD_STATES.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    next = (next + MOOD_STATES.length) % MOOD_STATES.length;
    selectMood(MOOD_STATES[next].id, true);
    stopsRef.current[next]?.focus();
  }

  return (
    <div
      className="w-mood-stage"
      data-mood={mood}
      style={{
        "--demo-speed": String(speed),
        "--mood-radius": radius,
        "--mood-accent": custom?.color || comp.defaultColor || "#7c66dc",
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className="w-mood-track"
        role="radiogroup"
        aria-label="Chọn chế độ Sáng, Hoàng hôn hoặc Đêm"
        onKeyDown={handleKeyDown}
      >
        <div
          className={
            "w-mood-thumb " +
            (moving === 2 ? "is-jump-2" : moving === 1 ? "is-jump-1" : "")
          }
          style={{ "--mood-i": moodIndex }}
          aria-hidden="true"
        >
          <span className="w-mood-orb" key={mood}>
            <MoodOrbGlyph mood={mood} />
          </span>
        </div>

        {MOOD_STATES.map((st, i) => {
          const checked = mood === st.id;
          return (
            <button
              key={st.id}
              ref={(el) => {
                stopsRef.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={`Chế độ ${st.label}`}
              tabIndex={checked ? 0 : -1}
              className={"w-mood-stop " + (checked ? "is-active" : "")}
              onClick={() => selectMood(st.id, true)}
            >
              <MoodStopGlyph mood={st.id} />
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className="w-mood-sound"
        aria-pressed={soundOn}
        onClick={() => {
          onInteract?.();
          setSoundOn((v) => !v);
        }}
      >
        {soundOn ? <Volume2 size={11} /> : <VolumeX size={11} />}
        <span>{soundOn ? `${label}: Bật` : `${label}: Tắt`}</span>
      </button>
    </div>
  );
}

// Danh bạ renderer cho các hiệu ứng tương tác chuyên sâu đăng ký tại src/userEffects.js
const REPO_EFFECT_DEMOS = {
  "theme-mood-tri-switch": TriMoodSwitchDemo,
};

function EffectDemoRenderer({
  comp,
  custom,
  forceActive = false,
  speed = 1,
  reduced = false,
  compact = false,
  onInteract,
}) {
  if (!comp) return null;
  if (comp.source === "user" || typeof comp.html === "string") {
    return (
      <CustomEffectPreview
        html={comp.html}
        css={comp.css}
        title={comp.name}
        reduced={reduced}
        compact={compact}
      />
    );
  }
  const DemoComp = REPO_EFFECT_DEMOS[comp.id];
  if (DemoComp) {
    return (
      <DemoComp
        comp={comp}
        custom={custom}
        forceActive={forceActive}
        speed={speed}
        onInteract={onInteract}
      />
    );
  }
  return (
    <div className="saved-comp-thumb">
      <span className="saved-comp-pill">{comp.name}</span>
      <small>{comp.interactionLabel}</small>
    </div>
  );
}

export default function EffectsView({
  effectsList = [],
  query = "",
  setQuery,
  msg,
  isSavedItem,
  onToggleSaveItem,
  onAddEffect,
  onEditEffect,
  onDeleteEffect,
  initialCompId = "",
  focusCategory = false,
}) {
  const firstEffect = effectsList[0] || null;
  const [compCat, setCompCat] = useState("all");
  const [interactionFilter, setInteractionFilter] = useState("all");
  const [openMenu, setOpenMenu] = useState("");
  const [selectedCompId, setSelectedCompId] = useState(
    initialCompId || firstEffect?.id || "",
  );
  const [compSpeed, setCompSpeed] = useState(firstEffect?.defaultSpeed ?? 1.0);
  const [reducedPreview, setReducedPreview] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [customCtrl, setCustomCtrl] = useState({
    label: firstEffect?.defaultLabel || firstEffect?.name || "",
    color: firstEffect?.defaultColor || "#7c66dc",
    radius: firstEffect?.defaultRadius ?? 999,
  });

  const railRef = useRef();

  function selectComponent(comp, switchCat = false) {
    if (!comp) return;
    setSelectedCompId(comp.id);
    if (switchCat) setCompCat(comp.category);
    setCompSpeed(comp.defaultSpeed ?? 1.0);
    setCustomCtrl({
      label: comp.defaultLabel || comp.name,
      color: comp.defaultColor || "#7c66dc",
      radius: comp.defaultRadius ?? 12,
    });
  }

  useEffect(() => {
    if (!initialCompId) return;
    const found = effectsList.find((x) => x.id === initialCompId);
    if (found) selectComponent(found, focusCategory);
  }, [initialCompId, focusCategory, effectsList]);

  useEffect(() => {
    if (
      effectsList.length > 0 &&
      !effectsList.some((x) => x.id === selectedCompId)
    ) {
      selectComponent(effectsList[0]);
    }
  }, [effectsList, selectedCompId]);

  const categoryCounts = useMemo(() => {
    const map = { all: effectsList.length };
    COMPONENT_CATEGORIES.forEach((c) => {
      map[c.id] = effectsList.filter((x) => x.category === c.id).length;
    });
    return map;
  }, [effectsList]);

  const filteredComponents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return effectsList.filter((c) => {
      if (compCat !== "all" && c.category !== compCat) return false;
      if (interactionFilter !== "all" && c.interaction !== interactionFilter)
        return false;
      if (q) {
        const catLabel =
          COMPONENT_CATEGORIES.find((x) => x.id === c.category)?.label || "";
        const hay =
          `${c.name} ${c.summary || ""} ${c.interactionLabel || ""} ${catLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [effectsList, compCat, interactionFilter, query]);

  const activeComp =
    effectsList.find((x) => x.id === selectedCompId) ||
    filteredComponents[0] ||
    effectsList[0] ||
    null;

  const activeCategoryObj = activeComp
    ? COMPONENT_CATEGORIES.find((c) => c.id === activeComp.category)
    : null;

  const snippetText = useMemo(
    () =>
      activeComp
        ? generateEffectSnippet(activeComp, {
            ...customCtrl,
            speed: compSpeed,
          })
        : "",
    [activeComp, customCtrl, compSpeed],
  );

  async function copySnippet() {
    if (!activeComp) return;
    try {
      await navigator.clipboard.writeText(snippetText);
      msg(`Đã sao chép mã cho “${activeComp.name}”`);
    } catch {
      setShowCode(true);
      msg(
        "Trình duyệt chặn sao chép tự động — hãy chọn và chép từ khung mã bên dưới.",
      );
    }
  }

  const activeCatLabel =
    compCat === "all"
      ? ""
      : COMPONENT_CATEGORIES.find((x) => x.id === compCat)?.label || "";

  return (
    <div
      className="effects-view"
      onClick={(e) => {
        if (!e.target.closest(".popover-anchor")) setOpenMenu("");
      }}
    >
      <div className="page-head">
        <div>
          <h1 className="page-title">Hiệu ứng website</h1>
          <p className="page-sub">
            {effectsList.length} hiệu ứng của bạn trên{" "}
            {COMPONENT_CATEGORIES.length} nhóm thành phần UI — thử trực tiếp,
            tùy chỉnh và sao chép mã HTML/CSS/JS.
          </p>
        </div>

        <div className="page-head-controls">
          <div className="popover-anchor">
            <button
              type="button"
              className={
                "pill-btn " + (interactionFilter !== "all" ? "is-active" : "")
              }
              aria-expanded={openMenu === "inter"}
              onClick={(e) => {
                e.stopPropagation();
                setOpenMenu(openMenu === "inter" ? "" : "inter");
              }}
            >
              <span>
                {INTERACTION_FILTERS.find((x) => x.id === interactionFilter)
                  ?.label || "Mọi tương tác"}
              </span>
              <ChevronDown size={14} />
            </button>
            {openMenu === "inter" && (
              <div className="popover-menu right" role="menu">
                {INTERACTION_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    role="menuitem"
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

          <button
            type="button"
            className="btn-primary"
            onClick={() =>
              onAddEffect?.(compCat === "all" ? "button" : compCat)
            }
          >
            <Plus size={15} />
            <span>Thêm hiệu ứng mới</span>
          </button>
        </div>
      </div>

      <div className="effects-cat-bar">
        <div className="topic-rail-wrap">
          <div
            ref={railRef}
            className="topic-rail"
            role="tablist"
            aria-label="16 nhóm thành phần website"
          >
            <button
              type="button"
              role="tab"
              aria-selected={compCat === "all"}
              className={"pill-btn " + (compCat === "all" ? "is-active" : "")}
              onClick={() => setCompCat("all")}
            >
              <span>Tất cả</span>
              <span className="pill-count">{categoryCounts.all}</span>
            </button>
            {COMPONENT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={compCat === cat.id}
                className={
                  "pill-btn " + (compCat === cat.id ? "is-active" : "")
                }
                onClick={() => {
                  setCompCat(cat.id);
                  const first = effectsList.find((x) => x.category === cat.id);
                  if (first) selectComponent(first);
                }}
              >
                <span>{cat.label}</span>
                <span className="pill-count">{categoryCounts[cat.id]}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="rail-scroll-btn"
            aria-label="Cuộn xem thêm nhóm thành phần"
            onClick={() =>
              railRef.current?.scrollBy({ left: 260, behavior: "smooth" })
            }
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <section
        className={
          "studio-card comp-fx-studio " +
          (reducedPreview ? "is-reduced-preview" : "")
        }
      >
        <div className="comp-grid-col">
          {filteredComponents.length > 0 ? (
            <div className="comp-grid">
              {filteredComponents.map((comp) => {
                const isSelected = activeComp?.id === comp.id;
                const saved = isSavedItem("comp-" + comp.id);
                const catName =
                  COMPONENT_CATEGORIES.find((x) => x.id === comp.category)
                    ?.label || "";
                const isUserCustom = comp.source === "user";
                return (
                  <article
                    key={comp.id}
                    className={"comp-tile " + (isSelected ? "is-selected" : "")}
                    onClick={() => selectComponent(comp)}
                  >
                    <div className="comp-tile-top">
                      <span className="comp-cat-tag">{catName}</span>
                      <span className="mini-badge is-preview">
                        {isUserCustom ? "Tự nạp" : "Tương tác"}
                      </span>
                    </div>

                    <div className="comp-demo-center">
                      <EffectDemoRenderer
                        comp={comp}
                        custom={isSelected ? customCtrl : undefined}
                        speed={isSelected ? compSpeed : comp.defaultSpeed}
                        reduced={reducedPreview}
                        onInteract={() => selectComponent(comp)}
                      />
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
                      <div className="tile-actions-row">
                        {isUserCustom && (
                          <>
                            <button
                              type="button"
                              className="icon-btn"
                              title="Sửa hiệu ứng"
                              aria-label={"Sửa " + comp.name}
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditEffect?.(comp);
                              }}
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn danger"
                              title="Xóa hiệu ứng"
                              aria-label={"Xóa " + comp.name}
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteEffect?.(comp);
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          className={"icon-heart " + (saved ? "is-saved" : "")}
                          aria-label={
                            saved ? "Bỏ lưu " + comp.name : "Lưu " + comp.name
                          }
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
                          <Heart
                            size={15}
                            fill={saved ? "currentColor" : "none"}
                          />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state compact">
              <h3>
                {compCat !== "all"
                  ? `Chưa có hiệu ứng nào trong nhóm “${activeCatLabel}”`
                  : "Không có hiệu ứng nào khớp bộ lọc"}
              </h3>
              <p>
                Bạn có thể thêm hiệu ứng HTML/CSS/JS trực tiếp vào nhóm này hoặc
                gửi video mẫu để dựng hiệu ứng tương tác chuyên sâu.
              </p>
              <div className="empty-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() =>
                    onAddEffect?.(compCat === "all" ? "button" : compCat)
                  }
                >
                  <Plus size={15} /> Thêm hiệu ứng vào nhóm này
                </button>
                {(compCat !== "all" ||
                  interactionFilter !== "all" ||
                  Boolean(query.trim())) && (
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => {
                      setCompCat("all");
                      setInteractionFilter("all");
                      setQuery?.("");
                    }}
                  >
                    Xem tất cả hiệu ứng
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <aside
          className="studio-inspector-col"
          aria-label="Bảng tùy chỉnh hiệu ứng"
        >
          {activeComp ? (
            <>
              <div className="inspector-head">
                <div>
                  <h2>{activeComp.name}</h2>
                  <p className="inspector-sub">
                    {activeCategoryObj?.label} · {activeComp.interactionLabel}
                  </p>
                </div>
                <button
                  type="button"
                  className={
                    "icon-heart " +
                    (isSavedItem("comp-" + activeComp.id) ? "is-saved" : "")
                  }
                  aria-label="Lưu hiệu ứng website"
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
                    size={17}
                    fill={
                      isSavedItem("comp-" + activeComp.id)
                        ? "currentColor"
                        : "none"
                    }
                  />
                </button>
              </div>

              <div className="status-row">
                <span className="status-tag is-preview">
                  {activeComp.source === "user"
                    ? "Hiệu ứng tự nạp · Lưu trên SQL Server"
                    : "Thử trực tiếp & sao chép mã HTML/CSS/JS"}
                </span>
              </div>

              <p className="inspector-desc">{activeComp.summary}</p>

              {activeComp.source === "user" ? (
                <div className="inspector-single-stage">
                  <EffectDemoRenderer
                    comp={activeComp}
                    reduced={reducedPreview}
                  />
                </div>
              ) : (
                <div className="state-compare">
                  <div className="state-block">
                    <span className="state-label">Mặc định</span>
                    <div className="state-box">
                      <EffectDemoRenderer
                        comp={activeComp}
                        custom={customCtrl}
                        speed={compSpeed}
                        forceActive={false}
                      />
                    </div>
                  </div>

                  <div className="state-block">
                    <span className="state-label">
                      {activeComp.interactionLabel}
                    </span>
                    <div className="state-box">
                      <EffectDemoRenderer
                        comp={activeComp}
                        custom={customCtrl}
                        speed={compSpeed}
                        forceActive={true}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeComp.customizable && (
                <div className="slider-group">
                  <label className="slider-row">
                    <div className="slider-meta">
                      <span>Tốc độ</span>
                      <strong>
                        {compSpeed.toFixed(1).replace(".", ",")}×
                      </strong>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="1.8"
                      step="0.1"
                      value={compSpeed}
                      onChange={(e) => setCompSpeed(Number(e.target.value))}
                    />
                  </label>
                </div>
              )}

              <div className="switch-line">
                <span>Giảm chuyển động</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={reducedPreview}
                  aria-label="Giả lập chế độ giảm chuyển động"
                  className={
                    "toggle-switch " + (reducedPreview ? "is-on" : "")
                  }
                  onClick={() => setReducedPreview((v) => !v)}
                >
                  <span className="toggle-thumb" />
                </button>
              </div>

              {activeComp.customizable && (
                <div className="btn-customizer">
                  <label className="field-sm">
                    <span>Nhãn thử</span>
                    <input
                      type="text"
                      maxLength={32}
                      value={customCtrl.label}
                      onChange={(e) =>
                        setCustomCtrl((c) => ({ ...c, label: e.target.value }))
                      }
                    />
                  </label>
                  <div className="custom-row-2">
                    <label className="field-sm">
                      <span>Màu nhấn / nền</span>
                      <input
                        type="color"
                        value={customCtrl.color}
                        onChange={(e) =>
                          setCustomCtrl((c) => ({
                            ...c,
                            color: e.target.value,
                          }))
                        }
                      />
                    </label>
                    <label className="field-sm">
                      <span>Bo góc</span>
                      <select
                        value={customCtrl.radius}
                        onChange={(e) =>
                          setCustomCtrl((c) => ({
                            ...c,
                            radius: Number(e.target.value),
                          }))
                        }
                      >
                        <option value={6}>6px</option>
                        <option value={10}>10px</option>
                        <option value={14}>14px</option>
                        <option value={999}>Tròn (Pill)</option>
                      </select>
                    </label>
                  </div>
                </div>
              )}

              <div className="inspector-actions">
                <div className="row">
                  <button
                    type="button"
                    className="btn-primary full-btn"
                    onClick={copySnippet}
                  >
                    <Copy size={14} />
                    <span>
                      {activeComp.js?.trim() ||
                      activeComp.id === "theme-mood-tri-switch"
                        ? "Sao chép mã HTML/CSS/JS"
                        : "Sao chép mã HTML/CSS"}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={"btn-outline " + (showCode ? "is-active" : "")}
                    title="Xem hoặc ẩn mã"
                    aria-expanded={showCode}
                    onClick={() => setShowCode((v) => !v)}
                  >
                    <Code2 size={14} />
                  </button>
                </div>

                {activeComp.source === "user" && (
                  <div className="row">
                    <button
                      type="button"
                      className="btn-outline full-btn"
                      onClick={() => onEditEffect?.(activeComp)}
                    >
                      <Pencil size={14} /> Sửa hiệu ứng
                    </button>
                    <button
                      type="button"
                      className="btn-outline danger-text"
                      onClick={() => onDeleteEffect?.(activeComp)}
                    >
                      <Trash2 size={14} /> Xóa
                    </button>
                  </div>
                )}

                {activeComp.previewNote && (
                  <div className="preview-only-box">
                    <Info size={14} />
                    <span>{activeComp.previewNote}</span>
                  </div>
                )}
              </div>

              {showCode && (
                <pre className="snippet-box" aria-label="Đoạn mã HTML/CSS/JS">
                  <code>{snippetText}</code>
                </pre>
              )}
            </>
          ) : (
            <div className="effect-empty-inspector">
              <h3>Chưa có hiệu ứng nào</h3>
              <p>
                Bấm nút “Thêm hiệu ứng mới” để nạp hiệu ứng HTML/CSS/JS đầu tiên
                của bạn vào kho.
              </p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => onAddEffect?.("button")}
              >
                <Plus size={15} /> Thêm hiệu ứng mới
              </button>
            </div>
          )}
        </aside>
      </section>
    </div>
  );
}
