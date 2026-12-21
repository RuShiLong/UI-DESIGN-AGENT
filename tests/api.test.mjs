import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { applySkin, templates, makeProject } from "../src/design.js";
test("A style change preserves locked blocks, content and layout", () => {
  const p = makeProject(1, "Giới thiệu tai nghe", true);
  p.blocks[1].locked = true;
  const q = applySkin(p, 2);
  assert.equal(q.frame, false);
  assert.deepEqual(q.blocks[1], p.blocks[1]);
  assert.deepEqual(q.blocks[0].elements, p.blocks[0].elements);
  assert.equal(q.blocks[0].look, p.blocks[0].look);
  assert.equal(q.blocks[0].style.font, templates[2].font);
});
test(
  "Team authentication, ownership, conflicts, budget and logout",
  { timeout: 15000 },
  async (t) => {
    const server = spawn(process.execPath, ["server.mjs"], {
      env: {
        ...process.env,
        HOST: "127.0.0.1",
        PORT: "4187",
        DB_PATH: ":memory:",
        INVITE_CODE: "test",
        PUBLIC_ORIGIN: "",
        MODEL_PROVIDER: "openai",
        OPENAI_API_KEY: "fake",
        AI_BUDGET_USD: "0.001",
      },
    });
    t.after(() => server.kill());
    await once(server.stdout, "data");
    const request = (path, method = "GET", body, cookie = "") =>
      fetch("http://127.0.0.1:4187/api/v1/" + path, {
        method,
        headers: { "X-Forma": "1", "Content-Type": "application/json", cookie },
        body: JSON.stringify(body),
      });
    const account = {
      name: "account1",
      password: "pass-for-test",
      register: true,
    };
    assert.equal((await request("items")).status, 401);
    assert.equal((await request("auth", "POST", account)).status, 403);
    const login = async (opt) =>
      (
        await request("auth", "POST", { ...account, invite: "test", ...opt })
      ).headers
        .get("set-cookie")
        .split(";")[0];
    let a = await login(),
      b = await login({ name: "account2" });
    const p = makeProject(0),
      path = "items/" + p.id;
    assert.equal((await request(path, "PUT", p, a)).status, 200);
    assert.equal((await request(path, "GET", undefined, b)).status, 404);
    assert.equal((await request(path, "PUT", p, a)).status, 409);
    assert.equal(
      (
        await request(
          "agent",
          "POST",
          { prompt: "test", stage: "frame", context: "" },
          a,
        )
      ).status,
      402,
    );
    assert.equal(
      (await request("session", "DELETE", undefined, a)).status,
      200,
    );
    assert.equal((await request(path, "GET", undefined, a)).status, 401);
    a = await login({ register: false });
    assert.equal((await request(path, "GET", undefined, a)).status, 200);
    await request(path, "DELETE", undefined, a);
    assert.deepEqual(
      await (await request("items", "GET", undefined, a)).json(),
      [],
    );
  },
);
