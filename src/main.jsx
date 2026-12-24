import React, { useState as state, useEffect, useRef, useMemo } from "react";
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
  Copy,
  Download,
  ExternalLink,
  Pencil,
  Trash2,
  Plus,
} from "lucide-react";
import "@fontsource-variable/manrope";
import { api } from "./io";
import { portfolioIntent } from "./portfolioIntent";
import PortfolioEditor, { portfolioProject } from "./PortfolioEditor";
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
  getEffectMeta,
  WIREFRAME_BLUEPRINTS,
  COMPONENT_EFFECTS,
  EFFECT_LABELS,
} from "./catalog";
import { Scene, downloadHtmlTemplate } from "./Page";
import Editor from "./Editor";
import HomeView from "./components/HomeView";
import DesignsView from "./components/DesignsView";
import EffectsView from "./components/EffectsView";
import { ProjectsView, SavedView } from "./components/ProjectsAndSavedView";
import TemplateCreatorModal, {
  HtmlPreviewFrame,
} from "./components/TemplateCreatorModal";
import EffectCreatorModal from "./components/EffectCreatorModal";
import "./style.css";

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
    [preview, setPreview] = state(null), // { kind: "template"|"blueprint", item, mode }
    [previewMobile, setPreviewMobile] = state(false),
    [wirePickerOpen, setWirePickerOpen] = state(false),
    [creatorModal, setCreatorModal] = state(null), // { defaultKind, editingItem }
    [effectModal, setEffectModal] = state(null), // { defaultCategory, editingItem }
    [deleteCatalogTarget, setDeleteCatalogTarget] = state(null),
    [effectsTarget, setEffectsTarget] = state({ compId: "", fromSaved: false }),
    [project, open] = state(),
    [toast, notify] = state(""),
    [busy, setBusy] = state(""),
    [auth, login] = state(false),
    [covers, setCovers] = state({}),
    [catalogDocs, setCatalogDocs] = state({});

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

  // Tải đầy đủ nội dung (blocks / html / effect) cho toàn bộ mẫu, khung sườn & hiệu ứng người dùng lưu trong CSDL
  useEffect(() => {
    let stop = false;
    const catalogRows = items.filter(
      (v) =>
        v.kind === "template" ||
        v.kind === "wireframe" ||
        v.kind === "effect",
    );
    if (!catalogRows.length) return;
    (async () => {
      for (const row of catalogRows) {
        if (stop) return;
        if (catalogDocs[row.id]?.updated === row.updated) continue;
        const full = await api("items/" + row.id);
        if (!stop) setCatalogDocs((prev) => ({ ...prev, [full.id]: full }));
      }
    })().catch((x) => msg(x.message));
    return () => {
      stop = true;
    };
  }, [items]);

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

  // Hợp nhất mẫu từ CSDL (SQL Server / SQLite) + mẫu tĩnh trong src/userTemplates.js
  const allTemplates = useMemo(() => {
    const fromDb = items
      .filter((x) => x.kind === "template")
      .map((row) => catalogDocs[row.id])
      .filter(Boolean)
      .map((doc) => getTemplateMeta({ ...doc, kind: "template", source: "user" }));
    const fromRepo = templates.map((t) =>
      getTemplateMeta({ ...t, kind: "template", source: "repo" }),
    );
    return [...fromDb, ...fromRepo].filter(Boolean);
  }, [items, catalogDocs]);

  const allWireframes = useMemo(() => {
    const fromDb = items
      .filter((x) => x.kind === "wireframe")
      .map((row) => catalogDocs[row.id])
      .filter(Boolean)
      .map((doc) =>
        getWireframeMeta({ ...doc, kind: "wireframe", source: "user" }),
      );
    const fromRepo = WIREFRAME_BLUEPRINTS.map((w) =>
      getWireframeMeta({ ...w, kind: "wireframe", source: "repo" }),
    );
    return [...fromDb, ...fromRepo].filter(Boolean);
  }, [items, catalogDocs]);

  const allEffects = useMemo(() => {
    const fromDb = items
      .filter((x) => x.kind === "effect")
      .map((row) => catalogDocs[row.id])
      .filter(Boolean)
      .map((doc) => getEffectMeta({ ...doc, kind: "effect", source: "user" }));
    const fromRepo = COMPONENT_EFFECTS.map((e) =>
      getEffectMeta({ ...e, kind: "effect", source: "repo" }),
    );
    return [...fromRepo, ...fromDb].filter(Boolean);
  }, [items, catalogDocs]);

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
      theme: 0,
      savedType: type,
      targetId: t.id,
    });
  }

  async function handleSaveCatalogItem(payload) {
    await run(async () => {
      const saved = await save({ ...payload });
      setCatalogDocs((prev) => ({ ...prev, [saved.id]: saved }));
      await refresh();
      setCreatorModal(null);
      if (preview?.item?.id === saved.id) {
        const refreshed =
          saved.kind === "wireframe"
            ? getWireframeMeta({ ...saved, source: "user" })
            : getTemplateMeta({ ...saved, source: "user" });
        setPreview((prev) => (prev ? { ...prev, item: refreshed } : null));
      }
      msg(`Đã lưu mẫu “${saved.name}” vào kho`);
    }, "Đang lưu mẫu vào CSDL…");
  }

  async function handleSaveEffectItem(payload) {
    await run(async () => {
      const saved = await save({ ...payload });
      setCatalogDocs((prev) => ({ ...prev, [saved.id]: saved }));
      await refresh();
      setEffectModal(null);
      setEffectsTarget({ compId: saved.id, fromSaved: false });
      msg(`Đã lưu hiệu ứng “${saved.name}” vào kho`);
    }, "Đang lưu hiệu ứng vào CSDL…");
  }

  async function handleDeleteCatalogItem(item) {
    await run(async () => {
      await remove(item.id);
      setCatalogDocs((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
      if (preview?.item?.id === item.id) setPreview(null);
      setDeleteCatalogTarget(null);
      msg(
        item.kind === "effect"
          ? `Đã xóa hiệu ứng “${item.name}”`
          : `Đã xóa mẫu “${item.name}”`,
      );
    }, "Đang xóa khỏi kho…");
  }

  async function handlePublishProjectAsTemplate({
    project: proj,
    kind,
    name,
    topicId,
    styleTag,
    colorTone,
    layoutTag,
    tags,
  }) {
    const id = (kind === "wireframe" ? "wf-" : "tpl-") + uid().slice(0, 12);
    const clonedBlocks = structuredClone(proj.blocks).map((blk) => ({
      ...blk,
      id: uid(),
      elements: (blk.elements || []).map((el) => ({ ...el, id: uid() })),
    }));
    await handleSaveCatalogItem({
      id,
      kind,
      name,
      topicId,
      format: "blocks",
      blocks: clonedBlocks,
      styleTag,
      colorTone,
      layoutTag,
      effect: clonedBlocks[0]?.style?.effect || "fade",
      tags,
      theme: 0,
      frame: kind === "wireframe",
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

  async function create(source, frame) {
    const s = prompt.trim();
    const pictures = files.filter((f) => !f.video).map((f) => f.frames[0]);
    const refs = files.flatMap((f) => f.frames);
    let plan;
    if (me.model && (s || refs.length))
      plan = await agent(
        "frame",
        s || "Tùy chỉnh cho ảnh mẫu",
        source?.name || "Khung cơ bản",
        refs,
      );
    let p = makeProject(source, s, frame, plan, pictures);
    if (files.length) p.refs = refs;
    if (!frame && me.model && refs.length)
      p = applySkin(
        p,
        source,
        await agent("style", s, source?.name || "Khung cơ bản", refs),
      );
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
          ? "Đã dựng khung trắng đen cục bộ · AI chưa kết nối"
          : "Đã mở bản chỉnh sửa cục bộ · AI chưa kết nối",
      );
    }
  }

  async function createFromBlueprint(wf) {
    const s = prompt.trim();
    const pictures = files.filter((f) => !f.video).map((f) => f.frames[0]);
    const refs = files.flatMap((f) => f.frames);
    let plan;
    if (me.model && (s || refs.length))
      plan = await agent(
        "frame",
        s || "Tùy chỉnh khung " + wf.name,
        wf.name,
        refs,
      );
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

  const blockWireframes = allWireframes.filter((w) => w.format === "blocks");
  const blockTemplates = allTemplates.filter((t) => t.format === "blocks");

  function handleWireframeStart(useAI = false) {
    if (busy) return;
    const isPortfolioPrompt = portfolioIntent(prompt);
    const creative =
      me.portfolioAI && (useAI === true || (useAI !== false && isPortfolioPrompt));
    if (creative && !prompt.trim()) return msg("Hãy mô tả Portfolio bạn cần.");
    if (me.portfolio && (creative || isPortfolioPrompt)) {
      run(
        async () => {
          const brief = prompt.trim();
          const result = await api("portfolio", { prompt: brief, creative });
          const p = portfolioProject(brief, result);
          if (files.length) p.refs = files.flatMap((f) => f.frames);
          await save(p);
          await refresh();
          open(p);
          setWirePickerOpen(false);
          setFiles([]);
          setPrompt("");
          setMenu("");
        },
        creative
          ? "Forma đang thiết kế từng phần qua NHUB. Có thể mất vài phút, vui lòng giữ tab này mở…"
          : "Đang dựng Portfolio theo các lựa chọn đã học…",
      );
      return;
    }
    if (prompt.trim() || files.length > 0) {
      const idx = suggest(prompt, blockTemplates);
      const source = idx >= 0 ? blockTemplates[idx] : null;
      run(() => create(source, true), "Đang dựng khung trắng đen…");
      return;
    }
    if (blockWireframes.length > 0 || blockTemplates.length > 0) {
      setWirePickerOpen(true);
      return;
    }
    run(() => create(null, true), "Đang tạo khung trắng từ đầu…");
  }

  function handleQuickStart() {
    if (allTemplates.length > 0) {
      if (prompt.trim() || files.length > 0) {
        const idx = suggest(prompt, allTemplates);
        openPreviewModal(allTemplates[idx >= 0 ? idx : 0], "design");
        return;
      }
      document
        .getElementById("template-gallery")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (prompt.trim() || files.length > 0) {
      run(() => create(null, false), "Đang dựng giao diện từ ý tưởng…");
      return;
    }
    setCreatorModal({ defaultKind: "template", editingItem: null });
  }

  async function resolveTemplateHtml(item) {
    if (item?.html) return item.html;
    if (item?.previewUrl) {
      const r = await fetch(item.previewUrl);
      if (!r.ok) throw Error("Không tải được mã nguồn mẫu (" + r.status + ")");
      return await r.text();
    }
    throw Error("Mẫu chưa có mã HTML");
  }

  function openPreviewModal(t, mode = "design") {
    setPreviewMobile(false);
    setPreview({
      kind: "template",
      item: getTemplateMeta(t),
      mode,
    });
  }

  function openBlueprintModal(wf) {
    setPreviewMobile(false);
    setPreview({
      kind: "blueprint",
      item: getWireframeMeta(wf),
      mode: "wire",
    });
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

  const ProjectEditor = project?.portfolio ? PortfolioEditor : Editor;
  if (project)
    return (
      <>
        <ProjectEditor
          initial={project}
          templatesList={allTemplates}
          onPublishTemplate={handlePublishProjectAsTemplate}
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

  const previewItem = preview?.item || null;
  const previewIsHtml = previewItem?.format === "html";
  const previewIsBlueprint = preview?.kind === "blueprint";
  const previewSaveId = previewItem
    ? previewIsBlueprint
      ? "frame-" + previewItem.id
      : (preview.mode === "wire" ? "frame-" : "fav-") + previewItem.id
    : "";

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
                  <p className="db-line">
                    {me.dbEngine === "mssql"
                      ? "CSDL: SQL Server (UI DESIGN AGENT)"
                      : "CSDL: SQLite cục bộ"}
                  </p>
                  {user.name.startsWith("Khách") ? (
                    <>
                      <p>
                        Đăng ký để giữ dự án và kho mẫu sau khi phiên khách hết
                        hạn (7 ngày).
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
            templatesList={allTemplates}
            isSavedTemplate={isSavedTemplate}
            onToggleSaveTemplate={toggleSaveTemplate}
            onOpenPreview={openPreviewModal}
            onQuickStart={handleQuickStart}
            onWireframeStart={handleWireframeStart}
            onAddTemplate={(defaultKind = "template") =>
              setCreatorModal({ defaultKind, editingItem: null })
            }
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
            templatesList={allTemplates}
            wireframesList={allWireframes}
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
            onAddTemplate={(defaultKind = "template") =>
              setCreatorModal({ defaultKind, editingItem: null })
            }
            onEditTemplate={(item) =>
              setCreatorModal({ defaultKind: item.kind, editingItem: item })
            }
            onDeleteTemplate={(item) => setDeleteCatalogTarget(item)}
          />
        )}

        {page === "effects" && (
          <EffectsView
            effectsList={allEffects}
            query={searchQuery}
            setQuery={setSearchQuery}
            msg={msg}
            isSavedItem={isSavedItem}
            onToggleSaveItem={toggleSaveItem}
            onAddEffect={(defaultCategory = "button") =>
              setEffectModal({ defaultCategory, editingItem: null })
            }
            onEditEffect={(item) =>
              setEffectModal({
                defaultCategory: item.category,
                editingItem: item,
              })
            }
            onDeleteEffect={(item) => setDeleteCatalogTarget(item)}
            initialCompId={effectsTarget.compId}
            focusCategory={effectsTarget.fromSaved}
          />
        )}

        {page === "projects" && (
          <ProjectsView
            items={items}
            covers={covers}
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
            allTemplates={allTemplates}
            allWireframes={allWireframes}
            allEffects={allEffects}
            query={searchQuery}
            setQuery={setSearchQuery}
            msg={msg}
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

      {preview && previewItem && (
        <Modal large close={() => setPreview(null)}>
          <div className="preview-modal">
            <div className="preview-modal-bar">
              <div className="preview-title-group">
                <h2>{previewItem.name}</h2>
                <div className="preview-tags">
                  <span className="meta-pill">
                    {previewItem.topic?.shortLabel || "Tùy chỉnh"}
                  </span>
                  <span className="meta-pill">
                    {previewIsHtml
                      ? previewItem.interactive
                        ? previewIsBlueprint ? "Khung HTML tương tác" : "HTML tương tác · 3D / WebGL"
                        : "HTML / CSS tự do"
                      : previewIsBlueprint
                        ? `${previewItem.blockCount} khối khung trắng đen`
                        : previewItem.styleTag || "Khối Forma"}
                  </span>
                  {!previewIsHtml && !previewIsBlueprint && previewItem.effect && (
                    <span className="meta-pill">
                      Chuyển động:{" "}
                      {EFFECT_LABELS[previewItem.effect] || previewItem.effect}
                    </span>
                  )}
                  {(previewItem.tags || []).map((tg) => (
                    <span className="meta-pill" key={tg}>
                      {tg}
                    </span>
                  ))}
                </div>
              </div>

              <div className="preview-controls">
                {!previewIsHtml && !previewIsBlueprint && (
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
                )}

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
                    (isSavedItem(previewSaveId) ? "is-saved" : "")
                  }
                  title="Lưu mẫu vào Đã lưu"
                  aria-label="Lưu mẫu"
                  onClick={() =>
                    toggleSaveItem({
                      id: previewSaveId,
                      name: previewItem.name,
                      theme: 0,
                      savedType:
                        previewIsBlueprint || preview.mode === "wire"
                          ? "frame"
                          : "website",
                      targetId: previewItem.id,
                    })
                  }
                >
                  <Heart
                    size={17}
                    fill={isSavedItem(previewSaveId) ? "currentColor" : "none"}
                  />
                </button>
              </div>
            </div>

            <div className="viewport">
              {previewIsHtml ? (
                <HtmlPreviewFrame
                  html={previewItem.html}
                  previewUrl={previewItem.previewUrl}
                  interactive={Boolean(previewItem.interactive)}
                  title={previewItem.name}
                  mobile={previewMobile}
                />
              ) : (
                <div
                  className="site play"
                  style={{ maxWidth: previewMobile ? 380 : undefined }}
                  key={`${previewItem.id}-${preview.mode}-${previewMobile}`}
                >
                  {(previewItem.blocks || []).map((b, i) => (
                    <Scene
                      key={b.id || i}
                      b={b}
                      idx={i}
                      frame={previewIsBlueprint || preview.mode === "wire"}
                    />
                  ))}
                </div>
              )}
            </div>

            {previewItem.analysis && (
              <details className="preview-analysis">
                <summary>
                  Phân tích kiến trúc &amp; phân loại Forma ({previewItem.topic?.rank ? `#${previewItem.topic.rank} · ` : ""}
                  {previewItem.topic?.label})
                </summary>
                <div className="preview-analysis-body">
                  <p>
                    <strong>Lý do phân loại:</strong>{" "}
                    {previewItem.analysis.primaryTopicReason}
                  </p>
                  {Array.isArray(previewItem.analysis.acts) && (
                    <div>
                      <strong>Cấu trúc 3 hồi chuyển động:</strong>
                      <ul>
                        {previewItem.analysis.acts.map((line, idx) => (
                          <li key={idx}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {Array.isArray(previewItem.analysis.techStack) && (
                    <div>
                      <strong>Kỹ thuật &amp; tái sử dụng:</strong>
                      <ul>
                        {previewItem.analysis.techStack.map((line, idx) => (
                          <li key={idx}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {previewItem.analysis.assetNote && (
                    <p className="analysis-note">
                      <strong>Tài nguyên &amp; bản quyền:</strong>{" "}
                      {previewItem.analysis.assetNote}
                    </p>
                  )}
                </div>
              </details>
            )}

            <div className="preview-modal-foot">
              <div className="row">
                {previewItem.source === "user" && (
                  <>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => {
                        setPreview(null);
                        setCreatorModal({
                          defaultKind: previewItem.kind,
                          editingItem: previewItem,
                        });
                      }}
                    >
                      <Pencil size={14} /> Sửa mẫu
                    </button>
                    <button
                      type="button"
                      className="btn-outline danger-text"
                      onClick={() => {
                        setPreview(null);
                        setDeleteCatalogTarget(previewItem);
                      }}
                    >
                      <Trash2 size={14} /> Xóa
                    </button>
                  </>
                )}
              </div>

              <div className="row">
                {previewIsHtml ? (
                  <>
                    {previewItem.previewUrl && (
                      <a
                        className="btn-outline"
                        href={previewItem.previewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink size={14} /> Mở toàn màn hình
                      </a>
                    )}
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={act(async () => {
                        const rawHtml = await resolveTemplateHtml(previewItem);
                        try {
                          await navigator.clipboard?.writeText(rawHtml);
                          msg("Đã sao chép mã HTML độc lập");
                        } catch {
                          msg("Không thể truy cập clipboard — hãy tải gói ZIP");
                        }
                      }, "Đang chuẩn bị mã HTML…")}
                    >
                      <Copy size={14} /> Sao chép HTML
                    </button>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={act(async () => {
                        const rawHtml = await resolveTemplateHtml(previewItem);
                        downloadHtmlTemplate(previewItem.name, rawHtml);
                        msg("Đã xuất gói ZIP độc lập");
                      }, "Đang đóng gói tệp ZIP…")}
                    >
                      <Download size={15} /> Tải gói ZIP
                    </button>
                  </>
                ) : previewIsBlueprint ? (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={act(
                      () => createFromBlueprint(previewItem),
                      "Đang mở khung sườn…",
                    )}
                  >
                    Lấy khung này <ArrowRight size={16} />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={act(
                        () => create(previewItem, true),
                        "Đang dựng khung trắng đen…",
                      )}
                    >
                      Lấy khung
                    </button>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={act(
                        () => create(previewItem, false),
                        "Đang tạo website từ mẫu…",
                      )}
                    >
                      Dùng mẫu này <ArrowRight size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {wirePickerOpen && (
        <Modal large close={() => setWirePickerOpen(false)}>
          <div className="wire-picker-modal">
            <h2>Chọn khung trắng đen để bắt đầu</h2>
            <p>
              Tạo khung trắng từ đầu hoặc chọn nhanh một mẫu khối Forma có trong
              kho của bạn.
            </p>
            <div className="wire-picker-grid">
              <button
                type="button"
                className="wire-picker-card wire-blank-card"
                onClick={act(
                  () => create(null, true),
                  "Đang tạo khung trắng từ đầu…",
                )}
              >
                <div className="wire-blank-body">
                  <Plus size={24} />
                  <strong>Tạo khung trắng từ đầu</strong>
                  <span>Khung 3 khối chuẩn chỉnh sửa tự do</span>
                </div>
              </button>
              {[...blockWireframes, ...blockTemplates].slice(0, 8).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="wire-picker-card"
                  onClick={act(
                    () =>
                      t.kind === "wireframe"
                        ? createFromBlueprint(t)
                        : create(t, true),
                    "Đang dựng khung trắng đen…",
                  )}
                >
                  <div className="wire-picker-thumb">
                    <div className="site">
                      <Scene wide frame b={t.blocks?.[0]} />
                    </div>
                  </div>
                  <div className="wire-picker-info">
                    <strong>{t.name}</strong>
                    <span>{t.topic?.shortLabel}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {creatorModal && (
        <TemplateCreatorModal
          Modal={Modal}
          defaultKind={creatorModal.defaultKind}
          editingItem={creatorModal.editingItem}
          onClose={() => setCreatorModal(null)}
          onSave={handleSaveCatalogItem}
          run={run}
        />
      )}

      {effectModal && (
        <EffectCreatorModal
          Modal={Modal}
          defaultCategory={effectModal.defaultCategory}
          editingItem={effectModal.editingItem}
          onClose={() => setEffectModal(null)}
          onSave={handleSaveEffectItem}
        />
      )}

      {deleteCatalogTarget && (
        <Modal close={() => setDeleteCatalogTarget(null)}>
          <h2>
            Xóa {deleteCatalogTarget.kind === "effect" ? "hiệu ứng" : "mẫu"} “
            {deleteCatalogTarget.name}”?
          </h2>
          <p>
            Hành động này sẽ xóa khỏi cơ sở dữ liệu của bạn và không thể hoàn
            tác.
          </p>
          <div className="modal-foot">
            <button
              type="button"
              className="btn-outline"
              onClick={() => setDeleteCatalogTarget(null)}
            >
              Giữ lại
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={() => handleDeleteCatalogItem(deleteCatalogTarget)}
            >
              Xác nhận xóa
            </button>
          </div>
        </Modal>
      )}

      {note}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
