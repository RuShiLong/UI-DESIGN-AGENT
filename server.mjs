import express from "express";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { runAgent, prices, nhubModel } from "./agent.mjs";
import { rateLimit } from "express-rate-limit";
const app = express(),
  env = process.env,
  host = env.HOST || "127.0.0.1";
const local =
  ["127.0.0.1", "localhost", "::1"].includes(host) && !env.INVITE_CODE;
if (!local && !env.INVITE_CODE) throw Error("INVITE_CODE required");
const secure = env.SECURE_COOKIE === "1";
mkdirSync("data", { recursive: true });
const db = new DatabaseSync(env.DB_PATH || "data/forma.sqlite");
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY,name TEXT UNIQUE,salt TEXT,pass BLOB,spent REAL DEFAULT 0);
CREATE TABLE IF NOT EXISTS token_usage(uid INTEGER PRIMARY KEY,spent INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY,uid INTEGER,expires INTEGER);
CREATE TABLE IF NOT EXISTS items(uid INTEGER,id TEXT,kind TEXT,updated INTEGER,body TEXT,PRIMARY KEY(uid,id));`);
const sql = (s) => db.prepare(s),
  rnd = () => randomBytes(32).toString("hex"),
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
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy":
      "default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
  });
  next();
});
app.use(
  "/api/v1",
  rateLimit({ windowMs: 60000, limit: 180 }),
  (req, res, next) => {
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
    req.user = sql(
      "SELECT users.id,name,spent FROM sessions JOIN users ON uid=users.id WHERE token=? AND expires>?",
    ).get(req.token, Date.now());
    next();
  },
  express.json({ limit: "12mb" }),
);
const api = express.Router();
app.use("/api/v1", api);
function session(res, uid) {
  const token = rnd();
  sql("DELETE FROM sessions WHERE expires<=?").run(Date.now());
  sql("INSERT INTO sessions VALUES(?,?,?)").run(
    hash(token),
    uid,
    Date.now() + 604800000,
  );
  res.cookie("forma", token, {
    httpOnly: true,
    sameSite: "strict",
    secure,
    maxAge: 604800000,
  });
}
api.get("/me", (req, res) => {
  if (!req.user && local) {
    let name = "Khách " + rnd().slice(0, 6);
    let id = sql("INSERT INTO users(name) VALUES(?)").run(name).lastInsertRowid;
    session(res, id);
    req.user = { id, name, spent: 0 };
  }
  if (tokenMode && req.user)
    req.user.tokens =
      sql("SELECT spent FROM token_usage WHERE uid=?").get(req.user.id)
        ?.spent ?? 0;
  res.json({
    user: req.user,
    local,
    model: enabled ? (tokenMode ? nhubModel : model) : null,
    limit,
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
    let u = sql("SELECT * FROM users WHERE name=?").get(name);
    if (register) {
      check(local || invite === env.INVITE_CODE, "Mã mời không đúng", 403);
      check(!u, "Tên đã có người dùng", 409);
      let salt = rnd(),
        pass = await promisify(scrypt)(password, salt, 64);
      let id = sql("INSERT INTO users(name,salt,pass) VALUES(?,?,?)").run(
        name,
        salt,
        pass,
      ).lastInsertRowid;
      if (
        req.user &&
        !sql("SELECT pass FROM users WHERE id=?").get(req.user.id).pass
      ) {
        sql("UPDATE items SET uid=? WHERE uid=?").run(id, req.user.id);
        sql("UPDATE users SET spent=? WHERE id=?").run(req.user.spent, id);
      }
      session(res, id);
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
      session(res, u.id);
    }
    sql("DELETE FROM sessions WHERE token=?").run(req.token);
    res.json({ ok: true });
  },
);
api.use((req, res, next) => {
  check(req.user, "Hãy đăng nhập", 401);
  next();
});
api.delete("/session", (req, res) => {
  sql("DELETE FROM sessions WHERE token=?").run(req.token);
  res.json({ ok: true });
});
api.get("/items", (req, res) => {
  res.json(
    sql(
      "SELECT id,kind,updated,json_extract(body,'$.name') name,json_extract(body,'$.theme') theme FROM items WHERE uid=? ORDER BY updated DESC",
    ).all(req.user.id),
  );
});
api.get("/items/:id", (req, res) => {
  const item = sql("SELECT body,updated FROM items WHERE uid=? AND id=?").get(
    req.user.id,
    req.params.id,
  );
  check(item, "Không tìm thấy", 404);
  res.json({ ...JSON.parse(item.body), updated: item.updated });
});
api.put("/items/:id", (req, res) => {
  const { id } = req.params,
    { kind, name, theme, blocks, updated } = req.body,
    uid = req.user.id;
  check(
    /^[\w-]{1,80}$/.test(id) &&
      ["project", "saved", "part"].includes(kind) &&
      typeof name === "string" &&
      name.length <= 160 &&
      Number.isInteger(theme) &&
      theme >= 0 &&
      theme < 12,
    "Dữ liệu không hợp lệ",
  );
  check(
    kind === "saved" ||
      (Array.isArray(blocks) && blocks.length >= 1 && blocks.length <= 60),
    "Cần 1–60 khối",
  );
  const old = sql("SELECT updated FROM items WHERE uid=? AND id=?").get(
    uid,
    id,
  );
  check(
    !old || old.updated === updated || kind === "saved",
    "Dự án đã đổi ở tab khác. Hãy tải lại trang.",
    409,
  );
  let now = Date.now();
  sql("INSERT OR REPLACE INTO items VALUES(?,?,?,?,?)").run(
    uid,
    id,
    kind,
    now,
    JSON.stringify({ ...req.body, id }),
  );
  res.json({ updated: now });
});
api.delete("/items/:id", (req, res) => {
  sql("DELETE FROM items WHERE uid=? AND id=?").run(req.user.id, req.params.id);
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
      sql("INSERT OR IGNORE INTO token_usage(uid) VALUES(?)").run(uid);
      check(
        sql(
          "UPDATE token_usage SET spent=spent+? WHERE uid=? AND spent+?<=?",
        ).run(hold, uid, hold, limit).changes,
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
        sql("UPDATE token_usage SET spent=spent+? WHERE uid=?").run(
          used - hold,
          uid,
        );
        return res.json({ ...result, accounted: used });
      } catch (e) {
        if (e.status === 503)
          sql("UPDATE token_usage SET spent=spent-? WHERE uid=?").run(
            hold,
            uid,
          );
        throw e;
      }
    }
    const [a, b] = prices[model],
      hold = (20000 * a + 2048 * b) / 1e6;
    check(
      sql("UPDATE users SET spent=spent+? WHERE id=? AND spent+?<=?").run(
        hold,
        req.user.id,
        hold,
        limit,
      ).changes,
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
    sql("UPDATE users SET spent=spent+? WHERE id=?").run(
      cost - hold,
      req.user.id,
    );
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
  console.log("Forma http://" + host + ":" + (env.PORT || 4173)),
);
