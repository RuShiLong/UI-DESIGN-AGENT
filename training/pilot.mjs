import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { nhubAgent } from "../agent.mjs";
import { briefs, directions, axes } from "./briefs.mjs";
import { pathToFileURL } from "node:url";

// Only original synthetic briefs can leave this process. Never send the local preference profile.
export const prompt =
  'Bạn là người đánh giá UX Portfolio đen trắng. Với mỗi hồ sơ, chọn một phương án theo từng vùng từ các mảng (chỉ số 0,1,2). Nêu lý do theo tác vụ và một phép thử điện thoại cụ thể. Không bịa dữ kiện. Chỉ trả JSON dạng {"P01":{"layout":0,"projects":0,"typography":0,"reason":"...","test":"..."},"P02":{...},"P03":{...}}. ' +
  JSON.stringify({ directions, briefs });
export function valid(plan) {
  return briefs.every(
    ({ id }) =>
      axes.every((k) => [0, 1, 2].includes(plan?.[id]?.[k])) &&
      ["reason", "test"].every(
        (k) => typeof plan[id][k] === "string" && plan[id][k].trim().length > 0,
      ),
  );
}
export function ledger(db) {
  db.exec(
    "CREATE TABLE IF NOT EXISTS runs(id INTEGER PRIMARY KEY, start INTEGER, hold INTEGER, end INTEGER, response TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP)",
  );
  const latest = () =>
    db.prepare("SELECT * FROM runs ORDER BY id DESC LIMIT 1").get();
  const spent = () =>
    db.prepare("SELECT coalesce(sum(start-end),0) AS n FROM runs").get().n;
  function update(fn) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = fn(latest());
      db.exec("COMMIT");
      return result;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  return {
    latest,
    spent,
    reserve(balance, limit) {
      return update((last) => {
        const hold = 30000;
        if (last && last.end === null) throw Error("Còn lượt chờ đối soát");
        if (
          !Number.isSafeInteger(balance) ||
          balance < hold ||
          !Number.isSafeInteger(limit) ||
          spent() + hold > Math.min(150000, limit)
        )
          throw Error("Thiếu ngân sách pilot");
        return db
          .prepare("INSERT INTO runs(start,hold) VALUES (?,?)")
          .run(balance, hold).lastInsertRowid;
      });
    },
    record(id, result) {
      if (
        db
          .prepare(
            "UPDATE runs SET response=? WHERE id=? AND end IS NULL AND response IS NULL",
          )
          .run(JSON.stringify(result), id).changes !== 1
      )
        throw Error("Lượt không hợp lệ");
    },
    settle(balance) {
      update((last) => {
        if (
          !last ||
          last.end !== null ||
          !Number.isSafeInteger(balance) ||
          balance < 0 ||
          balance >= last.start
        )
          throw Error("Cần đối soát số dư đã khấu trừ");
        db.prepare("UPDATE runs SET end=? WHERE id=?").run(balance, last.id);
      });
    },
  };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const root = new URL("../data/academy/portfolio/", import.meta.url);
  mkdirSync(root, { recursive: true });
  const log = ledger(new DatabaseSync(new URL("pilot.sqlite", root)));
  const [cmd, amount] = process.argv.slice(2);
  if (cmd === "review") {
    if (!process.env.NHUB_API_KEY || process.env.MODEL_PROVIDER !== "nhub")
      throw Error("Thiếu NHUB");
    const id = log.reserve(
      Number(amount),
      Number(process.env.AI_BUDGET_TOKENS),
    );
    const r = await nhubAgent(process.env.NHUB_API_KEY, prompt, []);
    log.record(id, r);
    console.log({
      id,
      input: r.input,
      output: r.output,
      tokens: r.tokens,
      valid: valid(r.plan),
    });
  } else if (cmd === "settle") log.settle(Number(amount));
  else if (cmd !== "status")
    throw Error("review <số dư trước> | settle <số dư sau> | status");
  const last = log.latest();
  console.log({
    spent: log.spent(),
    pending: last?.end === null,
    usage: JSON.parse(last?.response || "null")?.tokens,
  });
}
