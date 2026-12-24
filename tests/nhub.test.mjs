import test from "node:test";
import assert from "node:assert/strict";
import { runAgent } from "../agent.mjs";
test("NHUB sends the chosen Claude model and accepts fenced JSON without sending its key back", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://api.nhubcode.io.vn/v1/chat/completions");
    assert.equal(init.headers.Authorization, "Bearer test-key");
    assert.equal(init.redirect, "error");
    const body = JSON.parse(init.body);
    assert.equal(body.model, "claude-opus-5.5-high");
    assert.equal(
      body.messages[0].content[1].image_url.url,
      "data:image/jpeg;base64,YQ==",
    );
    return Response.json({
      choices: [{ message: { content: '```json\n{"title":"Demo"}\n```' } }],
      usage: { prompt_tokens: 102, completion_tokens: 48 },
    });
  });
  const result = await runAgent({
    model: "nhub",
    stage: "frame",
    key: "test-key",
    images: ["data:image/jpeg;base64,YQ=="],
    context: "",
    prompt: "test",
  });
  assert.equal(result.plan.title, "Demo");
  assert.equal(result.tokens, 150);
  assert.ok(!JSON.stringify(result).includes("test-key"));
});
test("NHUB errors exclude provider response bodies", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response("private", { status: 401 }),
  );
  await assert.rejects(
    () =>
      runAgent({
        model: "nhub",
        stage: "style",
        key: "fake",
        images: [],
        context: "",
        prompt: "test",
      }),
    { message: "NHUB HTTP 401" },
  );
});
test("NHUB parses SSE streaming responses and token usage cleanly", async (t) => {
  t.mock.method(globalThis, "fetch", async (_url, init) => {
    const body = JSON.parse(init.body);
    assert.equal(body.stream, true);
    const sse =
      'data: {"model":"claude-opus-5.5","choices":[{"delta":{"content":"{\\"title\\":"}}]}\n\n' +
      'data: {"model":"claude-opus-5.5","choices":[{"delta":{"content":"\\"Stream OK\\"}"}}]}\n\n' +
      'data: {"model":"claude-opus-5.5","choices":[{"delta":{},"finish_reason":"stop"}],"usage":{"prompt_tokens":40,"completion_tokens":12,"total_tokens":52}}\n\n' +
      "data: [DONE]\n\n";
    return new Response(sse, {
      status: 200,
      headers: { "content-type": "text/event-stream; charset=utf-8" },
    });
  });
  const result = await runAgent({
    model: "nhub",
    stage: "frame",
    key: "secret-stream-key",
    images: [],
    context: "",
    prompt: "test",
  });
  assert.equal(result.plan.title, "Stream OK");
  assert.equal(result.model, "claude-opus-5.5");
  assert.equal(result.tokens, 52);
  assert.ok(!JSON.stringify(result).includes("secret-stream-key"));
});
