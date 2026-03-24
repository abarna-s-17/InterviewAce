import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { apiFetch } from "../services/api";
import { GlassCard } from "../components/ui/GlassCard";
import { Skeleton } from "../components/ui/Skeleton";

export function StudyTopicsPage() {
  const { subjectId = "" } = useParams();
  const nav = useNavigate();

  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState<{
    id: string;
    name: string;
    topics: { id: string; title: string }[];
  } | null>(null);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ subjects: { id: string; name: string; topics: { id: string; title: string }[] }[] }>(
      "/subjects",
    )
      .then((d) => setSubject(d.subjects.find((s) => s.id === subjectId) || null))
      .finally(() => setLoading(false));
  }, [subjectId]);

  return (
    <div>
      <div className="mb-6">
        <div className="text-sm text-white/70">Study Mode</div>
        <h2 className="text-2xl font-bold">{loading ? "Loading..." : subject?.name}</h2>
        <div className="text-sm text-white/70 mt-1">Pick a topic to open full notes.</div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <GlassCard key={i} className="p-5">
                <Skeleton className="h-5 w-2/3" />
                <div className="mt-3">
                  <Skeleton className="h-4 w-5/6" />
                </div>
              </GlassCard>
            ))
          : subject?.topics.map((t) => (
              <motion.div
                key={t.id}
                whileHover={{ y: -3, scale: 1.01 }}
                onClick={() => nav(`/app/study/${subjectId}/${t.id}`)}
                className="cursor-pointer"
              >
                <GlassCard className="p-6">
                  <div className="text-sm text-white/70">Topic</div>
                  <div className="mt-2 text-xl font-bold">{t.title}</div>
                  <div className="mt-3 text-sm text-white/70">Full markdown notes + progress indicator + bookmarks.</div>
                </GlassCard>
              </motion.div>
            ))}
      </div>
    </div>
  );
}

