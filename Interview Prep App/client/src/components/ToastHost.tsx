import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useToasts } from "../context/ToastContext";

export function ToastHost() {
  const { toasts, removeToast } = useToasts();

  return (
    <div className="fixed right-6 top-6 z-50 space-y-3">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="glass rounded-2xl border border-white/10 px-4 py-3 w-[320px]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold">{t.title}</div>
                {t.description ? <div className="text-sm text-white/70 mt-1">{t.description}</div> : null}
              </div>
              <button
                onClick={() => removeToast(t.id)}
                className="text-white/60 hover:text-white transition"
                aria-label="Close toast"
              >
                ✕
              </button>
            </div>
            <div className={`mt-2 h-1 rounded-full ${t.variant === "success" ? "bg-emerald-400/70" : t.variant === "error" ? "bg-rose-400/70" : "bg-sky-400/70"}`} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

