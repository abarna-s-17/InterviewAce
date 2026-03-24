import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { apiFetch } from "../services/api";
import { GlassCard } from "../components/ui/GlassCard";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";

export function QuickRevisionPage() {
  const [loading, setLoading] = useState(true);
  const [formulas, setFormulas] = useState<{ title: string; body: string }[]>([]);
  const [facts, setFacts] = useState<{ title: string; body: string }[]>([]);

  const cards = useMemo(() => {
    const c = [
      ...facts.map((f) => ({ id: `f_${f.title}`, title: f.title, body: f.body })),
      ...formulas.map((f) => ({ id: `p_${f.title}`, title: f.title, body: f.body })),
    ];
    return c.length ? c : [{ id: "empty", title: "Start", body: "Loading revision deck..." }];
  }, [facts, formulas]);

  const [idx, setIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ deck: { formulas: any[]; facts: any[] } }>("/api/revision/deck")
      .then((d) => {
        setFormulas(d.deck.formulas);
        setFacts(d.deck.facts);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!running) return;
    if (secondsLeft <= 0) return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [secondsLeft, running]);

  useEffect(() => {
    if (secondsLeft === 0) setRunning(false);
  }, [secondsLeft]);

  const current = cards[idx] || cards[0];

  const swipe = (dir: "left" | "right") => {
    // right: mark as "mastered", left: "need revision"
    setIdx((i) => Math.min(cards.length - 1, i + 1));
    if (dir === "right") {
      // small bonus feel by bumping timer slightly
      setSecondsLeft((s) => Math.min(60, s + 1));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-sm text-white/70">Module</div>
          <h2 className="text-2xl font-bold">Quick Revision</h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm">
            <span className="text-white/70">Timer:</span>{" "}
            <span className="font-bold text-indigo-200">{secondsLeft}s</span>
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setSecondsLeft(60);
              setRunning(true);
              setIdx(0);
            }}
          >
            <RotateCcw size={16} className="mr-2" />
            Restart
          </Button>
        </div>
      </div>

      <div className="grid xl:grid-cols-[1fr_0.7fr] gap-6 items-start">
        <GlassCard className="p-6">
          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-10 w-full rounded-2xl" />
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <div className="text-sm text-white/70">
                  Swipe the card ({idx + 1}/{cards.length})
                </div>
                <div className="text-xs text-white/60">
                  Swipe right to "Master", left to "Revise"
                </div>
              </div>

              <div className="mt-5 relative">
                <motion.div
                  drag={secondsLeft > 0 ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  onDragEnd={(_, info) => {
                    const x = info.offset.x;
                    if (x > 90) swipe("right");
                    else if (x < -90) swipe("left");
                  }}
                  whileTap={{ scale: 0.99 }}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-soft cursor-grab active:cursor-grabbing"
                >
                  <div className="text-sm text-white/70">Flashcard</div>
                  <div className="mt-2 text-2xl font-bold">{current.title}</div>
                  <div className="mt-4 text-sm text-white/85 whitespace-pre-wrap leading-relaxed">
                    {current.body}
                  </div>

                  <div className="mt-6 flex gap-3">
                    <div className="flex-1 rounded-2xl bg-white/5 border border-white/10 px-4 py-2 text-center text-xs text-white/70">
                      Swipe left: Revise
                    </div>
                    <div className="flex-1 rounded-2xl bg-white/5 border border-white/10 px-4 py-2 text-center text-xs text-white/70">
                      Swipe right: Master
                    </div>
                  </div>
                </motion.div>
              </div>
            </>
          )}
        </GlassCard>

        <div className="space-y-6">
          <GlassCard className="p-5">
            <div className="font-semibold">60-second revision concept</div>
            <div className="text-sm text-white/70 mt-2">
              Judges love crisp answers. This mode forces fast recall: definition, one example, and a
              final one-liner takeaway.
            </div>
            <div className="mt-4 grid gap-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm">
                <span className="text-indigo-200 font-semibold">Rule:</span> 3-part structure.
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm">
                <span className="text-indigo-200 font-semibold">Time:</span> 60 seconds total.
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm">
                <span className="text-indigo-200 font-semibold">Goal:</span> fast recall under pressure.
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="font-semibold">Important formulas</div>
            <div className="text-sm text-white/70 mt-2">Quick reference list</div>
            <div className="mt-4 space-y-3">
              {(formulas.length ? formulas.slice(0, 3) : cards.slice(0, 3)).map((f: any) => (
                <div key={f.title} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                  <div className="text-sm font-semibold">{f.title}</div>
                  <div className="text-xs text-white/70 mt-1">{f.body}</div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

