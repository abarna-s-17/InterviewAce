import React from "react";
import { NavLink } from "react-router-dom";
import {
  BookOpen,
  Sparkles,
  Globe,
  GraduationCap,
  BrainCircuit,
  LineChart,
  Trophy,
  UserCog,
  BriefcaseBusiness,
  Settings,
} from "lucide-react";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-2xl p-2 transition-transform transform-gpu hover:scale-[1.06] ${isActive ? "bg-white/10 border border-white/10" : "bg-white/0 border border-transparent"}`;

const base = "fixed left-6 top-24 z-30 w-14 glass rounded-3xl p-3 flex flex-col gap-2 shadow-soft";

export function Sidebar({ role }: { role: string }) {
  return (
    <aside className={base}>
      <NavLink to="/app/study" className={linkClass} title="Study Mode">
        <BookOpen size={18} />
      </NavLink>
      <NavLink to="/app/revision" className={linkClass} title="Quick Revision">
        <Sparkles size={18} />
      </NavLink>
      <NavLink to="/app/company" className={linkClass} title="Company Prep">
        <Globe size={18} />
      </NavLink>
      <NavLink to="/app/practice" className={linkClass} title="Practice Mode">
        <GraduationCap size={18} />
      </NavLink>
      <NavLink to="/app/quiz" className={linkClass} title="Quiz">
        <BrainCircuit size={18} />
      </NavLink>
      <NavLink to="/app/analytics" className={linkClass} title="Analytics">
        <LineChart size={18} />
      </NavLink>
      <NavLink to="/app/gamification" className={linkClass} title="Gamification">
        <Trophy size={18} />
      </NavLink>
      {role === "recruiter" ? (
        <NavLink to="/recruiter/dashboard" className={linkClass} title="Recruiter">
          <BriefcaseBusiness size={18} />
        </NavLink>
      ) : null}
      {role === "admin" ? (
        <NavLink to="/app/admin" className={linkClass} title="Admin Panel">
          <UserCog size={18} />
        </NavLink>
      ) : null}
    </aside>
  );
}

