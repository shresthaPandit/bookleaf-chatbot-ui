"use client";

import { useState, useRef, useEffect, useCallback } from "react";

// ─── Types ──────────────────────────────────────────────────────────────────

type Role = "user" | "bot";

interface Message {
  id: string;
  role: Role;
  text: string;
  escalated?: boolean;
  timestamp: Date;
}

interface WebhookResponse {
  response: string;
  author_id: string | null;
  identity_confidence: number;
  escalated: boolean;
}

// ─── SVG Icons ───────────────────────────────────────────────────────────────

const LeafIcon = ({ className = "" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M20 44C20 44 4 34 4 18C4 9.163 11.163 2 20 2C28.837 2 36 9.163 36 18C36 34 20 44 20 44Z"
      fill="currentColor"
      opacity="0.9"
    />
    <path
      d="M20 44C20 44 4 34 4 18C4 9.163 11.163 2 20 2"
      stroke="currentColor"
      strokeWidth="0.5"
      opacity="0.3"
      fill="none"
    />
    <line x1="20" y1="8" x2="20" y2="44" stroke="white" strokeWidth="1" opacity="0.35" />
    <line x1="20" y1="16" x2="11" y2="24" stroke="white" strokeWidth="0.7" opacity="0.25" />
    <line x1="20" y1="22" x2="29" y2="30" stroke="white" strokeWidth="0.7" opacity="0.25" />
    <line x1="20" y1="28" x2="12" y2="34" stroke="white" strokeWidth="0.7" opacity="0.25" />
  </svg>
);

const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5">
    <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.18 9.81a19.79 19.79 0 01-3.07-8.68A2 2 0 012.09 1h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// ─── Typing indicator ─────────────────────────────────────────────────────────

const TypingIndicator = () => (
  <div className="flex items-start gap-3 message-enter">
    <div className="w-8 h-8 rounded-full bg-forest-700 border border-forest-600 flex items-center justify-center flex-shrink-0">
      <LeafIcon className="w-4 h-4 text-gold-400" />
    </div>
    <div className="bg-forest-800 border border-forest-700 rounded-2xl rounded-tl-sm px-4 py-3">
      <div className="flex gap-1.5 items-center h-5">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  </div>
);

// ─── Single message bubble ────────────────────────────────────────────────────

const MessageBubble = ({ msg }: { msg: Message }) => {
  const isUser = msg.role === "user";

  return (
    <div className={`flex items-start gap-3 message-enter ${isUser ? "flex-row-reverse" : ""}`}>
      {/* Avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-forest-700 border border-forest-600 flex items-center justify-center flex-shrink-0 mt-0.5">
          <LeafIcon className="w-4 h-4 text-gold-400" />
        </div>
      )}

      {/* Bubble */}
      <div
        className={`
          max-w-[78%] px-4 py-3 rounded-2xl text-sm leading-relaxed
          ${isUser
            ? "bg-gold-400 text-forest-950 rounded-tr-sm font-lato font-normal"
            : msg.escalated
              ? "bg-forest-900 border border-gold-600/40 text-cream-100 rounded-tl-sm"
              : "bg-forest-800 border border-forest-700 text-cream-100 rounded-tl-sm"
          }
        `}
        style={{ fontFamily: "var(--font-lato)" }}
      >
        {msg.escalated && !isUser && (
          <div className="flex items-center gap-1.5 mb-2 pb-2 border-b border-gold-600/20">
            <PhoneIcon />
            <span className="text-gold-400 text-xs font-semibold tracking-wider uppercase" style={{ fontFamily: "var(--font-lato)" }}>
              Support Required
            </span>
          </div>
        )}
        <p className="whitespace-pre-wrap">{msg.text}</p>
        <p
          className={`text-xs mt-1.5 ${isUser ? "text-forest-800/70" : "text-cream-400/50"}`}
          style={{ fontFamily: "var(--font-lato)" }}
        >
          {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </p>
      </div>
    </div>
  );
};

// ─── Suggested prompts ────────────────────────────────────────────────────────

const SUGGESTIONS = [
  "What's the status of my book?",
  "When will my royalties be paid?",
  "How do I update my author profile?",
  "What is the publishing timeline?",
];

// ─── Main component ───────────────────────────────────────────────────────────

export default function ChatInterface() {
  const [messages, setMessages]     = useState<Message[]>([]);
  const [input, setInput]           = useState("");
  const [senderName, setSenderName] = useState("");
  const [isTyping, setIsTyping]     = useState(false);
  const [started, setStarted]       = useState(false);
  const [nameError, setNameError]   = useState(false);

  const bottomRef  = useRef<HTMLDivElement>(null);
  const inputRef   = useRef<HTMLTextAreaElement>(null);
  const nameRef    = useRef<HTMLInputElement>(null);

  const webhookUrl = process.env.NEXT_PUBLIC_WEBHOOK_URL ?? "";

  // Auto-scroll on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Auto-resize textarea
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
  };

  const startChat = () => {
    if (!senderName.trim()) {
      setNameError(true);
      nameRef.current?.focus();
      return;
    }
    setNameError(false);
    setStarted(true);
    setTimeout(() => {
      // Greeting message from bot
      setMessages([{
        id: crypto.randomUUID(),
        role: "bot",
        text: `Hello${senderName ? ", " + senderName.split(" ")[0] : ""}! I'm the BookLeaf Author Support assistant. I can help you with royalties, publishing timelines, manuscript status, and more. How can I assist you today?`,
        timestamp: new Date(),
      }]);
      inputRef.current?.focus();
    }, 300);
  };

  const sendMessage = useCallback(async (text?: string) => {
    const messageText = (text ?? input).trim();
    if (!messageText || isTyping) return;

    setInput("");
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
    }

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      text: messageText,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: messageText,
          sender_name: senderName,
          channel: "web",
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: WebhookResponse = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "bot",
          text: data.response ?? "I'm sorry, I didn't get a response. Please try again.",
          escalated: data.escalated,
          timestamp: new Date(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "bot",
          text: "I'm having trouble connecting right now. Please try again in a moment.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  }, [input, isTyping, senderName, webhookUrl]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ── Welcome screen ──────────────────────────────────────────────────────────
  if (!started) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">
        {/* Background decorative leaves */}
        <div className="absolute top-0 left-0 w-64 h-64 opacity-5 -translate-x-1/2 -translate-y-1/2">
          <LeafIcon className="w-full h-full text-green-400" />
        </div>
        <div className="absolute bottom-0 right-0 w-96 h-96 opacity-5 translate-x-1/3 translate-y-1/3 rotate-180">
          <LeafIcon className="w-full h-full text-green-400" />
        </div>

        {/* Card */}
        <div
          className="w-full max-w-md bg-forest-900/80 backdrop-blur-sm border border-forest-700/60 rounded-3xl p-8 shadow-2xl"
          style={{ boxShadow: "0 0 60px rgba(12, 34, 24, 0.8), 0 0 0 1px rgba(201, 162, 55, 0.08)" }}
        >
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-forest-700 border border-forest-600 flex items-center justify-center mb-4 shadow-lg">
              <LeafIcon className="w-7 h-10 text-gold-400" />
            </div>
            <h1
              className="text-4xl font-light tracking-tight logo-shimmer"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              BookLeaf
            </h1>
            <p
              className="text-cream-400/70 text-sm mt-1 tracking-widest uppercase"
              style={{ fontFamily: "var(--font-lato)", letterSpacing: "0.18em" }}
            >
              Author Support
            </p>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-forest-700" />
            <LeafIcon className="w-3 h-4 text-gold-400/40" />
            <div className="flex-1 h-px bg-forest-700" />
          </div>

          {/* Name input */}
          <div className="space-y-3">
            <label
              className="block text-cream-300/80 text-xs tracking-widest uppercase"
              style={{ fontFamily: "var(--font-lato)", letterSpacing: "0.14em" }}
            >
              Your Name
            </label>
            <input
              ref={nameRef}
              type="text"
              value={senderName}
              onChange={(e) => { setSenderName(e.target.value); setNameError(false); }}
              onKeyDown={(e) => e.key === "Enter" && startChat()}
              placeholder="Enter your full name"
              className={`
                w-full px-4 py-3 rounded-xl text-cream-100 placeholder-cream-400/30
                bg-forest-800 border text-sm transition-all duration-200
                ${nameError
                  ? "border-red-500/60 focus:border-red-400 ring-1 ring-red-500/20"
                  : "border-forest-600 focus:border-gold-500 focus:ring-1 focus:ring-gold-500/20"
                }
              `}
              style={{ fontFamily: "var(--font-lato)" }}
              autoFocus
            />
            {nameError && (
              <p className="text-red-400 text-xs" style={{ fontFamily: "var(--font-lato)" }}>
                Please enter your name to continue.
              </p>
            )}
          </div>

          {/* CTA button */}
          <button
            onClick={startChat}
            className="w-full mt-6 py-3.5 rounded-xl font-semibold text-sm tracking-wide
              bg-gradient-to-r from-gold-400 to-gold-300 text-forest-950
              hover:from-gold-300 hover:to-gold-200
              active:from-gold-500 active:to-gold-400
              transition-all duration-200 shadow-lg hover:shadow-gold-400/20
              hover:shadow-xl"
            style={{ fontFamily: "var(--font-lato)", letterSpacing: "0.05em" }}
          >
            Start Conversation
          </button>

          {/* Footer note */}
          <p
            className="text-center text-cream-400/40 text-xs mt-5"
            style={{ fontFamily: "var(--font-lato)" }}
          >
            Powered by BookLeaf AI · Available 24/7
          </p>
        </div>
      </div>
    );
  }

  // ── Chat screen ─────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto">

      {/* Header */}
      <header
        className="flex items-center justify-between px-5 py-4 border-b border-forest-700/50 bg-forest-900/90 backdrop-blur-md flex-shrink-0"
        style={{ boxShadow: "0 1px 0 rgba(201,162,55,0.06)" }}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-forest-700 border border-forest-600 flex items-center justify-center">
            <LeafIcon className="w-4 h-6 text-gold-400" />
          </div>
          <div>
            <h2
              className="text-lg font-light logo-shimmer leading-none"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              BookLeaf
            </h2>
            <p
              className="text-cream-400/50 text-xs leading-none mt-0.5"
              style={{ fontFamily: "var(--font-lato)" }}
            >
              Author Support
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span
            className="text-green-400 text-xs"
            style={{ fontFamily: "var(--font-lato)" }}
          >
            Online
          </span>
        </div>
      </header>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} msg={msg} />
        ))}

        {isTyping && <TypingIndicator />}

        {/* Suggested prompts (shown only when 1 message = just the greeting) */}
        {messages.length === 1 && !isTyping && (
          <div className="flex flex-wrap gap-2 pt-2 message-enter" style={{ animationDelay: "200ms" }}>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => sendMessage(s)}
                className="px-3 py-1.5 rounded-full text-xs border border-forest-600 text-cream-300/70
                  hover:border-gold-500/60 hover:text-gold-400 hover:bg-gold-400/5
                  transition-all duration-200"
                style={{ fontFamily: "var(--font-lato)" }}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div
        className="flex-shrink-0 border-t border-forest-700/50 bg-forest-900/90 backdrop-blur-md px-4 py-3"
      >
        {/* Sender badge */}
        <div className="flex items-center gap-1.5 mb-2">
          <div className="w-4 h-4 rounded-full bg-gold-400/20 border border-gold-400/40 flex items-center justify-center">
            <span className="text-gold-400 text-[8px] font-bold">{senderName.charAt(0).toUpperCase()}</span>
          </div>
          <span
            className="text-cream-400/40 text-xs"
            style={{ fontFamily: "var(--font-lato)" }}
          >
            {senderName}
          </span>
        </div>

        <div className="flex items-end gap-3">
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your book, royalties, timeline…"
            rows={1}
            className="flex-1 bg-forest-800 border border-forest-600 rounded-xl px-4 py-2.5
              text-cream-100 placeholder-cream-400/25 text-sm resize-none
              focus:border-gold-500/50 focus:ring-1 focus:ring-gold-500/15
              transition-all duration-200 leading-relaxed"
            style={{ fontFamily: "var(--font-lato)", maxHeight: "120px", overflowY: "auto" }}
            disabled={isTyping}
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || isTyping}
            className={`
              flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center
              transition-all duration-200
              ${input.trim() && !isTyping
                ? "bg-gold-400 text-forest-950 hover:bg-gold-300 shadow-lg hover:shadow-gold-400/30 active:bg-gold-500"
                : "bg-forest-700 text-forest-500 cursor-not-allowed"
              }
            `}
          >
            <SendIcon />
          </button>
        </div>

        <p
          className="text-center text-cream-400/25 text-xs mt-2"
          style={{ fontFamily: "var(--font-lato)" }}
        >
          Press Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
