import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { apiFetch } from "../services/api";
import { GlassCard } from "../components/ui/GlassCard";
import { Skeleton } from "../components/ui/Skeleton";

export function StudyModePage() {
  const [subjects, setSubjects] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  useEffect(() => {
    setLoading(true);
    apiFetch<{ subjects: { id: string; name: string }[] }>("/subjects")
      .then((d) => setSubjects(d.subjects))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <div className="text-sm text-white/70">Core Module 1</div>
          <h2 className="text-2xl font-bold">Study Mode</h2>
        </div>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <GlassCard key={i} className="p-5">
                <Skeleton className="h-6 w-2/3" />
                <div className="mt-3">
                  <Skeleton className="h-4 w-full" />
                  <div className="mt-2">
                    <Skeleton className="h-4 w-5/6" />
                  </div>
                </div>
              </GlassCard>
            ))
          : subjects.map((s) => (
              <motion.div
                key={s.id}
                whileHover={{ y: -3, scale: 1.01 }}
                className="cursor-pointer"
                onClick={() => nav(`/app/study/${s.id}`)}
              >
                <GlassCard className="p-6">
                  <div className="text-sm text-white/70">Subject</div>
                  <div className="mt-2 text-xl font-bold">{s.name}</div>
                  <div className="mt-3 text-sm text-white/70">
                    Topic cards, full notes, bookmarks, progress.
                  </div>
                  <div className="mt-5 inline-flex items-center gap-2 text-sm text-indigo-200">
                    Start learning <span className="text-white/50">→</span>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
      </div>
    </div>
  );
}

