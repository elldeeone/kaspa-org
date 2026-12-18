import { type IncomingMessage, request as requestHttp } from "node:http";
import { request as requestHttps } from "node:https";

import { UPSTREAM_TIMEOUT_MS } from "./config.ts";
import type { AskHistoryTurn } from "./messages.ts";

export type KaspaLabAskPayload = {
  question: string;
  history?: AskHistoryTurn[];
  references: boolean;
  simple?: boolean;
  stream: boolean;
};

export type KaspaLabBufferedResult = {
  kind: "buffered";
  contentType: string | undefined;
  ok: boolean;
  retryAfter: string | undefined;
  status: number;
  text: string;
};

export type KaspaLabStreamResult = {
  kind: "stream";
  contentType: string;
  status: number;
  stream: IncomingMessage;
};

export type KaspaLabResult = KaspaLabBufferedResult | KaspaLabStreamResult;

function readHeader(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function postKaspaLabAsk(
  apiUrl: string,
  apiKey: string,
  payload: KaspaLabAskPayload,
  signal: AbortSignal,
): Promise<KaspaLabResult> {
  return new Promise((resolve, reject) => {
    let isSettled = false;
    const url = new URL(apiUrl);
    const body = JSON.stringify(payload);
    const request =
      url.protocol === "https:"
        ? requestHttps
        : url.protocol === "http:"
          ? requestHttp
          : null;

    if (!request) {
      reject(new Error(`Unsupported ASK API protocol: ${url.protocol}`));
      return;
    }

    const resolveOnce = (result: KaspaLabResult) => {
      if (isSettled) {
        return;
      }

      isSettled = true;
      resolve(result);
    };

    const rejectOnce = (error: Error) => {
      if (isSettled) {
        return;
      }

      isSettled = true;
      reject(error);
    };

    const upstream = request(
      url,
      {
        headers: {
          Accept: payload.stream
            ? "text/event-stream, application/json"
            : "application/json",
          Authorization: `Bearer ${apiKey}`,
          "Content-Length": Buffer.byteLength(body).toString(),
          "Content-Type": "application/json",
          "User-Agent": "kaspa-org-ask-proxy/2.0",
        },
        method: "POST",
        signal,
        timeout: UPSTREAM_TIMEOUT_MS,
      },
      (response) => {
        const status = response.statusCode ?? 502;
        const contentType = readHeader(response.headers["content-type"]);
        const retryAfter = readHeader(response.headers["retry-after"]);
        const ok = status >= 200 && status < 300;

        if (
          payload.stream &&
          ok &&
          contentType?.toLowerCase().includes("text/event-stream")
        ) {
          resolveOnce({
            kind: "stream",
            contentType,
            status,
            stream: response,
          });
          return;
        }

        const chunks: Buffer[] = [];

        response.on("data", (chunk: Buffer | string) => {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        });

        response.on("aborted", () => {
          rejectOnce(new Error("Knowledge Lab response aborted"));
        });

        response.on("error", rejectOnce);

        response.on("end", () => {
          resolveOnce({
            kind: "buffered",
            contentType,
            ok,
            retryAfter,
            status,
            text: Buffer.concat(chunks).toString("utf8"),
          });
        });
      },
    );

    upstream.on("timeout", () => {
      upstream.destroy(new Error("Knowledge Lab request timed out"));
    });

    upstream.on("error", rejectOnce);
    upstream.end(body);
  });
}
