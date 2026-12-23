// Portfolio 001 — cùng nội dung mẫu để so sánh bốn cách tổ chức thông tin.
const variants = [
  [
    "A",
    "Sát bố cục clip",
    "Nền tối",
    "Giữ nhịp đổi bên của ảnh, ba số liệu, bốn dịch vụ và sáu ô dự án. Kiểm tra xem người xem có phải cuộn quá lâu để thấy sản phẩm không.",
  ],
  [
    "B",
    "Dự án trước",
    "Ưu tiên UX",
    "Cho xem dự án ngay sau lời giới thiệu. Một dự án chính dẫn vào năm dự án phụ. So sánh thời gian tìm thấy công việc phù hợp và nút liên hệ.",
  ],
  [
    "C",
    "Chân dung tạp chí",
    "Editorial",
    "Tên riêng là tiêu điểm. Ảnh lệch trục, chú thích nhỏ và danh mục dự án so le tạo khoảng nghỉ. Kiểm tra xem tiêu đề lớn có lấn át thông tin nghề nghiệp không.",
  ],
  [
    "D",
    "Chân dung & dự án",
    "A + B + C",
    "Giữ bố cục và thứ tự của A, trình bày một dự án chính cùng năm dự án phụ như B, dùng chữ serif và tiêu đề nghiêng của C.",
  ],
];
const projects = [
  ["Orbit", "Ứng dụng tính toán"],
  ["Form", "Studio kiến trúc"],
  ["Field", "Tạp chí ảnh"],
  ["Index", "Thư viện chữ"],
  ["Loop", "Ứng dụng âm nhạc"],
  ["Noon", "Cửa hàng nội thất"],
];
const services = [
  [
    "⌘",
    "Phát triển web",
    "Xây dựng trang giới thiệu nhanh, dễ đọc trên mọi màn hình.",
    "React · Next.js",
  ],
  [
    "◫",
    "Thiết kế UI/UX",
    "Từ luồng thao tác đến nguyên mẫu để thử với người dùng.",
    "Figma · Prototype",
  ],
  [
    "▣",
    "Hỗ trợ kỹ thuật",
    "Thiết lập máy trạm và xử lý sự cố cho studio nhỏ.",
    "PC · Phần cứng",
  ],
  [
    "◎",
    "An toàn website",
    "Kiểm tra quyền truy cập và thiết lập sao lưu định kỳ.",
    "Phân quyền · Sao lưu",
  ],
];
export const portrait = `<figure aria-label="Vị trí ảnh chân dung">
<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<rect width="360" height="480" fill="#ccc"/><path d="M0 330 265 0h95v160L105 480H0" fill="#dedede"/>
<circle cx="185" cy="184" r="87" fill="#888"/><path d="M-25 500Q-12 302 185 302T385 500" fill="#777"/>
<path d="M20 58V20H58M302 20H340V58M20 422V460H58M302 460H340V422" stroke="white" fill="none" stroke-width="2"/>
</svg><figcaption>ẢNH CHÂN DUNG</figcaption></figure>`;
const stats = `<div class="stats"><div><b>40+</b>Dự án</div><div><b>4</b>Năm kinh nghiệm</div><div><b>18</b>Khách hàng</div></div>`;
const action = `<a class="btn" href="#contact">Liên hệ ↗</a>`;
const bio =
  "Tôi thiết kế và lập trình website cho các studio độc lập, từ nét phác đầu tiên đến từng tương tác trên màn hình.";
const sections = {
  about: `<div class="photo">${portrait}<strong>4 năm kinh nghiệm</strong></div><div><h2>Về tôi</h2><p>Tôi là Minh An, lập trình viên giao diện tại Hà Nội. Tôi bắt đầu với những trang nhật ký ảnh. Giờ đây, tôi kết hợp kiểu chữ, hình ảnh và mã nguồn để kể câu chuyện của từng thương hiệu.</p><p class="strip">⌖　Hà Nội, Việt Nam</p><p class="strip">✉　an@example.com</p><a class="btn alt" href="#skills">Xem kỹ năng ↓</a></div>`,
  services: `<h2>Dịch vụ</h2><div class="grid">${services.map(([icon, title, text, tools]) => `<article><i>${icon}</i><h3>${title}</h3><p>${text}</p><small>${tools}</small></article>`).join("")}</div>`,
  work: `<h2>Dự án chọn lọc</h2><div class="grid">${projects.map(([title, type], i) => `<article><div class="art"><span>ẢNH DỰ ÁN　/　0${i + 1}</span></div><h3>${title}</h3><p>${type}</p><small>HTML　 CSS　 JavaScript</small></article>`).join("")}</div>`,
  skills: `<h2>Kỹ năng</h2><div class="tools">${["HTML", "CSS", "JavaScript", "WordPress", "Elementor", "Python"].map((x, i) => `<span><small>0${i + 1}</small>　${x}</span>`).join("")}</div>`,
  contact: `<div><h2>Liên hệ</h2><p>Bạn đang ấp ủ một dự án? Hãy kể cho tôi nghe về sản phẩm và thời gian dự kiến.</p><p class="strip">↗　an@example.com</p><p class="strip">⌖　Hà Nội, Việt Nam</p></div><div><h3>Gửi lời nhắn</h3><label>Họ tên<input placeholder="Tên của bạn"></label><label>Email<input type="email" placeholder="ban@example.com"></label><label>Nội dung<textarea placeholder="Giới thiệu dự án…"></textarea></label><button disabled>Gửi thư · Bản mẫu</button></div>`,
};
function render([id, name]) {
  const classic = id === "A" || id === "D";
  const title =
    id === "D"
      ? "Minh <em>An.</em>"
      : classic
        ? "Tôi là Minh An."
        : "Minh An.<br>Thiết kế &amp;<br>lập trình web.";
  const order = classic
    ? ["about", "services", "work", "skills", "contact"]
    : ["work", "about", "services", "skills", "contact"];
  const labels = {
    work: "Dự án",
    about: "Về tôi",
    services: "Dịch vụ",
    skills: "Kỹ năng",
    contact: "Liên hệ",
  };
  const intro =
    id === "C"
      ? `<h1>Minh <em>An.</em></h1><div class="lead"><small>01　/　HÀ NỘI</small><h3>Thiết kế &amp;<br>Lập trình web</h3><p>${bio}</p>${action}</div><div class="photo">${portrait}</div>${stats}`
      : `<div class="lead"><small>${classic ? "Xin chào" : "●　NHẬN DỰ ÁN MỚI"}</small><h1>${title}</h1><p>${bio}</p>${classic ? stats : ""}<div class="actions">${id === "B" ? `<a class="btn" href="#work">Xem dự án ↓</a>` + action : action + `<a class="btn alt" href="#about">Hồ sơ cá nhân</a>`}</div>${classic ? '<div class="social" aria-label="Vị trí liên kết mạng xã hội"><b>GH</b><b>IG</b><b>YT</b><b>in</b></div>' : ""}</div>
  <div class="photo">${portrait}${classic ? "<strong>▯　Responsive</strong><strong>〈/〉 Clean code</strong>" : ""}</div>${id === "B" ? stats : ""}`;
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Minh An — ${name}</title><style>${css}</style></head>
  <body class="${id === "D" ? "A D" : id}" id="home"><header><a class="logo" href="#home">An.</a><nav aria-label="Mục lục"><a href="#home">Trang đầu</a>${order.map((key) => `<a href="#${key}">${labels[key]}</a>`).join("")}</nav></header>
  <main><section class="hero">${intro}</section>${order.map((key) => `<section id="${key}">${sections[key]}</section>`).join("")}</main><footer>Minh An　 /　 Portfolio <a href="#home">Về đầu trang ↑</a></footer></body></html>`;
}
const css = `
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:100px}
body{--bg:#fff;--ink:#151515;--panel:#f3f3f3;--line:#ccc;--muted:#555;margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Arial,sans-serif}
.A{--bg:#090909;--ink:white;--panel:#171717;--line:#383838;--muted:#bbb}
a{color:inherit;text-decoration:none}
header,section,footer{width:min(89%,1240px);margin:auto}
header,footer,nav,.actions,.social,.stats{display:flex;align-items:center;gap:12px}
header,footer{justify-content:space-between;padding:14px 0;border-bottom:1px solid var(--line);background:var(--bg)}
header{position:sticky;top:0;z-index:4}
.logo{font:bold 36px Arial;letter-spacing:-3px}
nav a,.btn,button{font:bold 14px Arial;border-radius:40px;padding:12px;display:inline-block}
nav a:hover,.btn:hover,.btn,button{background:var(--ink);color:var(--bg)}
.btn,button{padding:14px 24px;border:1px solid var(--ink)}
.alt,.B .btn+.btn,.btn:hover{background:var(--bg);color:var(--ink)}
.alt:hover,.B .btn+.btn:hover{background:var(--panel)}
section{padding:6vw 0;border-bottom:1px solid var(--line)}
.hero,#about,#contact{display:grid;grid-template-columns:1.25fr 1fr;align-items:center;gap:5%}
h1,h2,h3,p,figure{margin:0}
h1,h2{letter-spacing:-.055em;line-height:1.03}
h1{font-size:clamp(42px,6.7vw,94px);margin:20px 0}
h2{font-size:clamp(36px,4vw,64px);margin-bottom:36px}
h3{font-size:clamp(24px,2.3vw,40px);line-height:1.15;letter-spacing:-.04em}
p{margin:15px 0;color:var(--muted);max-width:60ch}
small,figcaption,.art span{font:600 12px/1.6 monospace;letter-spacing:.05em}
.photo,figure{position:relative}
figure{overflow:hidden}
svg{display:block;width:100%;height:100%;position:absolute}
figure{aspect-ratio:4/5}
figcaption,.art span{position:absolute;bottom:8%;left:50%;transform:translateX(-50%);background:#fff;color:#111;white-space:nowrap;padding:4px 10px}
strong{position:absolute;left:-10%;top:14%;padding:10px 16px;background:white;color:#111;border-radius:8px;box-shadow:0 4px 15px #0003;font-size:14px}
strong+strong{top:76%;left:12%}
.stats{margin:32px 0;justify-content:space-between}
.stats div{flex:1;font-size:14px}
.stats b{display:block;font-size:clamp(28px,3vw,48px);line-height:1.3;letter-spacing:-.05em}
.actions,.social{margin-top:32px;flex-wrap:wrap}
.social b,#services i{border:1px solid var(--line);border-radius:50%;display:inline-grid;place-items:center;width:38px;height:38px;font-size:12px}
#about{grid-template-columns:2fr 3fr;gap:10%}
.strip,article,.tools span{padding:22px;background:var(--panel);border-radius:10px}
.strip{color:inherit;margin:12px 0}
#about .btn{margin-top:20px}
.grid,.tools{display:grid;grid-template-columns:repeat(2,1fr);gap:20px}
#services i{width:56px;height:56px;font:28px Arial;margin-bottom:20px;background:var(--ink);color:var(--bg)}
#work .grid{grid-template-columns:repeat(3,1fr)}
.art{position:relative;aspect-ratio:1.6;margin-bottom:20px;background:linear-gradient(to top right,transparent 49.8%,#aaa 50%,transparent 50.2%),linear-gradient(to bottom right,#ddd 49.8%,#aaa 50%,#ddd 50.2%)}
.tools{max-width:580px;font-size:20px;font-weight:bold}
#contact{align-items:start}
label{display:block;margin:16px 0;font-size:14px}
input,textarea{display:block;width:100%;margin-top:6px;padding:14px;font:16px Arial;background:var(--panel);color:inherit;border:1px solid var(--line);border-radius:10px}
textarea{min-height:90px;resize:vertical}
button{width:100%}
footer{padding:32px 0;font-size:14px}
.A header{background:var(--panel);padding:14px 4%;border:0;border-radius:0 0 32px 32px}
.A nav{text-transform:uppercase}
.A .hero{padding:5vw 3%}
.A h1{font-size:clamp(38px,4.4vw,68px)}
.A .lead p{max-width:43ch}
.A .photo{width:80%;max-width:360px;justify-self:center;border:1px solid var(--line);padding:12px;border-radius:18px}
.A figure{aspect-ratio:9/16;border-radius:12px}
.A .stats div,.A #services article{text-align:center;background:var(--panel);border:1px solid var(--line);padding:16px 4px;border-radius:12px}
.A #services article{padding:36px}
.A #services .grid{max-width:980px;margin:auto}
.A #services h2,.A #about h2,.A #work h2{text-align:center}
.A article,.A .tools span{border:1px solid var(--line);transition:.2s}
.A article:hover,.A .tools span:hover{border-color:white;box-shadow:0 0 20px #fff3;transform:translateY(-4px)}
@media(hover:hover){.A .tools:has(span:hover) span:not(:hover){opacity:.45;filter:blur(1px)}}
.B .hero{row-gap:40px;padding:4vw 0 0}
.B .stats{grid-column:1/-1;border-top:1px solid var(--line);margin:0;padding:24px 0;text-align:center}
.B .stats div+div{border-left:1px solid var(--line)}
:is(.B,.D) #work article:first-child{grid-column:span 2;grid-row:span 2}
:is(.B,.D) #work article:first-child .art{aspect-ratio:1.2}
.D #work article{border:0}
.D #work article,.B article,.C article{padding:0;background:none}
.B #services article,.C #services article{padding:30px 0;border-top:1px solid var(--line)}
.C{--bg:#f5f5f5}
:is(.C,.D) :is(h1,h2,h3,.logo){font-family:"Times New Roman",serif;font-weight:400}
.C .hero{grid-template-columns:1fr 1.3fr;gap:0;padding:3vw 0}
.C h1{grid-column:1/-1;position:relative;z-index:1;font-size:min(21vw,292px);line-height:1;margin:0;letter-spacing:-.08em}
.C .photo{margin:-5vw 0 0}
.C .lead{padding:30px 12% 0 0}
.C .lead h3{font-size:clamp(36px,4vw,68px);margin-top:30px}
.C .stats{grid-column:1/-1;border-top:1px solid var(--ink);padding-top:24px}
.D h1{font-size:clamp(60px,10vw,144px);letter-spacing:-.08em;line-height:1}
:is(.C,.D) h2{font-size:clamp(48px,8vw,130px);font-style:italic}
.C #work .grid{grid-template-columns:1.3fr 1fr;gap:5vw}
.C #work article:nth-child(even){margin-top:8vw}
.C #work article:nth-child(even) .art{aspect-ratio:.95}
.C #about .photo{margin:0}
.C .strip,.C .tools span{border-bottom:1px solid var(--line);border-radius:0}
@media(max-width:960px){
nav{gap:0}nav a{font-size:12px;padding:12px 8px}
.A nav{text-transform:none}
.A .hero{padding:5vw 0}
.stats div{font-size:12px}
#work .grid{grid-template-columns:1fr 1fr}
:is(.B,.D) #work article:first-child .art{aspect-ratio:1.6}
}
@media(max-width:720px){
html{scroll-padding-top:122px}
header,.A header{display:block;padding:5px 0;border-radius:0;width:100%;text-align:center}
.logo{font-size:26px;letter-spacing:-1px}
nav{display:grid;grid-template-columns:repeat(3,1fr)}
nav a{padding:9px 0}
section,.A .hero,.C .hero,.B .hero{padding:42px 0}
.hero,#about,#contact,.C .hero,.grid,#work .grid,.C #work .grid{grid-template-columns:100%;gap:28px}
:is(.B,.D) #work article:first-child{grid-column:auto;grid-row:auto}
.C .photo{grid-row:2;margin:-14vw 0 0 14%;width:86%}
.C .lead{padding:0}
.C #about .photo{grid-row:auto}
.photo{width:85%;justify-self:center}
.A .photo{max-width:285px}
.stats{gap:5px;margin:20px 0}
.tools{gap:8px;font-size:15px}
.tools span{padding:12px 7px}
.btn{padding:13px 16px}
.actions{gap:8px}
h2{margin-bottom:24px}
}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}.A article:hover,.A .tools span:hover{transform:none}}
`;
export const portfolioFrames = variants.map((variant) => {
  const [id, label, tag, reason] = variant;
  return {
    id: "portfolio-001-" + id.toLowerCase(),
    name: `${id} · ${label}`,
    topicId: "portfolio",
    format: "html",
    tags: ["Minh An", tag, "Portfolio 001"],
    html: render(variant),
    analysis: {
      primaryTopicReason: reason,
      techStack: [
        "HTML/CSS độc lập · 6 phần · điều hướng theo mục",
        "Bố cục điện thoại suy ra từ bản máy tính. Biểu mẫu chỉ để xem thử.",
      ],
      assetNote:
        "Tham khảo clip TikTok @yanzz_557 / 7596256919585639688. Hồ sơ hư cấu, ảnh minh họa bằng hình học.",
    },
  };
});
