// Templates only consume bundled, fictional portfolio briefs.
export function wireframe(
  b,
  { layout, projects, typography, compact = false },
) {
  const visual = ["P04", "P05", "P06"].includes(b.id);
  const photos = b.id === "P02";
  const contact = `<a class="cta" href="#contact">${b.cta} ↗</a>`;
  const intro = `<section class="intro"><div><small>Portfolio / 2026</small><h1>${b.name.split(" ")[0]} <em>${b.name.split(" ")[1]}</em></h1></div><div><h2>${b.role}</h2>${compact ? "" : "<p>" + b.bio + "</p>"}${contact}</div></section>`;
  const index = `<nav class="index" aria-label="Mục lục">${b.work.map(([title, tag], i) => `<a href="#w${i}">0${i + 1}　${tag} · ${title} ↓</a>`).join("")}</nav>`;
  const demo = `<div class="demo"><input type="checkbox" id="todo"><label for="todo"> Chỉ xem việc chưa xong</label><p>○　Kiểm tra báo cáo</p><p class="done">✓　Cập nhật lịch</p></div>`;
  const work = `<section id="work"><div class="line"><h2>${photos ? "Bộ ảnh" : "Dự án"}</h2><small>01 — 0${b.work.length}</small></div><div class="grid">${b.work
    .map(([title, tag, desc], i) => {
      const gallery = photos
        ? `<div class="gallery">${Array.from({ length: 8 }, (_, j) => `<button aria-label="Mở ảnh ${j + 1} · ${title}" data-caption="${title} / 0${j + 1}" style="--a:${i * 24 + j * 33}deg">0${j + 1}</button>`).join("")}</div>`
        : "";
      const cover = photos
        ? `<div class="cover" style="--a:${i * 50 + 36}deg">08 ảnh</div>`
        : "";
      const slots =
        compact && !i
          ? '<div class="slots">' +
            ["Giao diện", "Luồng thao tác"]
              .map(
                (label) =>
                  '<label class="slot"><span>＋ ' +
                  label +
                  '</span><input type="file" accept="image/png,image/jpeg,image/webp"></label>',
              )
              .join("") +
            "</div>"
          : "";
      const poster =
        visual && projects !== 2
          ? `<div class="poster" style="--angle:${i * 27 + 45}deg"><span>${b.id === "P05" ? "Khung video" : "Ảnh dự án"} / 0${i + 1}</span></div>`
          : "";
      return `<article id="w${i}">${poster}${projects === 2 ? "" : cover}<small>0${i + 1} / ${tag}</small><h3>${title}</h3>${slots}<details ${!compact && !visual && projects !== 2 && i === 0 ? "open" : ""}><summary>${photos ? "Xem bộ ảnh" : visual ? "Xem chi tiết" : i === 0 ? "Xem công việc" : "Phạm vi công bố"}</summary><p>${desc}</p>${gallery}${b.id === "P03" && i === 0 ? demo : ""}</details></article>`;
    })
    .join("")}</div></section>`;
  return `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${b.name} · ${b.role}</title><style>
 *{box-sizing:border-box}body{margin:auto;width:min(88%,1220px);color:#171717;background:#fafafa;font:17px/1.55 Arial;overflow-wrap:anywhere}
 header,.line,footer,.intro,.index{display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap}header,footer,.index{padding:22px 0;border-bottom:1px solid}
 a{color:inherit;text-underline-offset:5px}small{font:12px/1.5 monospace;text-transform:uppercase;letter-spacing:.07em}
 h1,h2,h3{font-family:${typography ? "Times New Roman,serif" : "Arial"};font-weight:${typography ? 400 : 700};letter-spacing:-.05em;line-height:1.04;margin:12px 0}em{font-style:${typography === 2 ? "italic" : "normal"}}
 h1{font-size:clamp(54px,10vw,142px)}h2{font-size:clamp(32px,4vw,62px)}h3{font-size:clamp(28px,3vw,48px)}
 .intro{padding:7vw 0}.intro>div{flex:1;min-width:min(100%,340px)}p{max-width:55ch}.cta{display:inline-block;background:#151515;color:white;padding:12px 22px;border-radius:40px;text-decoration:none}
 .grid{display:grid;grid-template-columns:${projects === 2 ? "1fr" : "repeat(2,minmax(0,1fr))"};gap:24px;margin:16px 0 48px}
 article{min-width:0;border-top:1px solid;padding:22px 0;scroll-margin-top:20px}${projects === 1 ? "article:first-child{grid-column:1/-1;background:#eaeaea;padding:4vw} article:first-child h3{font-size:clamp(36px,6vw,86px)}" : ""}
 summary,button,label{cursor:pointer}summary{padding:12px 0}summary:hover,a:hover{text-decoration-thickness:3px}footer{border-top:1px solid}
 .demo{padding:18px;border:1px solid}#todo:checked~.done{display:none}
 .gallery{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.cover,.gallery button,.print{background:linear-gradient(var(--a),#ddd 30%,#999 30%,#aaa 50%,#ddd 50%);font:bold 14px monospace;color:#111;border:0;aspect-ratio:4/5;padding:10px}.cover{aspect-ratio:2;margin-bottom:16px}.print{width:min(70vw,48vh)}dialog{border:1px solid}dialog::backdrop{background:#111b}dialog button{padding:12px}
 @media(max-width:720px){.grid{grid-template-columns:1fr}.intro{padding:40px 0}header,footer,.index{gap:12px;font-size:14px}.gallery{grid-template-columns:repeat(3,1fr)}}
 .poster,.slot{display:grid;place-items:center;aspect-ratio:2;background:linear-gradient(var(--angle,45deg),#eee 30%,#ddd 30% 50%,#eee 50%);margin-bottom:16px;color:#222;font:13px monospace}
 .slots{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:14px}
 .slot{min-width:0;width:100%;position:relative;aspect-ratio:1.6;border:1px dashed #777;background-position:center;background-size:cover}.slot span{padding:8px;background:white}.slot input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.slot:focus-within{outline:3px solid}
 </style><body><header><b>${b.name}　/　${b.role}</b><a href="#work">Dự án ↓</a>${contact}</header><main>${layout === 1 ? work + intro : layout === 2 ? index + intro + work : intro + work}</main>
 <footer id="contact"><h2>${b.cta}</h2><a href="mailto:hello@example.com">hello@example.com ↗</a></footer>
 ${compact ? '<script>for(const input of document.querySelectorAll(".slot input"))input.onchange=()=>{const f=input.files[0];if(!f||!["image/png","image/jpeg","image/webp"].includes(f.type))return;const slot=input.parentNode;if(input.dataset.src)URL.revokeObjectURL(input.dataset.src);input.dataset.src=URL.createObjectURL(f);slot.style.backgroundImage="url("+input.dataset.src+")";slot.querySelector("span").textContent="Đổi ảnh"}</script>' : ""}
 ${photos ? '<dialog><form method="dialog"><button>Đóng ×</button></form><p></p><div class="print"></div></dialog><script>const d=document.querySelector("dialog");document.querySelectorAll(".gallery button").forEach(btn=>btn.onclick=()=>{d.querySelector("p").textContent=btn.dataset.caption;d.querySelector(".print").style.background=getComputedStyle(btn).background;d.showModal()})</script>' : ""}</body></html>`;
}
