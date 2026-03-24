import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { apiFetch } from "../services/api";
import { GlassCard } from "../components/ui/GlassCard";
import { Skeleton } from "../components/ui/Skeleton";

export function CompanyDetailPage() {
  const { companyId = "" } = useParams();
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState<any>(null);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ company: any }>("/api/companies/" + companyId)
      .then((d) => setCompany(d.company))
      .finally(() => setLoading(false));
  }, [companyId]);

  const timeline = useMemo(() => company?.timeline || [], [company]);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm text-white/70">Company Preparation</div>
        <h2 className="text-2xl font-bold">{loading ? "Loading..." : company?.name}</h2>
      </div>

      {loading ? (
        <div className="grid xl:grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <Skeleton className="h-6 w-2/3" />
            <div className="mt-4 space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </GlassCard>
          <GlassCard className="p-6">
            <Skeleton className="h-6 w-2/3" />
            <div className="mt-4 space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </GlassCard>
        </div>
      ) : (
        <div className="grid xl:grid-cols-[1.15fr_0.85fr] gap-6 items-start">
          <div className="space-y-6">
            <GlassCard className="p-6">
              <div className="font-semibold text-indigo-200">Interview pattern</div>
              <div className="text-sm text-white/75 mt-2">{company.pattern}</div>

              <div className="mt-4">
                <div className="text-sm text-white/70">Question types</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {company.questionTypes.map((q: string) => (
                    <div key={q} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs">
                      {q}
                    </div>
                  ))}
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="font-semibold">Preparation roadmap timeline</div>
              <div className="text-sm text-white/70 mt-1">Animated weekly focus blocks</div>

              <div className="mt-5 space-y-3">
                {timeline.map((t: any, i: number) => (
                  <motion.div
                    key={t.week}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: i * 0.04 }}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-semibold">Week {t.week}</div>
                      <div className="text-xs text-white/60">Focus</div>
                    </div>
                    <div className="mt-2 text-sm text-white/75">{t.focus}</div>
                    <div className="mt-3 h-2 rounded-full bg-white/5 border border-white/10 overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-indigo-500 to-fuchsia-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.round((i + 1) * (100 / timeline.length))}%` }}
                        transition={{ duration: 0.35 }}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </GlassCard>
          </div>

          <div className="space-y-6">
            <GlassCard className="p-6">
              <div className="font-semibold">Tips cards</div>
              <div className="mt-3 space-y-3">
                {company.tips.map((tip: any) => (
                  <div key={tip.title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="text-sm font-semibold">{tip.title}</div>
                    <div className="text-sm text-white/70 mt-1">{tip.body}</div>
                  </div>
                ))}
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="font-semibold">Experience stories</div>
              <div className="mt-3 space-y-3">
                {company.stories.map((s: any) => (
                  <div key={s.title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="text-sm font-semibold">{s.title}</div>
                    <div className="text-sm text-white/70 mt-1">{s.body}</div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
}

