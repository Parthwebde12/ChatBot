"use client";

import { useChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  type InferUITools,
  type UIDataTypes,
  type UIMessage,
} from "ai";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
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
  const [selectedPackage, setSelectedPackage] = useState<
    Parameters<typeof PackageCard>[0]["packageInfo"] | null
  >(null);
  const panelRef = useRef<HTMLElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const { messages, sendMessage, status, error, regenerate } = useChat<ChatMessage>({
    messages: [welcomeMessage],
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });
  const isBusy = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (isOpen) {
      panelRef.current?.querySelector<HTMLInputElement>("#chat-message")?.focus();
    } else {
      launcherRef.current?.focus();
    }
  }, [isOpen]);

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
        ref={panelRef}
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

        <div aria-live="polite" className="chat-messages" ref={messagesRef}>
          {messages.map((message) => (
            <div className="chat-message-group" key={message.id}>
              {message.parts.map((part, index) => {
                if (part.type === "text") {
                  if (message.role === "assistant") {
                    return (
                      <div
                        className="chat-assistant-message"
                        key={`${message.id}-text-${index}`}
                      >
                        <span className="chat-assistant-avatar">
                          <AssistantIcon />
                        </span>
                        <p className="chat-message chat-message-assistant">
                          {part.text}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <p
                      className={`chat-message chat-message-${message.role}`}
                      key={`${message.id}-text-${index}`}
                    >
                      {part.text}
                    </p>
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
        ref={launcherRef}
        type="button"
      >
        {isOpen ? <CloseIcon /> : <AssistantIcon />}
        <span>{isOpen ? "Close chat" : "Chat with us"}</span>
      </button>
    </div>
  );
}
