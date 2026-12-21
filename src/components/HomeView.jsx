import React, { useState, useEffect, useRef } from "react";
import {
  Paperclip,
  ArrowRight,
  ArrowUpRight,
  X,
  Heart,
  Eye,
  LayoutTemplate,
  RotateCcw,
  Check,
  Search,
  ShoppingCart,
} from "lucide-react";
import { templates } from "../design";
import { getTemplateMeta } from "../catalog";
import { Scene } from "../Page";
import { sample } from "../io";

const FEATURED_IDS = [0, 2, 4, 1, 6, 7];

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function PulseHeroMini({ edited = false, compact = false, phase = 3, isRight = false }) {
  return (
    <div
      className={[
        "pulse-mini",
        compact ? "is-compact" : "",
        isRight ? "is-right-reveal" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="pulse-mini-bg" />
      <img
        src="/11.jpg"
        alt=""
        className="pulse-mini-img"
        draggable="false"
      />
      <div className="pulse-mini-top">
        <span className="pulse-mini-brand">PULSE</span>
        <span className="pulse-mini-nav" aria-hidden="true">
          <span>Sản phẩm</span>
          <span>Công nghệ</span>
          {!compact && <span>Về PULSE</span>}
        </span>
        <span className="pulse-mini-icons" aria-hidden="true">
          <Search size={compact ? 8 : 10} />
          <ShoppingCart size={compact ? 8 : 10} />
        </span>
      </div>
      {edited === "selecting" && (
        <span className="pulse-edit-tag">Đang sửa chữ</span>
      )}
      {edited === "done" && (
        <span className="pulse-edit-tag done">
          <Check size={9} /> Đã cập nhật
        </span>
      )}
      <div className="pulse-mini-copy">
        <div className="pulse-mini-title">PULSE</div>
        <div
          className={
            "pulse-mini-sub " +
            (edited === "selecting"
              ? "is-selecting"
              : edited === "done"
                ? "is-edited"
                : "")
          }
        >
          {edited === "done"
            ? "Âm thanh chuẩn studio.\nThiết kế tối giản."
            : "Âm thanh vượt chuẩn.\nPhong cách vượt thời gian."}
        </div>
        <span className="pulse-mini-cta">Mua ngay →</span>
      </div>
    </div>
  );
}

function PulseWireMini({ phase = 3 }) {
  return (
    <div className={`wire-mini phase-${phase}`} aria-hidden="true">
      <div className="wire-mini-top">
        <span className="wire-mini-brand">PULSE</span>
        <span className="wire-mini-bars">
          <i />
          <i />
          <i />
        </span>
        <span className="wire-mini-icons">
          <Search size={8} />
          <ShoppingCart size={8} />
        </span>
      </div>
      <div className="wire-mini-body">
        <div className="wire-mini-left">
          <div className="wire-bar title-bar" />
          <div className="wire-bar sub-bar" />
          <div className="wire-bar sub-bar short" />
          <div className="wire-bar cta-bar" />
        </div>
        <div className="wire-mini-media">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <line x1="0" y1="0" x2="100" y2="100" />
            <line x1="100" y1="0" x2="0" y2="100" />
          </svg>
          <span>ẢNH</span>
        </div>
      </div>
      {phase >= 2 && (
        <span className="wire-approved-pill">
          <Check size={9} /> Đã duyệt
        </span>
      )}
    </div>
  );
}

function QuickDemoStage({ reduced }) {
  const [step, setStep] = useState(reduced ? 2 : 0);
  const timers = useRef([]);

  const runOnce = () => {
    timers.current.forEach(clearTimeout);
    if (reduced) {
      setStep(2);
      return;
    }
    setStep(0);
    timers.current = [
      setTimeout(() => setStep(1), 650),
      setTimeout(() => setStep(2), 1850),
      setTimeout(() => setStep(3), 3300),
    ];
  };

  useEffect(() => {
    runOnce();
    return () => timers.current.forEach(clearTimeout);
  }, [reduced]);

  const editState =
    step === 1 ? "selecting" : step >= 2 ? "done" : false;

  return (
    <div
      className="method-stage method-stage-quick"
      onMouseEnter={() => {
        if (!reduced && step === 3) runOnce();
      }}
    >
      <div className="method-quick-frame">
        <PulseHeroMini edited={reduced ? "done" : editState} />
      </div>
      <button
        type="button"
        className="stage-replay-btn"
        onClick={(e) => {
          e.stopPropagation();
          runOnce();
        }}
        title="Phát lại minh họa"
        aria-label="Phát lại minh họa tạo nhanh từ mẫu"
      >
        <RotateCcw size={13} />
      </button>
    </div>
  );
}

function WireframeDemoStage({ reduced }) {
  const [step, setStep] = useState(reduced ? 3 : 0);
  const timers = useRef([]);

  const runOnce = () => {
    timers.current.forEach(clearTimeout);
    if (reduced) {
      setStep(3);
      return;
    }
    setStep(0);
    timers.current = [
      setTimeout(() => setStep(1), 450),
      setTimeout(() => setStep(2), 1300),
      setTimeout(() => setStep(3), 2150),
    ];
  };

  useEffect(() => {
    runOnce();
    return () => timers.current.forEach(clearTimeout);
  }, [reduced]);

  return (
    <div
      className="method-stage method-stage-wire"
      onMouseEnter={() => {
        if (!reduced && step === 3) runOnce();
      }}
    >
      <div className="wire-split-wrap">
        <PulseWireMini phase={reduced ? 3 : step} />
        <span
          className={
            "wire-arrow " + ((reduced ? 3 : step) >= 2 ? "is-active" : "")
          }
          aria-hidden="true"
        >
          <ArrowRight size={18} />
        </span>
        <div className="wire-result-frame">
          <PulseHeroMini
            compact
            isRight
            phase={reduced ? 3 : step}
          />
        </div>
      </div>
      <button
        type="button"
        className="stage-replay-btn"
        onClick={(e) => {
          e.stopPropagation();
          runOnce();
        }}
        title="Phát lại minh họa"
        aria-label="Phát lại minh họa dựng khung trước"
      >
        <RotateCcw size={13} />
      </button>
    </div>
  );
}

export default function HomeView({
  prompt,
  setPrompt,
  files,
  setFiles,
  me,
  run,
  examples,
  isSavedTemplate,
  onToggleSaveTemplate,
  onOpenPreview,
  onQuickStart,
  onWireframeStart,
  onExploreAll,
  inputRef,
}) {
  const reduced = useReducedMotion();
  const [hintStart, setHintStart] = useState(false);
  const quickBtnRef = useRef();

  const featured = FEATURED_IDS.map((id) => getTemplateMeta(templates[id]));

  return (
    <div className="home-view">
      <section className="home-hero">
        <h1 className="editorial-heading home-title">
          Bạn muốn tạo <em>website</em> gì?
        </h1>

        <div className="composer-card">
          <textarea
            ref={inputRef}
            maxLength={1400}
            rows={2}
            aria-label="Ý tưởng website"
            placeholder="Mô tả ý tưởng của bạn…"
            value={prompt}
            onChange={(e) => {
              setPrompt(e.target.value);
              if (hintStart) setHintStart(false);
            }}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                setHintStart(true);
                quickBtnRef.current?.focus();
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

          <div className="composer-foot">
            <label className="composer-attach">
              <Paperclip size={16} />
              <span>Đính kèm ảnh, video</span>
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
            {hintStart && (
              <span className="composer-hint" role="status">
                Chọn một cách bắt đầu bên dưới
              </span>
            )}
          </div>
        </div>

        {files.length > 0 && (
          <p className="composer-notice">
            {me.model
              ? "Ảnh và 4 khung hình mỗi video sẽ được gửi tới " +
                me.model +
                " khi tạo."
              : "Chế độ cục bộ lưu ảnh và 4 khung hình video, chưa phân tích AI."}
          </p>
        )}
      </section>

      <section
        className={"start-section " + (hintStart ? "is-highlighted" : "")}
        aria-labelledby="start-methods-heading"
      >
        <h2 id="start-methods-heading" className="start-heading">
          Chọn cách bắt đầu
        </h2>

        <div className="start-grid">
          <article className="method-card">
            <QuickDemoStage reduced={reduced} />
            <div className="method-body">
              <h3>Tạo nhanh từ mẫu</h3>
              <p>Chọn mẫu có sẵn và chỉnh sửa ngay.</p>
              <button
                ref={quickBtnRef}
                type="button"
                className="btn-primary method-cta"
                onClick={() => {
                  setHintStart(false);
                  onQuickStart();
                }}
              >
                Chọn mẫu <ArrowRight size={16} />
              </button>
            </div>
          </article>

          <article className="method-card">
            <WireframeDemoStage reduced={reduced} />
            <div className="method-body">
              <h3>Dựng khung trước</h3>
              <p>Duyệt bố cục trắng đen, rồi để AI thiết kế.</p>
              <button
                type="button"
                className="btn-primary method-cta"
                onClick={() => {
                  setHintStart(false);
                  onWireframeStart();
                }}
              >
                Dựng khung <ArrowRight size={16} />
              </button>
            </div>
          </article>
        </div>
      </section>

      <section className="featured-section" aria-labelledby="featured-heading">
        <div className="section-head">
          <h2 id="featured-heading">Mẫu nổi bật</h2>
          <button
            type="button"
            className="text-link"
            onClick={onExploreAll}
          >
            Khám phá tất cả <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="template-grid">
          {featured.map((t) => {
            const saved = isSavedTemplate(t.id);
            return (
              <article className="tpl-card" key={t.id}>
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
      </section>
    </div>
  );
}
