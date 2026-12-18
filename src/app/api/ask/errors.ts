const DEFAULT_UNAVAILABLE_MESSAGE = "Kaspa AI is temporarily unavailable.";

export type MappedLabError = {
  code: string;
  error: string;
  retryAfter?: number;
  status: number;
};

type RawLabErrorBody = {
  code?: unknown;
  error?: unknown;
  message?: unknown;
  retry_after?: unknown;
};

const DEFAULT_DECLINED_MESSAGE =
  "Sorry, this question couldn't be answered as asked. Try rephrasing it or asking a more specific Kaspa question.";
const DEFAULT_RATE_LIMITED_MESSAGE =
  "Too many questions right now. Please wait a moment and try again.";
const DEFAULT_UPSTREAM_ERROR_MESSAGE =
  "Kaspa AI couldn't answer right now. Please try again in a moment.";

function parseRetryAfter(
  bodyValue: unknown,
  headerValue?: string,
): number | undefined {
  if (
    typeof bodyValue === "number" &&
    Number.isInteger(bodyValue) &&
    bodyValue >= 1
  ) {
    return bodyValue;
  }

  if (headerValue) {
    const parsed = Number.parseInt(headerValue, 10);
    if (Number.isInteger(parsed) && parsed >= 1) {
      return parsed;
    }
  }

  return undefined;
}

export function parseRawLabError(text: string): RawLabErrorBody {
  try {
    const parsed = JSON.parse(text) as unknown;
    if (parsed && typeof parsed === "object") {
      return parsed as RawLabErrorBody;
    }
  } catch {
    // Non-JSON error body from upstream or proxy.
  }

  return {};
}

export function mapLabHttpError(
  status: number,
  bodyText: string,
  retryAfterHeader?: string,
): MappedLabError {
  const parsed = parseRawLabError(bodyText);
  const code = typeof parsed.code === "string" ? parsed.code : "";
  const rawMessage =
    typeof parsed.error === "string" && parsed.error.trim()
      ? parsed.error.trim()
      : typeof parsed.message === "string" && parsed.message.trim()
        ? parsed.message.trim()
        : "";
  const retryAfter = parseRetryAfter(parsed.retry_after, retryAfterHeader);

  if (code === "bad_request" || status === 400) {
    return {
      status: 400,
      code: "bad_request",
      error: rawMessage || "Please enter a valid question.",
    };
  }

  if (code === "declined" || status === 422) {
    return {
      status: 422,
      code: "declined",
      error: rawMessage || DEFAULT_DECLINED_MESSAGE,
    };
  }

  if (
    code === "rate_limited" ||
    code === "too_many_at_once" ||
    status === 429
  ) {
    return {
      status: 429,
      code: code || "rate_limited",
      error: DEFAULT_RATE_LIMITED_MESSAGE,
      ...(retryAfter ? { retryAfter } : {}),
    };
  }

  // Never leak internal account, billing, or key status details to site visitors.
  if (
    code === "invalid_key" ||
    code === "balance_empty" ||
    code === "monthly_spend_limit" ||
    code === "monthly_question_limit" ||
    code === "paused" ||
    code === "no_account" ||
    status === 401 ||
    status === 402 ||
    status === 403
  ) {
    return {
      status: 503,
      code: "service_unavailable",
      error: DEFAULT_UNAVAILABLE_MESSAGE,
    };
  }

  return {
    status: 502,
    code: code || "lab_error",
    error: DEFAULT_UPSTREAM_ERROR_MESSAGE,
  };
}

export function mapLabStreamError(
  code: unknown,
  message: unknown,
): { code: string; error: string } {
  const normalizedCode = typeof code === "string" ? code : "lab_error";
  const rawMessage = typeof message === "string" ? message.trim() : "";

  if (normalizedCode === "declined") {
    return {
      code: "declined",
      error: rawMessage || DEFAULT_DECLINED_MESSAGE,
    };
  }

  return {
    code: "lab_error",
    error: DEFAULT_UPSTREAM_ERROR_MESSAGE,
  };
}
