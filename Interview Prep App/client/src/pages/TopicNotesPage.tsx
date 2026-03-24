import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bookmark, Sparkles } from "lucide-react";
import { apiFetch, getToken } from "../services/api";
import { GlassCard } from "../components/ui/GlassCard";
import { Skeleton } from "../components/ui/Skeleton";
import { Button } from "../components/ui/Button";

type TopicData = { id: string; title: string; markdown: string };

function useTypingEffect(text: string, enabled: boolean, speedMs = 9) {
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

export function TopicNotesPage() {
  const { subjectId = "", topicId = "" } = useParams();
  const nav = useNavigate();

  const [loading, setLoading] = useState(true);
  const [topic, setTopic] = useState<TopicData | null>(null);
  const [progressPct, setProgressPct] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);

  const startMs = useRef<number>(Date.now());
  const contentRef = useRef<HTMLDivElement | null>(null);

  const [aiPrompt, setAiPrompt] = useState("Explain Deadlock");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState("");
  const [aiTyping, setAiTyping] = useState(false);

  const typedAi = useTypingEffect(aiResponse, aiTyping, 8);

  const readingTime = useMemo(() => {
    const md = topic?.markdown || "";
    const words = md.trim().split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.round(words / 200));
    return { words, minutes };
  }, [topic]);

  useEffect(() => {
    startMs.current = Date.now();
    setLoading(true);

    apiFetch<{ topic: TopicData }>(`/topics/${topicId}`)
      .then((d) => setTopic(d.topic))
      .finally(() => setLoading(false));

    // Load bookmarks state (best-effort)
    const t = getToken();
    if (t) {
      apiFetch<{ bookmarks: string[] }>("/api/progress/bookmarks")
        .then((d) => setBookmarked(d.bookmarks.includes(topicId)))
        .catch(() => setBookmarked(false));
    }

    // Scroll progress indicator
    const el = contentRef.current;
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop || 0;
      const rect = el?.getBoundingClientRect();
      // When element top hits some point, progress starts.
      if (!el) return;
      const top = el.offsetTop;
      const height = el.scrollHeight;
      const total = height - window.innerHeight * 0.6;
      const current = Math.min(Math.max(0, scrollTop + 40 - top), total);
      const pct = total <= 0 ? 0 : Math.round((current / total) * 100);
      setProgressPct(pct);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll as any);
  }, [subjectId, topicId]);

  useEffect(() => {
    return () => {
      const seconds = Math.floor((Date.now() - startMs.current) / 1000);
      // Track study time (fake)
      if (getToken() && topicId) {
        apiFetch("/api/progress/track-study", {
          method: "POST",
          body: { topicId, seconds },
        }).catch(() => null);
      }
    };
  }, [topicId]);

  const toggleBookmark = async () => {
    const next = !bookmarked;
    setBookmarked(next);
    try {
      await apiFetch("/api/progress/toggle-bookmark", {
        method: "POST",
        body: { subjectId, topicId },
      });
    } catch {
      setBookmarked(!next);
    }
  };

  const askAi = async () => {
    setAiLoading(true);
    setAiTyping(false);
    setAiResponse("");
    try {
      const res = await apiFetch<{ text: string }>("/api/ai/explain", {
        method: "POST",
        body: { prompt: aiPrompt },
      });
      setAiResponse(res.text);
      setAiTyping(true);
    } catch {
      setAiResponse("AI failed to respond. Try again.");
      setAiTyping(false);
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div>
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-10 w-20" />
          </div>
          <div className="mt-4">
            <Skeleton className="h-4 w-full" />
            <div className="mt-2 space-y-2">
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-9/12" />
              <Skeleton className="h-4 w-10/12" />
            </div>
          </div>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          className="text-sm text-white/70 hover:text-white transition"
          onClick={() => nav(`/app/study/${subjectId}`)}
        >
          ← Back to topics
        </button>
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-1 text-sm text-white/70">
            Reading time: <span className="font-semibold text-white">{readingTime.minutes} min</span>
          </div>
          <Button
            variant={bookmarked ? "primary" : "secondary"}
            onClick={toggleBookmark}
          >
            <Bookmark size={16} className="mr-2" />
            {bookmarked ? "Bookmarked" : "Bookmark"}
          </Button>
        </div>
      </div>

      <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/10">
        <motion.div
          className="h-full bg-gradient-to-r from-indigo-500 to-fuchsia-500"
          style={{ width: `${progressPct}%` }}
          initial={{ width: 0 }}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.25 }}
        />
      </div>

      <div className="grid xl:grid-cols-[1.2fr_0.8fr] gap-6">
        <GlassCard className="p-7">
          <div ref={contentRef} className="space-y-5">
            <h1 className="text-2xl font-bold">{topic?.title}</h1>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              className="text-sm leading-relaxed text-white/90 [&_h2]:text-lg [&_h2]:mt-5 [&_h3]:text-base [&_ul]:list-disc [&_ol]:list-decimal [&_li]:ml-5"
            >
              {topic?.markdown || ""}
            </ReactMarkdown>
          </div>
        </GlassCard>

        <div className="space-y-6">
          <GlassCard className="p-5">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-indigo-200" />
              <div className="font-semibold">AI Explain Concept</div>
            </div>
            <div className="text-sm text-white/70 mt-1">
              Simulates a real AI typing experience. (Dummy backend)
            </div>

            <div className="mt-4 space-y-2">
              <input
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                className="w-full rounded-2xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
                placeholder="Explain Deadlock"
              />
              <Button onClick={askAi} disabled={aiLoading} className="w-full">
                {aiLoading ? "Thinking..." : "Explain"}
              </Button>
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 min-h-[160px]">
              {aiLoading && !aiResponse ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-4 w-4/5" />
                </div>
              ) : (
                <div className="text-sm text-white/90 whitespace-pre-wrap">
                  {aiTyping ? typedAi : aiResponse}
                </div>
              )}
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="text-sm text-white/70">Quick win</div>
            <div className="mt-2 font-semibold">How to ace questions from this topic</div>
            <div className="text-sm text-white/75 mt-3 space-y-2">
              <div>1) Start with definition</div>
              <div>2) Give steps / algorithm</div>
              <div>3) Mention trade-offs + edge cases</div>
              <div>4) Close with a one-line summary</div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

