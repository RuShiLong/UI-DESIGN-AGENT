import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

function createSqliteStore(dbPath) {
  mkdirSync(dirname(dbPath) || "data", { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY,name TEXT UNIQUE,salt TEXT,pass BLOB,spent REAL DEFAULT 0);
CREATE TABLE IF NOT EXISTS token_usage(uid INTEGER PRIMARY KEY,spent INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY,uid INTEGER,expires INTEGER);
CREATE TABLE IF NOT EXISTS items(uid INTEGER,id TEXT,kind TEXT,updated INTEGER,body TEXT,PRIMARY KEY(uid,id));`);
  const sql = (s) => db.prepare(s);

  return {
    engine: "sqlite",
    target: dbPath,
    async getSessionUser(token, now) {
      return (
        sql(
          "SELECT users.id,name,spent FROM sessions JOIN users ON uid=users.id WHERE token=? AND expires>?",
        ).get(token, now) || null
      );
    },
    async createSession(token, uid, expires, now) {
      sql("DELETE FROM sessions WHERE expires<=?").run(now);
      sql("INSERT INTO sessions VALUES(?,?,?)").run(token, uid, expires);
    },
    async deleteSession(token) {
      sql("DELETE FROM sessions WHERE token=?").run(token);
    },
    async createGuestUser(name) {
      return Number(
        sql("INSERT INTO users(name) VALUES(?)").run(name).lastInsertRowid,
      );
    },
    async getUserByName(name) {
      return sql("SELECT * FROM users WHERE name=?").get(name) || null;
    },
    async getUserPass(uid) {
      return sql("SELECT pass FROM users WHERE id=?").get(uid)?.pass || null;
    },
    async createRegisteredUser(name, salt, passBuf) {
      return Number(
        sql("INSERT INTO users(name,salt,pass) VALUES(?,?,?)").run(
          name,
          salt,
          passBuf,
        ).lastInsertRowid,
      );
    },
    async migrateGuestData(fromUid, toUid, spent) {
      sql("UPDATE items SET uid=? WHERE uid=?").run(toUid, fromUid);
      sql("UPDATE users SET spent=? WHERE id=?").run(spent, toUid);
    },
    async getTokensSpent(uid) {
      return (
        sql("SELECT spent FROM token_usage WHERE uid=?").get(uid)?.spent ?? 0
      );
    },
    async reserveTokens(uid, hold, limit) {
      sql("INSERT OR IGNORE INTO token_usage(uid) VALUES(?)").run(uid);
      return (
        sql(
          "UPDATE token_usage SET spent=spent+? WHERE uid=? AND spent+?<=?",
        ).run(hold, uid, hold, limit).changes > 0
      );
    },
    async adjustTokens(uid, delta) {
      sql("UPDATE token_usage SET spent=spent+? WHERE uid=?").run(delta, uid);
    },
    async reserveUsd(uid, hold, limit) {
      return (
        sql("UPDATE users SET spent=spent+? WHERE id=? AND spent+?<=?").run(
          hold,
          uid,
          hold,
          limit,
        ).changes > 0
      );
    },
    async adjustUsd(uid, delta) {
      sql("UPDATE users SET spent=spent+? WHERE id=?").run(delta, uid);
    },
    async listItems(uid) {
      return sql(
        `SELECT id,kind,updated,
          json_extract(body,'$.name') name,
          json_extract(body,'$.theme') theme,
          json_extract(body,'$.topicId') topicId,
          json_extract(body,'$.format') format,
          json_extract(body,'$.category') category
         FROM items WHERE uid=? ORDER BY updated DESC`,
      ).all(uid);
    },
    async getItem(uid, id) {
      return (
        sql("SELECT body,updated FROM items WHERE uid=? AND id=?").get(
          uid,
          id,
        ) || null
      );
    },
    async getItemUpdated(uid, id) {
      return (
        sql("SELECT updated FROM items WHERE uid=? AND id=?").get(uid, id)
          ?.updated ?? null
      );
    },
    async upsertItem(uid, id, kind, updated, body) {
      sql("INSERT OR REPLACE INTO items VALUES(?,?,?,?,?)").run(
        uid,
        id,
        kind,
        updated,
        body,
      );
    },
    async deleteItem(uid, id) {
      sql("DELETE FROM items WHERE uid=? AND id=?").run(uid, id);
    },
  };
}

async function createMssqlStore({ server, database, driver, connectionString }) {
  const mod = await import("msnodesqlv8");
  const odbc = mod.default || mod;

  const drivers = driver
    ? [driver]
    : ["ODBC Driver 18 for SQL Server", "ODBC Driver 17 for SQL Server", "SQL Server"];

  let connStr = connectionString || "";
  if (!connStr) {
    let lastErr;
    for (const d of drivers) {
      const candidate = `Driver={${d}};Server=${server};Database=${database};Trusted_Connection=Yes;TrustServerCertificate=Yes;`;
      try {
        await new Promise((resolve, reject) => {
          odbc.query(candidate, "SELECT 1 AS ok", (err) =>
            err ? reject(err) : resolve(),
          );
        });
        connStr = candidate;
        break;
      } catch (e) {
        lastErr = e;
      }
    }
    if (!connStr) {
      throw new Error(
        `Không kết nối được SQL Server (${server} / ${database}): ${lastErr?.message || lastErr}`,
      );
    }
  }

  const query = (sqlText, params = []) =>
    new Promise((resolve, reject) => {
      odbc.query(connStr, sqlText, params, (err, rows) =>
        err ? reject(err) : resolve(rows || []),
      );
    });

  const exec = (sqlText, params = []) =>
    new Promise((resolve, reject) => {
      const q = odbc.query(connStr, sqlText, params, (err, rows) => {
        if (err) return reject(err);
        resolve(rows || []);
      });
      q.on?.("error", () => {});
    });

  await exec(`
IF OBJECT_ID(N'dbo.users', N'U') IS NULL
CREATE TABLE dbo.users (
  id INT IDENTITY(1,1) PRIMARY KEY,
  name NVARCHAR(80) NOT NULL UNIQUE,
  salt NVARCHAR(128) NULL,
  pass VARBINARY(128) NULL,
  spent FLOAT NOT NULL DEFAULT 0
);
IF OBJECT_ID(N'dbo.token_usage', N'U') IS NULL
CREATE TABLE dbo.token_usage (
  uid INT PRIMARY KEY,
  spent BIGINT NOT NULL DEFAULT 0
);
IF OBJECT_ID(N'dbo.sessions', N'U') IS NULL
CREATE TABLE dbo.sessions (
  token CHAR(64) PRIMARY KEY,
  uid INT NOT NULL,
  expires BIGINT NOT NULL
);
IF OBJECT_ID(N'dbo.items', N'U') IS NULL
CREATE TABLE dbo.items (
  uid INT NOT NULL,
  id NVARCHAR(80) NOT NULL,
  kind NVARCHAR(24) NOT NULL,
  updated BIGINT NOT NULL,
  body NVARCHAR(MAX) NOT NULL,
  CONSTRAINT PK_items PRIMARY KEY (uid, id)
);`);

  return {
    engine: "mssql",
    target: `${server} / ${database}`,
    async getSessionUser(token, now) {
      const rows = await query(
        "SELECT u.id, u.name, u.spent FROM dbo.sessions s JOIN dbo.users u ON s.uid = u.id WHERE s.token = ? AND s.expires > ?",
        [token, now],
      );
      if (!rows[0]) return null;
      return {
        id: Number(rows[0].id),
        name: rows[0].name,
        spent: Number(rows[0].spent || 0),
      };
    },
    async createSession(token, uid, expires, now) {
      await exec("DELETE FROM dbo.sessions WHERE expires <= ?", [now]);
      await exec(
        "INSERT INTO dbo.sessions (token, uid, expires) VALUES (?, ?, ?)",
        [token, uid, expires],
      );
    },
    async deleteSession(token) {
      await exec("DELETE FROM dbo.sessions WHERE token = ?", [token]);
    },
    async createGuestUser(name) {
      const rows = await query(
        "INSERT INTO dbo.users (name) OUTPUT INSERTED.id AS id VALUES (?)",
        [name],
      );
      return Number(rows[0].id);
    },
    async getUserByName(name) {
      const rows = await query(
        "SELECT id, name, salt, pass, spent FROM dbo.users WHERE name = ?",
        [name],
      );
      if (!rows[0]) return null;
      const r = rows[0];
      return {
        id: Number(r.id),
        name: r.name,
        salt: r.salt,
        pass: r.pass ? Buffer.from(r.pass) : null,
        spent: Number(r.spent || 0),
      };
    },
    async getUserPass(uid) {
      const rows = await query("SELECT pass FROM dbo.users WHERE id = ?", [
        uid,
      ]);
      return rows[0]?.pass ? Buffer.from(rows[0].pass) : null;
    },
    async createRegisteredUser(name, salt, passBuf) {
      const rows = await query(
        "INSERT INTO dbo.users (name, salt, pass) OUTPUT INSERTED.id AS id VALUES (?, ?, ?)",
        [name, salt, Buffer.from(passBuf)],
      );
      return Number(rows[0].id);
    },
    async migrateGuestData(fromUid, toUid, spent) {
      await exec("UPDATE dbo.items SET uid = ? WHERE uid = ?", [
        toUid,
        fromUid,
      ]);
      await exec("UPDATE dbo.users SET spent = ? WHERE id = ?", [spent, toUid]);
    },
    async getTokensSpent(uid) {
      const rows = await query(
        "SELECT spent FROM dbo.token_usage WHERE uid = ?",
        [uid],
      );
      return Number(rows[0]?.spent ?? 0);
    },
    async reserveTokens(uid, hold, limit) {
      await exec(
        "IF NOT EXISTS (SELECT 1 FROM dbo.token_usage WHERE uid = ?) INSERT INTO dbo.token_usage (uid, spent) VALUES (?, 0)",
        [uid, uid],
      );
      const rows = await query(
        "UPDATE dbo.token_usage SET spent = spent + ? OUTPUT INSERTED.uid AS ok WHERE uid = ? AND spent + ? <= ?",
        [hold, uid, hold, limit],
      );
      return rows.length > 0;
    },
    async adjustTokens(uid, delta) {
      await exec(
        "UPDATE dbo.token_usage SET spent = spent + ? WHERE uid = ?",
        [delta, uid],
      );
    },
    async reserveUsd(uid, hold, limit) {
      const rows = await query(
        "UPDATE dbo.users SET spent = spent + ? OUTPUT INSERTED.id AS ok WHERE id = ? AND spent + ? <= ?",
        [hold, uid, hold, limit],
      );
      return rows.length > 0;
    },
    async adjustUsd(uid, delta) {
      await exec("UPDATE dbo.users SET spent = spent + ? WHERE id = ?", [
        delta,
        uid,
      ]);
    },
    async listItems(uid) {
      const rows = await query(
        `SELECT id, kind, updated,
          JSON_VALUE(body, '$.name') AS name,
          TRY_CAST(JSON_VALUE(body, '$.theme') AS INT) AS theme,
          JSON_VALUE(body, '$.topicId') AS topicId,
          JSON_VALUE(body, '$.format') AS format,
          JSON_VALUE(body, '$.category') AS category
         FROM dbo.items WHERE uid = ? ORDER BY updated DESC`,
        [uid],
      );
      return rows.map((r) => ({
        id: r.id,
        kind: r.kind,
        updated: Number(r.updated),
        name: r.name,
        theme: r.theme === null || r.theme === undefined ? 0 : Number(r.theme),
        topicId: r.topicId || null,
        format: r.format || null,
        category: r.category || null,
      }));
    },
    async getItem(uid, id) {
      const rows = await query(
        "SELECT body, updated FROM dbo.items WHERE uid = ? AND id = ?",
        [uid, id],
      );
      if (!rows[0]) return null;
      return { body: rows[0].body, updated: Number(rows[0].updated) };
    },
    async getItemUpdated(uid, id) {
      const rows = await query(
        "SELECT updated FROM dbo.items WHERE uid = ? AND id = ?",
        [uid, id],
      );
      return rows[0] ? Number(rows[0].updated) : null;
    },
    async upsertItem(uid, id, kind, updated, body) {
      await exec(
        `IF EXISTS (SELECT 1 FROM dbo.items WHERE uid = ? AND id = ?)
          UPDATE dbo.items SET kind = ?, updated = ?, body = ? WHERE uid = ? AND id = ?
         ELSE
          INSERT INTO dbo.items (uid, id, kind, updated, body) VALUES (?, ?, ?, ?, ?)`,
        [uid, id, kind, updated, body, uid, id, uid, id, kind, updated, body],
      );
    },
    async deleteItem(uid, id) {
      await exec("DELETE FROM dbo.items WHERE uid = ? AND id = ?", [uid, id]);
    },
  };
}

export async function createStore(env = process.env) {
  const explicitSqlite = env.DB_ENGINE === "sqlite" || (Boolean(env.DB_PATH) && env.DB_ENGINE !== "mssql");
  const useMssql =
    !explicitSqlite &&
    (env.DB_ENGINE === "mssql" || Boolean(env.MSSQL_SERVER || env.MSSQL_CONNECTION_STRING));

  if (useMssql) {
    return createMssqlStore({
      server: env.MSSQL_SERVER || "HOANGLONG\\SQLEXPRESS",
      database: env.MSSQL_DATABASE || "UI DESIGN AGENT",
      driver: env.MSSQL_DRIVER || "",
      connectionString: env.MSSQL_CONNECTION_STRING || "",
    });
  }
  return createSqliteStore(env.DB_PATH || "data/forma.sqlite");
}
