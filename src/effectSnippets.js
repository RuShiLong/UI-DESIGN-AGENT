// Tạo đoạn mã HTML + CSS (+ JS) độc lập cho hiệu ứng trong trang "Hiệu ứng website"
// Tôn trọng prefers-reduced-motion và sử dụng đúng thông số người dùng đang chỉnh.

export function generateEffectSnippet(comp, opts = {}) {
  if (!comp) return "";
  const speed = Number(opts.speed || comp.defaultSpeed || 1);
  const dur = (ms) => Math.round(ms / speed) + "ms";
  const color = opts.color || comp.defaultColor || "#f4f4f6";
  const radius =
    (opts.radius ?? comp.defaultRadius ?? 12) >= 999
      ? "999px"
      : `${opts.radius ?? comp.defaultRadius ?? 12}px`;
  const label = (opts.label || comp.defaultLabel || comp.name).replace(
    /[<>]/g,
    "",
  );
  const reducedGuard = `@media (prefers-reduced-motion: reduce) {\n  .forma-fx, .forma-fx * { transition-duration: 0.01ms !important; animation: none !important; }\n}`;

  // 1. Hiệu ứng người dùng tự nạp vào SQL Server (HTML + CSS + JS tùy chọn)
  if (comp.source === "user" || typeof comp.html === "string") {
    const parts = [`<!-- ${comp.name} · Forma Hiệu ứng website -->`];
    if (comp.html?.trim()) parts.push(comp.html.trim());
    const rawCss = (comp.css || "").trim();
    if (rawCss) {
      const hasReduced = /prefers-reduced-motion/i.test(rawCss);
      parts.push(
        `<style>\n${rawCss}${hasReduced ? "" : "\n" + reducedGuard}\n</style>`,
      );
    } else if (!/prefers-reduced-motion/i.test(comp.html || "")) {
      parts.push(`<style>\n${reducedGuard}\n</style>`);
    }
    if (comp.js?.trim()) {
      parts.push(`<script>\n${comp.js.trim()}\n</script>`);
    }
    return parts.join("\n\n");
  }

  // 2. Hiệu ứng Công tắc 3 chế độ Sáng · Hoàng hôn · Đêm (từ mẫu @frontiend)
  if (comp.id === "theme-mood-tri-switch") {
    return `<!-- ${comp.name} · Forma Hiệu ứng website -->
<div class="forma-fx mood-stage" data-mood="night">
  <div class="mood-toggle" role="radiogroup" aria-label="Chế độ hiển thị">
    <div class="mood-thumb" aria-hidden="true"></div>
    <button class="mood-stop" type="button" role="radio" data-target="day" aria-checked="false" aria-label="Sáng">☀</button>
    <button class="mood-stop" type="button" role="radio" data-target="dusk" aria-checked="false" aria-label="Hoàng hôn">🌅</button>
    <button class="mood-stop" type="button" role="radio" data-target="night" aria-checked="true" aria-label="Đêm">☾</button>
  </div>
  <button class="mood-sound" type="button" aria-pressed="true">${label}: Bật</button>
</div>

<style>
.mood-stage {
  --dur: ${dur(420)};
  --radius: ${radius};
  padding: 28px; border-radius: 16px; display: inline-flex; flex-direction: column; align-items: center; gap: 14px;
  background: #1a1a1d; color: #c7c7d2; transition: background-color var(--dur) ease, color var(--dur) ease;
}
.mood-stage[data-mood="day"] { background: #f5f5f7; color: #4b4b5c; }
.mood-stage[data-mood="dusk"] { background: #2b2338; color: #ebd9d0; }
.mood-toggle {
  position: relative; display: grid; grid-template-columns: repeat(3, 1fr); align-items: center;
  width: 222px; height: 76px; padding: 6px; border-radius: var(--radius);
  background: linear-gradient(105deg, #2d293a, #463a68 55%, ${color});
  box-shadow: inset 0 1px 1px rgba(255,255,255,0.16), 0 12px 28px rgba(0,0,0,0.32);
  transition: background var(--dur) ease;
}
.mood-stage[data-mood="day"] .mood-toggle { background: linear-gradient(110deg, #eceef8, #dcd4fc 52%, #c9b9fb); }
.mood-stage[data-mood="dusk"] .mood-toggle { background: linear-gradient(105deg, #5d4f7c, #9b6b7d 48%, #eea067); }
.mood-thumb {
  position: absolute; top: 6px; left: 6px; width: 64px; height: 64px; border-radius: 50%;
  background: #1c1a24; box-shadow: 0 6px 18px rgba(0,0,0,0.35);
  transform: translateX(calc(var(--idx, 2) * 73px));
  transition: transform var(--dur) cubic-bezier(0.34, 1.45, 0.64, 1), background-color var(--dur) ease;
}
.mood-stage[data-mood="day"] .mood-thumb { background: #ffffff; }
.mood-stage[data-mood="dusk"] .mood-thumb { background: #2a2235; box-shadow: 0 0 0 1px rgba(246,189,134,0.45), 0 8px 20px rgba(0,0,0,0.35); }
.mood-thumb.is-stretch { animation: moodStretch ${dur(340)} cubic-bezier(0.22, 1, 0.36, 1); }
@keyframes moodStretch { 45% { transform: translateX(calc(var(--idx, 2) * 73px)) scaleX(1.2) scaleY(0.88); } }
.mood-stop {
  position: relative; z-index: 1; height: 64px; border: 0; background: transparent; color: inherit; font-size: 20px; cursor: pointer;
  transition: transform ${dur(220)} ease, opacity ${dur(220)} ease;
}
.mood-sound { border: 0; background: transparent; color: inherit; font: 500 13px/1 inherit; cursor: pointer; opacity: 0.8; }
${reducedGuard}
</style>

<script>
const root = document.querySelector(".mood-stage");
const toggle = root.querySelector(".mood-toggle");
const thumb = root.querySelector(".mood-thumb");
const stops = [...root.querySelectorAll(".mood-stop")];
const moods = ["day", "dusk", "night"];
function setMood(m) {
  const i = moods.indexOf(m);
  root.dataset.mood = m;
  thumb.style.setProperty("--idx", i);
  thumb.classList.remove("is-stretch"); void thumb.offsetWidth; thumb.classList.add("is-stretch");
  stops.forEach((b, k) => { b.setAttribute("aria-checked", String(k === i)); b.tabIndex = k === i ? 0 : -1; });
}
stops.forEach((b) => b.addEventListener("click", () => setMood(b.dataset.target)));
toggle.addEventListener("keydown", (e) => {
  const i = moods.indexOf(root.dataset.mood);
  let next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: moods.length - 1 }[e.key];
  if (next === undefined) return;
  e.preventDefault();
  next = (next + moods.length) % moods.length;
  setMood(moods[next]);
  stops[next].focus();
});
</script>`;
  }

  return `<!-- ${comp.name} · Forma Hiệu ứng website -->\n<div class="forma-fx" data-effect="${comp.id}">${label}</div>\n\n<style>\n.forma-fx {\n  --fx-color: ${color};\n  --fx-radius: ${radius};\n  --fx-duration: ${dur(260)};\n  border-radius: var(--fx-radius);\n}\n${reducedGuard}\n</style>`;
}
