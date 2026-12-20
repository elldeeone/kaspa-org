import assert from "node:assert/strict";
import test from "node:test";

import {
  normalizeAskAnswer,
  sanitizeReferences,
} from "../../src/app/api/ask/answer.ts";
import {
  getAskApiKey,
  getAskApiUrl,
  MAX_QUESTION_LENGTH,
} from "../../src/app/api/ask/config.ts";
import {
  mapLabHttpError,
  mapLabStreamError,
} from "../../src/app/api/ask/errors.ts";
import { extractAskInput } from "../../src/app/api/ask/messages.ts";
import {
  readBoundedText,
  validateAskRequestHeaders,
} from "../../src/app/api/ask/requestGuard.ts";
import {
  createSseParser,
  formatSseComment,
  formatSseEvent,
} from "../../src/app/api/ask/sse.ts";

test("config resolves KASPA_LAB_* with fallback to legacy KASPA_NEWS_ASK_* env vars", () => {
  const original = {
    KASPA_LAB_API_KEY: process.env.KASPA_LAB_API_KEY,
    KASPA_LAB_API_URL: process.env.KASPA_LAB_API_URL,
    KASPA_NEWS_ASK_API_KEY: process.env.KASPA_NEWS_ASK_API_KEY,
    KASPA_NEWS_ASK_API_URL: process.env.KASPA_NEWS_ASK_API_URL,
  };

  try {
    delete process.env.KASPA_LAB_API_KEY;
    delete process.env.KASPA_LAB_API_URL;
    delete process.env.KASPA_NEWS_ASK_API_KEY;
    delete process.env.KASPA_NEWS_ASK_API_URL;

    assert.equal(getAskApiKey(), undefined);
    assert.equal(getAskApiUrl(), "https://lab-api.kaspa.news/v1/ask");

    process.env.KASPA_NEWS_ASK_API_KEY = "legacy_key";
    process.env.KASPA_NEWS_ASK_API_URL = "https://legacy.example/ask";
    assert.equal(getAskApiKey(), "legacy_key");
    assert.equal(getAskApiUrl(), "https://legacy.example/ask");

    process.env.KASPA_LAB_API_KEY = "klab_primary_key";
    process.env.KASPA_LAB_API_URL = "https://lab-api.example/v1/ask";
    assert.equal(getAskApiKey(), "klab_primary_key");
    assert.equal(getAskApiUrl(), "https://lab-api.example/v1/ask");
  } finally {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  }
});

test("extractAskInput maps multi-turn messages to the last 3 Knowledge Lab history pairs", () => {
  const result = extractAskInput({
    messages: [
      { role: "system", content: "ignored" },
      { role: "user", content: "Turn 1?" },
      { role: "assistant", content: "Answer 1" },
      { role: "user", content: "Turn 2?" },
      { role: "assistant", content: "Answer 2" },
      { role: "user", content: "Turn 3?" },
      { role: "assistant", content: "Answer 3" },
      { role: "user", content: "Turn 4?" },
      { role: "assistant", content: "Answer 4" },
      { role: "user", content: "  Final follow-up?  " },
    ],
  });

  assert.deepEqual(result, {
    ok: true,
    question: "Final follow-up?",
    history: [
      { q: "Turn 2?", a: "Answer 2" },
      { q: "Turn 3?", a: "Answer 3" },
      { q: "Turn 4?", a: "Answer 4" },
    ],
  });
});

test("extractAskInput rejects empty and oversized questions", () => {
  assert.deepEqual(extractAskInput({ messages: [] }), {
    ok: false,
    error: "A question is required",
  });

  const tooLong = extractAskInput({
    question: "a".repeat(MAX_QUESTION_LENGTH + 1),
  });
  assert.equal(tooLong.ok, false);
  if (!tooLong.ok) {
    assert.match(tooLong.error, /12,000/);
  }
});

test("sanitizeReferences accepts only valid https URLs and integer numbers", () => {
  const sanitized = sanitizeReferences([
    { n: 1, label: "Valid", url: "https://github.com/kaspanet/rusty-kaspa" },
    { n: 2, label: "Insecure", url: "http://example.com" },
    { n: 3, label: "Unsafe", url: "javascript:alert(1)" },
    { n: 0, label: "Zero", url: "https://example.com" },
    { n: 4, label: "   ", url: "https://example.com" },
  ]);

  assert.deepEqual(sanitized, [
    { n: 1, label: "Valid", url: "https://github.com/kaspanet/rusty-kaspa" },
  ]);
});

test("normalizeAskAnswer linkifies citations, preserves code/links, and deduplicates Sources", () => {
  const refs = sanitizeReferences([
    {
      n: 1,
      label: "Research paper",
      url: "https://github.com/kaspanet/research/blob/main/ghostdag/Ghostdag.pdf",
    },
    {
      n: 2,
      label: "Research paper",
      url: "https://github.com/kaspanet/research/blob/main/ghostdag/Ghostdag.pdf",
    },
    {
      n: 3,
      label: "Source [core]",
      url: "https://github.com/kaspanet/rusty-kaspa/blob/main/constants(1).rs",
    },
  ]);

  const input =
    "Kaspa uses GHOSTDAG [1][2]. Check `[1]` and [Rusty Kaspa](https://github.com/kaspanet/rusty-kaspa) [3].\n\n[1]: https://example.com/ref-def";

  const output = normalizeAskAnswer(input, refs);

  assert.equal(
    output,
    [
      "Kaspa uses GHOSTDAG [\\[1\\]](https://github.com/kaspanet/research/blob/main/ghostdag/Ghostdag.pdf)[\\[2\\]](https://github.com/kaspanet/research/blob/main/ghostdag/Ghostdag.pdf). Check `[1]` and [Rusty Kaspa](https://github.com/kaspanet/rusty-kaspa) [\\[3\\]](https://github.com/kaspanet/rusty-kaspa/blob/main/constants%281%29.rs).",
      "",
      "[1]: https://example.com/ref-def",
      "",
      "### Sources",
      "- [1, 2] [Research paper](https://github.com/kaspanet/research/blob/main/ghostdag/Ghostdag.pdf)",
      "- [3] [Source \\[core\\]](https://github.com/kaspanet/rusty-kaspa/blob/main/constants%281%29.rs)",
    ].join("\n"),
  );
});

test("validateAskRequestHeaders blocks non-JSON, cross-site, mismatched Origin, and oversized Content-Length", () => {
  assert.equal(
    validateAskRequestHeaders(
      new Headers({
        "content-type": "application/json",
        host: "kaspa.org",
        origin: "https://kaspa.org",
        "sec-fetch-site": "same-origin",
      }),
    ),
    null,
  );

  assert.equal(
    validateAskRequestHeaders(new Headers({ "content-type": "text/plain" }))
      ?.status,
    415,
  );

  assert.equal(
    validateAskRequestHeaders(
      new Headers({
        "content-type": "application/json",
        "sec-fetch-site": "cross-site",
      }),
    )?.status,
    403,
  );

  assert.equal(
    validateAskRequestHeaders(
      new Headers({
        "content-type": "application/json",
        host: "kaspa.org",
        origin: "https://evil.example",
      }),
    )?.status,
    403,
  );

  assert.equal(
    validateAskRequestHeaders(
      new Headers({
        "content-type": "application/json",
        "content-length": "999999",
      }),
    )?.status,
    413,
  );
});

test("readBoundedText rejects bodies exceeding maxBytes", async () => {
  const okRequest = new Request("https://kaspa.org/api/ask", {
    method: "POST",
    body: JSON.stringify({ question: "What is Kaspa?" }),
  });
  const okResult = await readBoundedText(okRequest, 128);
  assert.equal(okResult.ok, true);

  const bigRequest = new Request("https://kaspa.org/api/ask", {
    method: "POST",
    body: "x".repeat(256),
  });
  const bigResult = await readBoundedText(bigRequest, 128);
  assert.equal(bigResult.ok, false);
  if (!bigResult.ok) {
    assert.equal(bigResult.failure.status, 413);
  }
});

test("mapLabHttpError hides internal account/billing errors while forwarding safe user errors", () => {
  const declined = mapLabHttpError(
    422,
    JSON.stringify({
      code: "declined",
      error: "Sorry, this one can't be answered here.",
    }),
  );
  assert.deepEqual(declined, {
    status: 422,
    code: "declined",
    error: "Sorry, this one can't be answered here.",
  });

  const rateLimited = mapLabHttpError(
    429,
    JSON.stringify({
      code: "rate_limited",
      error: "Too many requests",
      retry_after: 15,
    }),
  );
  assert.equal(rateLimited.status, 429);
  assert.equal(rateLimited.code, "rate_limited");
  assert.equal(rateLimited.retryAfter, 15);

  const invalidKey = mapLabHttpError(
    401,
    JSON.stringify({
      code: "invalid_key",
      error: "A valid API key is required: Authorization: Bearer klab_...",
    }),
  );
  assert.deepEqual(invalidKey, {
    status: 503,
    code: "service_unavailable",
    error: "Kaspa AI is temporarily unavailable.",
  });

  const paused = mapLabHttpError(
    403,
    JSON.stringify({ code: "paused", error: "This account is paused." }),
  );
  assert.equal(paused.status, 503);
  assert.equal(paused.error, "Kaspa AI is temporarily unavailable.");

  const streamDeclined = mapLabStreamError("declined", "Please rephrase.");
  assert.deepEqual(streamDeclined, {
    code: "declined",
    error: "Please rephrase.",
  });
});

test("createSseParser handles chunk splits, keep-alive comments, token, and done frames", () => {
  const parser = createSseParser();

  const streamPayload =
    formatSseComment("still working") +
    formatSseEvent("token", "Hello ") +
    formatSseEvent("token", "Kaspa!") +
    formatSseEvent("done", { id: "req_1234", answer: "Hello Kaspa!" });

  const frames = [
    ...parser.push(streamPayload.slice(0, 27)),
    ...parser.push(streamPayload.slice(27, 65)),
    ...parser.push(streamPayload.slice(65)),
    ...parser.flush(),
  ];

  assert.deepEqual(frames, [
    { kind: "comment", text: "still working" },
    { kind: "event", event: "token", data: '"Hello "' },
    { kind: "event", event: "token", data: '"Kaspa!"' },
    {
      kind: "event",
      event: "done",
      data: '{"id":"req_1234","answer":"Hello Kaspa!"}',
    },
  ]);
});

test("Lab video titles and timestamp links survive normalization", () => {
  const url = "https://www.youtube.com/watch?v=v1FWc5r-Ub0&t=489s";
  const refs = sanitizeReferences([
    { n: 14, title: "Interview", url, date: "2026-11-17" },
  ]);
  assert.equal(
    normalizeAskAnswer("Talk [14]", refs),
    `Talk [\\[14\\]](${url})\n\n### Sources\n- [14] [Interview · 2026-11-17](${url})`,
  );
});
