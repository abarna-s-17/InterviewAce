import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Button } from "./ui/Button";

export function AppShell({
  role,
  userName,
  xp,
  streak,
  logout,
  children,
}: {
  role: string;
  userName: string;
  xp: number;
  streak: number;
  logout: () => void;
  children: React.ReactNode;
}) {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      <header className="px-10 pt-10 pb-6">
        <div className="gradient-hero rounded-3xl glass p-6 shadow-soft">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm text-white/70">InterviewAce</div>
              <div className="text-2xl font-bold tracking-tight">
                Smart Interview Preparation Ecosystem
              </div>
              <div className="mt-2 flex gap-3 text-sm text-white/80">
                <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-1">
                  XP: <span className="font-semibold">{xp}</span>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-1">
                  Streak: <span className="font-semibold">{streak}</span>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-1">
                  Role: <span className="font-semibold">{role}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-sm text-white/80">
                Welcome, <span className="font-semibold">{userName}</span>
              </div>
              <Button
                variant="secondary"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <Sidebar role={role} />

      <main className="px-8 pb-16 pt-4 ml-28">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

