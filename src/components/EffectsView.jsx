import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Filter,
  Heart,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Lock,
  Check,
  X,
  LoaderCircle,
  Download,
  Undo2,
  Info,
  Menu as MenuIcon,
  Bell,
  Copy,
  Code2,
  Plus,
  Minus,
  Search as SearchIcon,
  Volume2,
  VolumeX,
} from "lucide-react";
import { applyButtonEffect, applyElementEffect } from "../design";
import {
  COMPONENT_CATEGORIES,
  INTERACTION_FILTERS,
  COMPONENT_EFFECTS,
} from "../catalog";
import { generateEffectSnippet } from "../effectSnippets";
import { Scene } from "../Page";
import { api } from "../io";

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
  const bg = custom?.color ?? comp.defaultColor ?? "#f4f4f6";
  const radius = custom?.radius ?? comp.defaultRadius ?? 999;
  const iconType = custom?.icon ?? comp.defaultIcon ?? "none";
  const isLightBg =
    bg.toLowerCase() === "#ffffff" || bg.toLowerCase() === "#f4f4f6";
  const fg = isLightBg ? "#0b0b0d" : comp.defaultTextColor || "#ffffff";
  const active = forceActive || tapActive;

  function triggerSim(e) {
    e.stopPropagation();
    onInteract?.();
    if (comp.id === "loading-success" || comp.id === "download-progress") {
      if (phase !== "idle") return;
      setPhase("loading");
      setTimeout(() => setPhase("success"), Math.round(950 / speed));
      setTimeout(() => setPhase("idle"), Math.round(2400 / speed));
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
        "--demo-alt": comp.defaultAltColor || "rgba(255,255,255,0.16)",
        "--demo-fg": fg,
        "--demo-radius": radius >= 999 ? "999px" : radius + "px",
        "--demo-speed": String(speed),
        transform:
          comp.id === "magnetic" && !forceActive
            ? `translate(${mag.x}px, ${mag.y}px)`
            : undefined,
      }}
      onClick={triggerSim}
      onMouseMove={(e) => {
        if (comp.id !== "magnetic" || forceActive) return;
        const rect = e.currentTarget.getBoundingClientRect();
        setMag({
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 18,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 12,
        });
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
      <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className="w-mood-svg is-day">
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
      <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className="w-mood-svg is-dusk">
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
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className="w-mood-svg is-night">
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

function TriMoodSwitchDemo({ comp, custom, forceActive, speed = 1, stop, onInteract }) {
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
      onClick={stop}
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

function InteractiveWidgetDemo({
  comp,
  custom,
  forceActive = false,
  speed = 1,
  onInteract,
}) {
  const [on, setOn] = useState(forceActive);
  const [idx, setIdx] = useState(forceActive ? 1 : 0);
  const [val, setVal] = useState(forceActive ? "Forma Studio" : "");
  const [num, setNum] = useState(forceActive ? 64 : 38);
  const [count, setCount] = useState(forceActive ? 4 : 2);
  const [spot, setSpot] = useState({ x: 50, y: 50 });

  useEffect(() => {
    setOn(forceActive);
    setIdx(forceActive ? 1 : 0);
    setVal(forceActive ? "Forma Studio" : "");
    setNum(forceActive ? 68 : 42);
  }, [forceActive, comp.id]);

  const label = custom?.label || comp.defaultLabel || comp.name;
  const color = custom?.color || comp.defaultColor || "#f4f4f6";
  const radius = custom?.radius ?? comp.defaultRadius ?? 12;
  const style = {
    "--demo-speed": String(speed),
    "--demo-accent": color,
    "--demo-radius": radius >= 999 ? "999px" : radius + "px",
  };
  const stop = (e) => e.stopPropagation();

  switch (comp.id) {
    // 2. Link & Text
    case "underline-slide":
    case "text-highlight":
    case "link-shift":
    case "text-fade-up":
      return (
        <button
          type="button"
          style={style}
          className={`w-link w-link-${comp.id} ${forceActive || on ? "is-forced" : ""}`}
          onClick={(e) => {
            stop(e);
            setOn((v) => !v);
          }}
        >
          {label}
        </button>
      );

    // 3. Card
    case "card-lift":
    case "card-media-zoom":
    case "card-action-reveal":
      return (
        <div
          style={style}
          className={`w-card w-card-${comp.id} ${forceActive || on ? "is-forced" : ""}`}
          onClick={(e) => {
            stop(e);
            setOn((v) => !v);
          }}
        >
          <div className="w-card-media">
            {comp.id === "card-action-reveal" && (
              <span className="w-card-float-btn">{label}</span>
            )}
          </div>
          <div className="w-card-row">
            <strong>{comp.id === "card-action-reveal" ? "Ghế gỗ sồi" : label}</strong>
            <span>2,4 triệu</span>
          </div>
        </div>
      );
    case "card-flip":
      return (
        <button
          type="button"
          style={style}
          className={`w-flip-card ${forceActive || on ? "is-flipped" : ""}`}
          onClick={(e) => {
            stop(e);
            setOn((v) => !v);
          }}
        >
          <span className="w-flip-face w-flip-front">
            <strong>{label}</strong>
            <small>Nhấn để lật</small>
          </span>
          <span className="w-flip-face w-flip-back">
            <strong>40h pin · ANC</strong>
            <small>Bluetooth 5.4</small>
          </span>
        </button>
      );

    // 4. Input & Form
    case "input-float":
      return (
        <div
          style={style}
          className={`demo-float-field ${forceActive || val ? "has-val" : ""}`}
          onClick={stop}
        >
          <input
            type="text"
            value={val}
            aria-label={label}
            onChange={(e) => setVal(e.target.value)}
            placeholder=" "
          />
          <label>{label}</label>
        </div>
      );
    case "input-underline":
      return (
        <div
          style={style}
          className={`w-line-field ${forceActive || val ? "is-forced" : ""}`}
          onClick={stop}
        >
          <input
            type="text"
            value={val}
            aria-label={label}
            placeholder={label}
            onChange={(e) => setVal(e.target.value)}
          />
          <span className="w-line-bar" aria-hidden="true" />
        </div>
      );
    case "input-error-shake":
      return (
        <div style={style} className="w-err-wrap" onClick={stop}>
          <input
            type="text"
            readOnly
            value="0901-abc"
            aria-label={label}
            className={`w-err-input ${forceActive || on ? "is-err" : ""}`}
          />
          <button
            type="button"
            className="w-mini-btn"
            onClick={() => {
              setOn(false);
              requestAnimationFrame(() => setOn(true));
            }}
          >
            Kiểm tra
          </button>
        </div>
      );
    case "input-search-expand":
      return (
        <div
          style={style}
          className={`w-search-exp ${forceActive || on ? "is-open" : ""}`}
          onClick={stop}
        >
          <SearchIcon size={14} />
          <input
            type="text"
            value={val}
            aria-label={label}
            placeholder={label}
            onFocus={() => setOn(true)}
            onBlur={() => !val && setOn(false)}
            onChange={(e) => setVal(e.target.value)}
          />
        </div>
      );

    // 5. Selection controls
    case "switch-spring":
      return (
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={label}
          style={style}
          className={`toggle-switch demo-switch ${on ? "is-on" : ""}`}
          onClick={(e) => {
            stop(e);
            setOn((v) => !v);
          }}
        >
          <span className="toggle-thumb" />
        </button>
      );
    case "checkbox-draw":
      return (
        <button
          type="button"
          role="checkbox"
          aria-checked={on}
          style={style}
          className={`w-check-row ${on ? "is-on" : ""}`}
          onClick={(e) => {
            stop(e);
            setOn((v) => !v);
          }}
        >
          <span className="w-check-box">{on && <Check size={13} />}</span>
          <span>{label}</span>
        </button>
      );
    case "radio-pulse":
      return (
        <div style={style} className="w-radio-group" onClick={stop}>
          {["Chuyển khoản", "Tiền mặt"].map((opt, i) => (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={idx === i}
              className={`w-radio-item ${idx === i ? "is-on" : ""}`}
              onClick={() => setIdx(i)}
            >
              <span className="w-radio-dot" />
              <span>{opt}</span>
            </button>
          ))}
        </div>
      );
    case "variant-chip-pop":
      return (
        <div style={style} className="w-variant-row" onClick={stop}>
          {["S", "M", "L", "XL"].map((s, i) => (
            <button
              key={s}
              type="button"
              className={`w-var-chip ${idx === i ? "is-on" : ""}`}
              onClick={() => setIdx(i)}
            >
              {s}
            </button>
          ))}
        </div>
      );
    case "theme-mood-tri-switch":
      return (
        <TriMoodSwitchDemo
          comp={comp}
          custom={custom}
          forceActive={forceActive}
          speed={speed}
          stop={stop}
          onInteract={onInteract}
        />
      );

    // 6. Icons
    case "icon-heart-pop":
      return (
        <button
          type="button"
          style={style}
          className={`demo-icon-btn ${on ? "is-on is-heart" : ""}`}
          aria-pressed={on}
          aria-label={label}
          onClick={(e) => {
            stop(e);
            setOn((v) => !v);
          }}
        >
          <Heart size={20} fill={on ? "currentColor" : "none"} />
        </button>
      );
    case "icon-menu-morph":
      return (
        <button
          type="button"
          style={style}
          className={`demo-icon-btn ${on ? "is-on" : ""}`}
          aria-pressed={on}
          aria-label={label}
          onClick={(e) => {
            stop(e);
            setOn((v) => !v);
          }}
        >
          {on ? <X size={20} /> : <MenuIcon size={20} />}
        </button>
      );
    case "icon-copy-check":
      return (
        <button
          type="button"
          style={style}
          className={`demo-icon-btn ${on ? "is-on is-ok" : ""}`}
          aria-label={label}
          onClick={(e) => {
            stop(e);
            setOn(true);
            setTimeout(() => setOn(false), Math.round(1400 / speed));
          }}
        >
          {on ? <Check size={19} /> : <Copy size={18} />}
        </button>
      );
    case "icon-bell-ring":
      return (
        <button
          type="button"
          style={style}
          className={`demo-icon-btn w-bell ${forceActive || on ? "is-ring" : ""}`}
          aria-label={label}
          onClick={(e) => {
            stop(e);
            setOn(false);
            requestAnimationFrame(() => setOn(true));
          }}
        >
          <Bell size={19} />
        </button>
      );

    // 7. Navbar
    case "menu-pill-slide":
      return (
        <div style={style} className="demo-seg-menu" onClick={stop}>
          {["Trang chủ", "Sản phẩm", "Bảng giá"].map((lbl, i) => (
            <button
              key={lbl}
              type="button"
              className={idx === i ? "is-active" : ""}
              onClick={() => setIdx(i)}
            >
              {lbl}
            </button>
          ))}
        </div>
      );
    case "navbar-shrink":
      return (
        <div style={style} className="w-nav-demo" onClick={stop}>
          <div className={`w-nav-bar ${forceActive || on ? "is-scrolled" : ""}`}>
            <strong>Forma</strong>
            <span>Mẫu · Giá · Liên hệ</span>
          </div>
          <button
            type="button"
            className="w-mini-btn"
            onClick={() => setOn((v) => !v)}
          >
            {on ? "Đầu trang" : "Giả lập cuộn"}
          </button>
        </div>
      );
    case "navbar-dropdown":
      return (
        <div style={style} className="w-drop-wrap" onClick={stop}>
          <button
            type="button"
            className="w-mini-btn"
            onClick={() => setOn((v) => !v)}
          >
            {label} <ChevronDown size={13} />
          </button>
          <div className={`w-drop-panel ${forceActive || on ? "is-open" : ""}`}>
            <span>Landing page</span>
            <span>Cửa hàng</span>
            <span>Dashboard</span>
          </div>
        </div>
      );

    // 8. Tabs
    case "tabs-indicator":
    case "tabs-panel-fade":
      return (
        <div style={style} className="w-tabs-wrap" onClick={stop}>
          <div className="w-tabs-head">
            {["Tổng quan", "Thông số", "Đánh giá"].map((t, i) => (
              <button
                key={t}
                type="button"
                className={idx === i ? "is-active" : ""}
                onClick={() => setIdx(i)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="w-tabs-body" key={idx}>
            {idx === 0
              ? "Tóm tắt lợi ích cốt lõi của sản phẩm."
              : idx === 1
                ? "Chuẩn tương thích máy tính và điện thoại."
                : "4,9/5 từ các nhóm thử nghiệm."}
          </div>
        </div>
      );
    case "tabs-pricing-toggle":
      return (
        <div style={style} className="w-price-wrap" onClick={stop}>
          <div className="demo-seg-menu">
            <button
              type="button"
              className={!on ? "is-active" : ""}
              onClick={() => setOn(false)}
            >
              Tháng
            </button>
            <button
              type="button"
              className={on ? "is-active" : ""}
              onClick={() => setOn(true)}
            >
              Năm (-20%)
            </button>
          </div>
          <strong className="w-price-num">
            {on ? "390.000đ" : "490.000đ"}
            <small>/tháng</small>
          </strong>
        </div>
      );

    // 9. Accordion
    case "accordion-smooth":
    case "accordion-plus-rotate":
      return (
        <div
          style={style}
          className={`w-acc ${forceActive || on ? "is-open" : ""}`}
          onClick={stop}
        >
          <button
            type="button"
            className="w-acc-btn"
            aria-expanded={forceActive || on}
            onClick={() => setOn((v) => !v)}
          >
            <span>{label}</span>
            <Plus size={14} className="w-acc-icon" />
          </button>
          <div className="w-acc-body">
            <div>Xuất trọn gói HTML, CSS và thư mục ảnh chạy độc lập.</div>
          </div>
        </div>
      );

    // 10. Gallery (self-contained vector graphics, zero dependency on deleted public/*.jpg)
    case "gallery-frame-zoom":
      return (
        <div
          style={style}
          className={`w-gal-zoom ${forceActive || on ? "is-forced" : ""}`}
          onClick={(e) => {
            stop(e);
            setOn((v) => !v);
          }}
        >
          <div className="w-gal-art art-a" aria-hidden="true" />
          <span className="w-gal-cap">{label}</span>
        </div>
      );
    case "gallery-before-after":
      return (
        <div style={style} className="w-compare" onClick={stop}>
          <div className="w-compare-stage">
            <div className="w-gal-art art-a" aria-hidden="true" />
            <div className="w-compare-wire" style={{ width: `${num}%` }}>
              <span>KHUNG</span>
            </div>
            <div className="w-compare-line" style={{ left: `${num}%` }} />
          </div>
          <input
            type="range"
            min="15"
            max="85"
            aria-label="Kéo so sánh trước và sau"
            value={num}
            onChange={(e) => setNum(Number(e.target.value))}
          />
        </div>
      );
    case "gallery-clip-reveal":
      return (
        <button
          type="button"
          style={style}
          className={`w-clip-box ${forceActive || on ? "is-open" : ""}`}
          onClick={(e) => {
            stop(e);
            setOn((v) => !v);
          }}
        >
          <div className="w-gal-art art-b" aria-hidden="true" />
          <span className="w-gal-cap">{on ? "Thu gọn" : "Nhấn mở ảnh"}</span>
        </button>
      );

    // 11. Table & List
    case "table-row-hover":
    case "list-stagger-enter":
    case "table-row-expand":
      return (
        <div style={style} className="w-table-demo" onClick={stop}>
          {["Đơn #204 · 1,2tr", "Đơn #205 · 860k"].map((row, i) => (
            <button
              key={row}
              type="button"
              className={`w-table-row ${idx === i ? "is-active" : ""}`}
              style={{ "--row-i": i }}
              onClick={() => setIdx(idx === i && comp.id === "table-row-expand" ? -1 : i)}
            >
              <span>{row}</span>
              <small>{idx === i ? "Đã chọn" : "Chi tiết"}</small>
            </button>
          ))}
          {comp.id === "table-row-expand" && idx >= 0 && (
            <div className="w-table-extra">Giao dự kiến: 24/12 · Thanh toán xong</div>
          )}
        </div>
      );

    // 12. Slider & Picker
    case "slider-bubble":
      return (
        <div style={style} className="w-slider-demo" onClick={stop}>
          <div className="w-slider-top">
            <span>{label}</span>
            <strong>{num} tr</strong>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            aria-label={label}
            value={num}
            onChange={(e) => setNum(Number(e.target.value))}
          />
        </div>
      );
    case "slot-picker-select":
      return (
        <div style={style} className="w-slots" onClick={stop}>
          {[
            { t: "09:00", full: false },
            { t: "10:30", full: false },
            { t: "14:00", full: true },
            { t: "16:00", full: false },
          ].map((slot, i) => (
            <button
              key={slot.t}
              type="button"
              disabled={slot.full}
              className={`w-slot-btn ${idx === i ? "is-on" : ""}`}
              onClick={() => setIdx(i)}
            >
              {slot.t}
            </button>
          ))}
        </div>
      );
    case "stepper-count":
      return (
        <div style={style} className="w-stepper" onClick={stop}>
          <button
            type="button"
            aria-label="Giảm"
            onClick={() => setCount((c) => Math.max(1, c - 1))}
          >
            <Minus size={13} />
          </button>
          <strong key={count} className="w-stepper-val">
            {count}
          </strong>
          <button
            type="button"
            aria-label="Tăng"
            onClick={() => setCount((c) => Math.min(99, c + 1))}
          >
            <Plus size={13} />
          </button>
        </div>
      );

    // 13. Loading
    case "loading-shimmer":
      return (
        <div style={style} className="demo-skeleton" aria-label={label}>
          <div className="skel-box" />
          <div className="skel-line w80" />
          <div className="skel-line w55" />
        </div>
      );
    case "loading-spinner":
      return (
        <div style={style} className="w-spin-demo">
          <LoaderCircle size={18} className="spin" />
          <span>{label}</span>
        </div>
      );
    case "loading-ai-dots":
      return (
        <div style={style} className="w-ai-dots">
          <span>{label}</span>
          <i />
          <i />
          <i />
        </div>
      );
    case "loading-progress-bar":
      return (
        <div style={style} className="w-prog-wrap" onClick={stop}>
          <div className="w-prog-track">
            <div
              className="w-prog-fill"
              style={{ width: `${forceActive || on ? 100 : 35}%` }}
            />
          </div>
          <button
            type="button"
            className="w-mini-btn"
            onClick={() => setOn((v) => !v)}
          >
            {on ? "Đặt lại 35%" : "Chạy 100%"}
          </button>
        </div>
      );

    // 14. Feedback
    case "feedback-toast":
      return (
        <div style={style} className="demo-feedback-wrap" onClick={stop}>
          <button
            type="button"
            className="w-mini-btn"
            onClick={() => setOn((v) => !v)}
          >
            {on ? "Ẩn thông báo" : "Hiện Toast"}
          </button>
          {(forceActive || on) && (
            <div className="demo-toast-pill" role="status">
              <Check size={13} /> {label}
            </div>
          )}
        </div>
      );
    case "feedback-badge-count":
      return (
        <button
          type="button"
          style={style}
          className="w-badge-btn"
          onClick={(e) => {
            stop(e);
            setCount((c) => c + 1);
          }}
        >
          <span>{label}</span>
          <span key={count} className="w-badge-num">
            {count}
          </span>
        </button>
      );
    case "feedback-status-dot":
      return (
        <div style={style} className="w-status-pill">
          <span className="w-live-dot" />
          <span>{label}</span>
        </div>
      );

    // 15. Overlay
    case "overlay-modal-scale":
      return (
        <div style={style} className="w-ov-wrap" onClick={stop}>
          <button
            type="button"
            className="w-mini-btn"
            onClick={() => setOn((v) => !v)}
          >
            {on ? "Đóng hộp thoại" : label}
          </button>
          {(forceActive || on) && (
            <div className="w-mini-modal">
              <strong>Xác nhận gửi</strong>
              <small>Dữ liệu đã sẵn sàng</small>
            </div>
          )}
        </div>
      );
    case "overlay-drawer-slide":
      return (
        <div style={style} className="w-drawer-stage" onClick={stop}>
          <button
            type="button"
            className="w-mini-btn"
            onClick={() => setOn((v) => !v)}
          >
            {on ? "Đóng ngăn" : label}
          </button>
          <div className={`w-mini-drawer ${forceActive || on ? "is-open" : ""}`}>
            <strong>Giỏ (2)</strong>
            <small>1.450.000đ</small>
          </div>
        </div>
      );
    case "overlay-popover-drop":
      return (
        <div style={style} className="w-drop-wrap" onClick={stop}>
          <button
            type="button"
            className="w-mini-btn"
            onClick={() => setOn((v) => !v)}
          >
            {label} <ChevronDown size={13} />
          </button>
          <div className={`w-drop-panel ${forceActive || on ? "is-open" : ""}`}>
            <span>Nhân bản</span>
            <span>Xuất mã</span>
          </div>
        </div>
      );
    case "overlay-tooltip-fade":
      return (
        <div
          style={style}
          className={`w-tip-wrap ${forceActive || on ? "is-open" : ""}`}
          onClick={(e) => {
            stop(e);
            setOn((v) => !v);
          }}
        >
          <span className="w-tip-bubble">{label}</span>
          <button type="button" className="w-mini-btn">
            Di chuột / nhấn
          </button>
        </div>
      );

    // 16. Background & Marquee
    case "bg-marquee-strip":
      return (
        <div style={style} className="w-marquee" onClick={stop}>
          <div className="w-marquee-track">
            {["ALPINE", "PULSE", "MAISON", "NORD", "ALPINE", "PULSE", "MAISON", "NORD"].map(
              (name, i) => (
                <span key={i}>{name}</span>
              ),
            )}
          </div>
        </div>
      );
    case "bg-dot-spotlight":
      return (
        <div
          style={{
            ...style,
            "--sx": `${spot.x}%`,
            "--sy": `${spot.y}%`,
          }}
          className={`w-dot-grid ${forceActive ? "is-forced" : ""}`}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setSpot({
              x: Math.round(((e.clientX - r.left) / r.width) * 100),
              y: Math.round(((e.clientY - r.top) / r.height) * 100),
            });
          }}
          onClick={stop}
        >
          <span>{label}</span>
        </div>
      );
    default:
      return (
        <button
          type="button"
          style={style}
          className={`w-tone-box ${forceActive || on ? "is-alt" : ""}`}
          onClick={(e) => {
            stop(e);
            setOn((v) => !v);
          }}
        >
          <span>{label}</span>
        </button>
      );
  }
}

export default function EffectsView({
  items,
  query = "",
  setQuery,
  save,
  run,
  msg,
  refresh,
  Modal,
  isSavedItem,
  onToggleSaveItem,
  onOpenProject,
  onGoExplore,
  initialCompId = "",
  focusCategory = false,
}) {
  const [compCat, setCompCat] = useState("all");
  const [interactionFilter, setInteractionFilter] = useState("all");
  const [supportFilter, setSupportFilter] = useState("all");
  const [openMenu, setOpenMenu] = useState("");
  const [selectedCompId, setSelectedCompId] = useState(
    initialCompId || "arrow-slide",
  );
  const [compSpeed, setCompSpeed] = useState(1.0);
  const [reducedPreview, setReducedPreview] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [customCtrl, setCustomCtrl] = useState({
    label: "Khám phá",
    color: "#f4f4f6",
    radius: 999,
    icon: "arrow-right",
  });

  // Apply-to-project modal state
  const [applyTarget, setApplyTarget] = useState(null);
  const [chosenProjectId, setChosenProjectId] = useState("");
  const [loadedProject, setLoadedProject] = useState(null);
  const [chosenBlockId, setChosenBlockId] = useState("");
  const [chosenElementId, setChosenElementId] = useState("");
  const [lastUndo, setLastUndo] = useState(null);

  const railRef = useRef();

  useEffect(() => {
    if (!initialCompId) return;
    const found = COMPONENT_EFFECTS.find((x) => x.id === initialCompId);
    if (found) selectComponent(found, focusCategory);
  }, [initialCompId, focusCategory]);

  function selectComponent(comp, switchCat = false) {
    setSelectedCompId(comp.id);
    if (switchCat) setCompCat(comp.category);
    setCompSpeed(comp.defaultSpeed ?? 1.0);
    setCustomCtrl({
      label: comp.defaultLabel || comp.name,
      color: comp.defaultColor || "#f4f4f6",
      radius: comp.defaultRadius ?? 12,
      icon: comp.defaultIcon || "none",
    });
  }

  const activeComp =
    COMPONENT_EFFECTS.find((x) => x.id === selectedCompId) ||
    COMPONENT_EFFECTS[0];

  const activeCategoryObj = COMPONENT_CATEGORIES.find(
    (c) => c.id === activeComp.category,
  );

  const categoryCounts = useMemo(() => {
    const map = { all: COMPONENT_EFFECTS.length };
    COMPONENT_CATEGORIES.forEach((c) => {
      map[c.id] = COMPONENT_EFFECTS.filter((x) => x.category === c.id).length;
    });
    return map;
  }, []);

  const filteredComponents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMPONENT_EFFECTS.filter((c) => {
      if (compCat !== "all" && c.category !== compCat) return false;
      if (interactionFilter !== "all" && c.interaction !== interactionFilter)
        return false;
      if (supportFilter === "supported" && !c.supported) return false;
      if (supportFilter === "snippet" && c.supported) return false;
      if (q) {
        const catLabel =
          COMPONENT_CATEGORIES.find((x) => x.id === c.category)?.label || "";
        const hay =
          `${c.name} ${c.summary} ${c.interactionLabel} ${catLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [compCat, interactionFilter, supportFilter, query]);

  const userProjects = useMemo(
    () => items.filter((x) => x.kind === "project"),
    [items],
  );

  const snippetText = useMemo(
    () =>
      generateEffectSnippet(activeComp, {
        ...customCtrl,
        speed: compSpeed,
      }),
    [activeComp, customCtrl, compSpeed],
  );

  async function copySnippet() {
    try {
      await navigator.clipboard.writeText(snippetText);
      msg(`Đã sao chép mã HTML/CSS cho “${activeComp.name}”`);
    } catch {
      setShowCode(true);
      msg("Trình duyệt chặn sao chép tự động — hãy chọn và chép từ khung mã bên dưới.");
    }
  }

  function isCompatibleElement(mode, el) {
    if (mode === "button") return el.type === "button";
    if (mode === "element")
      return ["link", "title", "text"].includes(el.type);
    return false;
  }

  async function openApplyModal(item) {
    setApplyTarget(item);
    setLoadedProject(null);
    setChosenBlockId("");
    setChosenElementId("");
    if (userProjects.length > 0) {
      const firstId = userProjects[0].id;
      setChosenProjectId(firstId);
      await loadProjectForApply(firstId, item.applyMode);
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
      let foundBlock = "";
      let foundEl = "";
      for (const b of proj.blocks) {
        if (b.locked) continue;
        const match = b.elements.find((e) => isCompatibleElement(mode, e));
        if (match) {
          foundBlock = b.id;
          foundEl = match.id;
          break;
        }
      }
      setChosenBlockId(foundBlock);
      setChosenElementId(foundEl);
    } catch (e) {
      msg(e.message);
    }
  }

  const previewAppliedProject = useMemo(() => {
    if (!loadedProject || !applyTarget || !chosenBlockId || !chosenElementId)
      return null;
    if (applyTarget.applyMode === "button") {
      return applyButtonEffect(
        loadedProject,
        chosenBlockId,
        chosenElementId,
        applyTarget.id,
        compSpeed,
      );
    }
    if (applyTarget.applyMode === "element") {
      return applyElementEffect(
        loadedProject,
        chosenBlockId,
        chosenElementId,
        applyTarget.id,
        compSpeed,
      );
    }
    return null;
  }, [loadedProject, applyTarget, chosenBlockId, chosenElementId, compSpeed]);

  async function confirmApply() {
    if (!previewAppliedProject || !loadedProject) return;
    const beforeSnapshot = structuredClone(loadedProject);
    await run(async () => {
      const saved = await save(previewAppliedProject);
      setLastUndo({
        projectBefore: { ...beforeSnapshot, updated: saved.updated },
        updatedProject: saved,
      });
      await refresh();
      setApplyTarget(null);
      msg(`Đã áp dụng “${applyTarget.name}” vào dự án ${saved.name}`);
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
            {COMPONENT_EFFECTS.length} hiệu ứng trên{" "}
            {COMPONENT_CATEGORIES.length} nhóm thành phần UI — thử trực tiếp,
            chỉnh thông số và áp dụng hoặc sao chép mã.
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

          <div className="popover-anchor">
            <button
              type="button"
              className={
                "pill-btn " +
                (openMenu === "filter" || supportFilter !== "all"
                  ? "is-active"
                  : "")
              }
              aria-expanded={openMenu === "filter"}
              onClick={(e) => {
                e.stopPropagation();
                setOpenMenu(openMenu === "filter" ? "" : "filter");
              }}
            >
              <Filter size={14} />
              <span>
                {supportFilter === "supported"
                  ? "Áp dụng vào dự án"
                  : supportFilter === "snippet"
                    ? "Thử & lấy mã rời"
                    : "Mức tích hợp"}
              </span>
            </button>
            {openMenu === "filter" && (
              <div className="popover-menu right" role="menu">
                {[
                  ["all", "Tất cả hiệu ứng"],
                  ["supported", "Áp dụng vào dự án & ZIP"],
                  ["snippet", "Thử & sao chép mã rời"],
                ].map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    role="menuitem"
                    className={
                      "popover-item " +
                      (supportFilter === k ? "is-selected" : "")
                    }
                    onClick={() => {
                      setSupportFilter(k);
                      setOpenMenu("");
                    }}
                  >
                    <span>{lbl}</span>
                    {supportFilter === k && <Check size={14} />}
                  </button>
                ))}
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
              <Undo2 size={14} /> Hoàn tác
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

      <div className="discovery-bar effects-cat-bar">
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
                className={"pill-btn " + (compCat === cat.id ? "is-active" : "")}
                onClick={() => {
                  setCompCat(cat.id);
                  const first = COMPONENT_EFFECTS.find(
                    (x) => x.category === cat.id,
                  );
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
                const isSelected = comp.id === activeComp.id;
                const saved = isSavedItem("comp-" + comp.id);
                const catName =
                  COMPONENT_CATEGORIES.find((x) => x.id === comp.category)
                    ?.label || "";
                return (
                  <article
                    key={comp.id}
                    className={
                      "comp-tile " + (isSelected ? "is-selected" : "")
                    }
                    onClick={() => selectComponent(comp)}
                  >
                    <div className="comp-tile-top">
                      <span className="comp-cat-tag">{catName}</span>
                      <span
                        className={
                          "mini-badge " +
                          (comp.supported ? "is-ready" : "is-preview")
                        }
                      >
                        {comp.supported ? "Áp dụng dự án" : "Mã rời"}
                      </span>
                    </div>

                    <div className="comp-demo-center">
                      {comp.category === "button" ? (
                        <InteractiveButtonDemo
                          comp={comp}
                          custom={isSelected ? customCtrl : undefined}
                          speed={isSelected ? compSpeed : comp.defaultSpeed}
                          onInteract={() => selectComponent(comp)}
                        />
                      ) : (
                        <InteractiveWidgetDemo
                          comp={comp}
                          custom={isSelected ? customCtrl : undefined}
                          speed={isSelected ? compSpeed : comp.defaultSpeed}
                          onInteract={() => selectComponent(comp)}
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
                  setCompCat("all");
                  setInteractionFilter("all");
                  setSupportFilter("all");
                  setQuery?.("");
                }}
              >
                Đặt lại bộ lọc
              </button>
            </div>
          )}
        </div>

        <aside className="studio-inspector-col" aria-label="Bảng tùy chỉnh hiệu ứng">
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
                  isSavedItem("comp-" + activeComp.id) ? "currentColor" : "none"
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
                ? activeComp.applyMode === "button"
                  ? "Áp dụng vào nút dự án & xuất ZIP"
                  : "Áp dụng vào chữ/liên kết & xuất ZIP"
                : "Thử trực tiếp & sao chép mã HTML/CSS"}
            </span>
          </div>

          <p className="inspector-desc">{activeComp.summary}</p>

          <div className="state-compare">
            <div className="state-block">
              <span className="state-label">Mặc định</span>
              <div className="state-box">
                {activeComp.category === "button" ? (
                  <InteractiveButtonDemo
                    comp={activeComp}
                    custom={customCtrl}
                    speed={compSpeed}
                    forceActive={false}
                  />
                ) : (
                  <InteractiveWidgetDemo
                    comp={activeComp}
                    custom={customCtrl}
                    speed={compSpeed}
                    forceActive={false}
                  />
                )}
              </div>
            </div>

            <div className="state-block">
              <span className="state-label">{activeComp.interactionLabel}</span>
              <div className="state-box">
                {activeComp.category === "button" ? (
                  <InteractiveButtonDemo
                    comp={activeComp}
                    custom={customCtrl}
                    speed={compSpeed}
                    forceActive={true}
                  />
                ) : (
                  <InteractiveWidgetDemo
                    comp={activeComp}
                    custom={customCtrl}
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

            <div className="switch-line">
              <span>Giảm chuyển động</span>
              <button
                type="button"
                role="switch"
                aria-checked={reducedPreview}
                aria-label="Mô phỏng giảm chuyển động"
                className={"toggle-switch " + (reducedPreview ? "is-on" : "")}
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
                    maxLength={40}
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
                        setCustomCtrl((c) => ({ ...c, color: e.target.value }))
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
          </div>

          <div className="inspector-actions">
            {activeComp.supported && (
              <button
                type="button"
                className="btn-primary full-btn"
                onClick={() => openApplyModal(activeComp)}
              >
                Áp dụng vào dự án <ArrowRight size={15} />
              </button>
            )}

            <div className="row">
              <button
                type="button"
                className={
                  (activeComp.supported ? "btn-outline" : "btn-primary") +
                  " full-btn"
                }
                onClick={copySnippet}
              >
                <Copy size={14} /> Sao chép mã HTML/CSS
              </button>
              <button
                type="button"
                className="btn-outline"
                aria-expanded={showCode}
                title="Xem hoặc ẩn mã"
                onClick={() => setShowCode((v) => !v)}
              >
                <Code2 size={15} />
              </button>
            </div>
          </div>

          {showCode && (
            <pre className="snippet-box" aria-label="Đoạn mã HTML và CSS">
              <code>{snippetText}</code>
            </pre>
          )}

          {!activeComp.supported && activeComp.previewNote && (
            <div className="preview-only-box" role="note">
              <Info size={15} />
              <span>{activeComp.previewNote}</span>
            </div>
          )}
        </aside>
      </section>

      {applyTarget && (
        <Modal large close={() => setApplyTarget(null)}>
          <div className="apply-modal">
            <div className="apply-modal-head">
              <h2>Áp dụng “{applyTarget.name}” vào dự án</h2>
              <p>
                Giữ nguyên nội dung, đường dẫn, bố cục đã duyệt và không chạm
                vào các khối đã khóa.
              </p>
            </div>

            {userProjects.length === 0 ? (
              <div className="empty-state compact">
                <p>
                  Bạn chưa có dự án nào để áp dụng hiệu ứng. Hãy tạo dự án từ
                  mẫu hoặc dựng khung trước.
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
                        loadProjectForApply(
                          e.target.value,
                          applyTarget.applyMode,
                        )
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
                        {applyTarget.applyMode === "button"
                          ? "2. Chọn nút trong khối mở khóa"
                          : "2. Chọn chữ hoặc liên kết trong khối mở khóa"}
                      </span>
                      <div className="target-list">
                        {loadedProject.blocks.map((blk) => {
                          const targets = blk.elements.filter((e) =>
                            isCompatibleElement(applyTarget.applyMode, e),
                          );
                          if (!targets.length) return null;
                          return targets.map((el) => (
                            <button
                              key={el.id}
                              type="button"
                              disabled={blk.locked}
                              className={
                                "target-row " +
                                (chosenElementId === el.id ? "is-selected" : "")
                              }
                              onClick={() => {
                                setChosenBlockId(blk.id);
                                setChosenElementId(el.id);
                              }}
                            >
                              <span>
                                {blk.name} → “{el.text.slice(0, 32)}”
                              </span>
                              {blk.locked ? (
                                <span className="locked-tag">
                                  <Lock size={12} /> Đã khóa
                                </span>
                              ) : chosenElementId === el.id ? (
                                <Check size={14} />
                              ) : null}
                            </button>
                          ));
                        })}
                      </div>
                      {!chosenElementId && (
                        <p className="warn-note">
                          Dự án này hiện không có phần tử mở khóa phù hợp.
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
                      Chọn một phần tử mở khóa để xem trước.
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
