// Tạo đoạn mã HTML + CSS độc lập cho từng thành phần trong trang "Hiệu ứng website"
// Tôn trọng prefers-reduced-motion và sử dụng đúng thông số người dùng đang chỉnh.

export function generateEffectSnippet(comp, opts = {}) {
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

  if (comp.category === "button") {
    const fg =
      color.toLowerCase() === "#ffffff" || color.toLowerCase() === "#f4f4f6"
        ? "#0b0b0d"
        : comp.defaultTextColor || "#ffffff";
    const stylesByEffect = {
      "arrow-slide": `.forma-fx:hover .arrow, .forma-fx:focus-visible .arrow { transform: translateX(5px); }`,
      "bg-fill": `.forma-fx { position: relative; overflow: hidden; isolation: isolate; }\n.forma-fx::before { content: ""; position: absolute; inset: 0; background: rgba(0,0,0,0.22); transform: scaleX(0); transform-origin: left; transition: transform ${dur(280)} cubic-bezier(0.22,1,0.36,1); z-index: -1; }\n.forma-fx:hover::before, .forma-fx:focus-visible::before { transform: scaleX(1); }`,
      "glow-border": `.forma-fx:hover, .forma-fx:focus-visible { box-shadow: 0 0 0 2px rgba(255,255,255,0.45), 0 8px 24px rgba(139,117,255,0.38); }`,
      ripple: `.forma-fx:hover, .forma-fx:active { box-shadow: 0 0 0 6px rgba(22,92,229,0.22), 0 0 0 12px rgba(22,92,229,0.1); }`,
      "text-slide": `.forma-fx { overflow: hidden; }\n.forma-fx .wrap { display: inline-grid; overflow: hidden; }\n.forma-fx .a, .forma-fx .b { grid-area: 1/1; transition: transform ${dur(260)} cubic-bezier(0.22,1,0.36,1); }\n.forma-fx .b { transform: translateY(125%); }\n.forma-fx:hover .a { transform: translateY(-125%); }\n.forma-fx:hover .b { transform: translateY(0); }`,
      "border-draw": `.forma-fx { background: transparent; color: ${color}; border: 1.5px solid ${color}; }\n.forma-fx:hover { box-shadow: inset 0 0 0 1.5px ${color}; transform: translateY(-1px); }`,
      "fill-sweep": `.forma-fx { position: relative; overflow: hidden; isolation: isolate; border: 1px solid ${color}; }\n.forma-fx::before { content: ""; position: absolute; inset: 0; background: rgba(255,255,255,0.18); transform: translateY(100%); transition: transform ${dur(280)} cubic-bezier(0.22,1,0.36,1); z-index: -1; }\n.forma-fx:hover::before { transform: translateY(0); }`,
      "icon-rotate": `.forma-fx:hover .arrow { transform: translate(2px,-2px) rotate(45deg); }`,
      "press-depth": `.forma-fx { box-shadow: 0 4px 0 rgba(0,0,0,0.35); }\n.forma-fx:active { transform: translateY(2px); box-shadow: 0 1px 0 rgba(0,0,0,0.35); }`,
    };
    const html =
      comp.id === "text-slide"
        ? `<button class="forma-fx" type="button"><span class="wrap"><span class="a">${label}</span><span class="b" aria-hidden="true">${label}</span></span></button>`
        : `<button class="forma-fx" type="button"><span>${label}</span>${comp.defaultIcon && comp.defaultIcon !== "none" ? ' <span class="arrow">→</span>' : ""}</button>`;
    const extra =
      stylesByEffect[comp.id] ||
      `.forma-fx:hover { transform: translateY(-2px); filter: brightness(1.06); }`;
    return `<!-- ${comp.name} · Forma Hiệu ứng website -->\n${html}\n\n<style>\n.forma-fx {\n  display: inline-flex; align-items: center; gap: 8px;\n  padding: 11px 22px; border: 0; border-radius: ${radius};\n  background: ${color}; color: ${fg}; font: 600 14px/1.2 inherit; cursor: pointer;\n  transition: transform ${dur(220)} cubic-bezier(0.22,1,0.36,1), box-shadow ${dur(240)} ease, background-color ${dur(220)} ease;\n}\n.forma-fx .arrow { display: inline-block; transition: transform ${dur(240)} cubic-bezier(0.22,1,0.36,1); }\n${extra}\n${reducedGuard}\n</style>`;
  }

  if (comp.category === "link-text") {
    const map = {
      "underline-slide": `background-image: linear-gradient(currentColor, currentColor); background-repeat: no-repeat; background-position: 0 100%; background-size: 0% 1.5px; transition: background-size ${dur(280)} cubic-bezier(0.22,1,0.36,1);\n}\n.forma-fx:hover, .forma-fx:focus-visible { background-size: 100% 1.5px;`,
      "text-highlight": `padding: 2px 6px; border-radius: 6px; transition: background-color ${dur(220)} ease;\n}\n.forma-fx:hover, .forma-fx:focus-visible { background-color: rgba(255,255,255,0.12);`,
      "link-shift": `display: inline-flex; align-items: center; gap: 6px; transition: transform ${dur(220)} cubic-bezier(0.22,1,0.36,1), opacity ${dur(200)} ease;\n}\n.forma-fx:hover, .forma-fx:focus-visible { transform: translateX(5px); opacity: 0.85;`,
      "text-fade-up": `animation: formaFadeUp ${dur(650)} cubic-bezier(0.22,1,0.36,1) both;\n}\n@keyframes formaFadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; }`,
    };
    return `<!-- ${comp.name} · Forma Hiệu ứng website -->\n<a class="forma-fx" href="#demo">${label}</a>\n\n<style>\n.forma-fx {\n  color: ${color}; text-decoration: none; font: 500 15px/1.4 inherit;\n  ${map[comp.id] || ""}\n}\n${reducedGuard}\n</style>`;
  }

  if (comp.category === "card") {
    return `<!-- ${comp.name} · Forma Hiệu ứng website -->\n<article class="forma-fx forma-card">\n  <div class="forma-card-media"></div>\n  <h4>${label}</h4>\n  <p>Mô tả ngắn gọn của thẻ nội dung.</p>\n</article>\n\n<style>\n.forma-card {\n  padding: 16px; border-radius: ${radius}; background: #161619;\n  border: 1px solid rgba(255,255,255,0.08); color: #f4f4f6;\n  transition: transform ${dur(260)} cubic-bezier(0.22,1,0.36,1), border-color ${dur(220)} ease, box-shadow ${dur(260)} ease;\n}\n.forma-card-media { height: 110px; border-radius: 8px; background: #232329; margin-bottom: 12px; transition: transform ${dur(340)} cubic-bezier(0.22,1,0.36,1); }\n.forma-card:hover { transform: translateY(-4px); border-color: rgba(255,255,255,0.2); box-shadow: 0 14px 30px rgba(0,0,0,0.35); }\n.forma-card:hover .forma-card-media { transform: scale(1.03); }\n${reducedGuard}\n</style>`;
  }

  if (comp.category === "input") {
    return `<!-- ${comp.name} · Forma Hiệu ứng website -->\n<label class="forma-fx forma-field">\n  <input type="text" placeholder=" " />\n  <span>${label}</span>\n</label>\n\n<style>\n.forma-field { position: relative; display: block; }\n.forma-field input {\n  width: 100%; padding: 16px 14px 8px; border-radius: ${radius};\n  background: #141417; color: #f4f4f6; border: 1px solid rgba(255,255,255,0.14);\n  transition: border-color ${dur(200)} ease, box-shadow ${dur(200)} ease;\n}\n.forma-field span {\n  position: absolute; left: 14px; top: 13px; font-size: 13px; color: #82828d; pointer-events: none;\n  transition: transform ${dur(200)} cubic-bezier(0.22,1,0.36,1), color ${dur(200)} ease;\n}\n.forma-field input:focus { outline: none; border-color: ${color}; box-shadow: 0 0 0 3px rgba(244,244,246,0.12); }\n.forma-field input:focus + span, .forma-field input:not(:placeholder-shown) + span { transform: translateY(-9px) scale(0.84); transform-origin: left; color: #f4f4f6; }\n${reducedGuard}\n</style>`;
  }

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

  if (comp.category === "accordion") {
    return `<!-- ${comp.name} · Forma Hiệu ứng website -->\n<details class="forma-fx forma-acc">\n  <summary>${label}</summary>\n  <div class="forma-acc-body">Nội dung chi tiết mở rộng mượt mà khi bấm tiêu đề.</div>\n</details>\n\n<style>\n.forma-acc { border: 1px solid rgba(255,255,255,0.1); border-radius: ${radius}; background: #161619; color: #f4f4f6; padding: 12px 16px; }\n.forma-acc summary { cursor: pointer; font-weight: 600; list-style: none; display: flex; justify-content: space-between; }\n.forma-acc summary::after { content: "+"; transition: transform ${dur(220)} cubic-bezier(0.22,1,0.36,1); }\n.forma-acc[open] summary::after { transform: rotate(45deg); }\n.forma-acc-body { margin-top: 10px; color: #a1a1aa; font-size: 14px; }\n${reducedGuard}\n</style>`;
  }

  return `<!-- ${comp.name} (${comp.category}) · Forma Hiệu ứng website -->\n<div class="forma-fx" data-effect="${comp.id}">\n  <span>${label}</span>\n</div>\n\n<style>\n.forma-fx {\n  --fx-color: ${color};\n  --fx-radius: ${radius};\n  --fx-duration: ${dur(260)};\n  border-radius: var(--fx-radius);\n  transition: transform var(--fx-duration) cubic-bezier(0.22,1,0.36,1), opacity var(--fx-duration) ease, border-color var(--fx-duration) ease, background-color var(--fx-duration) ease;\n}\n${reducedGuard}\n</style>`;
}
