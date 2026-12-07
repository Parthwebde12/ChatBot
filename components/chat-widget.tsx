"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState } from "react";
import type { FormEvent } from "react";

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

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const { messages, sendMessage, status, error, regenerate } = useChat({
    messages: [welcomeMessage],
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });
  const isBusy = status === "submitted" || status === "streaming";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();

    if (!text || isBusy) {
      return;
    }

    void sendMessage({ text });
    setDraft("");
  }

  return (
    <div className="chat-controls">
      <a
        className="chat-human-link"
        href="https://greedyadventures.com/#contact"
        target="_blank"
        rel="noreferrer"
      >
        Talk to a human
      </a>

      <section
        aria-label="Greedy Adventures chat"
        className="chat-panel"
        hidden={!isOpen}
        id="chat-panel"
      >
        <header className="chat-header">
          <div>
            <p className="eyebrow">Greedy Adventures assistant</p>
            <p className="chat-header-caption">Here for your first jump</p>
          </div>
          <button
            aria-label="Close chat"
            className="chat-close"
            onClick={() => setIsOpen(false)}
            type="button"
          >
            Close
          </button>
        </header>

        <div aria-live="polite" className="chat-messages">
          {messages.map((message) => {
            const text = message.parts.reduce(
              (value, part) =>
                part.type === "text" ? value + part.text : value,
              "",
            );

            if (!text) {
              return null;
            }

            return (
              <p
                className={`chat-message chat-message-${message.role}`}
                key={message.id}
              >
                {text}
              </p>
            );
          })}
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
          <input
            autoComplete="off"
            id="chat-message"
            maxLength={4_000}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask about your first jump"
            value={draft}
          />
          <button
            className="button chat-send"
            disabled={isBusy || !draft.trim()}
            type="submit"
          >
            Send
          </button>
        </form>
      </section>

      <button
        aria-controls="chat-panel"
        aria-expanded={isOpen}
        className="button chat-launcher"
        onClick={() => setIsOpen((open) => !open)}
        type="button"
      >
        {isOpen ? "Close chat" : "Chat with us"}
      </button>
    </div>
  );
}
