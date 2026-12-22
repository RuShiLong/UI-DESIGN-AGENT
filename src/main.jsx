import React, { useState as state, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Heart,
  X,
  Monitor,
  Smartphone,
  LogOut,
  User,
  ArrowRight,
  LoaderCircle,
  Compass,
  LayoutTemplate,
  Sparkles,
  FolderOpen,
  Bookmark,
  Search,
} from "lucide-react";
import "@fontsource-variable/manrope";
import { api } from "./io";
import {
  templates,
  makeProject,
  makeWireframeProject,
  suggest,
  uid,
  applySkin,
} from "./design";
import {
  getTemplateMeta,
  getWireframeMeta,
  WIREFRAME_BLUEPRINTS,
  EFFECT_LABELS,
} from "./catalog";
import { Scene } from "./Page";
import Editor from "./Editor";
import HomeView from "./components/HomeView";
import DesignsView from "./components/DesignsView";
import EffectsView from "./components/EffectsView";
import { ProjectsView, SavedView } from "./components/ProjectsAndSavedView";
import "./style.css";

const examples = templates.map((t) => makeProject(t.id));
const wireframeExamples = Object.fromEntries(
  WIREFRAME_BLUEPRINTS.map((wf) => [wf.id, makeWireframeProject(wf)]),
);

const VALID_PAGES = ["home", "designs", "effects", "projects", "saved"];

function pageFromHash() {
  const h = location.hash.replace(/^#\/?/, "").toLowerCase();
  if (h === "explore") return "home";
  return VALID_PAGES.includes(h) ? h : "home";
}

function Brand({ onClick }) {
  return (
    <button
      type="button"
      className="brandmark"
      onClick={onClick}
      aria-label="Forma — Về trang chính"
    >
      <svg
        width="22"
        height="21"
        viewBox="0 0 36 34"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M2 31 13 5Q14 2 17 2H35L32 9H19L10 31Z" />
        <path d="M13 31 21 12H31L28 19H25L20 31Z" />
      </svg>
      <span>Forma</span>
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
          <button type="button" aria-label="Đóng" className="x" onClick={close}>
            <X size={18} />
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
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="btn-primary full-btn">
          {register ? "Đăng ký" : "Đăng nhập"}
        </button>
      </form>
      <button
        type="button"
        className="text-btn auth-toggle"
        onClick={() => set(!register)}
      >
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
    [page, setPage] = state(pageFromHash),
    [searchQuery, setSearchQuery] = state(""),
    [menu, setMenu] = state(""),
    [preview, setPreview] = state(null), // { template, mode: "design" | "wire" }
    [previewMobile, setPreviewMobile] = state(false),
    [wirePickerOpen, setWirePickerOpen] = state(false),
    [effectsTarget, setEffectsTarget] = state({ compId: "", fromSaved: false }),
    [project, open] = state(),
    [toast, notify] = state(""),
    [busy, setBusy] = state(""),
    [auth, login] = state(false),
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
    const onHash = () => setPage(pageFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    let stop = false;
    if (page === "projects" || page === "saved") {
      (async () => {
        const toLoad = items
          .filter((v) =>
            page === "projects" ? v.kind === "project" : v.kind === "part",
          )
          .slice(0, 24);
        for (const x of toLoad) {
          if (stop) return;
          if (covers[x.id]?.updated === x.updated) continue;
          const v = await api("items/" + x.id);
          if (!stop) setCovers((prev) => ({ ...prev, [v.id]: v }));
        }
      })().catch((x) => msg(x.message));
    }
    return () => {
      stop = true;
    };
  }, [page, items]);

  function go(nextPage) {
    const normalized = nextPage === "explore" ? "home" : nextPage;
    setPage(normalized);
    setSearchQuery("");
    setMenu("");
    if (location.hash !== "#" + normalized) {
      history.pushState(null, "", "#" + normalized);
    }
    window.scrollTo(0, 0);
  }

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

  const isSavedItem = (id) => items.some((x) => x.id === id);
  const isSavedTemplate = (tid, kind = "website") =>
    isSavedItem((kind === "frame" ? "frame-" : "fav-") + tid);

  async function toggleSaveItem({ id, name, theme = 0, ...extra }) {
    await run(async () => {
      if (isSavedItem(id)) {
        await remove(id);
        msg("Đã bỏ lưu " + name);
      } else {
        await save({
          kind: "saved",
          id,
          theme,
          name,
          ...extra,
        });
        await refresh();
        msg("Đã lưu " + name);
      }
    }, "Đang cập nhật kho đã lưu…");
  }

  function toggleSaveTemplate(t, type = "website") {
    const id = (type === "frame" ? "frame-" : "fav-") + t.id;
    const label = type === "frame" ? `Khung ${t.name}` : t.name;
    toggleSaveItem({
      id,
      name: label,
      theme: t.id,
      savedType: type,
    });
  }

  async function agent(stage, promptText, context = "", images = []) {
    if (!me.model)
      throw Error("Chế độ cục bộ. Hãy cấu hình API trên máy chủ để dùng AI.");
    const result = await api("agent", {
      stage,
      prompt: promptText,
      context,
      images,
    });
    if (result.accounted) {
      setMe((old) => ({
        ...old,
        user: { ...old.user, tokens: old.user.tokens + result.accounted },
      }));
      if (!result.plan) throw Error("NHUB chưa trả về JSON hợp lệ.");
      msg(result.tokens ? result.tokens + " token" : "NHUB chưa báo số token");
      return result.plan;
    }
    if (!result.plan) throw Error("Agent chưa trả về dữ liệu hợp lệ.");
    setMe((old) => ({
      ...old,
      user: { ...old.user, spent: old.user.spent + result.cost },
    }));
    msg("Ước tính $" + result.cost.toFixed(4));
    return result.plan;
  }

  async function create(t, frame) {
    const s = prompt.trim();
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
    await refresh();
    open(p);
    setPreview(null);
    setWirePickerOpen(false);
    setFiles([]);
    setPrompt("");
    setMenu("");
    if (!me.model) {
      msg(
        frame
          ? "Đã dựng khung cục bộ · AI chưa kết nối"
          : "Dùng mẫu cục bộ · AI chưa kết nối",
      );
    }
  }

  async function createFromBlueprint(wf) {
    const s = prompt.trim();
    const pictures = files.filter((f) => !f.video).map((f) => f.frames[0]);
    const refs = files.flatMap((f) => f.frames);
    let plan;
    if (me.model && (s || refs.length))
      plan = await agent("frame", s || "Tùy chỉnh khung " + wf.name, wf.name, refs);
    const p = makeWireframeProject(wf, s, plan, pictures);
    if (files.length) p.refs = refs;
    await save(p);
    await refresh();
    open(p);
    setPreview(null);
    setWirePickerOpen(false);
    setFiles([]);
    setPrompt("");
    setMenu("");
    if (!me.model) {
      msg("Đã mở khung sườn cục bộ · AI chưa kết nối");
    }
  }

  function handleWireframeStart() {
    if (prompt.trim() || files.length > 0) {
      const idx = Math.max(suggest(prompt), 1);
      run(() => create(templates[idx], true), "Đang dựng khung trắng đen…");
      return;
    }
    setWirePickerOpen(true);
  }

  function handleQuickStart() {
    if (prompt.trim() || files.length > 0) {
      const idx = Math.max(suggest(prompt), 1);
      openPreviewModal(templates[idx], "design");
      return;
    }
    document
      .getElementById("template-gallery")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openPreviewModal(t, mode = "design") {
    setPreviewMobile(false);
    setPreview({ kind: "template", template: getTemplateMeta(t), mode });
  }

  function openBlueprintModal(wf) {
    setPreviewMobile(false);
    setPreview({ kind: "blueprint", blueprint: getWireframeMeta(wf) });
  }

  const note = (
    <>
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
      {busy && (
        <div className="busy" role="alert" aria-busy="true">
          <LoaderCircle className="spin" size={20} />
          <span>{busy}</span>
        </div>
      )}
    </>
  );

  if (!me) return <>{note}</>;
  if (auth || !me.user)
    return <Auth local={me.local} close={me.user ? () => login(false) : null} />;

  if (project)
    return (
      <>
        <Editor
          initial={project}
          {...{ agent, me, items, save, msg, run, refresh, Modal }}
          exit={async () => {
            await refresh();
            open(null);
            go("projects");
          }}
        />
        {note}
      </>
    );

  const user = me.user;
  const navItems = [
    { id: "home", label: "Khám phá", mobileLabel: "Khám phá", Icon: Compass },
    {
      id: "designs",
      label: "Thiết kế website",
      mobileLabel: "Thiết kế",
      Icon: LayoutTemplate,
    },
    {
      id: "effects",
      label: "Hiệu ứng website",
      mobileLabel: "Hiệu ứng",
      Icon: Sparkles,
    },
    {
      id: "projects",
      label: "Dự án của tôi",
      mobileLabel: "Dự án",
      Icon: FolderOpen,
    },
    { id: "saved", label: "Đã lưu", mobileLabel: "Đã lưu", Icon: Bookmark },
  ];

  const searchPlaceholder =
    page === "designs"
      ? "Tìm giao diện hoặc khung sườn…"
      : page === "effects"
        ? "Tìm hiệu ứng website…"
        : page === "projects"
          ? "Tìm dự án…"
          : page === "saved"
            ? "Tìm mục đã lưu…"
            : "Tìm mẫu website…";

  return (
    <div
      className="shell"
      onClick={(e) => {
        if (!e.target.closest(".drop")) setMenu("");
      }}
    >
      <header className="app-header">
        <div className="header-inner">
          <div className="header-left">
            <Brand onClick={() => go("home")} />
            <div className="header-search">
              <Search size={14} aria-hidden="true" />
              <input
                type="search"
                aria-label={searchPlaceholder}
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="clear-inline"
                  aria-label="Xóa từ khóa tìm kiếm"
                  onClick={() => setSearchQuery("")}
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          <div className="header-right">
            <nav className="desktop-nav" aria-label="Điều hướng chính">
              {navItems.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  className={page === id ? "current" : ""}
                  aria-current={page === id ? "page" : undefined}
                  onClick={() => go(id)}
                >
                  {label}
                </button>
              ))}
            </nav>

            <div className="drop">
              <button
                type="button"
                className="account-pill"
                title={"Tài khoản: " + user.name}
                aria-label="Mở menu tài khoản"
                aria-expanded={menu === "user"}
                onClick={(e) => {
                  e.stopPropagation();
                  setMenu(menu === "user" ? "" : "user");
                }}
              >
                <span className="account-dot">
                  {user.name.startsWith("Khách")
                    ? "K"
                    : user.name[0].toUpperCase()}
                </span>
                <span className="account-label">
                  {user.name.startsWith("Khách") ? "Đăng nhập" : user.name}
                </span>
              </button>
              {menu === "user" && (
                <div className="pop user" role="menu">
                  <b>{user.name}</b>
                  <p className="quota-line">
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
                          user.spent.toFixed(4) +
                          " / $" +
                          me.limit
                      : "Chế độ cục bộ · Chưa bật API"}
                  </p>
                  {user.name.startsWith("Khách") ? (
                    <>
                      <p>
                        Đăng ký để giữ dự án sau khi phiên khách hết hạn (7
                        ngày).
                      </p>
                      <button
                        type="button"
                        className="btn-outline full-btn"
                        onClick={() => {
                          setMenu("");
                          login(true);
                        }}
                      >
                        <User size={15} /> Đăng nhập / Đăng ký
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn-outline full-btn"
                      onClick={act(async () => {
                        await api("session", null, "DELETE");
                        location.reload();
                      })}
                    >
                      <LogOut size={15} /> Đăng xuất
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="app-main">
        {page === "home" && (
          <HomeView
            prompt={prompt}
            setPrompt={setPrompt}
            files={files}
            setFiles={setFiles}
            query={searchQuery}
            setQuery={setSearchQuery}
            me={me}
            run={run}
            examples={examples}
            isSavedTemplate={isSavedTemplate}
            onToggleSaveTemplate={toggleSaveTemplate}
            onOpenPreview={openPreviewModal}
            onQuickStart={handleQuickStart}
            onWireframeStart={handleWireframeStart}
            inputRef={input}
          />
        )}

        {page === "designs" && (
          <DesignsView
            prompt={prompt}
            files={files}
            onClearBrief={() => {
              setPrompt("");
              setFiles([]);
            }}
            query={searchQuery}
            setQuery={setSearchQuery}
            examples={examples}
            wireframeExamples={wireframeExamples}
            isSavedTemplate={isSavedTemplate}
            isSavedItem={isSavedItem}
            onToggleSaveTemplate={toggleSaveTemplate}
            onToggleSaveItem={toggleSaveItem}
            onOpenPreview={openPreviewModal}
            onOpenBlueprint={openBlueprintModal}
            onUseBlueprint={(wf) =>
              run(
                () => createFromBlueprint(wf),
                "Đang mở khung sườn " + wf.name + "…",
              )
            }
            onStartWireframe={handleWireframeStart}
          />
        )}

        {page === "effects" && (
          <EffectsView
            items={items}
            query={searchQuery}
            setQuery={setSearchQuery}
            save={save}
            run={run}
            msg={msg}
            refresh={refresh}
            Modal={Modal}
            isSavedItem={isSavedItem}
            onToggleSaveItem={toggleSaveItem}
            onOpenProject={(proj) => open(proj)}
            onGoExplore={() => go("home")}
            initialCompId={effectsTarget.compId}
            focusCategory={effectsTarget.fromSaved}
          />
        )}

        {page === "projects" && (
          <ProjectsView
            items={items}
            covers={covers}
            examples={examples}
            query={searchQuery}
            setQuery={setSearchQuery}
            Modal={Modal}
            onCreateNew={() => {
              go("home");
              setTimeout(() => input.current?.focus(), 60);
            }}
            onOpenProject={(item) =>
              run(async () => {
                const p = await api("items/" + item.id);
                open(p);
              }, "Đang mở dự án…")
            }
            onRenameProject={(item, newName) =>
              run(async () => {
                const full = await api("items/" + item.id);
                await save({ ...full, name: newName });
                await refresh();
                msg("Đã đổi tên dự án thành " + newName);
              }, "Đang lưu tên mới…")
            }
            onDuplicateProject={(item) =>
              run(async () => {
                const full = await api("items/" + item.id);
                const copy = {
                  ...structuredClone(full),
                  id: uid(),
                  name: full.name + " (bản sao)",
                };
                delete copy.updated;
                await save(copy);
                await refresh();
                msg("Đã nhân bản dự án " + full.name);
              }, "Đang nhân bản dự án…")
            }
            onDeleteProject={(id) =>
              run(async () => {
                await remove(id);
                msg("Đã xóa dự án");
              }, "Đang xóa dự án…")
            }
          />
        )}

        {page === "saved" && (
          <SavedView
            items={items}
            covers={covers}
            examples={examples}
            wireframeExamples={wireframeExamples}
            query={searchQuery}
            setQuery={setSearchQuery}
            onOpenTemplate={(tpl, mode) => openPreviewModal(tpl, mode)}
            onOpenBlueprint={(wf) => openBlueprintModal(wf)}
            onOpenPart={(item) =>
              run(async () => {
                const full = await api("items/" + item.id);
                const created = await save({
                  ...full,
                  id: uid(),
                  kind: "project",
                });
                await refresh();
                open(created);
              }, "Đang mở khối giao diện…")
            }
            onOpenComponent={(compId) => {
              setEffectsTarget({ compId, fromSaved: true });
              go("effects");
            }}
            onRemoveSaved={(id) =>
              run(async () => {
                await remove(id);
                msg("Đã xóa khỏi mục đã lưu");
              })
            }
            onGoExplore={() => go("designs")}
            onGoEffects={() => go("effects")}
          />
        )}
      </main>

      <nav className="mobile-bottom-nav" aria-label="Điều hướng di động">
        {navItems.map(({ id, mobileLabel, Icon }) => (
          <button
            key={id}
            type="button"
            className={page === id ? "current" : ""}
            aria-current={page === id ? "page" : undefined}
            onClick={() => go(id)}
          >
            <Icon size={18} />
            <span>{mobileLabel}</span>
          </button>
        ))}
      </nav>

      {preview && preview.kind === "blueprint" && (
        <Modal large close={() => setPreview(null)}>
          <div className="preview-modal">
            <div className="preview-modal-bar">
              <div className="preview-title-group">
                <h2>{preview.blueprint.name}</h2>
                <div className="preview-tags">
                  <span className="meta-pill">
                    {preview.blueprint.topic.shortLabel}
                  </span>
                  <span className="meta-pill">
                    {preview.blueprint.blockCount} khối khung trắng đen
                  </span>
                  {preview.blueprint.tags.map((tg) => (
                    <span className="meta-pill" key={tg}>
                      {tg}
                    </span>
                  ))}
                </div>
              </div>

              <div className="preview-controls">
                <div
                  className="device-toggle"
                  role="group"
                  aria-label="Thiết bị xem"
                >
                  <button
                    type="button"
                    className={!previewMobile ? "is-active" : ""}
                    title="Xem trên máy tính"
                    aria-label="Xem trên máy tính"
                    onClick={() => setPreviewMobile(false)}
                  >
                    <Monitor size={16} />
                  </button>
                  <button
                    type="button"
                    className={previewMobile ? "is-active" : ""}
                    title="Xem điện thoại"
                    aria-label="Xem điện thoại"
                    onClick={() => setPreviewMobile(true)}
                  >
                    <Smartphone size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  className={
                    "icon-heart " +
                    (isSavedItem(preview.blueprint.id) ? "is-saved" : "")
                  }
                  title="Lưu khung sườn"
                  aria-label="Lưu khung sườn"
                  onClick={() =>
                    toggleSaveItem({
                      id: preview.blueprint.id,
                      name: preview.blueprint.name,
                      theme: preview.blueprint.defaultTemplate,
                      savedType: "frame",
                      blueprintId: preview.blueprint.id,
                    })
                  }
                >
                  <Heart
                    size={17}
                    fill={
                      isSavedItem(preview.blueprint.id) ? "currentColor" : "none"
                    }
                  />
                </button>
              </div>
            </div>

            <div className="viewport">
              <div
                className="site play"
                style={{ maxWidth: previewMobile ? 380 : undefined }}
                key={`${preview.blueprint.id}-${previewMobile}`}
              >
                {wireframeExamples[preview.blueprint.id].blocks.map((b, i) => (
                  <Scene key={b.id} b={b} idx={i} frame />
                ))}
              </div>
            </div>

            <div className="preview-modal-foot">
              <button
                type="button"
                className="btn-outline"
                onClick={() => setPreview(null)}
              >
                Đóng
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={act(
                  () => createFromBlueprint(preview.blueprint),
                  "Đang mở khung sườn…",
                )}
              >
                Lấy khung này <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </Modal>
      )}

      {preview && preview.kind !== "blueprint" && (
        <Modal large close={() => setPreview(null)}>
          <div className="preview-modal">
            <div className="preview-modal-bar">
              <div className="preview-title-group">
                <h2>{preview.template.name}</h2>
                <div className="preview-tags">
                  <span className="meta-pill">
                    {preview.template.topic.shortLabel}
                  </span>
                  <span className="meta-pill">{preview.template.styleTag}</span>
                  <span className="meta-pill">
                    Chuyển động:{" "}
                    {EFFECT_LABELS[preview.template.effect] ||
                      preview.template.effect}
                  </span>
                </div>
              </div>

              <div className="preview-controls">
                <div
                  className="seg-toggle"
                  role="group"
                  aria-label="Chế độ xem mẫu"
                >
                  <button
                    type="button"
                    className={preview.mode === "wire" ? "is-active" : ""}
                    onClick={() =>
                      setPreview((prev) => ({ ...prev, mode: "wire" }))
                    }
                  >
                    Khung sườn
                  </button>
                  <button
                    type="button"
                    className={preview.mode === "design" ? "is-active" : ""}
                    onClick={() =>
                      setPreview((prev) => ({ ...prev, mode: "design" }))
                    }
                  >
                    Giao diện
                  </button>
                </div>

                <div
                  className="device-toggle"
                  role="group"
                  aria-label="Thiết bị xem"
                >
                  <button
                    type="button"
                    className={!previewMobile ? "is-active" : ""}
                    title="Xem trên máy tính"
                    aria-label="Xem trên máy tính"
                    onClick={() => setPreviewMobile(false)}
                  >
                    <Monitor size={16} />
                  </button>
                  <button
                    type="button"
                    className={previewMobile ? "is-active" : ""}
                    title="Xem điện thoại"
                    aria-label="Xem điện thoại"
                    onClick={() => setPreviewMobile(true)}
                  >
                    <Smartphone size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  className={
                    "icon-heart " +
                    (isSavedTemplate(
                      preview.template.id,
                      preview.mode === "wire" ? "frame" : "website",
                    )
                      ? "is-saved"
                      : "")
                  }
                  title={
                    preview.mode === "wire"
                      ? "Lưu khung sườn"
                      : "Lưu mẫu website"
                  }
                  aria-label={
                    preview.mode === "wire" ? "Lưu khung sườn" : "Lưu mẫu"
                  }
                  onClick={() =>
                    toggleSaveTemplate(
                      preview.template,
                      preview.mode === "wire" ? "frame" : "website",
                    )
                  }
                >
                  <Heart
                    size={17}
                    fill={
                      isSavedTemplate(
                        preview.template.id,
                        preview.mode === "wire" ? "frame" : "website",
                      )
                        ? "currentColor"
                        : "none"
                    }
                  />
                </button>
              </div>
            </div>

            <div className="viewport">
              <div
                className="site play"
                style={{ maxWidth: previewMobile ? 380 : undefined }}
                key={`${preview.template.id}-${preview.mode}-${previewMobile}`}
              >
                {examples[preview.template.id].blocks.map((b, i) => (
                  <Scene
                    key={b.id}
                    b={b}
                    idx={i}
                    frame={preview.mode === "wire"}
                  />
                ))}
              </div>
            </div>

            <div className="preview-modal-foot">
              <button
                type="button"
                className="btn-outline"
                onClick={act(
                  () => create(preview.template, true),
                  "Đang dựng khung trắng đen…",
                )}
              >
                Lấy khung
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={act(
                  () => create(preview.template, false),
                  "Đang tạo website từ mẫu…",
                )}
              >
                Dùng mẫu này <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </Modal>
      )}

      {wirePickerOpen && (
        <Modal large close={() => setWirePickerOpen(false)}>
          <div className="wire-picker-modal">
            <h2>Chọn khung trắng đen để bắt đầu</h2>
            <p>
              Chọn một bố cục khung có sẵn để chỉnh sửa trắng đen trước, rồi mới
              áp dụng màu sắc, phông chữ và hình ảnh.
            </p>
            <div className="wire-picker-grid">
              {[1, 0, 2, 3, 7, 6].map((id) => {
                const t = getTemplateMeta(templates[id]);
                return (
                  <button
                    key={t.id}
                    type="button"
                    className="wire-picker-card"
                    onClick={act(
                      () => create(t, true),
                      "Đang dựng khung trắng đen…",
                    )}
                  >
                    <div className="wire-picker-thumb">
                      <div className="site">
                        <Scene wide frame b={examples[t.id].blocks[0]} />
                      </div>
                    </div>
                    <div className="wire-picker-info">
                      <strong>{t.name}</strong>
                      <span>{t.topic.shortLabel}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </Modal>
      )}

      {note}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
