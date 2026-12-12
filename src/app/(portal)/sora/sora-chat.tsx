"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, Loader2 } from "lucide-react";
import { Notice } from "@/components/ui/notice";
import { cn } from "@/lib/utils";
import { sendSoraMessage } from "./actions";

interface Msg { role: "user" | "assistant"; content: string }

export function SoraChat({
  conversationId: initialId,
  initialMessages,
  context,
  starters,
  saveHistory,
  remaining,
}: {
  conversationId: string | null;
  initialMessages: Msg[];
  context: string;
  starters: string[];
  saveHistory: boolean;
  remaining: number;
}) {
  const [messages, setMessages] = useState<Msg[]>(initialMessages);
  const [conversationId, setConversationId] = useState(initialId);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [left, setLeft] = useState(remaining);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Braces matter: scrollIntoView can return a Promise in newer browsers, which React would treat as a cleanup function.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, pending]);

  const send = (value: string) => {
    const content = value.trim();
    if (!content || pending) return;
    setError(null);
    const prior = messages;
    setMessages([...prior, { role: "user", content }]);
    setText("");
    startTransition(async () => {
      const res = await sendSoraMessage({ conversationId, text: content, context, localHistory: saveHistory ? [] : prior.slice(-20) });
      if (!res.ok) {
        setMessages(prior);
        setText(content);
        setError(res.error);
        return;
      }
      setMessages((m) => [...m, { role: "assistant", content: res.reply }]);
      setLeft(res.remaining);
      if (res.conversationId && res.conversationId !== conversationId) {
        setConversationId(res.conversationId);
        router.replace(`/sora?c=${res.conversationId}`, { scroll: false });
      }
      inputRef.current?.focus();
    });
  };

  return (
    <div className="flex min-h-[32rem] flex-col rounded-[var(--radius-card)] border border-line bg-white shadow-soft">
      <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6" aria-live="polite" aria-relevant="additions" aria-busy={pending}>
        {messages.length === 0 && (
          <div className="py-6">
            <p className="text-lg font-bold text-navy-900">What would you like to think through?</p>
            <p className="mt-1 text-sm text-slate-text">Choose a starting point or write your own.</p>
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {starters.map((s) => (
                <li key={s}>
                  <button type="button" onClick={() => send(s)} className="h-full w-full rounded-2xl border border-line bg-mist/60 p-4 text-left text-sm font-medium text-navy-900 transition hover:border-teal-700 hover:bg-teal-50">
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={cn("flex gap-3", m.role === "user" && "justify-end")}>
            {m.role === "assistant" && <span aria-hidden className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy-900 text-xs font-extrabold text-white">S</span>}
            <div className={cn("max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-[0.95rem] leading-relaxed", m.role === "user" ? "rounded-br-md bg-teal-700 text-white" : "rounded-tl-md bg-mist text-ink")}>
              <span className="sr-only">{m.role === "user" ? "You said: " : "SORA said: "}</span>
              {m.content}
            </div>
          </div>
        ))}
        {pending && (
          <div className="flex items-center gap-3 text-sm text-slate-text">
            <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full bg-navy-900 text-xs font-extrabold text-white">S</span>
            <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> SORA is thinking…
          </div>
        )}
        <div ref={endRef} />
      </div>
      <div className="border-t border-line p-4">
        {error && <Notice tone="error" className="mb-3">{error}</Notice>}
        <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex items-end gap-2">
          <label htmlFor="sora-input" className="sr-only">Message SORA</label>
          <textarea
            id="sora-input"
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(text); } }}
            rows={2}
            maxLength={4000}
            placeholder="Write a message… (Shift+Enter for a new line)"
            className="max-h-40 min-h-12 flex-1 resize-y rounded-2xl border border-line px-4 py-3 text-sm focus:border-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-500/15"
          />
          <button type="submit" disabled={pending || !text.trim()} aria-label="Send message" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-navy-900 text-white transition hover:bg-navy-800 disabled:opacity-40">
            <ArrowUp className="h-5 w-5" />
          </button>
        </form>
        <p className="mt-2 text-xs text-slate-text">
          {left} messages left this month · {saveHistory ? "Conversations are saved to your account." : "History saving is off: this chat disappears when you leave."} SORA can make mistakes.
        </p>
      </div>
    </div>
  );
}
