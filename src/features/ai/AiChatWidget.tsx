"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

type ChatRole = "user" | "assistant";

type ChatResponse = {
  reply: string;
  suggestedDoctorId: string | null;
  emergency: boolean;
};

export type ChatDoctorOption = {
  id: string;
  name: string;
  specialty: string;
  serviceName: string;
  bookingHref: string;
};

type ChatBubble = {
  id: string;
  role: ChatRole;
  content: string;
  suggestedDoctorId?: string | null;
  emergency?: boolean;
  typing?: boolean;
};

type Props = {
  tenantId: string;
  clinicName: string;
  doctors: ChatDoctorOption[];
  /** Milliseconds between typing chunks. Tests can pass 0 for instant replies. */
  typeSpeedMs?: number;
};

const QUICK_PROMPTS = [
  "How do I book an appointment?",
  "Where are you located?",
  "What are the opening hours?",
  "Which doctor should I see?",
];

const ERROR_REPLY =
  "Sorry — I could not reach the clinic assistant just now. Please try again, or choose a doctor on the page.";

function initialsOf(name: string) {
  const clean = name.replace(/^(dr\.?|prof\.?|professor|consultant)\s+/i, "").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
}

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function isChatResponse(value: unknown): value is ChatResponse {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.reply === "string" &&
    candidate.reply.trim().length > 0 &&
    (candidate.suggestedDoctorId === null || typeof candidate.suggestedDoctorId === "string") &&
    typeof candidate.emergency === "boolean"
  );
}

export function AiChatWidget({
  tenantId,
  clinicName,
  doctors,
  typeSpeedMs = 18,
}: Props) {
  const panelId = useId();
  const inputId = useId();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatBubble[]>(() => [
    {
      id: "welcome",
      role: "assistant",
      content: `Hi! I'm the ${clinicName} clinic assistant. Ask me about doctors, services, locations, opening hours or how to book.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(0);
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 40);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (typeof endRef.current?.scrollIntoView === "function") {
      endRef.current.scrollIntoView({ block: "end" });
    }
  }, [messages, loading, open]);

  function nextId(prefix: string) {
    nextIdRef.current += 1;
    return `${prefix}-${nextIdRef.current}`;
  }

  async function appendReply(response: ChatResponse) {
    const full = response.reply.trim();
    const assistantId = nextId("assistant");
    const base: ChatBubble = {
      id: assistantId,
      role: "assistant",
      content: full,
      suggestedDoctorId: response.emergency ? null : response.suggestedDoctorId,
      emergency: response.emergency,
    };

    if (typeSpeedMs <= 0) {
      setMessages((current) => [...current, base]);
      return;
    }

    setMessages((current) => [...current, { ...base, content: "", typing: true }]);
    const chunkSize = Math.max(1, Math.ceil(full.length / 38));
    for (let index = Math.min(chunkSize, full.length); index < full.length; index += chunkSize) {
      await wait(typeSpeedMs);
      if (!aliveRef.current) return;
      const visible = full.slice(0, index);
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId ? { ...message, content: visible } : message,
        ),
      );
    }
    await wait(typeSpeedMs);
    if (!aliveRef.current) return;
    setMessages((current) =>
      current.map((message) =>
        message.id === assistantId ? { ...base, content: full, typing: false } : message,
      ),
    );
  }

  async function sendQuestion(raw: string) {
    const question = raw.trim();
    if (!question || loading) return;

    const userMessage: ChatBubble = {
      id: nextId("user"),
      role: "user",
      content: question,
    };
    const wireMessages = [...messages, userMessage]
      .filter((message) => message.id !== "welcome" && !message.typing && message.content.trim())
      .slice(-10)
      .map((message) => ({ role: message.role, content: message.content }));

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setLoading(true);

    let response: ChatResponse = {
      reply: ERROR_REPLY,
      suggestedDoctorId: null,
      emergency: false,
    };

    try {
      const result = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId, messages: wireMessages }),
      });
      if (!result.ok) throw new Error("chat request failed");
      const payload: unknown = await result.json();
      if (!isChatResponse(payload)) throw new Error("invalid chat response");
      response = payload;
    } catch {
      response = {
        reply: ERROR_REPLY,
        suggestedDoctorId: null,
        emergency: false,
      };
    }

    try {
      await appendReply(response);
    } finally {
      if (aliveRef.current) setLoading(false);
    }
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendQuestion(input);
    }
  }

  const showTypingIndicator = loading && !messages.some((message) => message.typing);
  const showQuickPrompts = messages.length <= 1;

  return (
    <div className="cb-chat-root">
      {open ? (
        <section
          id={panelId}
          className="cb-chat-panel"
          role="dialog"
          aria-modal="false"
          aria-label={`${clinicName} clinic assistant`}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
              launcherRef.current?.focus();
            }
          }}
        >
          <header className="cb-chat-header">
            <div className="cb-chat-header-identity">
              <span className="cb-chat-header-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                  <path
                    d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.5 10.1 12.8 4.5 10.9 10.1 9 12 3.5Z"
                    fill="currentColor"
                  />
                </svg>
              </span>
              <div className="cb-chat-header-text">
                <span className="cb-chat-eyebrow">KLINIC ASSISTANT</span>
                <strong>{clinicName}</strong>
                <span className="cb-chat-subtitle">
                  <span className="cb-chat-online-dot" aria-hidden="true" />
                  Clinic questions, answered
                </span>
              </div>
            </div>
            <button
              type="button"
              className="cb-chat-close"
              aria-label="Close assistant"
              onClick={() => {
                setOpen(false);
                launcherRef.current?.focus();
              }}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                <path
                  d="M6 6l12 12M18 6 6 18"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </header>

          <div className="cb-chat-body" aria-live="polite" aria-busy={loading}>
            {showQuickPrompts ? (
              <div className="cb-chat-quick" aria-label="Suggested questions">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="cb-chat-chip"
                    onClick={() => {
                      setInput(prompt);
                      inputRef.current?.focus();
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            ) : null}

            {messages.map((message) => {
              const doctor =
                message.role === "assistant" &&
                !message.emergency &&
                message.suggestedDoctorId
                  ? doctors.find((option) => option.id === message.suggestedDoctorId)
                  : undefined;

              if (message.role === "user") {
                return (
                  <div key={message.id} className="cb-chat-row is-user">
                    <div className="cb-chat-bubble is-user">{message.content}</div>
                  </div>
                );
              }

              return (
                <div key={message.id} className="cb-chat-row">
                  {message.emergency ? (
                    <div role="alert" className="cb-chat-emergency">
                      <span className="cb-chat-emergency-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                          <path
                            d="M12 3.5 22 20H2L12 3.5Z"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M12 9v5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                          <circle cx="12" cy="17" r="1" fill="currentColor" />
                        </svg>
                      </span>
                      <div>
                        <strong>Emergency</strong>
                        <span>{message.content}</span>
                      </div>
                    </div>
                  ) : (
                    <div className={`cb-chat-bubble${message.typing ? " is-typing" : ""}`}>
                      {message.content}
                    </div>
                  )}

                  {doctor ? (
                    <div className="cb-chat-doctor">
                      <span className="cb-chat-doctor-avatar" aria-hidden="true">
                        {initialsOf(doctor.name)}
                      </span>
                      <div className="cb-chat-doctor-text">
                        <strong>{doctor.name}</strong>
                        <span>
                          {[doctor.specialty, doctor.serviceName].filter(Boolean).join(" - ")}
                        </span>
                      </div>
                      <a
                        className="cb-chat-doctor-cta"
                        href={doctor.bookingHref}
                        onClick={() => setOpen(false)}
                      >
                        Book this
                      </a>
                    </div>
                  ) : null}
                </div>
              );
            })}

            {showTypingIndicator ? (
              <div className="cb-chat-row">
                <div
                  className="cb-chat-bubble cb-chat-typing"
                  role="status"
                  aria-label="Assistant is typing"
                >
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            ) : null}
            <div ref={endRef} />
          </div>

          <div className="cb-chat-composer">
            <div className="cb-chat-input-row">
              <label htmlFor={inputId} className="cb-chat-sr-only">
                Ask a question
              </label>
              <textarea
                id={inputId}
                ref={inputRef}
                className="cb-chat-input"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleComposerKeyDown}
                rows={1}
                maxLength={1000}
                placeholder="Ask about doctors, hours, locations..."
                aria-label="Ask a question"
              />
              <button
                type="button"
                className="cb-chat-send"
                aria-label="Send message"
                onClick={() => void sendQuestion(input)}
                disabled={loading || input.trim().length === 0}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                  <path
                    d="M4 12 20 4l-6 16-3-7-7-1Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
            <p className="cb-chat-note">
              <span>This is a booking assistant, not a diagnosis. See the doctor.</span>
              <a href="/privacy">Privacy</a>
            </p>
          </div>
        </section>
      ) : null}

      <button
        ref={launcherRef}
        type="button"
        className="cb-chat-launcher"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="cb-chat-launcher-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
            <path
              d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.5 10.1 12.8 4.5 10.9 10.1 9 12 3.5Z"
              fill="currentColor"
            />
          </svg>
        </span>
        <span>Ask Klinic</span>
      </button>
    </div>
  );
}
