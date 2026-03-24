import React from "react";
import { motion } from "framer-motion";

export function Button({
  children,
  onClick,
  type = "button",
  className = "",
  variant = "primary",
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
}) {
  const base =
    "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition-transform transform-gpu hover:scale-[1.03] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed";

  const styles =
    variant === "primary"
      ? "bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white shadow-soft"
      : variant === "secondary"
        ? "bg-white/5 text-slate-100 border border-white/10 hover:bg-white/10"
        : "bg-transparent text-slate-100 hover:bg-white/10 border border-transparent";

  return (
    <motion.button
      type={type}
      onClick={onClick}
      whileHover={{ y: -1 }}
      className={`${base} ${styles} ${className}`}
      disabled={disabled}
    >
      {children}
    </motion.button>
  );
}

