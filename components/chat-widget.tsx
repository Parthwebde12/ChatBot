"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

type Message = {
  id: number;
  role: "assistant" | "user";
  text: string;
};

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: "assistant",
      text: "Nervous? Good. Ask away. What would you like to know about your first jump?",
    },
  ]);
  const nextMessageId = useRef(1);
  const responseTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (responseTimer.current !== null) {
        window.clearTimeout(responseTimer.current);
      }
    },
    [],
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();

    if (!text || isTyping) {
      return;
    }

    setMessages((current) => [
      ...current,
      { id: nextMessageId.current++, role: "user", text },
    ]);
    setDraft("");
    setHasError(false);
    setIsTyping(true);
    responseTimer.current = window.setTimeout(() => {
      setIsTyping(false);
      setHasError(true);
    }, 500);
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
          {messages.map((message) => (
            <p
              className={`chat-message chat-message-${message.role}`}
              key={message.id}
            >
              {message.text}
            </p>
          ))}
          {isTyping && (
            <p className="chat-typing" role="status">
              Greedy Adventures assistant is typing...
            </p>
          )}
          {hasError && (
            <p className="chat-error" role="alert">
              Something went wrong on our side. Try again, or reach the team
              directly.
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
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask about your first jump"
            value={draft}
          />
          <button className="button chat-send" disabled={isTyping} type="submit">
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
