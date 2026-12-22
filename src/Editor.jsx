import React, { useState as state, useRef } from "react";
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Monitor,
  Smartphone,
  Lock,
  LockOpen,
  Plus,
  X,
  ArrowUp,
  ArrowDown,
  Eye,
  Download,
  Copy,
  Trash2,
  Send,
  Bookmark,
  Save,
  ChevronRight,
  ImagePlus,
  GripVertical,
  Settings2,
  Palette,
  PanelLeft,
  Sparkles,
  LayoutTemplate,
} from "lucide-react";
import {
  DEFAULT_LOOK,
  STYLE_PRESETS,
  uid,
  element,
  section,
  applySkin,
  validHex,
  txt,
  BLOCK_EFFECTS,
  BUTTON_EFFECTS,
  TEXT_LINK_EFFECTS,
} from "./design";
import {
  TOPICS,
  FILTER_FACETS,
  EFFECT_LABELS,
  BUTTON_EFFECT_LABELS,
  TEXT_LINK_EFFECT_LABELS,
} from "./catalog";
import { Scene, placement, download } from "./Page";
import { api, sample } from "./io";

export default function Editor({
  initial,
  me,
  items,
  agent,
  msg,
  save,
  run,
  exit,
  refresh,
  Modal,
  templatesList = [],
  onPublishTemplate,
}) {
  const [p, set] = state(initial),
    [bid, block] = state(initial.blocks[0].id),
    [nid, node] = state(),
    [mobile, phone] = state(false),
    [view, dialog] = state(""),
    [side, panel] = state(""),
    [question, ask] = state(""),
    [history, hist] = state([]),
    [future, fut] = state([]),
    [rev, play] = state(0),
    [dirty, flag] = state(false);

  // Trạng thái hộp thoại "Lưu làm mẫu"
  const [pubName, setPubName] = state(initial.name || "");
  const [pubKind, setPubKind] = state(initial.frame ? "wireframe" : "template");
  const [pubTopicId, setPubTopicId] = state(TOPICS[0].id);
  const [pubStyle, setPubStyle] = state(FILTER_FACETS.style[0]);
  const [pubColor, setPubColor] = state(FILTER_FACETS.color[0]);
  const [pubLayout, setPubLayout] = state(FILTER_FACETS.layout[0]);
  const [pubTags, setPubTags] = state("");

  React.useEffect(() => {
    function warn(e) {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const ref = useRef(),
    version = useRef(initial.updated);
  const b = p.blocks.find((x) => x.id === bid) || p.blocks[0],
    n = b.elements.find((x) => x.id === nid),
    i = p.blocks.indexOf(b),
    small = mobile || window.innerWidth <= 570;

  const blockTemplates = templatesList.filter(
    (t) => t.format === "blocks" && Array.isArray(t.blocks) && t.blocks.length > 0,
  );

  function openPublishDialog() {
    setPubName(p.name || "Mẫu Forma");
    setPubKind(p.frame ? "wireframe" : "template");
    dialog("publish");
  }

  function begin() {
    hist((h) => [...h.slice(-29), p]);
    fut([]);
    flag(true);
  }
  function update(data, ongoing = false) {
    if (!ongoing) begin();
    set({ ...p, ...data });
    flag(true);
  }
  function patch(data) {
    if (!b.locked)
      update({
        blocks: p.blocks.map((x) => (x === b ? { ...x, ...data } : x)),
      });
  }
  function change(id, key, data, ongoing) {
    update(
      {
        blocks: p.blocks.map((x) =>
          x.id !== id || x.locked
            ? x
            : {
                ...x,
                elements: x.elements.map((y) =>
                  y.id === key ? { ...y, ...data } : y,
                ),
              },
        ),
      },
      ongoing,
    );
  }
  function edit(data) {
    if (n) change(b.id, n.id, data);
  }
  function select(id, key) {
    block(id);
    node(key);
  }
  function insert(x) {
    const cloned = {
      ...structuredClone(x),
      id: uid(),
      elements: (x.elements || []).map((el) => ({ ...structuredClone(el), id: uid() })),
    };
    const blocks = p.blocks.slice();
    blocks.splice(i + 1, 0, cloned);
    update({ blocks });
    select(cloned.id);
    panel("");
  }
  function move(dir) {
    let blocks = p.blocks.slice();
    if (!blocks[i + dir] || blocks[i + dir].locked) return;
    blocks.splice(i, 1);
    blocks.splice(i + dir, 0, b);
    update({ blocks });
  }
  function apply(source, style) {
    if (!p.blocks.some((x) => !x.locked))
      return msg("Hãy mở khóa ít nhất một khối");
    const look =
      source?.blocks?.[0]?.style
        ? {
            ...DEFAULT_LOOK,
            ...source.blocks[0].style,
            layout: source.blocks[0].layout || "left",
          }
        : source;
    update(applySkin(p, look, style));
    dialog("");
    panel("");
    play(rev + 1);
  }
  async function persist() {
    let value = await save({ ...p, updated: version.current });
    version.current = value.updated;
    flag(false);
    msg("Đã lưu dự án");
  }
  const act = (fn) => () => run(fn);
  const savePart = act(async () => {
    await save({
      kind: "part",
      name: b.name,
      id: uid(),
      blocks: [b],
      theme: 0,
      frame: p.frame,
    });
    await refresh();
    msg("Đã lưu khối vào kho riêng");
  });
  async function talk() {
    if (!question.trim()) return msg("Nhập nội dung yêu cầu");
    const q = question.trim();
    if (b.locked) return msg("Khối đã khóa");
    if (me.model) {
      if (!n) return msg("Chọn một phần tử để sửa");
      const plan = await agent("edit", q, JSON.stringify(n), []);
      const data = {};
      if (plan.text) data.text = txt(plan.text, n.text);
      if (validHex(plan.color) && !p.frame) data.color = plan.color;
      if (typeof plan.size === "number")
        data.size = Math.min(22, Math.max(1, plan.size));
      if (!Object.keys(data).length)
        return msg("Hãy yêu cầu đổi chữ, màu hoặc cỡ chữ");
      edit(data);
    } else if (n && /^đổi chữ thành /i.test(q))
      edit({ text: q.slice("đổi chữ thành ".length).trim() });
    else if (n && /^(to hơn|nhỏ hơn)$/i.test(q))
      edit({
        size: Math.max(1, n.size + (q.toLowerCase() === "to hơn" ? 1 : -1)),
      });
    else if (/^thêm khối /i.test(q))
      insert(section(q.slice(10), "Nhập nội dung", null, DEFAULT_LOOK));
    else if (n && validHex(q) && !p.frame) edit({ color: q });
    else
      return msg(
        "Chưa bật AI. Thử “Thêm khối Dịch vụ” hoặc chọn chữ và nhập “To hơn”.",
      );
    ask("");
  }
  const icon = (Icon, name, fn, off = false, current = false) => (
    <button
      title={name}
      aria-label={name}
      disabled={off}
      className={current ? "bright" : ""}
      onClick={fn}
    >
      <Icon />
    </button>
  );
  const parts = items.filter((x) => x.kind === "part");
  function sheet(preview) {
    return (
      <div
        className={"site " + (preview || rev ? "play" : "")}
        ref={preview ? ref : undefined}
        key={rev}
        style={{ maxWidth: mobile ? 390 : undefined }}
      >
        {p.blocks.map((x, index) => (
          <Scene
            key={x.id}
            {...{
              b: x,
              idx: index,
              edit: !preview,
              frame: p.frame,
              selected: nid,
              active: !preview && b === x,
              change,
              begin,
              select,
            }}
          />
        ))}
      </div>
    );
  }
  return (
    <div className="editor">
      <div className="bar row">
        {icon(
          ArrowLeft,
          "Quay lại",
          act(async () => {
            if (dirty) await persist();
            await exit();
          }),
        )}
        <input
          className="projectName"
          value={p.name}
          maxLength={100}
          aria-label="Tên dự án"
          onChange={(e) => update({ name: e.target.value })}
        />
        <div className="row history">
          {icon(
            Undo2,
            "Hoàn tác",
            () => {
              set(history.at(-1));
              hist(history.slice(0, -1));
              fut([...future, p]);
              flag(true);
            },
            !history.length,
          )}
          {icon(
            Redo2,
            "Làm lại",
            () => {
              set(future.at(-1));
              fut(future.slice(0, -1));
              hist([...history, p]);
              flag(true);
            },
            !future.length,
          )}
        </div>
        <div className="row push">
          {icon(Monitor, "Máy tính", () => phone(false), false, !mobile)}
          {icon(Smartphone, "Điện thoại", () => phone(true), false, mobile)}
        </div>
        {onPublishTemplate && (
          <button
            className="push"
            onClick={openPublishDialog}
            title="Lưu vào kho Thiết kế website"
          >
            <LayoutTemplate />
            <span>Lưu làm mẫu</span>
          </button>
        )}
        <button
          className={onPublishTemplate ? "" : "push"}
          onClick={act(persist)}
          title="Lưu dự án"
        >
          <Save />
          <span>Lưu{dirty ? " *" : ""}</span>
        </button>
        <button
          aria-label="Xem & tải mã"
          className="primary"
          onClick={() => dialog("preview")}
        >
          <Eye />
          <span>Xem & tải mã</span>
        </button>
      </div>
      <div className="work">
        <aside className={side === "left" ? "shown" : ""}>
          <div className="row">
            <strong>Cấu trúc</strong>
            <button
              className="push"
              title="Thêm khối"
              onClick={() =>
                insert(
                  section("Khối mới", "Nội dung của bạn", null, DEFAULT_LOOK),
                )
              }
            >
              <Plus />
            </button>
          </div>
          {p.blocks.map((x, j) => (
            <button
              className={"block " + (b === x ? "bright" : "")}
              key={x.id}
              onClick={() => {
                select(x.id);
                panel("");
                document
                  .querySelectorAll(".canvas .scene")
                  [j]?.scrollIntoView({ block: "nearest" });
              }}
            >
              <GripVertical />
              {x.name}
              {x.locked && <Lock />}
            </button>
          ))}
          <hr />
          <button onClick={() => dialog("mix")}>
            <Plus />
            Ghép từ mẫu khác
          </button>
          <h4>Kho khối riêng</h4>
          {parts.length ? (
            parts.map((x) => (
              <button
                key={x.id}
                onClick={act(async () =>
                  insert((await api("items/" + x.id)).blocks[0]),
                )}
              >
                <Plus />
                {x.name}
              </button>
            ))
          ) : (
            <p>
              Bấm biểu tượng đánh dấu trong thuộc tính để lưu khối đang chọn.
            </p>
          )}
        </aside>
        <div className="middle">
          <div className="steps row">
            <button
              className="narrow"
              onClick={() => panel(side === "left" ? "" : "left")}
            >
              <PanelLeft />
            </button>
            <button
              className={p.frame ? "bright" : ""}
              onClick={() => update({ frame: true })}
            >
              1. Khung
            </button>
            <ChevronRight />
            <button
              className={!p.frame ? "bright" : ""}
              onClick={() => dialog("style")}
            >
              2. Giao diện
            </button>
            <button
              className="narrow"
              onClick={() => panel(side === "right" ? "" : "right")}
            >
              <Settings2 />
            </button>
          </div>
          <div className="canvas">{sheet(false)}</div>
          <div className="chat">
            <small>
              {me.model
                ? me.user.tokens !== undefined
                  ? me.model +
                    " · " +
                    me.user.tokens +
                    " / " +
                    me.limit +
                    " token"
                  : me.model +
                    " · $" +
                    me.user.spent.toFixed(4) +
                    " / $" +
                    me.limit
                : "Cục bộ · Thử “Thêm khối Dịch vụ”, “Đổi chữ thành Xin chào”"}
            </small>
            <div className="row">
              <input
                placeholder="Yêu cầu chỉnh sửa…"
                value={question}
                onChange={(e) => ask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") run(talk);
                }}
              />
              <button aria-label="Gửi" onClick={act(talk)}>
                <Send />
              </button>
            </div>
          </div>
        </div>
        <aside className={side === "right" ? "shown" : ""}>
          <div className="row">
            <strong>Thuộc tính</strong>
            <div className="push">
              {icon(
                b.locked ? Lock : LockOpen,
                b.locked ? "Mở khóa" : "Khóa khối",
                () =>
                  update({
                    blocks: p.blocks.map((x) =>
                      x === b ? { ...b, locked: !b.locked } : x,
                    ),
                  }),
                false,
                b.locked,
              )}
            </div>
            {icon(Bookmark, "Lưu khối", savePart)}
          </div>
          {b.locked ? (
            <p>Khối đã khóa. Mở khóa để chỉnh sửa.</p>
          ) : (
            <>
              <input
                aria-label="Tên khối"
                value={b.name}
                onChange={(e) => patch({ name: e.target.value })}
              />
              <div className="row">
                {icon(
                  ArrowUp,
                  "Lên",
                  () => move(-1),
                  !i || p.blocks[i - 1]?.locked,
                )}
                {icon(
                  ArrowDown,
                  "Xuống",
                  () => move(1),
                  i === p.blocks.length - 1 || p.blocks[i + 1]?.locked,
                )}
                {icon(Copy, "Nhân đôi", () => insert(b))}
                {icon(
                  Trash2,
                  "Xóa khối",
                  () => {
                    update({ blocks: p.blocks.filter((x) => x !== b) });
                    select((p.blocks[i - 1] || p.blocks[i + 1]).id);
                  },
                  p.blocks.length === 1,
                )}
              </div>
              <div className="row">
                <label className="attach">
                  <ImagePlus />
                  Thay ảnh
                  <input
                    hidden
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      let file = e.target.files[0];
                      if (file)
                        run(async () =>
                          patch({ photo: (await sample(file)).frames[0] }),
                        );
                    }}
                  />
                </label>
                {b.photo && icon(X, "Gỡ ảnh", () => patch({ photo: null }))}
              </div>
              <button
                onClick={() => {
                  const x = element("text", "Văn bản mới", 8, 12, 42, 3);
                  patch({ elements: [...b.elements, x] });
                  node(x.id);
                }}
              >
                <Plus />
                Thêm chữ
              </button>
              {!p.frame && (
                <>
                  <label>
                    Chuyển động khối
                    <select
                      value={b.style.effect}
                      onChange={(e) => {
                        patch({
                          style: { ...b.style, effect: e.target.value },
                        });
                        play(rev + 1);
                      }}
                    >
                      {BLOCK_EFFECTS.map((x) => (
                        <option key={x} value={x}>
                          {EFFECT_LABELS[x] || x}
                        </option>
                      ))}
                    </select>
                  </label>
                  {b.style.effect !== "none" && (
                    <label>
                      Tốc độ hiệu ứng ({(b.style.effectSpeed ?? 1).toFixed(1)}×)
                      <input
                        type="range"
                        min="0.4"
                        max="2"
                        step="0.1"
                        value={b.style.effectSpeed ?? 1}
                        onChange={(e) => {
                          patch({
                            style: {
                              ...b.style,
                              effectSpeed: Number(e.target.value),
                            },
                          });
                          play(rev + 1);
                        }}
                      />
                    </label>
                  )}
                </>
              )}
              <hr />
              <small>Thành phần</small>
              <div className="chips">
                {b.elements.map((x) => (
                  <button
                    key={x.id}
                    className={x === n ? "bright" : ""}
                    onClick={() => node(x.id)}
                  >
                    {x.text.slice(0, 13) || "Trống"}
                  </button>
                ))}
              </div>
              {n && (
                <>
                  <textarea
                    aria-label="Nội dung"
                    value={n.text}
                    maxLength="500"
                    onChange={(e) => edit({ text: e.target.value })}
                  />
                  {n.url !== undefined && (
                    <input
                      aria-label="Đường dẫn"
                      value={n.url}
                      onChange={(e) => edit({ url: e.target.value })}
                    />
                  )}
                  {["size", "w"].map((k, j) => (
                    <label key={k}>
                      {j ? "Độ rộng" : "Cỡ chữ"}
                      <input
                        type="range"
                        min={j ? 5 : 1}
                        max={j ? 100 : 24}
                        step=".25"
                        value={(small ? placement(n, b) : n)[k]}
                        onChange={(e) =>
                          edit(
                            small
                              ? {
                                  mobile: {
                                    ...placement(n, b),
                                    [k]: +e.target.value,
                                  },
                                }
                              : { [k]: +e.target.value },
                          )
                        }
                      />
                    </label>
                  ))}
                  {!p.frame && n.type === "button" && (
                    <label>
                      Hiệu ứng nút
                      <select
                        value={n.btnEffect || "none"}
                        onChange={(e) => edit({ btnEffect: e.target.value })}
                      >
                        {BUTTON_EFFECTS.map((fx) => (
                          <option key={fx} value={fx}>
                            {BUTTON_EFFECT_LABELS[fx] || fx}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {!p.frame &&
                    ["link", "title", "text"].includes(n.type) && (
                      <label>
                        Hiệu ứng chữ / liên kết
                        <select
                          value={n.elEffect || "none"}
                          onChange={(e) => edit({ elEffect: e.target.value })}
                        >
                          {TEXT_LINK_EFFECTS.map((fx) => (
                            <option key={fx} value={fx}>
                              {TEXT_LINK_EFFECT_LABELS[fx] || fx}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                  {!p.frame && (
                    <label>
                      Màu chữ{" "}
                      <input
                        type="color"
                        value={n.color || b.style.color}
                        onChange={(e) => edit({ color: e.target.value })}
                      />
                    </label>
                  )}
                  <button
                    onClick={() => {
                      patch({ elements: b.elements.filter((x) => x !== n) });
                      node(null);
                    }}
                  >
                    <Trash2 /> Xóa phần tử
                  </button>
                </>
              )}
            </>
          )}
          <button className="primary" onClick={() => dialog("style")}>
            <Palette />
            {p.frame ? "Duyệt & chọn phong cách" : "Đổi phong cách"}
          </button>
        </aside>
      </div>
      {view === "mix" && (
        <Modal large close={() => dialog("")}>
          <h2>Chèn khối từ mẫu khối Forma</h2>
          <p>
            Chèn sau khối đang chọn từ các mẫu khối Forma bạn đã thêm hoặc lưu
            vào kho Thiết kế website.
          </p>
          {blockTemplates.length > 0 ? (
            <div className="choices">
              {blockTemplates.map((t) => (
                <div key={t.id}>
                  <div className="choice-thumb">
                    <div className="site">
                      <Scene wide b={t.blocks[0]} />
                    </div>
                  </div>
                  <h4>{t.name}</h4>
                  <div className="row">
                    {t.blocks.slice(0, 3).map((blk, k) => (
                      <button
                        key={blk.id || k}
                        type="button"
                        onClick={() => {
                          insert(blk);
                          dialog("");
                        }}
                      >
                        {blk.name || `Khối ${k + 1}`}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="creator-blocks-note">
              Chưa có mẫu khối Forma nào trong kho. Bạn có thể bấm “Lưu làm mẫu”
              trên thanh công cụ hoặc tạo mẫu định dạng “Khối Forma” ở trang
              Thiết kế website.
            </div>
          )}
        </Modal>
      )}
      {view === "style" && (
        <Modal large close={() => dialog("")}>
          <h2>Chọn phong cách</h2>
          <p>
            Giữ bố cục, ảnh, nội dung và khối đã khóa. Áp dụng bảng màu, phông
            chữ và hiệu ứng.
          </p>
          <div className="row">
            <button
              type="button"
              onClick={() => {
                update({ frame: false });
                dialog("");
              }}
            >
              Dùng kiểu hiện tại
            </button>
            {me.model && (
              <button
                type="button"
                className="primary"
                onClick={act(async () => {
                  let plan = await agent(
                    "style",
                    question || p.brief || p.name,
                    p.name,
                    p.refs || [],
                  );
                  apply(DEFAULT_LOOK, plan);
                  msg(txt(plan.reason, "Đã áp dụng"));
                })}
              >
                <Sparkles />
                AI phân tích mẫu đính kèm
              </button>
            )}
          </div>
          <div className="choices">
            {STYLE_PRESETS.map((pr) => (
              <button
                key={pr.id}
                type="button"
                className="preset-swatch-card"
                onClick={() => apply(pr)}
              >
                <div
                  className="preset-swatch-bar"
                  style={{
                    background:
                      pr.layout === "serif" || pr.layout === "product"
                        ? "#f5f4f0"
                        : "#141418",
                    color: pr.color,
                    fontFamily:
                      pr.font === "serif"
                        ? "Georgia, serif"
                        : "var(--font-sans)",
                  }}
                >
                  <span>Aa</span>
                  <i style={{ background: pr.accent }} />
                </div>
                <strong>{pr.name}</strong>
              </button>
            ))}
            {blockTemplates.map((t) => (
              <button
                key={t.id}
                type="button"
                className="preset-swatch-card"
                onClick={() => apply(t)}
              >
                <div className="choice-thumb">
                  <div className="site">
                    <Scene wide b={t.blocks[0]} />
                  </div>
                </div>
                <strong>{t.name}</strong>
              </button>
            ))}
          </div>
        </Modal>
      )}
      {view === "publish" && onPublishTemplate && (
        <Modal close={() => dialog("")}>
          <form
            className="template-creator-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!pubName.trim()) return;
              await onPublishTemplate({
                project: p,
                kind: pubKind,
                name: pubName.trim(),
                topicId: pubTopicId,
                styleTag: pubStyle,
                colorTone: pubColor,
                layoutTag: pubLayout,
                tags: pubTags
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .slice(0, 8),
              });
              dialog("");
            }}
          >
            <h2>Lưu trang này làm mẫu</h2>
            <p>
              Xuất bản trực tiếp các khối hiện tại vào kho Thiết kế website để
              dùng lại nhiều lần.
            </p>
            <div className="field-block">
              <span>Nhóm kho</span>
              <div className="seg-toggle" role="group" aria-label="Nhóm lưu mẫu">
                <button
                  type="button"
                  className={pubKind === "template" ? "is-active" : ""}
                  onClick={() => setPubKind("template")}
                >
                  Giao diện mẫu
                </button>
                <button
                  type="button"
                  className={pubKind === "wireframe" ? "is-active" : ""}
                  onClick={() => setPubKind("wireframe")}
                >
                  Khung sườn mẫu
                </button>
              </div>
            </div>
            <label className="field-block">
              <span>Tên mẫu *</span>
              <input
                required
                maxLength={120}
                value={pubName}
                onChange={(e) => setPubName(e.target.value)}
              />
            </label>
            <label className="field-block">
              <span>Chủ đề</span>
              <select
                value={pubTopicId}
                onChange={(e) => setPubTopicId(e.target.value)}
              >
                {TOPICS.map((tp) => (
                  <option key={tp.id} value={tp.id}>
                    {tp.rank}. {tp.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="creator-grid-3">
              <label className="field-block">
                <span>Phong cách</span>
                <select
                  value={pubStyle}
                  onChange={(e) => setPubStyle(e.target.value)}
                >
                  {FILTER_FACETS.style.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field-block">
                <span>Tông màu</span>
                <select
                  value={pubColor}
                  onChange={(e) => setPubColor(e.target.value)}
                >
                  {FILTER_FACETS.color.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field-block">
                <span>Bố cục</span>
                <select
                  value={pubLayout}
                  onChange={(e) => setPubLayout(e.target.value)}
                >
                  {FILTER_FACETS.layout.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="field-block">
              <span>Nhãn (phân cách bằng dấu phẩy)</span>
              <input
                maxLength={160}
                placeholder="Hero, Dịch vụ, Liên hệ"
                value={pubTags}
                onChange={(e) => setPubTags(e.target.value)}
              />
            </label>
            <div className="modal-foot">
              <button
                type="button"
                className="btn-outline"
                onClick={() => dialog("")}
              >
                Hủy
              </button>
              <button type="submit" className="btn-primary">
                Lưu vào kho mẫu
              </button>
            </div>
          </form>
        </Modal>
      )}
      {view === "preview" && (
        <Modal large close={() => dialog("")}>
          <div className="row toolbar">
            <strong>Xem trước</strong>
            {icon(Monitor, "Desktop", () => phone(false))}
            {icon(Smartphone, "Mobile", () => phone(true))}
          </div>
          <div className="viewport">{sheet(true)}</div>
          <div className="row foot">
            <button onClick={act(() => download(ref.current, b.name, i))}>
              Tải khối đã chọn
            </button>
            <button
              className="primary push"
              onClick={act(() => download(ref.current, p.name))}
            >
              <Download />
              Tải toàn trang
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
