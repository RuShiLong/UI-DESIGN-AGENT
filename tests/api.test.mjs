import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { applySkin, STYLE_PRESETS, makeProject } from "../src/design.js";

test("A style change preserves locked blocks, content and layout", () => {
  const p = makeProject(null, "Giới thiệu tai nghe", true);
  p.blocks[1].locked = true;
  const q = applySkin(p, STYLE_PRESETS[1]);
  assert.equal(q.frame, false);
  assert.deepEqual(q.blocks[1], p.blocks[1]);
  assert.deepEqual(q.blocks[0].elements, p.blocks[0].elements);
  assert.equal(q.blocks[0].style.font, STYLE_PRESETS[1].font);
});

test(
  "Team authentication, ownership, custom templates/wireframes, conflicts, budget and logout",
  { timeout: 15000 },
  async (t) => {
    const server = spawn(process.execPath, ["server.mjs"], {
      env: {
        ...process.env,
        HOST: "127.0.0.1",
        PORT: "4187",
        DB_ENGINE: "sqlite",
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
        body: body !== undefined ? JSON.stringify(body) : undefined,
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

    // Check /me exposes dbEngine
    const meRes = await (await request("me", "GET", undefined, a)).json();
    assert.equal(meRes.dbEngine, "sqlite");

    // Project CRUD & ownership & optimistic lock
    const p = makeProject(null, "Dự án kiểm thử", true),
      path = "items/" + p.id;
    assert.equal((await request(path, "PUT", p, a)).status, 200);
    assert.equal((await request(path, "GET", undefined, b)).status, 404);
    assert.equal((await request(path, "PUT", p, a)).status, 409);

    // User HTML template & Forma block wireframe CRUD
    const htmlTpl = {
      id: "tpl-html-test",
      kind: "template",
      name: "Landing Kiến Trúc",
      topicId: "business",
      format: "html",
      html: "<!doctype html><html><body><h1>Kiến trúc</h1></body></html>",
      theme: 0,
    };
    assert.equal(
      (await request("items/tpl-html-test", "PUT", htmlTpl, a)).status,
      200,
    );
    assert.equal(
      (
        await request(
          "items/tpl-bad-html",
          "PUT",
          { ...htmlTpl, id: "tpl-bad-html", html: "   " },
          a,
        )
      ).status,
      400,
    );
    const wfItem = {
      id: "wf-block-test",
      kind: "wireframe",
      name: "Khung SaaS",
      topicId: "saas",
      format: "blocks",
      blocks: p.blocks,
      theme: 0,
    };
    assert.equal(
      (await request("items/wf-block-test", "PUT", wfItem, a)).status,
      200,
    );

    // User custom Website Effect CRUD
    const fxItem = {
      id: "ufx-btn-test",
      kind: "effect",
      name: "Nút ánh sáng trượt",
      category: "button",
      interaction: "hover",
      html: '<button class="fx">Thử</button>',
      css: ".fx { transition: transform 200ms ease; }",
      js: "",
      theme: 0,
    };
    assert.equal(
      (await request("items/ufx-btn-test", "PUT", fxItem, a)).status,
      200,
    );
    assert.equal(
      (
        await request(
          "items/ufx-bad",
          "PUT",
          { ...fxItem, id: "ufx-bad", html: "   " },
          a,
        )
      ).status,
      400,
    );

    const listed = await (await request("items", "GET", undefined, a)).json();
    const listedHtml = listed.find((x) => x.id === "tpl-html-test");
    assert.equal(listedHtml?.topicId, "business");
    assert.equal(listedHtml?.format, "html");
    const listedWf = listed.find((x) => x.id === "wf-block-test");
    assert.equal(listedWf?.topicId, "saas");
    assert.equal(listedWf?.format, "blocks");
    const listedFx = listed.find((x) => x.id === "ufx-btn-test");
    assert.equal(listedFx?.category, "button");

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
    await request("items/tpl-html-test", "DELETE", undefined, a);
    await request("items/wf-block-test", "DELETE", undefined, a);
    await request("items/ufx-btn-test", "DELETE", undefined, a);
    assert.deepEqual(
      await (await request("items", "GET", undefined, a)).json(),
      [],
    );
  },
);
