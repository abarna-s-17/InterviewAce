import React, { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { GlassCard } from "../components/ui/GlassCard";
import { Button } from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";
import { useToasts } from "../context/ToastContext";

export function LoginPage() {
  const { login, loading } = useAuth();
  const { pushToast } = useToasts();
  const navigate = useNavigate();

  const [email, setEmail] = useState("student@test.com");
  const [password, setPassword] = useState("123456");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      pushToast({ title: "Welcome to InterviewAce", description: "Login successful.", variant: "success" });
      const role = localStorage.getItem("userRole");
      navigate(role === "recruiter" ? "/recruiter/dashboard" : "/dashboard", { replace: true });
    } catch (err: any) {
      pushToast({ title: "Login failed", description: err?.message || "Try again.", variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-8 items-center">
        <motion.div
          className="rounded-3xl glass p-8 gradient-hero shadow-soft"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm text-white/80">
            <Sparkles size={16} />
            Hackathon polished demo
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight">
            InterviewAce
          </h1>
          <p className="mt-3 text-white/80">
            Study. Practice. Analytics. Gamification. All with fake AI vibes and dummy JWT auth.
          </p>

          <div className="mt-6 space-y-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-sm text-white/70">Product feel</div>
              <div className="font-semibold">Linear + Stripe + Notion AI</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-sm text-white/70">Design rules</div>
              <div className="font-semibold">Glass, gradients, micro-animations, skeletons</div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
        >
          <GlassCard className="p-8">
            <h2 className="text-xl font-bold">Sign in</h2>
            <p className="text-sm text-white/70 mt-2">Use one of the hardcoded demo accounts.</p>

            <div className="mt-4 text-sm text-white/80 space-y-2">
              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2">
                <div className="text-white/70">student@test.com</div>
                <div className="font-semibold">123456</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2">
                <div className="text-white/70">admin@test.com</div>
                <div className="font-semibold">123456</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2">
                <div className="text-white/70">recruiter@test.com</div>
                <div className="font-semibold">123456</div>
              </div>
            </div>

            <form className="mt-6 space-y-4" onSubmit={onSubmit}>
              <label className="block">
                <div className="text-sm text-white/70 mb-1">Email</div>
                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <Mail size={16} className="text-white/60" />
                  <input
                    className="bg-transparent outline-none w-full"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="username"
                  />
                </div>
              </label>

              <label className="block">
                <div className="text-sm text-white/70 mb-1">Password</div>
                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <Lock size={16} className="text-white/60" />
                  <input
                    className="bg-transparent outline-none w-full"
                    value={password}
                    type="password"
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="123456"
                    autoComplete="current-password"
                  />
                </div>
              </label>

              <Button
                type="submit"
                disabled={loading || submitting}
                className="w-full mt-2"
              >
                {submitting ? "Signing in..." : "Login"}
              </Button>
            </form>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
}

