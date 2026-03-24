import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Flame, Sparkles } from "lucide-react";
import { apiFetch } from "../services/api";
import { GlassCard } from "../components/ui/GlassCard";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { useToasts } from "../context/ToastContext";

export function GamificationPage() {
  const { pushToast } = useToasts();
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState<any>(null);
  const [unlocking, setUnlocking] = useState(false);

  const refresh = async () => {
    setLoading(true);
    try {
      const [dash, lb] = await Promise.all([
        apiFetch<any>("/dashboard"),
        apiFetch<any>("/leaderboard"),
      ]);
      setState({
        xp: dash.xp,
        level: dash.level,
        xpToNext: 100 - (dash.xp % 100),
        leaderboard: lb.leaderboard,
        dailyChallenge: { id: "dc1", title: "Complete one mock interview question", xp: 50 },
        completedDailyChallenge: false,
        streak: 0,
        achievements: [],
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh().catch(() => null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const completeDaily = async () => {
    setUnlocking(true);
    try {
      const res = await apiFetch<any>("/api/gamification/complete-daily", {
        method: "POST",
        body: {},
      });
      pushToast({ title: "Daily challenge complete", description: `+${res.xpGain} XP`, variant: "success" });
      await refresh();
    } catch (e: any) {
      pushToast({ title: "Failed", description: e?.message || "Try again.", variant: "error" });
    } finally {
      setTimeout(() => setUnlocking(false), 900);
    }
  };

  if (loading) {
    return (
      <div className="grid xl:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <Skeleton className="h-6 w-2/3" />
          <div className="mt-4 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </GlassCard>
        <GlassCard className="p-6">
          <Skeleton className="h-6 w-2/3" />
          <div className="mt-4 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </GlassCard>
      </div>
    );
  }

  const xp = state?.xp ?? 0;
  const level = state?.level ?? 1;
  const xpToNext = state?.xpToNext ?? 0;
  const daily = state?.dailyChallenge;

  const progressPct = Math.max(0, Math.min(100, Math.round(((800 - xpToNext) / 800) * 100)));

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm text-white/70">Module</div>
          <h2 className="text-2xl font-bold">Gamification</h2>
          <div className="text-sm text-white/70 mt-1">XP, levels, leaderboard, achievements</div>
        </div>
        <div className="flex gap-3">
          <div className="glass rounded-3xl border border-white/10 px-5 py-4 shadow-soft">
            <div className="text-xs text-white/60 flex items-center gap-2">
              <Flame size={16} className="text-orange-300" />
              Daily streak
            </div>
            <div className="text-2xl font-bold mt-1">{state?.streak ?? 0}</div>
          </div>
        </div>
      </div>

      <div className="grid xl:grid-cols-[1fr_1fr] gap-6 items-start">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold">Level badge</div>
              <div className="text-sm text-white/70 mt-1">Keep progressing to unlock achievements</div>
            </div>
            <div className="rounded-3xl bg-white/5 border border-white/10 px-5 py-3 flex items-center gap-3">
              <Trophy size={20} className="text-indigo-200" />
              <div>
                <div className="text-xs text-white/60">Current level</div>
                <div className="text-xl font-bold">Lv {level}</div>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-sm text-white/70">
              <span>XP: {xp}</span>
              <span>{xpToNext} XP to next</span>
            </div>
            <div className="mt-3 h-3 rounded-full bg-white/5 border border-white/10 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-indigo-500 to-fuchsia-500"
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.45 }}
              />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="font-semibold">Daily challenge</div>
          <div className="text-sm text-white/70 mt-1">A quick win for consistent learning</div>

          <div className="mt-5 rounded-3xl border border-white/10 bg-white/5 p-5 relative overflow-hidden">
            <div className="text-xs text-white/60">Today’s challenge</div>
            <div className="text-xl font-bold mt-1">{daily?.title}</div>
            <div className="text-sm text-white/70 mt-2">Reward: +{daily?.xp} XP</div>
            <div className="mt-4 flex gap-2">
              <Button
                variant={state?.completedDailyChallenge ? "secondary" : "primary"}
                disabled={state?.completedDailyChallenge}
                onClick={completeDaily}
              >
                {state?.completedDailyChallenge ? "Completed" : "Complete now"}
              </Button>
              <Button variant="ghost" onClick={() => {}}>
                View plan
              </Button>
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="grid xl:grid-cols-[1.1fr_0.9fr] gap-6 items-start">
        <GlassCard className="p-6">
          <div className="font-semibold">Leaderboard</div>
          <div className="text-sm text-white/70 mt-1">Dummy community stats</div>

          <div className="mt-4 space-y-2">
            {(state?.leaderboard || []).map((p: any, i: number) => (
              <div
                key={p.name}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-sm text-white/80">
                    {i + 1}
                  </div>
                  <div>
                    <div className="font-semibold">{p.name}</div>
                    <div className="text-xs text-white/60">{p.role}</div>
                  </div>
                </div>
                <div className="text-sm text-white/80 font-semibold">{p.xp} XP</div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="font-semibold">Achievements</div>
          <div className="text-sm text-white/70 mt-1">Unlock animation on daily completion</div>

          <div className="mt-4 rounded-3xl border border-white/10 bg-white/5 p-5">
            {state?.achievements?.length ? (
              <div className="space-y-2">
                {state.achievements.map((id: string) => (
                  <div key={id} className="text-sm text-white/80">
                    <span className="text-indigo-200 font-semibold">Unlocked:</span> {id}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-white/70">No achievements yet. Complete daily challenge to unlock.</div>
            )}
          </div>
        </GlassCard>
      </div>

      <AnimatePresence>
        {unlocking ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="glass rounded-3xl border border-white/10 p-8 shadow-soft"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-3xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 flex items-center justify-center">
                  <Sparkles size={22} className="text-white" />
                </div>
                <div>
                  <div className="text-sm text-white/70">Achievement unlocked</div>
                  <div className="text-2xl font-bold">Daily Momentum</div>
                </div>
              </div>
              <div className="mt-3 text-sm text-white/70">
                Keep the streak alive with consistent practice.
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

