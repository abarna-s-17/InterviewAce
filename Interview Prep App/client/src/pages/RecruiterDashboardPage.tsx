import React, { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../services/api";
import { GlassCard } from "../components/ui/GlassCard";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, BarChart, Bar } from "recharts";
import { useToasts } from "../context/ToastContext";

export function RecruiterDashboardPage() {
  const { pushToast } = useToasts();
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState<"dashboard" | "discovery" | "shortlist" | "jobs" | "analytics">("dashboard");

  const [dashboard, setDashboard] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [shortlisted, setShortlisted] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [pipeline, setPipeline] = useState<any>({});
  const [analytics, setAnalytics] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [insight, setInsight] = useState<string>("");
  const [insightLoading, setInsightLoading] = useState(false);

  const [q, setQ] = useState("");
  const [skill, setSkill] = useState("");
  const [minXp, setMinXp] = useState("");
  const [minQuiz, setMinQuiz] = useState("");
  const [minMock, setMinMock] = useState("");
  const [minStudy, setMinStudy] = useState("");

  const [inviteForm, setInviteForm] = useState({ studentId: "", dateTime: "", interviewType: "Technical" });
  const [jobForm, setJobForm] = useState({ title: "", description: "", skills: "DSA,Communication", deadline: "" });

  const fetchAll = async () => {
    const [d, s, sh, j, p, a] = await Promise.all([
      apiFetch<any>("/recruiter/dashboard"),
      apiFetch<any>(`/recruiter/students?q=${encodeURIComponent(q)}&skill=${encodeURIComponent(skill)}&minXp=${minXp || 0}&minQuiz=${minQuiz || 0}&minMock=${minMock || 0}&minStudy=${minStudy || 0}`),
      apiFetch<any>("/recruiter/shortlisted"),
      apiFetch<any>("/recruiter/jobs"),
      apiFetch<any>("/recruiter/pipeline"),
      apiFetch<any>("/recruiter/analytics"),
    ]);
    setDashboard(d);
    setStudents(s.students);
    setShortlisted(sh.students);
    setJobs(j.jobs);
    setPipeline(p.pipeline);
    setAnalytics(a);
  };

  useEffect(() => {
    setLoading(true);
    fetchAll().finally(() => setLoading(false));
    const id = window.setInterval(fetchAll, 30000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openStudent = async (id: number) => {
    const res = await apiFetch<any>(`/recruiter/student/${id}`);
    setProfile(res.student);
    setInsight("");
  };
  const shortlist = async (id: number) => {
    await apiFetch("/recruiter/shortlist", { method: "POST", body: { studentId: id } });
    fetchAll();
  };
  const unshortlist = async (id: number) => {
    await apiFetch(`/recruiter/shortlist?studentId=${id}`, { method: "DELETE" });
    fetchAll();
  };
  const generateInsight = async (id: number) => {
    setInsightLoading(true);
    try {
      const res = await apiFetch<any>(`/recruiter/insight/${id}`, { method: "POST" });
      setInsight(res.insight);
    } finally {
      setInsightLoading(false);
    }
  };
  const sendInvite = async () => {
    await apiFetch("/recruiter/invite", { method: "POST", body: { ...inviteForm, studentId: Number(inviteForm.studentId) } });
    pushToast({ title: "Invite sent", description: "Interview invite scheduled.", variant: "success" });
    setInviteForm({ studentId: "", dateTime: "", interviewType: "Technical" });
  };
  const createJob = async () => {
    await apiFetch("/recruiter/job", {
      method: "POST",
      body: { title: jobForm.title, description: jobForm.description, skills: jobForm.skills.split(",").map((x) => x.trim()), deadline: jobForm.deadline },
    });
    setJobForm({ title: "", description: "", skills: "DSA,Communication", deadline: "" });
    fetchAll();
  };
  const deleteJob = async (id: number) => {
    await apiFetch(`/recruiter/job?id=${id}`, { method: "DELETE" });
    fetchAll();
  };

  if (loading) {
    return (
      <div className="grid xl:grid-cols-2 gap-6">
        <GlassCard className="p-6"><Skeleton className="h-6 w-2/3" /></GlassCard>
        <GlassCard className="p-6"><Skeleton className="h-6 w-2/3" /></GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm text-white/70">Recruiter</div>
        <h2 className="text-2xl font-bold">Recruiter Control Center</h2>
      </div>

      <div className="flex gap-2 flex-wrap">
        {(["dashboard", "discovery", "shortlist", "jobs", "analytics"] as const).map((s) => (
          <Button key={s} variant={section === s ? "primary" : "secondary"} onClick={() => setSection(s)}>
            {s}
          </Button>
        ))}
      </div>

      {section === "dashboard" ? (
        <div className="grid xl:grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <div className="font-semibold">Recruiter dashboard</div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
              <div>Total candidates: <b>{dashboard?.totalCandidates ?? 0}</b></div>
              <div>Avg interview score: <b>{dashboard?.averageInterviewScore ?? 0}</b></div>
              <div>Pipeline applied: <b>{dashboard?.hiringPipelineStatus?.applied ?? 0}</b></div>
              <div>Pipeline shortlisted: <b>{dashboard?.hiringPipelineStatus?.shortlisted ?? 0}</b></div>
              <div>Pipeline interviewed: <b>{dashboard?.hiringPipelineStatus?.interviewed ?? 0}</b></div>
              <div>Pipeline selected: <b>{dashboard?.hiringPipelineStatus?.selected ?? 0}</b></div>
            </div>
          </GlassCard>
          <GlassCard className="p-6">
            <div className="font-semibold">Skill distribution</div>
            <div className="mt-4 h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboard?.skillDistribution || []}>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="skill" tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                  <Bar dataKey="value" fill="rgba(99,102,241,0.75)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      ) : null}

      {section === "discovery" ? (
        <div className="grid xl:grid-cols-[1.1fr_0.9fr] gap-6">
          <GlassCard className="p-6">
            <div className="flex gap-2 flex-wrap mb-3">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search student..." className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <input value={skill} onChange={(e) => setSkill(e.target.value)} placeholder="Skill filter" className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <input value={minXp} onChange={(e) => setMinXp(e.target.value)} placeholder="Min XP" className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm w-24" />
              <input value={minQuiz} onChange={(e) => setMinQuiz(e.target.value)} placeholder="Min Quiz" className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm w-24" />
              <input value={minMock} onChange={(e) => setMinMock(e.target.value)} placeholder="Min Mock" className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm w-24" />
              <input value={minStudy} onChange={(e) => setMinStudy(e.target.value)} placeholder="Min Study" className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm w-24" />
              <Button variant="secondary" onClick={fetchAll}>Apply</Button>
            </div>
            <div className="space-y-2">
              {students.map((s) => (
                <div key={s.id} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold">{s.email}</span>
                    <span>Readiness: {s.readinessScore}</span>
                  </div>
                  <div className="text-xs text-white/70 mt-1">
                    XP {s.xp} | Quiz {s.quizPerformance.averageScore}% | Mock {s.mockInterview.averageScore}% | Study {s.studyProgress.topicsCompleted}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <Button variant="secondary" onClick={() => openStudent(s.id)}>Open Profile</Button>
                    <Button variant="secondary" onClick={() => shortlist(s.id)}>Shortlist</Button>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
          <GlassCard className="p-6">
            <div className="font-semibold">Student profile</div>
            {profile ? (
              <div className="mt-3 space-y-2 text-sm">
                <div>{profile.email}</div>
                <div>XP {profile.xp} | Level {profile.level}</div>
                <div>Study topics: {profile.studyProgress.topicsCompleted}</div>
                <div>Quiz avg: {profile.quizPerformance.averageScore}%</div>
                <div>Mock avg: {profile.mockInterview.averageScore}%</div>
                <div>Coding success: {profile.codingPractice.successRate}%</div>
                <div>Strengths: {(profile.strengths || []).join(", ") || "-"}</div>
                <div>Weaknesses: {(profile.weaknesses || []).join(", ") || "-"}</div>
                <div className="h-[170px] mt-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={(profile.skillRadar || []).map((x) => ({ skill: x.skill, score: x.score }))}>
                      <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                      <XAxis dataKey="skill" tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                      <YAxis tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} domain={[0, 100]} />
                      <Line type="monotone" dataKey="score" stroke="rgba(99,102,241,0.8)" strokeWidth={3} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex gap-2 mt-2">
                  <Button variant="secondary" onClick={() => generateInsight(profile.id)}>Generate Candidate Insight</Button>
                </div>
                {insightLoading ? <div className="text-sm text-white/70">Generating insight...</div> : null}
                {insight ? <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm">{insight}</div> : null}
              </div>
            ) : (
              <div className="text-sm text-white/70 mt-2">Open a student profile to view detailed analytics.</div>
            )}
          </GlassCard>
        </div>
      ) : null}

      {section === "shortlist" ? (
        <GlassCard className="p-6">
          <div className="font-semibold">Shortlisted candidates</div>
          <div className="mt-3 space-y-2">
            {shortlisted.map((s) => (
              <div key={s.id} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <div className="flex justify-between text-sm">
                  <span>{s.email}</span>
                  <span>Readiness {s.readinessScore}</span>
                </div>
                <div className="mt-2 flex gap-2 flex-wrap">
                  <Button variant="secondary" onClick={() => openStudent(s.id)}>Profile</Button>
                  <Button variant="secondary" onClick={() => unshortlist(s.id)}>Remove</Button>
                  <input value={inviteForm.studentId} onChange={(e) => setInviteForm({ ...inviteForm, studentId: e.target.value })} placeholder="student id" className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm w-28" />
                  <input type="datetime-local" value={inviteForm.dateTime} onChange={(e) => setInviteForm({ ...inviteForm, dateTime: e.target.value })} className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
                  <select value={inviteForm.interviewType} onChange={(e) => setInviteForm({ ...inviteForm, interviewType: e.target.value })} className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm">
                    <option>Technical</option>
                    <option>HR</option>
                    <option>Coding</option>
                  </select>
                  <Button onClick={sendInvite}>Send Invite</Button>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      ) : null}

      {section === "jobs" ? (
        <div className="grid xl:grid-cols-[0.9fr_1.1fr] gap-6">
          <GlassCard className="p-6">
            <div className="font-semibold">Create job posting</div>
            <div className="mt-3 space-y-2">
              <input value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} placeholder="Job title" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <textarea value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} placeholder="Job description" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm min-h-[100px]" />
              <input value={jobForm.skills} onChange={(e) => setJobForm({ ...jobForm, skills: e.target.value })} placeholder="Skills comma separated" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <input type="date" value={jobForm.deadline} onChange={(e) => setJobForm({ ...jobForm, deadline: e.target.value })} className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <Button onClick={createJob}>Create Job</Button>
            </div>
          </GlassCard>
          <GlassCard className="p-6">
            <div className="font-semibold">Recruiter jobs</div>
            <div className="mt-3 space-y-2">
              {jobs.map((j) => (
                <div key={j.id} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <div className="flex justify-between text-sm">
                    <span>{j.title}</span>
                    <span>Applicants: {j.applicantsCount || 0}</span>
                  </div>
                  <div className="text-xs text-white/70 mt-1">{j.description}</div>
                  <div className="mt-2">
                    <Button variant="ghost" onClick={() => deleteJob(j.id)}>Delete</Button>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      ) : null}

      {section === "analytics" ? (
        <div className="grid xl:grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <div className="font-semibold">Top skills / skill gap</div>
            <div className="mt-4 h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.topSkills || []}>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="skill" tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                  <Bar dataKey="value" fill="rgba(99,102,241,0.75)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
          <GlassCard className="p-6">
            <div className="font-semibold">Hiring pipeline</div>
            <div className="mt-4 grid grid-cols-4 gap-2 text-sm">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">Applied: <b>{pipeline?.applied ?? 0}</b></div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">Shortlisted: <b>{pipeline?.shortlisted ?? 0}</b></div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">Interviewed: <b>{pipeline?.interviewed ?? 0}</b></div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">Selected: <b>{pipeline?.selected ?? 0}</b></div>
            </div>
          </GlassCard>
        </div>
      ) : null}
    </div>
  );
}

