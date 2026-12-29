// Test met een nep-AI wat je met het echte model niet kunt afdwingen: foute AI-output.
import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

const GOOD = { summary: "Fout.", cause: "Oorzaak.", fix: ["Stap"], example: null };

const HANG = Symbol("AI antwoordt nooit");

// Een lijst geeft per poging een ander antwoord.
async function call(contents, { limited = false } = {}) {
  const queue = [contents].flat();
  let aiCalls = 0;
  const env = {
    RATE_LIMITER: { limit: async () => ({ success: !limited }) },
    AI: {
      run: async () => {
        const content = queue[Math.min(aiCalls, queue.length - 1)];
        aiCalls++;
        if (content instanceof Error) throw content;
        if (content === HANG) return new Promise(() => {});
        return { choices: [{ message: { content } }] };
      },
    },
  };
  const res = await worker.fetch(
    new Request("http://localhost/explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Get-Foo : not recognized" }),
    }),
    env,
  );
  return { res, body: await res.json(), aiCalls };
}

test("geldige AI-output geeft 200 en alleen de afgesproken velden", async () => {
  const { res, body, aiCalls } = await call(JSON.stringify({ ...GOOD, extra: 1 }));
  assert.equal(res.status, 200);
  assert.equal(aiCalls, 1);
  assert.deepEqual(body, GOOD);
});

const INVALID = {
  "geen JSON": "Sorry, dat kan ik niet.",
  "afgekapte JSON": '{"summary":"Fout',
  "lege content": null,
  "ontbrekend veld": JSON.stringify({ ...GOOD, cause: undefined }),
  "vier stappen": JSON.stringify({ ...GOOD, fix: ["a", "b", "c", "d"] }),
  "fix is tekst": JSON.stringify({ ...GOOD, fix: "a" }),
  "example is getal": JSON.stringify({ ...GOOD, example: 5 }),
};

for (const [name, content] of Object.entries(INVALID)) {
  test(`ongeldige AI-output (${name}) geeft 502`, async () => {
    const { res, body } = await call(content);
    assert.equal(res.status, 502);
    assert.equal(body.error.code, "invalid_ai_output");
    assert.equal(res.headers.get("Access-Control-Allow-Origin"), "*");
  });
}

test("een mislukte AI-aanroep geeft 502", async () => {
  const { res, body, aiCalls } = await call(new Error("stuk"));
  assert.equal(aiCalls, 2);
  assert.equal(res.status, 502);
  assert.equal(body.error.code, "ai_unavailable");
});

test("bij rate limiting wordt de AI niet aangeroepen", async () => {
  const { res, aiCalls } = await call(JSON.stringify(GOOD), { limited: true });
  assert.equal(res.status, 429);
  assert.equal(res.headers.get("Retry-After"), "60");
  assert.equal(aiCalls, 0);
});

test("een AI die niet antwoordt geeft na 30 seconden 502", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const pending = call(HANG);
  await new Promise((resolve) => setImmediate(resolve));
  t.mock.timers.tick(30_000);
  const { res, body } = await pending;
  assert.equal(res.status, 502);
  assert.equal(body.error.code, "ai_unavailable");
});

for (const [name, bad] of Object.entries({ "ongeldige output": "geen JSON", "een fout": new Error("stuk") })) {
  test(`na ${name} lukt de tweede poging`, async () => {
    const { res, body, aiCalls } = await call([bad, JSON.stringify(GOOD)]);
    assert.equal(res.status, 200);
    assert.deepEqual(body, GOOD);
    assert.equal(aiCalls, 2);
  });
}

test("een hangende eerste poging krijgt na 7 seconden een tweede", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const pending = call([HANG, JSON.stringify(GOOD)]);
  await new Promise((resolve) => setImmediate(resolve));
  t.mock.timers.tick(7_000);
  const { res, aiCalls } = await pending;
  assert.equal(res.status, 200);
  assert.equal(aiCalls, 2);
});
