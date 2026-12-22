// Bài 002. Chung đề bài, công trình và nội dung cho cả bốn cách trình bày.
const works = [
  [
    "Nhà khoảng trời",
    "Hà Nội",
    2026,
    268,
    "Hai khối nhà ôm lấy một sân nhỏ. Giếng trời đưa nắng vào cầu thang giữa nhà.",
  ],
  [
    "Hiên dưới tán cây",
    "Đà Lạt",
    2025,
    184,
    "Mái dốc kéo dài qua phòng khách, tạo một khoảng hiên nhìn ra vườn thông.",
  ],
  [
    "Xưởng gốm ven sông",
    "Hội An",
    2025,
    420,
    "Ba nhịp mái đón sáng từ phía bắc cho khu tạo hình và bàn men.",
  ],
  [
    "Nhà trong ngõ",
    "Hà Nội",
    2024,
    156,
    "Lớp lam đứng lọc nắng hướng tây và giữ khoảng riêng cho các phòng ngủ.",
  ],
  [
    "Thư viện bên đồi",
    "Hòa Bình",
    2023,
    610,
    "Các ô cửa vòm thấp mở ra thềm đọc sách dọc theo sườn đồi.",
  ],
  [
    "Vườn trên mái",
    "Đà Nẵng",
    2022,
    315,
    "Mỗi tầng lùi lại một nhịp để dành chỗ cho cây và khoảng ngồi ngoài trời.",
  ],
];
const series = [
  [
    "A",
    "Toàn cảnh",
    "Mặt đứng toàn chiều ngang và tên studio dẫn vào một công trình chủ đạo. Xem liệu khách có nhận ra dịch vụ ngay từ đầu trang.",
  ],
  [
    "B",
    "Mục lục công trình",
    "Chọn tên để đổi bản vẽ và thông tin ngay tại chỗ. Mọi công trình đều có thể trở thành tâm điểm.",
  ],
  [
    "C",
    "Tạp chí kiến trúc",
    "Hai hình cắt lệch nhịp dẫn vào sáu hồ sơ ngang hàng. Thử bỏ thứ bậc chính phụ của bản D mà vẫn giữ nhịp đọc.",
  ],
  [
    "D",
    "Toàn cảnh tương tác",
    "Khung toàn cảnh của A, mục lục đổi bản vẽ của B và chữ serif thường xen nghiêng của C. Mở đầu bằng Nhà khoảng trời, sau đó chọn một trong sáu hồ sơ.",
  ],
];
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
// Mặt đứng minh họa bằng SVG, không phụ thuộc nguồn ảnh hoặc phông bên ngoài.
function facade(i) {
  const rect = (x, y, w, h, fill) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  const wall = (x, y, w, h) =>
    rect(x, y, w, h, "#eee") + rect(x, y, w, 10, "#fff");
  const glass = (x, y, w, h, n) =>
    rect(x, y, w, h, "#444") +
    `<path fill="#606060" d="M${x} ${y + h}l${w * 0.25} -${h}h${w * 0.48}l-${w * 0.25} ${h}Z"/>` +
    repeat(n + 1, (j) => rect(x + (j * w) / n, y, 4, h, "#151515")) +
    rect(x, y, w, 14, "#292929");
  const slats = (x, y, n, h) =>
    repeat(n, (j) => rect(x + 8 * j, y, 4, h, "#aaa"));
  switch (i) {
    case 0:
      return (
        wall(215, 259, 726, 161) +
        glass(244, 274, 644, 146, 12) +
        wall(313, 110, 652, 162) +
        glass(352, 142, 400, 106, 8) +
        slats(776, 150, 19, 122) +
        rect(180, 243, 824, 29, "#fff") +
        rect(380, 272, 16, 148, "#ccc") +
        rect(745, 272, 182, 148, "#aaa") +
        slats(786, 272, 12, 148) +
        wall(238, 178, 80, 242) +
        rect(942, 110, 23, 133, "#999")
      );
    case 1:
      return (
        wall(290, 210, 612, 210) +
        `<path d="M245 222 520 70 967 222Z" fill="#555"/><path d="M240 222 520 65 967 222" fill="none" stroke="#111" stroke-width="13"/>` +
        glass(322, 233, 552, 187, 8) +
        rect(270, 213, 672, 19, "#fafafa") +
        slats(436, 232, 14, 188) +
        wall(722, 91, 42, 90)
      );
    case 2:
      return repeat(3, (j) => {
        const x = 237 + 242 * j;
        return (
          `<path d="M${x} 420V207l242 -90v303Z" fill="#eee"/><path d="M${x + 10} 210l220 -80v80Z" fill="#555"/>` +
          glass(x + 12, 223, 218, 197, 5) +
          slats(x + 20, 223, 8, 197)
        );
      });
    case 3:
      return (
        wall(424, 40, 352, 380) +
        repeat(3, (j) => glass(453, 62 + j * 121, 292, 110, 5)) +
        slats(468, 54, 18, 233) +
        rect(418, 286, 364, 20, "#fff") +
        rect(605, 307, 102, 113, "#111")
      );
    case 4:
      return (
        wall(214, 166, 772, 254) +
        repeat(
          6,
          (j) =>
            `<path d="M${245 + j * 121} 420v-140a54 54 0 0 1 108 0v140Z" fill="#444"/>` +
            rect(297 + j * 121, 228, 3, 192, "#111"),
        ) +
        slats(241, 182, 90, 22)
      );
    case 5:
      return repeat(
        3,
        (j) =>
          wall(202 + j * 87, 310 - j * 111, 796 - j * 174, 110) +
          glass(253 + j * 87, 330 - j * 111, 691 - j * 174, 90, 8 - j * 2) +
          rect(181 + j * 87, 308 - j * 111, 838 - j * 174, 17, "#fff") +
          slats(225 + j * 87, 280 - j * 111, 12, 28),
      );
  }
}
function drawing(i) {
  const tree = (x, size, shade) =>
    `<g transform="translate(${x} 420) scale(${size})" stroke="${shade}" fill="none"><path d="M0 0L-4 -177 M-2 -81l48 -68M-3 -109l-39 -50" stroke-width="5"/>${repeat(19, (j) => `<circle cx="${Math.round(54 * Math.cos(j * 2.4) * Math.sqrt(j / 19))}" cy="${-182 + Math.round(77 * Math.sin(j * 2.4) * Math.sqrt(j / 19))}" r="${23 + (j % 6)}" stroke-width=".7"/>`)}</g>`;
  return `<svg role="img" aria-label="Phác thảo mặt đứng ${works[i][0]}" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice">
 <rect width="1200" height="520" fill="#ddd"/>
 <circle cx="${i % 2 ? 325 : 850}" cy="123" r="74" fill="#fafafa"/>
 <path d="M0 320Q280 137 608 304T1200 209V420H0" fill="#d1d1d1"/>
 <path d="M0 272Q320 404 780 288T1200 298V420H0" fill="#c4c4c4"/>
 ${tree(1042, 1.35, "#888")}${tree(99, 1.15, "#999")}
 <g stroke="#222" stroke-width="1.15">${facade(i)}</g>
 <path d="M0 420H1200V520H0Z" fill="#eaeaea"/><path d="M210 420h760l-230 46H30Z" fill="#bbb"/>
 <path d="M0 420H1200M0 447H1200M0 488H1200M384 420l-150 100M690 420l90 100M520 420l-49 100" stroke="#666" stroke-width="1" fill="none"/>
 ${tree(212, 1.25, "#333")}${tree(978, 0.85, "#333")}
 <g fill="#222"><circle cx="669" cy="372" r="4"/><path d="M663 401v-17q6-13 12 0v17h-2v19h-3l-1-18-2 18h-3v-19Z"/></g>
 </svg>`;
}
const number = (i) => "0" + (i + 1);
function caption(i) {
  const [name, city, year, area, description] = works[i];
  return `<h3>${name}</h3><small>${city}　 /　 ${year}　 /　 ${area} m²</small><p>${description}</p>`;
}
function print(i) {
  return `<div class="print">${drawing(i)}<span>H.${number(i)}　 MẶT ĐỨNG</span></div>`;
}
function project(i) {
  return `<article>${print(i)}<details><summary><span>${number(i)}</span> ${works[i][0]}</summary><small>${works[i][1]}　 /　 ${works[i][2]}　 /　 ${works[i][3]} m²</small><p>${works[i][4]}</p></details></article>`;
}
const line = "Kiến trúc và nội thất";
const studio =
  "Nếp là studio kiến trúc tại Hà Nội. Chúng tôi thiết kế nhà ở và không gian cộng đồng từ cách con người sống, làm việc và gặp nhau mỗi ngày.";
const gallery = (start) =>
  `<section class="gallery" id="work"><h2>Công trình <em>chọn lọc</em></h2><div class="grid">${works.map((_, i) => (i >= start ? project(i) : "")).join("")}</div></section>`;
function projectIndex(selected) {
  return `<fieldset><legend>Chọn công trình để xem mặt đứng</legend>${works.map(([name, , year], i) => `<input type="radio" name="view" id="view${i}" ${i === selected ? "checked" : ""}><label for="view${i}"><small>${number(i)}</small>${name}<small>${year}</small></label><article>${print(i)}${caption(i)}</article>`).join("")}</fieldset>`;
}
function exhibition(id) {
  if (id === "A" || id === "D") {
    const combined = id === "D";
    const title = combined
      ? "Ở giữa <em>đất và trời.</em>"
      : "Nếp <em>Studio</em>";
    const mast = `<div class="mast"><h1>${title}</h1><div><small>Hà Nội　 /　 Việt Nam</small><p>${line} cho nhà ở và không gian cộng đồng.</p></div></div>`;
    if (combined)
      return `${mast}
      <figure class="feature">${print(0)}<figcaption>${caption(0)}</figcaption><a href="#work">Chọn công trình ↓</a></figure>
      <section id="work" class="index"><h2>Công trình <em>chọn lọc</em></h2>${projectIndex(1)}</section>`;
    return `${mast}
 <article class="feature">${print(0)}<div>${caption(0)}</div><a href="#work">Xem 05 công trình khác ↓</a></article>${gallery(1)}`;
  }
  if (id === "B")
    return `<section id="work" class="index"><div><small>${line}　 /　 Hà Nội</small><h1>Công trình <em>01—06</em></h1></div>
 ${projectIndex(0)}</section>`;
  return `<section class="spread"><div><small>Nếp Studio　 /　 ${line}</small><h1>Ở giữa<br><em>đất và trời.</em></h1><p>${studio}</p><a href="#work">Sáu công trình ↓</a></div><figure>${print(3)}<figcaption>04　Nhà trong ngõ</figcaption></figure><figure>${print(4)}<figcaption>05　Thư viện bên đồi</figcaption></figure></section>${gallery(0)}`;
}
const css = `
*{box-sizing:border-box}
html{scroll-padding-top:18px}
body{--ink:#191919;--paper:#fafafa;--rule:#bbb;background:var(--paper);color:var(--ink);margin:auto;width:min(91%,1600px);font:16px/1.55 Arial,sans-serif}
.B{--ink:#f6f6f6;--paper:#161616;--rule:#555}
h1,h2,h3,p,figure{margin:0}
h1,h2,h3,summary,.logo{font:normal 1em/1.04 "Times New Roman",serif;letter-spacing:-.055em}
h1{font-size:clamp(72px,12vw,210px)}
h2{font-size:clamp(44px,6vw,108px);margin-bottom:40px}
h3,summary{font-size:clamp(26px,2.7vw,52px)}
a{color:inherit;text-underline-offset:6px;text-decoration-thickness:1px}
a:hover{text-decoration-style:double}
p{max-width:52ch;margin:16px 0}
small,figcaption,.print span,summary span,legend{font:12px/1.4 Consolas,monospace;letter-spacing:.05em;text-transform:uppercase}
header,nav,footer,.logo,.mast,.feature,summary,label{display:flex;justify-content:space-between;align-items:center;gap:18px}
header,footer{padding:22px 0;border-bottom:1px solid var(--rule)}
.logo{font-size:32px;text-decoration:none;gap:10px;justify-content:start}
.logo:before{content:"";display:block;width:30px;height:29px;background:repeating-linear-gradient(90deg,currentColor 0 4px,transparent 4px 7px);clip-path:polygon(0 36%,50% 0,100% 36%,100% 100%,0 100%)}
nav,footer{font-size:14px}
nav{gap:3vw}
nav a{text-decoration:none;padding:10px 0}
nav a:hover{text-decoration:underline}
nav a:last-child{border:1px solid;padding:10px 18px;border-radius:36px}
nav a:last-child:hover,label:hover,input:checked+label{background:var(--ink);color:var(--paper)}
.mast{padding:3vw 0;align-items:end}
.mast div{max-width:265px}
.mast p{margin:7px 0;font-size:18px}
.print{position:relative;overflow:hidden;aspect-ratio:1.6;background:#ddd}
svg{display:block;width:100%;height:100%}
.print span{position:absolute;left:12px;top:12px;background:#fafafa;color:#111;padding:4px 9px}
.feature{display:grid;grid-template-columns:1fr auto;gap:24px}
.feature .print{grid-column:1/-1;aspect-ratio:2.45}
.feature h3,.index h3{margin-bottom:8px}
.feature h3{font-size:clamp(34px,4vw,74px)}
.gallery,#studio,#contact,.index{padding:6vw 0;border-top:1px solid var(--rule);margin-top:5vw}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:5vw 3vw}
.A .grid article:nth-child(even){margin-top:7vw}
.A .grid article:last-child{grid-column:1/-1;width:67%;justify-self:center}
summary{cursor:pointer;justify-content:start;list-style:none;border-bottom:1px solid var(--rule);padding:20px 0;gap:12px}
summary::-webkit-details-marker{display:none}
summary:after{content:"+";margin-left:auto;font:24px Arial}
details[open] summary:after{content:"−"}
details small{display:block;margin-top:18px}
summary:hover{border-color:var(--ink)}
.index{position:relative;min-height:max(680px,50vw);margin:4vw 0 0;padding:0 0 0 57%;border:0}
.index h1{font:normal clamp(44px,5vw,90px)/1.05 Arial;letter-spacing:-.065em;margin:20px 0 3vw}
.index em{display:block;font-family:"Times New Roman",serif}
fieldset{border:0;padding:0;margin:0;min-width:0}
legend{padding:0 0 16px}
label{font-size:clamp(16px,1.42vw,26px);padding:15px 10px;cursor:pointer;border-top:1px solid var(--rule);gap:10px}
label small:last-child{margin-left:auto}
input{position:absolute;width:1px;height:1px;opacity:0}
input:focus-visible+label{outline:2px solid var(--ink);outline-offset:3px}
.index article{display:none;position:absolute;left:0;top:0;width:52%}
input:checked+label+article{display:block}
.index .print{aspect-ratio:1.32;margin-bottom:24px}
.B #studio,.D #studio{margin-top:0}
.D .mast h1{font-size:clamp(60px,8vw,144px);line-height:.98}
.D .feature figcaption{font:inherit;text-transform:none;letter-spacing:normal;padding:0}
.D .index h2{font-size:clamp(42px,5.2vw,90px);margin-bottom:24px}
.D .index label{font:normal clamp(20px,2vw,34px)/1.1 "Times New Roman",serif;letter-spacing:-.035em}
.D .index{min-height:max(730px,51vw)}
.spread{display:grid;grid-template-columns:1.4fr 1.08fr .78fr;gap:2.4vw;align-items:center;padding:5vw 0 1vw}
.spread h1{font-size:clamp(60px,8vw,144px);margin:26px 0;line-height:.98}
.spread p{max-width:37ch;margin-bottom:32px}
.spread figure:first-of-type{align-self:start}
.spread figure:last-child{margin-top:14vw;align-self:end}
.spread .print{aspect-ratio:.7}
.spread figure:last-child .print{aspect-ratio:.85}
figcaption{padding-top:12px}
.C .grid{grid-template-columns:repeat(3,1fr)}
.C .grid summary{font-size:clamp(23px,2.2vw,38px)}
#studio,#contact{display:grid;grid-template-columns:1fr 1fr;gap:6vw}
#studio h3{font:600 18px Arial;letter-spacing:0;border-top:1px solid var(--rule);padding-top:16px}
#studio p{margin:10px 0 24px}
#contact{margin:0;align-items:start}
#contact a{font-size:clamp(22px,3vw,52px)}
#contact details{margin-top:24px}
#contact summary{font:16px Arial;letter-spacing:0}
footer{border-top:1px solid var(--rule);margin-bottom:24px}
@media(max-width:1000px){
.C .grid{grid-template-columns:repeat(2,1fr)}
.index{min-height:600px;padding-left:52%}
.index article{width:48%}
.spread{grid-template-columns:1.2fr 1fr .65fr}
.spread .print{aspect-ratio:.62}
}
@media(max-width:760px){
header{display:block;padding:14px 0 8px}
nav{margin-top:10px;font-size:13px;gap:4px}
nav a:last-child{padding:10px}
.mast,.feature,.index,#studio,#contact{display:block}
.mast{padding:28px 0 12px}
.mast h1{font-size:17vw;margin-bottom:20px}
.mast div{max-width:none}
.mast p{font-size:16px}
.feature .print{aspect-ratio:1.4;margin-bottom:22px}
.grid,.C .grid{grid-template-columns:1fr;gap:32px}
.A .grid article:nth-child(even){margin-top:0}
.A .grid article:last-child{width:100%}
.gallery,#studio,#contact{padding:40px 0;margin-top:22px}
h2{margin-bottom:26px}
.index,.D .index{padding:0;margin:32px 0;min-height:auto}
.D .mast h1{font-size:16vw}
.D .mast em{display:block}
.D .index em{display:inline}
.D .index label{font-size:18px}
.index em{display:inline}
fieldset{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 8px}
label{font-size:14px;padding:10px 5px;gap:6px;min-height:48px}
label small:last-child{display:none}
.index article{position:static;width:100%;order:1;grid-column:1/-1;margin-top:16px}
.index .print{aspect-ratio:1.65;margin-bottom:12px}
.spread{grid-template-columns:1.2fr 1fr;gap:14px;padding:32px 0}
.spread div{grid-column:1/-1;margin-bottom:20px}
.spread h1{font-size:16vw}
.spread p{margin-bottom:20px}
.spread figure:last-child{margin-top:15vw}
.spread .print{aspect-ratio:.73}
.print span,figcaption{font-size:11px}
.print span{left:6px;top:6px;padding:3px 5px}
#studio h3{margin-top:30px}
footer{font-size:12px}
}
@media(prefers-reduced-motion:no-preference){
html:not(:has(:focus-visible)){scroll-behavior:smooth}
summary,label,nav a{transition:background .18s,color .18s}
}
`;
function page(id, name) {
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nếp Studio · ${name}</title><style>${css}</style></head>
 <body class="${id}" id="top"><header><a class="logo" href="#top">Nếp Studio</a><nav aria-label="Điều hướng"><a href="#work">Công trình</a><a href="#studio">Studio</a><a href="#contact">Hẹn tư vấn ↗</a></nav></header>
 <main>${exhibition(id)}
 <section id="studio"><div><h2>Về <em>Nếp</em></h2><p>${id === "C" ? "Mỗi thiết kế bắt đầu từ một chuyến đi bộ quanh khu đất. Hướng gió, bóng cây và lối đi của hàng xóm đều góp phần định hình ngôi nhà." : studio}</p></div>
 <div><h3>01　Thiết kế kiến trúc</h3><p>Khảo sát khu đất, đề xuất mặt bằng và triển khai hồ sơ kỹ thuật cho nhà ở, xưởng và công trình cộng đồng.</p>
 <h3>02　Nội thất</h3><p>Sắp xếp công năng, ánh sáng, vật liệu và đồ gỗ theo nhịp sinh hoạt của người sử dụng.</p>
 <h3>03　Cải tạo</h3><p>Đánh giá hiện trạng và tìm những phần có thể giữ lại trước khi đề xuất thay đổi.</p></div></section>
 <section id="contact"><h2>Hẹn <em>tư vấn</em></h2><div><a href="mailto:nep@example.com">nep@example.com ↗</a><p>Hà Nội　 /　 Thứ Hai – Thứ Sáu</p>
 <details><summary>Cần chuẩn bị gì cho buổi đầu?</summary><p>Hãy cho chúng tôi biết vị trí khu đất, diện tích, nhu cầu sử dụng và thời gian dự kiến. Nếu có, bạn có thể chuẩn bị ảnh hiện trạng.</p></details></div></section></main>
 <footer><span>Nếp Studio · Hồ sơ minh họa</span><a href="#top">Đầu trang ↑</a></footer></body></html>`;
}
export const architectureFrames = series.map(([id, name, reason]) => ({
  id: "architecture-002-" + id.toLowerCase(),
  name: `002${id} · ${name}`,
  topicId: "business",
  format: "html",
  tags: ["Studio kiến trúc", "Nếp", "Bài 002"],
  html: page(id, name),
  analysis: {
    primaryTopicReason: reason,
    techStack: [
      "Nhóm dịch vụ kiến trúc. Sáu công trình, ba dịch vụ và điểm hẹn tư vấn.",
      "HTML/CSS và SVG độc lập. Mốc so sánh là Portfolio 001 D.",
    ],
    assetNote:
      "Tên, địa chỉ liên hệ và công trình giả định. Bản vẽ đơn sắc đánh dấu vị trí ảnh, không phải hồ sơ kỹ thuật.",
  },
}));
