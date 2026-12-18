export const MAX_HISTORY_TURNS = 3;
export const MAX_QUESTION_LENGTH = 12_000;
export const MAX_HISTORY_QUESTION_LENGTH = 1_500;
// Keep verbatim Lab answers intact (Lab truncates internally when reading) while
// bounding total payload well below Knowledge Lab's 128,000-byte request limit.
export const MAX_HISTORY_ANSWER_LENGTH = 16_000;
export const MAX_REQUEST_BODY_BYTES = 64 * 1024;
export const MAX_UPSTREAM_BODY_BYTES = 128_000;
export const UPSTREAM_TIMEOUT_MS = 180_000;

const DEFAULT_ASK_API_URL = "https://lab-api.kaspa.news/v1/ask";

function readEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export function getAskApiKey(): string | undefined {
  return readEnv("KASPA_LAB_API_KEY") ?? readEnv("KASPA_NEWS_ASK_API_KEY");
}

export function getAskApiUrl(): string {
  return (
    readEnv("KASPA_LAB_API_URL") ??
    readEnv("KASPA_NEWS_ASK_API_URL") ??
    DEFAULT_ASK_API_URL
  );
}
