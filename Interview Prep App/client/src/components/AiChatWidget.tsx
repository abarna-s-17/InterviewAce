import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Send, X } from "lucide-react";
import { apiFetch } from "../services/api";
import { Button } from "./ui/Button";

type ChatMsg = { id: string; role: "user" | "ai"; content: string };

function useTypingEffect(text: string, enabled: boolean, speedMs = 10) {
  const [out, setOut] = useState("");
  useEffect(() => {
    if (!enabled) {
      setOut(text);
      return;
    }
    setOut("");
    let i = 0;
    const t = window.setInterval(() => {
      i += 1;
      setOut(text.slice(0, i));
      if (i >= text.length) window.clearInterval(t);
    }, speedMs);
    return () => window.clearInterval(t);
  }, [text, enabled, speedMs]);
  return out;
}

export function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "m0",
      role: "ai",
      content:
        "Ask me anything about interviews. I’ll simulate an AI response with typing and delays.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [typingEnabled, setTypingEnabled] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const lastAi = messages.filter((m) => m.role === "ai").at(-1);
  const typedText = useTypingEffect(lastAi?.content || "", typingEnabled, 8);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const suggestions = useMemo(
    () => ["Explain Deadlock", "How do I structure STAR?", "Give system design prompts"],
    [],
  );

  const send = async (text: string) => {
    if (!text.trim()) return;
    setDraft("");
    const userMsg: ChatMsg = { id: `${Date.now()}_u`, role: "user", content: text.trim() };
    setMessages((prev) => [...prev, userMsg]);

    setLoading(true);
    setTypingEnabled(false);

    const res = await apiFetch<{ text: string }>("/api/ai/chat", {
      method: "POST",
      body: { message: text.trim() },
    });

    setLoading(false);
    const aiMsg: ChatMsg = { id: `${Date.now()}_a`, role: "ai", content: res.text };
    setMessages((prev) => [...prev, aiMsg]);
    // Enable typing once AI message is placed
    setTimeout(() => setTypingEnabled(true), 50);
  };

  return (
    <div className="fixed right-6 bottom-6 z-40">
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="glass rounded-3xl border border-white/10 shadow-soft w-[360px] overflow-hidden"
          >
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <MessageCircle size={18} />
                </div>
                <div>
                  <div className="font-semibold">Interview AI</div>
                  <div className="text-xs text-white/60">Fake AI, real vibe</div>
                </div>
              </div>
              <button
                className="text-white/70 hover:text-white transition"
                onClick={() => setOpen(false)}
                aria-label="Close AI chat"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 max-h-[360px] overflow-auto space-y-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-2xl px-3 py-2 border border-white/10 ${
                    m.role === "user"
                      ? "bg-white/5 ml-6"
                      : "bg-white/0 mr-6"
                  }`}
                >
                  <div className="text-xs text-white/60 mb-1">{m.role === "user" ? "You" : "AI"}</div>
                  <div className="text-sm whitespace-pre-wrap break-words">
                    {m.role === "ai" && typingEnabled && lastAi?.id === m.id ? typedText : m.content}
                  </div>
                </div>
              ))}

              {loading ? (
                <div className="text-sm text-white/70">
                  Typing<span className="inline-block ml-1 animate-pulse">...</span>
                </div>
              ) : null}

              <div ref={endRef} />
            </div>

            <div className="p-4 border-t border-white/10">
              <div className="flex gap-2 mb-3">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition"
                    onClick={() => send(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(draft);
                }}
                className="flex gap-2"
              >
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask InterviewAce..."
                  className="flex-1 rounded-2xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
                />
                <Button type="submit" className="px-3" disabled={loading}>
                  <Send size={16} />
                  <span className="ml-2">Send</span>
                </Button>
              </form>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {!open ? (
        <motion.button
          initial={{ scale: 0.98 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.06 }}
          className="glass rounded-3xl border border-white/10 w-14 h-14 flex items-center justify-center shadow-soft"
          onClick={() => setOpen(true)}
          aria-label="Open AI chat"
        >
          <MessageCircle size={20} />
        </motion.button>
      ) : null}
    </div>
  );
}

