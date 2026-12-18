import { createSseParser } from "../../api/ask/sse";
import { ASK_API_PATH, LOADING_MESSAGE_KEYS } from "./constants";
import type { ChatRequestMessage } from "./types";

type AskResponseBody = {
  answer?: unknown;
  rawAnswer?: unknown;
  code?: unknown;
  error?: unknown;
};

type AskStreamErrorBody = {
  code?: unknown;
  error?: unknown;
};

export type AskAnswerResult = {
  answer: string;
  rawAnswer: string;
};

export type RequestKaspaAnswerOptions = {
  onToken?: (partialAnswer: string) => void;
  signal?: AbortSignal;
  simple?: boolean;
};

export class AskRequestError extends Error {
  readonly code: string | undefined;
  readonly userMessage: string | undefined;

  constructor(
    message: string,
    options?: { code?: string; userMessage?: string },
  ) {
    super(message);
    this.name = "AskRequestError";
    this.code = options?.code;
    this.userMessage = options?.userMessage;
  }
}

const USER_ACTIONABLE_CODES = new Set([
  "declined",
  "rate_limited",
  "too_many_at_once",
  "bad_request",
]);

function extractUserMessage(
  code: string | undefined,
  error: unknown,
): string | undefined {
  if (!code || !USER_ACTIONABLE_CODES.has(code)) {
    return undefined;
  }

  return typeof error === "string" && error.trim() ? error.trim() : undefined;
}

export function getNextLoadingMessageIndex(current: number): number {
  if (LOADING_MESSAGE_KEYS.length <= 1) {
    return current;
  }

  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);

  let next = bytes[0] % LOADING_MESSAGE_KEYS.length;
  if (next === current) {
    next = (next + 1) % LOADING_MESSAGE_KEYS.length;
  }

  return next;
}

async function readStreamedAnswer(
  response: Response,
  onToken?: (partialAnswer: string) => void,
): Promise<AskAnswerResult> {
  if (!response.body) {
    throw new AskRequestError("Chat failed: empty stream body");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const parser = createSseParser();
  let shown = "";
  let finalResult: AskAnswerResult | null = null;

  const processFrames = (frames: ReturnType<typeof parser.push>) => {
    for (const frame of frames) {
      if (frame.kind !== "event") {
        continue;
      }

      if (frame.event === "token") {
        try {
          const piece = JSON.parse(frame.data) as unknown;
          if (typeof piece === "string" && piece) {
            shown += piece;
            onToken?.(shown);
          }
        } catch {
          // Ignore malformed token chunk; done carries the complete answer.
        }
        continue;
      }

      if (frame.event === "done") {
        let payload: AskResponseBody;
        try {
          payload = JSON.parse(frame.data) as AskResponseBody;
        } catch {
          throw new AskRequestError("Chat failed: invalid done payload");
        }

        if (typeof payload.answer !== "string") {
          throw new AskRequestError("Chat failed: invalid done payload");
        }

        finalResult = {
          answer: payload.answer,
          rawAnswer:
            typeof payload.rawAnswer === "string"
              ? payload.rawAnswer
              : payload.answer,
        };
        continue;
      }

      if (frame.event === "error") {
        let payload: AskStreamErrorBody = {};
        try {
          payload = JSON.parse(frame.data) as AskStreamErrorBody;
        } catch {
          // Fallback to generic stream error below.
        }
        const code =
          typeof payload.code === "string" ? payload.code : undefined;
        const errorText =
          typeof payload.error === "string"
            ? payload.error
            : "Chat stream failed";
        throw new AskRequestError(errorText, {
          code,
          userMessage: extractUserMessage(code, errorText),
        });
      }
    }
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      processFrames(parser.push(decoder.decode(value, { stream: true })));
    }

    processFrames(parser.push(decoder.decode()));
    processFrames(parser.flush());
  } finally {
    reader.releaseLock();
  }

  if (!finalResult) {
    throw new AskRequestError("Chat failed: incomplete stream", {
      code: "incomplete_stream",
    });
  }

  return finalResult;
}

export async function requestKaspaAnswer(
  messages: ChatRequestMessage[],
  options?: RequestKaspaAnswerOptions,
): Promise<AskAnswerResult> {
  const response = await fetch(ASK_API_PATH, {
    method: "POST",
    headers: {
      Accept: "text/event-stream, application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messages,
      stream: true,
      ...(options?.simple ? { simple: true } : {}),
    }),
    signal: options?.signal,
  });

  if (!response.ok) {
    const body = await response.text();
    let code: string | undefined;
    let errorText: unknown;

    try {
      const parsed = JSON.parse(body) as AskResponseBody;
      code = typeof parsed.code === "string" ? parsed.code : undefined;
      errorText = parsed.error;
    } catch {
      // Non-JSON error body.
    }

    throw new AskRequestError(`Chat failed: ${response.status} - ${body}`, {
      code,
      userMessage: extractUserMessage(code, errorText),
    });
  }

  const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
  if (contentType.includes("text/event-stream")) {
    return readStreamedAnswer(response, options?.onToken);
  }

  const data = (await response.json()) as AskResponseBody;
  if (typeof data.answer !== "string") {
    throw new AskRequestError("Chat failed: invalid answer response");
  }

  return {
    answer: data.answer,
    rawAnswer:
      typeof data.rawAnswer === "string" ? data.rawAnswer : data.answer,
  };
}
