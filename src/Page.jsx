import React from "react";
import { ink, getLook } from "./design";
import { zipSync, strToU8 } from "fflate";
import css from "./page.css?raw";
import "./page.css";

function resolveLayout(b) {
  if (b?.layout) return b.layout;
  return getLook(b?.look).layout || "left";
}

export function placement(n, b, frame = false) {
  const layout = resolveLayout(b);
  const stacked = (["serif", "product"].includes(layout) || frame) && !b.plain;
  const def = {
    brand: stacked ? [6, 4, 46] : [n.x, n.y, n.w],
    link: stacked ? [54, 4.5, 40] : [n.x, n.y, n.w],
    title: stacked ? [6, 15, 88] : [n.x, n.y, n.w],
    text: stacked ? [6, 35, 88] : [n.x, n.y, n.w],
    button: stacked ? [6, 51, 48] : [31, 79, 38],
  }[n.type] || [n.x, n.y, n.w];
  const ms = b.plain
    ? Math.max(n.size, 3.2)
    : n.type === "title"
      ? Math.min(11, n.size * 1.4)
      : Math.max(3.2, n.size);
  const titleMax = n.text.length > 32 ? 5.4 : n.text.length > 19 ? 7 : 11;
  return {
    x: def[0],
    y: def[1],
    w: def[2],
    size: n.type === "title" ? Math.min(titleMax, ms) : ms,
    ...n.mobile,
  };
}

function renderButtonContent(text, btnEffect) {
  if (!btnEffect || btnEffect === "none") return text;
  const match = text.match(/^(.*?)\s*([→↗›»]+)$/);
  if (btnEffect === "text-slide") {
    return (
      <span className="fx-btn-slide-wrap">
        <span className="fx-btn-slide-main">{text}</span>
        <span className="fx-btn-slide-clone" aria-hidden="true">
          {text}
        </span>
      </span>
    );
  }
  if (match) {
    return (
      <>
        <span className="fx-btn-label">{match[1]}</span>{" "}
        <span className="fx-btn-arrow">{match[2]}</span>
      </>
    );
  }
  if (btnEffect === "arrow-slide" || btnEffect === "icon-rotate") {
    return (
      <>
        <span className="fx-btn-label">{text}</span>{" "}
        <span className="fx-btn-arrow">
          {btnEffect === "icon-rotate" ? "↗" : "→"}
        </span>
      </>
    );
  }
  return <span className="fx-btn-label">{text}</span>;
}

export function Scene({
  b,
  frame,
  wide,
  active,
  selected,
  edit,
  select,
  change,
  begin,
  idx,
  fxOverride,
  highlightZone,
}) {
  const layout = resolveLayout(b),
    s = b.style || { color: "#ffffff", accent: "#f4f4f6", effect: "none", font: "sans" },
    light = ["serif", "product"].includes(layout);
  const effectName =
    fxOverride?.effect !== undefined ? fxOverride.effect : s.effect;
  const fxSpeed =
    fxOverride?.speed !== undefined
      ? fxOverride.speed
      : (s.effectSpeed ?? 1);
  const fxIntensity =
    fxOverride?.intensity !== undefined
      ? fxOverride.intensity
      : (s.effectIntensity ?? 1);

  function drag(e, n, resize) {
    if (!edit || b.locked) return;
    e.preventDefault();
    e.stopPropagation();
    select(b.id, n.id);
    const rect = e.currentTarget.closest(".scene").getBoundingClientRect(),
      small = rect.width <= 550;
    const start = small ? placement(n, b, frame) : n;
    let moved = false;
    function move(m) {
      const dx = ((m.clientX - e.clientX) / rect.width) * 100,
        dy = ((m.clientY - e.clientY) / rect.height) * 100;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 0.45) return;
      if (!moved) {
        begin();
        moved = true;
      }
      const update = resize
        ? {
            w: Math.min(100 - start.x, Math.max(5, start.w + dx)),
            size: Math.max(1, Math.min(24, start.size + dy / 5)),
          }
        : {
            x: Math.max(0, Math.min(100 - start.w, start.x + dx)),
            y: Math.max(0, Math.min(94, start.y + dy)),
          };
      change(
        b.id,
        n.id,
        small ? { mobile: { ...start, ...update } } : update,
        true,
      );
    }
    function end() {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }
  return (
    <section
      id={idx === 1 ? "more" : undefined}
      className={[
        "scene",
        wide ? "wide" : "",
        b.plain ? "plain" : "",
        light ? "light" : "",
        frame ? "wire" : s.font,
        frame ? "" : effectName,
        active ? "active" : "",
        highlightZone ? "fx-zone-" + highlightZone : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        "--ink":
          light && ink(s.color) === "#111"
            ? "#171717"
            : !light && ink(s.color) === "#ffffff"
              ? "#ffffff"
              : s.color,
        "--accent": s.accent,
        "--btn": ink(s.accent),
        "--fx-speed": String(fxSpeed),
        "--fx-scale": String(fxIntensity > 1 ? fxIntensity : 1 + fxIntensity * 0.14),
        "--fx-dist": Math.round((fxIntensity || 1) * 24) + "px",
        "--fx-stagger": Math.round((fxIntensity || 1) * 110) + "ms",
      }}
      onClick={
        edit
          ? (e) => {
              e.preventDefault();
              select(b.id);
            }
          : undefined
      }
    >
      {b.photo ? (
        frame ? (
          <div className={"placeholder " + (layout === "center" ? "center" : "")}>
            ẢNH
          </div>
        ) : (
          <>
            <img className="photo" draggable="false" src={b.photo} alt="" />
            {!b.plain && <div className="veil" />}
          </>
        )
      ) : frame && !b.plain ? (
        <div className={"placeholder " + (layout === "center" ? "center" : "")}>
          ẢNH
        </div>
      ) : null}
      {b.elements.map((n, elIndex) => {
        const m = placement(n, b, frame),
          Tag = n.url && !edit && !wide ? "a" : "div",
          btnFx =
            !frame && n.type === "button" && n.btnEffect && n.btnEffect !== "none"
              ? n.btnEffect
              : "",
          elFx =
            !frame &&
            ["link", "title", "text"].includes(n.type) &&
            n.elEffect &&
            n.elEffect !== "none"
              ? n.elEffect
              : "";
        return (
          <Tag
            key={n.id}
            href={
              Tag === "a" && /^(https?:\/\/|#|mailto:|tel:)/.test(n.url)
                ? n.url
                : undefined
            }
            className={[
              "node",
              n.type,
              selected === n.id && active ? "picked" : "",
              btnFx ? "fx-btn fx-btn-" + btnFx : "",
              elFx ? "fx-el fx-el-" + elFx : "",
            ]
              .filter(Boolean)
              .join(" ")}
            style={{
              "--x": n.x + "%",
              "--y": n.y + "%",
              "--sz": n.size + "cqw",
              "--w": n.w + "%",
              "--mx": m.x + "%",
              "--my": m.y + "%",
              "--mw": m.w + "%",
              "--ms": m.size + "cqw",
              "--stagger-i": elIndex,
              ...(btnFx ? { "--btn-fx-speed": String(n.btnEffectSpeed ?? 1) } : {}),
              ...(elFx ? { "--el-fx-speed": String(n.elEffectSpeed ?? 1) } : {}),
              textAlign: n.align,
              color: frame ? undefined : n.color,
            }}
            onClick={
              edit
                ? (e) => {
                    e.stopPropagation();
                    select(b.id, n.id);
                  }
                : undefined
            }
            onDoubleClick={
              edit && !b.locked
                ? () => {
                    let v = window.prompt("Sửa nội dung", n.text);
                    if (v !== null)
                      change(b.id, n.id, { text: v.slice(0, 500) });
                  }
                : undefined
            }
            onPointerDown={(e) => drag(e, n, false)}
          >
            {n.type === "button"
              ? renderButtonContent(n.text, btnFx)
              : n.text}
            {selected === n.id && active && !b.locked && (
              <i onPointerDown={(e) => drag(e, n, true)} />
            )}
          </Tag>
        );
      })}
    </section>
  );
}

export async function download(root, name, index) {
  const template = document.createElement("template");
  template.innerHTML = root.outerHTML;
  const page = template.content.firstElementChild;
  page.className = "site play";
  // Bỏ giới hạn max-width của khung xem trước Mobile khi xuất gói độc lập
  page.style.removeProperty("max-width");
  if (!page.getAttribute("style")) page.removeAttribute("style");
  if (index !== undefined)
    Array.from(page.children).forEach((x, i) => {
      if (i !== index) x.remove();
    });
  page
    .querySelectorAll(".active,.picked")
    .forEach((x) => x.classList.remove("active", "picked"));
  page.querySelectorAll("i").forEach((x) => x.remove());
  const files = { "style.css": strToU8("body{margin:0}" + css) };
  let i = 0;
  for (const img of page.querySelectorAll("img")) {
    const src = img.getAttribute("src");
    const path = "assets/photo-" + i++ + ".jpg";
    if (src.startsWith("data:image/jpeg;base64,")) {
      files[path] = Uint8Array.from(atob(src.split(",")[1]), (c) =>
        c.charCodeAt(0),
      );
    } else {
      const r = await fetch(src);
      if (!r.ok) throw Error("Thiếu ảnh");
      files[path] = new Uint8Array(await r.arrayBuffer());
    }
    img.setAttribute("src", path);
  }
  const title = document.createElement("title");
  title.textContent = name;
  files["index.html"] = strToU8(
    '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      title.outerHTML +
      '<link rel="stylesheet" href="style.css"></head><body>' +
      page.outerHTML +
      "</body></html>",
  );
  files["README.txt"] = strToU8(
    "Giải nén rồi mở index.html. Giữ nguyên thư mục assets và style.css. Kiểm tra các liên kết trước khi xuất bản.",
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([zipSync(files, { level: 1 })], { type: "application/zip" }),
  );
  a.download = name + ".zip";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export function downloadHtmlTemplate(name, html) {
  const safeName = (name || "forma-template").replace(/[\\/:*?"<>|]+/g, "-");
  const fullHtml = /<!doctype|<html/i.test(html)
    ? html
    : `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeName}</title></head><body>${html}</body></html>`;
  const files = {
    "index.html": strToU8(fullHtml),
    "README.txt": strToU8(
      "Giải nén rồi mở index.html để xem mẫu độc lập. Xuất từ Forma.",
    ),
  };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([zipSync(files, { level: 1 })], { type: "application/zip" }),
  );
  a.download = safeName + ".zip";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
