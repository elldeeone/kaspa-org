import { isKaspaAiEnabled, KASPA_AI_DISABLED_MESSAGE } from "../../aiFeature";
import { normalizeAskAnswer, sanitizeReferences } from "./answer";
import { getAskApiKey, getAskApiUrl, MAX_UPSTREAM_BODY_BYTES } from "./config";
import {
  mapLabHttpError,
  mapLabStreamError,
  type MappedLabError,
} from "./errors";
import {
  postKaspaLabAsk,
  type KaspaLabAskPayload,
  type KaspaLabResult,
} from "./kaspaLab";
import { extractAskInput, type AskRequestBody } from "./messages";
import { readBoundedText, validateAskRequestHeaders } from "./requestGuard";
import { createSseParser, formatSseComment, formatSseEvent } from "./sse";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type KaspaLabAnswerPayload = {
  id?: unknown;
  answer?: unknown;
  references?: unknown;
  sources?: unknown;
};

type KaspaLabStreamErrorPayload = {
  code?: unknown;
  message?: unknown;
};

function jsonError(
  message: string,
  status: number,
  extra?: { code?: string; retryAfter?: number },
): Response {
  const headers = new Headers();
  if (extra?.retryAfter) {
    headers.set("Retry-After", String(extra.retryAfter));
  }

  return Response.json(
    {
      error: message,
      ...(extra?.code ? { code: extra.code } : {}),
      ...(extra?.retryAfter ? { retryAfter: extra.retryAfter } : {}),
    },
    { status, headers },
  );
}

function mappedErrorResponse(mapped: MappedLabError): Response {
  return jsonError(mapped.error, mapped.status, {
    code: mapped.code,
    retryAfter: mapped.retryAfter,
  });
}

function formatLabAnswerPayload(body: KaspaLabAnswerPayload): {
  answer: string;
  rawAnswer: string;
  requestId: string | null;
} | null {
  if (typeof body.answer !== "string") {
    return null;
  }

  const references = sanitizeReferences(body.references ?? body.sources);
  return {
    answer: normalizeAskAnswer(body.answer, references),
    rawAnswer: body.answer,
    requestId: typeof body.id === "string" ? body.id : null,
  };
}

function createProxiedSseResponse(
  upstreamStream: Extract<KaspaLabResult, { kind: "stream" }>["stream"],
  upstreamController: AbortController,
  cleanupAbortListener: () => void,
): Response {
  const encoder = new TextEncoder();

  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      const parser = createSseParser();
      let closed = false;
      let completed = false;

      const closeStream = () => {
        if (closed) {
          return;
        }
        closed = true;
        cleanupAbortListener();
        try {
          controller.close();
        } catch {
          // Stream already closed.
        }
      };

      const enqueueText = (text: string) => {
        if (closed) {
          return;
        }
        controller.enqueue(encoder.encode(text));
      };

      const handleFrames = (frames: ReturnType<typeof parser.push>) => {
        for (const frame of frames) {
          if (frame.kind === "comment") {
            enqueueText(formatSseComment(frame.text || "still working"));
            continue;
          }

          if (frame.event === "token") {
            try {
              const piece = JSON.parse(frame.data) as unknown;
              if (typeof piece === "string") {
                enqueueText(formatSseEvent("token", piece));
              }
            } catch {
              // Skip malformed token chunk.
            }
            continue;
          }

          if (frame.event === "done") {
            try {
              const parsed = JSON.parse(frame.data) as KaspaLabAnswerPayload;
              const formatted = formatLabAnswerPayload(parsed);
              if (formatted) {
                completed = true;
                enqueueText(formatSseEvent("done", formatted));
              } else {
                completed = true;
                enqueueText(
                  formatSseEvent("error", {
                    code: "lab_error",
                    error:
                      "Kaspa AI returned an invalid answer. Please try again.",
                  }),
                );
              }
            } catch {
              completed = true;
              enqueueText(
                formatSseEvent("error", {
                  code: "lab_error",
                  error:
                    "Kaspa AI returned an invalid answer. Please try again.",
                }),
              );
            }
            continue;
          }

          if (frame.event === "error") {
            completed = true;
            try {
              const parsed = JSON.parse(
                frame.data,
              ) as KaspaLabStreamErrorPayload;
              enqueueText(
                formatSseEvent(
                  "error",
                  mapLabStreamError(parsed.code, parsed.message),
                ),
              );
            } catch {
              enqueueText(
                formatSseEvent("error", mapLabStreamError("lab_error", "")),
              );
            }
          }
        }
      };

      const emitIncompleteIfNeeded = () => {
        if (!completed && !upstreamController.signal.aborted) {
          completed = true;
          enqueueText(
            formatSseEvent("error", {
              code: "incomplete_stream",
              error: "The answer stream ended early. Please try again.",
            }),
          );
        }
      };

      upstreamStream.setEncoding("utf8");

      upstreamStream.on("data", (chunk: string) => {
        handleFrames(parser.push(chunk));
      });

      upstreamStream.on("end", () => {
        handleFrames(parser.flush());
        emitIncompleteIfNeeded();
        closeStream();
      });

      upstreamStream.on("aborted", () => {
        emitIncompleteIfNeeded();
        closeStream();
      });

      upstreamStream.on("close", () => {
        emitIncompleteIfNeeded();
        closeStream();
      });

      upstreamStream.on("error", () => {
        if (!completed && !upstreamController.signal.aborted) {
          completed = true;
          enqueueText(
            formatSseEvent("error", mapLabStreamError("lab_error", "")),
          );
        }
        closeStream();
      });
    },
    cancel() {
      cleanupAbortListener();
      upstreamController.abort();
      upstreamStream.destroy();
    },
  });

  return new Response(body, {
    status: 200,
    headers: {
      "Cache-Control": "no-cache, no-transform",
      "Content-Type": "text/event-stream; charset=utf-8",
      "X-Accel-Buffering": "no",
    },
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!isKaspaAiEnabled) {
    return jsonError(KASPA_AI_DISABLED_MESSAGE, 503);
  }

  const headerFailure = validateAskRequestHeaders(request.headers);
  if (headerFailure) {
    return jsonError(headerFailure.error, headerFailure.status, {
      code: headerFailure.code,
    });
  }

  const apiKey = getAskApiKey();
  if (!apiKey) {
    return jsonError("Missing KASPA_LAB_API_KEY", 500);
  }

  const bodyRead = await readBoundedText(request);
  if (!bodyRead.ok) {
    return jsonError(bodyRead.failure.error, bodyRead.failure.status, {
      code: bodyRead.failure.code,
    });
  }

  let body: AskRequestBody;
  try {
    const parsed = JSON.parse(bodyRead.text) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return jsonError("Invalid JSON body", 400, { code: "bad_request" });
    }
    body = parsed as AskRequestBody;
  } catch {
    return jsonError("Invalid JSON body", 400, { code: "bad_request" });
  }

  const extracted = extractAskInput(body);
  if (!extracted.ok) {
    return jsonError(extracted.error, 400, { code: "bad_request" });
  }

  const wantsStream =
    body.stream === true ||
    (body.stream !== false &&
      (request.headers.get("accept")?.includes("text/event-stream") ?? false));

  const payload: KaspaLabAskPayload = {
    question: extracted.question,
    ...(extracted.history.length > 0 ? { history: extracted.history } : {}),
    references: true,
    ...(body.simple === true ? { simple: true } : {}),
    stream: wantsStream,
  };

  if (Buffer.byteLength(JSON.stringify(payload)) > MAX_UPSTREAM_BODY_BYTES) {
    return jsonError("Request body is too large", 413, { code: "bad_request" });
  }

  const upstreamController = new AbortController();
  const abortUpstream = () => upstreamController.abort();
  const cleanupAbortListener = () =>
    request.signal.removeEventListener("abort", abortUpstream);
  request.signal.addEventListener("abort", abortUpstream, { once: true });

  let askResult: KaspaLabResult;
  try {
    askResult = await postKaspaLabAsk(
      getAskApiUrl(),
      apiKey,
      payload,
      upstreamController.signal,
    );
  } catch {
    cleanupAbortListener();
    return jsonError("Failed to reach the Kaspa Knowledge Lab API", 502, {
      code: "lab_error",
    });
  }

  if (askResult.kind === "stream") {
    return createProxiedSseResponse(
      askResult.stream,
      upstreamController,
      cleanupAbortListener,
    );
  }

  cleanupAbortListener();

  if (!askResult.ok) {
    return mappedErrorResponse(
      mapLabHttpError(askResult.status, askResult.text, askResult.retryAfter),
    );
  }

  let answerBody: KaspaLabAnswerPayload;
  try {
    answerBody = JSON.parse(askResult.text) as KaspaLabAnswerPayload;
  } catch {
    return jsonError("Knowledge Lab API returned invalid JSON", 502, {
      code: "lab_error",
    });
  }

  const formatted = formatLabAnswerPayload(answerBody);
  if (!formatted) {
    return jsonError("Knowledge Lab API returned an invalid answer", 502, {
      code: "lab_error",
    });
  }

  return Response.json(formatted);
}
