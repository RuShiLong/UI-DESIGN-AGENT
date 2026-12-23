import { showcase, practice, wireframe } from "./showcase.mjs";
import { recommend } from "./preferences.mjs";

function mount(profiles, reference, render) {
  const el = (id) => document.getElementById(id);
  const examples = [
    "Nhiếp ảnh gia",
    "Product Designer",
    "Kiến trúc sư",
    "Họa sĩ minh họa",
    "Frontend Developer",
    "Đạo diễn phim",
  ];
  const patterns = [
    /nhiếp ảnh|photograph|chụp ảnh/,
    /product design|ux|ui designer|thiết kế sản phẩm/,
    /kiến trúc|architect/,
    /minh họa|illustrat|họa sĩ/,
    /lập trình|front[ -]?end|developer|kỹ sư phần mềm/,
    /đạo diễn|phim|filmmaker/,
  ];
  let url;
  function draw() {
    const text = el("prompt").value.trim().normalize("NFC"),
      q = text.toLowerCase();
    const i = patterns.findIndex((re) => re.test(q));
    if (i < 0) {
      el("status").textContent =
        "Chưa nhận ra nghề. Chọn một nghề bên dưới để thử.";
      return;
    }
    const { brief, choice, unranked } = profiles[i],
      b = { ...brief },
      v = { ...choice };
    const name = (
      text.includes("tên ") ? text.slice(text.indexOf("tên ")) : text
    ).match(
      /(?:tên(?: là)?|cho)\s+([\p{Lu}][\p{L}]+(?:\s+[\p{Lu}][\p{L}]+){1,3})(?=\s|[,.;!]|$)/u,
    )?.[1];
    if (name && !examples.includes(name)) b.name = name;
    const manual = [];
    for (const [k, rules] of Object.entries({
      layout: [/bên phải|ảnh phải/, /bên trái|ảnh trái/, /mục lục/],
      projects: [/lưới|hai cột|2 cột/, /nổi bật|dự án lớn/, /danh sách/],
      typography: [
        /sans|không chân/,
        /serif đứng|chữ đứng|có chân(?! nghiêng)/,
        /nghiêng/,
      ],
    })) {
      let n = rules.findIndex((r) => r.test(q));
      if (k === "typography" && n < 0 && q.includes("serif")) n = 1;
      if (n >= 0) {
        v[k] = n;
        manual.push(k);
      }
    }
    const html = render(b, { ...v, reference });
    el("frame").srcdoc = html;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    el("save").href = url;
    el("status").textContent =
      "Forma chọn " +
      (3 - manual.length - unranked.filter((k) => !manual.includes(k)).length) +
      "/3 vùng · " +
      b.role +
      (unranked.some((k) => !manual.includes(k))
        ? " · Dùng A khi thiếu dự đoán"
        : "");
    el("summary").textContent = [
      ["Ảnh phải", "Ảnh trái", "Mục lục"][v.layout],
      ["Lưới", "Dự án nổi bật", "Danh sách"][v.projects],
      ["Sans", "Serif đứng", "Serif nghiêng"][v.typography],
    ].join(" · ");
  }
  for (const role of examples) {
    const btn = document.createElement("button");
    btn.textContent = role;
    btn.onclick = () => {
      el("prompt").value = "Tạo portfolio " + role + ", tên Minh An.";
      draw();
    };
    el("roles").append(btn);
  }
  el("draw").onclick = draw;
  el("size").onchange = () => (el("frame").style.width = el("size").value);
  draw();
}

export function promptPage(model, options, reference, combine) {
  const profiles = [...showcase, ...practice].map((brief) => {
    const ranking = recommend(
      model,
      options.filter((o) => o.id.startsWith(brief.id + "-")),
      { purpose: "showcase" },
    );
    const votes = Object.fromEntries(
      Object.entries(ranking).map(([k, r]) => [
        k,
        r.pick ? Number(r.pick.split("-").pop()) : 0,
      ]),
    );
    return {
      brief,
      choice: combine(brief.id, votes),
      unranked: Object.keys(ranking).filter((k) => !ranking[k].pick),
    };
  });
  return `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Forma · Thử Portfolio</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#eeefea;color:#1c211a;font:15px/1.5 Arial}header,.tools{display:flex;align-items:center;justify-content:space-between;gap:10px}header{background:#191d18;color:white;padding:14px 3vw}header strong{font-size:22px;letter-spacing:-1px}a{color:inherit}main{display:grid;grid-template-columns:310px 1fr;gap:24px;padding:20px 2vw}aside{padding:12px}h1{font:36px Georgia;margin:8px 0 16px}textarea,button,select{font:inherit;color:inherit;border:1px solid #bec2b9;background:white;border-radius:8px;padding:9px}textarea{width:100%;resize:vertical}button{cursor:pointer}button:hover{border-color:#111}#draw{background:#1a2119;color:#e8ffbe;width:100%;font-weight:bold;padding:13px}#roles{display:flex;flex-wrap:wrap;gap:6px}#roles button{font-size:13px}small,p{color:#52584e}iframe{display:block;border:none;width:100%;max-width:100%;height:calc(100dvh - 162px);min-height:480px;margin:auto;background:#111}.tools{margin-bottom:12px;flex-wrap:wrap;font-size:14px}section{min-width:0}#status{font-weight:bold}#summary{margin-right:auto}@media(max-width:850px){main{display:block}aside{padding:0 0 16px}header{font-size:13px}}
</style><header><strong>Forma　/　Portfolio</strong><a href="./cham" target="_blank" rel="noopener">Chấm P13–P15 ↗</a></header>
<main><aside><small>THỬ CỤC BỘ　·　${model.trainingIds.length} HỒ SƠ</small><h1>Thử một ý tưởng</h1>
<label for="prompt">Mô tả portfolio</label><textarea id="prompt" rows="4" maxlength="500">Tạo portfolio Frontend Developer, tên Minh An.</textarea>
<button id="draw">Dựng khung →</button><p id="status" role="status"></p><div id="roles"></div>
<p>Chọn nghề để thử nhanh. Thêm “ảnh trái”, “mục lục”, “lưới”, “danh sách” hoặc “serif nghiêng” để đổi từng vùng.</p>
<small>Đọc từ khóa và tên, dùng dự án mẫu. Forma xếp hạng các vùng còn lại theo phiếu đã học. Không gửi prompt ra ngoài.</small></aside>
<section><div class="tools"><span id="summary"></span><select id="size" aria-label="Độ rộng"><option value="100%">Vừa màn hình</option><option value="390px">Điện thoại</option></select><a id="save" download="forma-portfolio.html">Tải HTML ↓</a></div>
<iframe id="frame" title="Bản thử" sandbox="allow-scripts"></iframe></section></main>
<script>(${mount})(${JSON.stringify(profiles)},${JSON.stringify(reference)},${wireframe.toString().replaceAll("</script>", "<\\/script>")})</script></html>`;
}
