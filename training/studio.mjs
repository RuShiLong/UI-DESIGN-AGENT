import { briefs, axes } from "./briefs.mjs";
import { wireframe } from "./wireframe.mjs";

function mount(
  briefs,
  axes,
  variants,
  combine,
  wireframe,
  ai,
  personal,
  reference,
) {
  const el = (id) => document.getElementById(id);
  const votes = {},
    notes = {};
  let b,
    selected = 0,
    current;
  function save(text, name, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function show(i) {
    selected = i;
    const mix = combine(b.id, votes[b.id]);
    const choice =
      i < 3
        ? variants(b.id)[i]
        : i === 3
          ? mix
          : i === 4
            ? ai[b.id]
            : personal[b.id];
    current = wireframe(
      b,
      reference && (i === 3 || i === 5 || b.id >= "P07")
        ? { ...choice, revised: true, reference, compact: b.id === "P01" }
        : choice,
    );
    el("preview").srcdoc = current;
    document
      .querySelectorAll("[data-choice]")
      .forEach((btn, j) => btn.setAttribute("aria-pressed", j === i));
    el("why").textContent =
      i === 5
        ? "Gu cục bộ · Dự đoán theo vùng từ các bài khác. Đây là gợi ý thử nghiệm."
        : i === 4
          ? choice.reason + " • " + choice.test
          : i === 3
            ? "Vùng chưa chọn hoặc hòa dùng bản A để xem thử. Chỉ các vùng đã chọn rõ mới được học."
            : "";
  }
  function open(id) {
    b = briefs.find((x) => x.id === id);
    votes[id] ??= {};
    el("role").textContent = b.role;
    el("goal").textContent = b.goal;
    el("note").value = notes[id] || "";
    for (const k of axes) {
      el(k).value = votes[id][k] ?? "";
      el(k).onchange = () => {
        if (el(k).value === "") delete votes[id][k];
        else votes[id][k] = Number(el(k).value);
        if (selected === 3) show(3);
        update();
      };
    }
    show(0);
    update();
  }
  function update() {
    const complete = axes.every((k) => votes[b.id][k] != null);
    el("personal").disabled = !complete || !personal?.[b.id];
    el("judge").disabled = !complete || !ai?.[b.id];
    el("export").disabled =
      !el("consent").checked ||
      !Object.values(votes).some((v) => Object.values(v).some((x) => x >= 0));
    const remaining = briefs
      .filter((b) => axes.some((k) => votes[b.id]?.[k] == null))
      .map((b) => b.id);
    if (briefs[0].id >= "P10" && remaining.length) el("export").disabled = true;
    el("missing").textContent = remaining.length
      ? "Phiếu chưa đủ lựa chọn ở " + remaining.join(", ")
      : "Đã điền đủ cả ba bài.";
    el("counter").textContent =
      Object.values(votes).filter((v) => axes.every((k) => v[k] != null))
        .length + " / 3 bài đã chấm";
  }
  el("brief").onchange = (e) => open(e.target.value);
  el("note").oninput = (e) => (notes[b.id] = e.target.value);
  el("consent").onchange = update;
  el("export").onclick = () =>
    save(
      JSON.stringify(
        { version: 1, votes, notes, localTraining: true },
        null,
        2,
      ),
      "portfolio-votes-" + briefs[0].id + ".json",
      "application/json",
    );
  el("html").onclick = () =>
    save(
      current,
      b.id + "-" + ["A", "B", "C", "D", "AI", "Local"][selected] + ".html",
      "text/html",
    );
  el("size").onchange = (e) => (el("preview").style.width = e.target.value);
  document
    .querySelectorAll("[data-choice]")
    .forEach((btn, i) => (btn.onclick = () => show(i)));
  open(briefs[0].id);
}
export function studio(
  variants,
  combine,
  ai,
  personal,
  tasks = briefs,
  reference = null,
  renderer = wireframe,
) {
  const js = [variants, combine, renderer, mount]
    .map((fn) => fn.toString())
    .join("\n");
  const data = JSON.stringify([
    tasks,
    axes,
    ai,
    personal,
    reference,
  ]).replaceAll("<", "\\u003c");
  return `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>Forma Academy · Portfolio</title>
 <style>
 *{box-sizing:border-box}body{margin:0;background:#e6e7e3;color:#20231f;font:15px/1.5 system-ui}header,.row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}header{background:#191c19;color:white;padding:15px 24px;justify-content:space-between}header b{font-size:22px;letter-spacing:-1px}header select{max-width:100%}header span{font:12px monospace;color:#cef697}
 main{display:grid;grid-template-columns:310px 1fr;min-height:90vh}aside{background:#fff;padding:24px}section{min-width:0;padding:18px}h1{font:36px/1 "Times New Roman";margin:22px 0 10px}p{color:#525850}
 label{display:block;margin:14px 0}button,select,textarea{border:1px solid #bbbfb7;border-radius:8px;background:white;font:inherit;padding:10px;color:inherit}select,textarea,aside button{width:100%}button,select{cursor:pointer}button:disabled{opacity:.5;cursor:default}button[aria-pressed=true],aside button{background:#20231f;color:white}button:hover:not(:disabled){outline:2px solid #73944c}#brief{color:#192019;background:#e7f7d6;font-weight:bold}.row select{width:auto;margin-left:auto}
 iframe{display:block;margin:14px auto;border:0;width:100%;max-width:100%;height:78vh;background:white;box-shadow:0 6px 20px #0001}small{display:block;margin-top:12px;color:#555}
 @media(max-width:820px){main{display:flex;flex-direction:column}section{order:-1;padding:8px}iframe{height:63vh}.row select{margin:0}aside{padding:18px}}
 </style>
 <header><b>Forma　/　Portfolio</b><span id="counter" aria-live="polite"></span><select style="width:auto" id="brief" aria-label="Bài tập">${tasks.map((b) => `<option value="${b.id}">${b.id} · ${b.role}</option>`).join("")}</select></header>
 <main><aside><small>PHIẾU ĐÁNH GIÁ　/　UX</small><h1 id="role"></h1><p id="goal"></p>
 ${axes.map((k, i) => `<label>${["Bố cục", "Cách xem dự án", "Kiểu chữ"][i]}<select id="${k}"><option value="">Chưa chọn</option><option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="-1">Hòa / bỏ qua</option></select></label>`).join("")}
 <label>Ghi chú<textarea id="note" rows="2"></textarea></label>
 <label><input id="consent" type="checkbox"> Cho phép học cục bộ từ các lựa chọn</label>
 <button id="export">Tải phiếu đã chấm ↓</button><small id="missing"></small><small>Phiếu gồm các bài đã chọn trong lần mở này. Tải trước khi đóng. Chưa tự gửi dữ liệu hoặc huấn luyện.</small></aside>
 <section><div class="row"><button data-choice>A</button><button data-choice>B</button><button data-choice>C</button><button data-choice>D · Bản phối</button><button data-choice id="judge" ${ai ? "" : "hidden"}>Đối chiếu AI</button><button data-choice id="personal">Gu cục bộ</button>
 <select id="size" aria-label="Khung xem"><option value="100%">Vừa màn hình</option><option value="390px">Điện thoại 390</option><option value="320px">Nhỏ 320</option></select><button id="html">Tải HTML ↓</button></div>
 <p id="why"></p><iframe id="preview" sandbox="allow-scripts" title="Bản thử Portfolio"></iframe><small>Hồ sơ giả lập · Ảnh là ô giữ chỗ · Liên hệ minh họa · Chấm đủ ba vùng để xem gu cục bộ nếu có.</small></section></main>
 <script>${js.replaceAll("</script>", "<\\/script>")}
 const [briefs,axes,judgePlan,profile,reference]=${data};
 mount(briefs,axes,variants,combine,wireframe,judgePlan,profile,reference)</script></html>`;
}
