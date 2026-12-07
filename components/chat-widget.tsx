"use client";

import { useChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  type InferUITools,
  type UIDataTypes,
  type UIMessage,
} from "ai";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import type { chatTools } from "../lib/tools/ai-tools.ts";
import packages from "../data/packages.json";
import BookingConfirmationCard from "./booking-confirmation-card";
import BookingDateCard from "./booking-date-card";
import MediaCard from "./media-card";
import PackageCard from "./package-card";

type ChatMessage = UIMessage<
  unknown,
  UIDataTypes,
  InferUITools<typeof chatTools>
>;

type ChatConversation = {
  id: string;
  title: string;
  messages: ChatMessage[];
};

function getConversationTitle(messages: ChatMessage[]) {
  const firstUserMessage = messages.find((message) => message.role === "user");
  const textPart = firstUserMessage?.parts.find((part) => part.type === "text");

  return textPart?.type === "text"
    ? textPart.text.trim().slice(0, 48)
    : "New chat";
}

function createConversation(
  id: string,
  messages: ChatMessage[],
): ChatConversation | null {
  if (!messages.some((message) => message.role === "user")) {
    return null;
  }

  return {
    id,
    title: getConversationTitle(messages),
    messages,
  };
}

function renderMarkdownBlock(text: string, keyPrefix: string): ReactNode[] {
  const lines = text.split("\n");
  const nodes: ReactNode[] = [];
  let lineIndex = 0;

  while (lineIndex < lines.length) {
    const line = lines[lineIndex];
    if (!line.trim()) {
      lineIndex += 1;
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      const Heading = heading[1].length === 1 ? "h3" : "h4";
      nodes.push(
        <Heading key={`${keyPrefix}-heading-${lineIndex}`}>
          {renderInlineMarkdown(heading[2])}
        </Heading>,
      );
      lineIndex += 1;
      continue;
    }

    const ordered = /^\s*\d+\.\s+/.test(line);
    const listMatch = line.match(
      ordered ? /^\s*\d+\.\s+(.+)$/ : /^\s*[-*]\s+(.+)$/,
    );
    if (listMatch) {
      const items: ReactNode[] = [];
      while (lineIndex < lines.length) {
        const item = lines[lineIndex].match(
          ordered ? /^\s*\d+\.\s+(.+)$/ : /^\s*[-*]\s+(.+)$/,
        );
        if (!item) {
          break;
        }
        items.push(
          <li key={`${keyPrefix}-item-${lineIndex}`}>
            {renderInlineMarkdown(item[1])}
          </li>,
        );
        lineIndex += 1;
      }
      const List = ordered ? "ol" : "ul";
      nodes.push(<List key={`${keyPrefix}-list-${lineIndex}`}>{items}</List>);
      continue;
    }

    const paragraph = [line];
    lineIndex += 1;
    while (
      lineIndex < lines.length &&
      lines[lineIndex].trim() &&
      !/^(#{1,3})\s+/.test(lines[lineIndex]) &&
      !/^\s*(?:[-*]\s+|\d+\.\s+)/.test(lines[lineIndex])
    ) {
      paragraph.push(lines[lineIndex]);
      lineIndex += 1;
    }
    nodes.push(
      <p key={`${keyPrefix}-paragraph-${lineIndex}`}>
        {renderInlineMarkdown(paragraph.join("\n"))}
      </p>,
    );
  }

  return nodes;
}

function renderInlineMarkdown(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={index}>{part.slice(1, -1)}</code>;
    }

    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }

    return part;
  });
}

function AssistantText({ text }: { text: string }) {
  return (
    <div className="chat-markdown">
      {text.split(/(```[\s\S]*?```)/g).map((block, index) => {
        if (!block) {
          return null;
        }

        if (block.startsWith("```") && block.endsWith("```")) {
          const code = block
            .slice(3, -3)
            .replace(/^(?:[a-zA-Z0-9_+#.-]+)?\r?\n/, "");
          return (
            <pre key={index}>
              <code>{code}</code>
            </pre>
          );
        }

        return renderMarkdownBlock(block, `block-${index}`);
      })}
    </div>
  );
}

function AssistantIcon() {
  return (
    <svg
      aria-hidden="true"
      className="chat-assistant-icon"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M12 4v2m-7 5H3m18 0h-2"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
      <circle cx="12" cy="3" r="1" fill="currentColor" />
      <rect
        x="5"
        y="6"
        width="14"
        height="14"
        rx="4"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <circle cx="9.5" cy="12" r="1" fill="currentColor" />
      <circle cx="14.5" cy="12" r="1" fill="currentColor" />
      <path
        d="M9 16h6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function SidebarIcon() {
  return (
    <svg aria-hidden="true" className="chat-ui-icon" fill="none" viewBox="0 0 24 24">
      <rect x="3.5" y="4" width="17" height="16" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="M9 4v16" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg aria-hidden="true" className="chat-ui-icon" fill="none" viewBox="0 0 24 24">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" className="chat-ui-icon" fill="none" viewBox="0 0 24 24">
      <circle cx="10.8" cy="10.8" r="6.3" stroke="currentColor" strokeWidth="1.7" />
      <path d="m15.5 15.5 4 4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      className="chat-assistant-icon"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="m6 6 12 12M18 6 6 18"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg
      aria-hidden="true"
      className="chat-send-icon"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M12 19V5m-6 6 6-6 6 6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </svg>
  );
}

const welcomeMessage = {
  id: "welcome",
  role: "assistant" as const,
  parts: [
    {
      type: "text" as const,
      text: "Nervous? Good. Ask away. What would you like to know about your first jump?",
    },
  ],
};

export default function ChatWidget({
  showHeroPrompt = true,
}: {
  showHeroPrompt?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(true);
  const [draft, setDraft] = useState("");
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState("current");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [selectedPackage, setSelectedPackage] = useState<
    Parameters<typeof PackageCard>[0]["packageInfo"] | null
  >(null);
  const panelRef = useRef<HTMLElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const {
    messages,
    sendMessage,
    status,
    error,
    regenerate,
    setMessages,
    stop,
  } = useChat<ChatMessage>({
      messages: [welcomeMessage],
      transport: new DefaultChatTransport({ api: "/api/chat" }),
    });
  const isBusy = status === "submitted" || status === "streaming";

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (isOpen) {
      if (
        isSidebarOpen &&
        window.matchMedia("(max-width: 700px)").matches
      ) {
        return;
      }

      panelRef.current
        ?.querySelector<HTMLTextAreaElement>("#chat-message")
        ?.focus();
    } else {
      launcherRef.current?.focus();
    }
  }, [isOpen, isSidebarOpen]);

  useEffect(() => {
    messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight });
  }, [messages, isBusy]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();

    if (!text || isBusy) {
      return;
    }

    void sendMessage({ text });
    setDraft("");
    if (composerRef.current) {
      composerRef.current.style.height = "";
    }
  }

  function choosePackage(
    packageInfo: Parameters<typeof PackageCard>[0]["packageInfo"],
  ) {
    setSelectedPackage(packageInfo);
  }

  function requestProposal(date: string) {
    if (!selectedPackage || isBusy) {
      return;
    }

    void sendMessage({
      text: `Please prepare a booking proposal for package ID ${selectedPackage.id} on ${date}.`,
    });
    setSelectedPackage(null);
  }

  function closeMobileSidebar() {
    if (window.matchMedia("(max-width: 700px)").matches) {
      setIsSidebarOpen(false);
    }
  }

  function startNewChat() {
    if (isBusy) {
      stop();
    }

    const currentConversation = createConversation(
      activeConversationId,
      messages,
    );
    if (currentConversation) {
      setConversations((current) => [
        currentConversation,
        ...current.filter((item) => item.id !== activeConversationId),
      ]);
    }

    setActiveConversationId(crypto.randomUUID());
    setMessages([welcomeMessage]);
    setSelectedPackage(null);
    setDraft("");
    setSearchQuery("");
    closeMobileSidebar();
  }

  function openConversation(conversation: ChatConversation) {
    if (isBusy) {
      stop();
    }

    const currentConversation = createConversation(
      activeConversationId,
      messages,
    );
    if (currentConversation && currentConversation.id !== conversation.id) {
      setConversations((current) => [
        currentConversation,
        ...current.filter((item) => item.id !== activeConversationId),
      ]);
    }

    setActiveConversationId(conversation.id);
    setMessages(conversation.messages);
    setSelectedPackage(null);
    closeMobileSidebar();
  }

  const activeConversation = createConversation(activeConversationId, messages);
  const conversationList = activeConversation
    ? [
        activeConversation,
        ...conversations.filter((item) => item.id !== activeConversationId),
      ]
    : conversations;
  const filteredConversations = conversationList.filter((conversation) =>
    conversation.title.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  return (
    <div className="chat-controls">
      {showHeroPrompt && (
        <section aria-labelledby="chat-invite-title" className="chat-invite">
          <p className="eyebrow">Your first jump</p>
          <h2 id="chat-invite-title">Questions? Ask us.</h2>
          <p>Compare packages, see what&apos;s included, and take your time.</p>
          <button
            aria-controls="chat-panel"
            aria-expanded={isOpen}
            className="button chat-invite-action"
            onClick={() => setIsOpen(true)}
            ref={launcherRef}
            type="button"
          >
            Start a conversation
          </button>
        </section>
      )}
      <a
        className="chat-human-link"
        href="https://greedyadventures.com/#contact"
        hidden={isOpen}
        target="_blank"
        rel="noreferrer"
      >
        Talk to a human
      </a>

      <section
        aria-label="Greedy Adventures chat"
        className={`chat-panel${isSidebarOpen ? "" : " chat-panel-sidebar-collapsed"}`}
        hidden={!isOpen}
        id="chat-panel"
        ref={panelRef}
      >
        <aside aria-label="Chat navigation" className="chat-sidebar">
          <div className="chat-sidebar-top">
            <a aria-label="Greedy Adventures home" className="chat-sidebar-brand" href="#top">
              <span className="chat-sidebar-brand-icon">
                <AssistantIcon />
              </span>
              <span>Greedy Adventures</span>
            </a>
            <button
              aria-label="Collapse sidebar"
              className="chat-icon-button chat-sidebar-collapse"
              onClick={() => setIsSidebarOpen(false)}
              type="button"
            >
              <SidebarIcon />
            </button>
          </div>

          <button className="chat-new-button" onClick={startNewChat} type="button">
            <PlusIcon />
            <span>New chat</span>
          </button>

          <label className="chat-search">
            <SearchIcon />
            <input
              aria-label="Search conversations"
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search conversations"
              type="search"
              value={searchQuery}
            />
          </label>

          <div className="chat-history">
            <p className="chat-sidebar-label">Recent</p>
            {filteredConversations.length > 0 ? (
              filteredConversations.map((conversation) => (
                <button
                  aria-current={conversation.id === activeConversationId ? "true" : undefined}
                  className={`chat-history-item${conversation.id === activeConversationId ? " is-active" : ""}`}
                  key={conversation.id}
                  onClick={() => openConversation(conversation)}
                  type="button"
                >
                  {conversation.title}
                </button>
              ))
            ) : (
              <p className="chat-history-empty">
                {searchQuery ? "No matching chats." : "Chats from this session appear here."}
              </p>
            )}
          </div>

          <div className="chat-sidebar-footer">
            <button
              aria-pressed={theme === "dark"}
              className="chat-theme-toggle"
              onClick={() => setTheme((current) => current === "light" ? "dark" : "light")}
              type="button"
            >
              {theme === "light" ? "Dark appearance" : "Light appearance"}
            </button>
            <div className="chat-profile">
              <span aria-hidden="true" className="chat-profile-avatar">G</span>
              <span className="chat-profile-copy">
                <strong>Guest</strong>
                <small>This session only</small>
              </span>
            </div>
          </div>
        </aside>

        <div className="chat-main">
          <header className="chat-header">
            <div className="chat-header-start">
              <button
                aria-expanded={isSidebarOpen}
                aria-label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
                className="chat-icon-button"
                onClick={() => setIsSidebarOpen((open) => !open)}
                type="button"
              >
                <SidebarIcon />
              </button>
              <div className="chat-header-brand">
                <span className="chat-header-icon">
                  <AssistantIcon />
                </span>
                <div>
                  <p className="eyebrow">Greedy Adventures chatbot</p>
                  <p className="chat-header-caption">Ask about your first jump</p>
                </div>
              </div>
            </div>
            <button
              aria-label="Close chat"
              className="chat-close"
              onClick={() => setIsOpen(false)}
              type="button"
            >
              <CloseIcon />
            </button>
          </header>

          <div aria-live="polite" className="chat-messages" ref={messagesRef}>
          {messages.map((message) => (
            <div
              className={`chat-message-group${message.id === "welcome" && messages.length === 1 ? " chat-welcome" : ""}`}
              key={message.id}
            >
              {message.parts.map((part, index) => {
                if (part.type === "text") {
                  return (
                    <div
                      className={`chat-message chat-message-${message.role}`}
                      key={`${message.id}-text-${index}`}
                    >
                      {message.role === "assistant" ? (
                        <AssistantText text={part.text} />
                      ) : (
                        part.text
                      )}
                    </div>
                  );
                }

                if (
                  part.type === "tool-listPackages" &&
                  part.state === "output-available" &&
                  part.output.found
                ) {
                  return (
                    <div className="chat-result-stack" key={part.toolCallId}>
                      {part.output.packages.map((packageInfo) => (
                        <PackageCard
                          key={packageInfo.id}
                          onChoose={() => choosePackage(packageInfo)}
                          packageInfo={packageInfo}
                        />
                      ))}
                    </div>
                  );
                }

                if (
                  part.type === "tool-getPackage" &&
                  part.state === "output-available" &&
                  part.output.found
                ) {
                  const packageInfo = part.output.package;
                  return (
                    <PackageCard
                      key={part.toolCallId}
                      onChoose={() => choosePackage(packageInfo)}
                      packageInfo={packageInfo}
                    />
                  );
                }

                if (
                  part.type === "tool-proposeBooking" &&
                  part.state === "output-available" &&
                  part.output.found
                ) {
                  const proposal = part.output.proposal;
                  return (
                    <BookingConfirmationCard
                      key={part.toolCallId}
                      onChange={() => {
                        const packageInfo = packages.find(
                          (item) => item.id === proposal.payload.packageId,
                        );
                        setSelectedPackage(packageInfo ?? null);
                      }}
                      onConfirm={async () => {
                        const response = await fetch("/api/bookings", {
                          method: "POST",
                          headers: { "content-type": "application/json" },
                          body: JSON.stringify({ proposal }),
                        });
                        if (!response.ok) {
                          throw new Error("Booking confirmation failed.");
                        }
                      }}
                      proposal={proposal}
                    />
                  );
                }

                if (
                  part.type === "tool-getMedia" &&
                  part.state === "output-available" &&
                  part.output.found
                ) {
                  return (
                    <div className="chat-result-stack" key={part.toolCallId}>
                      {part.output.media.map((record) => (
                        <MediaCard key={record.id} record={record} />
                      ))}
                    </div>
                  );
                }

                return null;
              })}
            </div>
          ))}
          {selectedPackage && (
            <BookingDateCard
              onCancel={() => setSelectedPackage(null)}
              onSubmit={requestProposal}
              packageInfo={selectedPackage}
            />
          )}
          {isBusy && (
            <p className="chat-typing" role="status">
              Greedy Adventures assistant is typing...
            </p>
          )}
          {error && (
            <p className="chat-error" role="alert">
              Something went wrong on our side. Try again, or reach the team
              directly.
              {" "}
              <button
                className="chat-retry"
                onClick={() => void regenerate()}
                type="button"
              >
                Try again
              </button>
            </p>
          )}
          </div>

          <form className="chat-composer" onSubmit={handleSubmit}>
            <label className="visually-hidden" htmlFor="chat-message">
              Your message
            </label>
            <div className="chat-composer-field">
            <textarea
              autoComplete="off"
              id="chat-message"
              maxLength={4_000}
              onChange={(event) => {
                const textarea = event.currentTarget;
                textarea.style.height = "auto";
                textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
                setDraft(textarea.value);
              }}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Ask anything about your jump"
              ref={composerRef}
              rows={1}
              value={draft}
            />
            <button
              aria-label="Send message"
              className="button chat-send"
              disabled={isBusy || !draft.trim()}
              type="submit"
            >
              <SendIcon />
            </button>
            </div>
            <div className="chat-composer-footer">
              <span className="chat-composer-hint">
                Enter to send. Shift+Enter for a new line.
              </span>
              <a
                className="chat-panel-human-link"
                href="https://greedyadventures.com/#contact"
                rel="noreferrer"
                target="_blank"
              >
                Talk to a human
              </a>
            </div>
          </form>
        </div>
      </section>

      {!showHeroPrompt && (
        <button
          aria-controls="chat-panel"
          aria-expanded={isOpen}
          className="button chat-launcher"
          onClick={() => setIsOpen((open) => !open)}
          ref={launcherRef}
          type="button"
        >
          {isOpen ? <CloseIcon /> : <AssistantIcon />}
          <span>{isOpen ? "Close chat" : "Chat with us"}</span>
        </button>
      )}
    </div>
  );
}
