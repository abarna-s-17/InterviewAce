import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { apiFetch } from "../services/api";
import { GlassCard } from "../components/ui/GlassCard";
import { Skeleton } from "../components/ui/Skeleton";

export function CompaniesPage() {
  const nav = useNavigate();
  const [companies, setCompanies] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ companies: { id: string; name: string }[] }>("/api/companies")
      .then((d) => setCompanies(d.companies))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm text-white/70">Module</div>
        <h2 className="text-2xl font-bold">Company Wise Preparation</h2>
        <div className="text-sm text-white/70 mt-1">Amazon, Zoho, TCS, Infosys, Soliton, Google</div>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <GlassCard key={i} className="p-5">
                <Skeleton className="h-6 w-2/3" />
                <div className="mt-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6 mt-2" />
                </div>
              </GlassCard>
            ))
          : companies.map((c) => (
              <motion.div
                key={c.id}
                whileHover={{ y: -3, scale: 1.01 }}
                className="cursor-pointer"
                onClick={() => nav(`/app/company/${c.id}`)}
              >
                <GlassCard className="p-6">
                  <div className="text-sm text-white/70">Company</div>
                  <div className="mt-2 text-2xl font-bold">{c.name}</div>
                  <div className="mt-4 text-sm text-white/70">Pattern, roadmap, tips, and experience stories.</div>
                </GlassCard>
              </motion.div>
            ))}
      </div>
    </div>
  );
}

