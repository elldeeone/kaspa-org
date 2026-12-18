import {
  MAX_HISTORY_ANSWER_LENGTH,
  MAX_HISTORY_QUESTION_LENGTH,
  MAX_HISTORY_TURNS,
  MAX_QUESTION_LENGTH,
} from "./config.ts";

export type AskMessage = {
  role: "assistant" | "system" | "user";
  content: string;
};

export type AskHistoryTurn = {
  q: string;
  a: string;
};

export type AskRequestBody = {
  history?: unknown;
  messages?: unknown;
  question?: unknown;
  simple?: unknown;
  stream?: unknown;
};

export type AskInputResult =
  | {
      ok: true;
      question: string;
      history: AskHistoryTurn[];
    }
  | {
      ok: false;
      error: string;
    };

function truncateHistoryQuestion(question: string): string {
  if (question.length <= MAX_HISTORY_QUESTION_LENGTH) {
    return question;
  }

  return question.slice(0, MAX_HISTORY_QUESTION_LENGTH);
}

function truncateHistoryAnswer(answer: string): string {
  if (answer.length <= MAX_HISTORY_ANSWER_LENGTH) {
    return answer;
  }

  const headLength = Math.floor(MAX_HISTORY_ANSWER_LENGTH / 2);
  const tailLength = MAX_HISTORY_ANSWER_LENGTH - headLength;
  return `${answer.slice(0, headLength)}${answer.slice(-tailLength)}`;
}

function normalizeHistoryTurns(input: unknown): AskHistoryTurn[] {
  if (!Array.isArray(input)) {
    return [];
  }

  const turns: AskHistoryTurn[] = [];
  for (const item of input) {
    if (!item || typeof item !== "object") {
      continue;
    }

    const record = item as Record<string, unknown>;
    if (typeof record.q !== "string" || typeof record.a !== "string") {
      continue;
    }

    const q = record.q.trim();
    const a = record.a.trim();
    if (!q || !a) {
      continue;
    }

    turns.push({
      q: truncateHistoryQuestion(q),
      a: truncateHistoryAnswer(a),
    });
  }

  return turns.slice(-MAX_HISTORY_TURNS);
}

function normalizeMessages(input: unknown): AskMessage[] {
  if (!Array.isArray(input)) {
    return [];
  }

  return input
    .filter((message): message is Record<string, unknown> => {
      return !!message && typeof message === "object";
    })
    .map((message) => {
      const role = message.role;
      const content = message.content;

      if (
        (role !== "assistant" && role !== "system" && role !== "user") ||
        typeof content !== "string"
      ) {
        return null;
      }

      const trimmed = content.trim();
      if (!trimmed) {
        return null;
      }

      return {
        role,
        content: trimmed,
      };
    })
    .filter((message): message is AskMessage => message !== null);
}

function pairMessagesIntoHistory(messages: AskMessage[]): AskHistoryTurn[] {
  const turns: AskHistoryTurn[] = [];
  let pendingQuestion: string | null = null;

  for (const message of messages) {
    if (message.role === "user") {
      pendingQuestion = message.content;
    } else if (message.role === "assistant" && pendingQuestion !== null) {
      turns.push({
        q: truncateHistoryQuestion(pendingQuestion),
        a: truncateHistoryAnswer(message.content),
      });
      pendingQuestion = null;
    }
  }

  return turns.slice(-MAX_HISTORY_TURNS);
}

function validateQuestion(question: string): AskInputResult | null {
  if (!question) {
    return { ok: false, error: "A question is required" };
  }

  if (question.length > MAX_QUESTION_LENGTH) {
    return {
      ok: false,
      error: `Question must be ${MAX_QUESTION_LENGTH.toLocaleString("en-US")} characters or fewer`,
    };
  }

  return null;
}

export function extractAskInput(body: AskRequestBody): AskInputResult {
  if (typeof body.question === "string") {
    const question = body.question.trim();
    const validationError = validateQuestion(question);
    if (validationError) {
      return validationError;
    }

    return {
      ok: true,
      question,
      history: normalizeHistoryTurns(body.history),
    };
  }

  const normalized = normalizeMessages(body.messages);
  let lastUserIndex = -1;
  for (let index = normalized.length - 1; index >= 0; index -= 1) {
    if (normalized[index]?.role === "user") {
      lastUserIndex = index;
      break;
    }
  }

  if (lastUserIndex === -1) {
    return { ok: false, error: "A question is required" };
  }

  const question = normalized[lastUserIndex].content;
  const validationError = validateQuestion(question);
  if (validationError) {
    return validationError;
  }

  const history =
    body.history !== undefined
      ? normalizeHistoryTurns(body.history)
      : pairMessagesIntoHistory(normalized.slice(0, lastUserIndex));

  return {
    ok: true,
    question,
    history,
  };
}
