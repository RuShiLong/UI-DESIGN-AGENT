// Dữ liệu giả lập dùng chung. Giá trị tính theo đơn vị 100.000 đồng.
const orders = [
  [1082, "Mộc Atelier", 22, 0, 184, "Hà Nội"],
  [1081, "An Phú", 22, 1, 126, "Đà Nẵng"],
  [1080, "Studio Lam", 21, 3, 245, "Hà Nội"],
  [1079, "Vân Sơn", 21, 2, 98, "Huế"],
  [1078, "Trúc Linh", 20, 0, 152, "Hải Phòng"],
  [1077, "Gốm Nâu", 20, 2, 106, "Hội An"],
  [1076, "Bách Việt", 19, 3, 432, "TP.HCM"],
  [1075, "Đồi Thông", 19, 2, 203, "Đà Lạt"],
  [1074, "Sông Xanh", 18, 1, 124, "Huế"],
  [1073, "Miền Gió", 17, 2, 315, "Đà Nẵng"],
  [1072, "Nam An", 16, 3, 178, "Hà Nội"],
  [1071, "Lụa Trắng", 16, 3, 225, "TP.HCM"],
];
const statuses = ["Trễ hạn", "Đang xử lý", "Đang giao", "Hoàn tất"];
const money = (value) => (value / 10).toFixed(1).replace(".", ",");
const num = (n) => String(n).padStart(2, "0");
const total = (list) => list.reduce((sum, o) => sum + o[4], 0);
const icon = (path) =>
  `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const grid = icon("M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z");
const box = icon("M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5");
const calendar = icon("M3 5h18v16H3zM3 10h18M8 3v4M16 3v4");
const alertIcon = icon("M12 3L2 21h20zM12 10v4M12 17v.2");
const search = icon("M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0");
function chart(days, list, bars) {
  const values = Array.from({ length: days }, (_, i) =>
    total(list.filter((o) => o[2] === 23 - days + i)),
  );
  const peak = Math.ceil(Math.max(...values) / 100) * 100;
  const points = values.map((v, i) => [
    days === 1 ? 300 : 24 + (i * 552) / (days - 1),
    146 - (136 * v) / peak,
  ]);
  const trace = points.map((p) => p.join(",")).join(" ");
  return `<svg class="trend" viewBox="0 0 600 150" preserveAspectRatio="none" aria-hidden="true">
 ${[10, 44, 78, 112, 146].map((y) => `<path d="M0 ${y}H600" stroke="currentColor" opacity=".22" stroke-dasharray="4 5"/>`).join("")}
 ${bars || days === 1 ? points.map(([x, y]) => `<rect x="${x - 20}" y="${y}" width="40" height="${146 - y}" fill="currentColor"/>`).join("") : `<defs><linearGradient id="shade${days}" x2="0" y2="1"><stop stop-opacity=".25"/><stop offset="1" stop-opacity="0"/></linearGradient></defs><polygon points="24,146 ${trace} 576,146" fill="url(#shade${days})"/><polyline points="${trace}" stroke="#111" stroke-width="3" fill="none"/>${points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="white" stroke="black" stroke-width="2"/>`).join("")}`}
 </svg><div class="ticks">${values.map((v, i) => `<span>${23 - days + i}/12<b>${money(v)}</b></span>`).join("")}</div>`;
}
function overview(id, days) {
  const list = orders.filter((o) => o[2] > 22 - days);
  const counts = statuses.map((_, i) => list.filter((o) => o[3] === i).length);
  const amounts = counts.map(
    (n, i) => n + counts.slice(0, i).reduce((s, x) => s + x, 0),
  );
  const legend = statuses
    .map(
      (name, i) =>
        `<button data-state="${i}"><span class="dot d${i}"></span>${name}<b>${num(counts[i])}</b>${id === "A" ? `<span class="track"><i style="width:${(counts[i] / list.length) * 100}%"></i></span>` : ""}</button>`,
    )
    .join("");
  const metrics = [
    ["Giá trị đơn", money(total(list)) + " tr"],
    ["Tổng đơn", num(list.length)],
    ["Hoàn tất", num(counts[3])],
    ["Trễ hạn", num(counts[0])],
  ];
  if (id === "B")
    return `<div class="stages">${statuses.map((name, i) => `<button data-state="${i}"><span class="dot d${i}"></span>${name}<strong>${num(counts[i])}</strong></button>`).join("")}</div>`;
  return `${id === "C" ? `<div class="metrics">${metrics.map(([label, value]) => `<div>${label}<strong>${value}</strong></div>`).join("")}</div>` : ""}
 <div class="visuals">
 <section class="graph"><div class="between"><h2>Giá trị đơn hàng</h2><span>Triệu đồng</span></div>
 ${id === "A" ? `<strong>${money(total(list))} <i>triệu</i></strong>` : ""}
 ${chart(days, list, id === "A")}</section>
 <section class="mix"><h2>Trạng thái đơn</h2><div class="distribution">
 ${id === "C" ? `<div class="ring" style="background:conic-gradient(${amounts.map((n, i) => `${["#111", "#666", "#aaa", "#ddd"][i]} 0 ${(100 * n) / list.length}%`).join(",")})"><div><strong>${num(list.length)}</strong>đơn</div></div>` : ""}
 <div class="legend">${legend}</div></div></section></div>`;
}
function row([id, customer, date, state, amount]) {
  return `<tr data-id="${id}" data-day="${date}" data-status="${state}"><td><button class="open" aria-label="Xem đơn ${id}">#${id}</button></td><td>${customer}</td><td>${date}/12</td><td>${money(amount)} tr</td><td><span class="badge s${state}">${statuses[state]}</span></td><td aria-hidden="true">↗</td></tr>`;
}
function detail([id, customer, date, state, amount, city]) {
  return `<article data-detail="${id}" ${id !== 1082 ? "hidden" : ""}><div class="between"><h2>Đơn #${id}</h2><span class="badge s${state}">${statuses[state]}</span></div><h3>${customer}</h3>
 <dl><dt>Địa điểm</dt><dd>${city}</dd><dt>Ngày tạo</dt><dd>${date}/12/2026</dd><dt>Giá trị</dt><dd>${money(amount)} triệu đồng</dd></dl>
 <label>Ghi chú nội bộ<textarea rows="3" maxlength="180" placeholder="Thêm ghi chú cho nhóm…"></textarea></label>
 <button class="save">Lưu ghi chú</button><small role="status"></small></article>`;
}
const behavior = `
const one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const period=one('#period'), state=one('#status'), query=one('#query'), panel=one('#panel'), mode=one('#mode');
const rows=all('tbody tr');
let last;
function closePanel(){
 panel.parentElement.classList.remove('inspecting');
 panel.hidden=true;
 rows.forEach(r=>r.classList.remove('selected'));
 if(last && !last.closest('tr').hidden)last.focus();
}
function show(row,focus){
 last=row.querySelector('button');
 panel.hidden=false;
 all('[data-detail]').forEach(a=>a.hidden=a.dataset.detail!==row.dataset.id);
 rows.forEach(r=>r.classList.toggle('selected',r===row));
 if(focus){panel.parentElement.classList.add('inspecting');one('#close').focus()}
}
function filter(){
 panel.parentElement.classList.remove('inspecting');
 const days=Number(period.value);
 all('[data-period]').forEach(el=>el.hidden=Number(el.dataset.period)!==days);
 const allowed=mode.value!=='error';
 const viewOnly=mode.value==='readonly';
 all('textarea,.save').forEach(el=>el.disabled=viewOnly);
 one('#readonly').hidden=!viewOnly;
 one('#retry').hidden=allowed;
 one('#overview').hidden=!allowed;
 let delayed=0;
 rows.forEach(r=>{
  const recent=Number(r.dataset.day)>22-days;
  if(recent && r.dataset.status==='0')delayed++;
  r.hidden=!allowed || !recent || (state.value!=='all' && state.value!==r.dataset.status) || !r.textContent.toLowerCase().includes(query.value.trim().toLowerCase());
 });
 const visible=rows.filter(r=>!r.hidden);
 one('#late').hidden=!allowed;
 one('#late b').textContent=delayed;
 one('#count').textContent=visible.length+' đơn';
 one('#empty').hidden=visible.length>0;
 one('#empty span').textContent=allowed?'Không có đơn phù hợp.':'Không tải được dữ liệu mẫu.';
 one('table').hidden=!visible.length;
 if(document.body.classList.contains('B') && visible.length)show(visible[0],false);
 else {panel.hidden=true;rows.forEach(r=>r.classList.remove('selected'))}
 all('[data-state]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.state===state.value));
}
query.oninput=filter;
period.onchange=state.onchange=mode.onchange=filter;
one('#reset').onclick=()=>{query.value='';state.value='all';period.value='7';filter()};
one('#retry').onclick=()=>{mode.value='normal';filter()};
all('[data-state]').forEach(btn=>btn.onclick=()=>{
 state.value=btn.dataset.state;query.value='';filter();one('#orders').scrollIntoView({block:'start'});
});
rows.forEach(row=>row.onclick=()=>show(row,true));
one('#close').onclick=closePanel;
document.addEventListener('keydown',e=>{
 if(!panel.hidden && panel.offsetWidth){
  if(e.key==='Escape'){closePanel();return}
  if(e.key==='Tab' && matchMedia('(max-width:1000px)').matches){
   const first=one('#close'), end=one('article:not([hidden]) .save:enabled')||first;
   if(e.shiftKey && document.activeElement===first){e.preventDefault();end.focus()}
   else if(!e.shiftKey && document.activeElement===end){e.preventDefault();first.focus()}
  }
 }
});
all('article').forEach(el=>{
 const area=el.querySelector('textarea'),msg=el.querySelector('small');
 area.oninput=()=>msg.textContent='Chưa lưu';
 el.querySelector('.save').onclick=()=>{
 if(mode.value!=='normal')return;
 if(!area.value.trim()){msg.textContent='Nhập nội dung trước khi lưu.';area.focus();return}
 area.defaultValue=area.value;msg.textContent='Đã lưu trong bản xem thử.';
 };
});
filter();
`;
function render(id, preview = false) {
  const brand = `<a class="brand" href="#top"><svg width="30" height="30" viewBox="0 0 30 30" fill="currentColor" aria-hidden="true"><path d="M1 2h7v26H1zm10 13L21 2h8L19 15l10 13h-8z"/></svg>Kora</a>`;
  const settings = `<div class="settings"><select id="mode" aria-label="Chế độ mô phỏng"><option value="normal">Bản mẫu</option><option value="readonly">Chỉ xem</option><option value="error">Lỗi tải</option></select><span class="avatar">AN</span></div>`;
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Kora · 003${id}</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head>
 <body class="${id}" id="top"><header>${brand}<nav><a href="#top">${grid} Tổng quan</a><a href="#orders">${box} Đơn hàng</a></nav>${settings}</header>
 <main><div class="title"><div><small>VẬN HÀNH　/　THÁNG 12.2026</small><h1>${id === "A" ? "Tổng <em>quan</em>" : id === "B" ? "Điều phối đơn hàng" : "Tổng quan kinh doanh"}</h1></div>
 <label class="period">${calendar}<select id="period" aria-label="Khoảng ngày"><option value="7">16 – 22/12</option><option value="3">20 – 22/12</option><option value="1">22/12</option></select></label></div>
 <div id="overview">${[7, 3, 1].map((d) => `<div data-period="${d}" ${d === 7 ? "" : "hidden"}>${overview(id, d)}</div>`).join("")}</div>
 <section id="orders"><div class="bar"><h2>Đơn hàng <span id="count">12 đơn</span></h2>
 <button id="late" data-state="0">${alertIcon} <b>2</b> đơn trễ hạn　→</button></div>
 <div class="workspace"><div class="list">
 <div class="tools"><label class="search">${search}<input type="search" id="query" aria-label="Tìm đơn" placeholder="Tìm mã đơn, khách hàng"></label>
 <select id="status" aria-label="Trạng thái"><option value="all">Mọi trạng thái</option>${statuses.map((s, i) => `<option value="${i}">${s}</option>`).join("")}</select>
 <button id="reset">Đặt lại</button></div>
 <table><thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Ngày</th><th>Giá trị</th><th>Trạng thái</th><th aria-label="Chi tiết"></th></tr></thead><tbody>${orders.map(row).join("")}</tbody></table>
 <p id="empty" role="status" hidden><span></span> <button id="retry" hidden>Thử lại</button></p></div>
 <aside id="panel" aria-label="Chi tiết đơn hàng" ${id === "B" ? "" : "hidden"}><div class="between"><small>CHI TIẾT ĐƠN</small><button id="close" aria-label="Đóng chi tiết">×</button></div>
 <p id="readonly" hidden>Bạn chỉ có quyền xem.</p>${orders.map(detail).join("")}</aside></div></section>
 <footer>Dữ liệu minh họa · Ghi chú chỉ giữ đến khi tải lại trang.</footer></main>
 ${preview ? "" : `<script>${behavior}</script>`}</body></html>`;
}
const css = `
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;font:14px/1.45 Arial,sans-serif;color:#171717;background:#fafafa;font-variant-numeric:tabular-nums}
h1,h2,h3,p,dl{margin:0}
h1{font-size:clamp(28px,3vw,46px);letter-spacing:-.05em;line-height:1.12;margin-top:6px}
h2{font-size:19px;letter-spacing:-.035em}
small,footer,dt,.ticks,.graph .between span{font-size:12px;color:#595959}
small{letter-spacing:.055em}
button,select,input,textarea{font:inherit;color:inherit;background:white;border:1px solid #ccc;border-radius:8px;padding:9px 12px;min-height:40px}
button,select,tbody tr{cursor:pointer}
textarea{display:block;margin:8px 0;width:100%;resize:vertical}
button:hover,select:hover{border-color:black;background:#eee}
:focus-visible{outline:2px solid currentColor;outline-offset:3px}
button:disabled,textarea:disabled{opacity:.6;cursor:not-allowed}
a{color:inherit;text-decoration:none}
header,.between,.bar,.title,.settings,.tools,nav,nav a,.brand,.search,.period,#late,.legend button,.stages button,.ticks{display:flex;align-items:center;gap:10px}
header,.title,.bar,.between,.ticks{justify-content:space-between}
header{padding:16px 4vw;background:white;border-bottom:1px solid #ccc}
.brand{font:bold 28px Arial;letter-spacing:-1.6px}
nav{gap:28px}
nav a{padding:10px 0}
nav a:hover{ text-decoration:underline;text-underline-offset:6px}
.avatar{border:1px solid #888;border-radius:50%;font-size:12px;display:grid;place-items:center;width:38px;height:38px}
.settings select{background:inherit;color:inherit;border:1px solid #888;font-size:13px}
.settings option{color:black;background:white}
main{margin:auto;width:min(92%,1480px)}
.title{padding:32px 0 24px;flex-wrap:wrap}
.period,.search{border-radius:8px;background:white;border:1px solid #ccc;padding-left:10px}
.period select,.search input{border:none;padding-left:0;min-width:0}
.visuals,.metrics,.stages{display:grid;grid-template-columns:1.4fr 1fr;gap:18px}
.graph,.mix,.metrics>div,.list,aside{background:white;border:1px solid #ddd;border-radius:14px;min-width:0;padding:22px}
.trend{width:100%;height:150px;display:block;margin:20px 0 4px}
.ticks{gap:0}
.ticks span:only-child{margin:auto}
.ticks b{display:block;color:inherit;font-size:13px}
.distribution{display:flex;align-items:center;gap:6%;margin-top:20px}
.legend{flex:1}
.legend button{width:100%;min-height:46px;flex-wrap:wrap;border:none;padding:8px}
.legend button[aria-pressed=true]{box-shadow:inset 0 0 0 1px currentColor}
.dot{width:10px;height:10px;border-radius:50%;flex:none;background:#111}
.d1{background:#666}.d2{background:#aaa}.d3{background:#ddd}
.legend b,.stages strong{margin-left:auto}
.bar{margin:30px 0 14px;flex-wrap:wrap}
#count{font:13px Arial;color:#555;letter-spacing:0;margin-left:10px}
#late,.save{background:#111;color:white;border-color:#111}
#late:hover,.save:hover{background:#383838}
#late:focus-visible,.save:focus-visible{outline-color:#111}
.workspace{display:grid;grid-template-columns:minmax(0,1fr);align-items:start;gap:20px}
.workspace:has(aside:not([hidden])){grid-template-columns:minmax(0,1fr) minmax(284px,28%)}
.list{padding:0;container-type:inline-size}
.tools{padding:16px;flex-wrap:wrap}
.search{margin-right:auto;flex:1;max-width:380px}
.search input{width:100%}
table{width:100%;border-spacing:0;text-align:left;white-space:nowrap}
td,th{padding:10px 12px;border-top:1px solid #e1e1e1}
th{font-size:12px;font-weight:500;background:#f6f6f6;color:#545454}
td:first-child,th:first-child{padding-left:20px}
.open{font-weight:bold;border:0;background:none;padding:4px}
tbody tr:hover,.selected{background:#eee}
.selected td:first-child{box-shadow:inset 3px 0 black}
.badge{display:inline-block;border-radius:20px;font-size:12px;padding:5px 10px;border:1px solid #ccc}
.s0{color:white;background:black;border-color:black}
.s1{border-style:dashed}.s2{background:#eee}.s3{border-color:transparent}
.s3:before{content:"✓ "}
aside{position:sticky;top:15px}
#close{border:none;font-size:25px;padding:0 10px}
article .between{margin-top:16px}
h3{font-size:24px;margin:15px 0;letter-spacing:-.04em}
dl{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:10px;padding:16px 0;border-block:1px solid #ddd;margin-bottom:18px}
dd{margin:0;text-align:right}
article small{display:block;margin-top:10px;letter-spacing:0}
#empty{padding:40px;text-align:center}
footer{margin:24px 0}
.A{background:white}
.A header{margin:auto;width:min(92%,1480px);padding-inline:0;border-color:#111}
.A h1,.A h2,.A .graph strong{font:normal clamp(52px,6vw,96px)/1 "Times New Roman",serif;letter-spacing:-.055em}
.A h2{font-size:32px}
.A .graph{background:#161616;color:white;padding:26px 32px}
.A .graph h2{font:normal 15px Arial;letter-spacing:0}
.A .graph .between span,.A .ticks{color:#ddd}
.A .graph strong{display:block;font-size:54px;margin:14px 0}
.A .trend{height:112px;margin-top:6px}
.A .mix{border:none;padding-right:0}
.A .legend button{padding:9px 0;gap:8px}
.track{height:5px;width:100%;background:#eee}
.track i{display:block;height:100%;background:black}
.A .list{border-inline:none;border-radius:0;border-top:2px solid}
.A .tools{padding-inline:0}
.B header,.C header{background:#161616;color:white}
.B .stages,.metrics{grid-template-columns:repeat(4,1fr);margin-bottom:18px}
.stages button{padding:18px;font-size:15px;border-radius:12px}
.stages button[aria-pressed=true]{border:2px solid black;background:#eee}
.stages strong,.metrics strong,.ring strong{font-size:32px;line-height:1.2;letter-spacing:-.055em}
.B aside{border-top:4px solid #111}
.C header{position:fixed;inset:0 auto 0 0;flex-direction:column;align-items:start;width:190px;padding:32px 20px}
.C nav{display:block;flex:1;margin-top:36px;width:100%}
.C nav a{padding:14px 8px;border-bottom:1px solid #555}
.C main{width:auto;margin:0 3vw 0 calc(190px + 3vw)}
.C .settings{flex-wrap:wrap}
.metrics>div{color:#555;padding:16px 20px}
.metrics strong{display:block;margin-top:6px;color:#111}
.ring{border-radius:50%;width:43%;aspect-ratio:1;display:grid;place-items:center}
.ring>div{border-radius:50%;background:white;width:75%;aspect-ratio:1;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:12px}
@container(max-width:700px){
 .tools{gap:6px;padding:12px}
 .search{min-width:100%;max-width:none}
 thead{display:none}
 tbody,tr{display:grid}
 tr{grid-template-columns:auto 1fr auto;align-items:center;border-top:1px solid #ddd;padding:8px;gap:4px}
 td,td:first-child{border:none;padding:0}
 td:nth-child(2){white-space:normal;font-weight:bold;grid-column:2;grid-row:1}
 td:nth-child(3){grid-column:1;text-align:center;font-size:12px;color:#555}
 td:nth-child(4){grid-column:2}
 td:nth-child(5){grid-column:3;grid-row:1/3}
 td:last-child{display:none}
}
@media(max-width:1200px){
 .C .distribution{flex-direction:column}
 .ring{width:110px}
 .C .legend{width:100%}
 .C .legend button{min-height:32px;padding:5px}
 .C .visuals{grid-template-columns:1.5fr 1fr}
 .C .trend{height:180px}
}
@media(max-width:1000px){
 .C header{position:static;flex-direction:row;align-items:center;width:auto;padding:16px 4vw}
 .C main{margin:auto;width:92%}
 .C nav{display:flex;margin:0;flex:none;width:auto}
 .C nav a{padding:10px 0;border:none}
 .workspace:has(aside:not([hidden])){grid-template-columns:1fr}
 aside{position:fixed;top:auto;bottom:0;left:0;right:0;max-height:92dvh;overflow:auto;z-index:3;box-shadow:0 0 0 100vmax #0005;margin:auto;width:min(100%,490px)}
 .B .workspace:not(.inspecting) aside{display:none}
 .stages button{font-size:13px;padding:12px;gap:6px}
 .stages strong,.metrics strong{font-size:26px}
}
@media(max-width:760px){
 header,.C header{flex-wrap:wrap}
 nav,.C nav{order:3;width:100%;gap:24px}
 .brand{font-size:23px}
 .avatar{display:none}
 .title{padding:22px 0 16px}
 .title small{font-size:11px}
 .visuals,.C .visuals{grid-template-columns:1fr}
 .graph,.mix,.A .graph,.metrics>div{padding:14px}
 .C .trend,.trend{height:125px}
 .B .stages,.metrics{grid-template-columns:1fr 1fr;gap:8px}
 .stages button{flex-wrap:wrap}
 .C .distribution{flex-direction:row}
 .C .ring{width:36%}
 .ring strong{font-size:24px}
 .A .graph strong{font-size:42px}
 .A .mix{padding-left:0}
 .ticks,.ticks b{font-size:11px}
 .bar{margin:20px 0 12px}
 .badge{padding:4px 6px}
 .A h2{font-size:28px}
 .legend button{font-size:13px}
}
@media(max-width:380px){
 .stages strong{font-size:21px}
 .C .distribution{flex-direction:column}
 .ring>div{width:80%}
 .bar{gap:8px}
}
`;
export const dashboardFrames = ["A", "C", "B"].map((id) => ({
  id: "dashboard-003-" + id.toLowerCase(),
  name: "003" + id + " · Quản lý đơn hàng",
  topicId: "saas",
  format: "html",
  tags: ["Dashboard", "Kora", "Bài 003"],
  interactive: true,
  previewUrl: "/templates/dashboard-003/" + id.toLowerCase() + ".html",
  thumbnailHtml: render(id, true),
  html: render(id),
}));
