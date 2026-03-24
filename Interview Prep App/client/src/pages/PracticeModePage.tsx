import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BadgeCheck, Clock, Mic, RotateCcw, Send, Shield, Sparkles } from "lucide-react";
import { apiFetch } from "../services/api";
import { GlassCard } from "../components/ui/GlassCard";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { useToasts } from "../context/ToastContext";
import {
  LineChart,
  Line,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

type MockQuestion = {
  id: string;
  text: string;
  tags: string[];
  difficulty: string;
};

function useTypingEffect(text: string, enabled: boolean, speedMs = 8) {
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

function ConfettiBurst({ fire }: { fire: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!fire) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const w = parent.clientWidth;
    const h = parent.clientHeight;
    canvas.width = w;
    canvas.height = h;

    const count = 90;
    const particles = Array.from({ length: count }).map(() => ({
      x: w / 2 + (Math.random() - 0.5) * 30,
      y: h / 2 + (Math.random() - 0.5) * 30,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.7) * 10 - 2,
      life: 90 + Math.random() * 30,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
      size: 3 + Math.random() * 4,
      color:
        Math.random() > 0.5
          ? "rgba(99,102,241,0.95)"
          : "rgba(236,72,153,0.95)",
    }));

    let raf = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.vy += 0.18; // gravity
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life -= 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
        ctx.restore();
      }
      particles.splice(0, particles.length, ...particles.filter((p) => p.life > 0));
      if (particles.length) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [fire]);

  return (
    <div className="pointer-events-none absolute inset-0">
      <canvas ref={ref} className="w-full h-full" />
    </div>
  );
}

export function PracticeModePage() {
  const { pushToast } = useToasts();

  const [tab, setTab] = useState<"mock" | "coding">("mock");

  // Mock interview states
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [tagsFilter, setTagsFilter] = useState<string[]>(["deadlock", "os"]);
  const [question, setQuestion] = useState<MockQuestion | null>(null);
  const [loadingQ, setLoadingQ] = useState(false);

  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(90);
  const [recording, setRecording] = useState(false);
  const [answer, setAnswer] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [aiFeedback, setAiFeedback] = useState("");
  const [aiTyping, setAiTyping] = useState(false);
  const typedFeedback = useTypingEffect(aiFeedback, aiTyping, 7);
  const [confidenceHistory, setConfidenceHistory] = useState<number[]>([]);
  const [xpGain, setXpGain] = useState(0);

  // Coding practice states
  const [codingDifficulty, setCodingDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [codingTags, setCodingTags] = useState<string[]>(["sliding-window"]);
  const [problemsLoading, setProblemsLoading] = useState(false);
  const [problems, setProblems] = useState<any[]>([]);
  const [selectedProblemId, setSelectedProblemId] = useState<string>("");
  const selectedProblem = problems.find((p) => p.id === selectedProblemId) || null;

  const [codeDraft, setCodeDraft] = useState("// Write your solution here...\n");
  const [runState, setRunState] = useState<"idle" | "running" | "success">("idle");
  const [confettiFire, setConfettiFire] = useState(0);

  const tagUniverse = useMemo(
    () => ["arrays", "sliding-window", "strings", "hashmap", "dbms", "concept", "os", "deadlock", "system-design", "rate-limiting", "oops", "polymorphism"],
    [],
  );

  const loadQuestion = async () => {
    setLoadingQ(true);
    try {
      const d = await apiFetch<{ question: MockQuestion; timerSeconds: number }>(
        `/practice/questions?difficulty=${difficulty}`,
      );
      setQuestion(d.question);
      setSecondsLeft(d.timerSeconds);
      setAnswer("");
      setAiFeedback("");
      setAiTyping(false);
      setConfidenceHistory([]);
      setXpGain(0);
      setTimerRunning(false);
      setRecording(false);
    } finally {
      setLoadingQ(false);
    }
  };

  useEffect(() => {
    // initial question load
    loadQuestion().catch(() => null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const t = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [timerRunning, secondsLeft]);

  useEffect(() => {
    if (secondsLeft === 0 && timerRunning) {
      setTimerRunning(false);
      setRecording(false);
    }
  }, [secondsLeft, timerRunning]);

  const startRecording = () => {
    setRecording(true);
    setTimerRunning(true);
    pushToast({ title: "Recording started", description: "Simulating a mock interview response.", variant: "info" });
    // fake "speech to text": we just animate a placeholder after a few seconds
    const t = window.setTimeout(() => {
      setAnswer((prev) => {
        if (prev.trim()) return prev;
        return `Step 1: Define the concept.\nStep 2: Explain how it works.\nStep 3: Add trade-offs and edge cases.\nResult: A crisp takeaway sentence.\n`;
      });
    }, 1800);
    return () => window.clearTimeout(t);
  };

  const stopRecording = () => setRecording(false);

  const submit = async () => {
    if (!question) return;
    setSubmitting(true);
    setAiTyping(false);
    try {
      const res = await apiFetch<{
        score: number;
        feedback: string;
        xpGain: number;
      }>("/practice/submit", {
        method: "POST",
        body: { mode: "mock", questionId: question.id, answer },
      });

      setXpGain(res.xpGain);
      setAiFeedback(res.feedback);
      setConfidenceHistory([Math.max(20, res.score - 20), Math.max(30, res.score - 10), res.score]);
      setAiTyping(true);
      pushToast({ title: "Submission success", description: `Score: ${res.score} • +${res.xpGain} XP`, variant: "success" });
    } catch (e: any) {
      pushToast({ title: "Submission failed", description: e?.message || "Try again.", variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const loadProblems = async () => {
    setProblemsLoading(true);
    try {
      const tags = codingTags.join(",");
      const d = await apiFetch<{ problems: any[] }>(`/practice/problems?difficulty=${codingDifficulty}&tags=${encodeURIComponent(tags)}`);
      setProblems(d.problems);
      const first = d.problems[0]?.id;
      setSelectedProblemId(first || "");
      setCodeDraft("// Write your solution here...\n");
      setRunState("idle");
    } finally {
      setProblemsLoading(false);
    }
  };

  useEffect(() => {
    loadProblems().catch(() => null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codingDifficulty, codingTags.join(",")]);

  const runCode = async () => {
    if (!selectedProblem) return;
    setRunState("running");
    setConfettiFire(0);
    pushToast({ title: "Running code...", description: "Submitting to backend evaluator.", variant: "info" });
    try {
      const res = await apiFetch<{ passed: boolean; result: string; xpGain: number; feedback: string }>("/practice/submit", {
        method: "POST",
        body: {
          mode: "coding",
          problemId: selectedProblem.id,
          code: codeDraft,
        },
      });
      setRunState(res.passed ? "success" : "idle");
      if (res.passed) setConfettiFire((n) => n + 1);
      pushToast({
        title: res.result,
        description: `${res.feedback} • +${res.xpGain} XP`,
        variant: res.passed ? "success" : "error",
      });
    } catch (e: any) {
      setRunState("idle");
      pushToast({ title: "Submission failed", description: e?.message || "Try again.", variant: "error" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-sm text-white/70">Module</div>
          <h2 className="text-2xl font-bold">Practice Mode</h2>
        </div>
        <div className="flex gap-2">
          <Button variant={tab === "mock" ? "primary" : "secondary"} onClick={() => setTab("mock")}>
            <Mic size={16} className="mr-2" />
            Mock Interview
          </Button>
          <Button variant={tab === "coding" ? "primary" : "secondary"} onClick={() => setTab("coding")}>
            <Shield size={16} className="mr-2" />
            Coding Practice
          </Button>
        </div>
      </div>

      {tab === "mock" ? (
        <div className="grid xl:grid-cols-[1.05fr_0.95fr] gap-6 items-start">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-semibold">Random question generator</div>
                <div className="text-sm text-white/70 mt-1">Choose difficulty and tags, then start.</div>
              </div>
              <Button variant="secondary" onClick={() => loadQuestion()} disabled={loadingQ}>
                <RotateCcw size={16} className="mr-2" />
                New Question
              </Button>
            </div>

            <div className="mt-5 grid md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-sm text-white/70">Difficulty</div>
                <div className="mt-3 flex gap-2">
                  {(["easy", "medium", "hard"] as const).map((d) => (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className={`px-3 py-1 rounded-full text-xs border transition ${
                        d === difficulty ? "bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white border-transparent" : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-sm text-white/70">Tags filter</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {tagUniverse.slice(0, 8).map((t) => {
                    const active = tagsFilter.includes(t);
                    return (
                      <button
                        key={t}
                        onClick={() =>
                          setTagsFilter((prev) =>
                            active ? prev.filter((x) => x !== t) : [...prev, t],
                          )
                        }
                        className={`px-3 py-1 rounded-full text-xs border transition ${
                          active ? "bg-white/15 border-white/20 text-white" : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10"
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-3xl border border-white/10 bg-white/5 p-5 relative overflow-hidden">
              <AnimatePresence>
                {loadingQ ? (
                  <div className="space-y-3">
                    <Skeleton className="h-6 w-2/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <div className="font-semibold">{question?.difficulty?.toUpperCase()} Question</div>
                      <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
                        <Clock size={14} />
                        {secondsLeft}s
                      </div>
                    </div>
                    <div className="mt-3 text-sm text-white/90">{question?.text}</div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {(question?.tags || []).map((t) => (
                        <div key={t} className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70">
                          {t}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </AnimatePresence>

              <div className="mt-5 space-y-3">
                <div className="flex gap-3">
                  <Button
                    variant={recording ? "primary" : "secondary"}
                    onClick={() => {
                      if (!recording) startRecording();
                      else stopRecording();
                    }}
                    disabled={!question || submitting || loadingQ}
                  >
                    <Mic size={16} className="mr-2" />
                    {recording ? "Recording..." : "Record answer"}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setAnswer("");
                      setAiFeedback("");
                      setConfidenceHistory([]);
                      setXpGain(0);
                      setTimerRunning(false);
                      setRecording(false);
                      setSecondsLeft(90);
                    }}
                    disabled={submitting}
                  >
                    Reset
                  </Button>
                </div>

                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Write your answer... (or let simulation fill it)"
                  className="w-full min-h-[150px] rounded-3xl bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none"
                />

                <div className="flex items-center justify-between gap-4">
                  <div className="text-xs text-white/60">
                    Countdown timer animates while you record. Submit to get fake AI feedback.
                  </div>
                  <Button
                    onClick={submit}
                    disabled={!question || submitting || !answer.trim()}
                  >
                    <Sparkles size={16} className="mr-2" />
                    {submitting ? "Analyzing..." : "Submit for AI feedback"}
                  </Button>
                </div>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="font-semibold">Fake AI feedback</div>
            <div className="text-sm text-white/70 mt-1">Delayed response + typing effect + confidence chart</div>

            <div className="mt-4 rounded-3xl border border-white/10 bg-white/5 p-4 min-h-[140px]">
              {submitting && !aiFeedback ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ) : aiFeedback ? (
                <div className="text-sm whitespace-pre-wrap text-white/90">
                  {aiTyping ? typedFeedback : aiFeedback}
                </div>
              ) : (
                <div className="text-sm text-white/70">
                  Submit an answer to see AI feedback.
                </div>
              )}
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-white/70">Confidence score chart</div>
                {xpGain ? (
                  <div className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70">
                    +{xpGain} XP
                  </div>
                ) : null}
              </div>
              <div className="mt-3 h-[220px] rounded-3xl border border-white/10 bg-white/5 p-3">
                {confidenceHistory.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={confidenceHistory.map((y, i) => ({ i, y }))}>
                      <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                      <XAxis dataKey="i" tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                      <YAxis tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} domain={[0, 100]} />
                      <Line type="monotone" dataKey="y" stroke="url(#grad)" strokeWidth={3} dot={false} />
                      <defs>
                        <linearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0" stopColor="#6366f1" />
                          <stop offset="1" stopColor="#ec4899" />
                        </linearGradient>
                      </defs>
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-white/70">
                    Confidence will appear here after submission.
                  </div>
                )}
              </div>
            </div>
          </GlassCard>
        </div>
      ) : (
        <div className="grid xl:grid-cols-[0.9fr_1.1fr] gap-6 items-start">
          <GlassCard className="p-6 relative overflow-hidden">
            <ConfettiBurst fire={confettiFire} />
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">Problems list</div>
                <div className="text-sm text-white/70 mt-1">Difficulty + tag filters + fake submission animation</div>
              </div>
              <Button variant="secondary" onClick={() => loadProblems()} disabled={problemsLoading}>
                <RotateCcw size={16} className="mr-2" />
                Refresh
              </Button>
            </div>

            <div className="mt-4 grid md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-sm text-white/70">Difficulty filter</div>
                <div className="mt-3 flex gap-2">
                  {(["easy", "medium", "hard"] as const).map((d) => (
                    <button
                      key={d}
                      onClick={() => setCodingDifficulty(d)}
                      className={`px-3 py-1 rounded-full text-xs border transition ${
                        d === codingDifficulty ? "bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white border-transparent" : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-sm text-white/70">Tags filter</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["sliding-window", "arrays", "hashmap", "dbms", "concept"].map((t) => {
                    const active = codingTags.includes(t);
                    return (
                      <button
                        key={t}
                        onClick={() =>
                          setCodingTags((prev) =>
                            active ? prev.filter((x) => x !== t) : [...prev, t],
                          )
                        }
                        className={`px-3 py-1 rounded-full text-xs border transition ${
                          active ? "bg-white/15 border-white/20 text-white" : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10"
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {problemsLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-4 w-3/5" />
                </div>
              ) : (
                problems.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedProblemId(p.id)}
                    className={`w-full text-left rounded-2xl border transition px-4 py-3 ${
                      selectedProblemId === p.id
                        ? "bg-gradient-to-r from-indigo-500/20 to-fuchsia-500/20 border-indigo-400/30"
                        : "bg-white/5 border-white/10 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="font-semibold">{p.title}</div>
                      <div className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70">
                        {p.difficulty}
                      </div>
                    </div>
                    <div className="mt-2 flex gap-2 flex-wrap">
                      {(p.tags || []).slice(0, 3).map((t: string) => (
                        <div key={t} className="text-xs px-2 py-0.5 rounded-full border border-white/10 bg-white/0 text-white/70">
                          {t}
                        </div>
                      ))}
                    </div>
                  </button>
                ))
              )}
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-semibold">Fake code editor</div>
                <div className="text-sm text-white/70 mt-1">
                  {selectedProblem ? selectedProblem.title : "Select a problem"}
                </div>
              </div>
              <Button
                variant="primary"
                onClick={runCode}
                disabled={!selectedProblem || runState === "running"}
              >
                <Send size={16} className="mr-2" />
                {runState === "running" ? "Running..." : "Submit"}
              </Button>
            </div>

            <div className="mt-4 rounded-3xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                <div className="ml-auto text-xs text-white/60">main.ts</div>
              </div>
              <textarea
                value={codeDraft}
                onChange={(e) => setCodeDraft(e.target.value)}
                className="w-full min-h-[240px] rounded-2xl bg-black/20 border border-white/10 px-4 py-3 text-sm outline-none font-mono"
              />
            </div>

            <div className="mt-4 rounded-3xl border border-white/10 bg-white/5 p-4 min-h-[120px]">
              <div className="text-sm text-white/70">Fake result</div>
              <AnimatePresence mode="wait">
                {runState === "idle" ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 text-sm text-white/70">
                    Click `Submit` to simulate execution + success animation.
                  </motion.div>
                ) : runState === "running" ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 space-y-2">
                    <div className="text-sm text-white/80 font-semibold">Executing tests...</div>
                    <div className="h-2 rounded-full bg-white/5 border border-white/10 overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-indigo-500 to-fuchsia-500"
                        initial={{ width: 0 }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 1.0, ease: "easeOut" }}
                      />
                    </div>
                    <div className="text-xs text-white/60">Running in a sandbox (simulated).</div>
                  </motion.div>
                ) : (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3">
                    <div className="text-sm font-semibold text-emerald-200 flex items-center gap-2">
                      <BadgeCheck size={16} />
                      Accepted
                    </div>
                    <div className="text-xs text-white/60 mt-2">All tests passed (fake).</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}

