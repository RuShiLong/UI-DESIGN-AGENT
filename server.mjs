import express from "express";
import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import { resolve } from "node:path";
import { runAgent, prices, nhubModel } from "./agent.mjs";
import { createStore } from "./db.mjs";
import { rateLimit } from "express-rate-limit";

const app = express(),
  env = process.env,
  host = env.HOST || "127.0.0.1";
const local =
  ["127.0.0.1", "localhost", "::1"].includes(host) && !env.INVITE_CODE;
if (!local && !env.INVITE_CODE) throw Error("INVITE_CODE required");
const portfolioEnabled = local && env.FORMA_PORTFOLIO === "1";
const creativeLimit = Math.min(
  Number(env.AI_BUDGET_TOKENS),
  Number(env.PORTFOLIO_AI_LIMIT || 150000),
);
const creativeEnabled =
  portfolioEnabled &&
  env.FORMA_PORTFOLIO_AI === "1" &&
  !!env.NHUB_API_KEY &&
  Number.isSafeInteger(creativeLimit) &&
  creativeLimit > 0;
const secure = env.SECURE_COOKIE === "1";

const store = await createStore(env);

const rnd = () => randomBytes(32).toString("hex"),
  hash = (x) => createHash("sha256").update(x).digest("hex");
function check(ok, msg, status = 400) {
  if (!ok) throw Object.assign(Error(msg), { status });
}
const model = env.MODEL_PROVIDER || "openai";
const tokenMode = model === "nhub";
const limit = Math.max(
  0,
  Number(tokenMode ? env.AI_BUDGET_TOKENS : env.AI_BUDGET_USD) || 0,
);
const key = tokenMode
  ? env.NHUB_API_KEY
  : model === "google"
    ? env.GEMINI_API_KEY
    : env.OPENAI_API_KEY;
const enabled =
  !!key &&
  (tokenMode || !!prices[model]) &&
  Number.isFinite(limit) &&
  limit > 0 &&
  (tokenMode || !key.startsWith("sk-nhubcode-"));

const APP_CSP =
  "default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'";
const TEMPLATE_CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net; connect-src 'self' data: blob: https://cdn.jsdelivr.net https://d8j0ntlcm91z4.cloudfront.net https://images.higgs.ai; img-src 'self' data: blob: https://images.higgs.ai https://d8j0ntlcm91z4.cloudfront.net; media-src 'self' data: blob: https://d8j0ntlcm91z4.cloudfront.net; font-src 'self' data:; style-src 'self' 'unsafe-inline'; worker-src 'self' blob:; frame-ancestors 'self'; object-src 'none'; base-uri 'none'";

app.disable("x-powered-by");
app.use((req, res, next) => {
  const isStaticTemplate =
    req.method === "GET" && req.path.startsWith("/templates/");
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": isStaticTemplate ? TEMPLATE_CSP : APP_CSP,
  });
  next();
});
app.use(
  "/api/v1",
  rateLimit({ windowMs: 60000, limit: 180 }),
  async (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (req.method !== "GET") {
      check(req.headers["x-forma"] === "1", "Yêu cầu không hợp lệ", 403);
      if (req.headers.origin)
        check(
          req.headers.origin ===
            (env.PUBLIC_ORIGIN || "http://" + req.headers.host),
          "Sai nguồn",
          403,
        );
    }
    req.token = hash(
      req.headers.cookie?.match(/(?:^|; )forma=([a-f0-9]{64})/)?.[1] || "",
    );
    req.user = await store.getSessionUser(req.token, Date.now());
    next();
  },
  express.json({ limit: "12mb" }),
);

const api = express.Router();
app.use("/api/v1", api);

async function session(res, uid) {
  const token = rnd();
  const now = Date.now();
  await store.createSession(hash(token), uid, now + 604800000, now);
  res.cookie("forma", token, {
    httpOnly: true,
    sameSite: "strict",
    secure,
    maxAge: 604800000,
  });
}

api.get("/me", async (req, res) => {
  if (!req.user && local) {
    let name = "Khách " + rnd().slice(0, 6);
    let id = await store.createGuestUser(name);
    await session(res, id);
    req.user = { id, name, spent: 0 };
  }
  if (tokenMode && req.user)
    req.user.tokens = await store.getTokensSpent(req.user.id);
  res.json({
    user: req.user,
    local,
    model: enabled ? (tokenMode ? nhubModel : model) : null,
    limit,
    portfolio: portfolioEnabled,
    portfolioAI: creativeEnabled,
    dbEngine: store.engine,
  });
});

api.post(
  "/auth",
  rateLimit({ windowMs: 60000, limit: 12 }),
  async (req, res) => {
    const { name, password, invite, register } = req.body;
    check(
      typeof name === "string" &&
        /^[\p{L}\d_.-]{3,40}$/u.test(name) &&
        typeof password === "string" &&
        password.length >= 8 &&
        password.length <= 160,
      "Tên 3–40 ký tự, không khoảng trắng. Mật khẩu từ 8 ký tự.",
    );
    let u = await store.getUserByName(name);
    if (register) {
      check(local || invite === env.INVITE_CODE, "Mã mời không đúng", 403);
      check(!u, "Tên đã có người dùng", 409);
      let salt = rnd(),
        pass = await promisify(scrypt)(password, salt, 64);
      let id = await store.createRegisteredUser(name, salt, pass);
      if (req.user && !(await store.getUserPass(req.user.id))) {
        await store.migrateGuestData(req.user.id, id, req.user.spent);
      }
      await session(res, id);
    } else {
      check(
        u?.pass &&
          timingSafeEqual(
            await promisify(scrypt)(password, u.salt, 64),
            u.pass,
          ),
        "Sai thông tin đăng nhập",
        401,
      );
      await session(res, u.id);
    }
    await store.deleteSession(req.token);
    res.json({ ok: true });
  },
);

api.use((req, res, next) => {
  check(req.user, "Hãy đăng nhập", 401);
  next();
});

api.delete("/session", async (req, res) => {
  await store.deleteSession(req.token);
  res.json({ ok: true });
});

if (portfolioEnabled)
  api.post("/portfolio", async (req, res) => {
    const prompt = req.body?.prompt;
    check(
      typeof prompt === "string" && prompt.trim() && prompt.length <= 1400,
      "Mô tả Portfolio không hợp lệ",
    );
    const { generatePortfolio } =
      await import("./training/portfolio-project.mjs");
    try {
      if (req.body.creative === true) {
        check(creativeEnabled, "Chưa bật Portfolio AI trên máy chủ.", 503);
        const { creativePortfolio } =
          await import("./training/creative-portfolio.mjs");
        return res.json(
          await creativePortfolio({
            prompt,
            store,
            key: env.NHUB_API_KEY,
            limit: creativeLimit,
          }),
        );
      }
      res.json(await generatePortfolio(prompt));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      check(
        false,
        "Thiếu mô hình Portfolio cục bộ. Hãy kiểm tra dữ liệu Academy.",
        503,
      );
    }
  });

api.get("/items", async (req, res) => {
  res.json(await store.listItems(req.user.id));
});

api.get("/items/:id", async (req, res) => {
  const item = await store.getItem(req.user.id, req.params.id);
  check(item, "Không tìm thấy", 404);
  res.json({ ...JSON.parse(item.body), updated: item.updated });
});

const ALLOWED_KINDS = [
  "project",
  "saved",
  "part",
  "template",
  "wireframe",
  "effect",
];

api.put("/items/:id", async (req, res) => {
  const { id } = req.params,
    { kind, name, theme = 0, blocks, format, html, css = "", js = "", updated } =
      req.body,
    uid = req.user.id;
  check(
    /^[\w-]{1,80}$/.test(id) &&
      ALLOWED_KINDS.includes(kind) &&
      typeof name === "string" &&
      name.trim().length > 0 &&
      name.length <= 160 &&
      Number.isInteger(theme) &&
      theme >= 0 &&
      theme <= 9999,
    "Dữ liệu không hợp lệ",
  );
  if (kind === "project" || kind === "part") {
    check(
      Array.isArray(blocks) && blocks.length >= 1 && blocks.length <= 60,
      "Cần 1–60 khối",
    );
  } else if (kind === "template" || kind === "wireframe") {
    const isHtml = format === "html";
    if (isHtml) {
      check(
        typeof html === "string" && html.trim().length > 0 && html.length <= 2_000_000,
        "Cần mã HTML/CSS hợp lệ",
      );
    } else {
      check(
        Array.isArray(blocks) && blocks.length >= 1 && blocks.length <= 60,
        "Cần 1–60 khối cho mẫu",
      );
    }
  } else if (kind === "effect") {
    check(
      typeof html === "string" &&
        html.trim().length > 0 &&
        html.length <= 500_000 &&
        typeof css === "string" &&
        css.length <= 500_000 &&
        typeof js === "string" &&
        js.length <= 500_000,
      "Cần mã HTML/CSS hợp lệ cho hiệu ứng",
    );
  }
  const oldUpdated = await store.getItemUpdated(uid, id);
  check(
    oldUpdated === null || oldUpdated === updated || kind === "saved",
    "Dữ liệu đã đổi ở tab khác. Hãy tải lại trang.",
    409,
  );
  const now = Date.now();
  await store.upsertItem(
    uid,
    id,
    kind,
    now,
    JSON.stringify({ ...req.body, id, theme }),
  );
  res.json({ updated: now });
});

api.delete("/items/:id", async (req, res) => {
  await store.deleteItem(req.user.id, req.params.id);
  res.json({ ok: true });
});

api.post(
  "/agent",
  rateLimit({ windowMs: 60000, limit: 15 }),
  async (req, res) => {
    check(enabled, "Chưa bật model", 503);
    const { stage, prompt, images = [], context } = req.body;
    check(
      ["frame", "style", "edit"].includes(stage) &&
        typeof prompt === "string" &&
        prompt.length <= 3000 &&
        typeof context === "string" &&
        context.length <= 4500 &&
        Array.isArray(images) &&
        images.length <= 6 &&
        images.every(
          (x) =>
            typeof x === "string" &&
            x.length < 600000 &&
            /^data:image\/jpeg;base64,[\w+/=]+$/.test(x),
        ),
      "Đầu vào quá lớn hoặc sai định dạng",
    );
    if (tokenMode) {
      const uid = req.user.id;
      const hold =
        Buffer.byteLength(prompt + context) + 10240 + images.length * 2000;
      check(
        await store.reserveTokens(uid, hold, limit),
        "Không đủ hạn mức dự phòng " + hold + " token.",
        402,
      );
      try {
        const result = await runAgent({
          model,
          key,
          stage,
          prompt,
          images,
          context,
        });
        const used = result.tokens ?? hold;
        await store.adjustTokens(uid, used - hold);
        return res.json({ ...result, accounted: used });
      } catch (e) {
        if (e.status === 503) await store.adjustTokens(uid, -hold);
        throw e;
      }
    }
    const [a, b] = prices[model],
      hold = (20000 * a + 2048 * b) / 1e6;
    check(
      await store.reserveUsd(req.user.id, hold, limit),
      "Tạm dừng. Hạn mức còn lại dưới mức dự phòng " +
        hold.toFixed(4) +
        " USD/lượt.",
      402,
    );
    const result = await runAgent({
      model,
      key,
      stage,
      prompt,
      images,
      context,
    });
    let cost = result.cost ?? hold;
    await store.adjustUsd(req.user.id, cost - hold);
    res.json({ ...result, cost });
  },
);

app.use("/api", (req, res) => res.sendStatus(404));
app.use(express.static(resolve("dist")));
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({
    error:
      status === 413
        ? "Dự án vượt 12 MB. Hãy giảm số ảnh."
        : status < 500 || status === 503
          ? err.message
          : "Không hoàn tất được yêu cầu. Kiểm tra dịch vụ và cấu hình.",
  });
});

app.listen(Number(env.PORT || 4173), host, () =>
  console.log(
    `Forma http://${host}:${env.PORT || 4173} [${store.engine}: ${store.target}]`,
  ),
);
