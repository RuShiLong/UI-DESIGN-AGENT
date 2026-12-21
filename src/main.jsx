import React, { useState as state, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Heart,
  Plus,
  Search,
  ArrowUpRight,
  Sparkles,
  ChevronDown,
  X,
  Monitor,
  Smartphone,
  Check,
  Layers,
  Grid2X2,
  Trash2,
  LogOut,
  User,
  Paperclip,
  Folder,
  ArrowRight,
  SlidersHorizontal,
  LoaderCircle,
} from "lucide-react";
import "@fontsource-variable/manrope";
import { api, sample } from "./io";
import { templates, makeProject, suggest, uid, applySkin } from "./design";
import { Scene } from "./Page";
import Waves from "./Waves";
import Editor from "./Editor";
import "./style.css";
const examples = templates.map((t) => makeProject(t.id));
const modes = ["Tự động", "Dựng khung", "Dùng mẫu ngay"];
function Brand() {
  return (
    <button className="brandmark" onClick={() => location.reload()}>
      <svg width="34" height="33" viewBox="0 0 36 34" fill="currentColor">
        <path d="M2 31 13 5Q14 2 17 2H35L32 9H19L10 31Z" />
        <path d="M13 31 21 12H31L28 19H25L20 31Z" />
      </svg>
      Forma
    </button>
  );
}
export function Modal({ close, children, large = false }) {
  useEffect(() => {
    const esc = (e) => {
      if (e.key === "Escape") close?.();
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [close]);
  return (
    <div
      className="overlay"
      onMouseDown={(e) => e.target === e.currentTarget && close?.()}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={"modal " + (large ? "big" : "")}
      >
        {close && (
          <button aria-label="Đóng" className="x" onClick={close}>
            <X />
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
function Auth({ close, local }) {
  const [register, set] = state(false),
    [error, err] = state("");
  return (
    <Modal close={close}>
      <h2>{register ? "Tạo tài khoản" : "Đăng nhập"} Forma</h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await api("auth", {
              register,
              ...Object.fromEntries(new FormData(e.target)),
            });
            location.reload();
          } catch (x) {
            err(x.message);
          }
        }}
      >
        <input
          required
          name="name"
          placeholder="Tên đăng nhập"
          autoComplete="username"
        />
        <input
          required
          name="password"
          type="password"
          minLength={8}
          placeholder="Mật khẩu từ 8 ký tự"
        />
        {register && !local && (
          <input name="invite" required placeholder="Mã mời nhóm" />
        )}
        <p>{error}</p>
        <button className="primary">
          {register ? "Đăng ký" : "Đăng nhập"}
        </button>
      </form>
      <button className="quiet" onClick={() => set(!register)}>
        {register ? "Đã có tài khoản? Đăng nhập" : "Chưa có tài khoản? Đăng ký"}
      </button>
    </Modal>
  );
}
function App() {
  const [me, setMe] = state(),
    [items, setItems] = state([]),
    [prompt, setPrompt] = state(""),
    [files, setFiles] = state([]),
    [mode, setMode] = state(0),
    [menu, setMenu] = state(""),
    [tab, setTab] = state(0),
    [cat, setCat] = state("Tất cả"),
    [query, setQuery] = state(""),
    [search, setSearch] = state(false),
    [preview, show] = state(null),
    [mobile, phone] = state(false),
    [project, open] = state(),
    [toast, notify] = state(""),
    [busy, setBusy] = state(""),
    [auth, login] = state(false),
    [sort, order] = state(false),
    [covers, setCovers] = state({});
  const input = useRef(),
    timer = useRef();
  const msg = (s) => {
    notify(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => notify(""), 4600);
  };
  async function refresh() {
    const m = await api("me");
    setMe(m);
    if (m.user) setItems(await api("items"));
  }
  useEffect(() => {
    refresh().catch((x) => msg(x.message));
  }, []);
  useEffect(() => {
    let stop = false;
    if (tab)
      (async () => {
        for (const x of items
          .filter((v) => (tab === 1 ? v.kind === "project" : v.kind === "part"))
          .slice(0, 12)) {
          if (stop) return;
          if (covers[x.id]?.updated === x.updated) continue;
          const v = await api("items/" + x.id);
          if (!stop) setCovers((prev) => ({ ...prev, [v.id]: v }));
        }
      })().catch((x) => msg(x.message));
    return () => {
      stop = true;
    };
  }, [tab, items]);
  async function run(fn, label = "Đang xử lý…") {
    setBusy(label);
    try {
      await fn();
    } catch (x) {
      msg(x.message);
    } finally {
      setBusy("");
    }
  }
  const act = (fn, label) => () => run(fn, label);
  const save = async (p) => {
    const r = await api("items/" + p.id, p, "PUT");
    p.updated = r.updated;
    return p;
  };
  const remove = async (id) => {
    await api("items/" + id, null, "DELETE");
    await refresh();
  };
  const fav = (t) => items.find((x) => x.id === "fav-" + t.id);
  function heart(t) {
    return (
      <button
        className={"heart " + (fav(t) ? "on" : "")}
        aria-label={fav(t) ? "Bỏ lưu" : "Lưu mẫu"}
        onClick={act(async () => {
          if (fav(t)) await remove(fav(t).id);
          else {
            await save({
              kind: "saved",
              id: "fav-" + t.id,
              theme: t.id,
              name: t.name,
            });
            await refresh();
            msg("Đã lưu mẫu " + t.name);
          }
        })}
      >
        <Heart size={17} fill={fav(t) ? "currentColor" : "none"} />
      </button>
    );
  }
  async function agent(stage, prompt, context = "", images = []) {
    if (!me.model)
      throw Error("Chế độ cục bộ. Hãy cấu hình API trên máy chủ để dùng AI.");
    const result = await api("agent", { stage, prompt, context, images });
    if (!result.plan) throw Error("Agent chưa trả về dữ liệu hợp lệ.");
    setMe((old) => ({
      ...old,
      user: { ...old.user, spent: old.user.spent + result.cost },
    }));
    msg("Ước tính $" + result.cost.toFixed(4));
    return result.plan;
  }
  async function create(t, frame) {
    let s = prompt.trim();
    const pictures = files.filter((f) => !f.video).map((f) => f.frames[0]);
    const refs = files.flatMap((f) => f.frames);
    let plan;
    if (me.model && (s || refs.length))
      plan = await agent("frame", s || "Tùy chỉnh cho ảnh mẫu", t.name, refs);
    let p = makeProject(t.id, s, frame, plan, pictures);
    if (files.length) p.refs = refs;
    if (!frame && me.model && refs.length)
      p = applySkin(p, t.id, await agent("style", s, t.name, refs));
    await save(p);
    open(p);
    show(null);
    setFiles([]);
    setPrompt("");
    setMenu("");
    if (!me.model) msg("Dùng mẫu cục bộ · AI chưa kết nối");
  }
  function generate() {
    if (!prompt.trim() && !files.length) {
      input.current?.focus();
      msg("Nhập ý tưởng hoặc chọn mẫu bên dưới");
      return;
    }
    let i = suggest(prompt);
    if (mode === 2) {
      show(templates[Math.max(i, 0)]);
      return;
    }
    run(() => create(templates[Math.max(i, 0)], true), "Đang dựng khung…");
  }
  function browse(i) {
    setTab(i);
    setCat("Tất cả");
    setQuery("");
    setSearch(false);
    setMenu("");
    window.scrollTo(0, 0);
  }
  const isOpen = (k) => menu === k,
    toggle = (k) => setMenu(isOpen(k) ? "" : k);
  const user = me?.user;
  let list = tab
    ? items.filter((x) =>
        tab === 1 ? x.kind === "project" : x.kind !== "project",
      )
    : templates;
  list = list.filter(
    (x) =>
      (cat === "Tất cả" || cat === x.cat) &&
      x.name.toLowerCase().includes(query.toLowerCase()),
  );
  if (sort) list.sort((a, b) => a.name.localeCompare(b.name));
  const note = (
    <>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      {busy && (
        <div className="busy">
          <LoaderCircle className="spin" />
          {busy}
        </div>
      )}
    </>
  );
  if (!me) return <>{note}</>;
  if (auth || !user)
    return <Auth local={me.local} close={user ? () => login(false) : null} />;
  if (project)
    return (
      <>
        <Editor
          initial={project}
          {...{ agent, me, items, save, msg, run, refresh, Modal }}
          exit={async () => {
            await refresh();
            open(null);
            browse(1);
          }}
        />
        {note}
      </>
    );
  return (
    <div
      className="shell"
      onClick={(e) => {
        if (!e.target.closest(".drop")) setMenu("");
      }}
    >
      <header>
        <Brand />
        <nav>
          {["Khám phá", "Dự án", "Đã lưu"].map((s, i) => (
            <button
              className={tab === i ? "current" : ""}
              onClick={() => browse(i)}
              key={i}
            >
              {s}
            </button>
          ))}
        </nav>
        <div className="actions">
          <button
            className="new"
            onClick={() => {
              browse(0);
              setPrompt("");
              setFiles([]);
              setTimeout(() => input.current?.focus(), 40);
            }}
          >
            <Plus />
            Dự án mới
          </button>
          <div className="drop">
            <button
              className="avatar"
              title="Tài khoản"
              onClick={() => toggle("user")}
            >
              {user.name.startsWith("Khách") ? "K" : user.name[0].toUpperCase()}
            </button>
            {isOpen("user") && (
              <div className="pop user">
                <b>{user.name}</b>
                <p>
                  {me.model
                    ? me.model +
                      " · $" +
                      user.spent.toFixed(4) +
                      " / $" +
                      me.limit
                    : "Chế độ cục bộ · Chưa bật API"}
                </p>
                {user.name.startsWith("Khách") ? (
                  <>
                    <p>
                      Đăng ký để giữ dự án sau khi phiên khách hết hạn (7 ngày).
                    </p>
                    <button onClick={() => login(true)}>
                      <User /> Đăng nhập / Đăng ký
                    </button>
                  </>
                ) : (
                  <button
                    onClick={act(async () => {
                      await api("session", null, "DELETE");
                      location.reload();
                    })}
                  >
                    <LogOut /> Đăng xuất
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>
      {!tab && (
        <div className="hero">
          <Waves />
          <div className="intro">
            <div className="eyebrow">
              <Sparkles /> AI DESIGN STUDIO
            </div>
            <h1>
              Bạn muốn tạo <em>website</em> gì?
            </h1>
            <p>Mô tả ý tưởng hoặc chọn một mẫu có sẵn để bắt đầu.</p>
            <div className="composer">
              <textarea
                ref={input}
                maxLength={1400}
                aria-label="Ý tưởng website"
                placeholder="Ví dụ: Website giới thiệu sản phẩm với hiệu ứng cuộn mượt mà..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing
                  ) {
                    e.preventDefault();
                    generate();
                  }
                }}
              />
              {files.length > 0 && (
                <div className="row">
                  {files.map((f, i) => (
                    <button
                      key={i}
                      onClick={() => setFiles(files.filter((x) => x !== f))}
                    >
                      <img width="30" src={f.frames[0]} />
                      {f.video ? "Video" : "Ảnh"}
                      <X />
                    </button>
                  ))}
                </div>
              )}
              <div className="row">
                <label className="attach" title="Đính kèm ảnh hoặc video">
                  <Paperclip />
                  <input
                    hidden
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    onChange={(e) => {
                      const a = [...e.target.files];
                      e.target.value = "";
                      run(async () => {
                        const all = [
                          ...files,
                          ...(await Promise.all(a.slice(0, 3).map(sample))),
                        ];
                        if (
                          all.flatMap((x) => x.frames).length > 6 ||
                          all.length > 3
                        )
                          throw Error("Tối đa 2 ảnh và 1 video hoặc 3 ảnh");
                        setFiles(all);
                      });
                    }}
                  />
                </label>
                <div className="drop">
                  <button className="quiet mode" onClick={() => toggle("mode")}>
                    <Layers />
                    {modes[mode]}
                    <ChevronDown />
                  </button>
                  {isOpen("mode") && (
                    <div className="pop">
                      {modes.map((s, i) => (
                        <button
                          key={s}
                          onClick={() => {
                            setMode(i);
                            setMenu("");
                          }}
                        >
                          {s}
                          {mode === i && <Check />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button className="primary push" onClick={generate}>
                  Tạo website <ArrowUpRight />
                </button>
              </div>
            </div>
            {files.length > 0 && (
              <small>
                {me.model
                  ? "Ảnh và 4 khung hình mỗi video sẽ được gửi tới " +
                    me.model +
                    " khi tạo."
                  : "Chế độ cục bộ lưu ảnh và 4 khung hình video, chưa phân tích AI."}
              </small>
            )}
          </div>
        </div>
      )}
      <main className={tab ? "library" : ""}>
        <div className="row galleryHead">
          <h2>{["Khám phá mẫu", "Dự án của tôi", "Đã lưu"][tab]}</h2>
          <div className="row push">
            {search && (
              <input
                autoFocus
                aria-label="Tìm kiếm"
                placeholder="Tìm theo tên..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            )}
            <button
              title="Tìm kiếm"
              onClick={() => {
                setSearch(!search);
                setQuery("");
              }}
            >
              {search ? <X /> : <Search />}
            </button>
            <div className="drop">
              <button className="sort" onClick={() => toggle("sort")}>
                <SlidersHorizontal />
                {sort ? "Tên A–Z" : tab ? "Gần đây" : "Nổi bật"}
                <ChevronDown />
              </button>
              {isOpen("sort") && (
                <div className="pop right">
                  {[tab ? "Gần đây" : "Nổi bật", "Tên A–Z"].map((v, i) => (
                    <button
                      key={v}
                      onClick={() => {
                        order(!!i);
                        setMenu("");
                      }}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        {!tab && (
          <div className="filters">
            {[
              "Tất cả",
              "Sản phẩm",
              "Portfolio",
              "Nội thất",
              "Du lịch",
              "Thời trang",
              "Ẩm thực",
            ].map((s) => (
              <button
                key={s}
                className={cat === s ? "active" : ""}
                onClick={() => setCat(s)}
              >
                {s === "Tất cả" && <Grid2X2 />}
                {s}
              </button>
            ))}
          </div>
        )}
        <div className="cards">
          {list.map((item) => {
            const t = tab ? templates[item.theme] : item,
              isSaved = item.kind === "saved",
              isData = tab && !isSaved;
            const click = isData
              ? act(async () => {
                  let p = await api("items/" + item.id);
                  if (item.kind === "part")
                    p = await save({ ...p, id: uid(), kind: "project" });
                  open(p);
                })
              : () => {
                  phone(false);
                  show(t);
                };
            return (
              <article key={item.id}>
                <button
                  className="thumb"
                  onClick={click}
                  aria-label={"Mở " + item.name}
                >
                  <div className="site">
                    <Scene
                      wide
                      frame={covers[item.id]?.frame}
                      b={covers[item.id]?.blocks[0] || examples[t.id].blocks[0]}
                    />
                  </div>
                  <span className="peek">
                    Xem {isData ? "dự án" : "mẫu"} <ArrowUpRight />
                  </span>
                </button>
                <div className="row meta">
                  <button onClick={click}>{item.name}</button>
                  <small>
                    {isData
                      ? item.kind === "part"
                        ? "Khối"
                        : new Date(item.updated).toLocaleDateString("vi-VN")
                      : t.cat}
                  </small>
                  {isData ? (
                    <button
                      className="push"
                      title="Xóa"
                      onClick={act(async () => {
                        if (confirm("Xóa " + item.name + "?"))
                          await remove(item.id);
                      })}
                    >
                      <Trash2 />
                    </button>
                  ) : (
                    heart(t)
                  )}
                </div>
              </article>
            );
          })}
        </div>
        {!list.length && (
          <div className="empty">
            <Folder size={40} />
            <p>
              {query
                ? "Không tìm thấy kết quả"
                : tab === 1
                  ? "Bạn chưa tạo dự án nào."
                  : "Chưa có mẫu hoặc khối đã lưu."}
            </p>
            <button className="primary" onClick={() => browse(0)}>
              Khám phá mẫu
            </button>
          </div>
        )}
      </main>
      {preview && (
        <Modal large close={() => show(null)}>
          <div className="row toolbar">
            <h2>{preview.name}</h2>
            {heart(preview)}
            <button title="Xem trên máy tính" onClick={() => phone(false)}>
              <Monitor />
            </button>
            <button title="Xem điện thoại" onClick={() => phone(true)}>
              <Smartphone />
            </button>
          </div>
          <div className="viewport">
            <div
              className="site play"
              style={{ maxWidth: mobile ? 380 : undefined }}
              key={String(mobile)}
            >
              {examples[preview.id].blocks.map((b, i) => (
                <Scene key={b.id} b={b} idx={i} />
              ))}
            </div>
          </div>
          <div className="row foot">
            <button onClick={act(() => create(preview, true))}>
              Chỉ lấy khung
            </button>
            <button
              className="primary push"
              onClick={act(() => create(preview, false), "Đang tạo website…")}
            >
              Dùng mẫu này <ArrowRight />
            </button>
          </div>
        </Modal>
      )}
      {note}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
