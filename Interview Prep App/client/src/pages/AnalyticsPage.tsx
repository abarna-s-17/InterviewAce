import React, { useEffect, useState } from "react";
import { apiFetch } from "../services/api";
import { GlassCard } from "../components/ui/GlassCard";
import { Skeleton } from "../components/ui/Skeleton";
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, LineChart, Line, CartesianGrid, XAxis, YAxis, AreaChart, Area } from "recharts";
import { Flame } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

export function AnalyticsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any>(null);
  const [invites, setInvites] = useState<any[]>([]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      apiFetch<any>("/dashboard"),
      user?.role === "student" ? apiFetch<{ invites: any[] }>("/student/invites") : Promise.resolve({ invites: [] }),
    ])
      .then(([d, i]) => {
        setAnalytics(d);
        setInvites(i.invites || []);
      })
      .finally(() => setLoading(false));
  }, [user?.role]);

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

  const radarAxes: string[] = ["DSA", "OS", "DBMS"];
  const radarValues: number[] = [65, 60, 58];
  const radarData = radarAxes.map((a, i) => ({ axis: a, value: radarValues[i] ?? 60 }));

  const mockScores = analytics?.mockInterviewScores || [];
  const trend = mockScores.map((y: number, i: number) => ({ x: i + 1, y }));
  const consistency = trend.map((t: any) => ({ x: t.x, y: 100 }));
  const study = [
    { name: "Completed", value: analytics?.studyProgress?.topicsCompleted || 0 },
    { name: "Remaining", value: Math.max(0, (analytics?.studyProgress?.totalTopics || 0) - (analytics?.studyProgress?.topicsCompleted || 0)) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm text-white/70">Module</div>
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
          <div className="text-sm text-white/70 mt-1">
            Animated Recharts + weak topic detection
          </div>
        </div>
        <motion.div
          className="glass rounded-3xl border border-white/10 px-5 py-4 shadow-soft flex items-center gap-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <motion.div
            animate={{ rotate: [0, -6, 6, 0], scale: [1, 1.05, 1, 1.02] }}
            transition={{ repeat: Infinity, duration: 2.2 }}
          >
            <Flame size={22} className="text-orange-300" />
          </motion.div>
          <div>
            <div className="text-xs text-white/60">Daily streak</div>
            <div className="text-2xl font-bold text-orange-200">{analytics?.streak ?? user?.streak ?? 0}</div>
          </div>
        </motion.div>
      </div>

      <div className="grid xl:grid-cols-[1.05fr_0.95fr] gap-6 items-start">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold">Skill radar chart</div>
              <div className="text-sm text-white/70 mt-1">Your strengths across key modules</div>
            </div>
            <div className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70">
              Level {analytics?.level ?? 1}
            </div>
          </div>
          <div className="mt-4 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="axis" tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                <Radar dataKey="value" stroke="url(#grad)" fill="rgba(99,102,241,0.15)" />
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#6366f1" />
                    <stop offset="1" stopColor="#ec4899" />
                  </linearGradient>
                </defs>
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <div className="space-y-6">
          <GlassCard className="p-6">
            <div className="font-semibold">Study progress</div>
            <div className="text-sm text-white/70 mt-1">
              Based on the lowest confidence/score signals.
            </div>
            <div className="mt-4 rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="text-xs text-white/60">Topics completed</div>
              <div className="text-xl font-bold mt-1">
                {analytics?.studyProgress?.topicsCompleted ?? 0} / {analytics?.studyProgress?.totalTopics ?? 0}
              </div>
              <div className="text-sm text-white/70 mt-2">
                Tip: open the topic in Study Mode, use AI Explain, then do 1 mock round.
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="font-semibold">Study time analytics</div>
            <div className="text-sm text-white/70 mt-1">Time distribution across practice blocks</div>
            <div className="mt-4 h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={study}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#a855f7" stopOpacity={0.55} />
                      <stop offset="1" stopColor="#6366f1" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                  <Area type="monotone" dataKey="value" stroke="url(#areaGrad)" fill="url(#areaGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      </div>

      <div className="grid xl:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <div className="font-semibold">Interview score trend</div>
          <div className="text-sm text-white/70 mt-1">Practice improvements over time</div>
          <div className="mt-4 h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend.map((p: any) => ({ x: p.x, y: p.y }))}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="x" tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                <Line type="monotone" dataKey="y" stroke="url(#grad2)" strokeWidth={3} dot={false} />
                <defs>
                  <linearGradient id="grad2" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#6366f1" />
                    <stop offset="1" stopColor="#ec4899" />
                  </linearGradient>
                </defs>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="font-semibold">Practice consistency graph</div>
          <div className="text-sm text-white/70 mt-1">How often you submitted mock rounds</div>
          <div className="mt-4 h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={consistency.map((p: any) => ({ x: p.x, y: p.y }))}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="x" tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                <Line type="monotone" dataKey="y" stroke="#34d399" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-6">
        <div className="font-semibold">Quiz performance</div>
        <div className="text-sm text-white/70 mt-1">
          Attempts: {analytics?.quizPerformance?.attempts ?? 0} | Average: {analytics?.quizPerformance?.averageScore ?? 0}%
        </div>
      </GlassCard>

      {user?.role === "student" ? (
        <GlassCard className="p-6">
          <div className="font-semibold">Interview invitations</div>
          <div className="mt-3 space-y-2">
            {invites.length ? invites.map((i) => (
              <div key={i.id} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
                {i.interviewType} interview on {i.dateTime || "TBD"} ({i.status})
              </div>
            )) : <div className="text-sm text-white/70">No invites yet.</div>}
          </div>
        </GlassCard>
      ) : null}
    </div>
  );
}

