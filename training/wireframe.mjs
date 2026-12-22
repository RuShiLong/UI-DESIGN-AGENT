// Templates only consume bundled, fictional portfolio briefs.
export function wireframe(
  b,
  {
    layout,
    projects,
    typography,
    compact = false,
    revised = false,
    reference = null,
  },
) {
  const visual = ["P04", "P05", "P06"].includes(b.id);
  const photos = b.id === "P02";
  const contact = revised
    ? `<button type="button" class="cta" aria-haspopup="dialog">${b.cta} ↗</button>`
    : `<a class="cta" href="#contact">${b.cta} ↗</a>`;
  const badges = {
    P02: ["Editorial", "Lookbook"],
    P03: ["Responsive", "Clean code"],
    P04: ["Nhận diện", "Bao bì"],
    P05: ["Motion", "3D"],
    P06: ["Website", "Nội dung"],
  }[b.id];
  const portrait =
    reference?.portrait && badges
      ? `<aside class="photo">${reference.figure}<strong>▯　${badges[0]}</strong><strong>${b.id === "P03" ? "〈/〉" : "◇"}　${badges[1]}</strong></aside>`
      : "";
  const intro = portrait
    ? `<section class="intro with-photo" id="intro"><div><small>Portfolio / 2026</small><h1>${b.name}</h1><h2>${b.role}</h2><p>${b.bio}</p>${contact}</div>${portrait}</section>`
    : `<section class="intro" ${revised ? 'id="intro"' : ""}><div><small>Portfolio / 2026</small><h1>${b.name.split(" ")[0]} <em>${b.name.split(" ")[1]}</em></h1></div><div><h2>${b.role}</h2>${compact ? "" : "<p>" + b.bio + "</p>"}${contact}</div></section>`;
  const index = `<nav ${revised ? 'id="directory"' : ""} class="index" aria-label="Mục lục">${b.work.map(([title, tag], i) => `<a href="#w${i}">0${i + 1}　${tag} · ${title} ↓</a>`).join("")}</nav>`;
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
      const tile =
        revised && poster
          ? `<button class="tile" type="button" aria-label="Chi tiết · ${title}" aria-expanded="false">${poster}</button>`
          : poster;
      return `<article id="w${i}">${tile}${projects === 2 ? "" : cover}<small>0${i + 1} / ${tag}</small><h3>${title}</h3>${slots}<details ${!compact && !visual && projects !== 2 && i === 0 ? "open" : ""}><summary>${photos ? "Xem bộ ảnh" : visual ? "Xem chi tiết" : i === 0 ? "Xem công việc" : "Phạm vi công bố"}</summary><p>${desc}</p>${revised ? '<a class="back" href="' + (layout === 2 ? "#directory" : "#work") + '">↑ Về danh mục</a>' : ""}${gallery}${b.id === "P03" && i === 0 ? demo : ""}</details></article>`;
    })
    .join("")}</div></section>`;
  const header = reference?.navigation
    ? `<header><a class="logo" href="#home">${b.name.split(" ").at(-1)}.</a><nav aria-label="Điều hướng"><a href="#home">Trang đầu</a><a href="#intro">Về tôi</a>${layout === 2 ? '<a href="#directory">Mục lục</a>' : ""}<a href="#work">Dự án</a><button type="button" class="cta" aria-haspopup="dialog">Liên hệ</button></nav></header>`
    : revised
      ? `<header><b>${b.name}　/　${b.role}</b><nav aria-label="Điều hướng"><a href="#intro">Giới thiệu</a><a href="#work">Dự án <sup>0${b.work.length}</sup></a>${contact}</nav></header>`
      : `<header><b>${b.name}　/　${b.role}</b><a href="#work">Dự án ↓</a>${contact}</header>`;
  const extra = revised
    ? `<dialog aria-labelledby="draft"><form><small>Liên hệ · Bản mẫu</small><h2 id="draft">${b.cta}</h2><label>Lời nhắn<textarea rows="4" required></textarea></label><div class="line"><button type="button" id="close">Đóng</button><button>Lưu nháp</button></div><p role="status"></p></form></dialog>
  <script>
  const dialog=document.querySelector("dialog"), area=dialog.querySelector("textarea"),statusLine=dialog.querySelector("[role=status]");
  document.querySelectorAll(".cta").forEach(btn=>btn.onclick=()=>dialog.showModal());
  let draft="";
  document.querySelector("#close").onclick=()=>{dialog.close()};
  dialog.onclose=()=>{area.value=draft;statusLine.textContent=""};
  dialog.querySelector("form").onsubmit=e=>{e.preventDefault();draft=area.value;statusLine.textContent="Đã lưu trong lần mở này. Chưa gửi thư."};
  area.oninput=()=>statusLine.textContent="";
  document.querySelectorAll("article").forEach(article=>{
    const tile=article.querySelector(".tile"),detail=article.querySelector("details");
    if(tile){
      tile.onclick=()=>{detail.open=!detail.open;if(detail.open)detail.scrollIntoView({block:"nearest"})};
      detail.ontoggle=()=>tile.setAttribute("aria-expanded",String(detail.open));
    }
    const link=document.querySelector('.index a[href="#'+article.id+'"]');
    if(link)link.onclick=()=>{detail.open=true};
  });
  </script>`
    : "";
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
 ${
   revised
     ? `
 header nav,.index{display:flex;align-items:center;gap:6px;padding:5px;background:#ececec;border-radius:16px;flex-wrap:wrap}
 header nav a,.index a,.back,summary,dialog button,.cta{display:inline-flex;align-items:center;gap:6px;text-decoration:none;background:white;color:#151515;font:600 15px Arial;border:0;border-radius:12px;padding:13px 18px;min-height:46px;justify-content:center}
 .cta,dialog button:last-child{background:#161616;color:white}
 .index{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));border:0;margin-top:22px}
 .index a{height:100%;justify-content:space-between}
 summary{background:#e2e2e2;margin:8px 0}summary:after{content:"+"}details[open] summary:after{content:"−"}
 header nav a:hover,.index a:hover,summary:hover,.back:hover,dialog button:hover,.cta:hover{background:#424242;color:white}
 .tile{display:block;width:100%;background:none;padding:0;border:0}.tile:hover .poster,.tile[aria-expanded=true] .poster{outline:2px solid;outline-offset:-2px}
 .poster{border-radius:12px}.poster span{background:white;padding:10px;border-radius:6px}
 :focus-visible{outline:3px solid #555;outline-offset:3px}
 dialog{width:min(92%,520px);border:0;border-radius:20px;padding:24px}dialog h2{font-size:36px}textarea{display:block;width:100%;padding:12px;margin:12px 0 18px;font:inherit;box-sizing:border-box}
 footer{padding-bottom:60px}.intro{padding:5vw 0}
 @media(max-width:720px){header nav{width:100%}header nav>*{flex:1 1 auto}header nav a,.cta{padding:12px;font-size:14px}.intro{padding:32px 0}.line{gap:8px}}`
     : ""
 }
 ${reference?.navigation || ""}
 ${
   reference?.navigation
     ? `
 body{width:100%}main,footer{width:min(89%,1240px);margin:auto}
 .cta,.back,summary{background:#eee;color:#111}
 article:first-child,.demo{background:#171717!important;color:white}
 .slot span,.index,.index a{color:#111}
 .with-photo{display:grid;grid-template-columns:1.35fr 1fr}
 .with-photo h1{font-size:clamp(56px,9vw,120px)}
 .with-photo h2{font-size:clamp(28px,3vw,42px)}
 @media(max-width:720px){.with-photo{grid-template-columns:1fr}.intro>div{min-width:0}}
 `
     : ""
 }
 ${reference?.portrait || ""}
 </style><body id="home">${header}<main>${layout === 1 ? work + intro : layout === 2 ? index + intro + work : intro + work}</main>
 <footer id="contact"><h2>${b.cta}</h2>${revised ? '<a class="back" href="#intro">↑ Giới thiệu</a>' : '<a href="mailto:hello@example.com">hello@example.com ↗</a>'}</footer>${extra}
 ${compact ? '<script>for(const input of document.querySelectorAll(".slot input"))input.onchange=()=>{const f=input.files[0];if(!f||!["image/png","image/jpeg","image/webp"].includes(f.type))return;const slot=input.parentNode;if(input.dataset.src)URL.revokeObjectURL(input.dataset.src);input.dataset.src=URL.createObjectURL(f);slot.style.backgroundImage="url("+input.dataset.src+")";slot.querySelector("span").textContent="Đổi ảnh"}</script>' : ""}
 ${photos ? '<dialog id="lightbox"><form method="dialog"><button>Đóng ×</button></form><p></p><div class="print"></div></dialog><script>const d=document.querySelector("#lightbox");document.querySelectorAll(".gallery button").forEach(btn=>btn.onclick=()=>{d.querySelector("p").textContent=btn.dataset.caption;d.querySelector(".print").style.background=getComputedStyle(btn).background;d.showModal()})</script>' : ""}</body></html>`;
}
