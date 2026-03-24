import React, { useEffect, useState } from "react";
import { apiFetch } from "../services/api";
import { GlassCard } from "../components/ui/GlassCard";
import { Skeleton } from "../components/ui/Skeleton";
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis } from "recharts";
import { Button } from "../components/ui/Button";

export function AdminPanelPage() {
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState<"overview" | "users" | "content" | "analytics">("overview");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any[]>([]);
  const [quizStats, setQuizStats] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [platform, setPlatform] = useState<any>(null);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const [subjectForm, setSubjectForm] = useState({ id: "", name: "" });
  const [topicForm, setTopicForm] = useState({ subjectId: "dsa", id: "", title: "", markdown: "" });
  const [quizForm, setQuizForm] = useState({ topic: "DSA", question: "", options: "A|B|C|D", answer: "0" });
  const [problemForm, setProblemForm] = useState({ id: "", title: "", difficulty: "easy", tags: "arrays" });

  const fetchAll = async () => {
    await Promise.all([
      apiFetch<{ users: any[] }>(`/admin/users?q=${encodeURIComponent(search)}&role=${encodeURIComponent(roleFilter)}`),
      apiFetch<any>("/admin/stats"),
      apiFetch<{ analytics: any[] }>("/admin/practice-analytics"),
      apiFetch<{ stats: any[] }>("/admin/quiz-stats"),
      apiFetch<{ leaderboard: any[] }>("/leaderboard"),
      apiFetch<any>("/admin/platform-analytics"),
    ]).then(([u, s, a, q, l, p]) => {
      setUsers(u.users);
      setStats(s);
      setAnalytics(a.analytics);
      setQuizStats(q.stats);
      setLeaderboard(l.leaderboard);
      setPlatform(p);
    });
  };

  useEffect(() => {
    setLoading(true);
    fetchAll().finally(() => setLoading(false));
    const timer = window.setInterval(() => fetchAll(), 30000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadUser = async (id: number) => {
    const res = await apiFetch<{ user: any }>(`/admin/user/${id}`);
    setSelectedUser(res.user);
  };
  const toggleUser = async (id: number, enabled: boolean) => {
    await apiFetch("/admin/user/status", { method: "PUT", body: { id, enabled: !enabled } });
    fetchAll();
  };
  const deleteUser = async (id: number) => {
    await apiFetch(`/admin/user?id=${id}`, { method: "DELETE" });
    setSelectedUser(null);
    fetchAll();
  };
  const adjustXp = async (id: number) => {
    const v = window.prompt("New XP");
    if (v == null) return;
    await apiFetch("/admin/user/xp", { method: "PUT", body: { id, xp: Number(v) } });
    fetchAll();
  };
  const addBadge = async (id: number) => {
    const badge = window.prompt("Badge name");
    if (!badge) return;
    await apiFetch("/admin/user/badge", { method: "POST", body: { id, badge } });
    fetchAll();
    if (selectedUser?.id === id) loadUser(id);
  };
  const removeBadge = async (id: number, badge: string) => {
    await apiFetch(`/admin/user/badge?id=${id}&badge=${encodeURIComponent(badge)}`, { method: "DELETE" });
    fetchAll();
    if (selectedUser?.id === id) loadUser(id);
  };

  const createSubject = async () => {
    await apiFetch("/admin/subject", { method: "POST", body: subjectForm });
    setSubjectForm({ id: "", name: "" });
  };
  const createTopic = async () => {
    await apiFetch("/admin/topic", { method: "POST", body: topicForm });
    setTopicForm({ ...topicForm, id: "", title: "", markdown: "" });
  };
  const createQuiz = async () => {
    await apiFetch("/admin/quiz", {
      method: "POST",
      body: {
        topic: quizForm.topic,
        question: quizForm.question,
        options: quizForm.options.split("|").map((x) => x.trim()),
        answer: Number(quizForm.answer),
      },
    });
    setQuizForm({ ...quizForm, question: "", options: "A|B|C|D", answer: "0" });
    fetchAll();
  };
  const createProblem = async () => {
    await apiFetch("/admin/problem", {
      method: "POST",
      body: {
        id: problemForm.id,
        title: problemForm.title,
        difficulty: problemForm.difficulty,
        tags: problemForm.tags.split(",").map((x) => x.trim()),
      },
    });
    setProblemForm({ id: "", title: "", difficulty: "easy", tags: "arrays" });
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
        <div className="text-sm text-white/70">Admin</div>
        <h2 className="text-2xl font-bold">Admin Control Center</h2>
      </div>

      <div className="flex gap-2">
        {(["overview", "users", "content", "analytics"] as const).map((s) => (
          <Button key={s} variant={section === s ? "primary" : "secondary"} onClick={() => setSection(s)}>
            {s}
          </Button>
        ))}
      </div>

      {section === "overview" ? (
        <div className="grid xl:grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <div className="font-semibold">Platform analytics</div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
              <div>Total users: <b>{platform?.totalUsers ?? 0}</b></div>
              <div>Active today: <b>{platform?.activeUsersToday ?? 0}</b></div>
              <div>Study sessions: <b>{platform?.studySessionsToday ?? 0}</b></div>
              <div>Quizzes today: <b>{platform?.quizzesTakenToday ?? 0}</b></div>
              <div>Mocks today: <b>{platform?.mockInterviewsToday ?? 0}</b></div>
              <div>Avg score: <b>{platform?.averagePerformanceScore ?? 0}</b></div>
              <div>Most studied: <b>{platform?.mostStudiedSubject || "-"}</b></div>
              <div>Weakest: <b>{platform?.weakestSubject || "-"}</b></div>
            </div>
          </GlassCard>
          <GlassCard className="p-6">
            <div className="font-semibold">XP distribution</div>
            <div className="mt-4 h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={platform?.xpDistribution || []}>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="user" tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                  <Line type="monotone" dataKey="xp" stroke="rgba(99,102,241,0.8)" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      ) : null}

      {section === "users" ? (
        <div className="grid xl:grid-cols-[1.2fr_0.8fr] gap-6">
          <GlassCard className="p-6">
            <div className="flex gap-2 mb-3">
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search user" className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm">
                <option value="">All roles</option>
                <option value="student">student</option>
                <option value="admin">admin</option>
              </select>
              <Button variant="secondary" onClick={fetchAll}>Apply</Button>
            </div>
            <div className="space-y-2">
              {users.map((u) => (
                <div key={u.id} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <div className="flex justify-between text-sm"><span>{u.email}</span><span>{u.role}</span></div>
                  <div className="text-xs text-white/60 mt-1">XP {u.xp} | Lv {u.level} | {u.enabled ? "Enabled" : "Disabled"}</div>
                  <div className="mt-2 flex gap-2">
                    <Button variant="secondary" onClick={() => loadUser(u.id)}>Profile</Button>
                    <Button variant="secondary" onClick={() => toggleUser(u.id, u.enabled)}>{u.enabled ? "Disable" : "Enable"}</Button>
                    <Button variant="secondary" onClick={() => adjustXp(u.id)}>Adjust XP</Button>
                    <Button variant="secondary" onClick={() => addBadge(u.id)}>Add Badge</Button>
                    <Button variant="ghost" onClick={() => deleteUser(u.id)}>Delete</Button>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
          <GlassCard className="p-6">
            <div className="font-semibold">User profile</div>
            {selectedUser ? (
              <div className="mt-2 space-y-2 text-sm">
                <div>{selectedUser.email}</div>
                <div>XP: {selectedUser.xp} | Level: {selectedUser.level}</div>
                <div>Quiz history: {selectedUser.quizHistory?.length || 0}</div>
                <div>Mock history: {selectedUser.mockInterviewHistory?.length || 0}</div>
                <div>Coding submissions: {selectedUser.codingSubmissions?.length || 0}</div>
                <div className="flex flex-wrap gap-2">
                  {(selectedUser.badges || []).map((b: string) => (
                    <button key={b} onClick={() => removeBadge(selectedUser.id, b)} className="px-2 py-1 rounded-full border border-white/10 bg-white/5 text-xs">{b} ✕</button>
                  ))}
                </div>
              </div>
            ) : <div className="text-sm text-white/70 mt-2">Select a user.</div>}
          </GlassCard>
        </div>
      ) : null}

      {section === "content" ? (
        <div className="grid xl:grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <div className="font-semibold">Add subject</div>
            <div className="mt-2 space-y-2">
              <input value={subjectForm.id} onChange={(e) => setSubjectForm({ ...subjectForm, id: e.target.value })} placeholder="id" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <input value={subjectForm.name} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} placeholder="name" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <Button onClick={createSubject}>Create</Button>
            </div>
          </GlassCard>
          <GlassCard className="p-6">
            <div className="font-semibold">Add topic</div>
            <div className="mt-2 space-y-2">
              <input value={topicForm.subjectId} onChange={(e) => setTopicForm({ ...topicForm, subjectId: e.target.value })} placeholder="subjectId" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <input value={topicForm.id} onChange={(e) => setTopicForm({ ...topicForm, id: e.target.value })} placeholder="topic id" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <input value={topicForm.title} onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })} placeholder="title" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <textarea value={topicForm.markdown} onChange={(e) => setTopicForm({ ...topicForm, markdown: e.target.value })} placeholder="notes" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm min-h-[80px]" />
              <Button onClick={createTopic}>Create</Button>
            </div>
          </GlassCard>
          <GlassCard className="p-6">
            <div className="font-semibold">Add quiz question</div>
            <div className="mt-2 space-y-2">
              <input value={quizForm.topic} onChange={(e) => setQuizForm({ ...quizForm, topic: e.target.value })} placeholder="topic" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <input value={quizForm.question} onChange={(e) => setQuizForm({ ...quizForm, question: e.target.value })} placeholder="question" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <input value={quizForm.options} onChange={(e) => setQuizForm({ ...quizForm, options: e.target.value })} placeholder="a|b|c|d" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <input value={quizForm.answer} onChange={(e) => setQuizForm({ ...quizForm, answer: e.target.value })} placeholder="answer index" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <Button onClick={createQuiz}>Create</Button>
            </div>
          </GlassCard>
          <GlassCard className="p-6">
            <div className="font-semibold">Add coding problem</div>
            <div className="mt-2 space-y-2">
              <input value={problemForm.id} onChange={(e) => setProblemForm({ ...problemForm, id: e.target.value })} placeholder="id" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <input value={problemForm.title} onChange={(e) => setProblemForm({ ...problemForm, title: e.target.value })} placeholder="title" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <select value={problemForm.difficulty} onChange={(e) => setProblemForm({ ...problemForm, difficulty: e.target.value })} className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm"><option>easy</option><option>medium</option><option>hard</option></select>
              <input value={problemForm.tags} onChange={(e) => setProblemForm({ ...problemForm, tags: e.target.value })} placeholder="tags comma separated" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <Button onClick={createProblem}>Create</Button>
            </div>
          </GlassCard>
        </div>
      ) : null}

      {section === "analytics" ? (
        <div className="grid xl:grid-cols-1 gap-6">
          <GlassCard className="p-6">
            <div className="font-semibold">Practice analytics</div>
            <div className="mt-4 h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.map((a, i) => ({ i: i + 1, attempts: a.attempts, latestMock: a.latestMock }))}>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="i" tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                  <Line type="monotone" dataKey="attempts" stroke="rgba(99,102,241,0.8)" strokeWidth={3} dot={false} />
                  <Line type="monotone" dataKey="latestMock" stroke="rgba(236,72,153,0.8)" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="text-xs text-white/70 mt-2">
              Total practice: {stats?.totalPractice ?? 0} | Avg mock: {stats?.avgMockScore ?? 0} | Quiz attempts: {stats?.totalQuizAttempts ?? 0}
            </div>
          </GlassCard>
          <GlassCard className="p-6">
            <div className="font-semibold">Quiz stats</div>
            <div className="mt-3 space-y-2">
              {quizStats.map((q) => (
                <div key={q.topic} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
                  {q.topic}: {q.attempts} attempts, avg {q.avgScore}%
                </div>
              ))}
            </div>
          </GlassCard>
          <GlassCard className="p-6">
            <div className="font-semibold">XP Leaderboard</div>
            <div className="mt-3 space-y-2">
              {leaderboard.slice(0, 5).map((u, i) => (
                <div key={u.email || u.name} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm flex justify-between">
                  <span>{i + 1}. {u.name || u.email}</span>
                  <span>{u.xp} XP</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      ) : null}
    </div>
  );
}

