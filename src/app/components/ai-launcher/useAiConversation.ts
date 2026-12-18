"use client";

import { useTranslations } from "next-intl";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type FormEvent,
  type RefObject,
  type SetStateAction,
} from "react";

import { copyTextToClipboard } from "../copyTextToClipboard";
import { LOADING_MESSAGE_KEYS, LOADING_MESSAGE_ROTATE_MS } from "./constants";
import {
  AskRequestError,
  getNextLoadingMessageIndex,
  requestKaspaAnswer,
} from "./ask";
import type { ChatRequestMessage, Message } from "./types";

type UseAiConversationResult = {
  copiedMessageId: number | null;
  handleCopy: (messageId: number, text: string) => Promise<void>;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
  input: string;
  isTyping: boolean;
  loadingMessage: string;
  messages: Message[];
  messagesEndRef: RefObject<HTMLDivElement | null>;
  resetConversation: () => void;
  sendMessage: (text: string) => void;
  setInput: Dispatch<SetStateAction<string>>;
  simplifyMessage: (messageId: number) => void;
  stopGenerating: () => void;
};

const MAX_HISTORY_PAIRS = 3;

function buildChatHistory(
  messages: Message[],
  nextMessage: string,
): ChatRequestMessage[] {
  const completedPairs: [ChatRequestMessage, ChatRequestMessage][] = [];
  let pendingUser: ChatRequestMessage | null = null;

  for (const message of messages) {
    if (message.role === "user") {
      pendingUser = { role: "user", content: message.text };
      continue;
    }

    if (message.role === "ai" && !message.isError && message.text.trim()) {
      const assistantMessage: ChatRequestMessage = {
        role: "assistant",
        content: message.historyText ?? message.text,
      };

      if (pendingUser) {
        completedPairs.push([pendingUser, assistantMessage]);
        pendingUser = null;
      } else if (completedPairs.length > 0) {
        // When a user simplifies an answer, keep the latest non-error reply for that turn.
        const latestPair = completedPairs[completedPairs.length - 1];
        completedPairs[completedPairs.length - 1] = [
          latestPair[0],
          assistantMessage,
        ];
      }
    }
  }

  const history: ChatRequestMessage[] = completedPairs
    .slice(-MAX_HISTORY_PAIRS)
    .flat();

  history.push({ role: "user", content: nextMessage });
  return history;
}

export function useAiConversation(): UseAiConversationResult {
  const t = useTranslations("shared.ai");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [copiedMessageId, setCopiedMessageId] = useState<number | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const copiedResetTimeoutRef = useRef<number | null>(null);
  const nextIdRef = useRef(0);
  const messagesRef = useRef<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    const isStreamingTokens =
      isTyping && lastMessage?.role === "ai" && Boolean(lastMessage.text);

    messagesEndRef.current?.scrollIntoView({
      behavior: isStreamingTokens ? "auto" : "smooth",
    });
  }, [isTyping, messages]);

  useEffect(() => {
    if (!isTyping) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setLoadingMessageIndex((current) => getNextLoadingMessageIndex(current));
    }, LOADING_MESSAGE_ROTATE_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isTyping]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();

      if (copiedResetTimeoutRef.current !== null) {
        window.clearTimeout(copiedResetTimeoutRef.current);
      }
    };
  }, []);

  const markCopied = useCallback((messageId: number): void => {
    setCopiedMessageId(messageId);

    if (copiedResetTimeoutRef.current !== null) {
      window.clearTimeout(copiedResetTimeoutRef.current);
    }

    copiedResetTimeoutRef.current = window.setTimeout(() => {
      setCopiedMessageId((current) => (current === messageId ? null : current));
      copiedResetTimeoutRef.current = null;
    }, 2000);
  }, []);

  const handleCopy = useCallback(
    async (messageId: number, text: string): Promise<void> => {
      const copied = await copyTextToClipboard(text);
      if (copied) {
        markCopied(messageId);
      }
    },
    [markCopied],
  );

  const runAnswerRequest = useCallback(
    (
      aiId: number,
      history: ChatRequestMessage[],
      options?: { simple?: boolean },
    ): void => {
      const controller = new AbortController();
      abortRef.current = controller;

      void requestKaspaAnswer(history, {
        signal: controller.signal,
        simple: options?.simple,
        onToken: (partialAnswer) => {
          if (controller.signal.aborted) {
            return;
          }

          setMessages((current) =>
            current.map((message) =>
              message.id === aiId
                ? { ...message, text: partialAnswer }
                : message,
            ),
          );
        },
      })
        .then((result) => {
          if (controller.signal.aborted) {
            return;
          }

          setMessages((current) =>
            current.map((message) =>
              message.id === aiId
                ? {
                    ...message,
                    text: result.answer,
                    historyText: result.rawAnswer,
                    isError: false,
                  }
                : message,
            ),
          );
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) {
            return;
          }

          const fallbackText =
            error instanceof AskRequestError && error.userMessage
              ? error.userMessage
              : t("genericError");

          setMessages((current) =>
            current.map((message) =>
              message.id === aiId
                ? {
                    ...message,
                    text: fallbackText,
                    isError: true,
                  }
                : message,
            ),
          );
        })
        .finally(() => {
          if (abortRef.current === controller) {
            abortRef.current = null;
          }

          if (!controller.signal.aborted) {
            setIsTyping(false);
          }
        });
    },
    [t],
  );

  const sendMessage = useCallback(
    (text: string): void => {
      const trimmed = text.trim();
      if (!trimmed || isTyping) {
        return;
      }

      const userId = nextIdRef.current;
      const aiId = userId + 1;
      nextIdRef.current += 2;

      const userMessage: Message = { id: userId, role: "user", text: trimmed };
      const aiMessage: Message = {
        id: aiId,
        role: "ai",
        text: "",
        sourceQuestion: trimmed,
      };
      const priorMessages = messagesRef.current;
      const nextMessages = [...priorMessages, userMessage, aiMessage];

      messagesRef.current = nextMessages;
      setMessages(nextMessages);
      setLoadingMessageIndex((current) => getNextLoadingMessageIndex(current));
      setInput("");
      setIsTyping(true);

      const history = buildChatHistory(priorMessages, trimmed);
      runAnswerRequest(aiId, history);
    },
    [isTyping, runAnswerRequest],
  );

  const simplifyMessage = useCallback(
    (messageId: number): void => {
      if (isTyping) {
        return;
      }

      const currentMessages = messagesRef.current;
      const targetIndex = currentMessages.findIndex(
        (message) => message.id === messageId,
      );
      if (targetIndex === -1) {
        return;
      }

      const target = currentMessages[targetIndex];
      if (target.role !== "ai" || target.isError || target.isSimplified) {
        return;
      }

      let question = target.sourceQuestion;
      let userTurnIndex = targetIndex;
      if (!question) {
        for (let index = targetIndex - 1; index >= 0; index -= 1) {
          if (currentMessages[index]?.role === "user") {
            question = currentMessages[index].text;
            userTurnIndex = index;
            break;
          }
        }
      } else {
        for (let index = targetIndex - 1; index >= 0; index -= 1) {
          if (currentMessages[index]?.role === "user") {
            userTurnIndex = index;
            break;
          }
        }
      }

      if (!question) {
        return;
      }

      const aiId = nextIdRef.current;
      nextIdRef.current += 1;

      const simplifiedMessage: Message = {
        id: aiId,
        role: "ai",
        text: "",
        isSimplified: true,
        sourceQuestion: question,
      };
      const nextMessages = [...currentMessages, simplifiedMessage];

      messagesRef.current = nextMessages;
      setMessages(nextMessages);
      setLoadingMessageIndex((current) => getNextLoadingMessageIndex(current));
      setIsTyping(true);

      const history = buildChatHistory(
        currentMessages.slice(0, userTurnIndex),
        question,
      );
      runAnswerRequest(aiId, history, { simple: true });
    },
    [isTyping, runAnswerRequest],
  );

  const stopGenerating = useCallback((): void => {
    if (!abortRef.current) {
      return;
    }

    abortRef.current.abort();
    abortRef.current = null;
    setIsTyping(false);
    setMessages((current) => {
      const last = current[current.length - 1];
      if (last?.role === "ai" && !last.text.trim()) {
        return current.slice(0, -1);
      }
      return current;
    });
  }, []);

  const resetConversation = useCallback((): void => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }

    if (copiedResetTimeoutRef.current !== null) {
      window.clearTimeout(copiedResetTimeoutRef.current);
      copiedResetTimeoutRef.current = null;
    }

    messagesRef.current = [];
    setMessages([]);
    setInput("");
    setIsTyping(false);
    setCopiedMessageId(null);
  }, []);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>): void => {
      event.preventDefault();
      sendMessage(input);
    },
    [input, sendMessage],
  );

  return {
    copiedMessageId,
    handleCopy,
    handleSubmit,
    input,
    isTyping,
    loadingMessage: t(
      `loading.${LOADING_MESSAGE_KEYS[loadingMessageIndex] ?? LOADING_MESSAGE_KEYS[0]}`,
    ),
    messages,
    messagesEndRef,
    resetConversation,
    sendMessage,
    setInput,
    simplifyMessage,
    stopGenerating,
  };
}
