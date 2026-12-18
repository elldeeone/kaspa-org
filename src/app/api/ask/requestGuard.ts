import { MAX_REQUEST_BODY_BYTES } from "./config.ts";

export type RequestGuardFailure = {
  code: string;
  error: string;
  status: number;
};

function readHostHeader(headers: Headers): string | null {
  const forwardedHost = headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || headers.get("host")?.trim();
  return host ? host.toLowerCase() : null;
}

export function validateAskRequestHeaders(
  headers: Headers,
): RequestGuardFailure | null {
  const contentType = headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    return {
      status: 415,
      code: "bad_request",
      error: "Content-Type must be application/json",
    };
  }

  const fetchSite = headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (fetchSite === "cross-site") {
    return {
      status: 403,
      code: "forbidden",
      error: "Cross-site requests are not allowed",
    };
  }

  const origin = headers.get("origin")?.trim();
  const expectedHost = readHostHeader(headers);
  if (origin && expectedHost) {
    try {
      const parsedOrigin = new URL(origin);
      if (parsedOrigin.host.toLowerCase() !== expectedHost) {
        return {
          status: 403,
          code: "forbidden",
          error: "Cross-origin requests are not allowed",
        };
      }
    } catch {
      return {
        status: 403,
        code: "forbidden",
        error: "Invalid request origin",
      };
    }
  }

  const contentLengthHeader = headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number.parseInt(contentLengthHeader, 10);
    if (
      Number.isFinite(contentLength) &&
      contentLength > MAX_REQUEST_BODY_BYTES
    ) {
      return {
        status: 413,
        code: "bad_request",
        error: "Request body is too large",
      };
    }
  }

  return null;
}

export async function readBoundedText(
  request: Request,
  maxBytes: number = MAX_REQUEST_BODY_BYTES,
): Promise<
  { ok: true; text: string } | { ok: false; failure: RequestGuardFailure }
> {
  if (!request.body) {
    return { ok: true, text: "" };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => undefined);
        return {
          ok: false,
          failure: {
            status: 413,
            code: "bad_request",
            error: "Request body is too large",
          },
        };
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { ok: true, text: new TextDecoder().decode(combined) };
}
