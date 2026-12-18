"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";

import { usePathname } from "@/i18n/navigation";

import { AiLauncherView } from "./ai-launcher/AiLauncherView";
import {
  AI_KNOWLEDGE_DOCUMENT_URL,
  createAiProviderLinks,
  getSuggestedQuestionKeys,
} from "./ai-launcher/constants";
import { useAiConversation } from "./ai-launcher/useAiConversation";
import { useAiLauncherPanel } from "./ai-launcher/useAiLauncherPanel";

export default function AiLauncher(): React.JSX.Element {
  const t = useTranslations("shared.ai");
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const conversation = useAiConversation();
  const panel = useAiLauncherPanel({
    inputRef,
    setInput: conversation.setInput,
  });
  const providerLinks = createAiProviderLinks(
    t("externalPrompt", { url: AI_KNOWLEDGE_DOCUMENT_URL }),
    {
      chatgpt: t("providers.chatgpt"),
      claude: t("providers.claude"),
      grok: t("providers.grok"),
    },
  );
  const suggestionKeys = getSuggestedQuestionKeys(pathname);

  return (
    <AiLauncherView
      copiedMessageId={conversation.copiedMessageId}
      input={conversation.input}
      inputRef={inputRef}
      isOpen={panel.isOpen}
      isTyping={conversation.isTyping}
      loadingMessage={conversation.loadingMessage}
      messages={conversation.messages}
      messagesEndRef={conversation.messagesEndRef}
      panelHeight={panel.panelHeight}
      panelState={panel.panelState}
      providerLinks={providerLinks}
      renderPanel={panel.renderPanel}
      suggestionKeys={suggestionKeys}
      onChangeInput={conversation.setInput}
      onClose={panel.closePanel}
      onCopy={conversation.handleCopy}
      onOpen={panel.openPanel}
      onReset={conversation.resetConversation}
      onSendMessage={conversation.sendMessage}
      onSimplify={conversation.simplifyMessage}
      onStop={conversation.stopGenerating}
      onSubmit={conversation.handleSubmit}
      onToggleSize={panel.togglePanelSize}
    />
  );
}
