import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || "fake-jwt-secret";
const XP_PER_LEVEL = 100;

const users = [
  { id: 1, email: "student@test.com", password: "123456", role: "student", xp: 120, enabled: true, badges: [] },
  { id: 2, email: "admin@test.com", password: "123456", role: "admin", xp: 300, enabled: true, badges: [] },
  { id: 3, email: "recruiter@test.com", password: "123456", role: "recruiter", xp: 0, enabled: true, badges: [] },
];

const subjects = [
  {
    id: "dsa",
    name: "DSA",
    topics: [
      { id: "dsa-binary-search", title: "Binary Search", markdown: "## Binary Search\n\nTime complexity is **O(log n)** on sorted arrays." },
      { id: "dsa-two-pointers", title: "Two Pointers", markdown: "## Two Pointers\n\nUse left/right indices and move based on constraints." },
    ],
  },
  {
    id: "os",
    name: "OS",
    topics: [
      { id: "os-process-thread", title: "Process vs Thread", markdown: "## Process vs Thread\n\nProcess has isolated memory; threads share memory." },
      { id: "os-deadlock", title: "Deadlock", markdown: "## Deadlock\n\nFour conditions: mutual exclusion, hold-wait, no preemption, circular wait." },
    ],
  },
  {
    id: "dbms",
    name: "DBMS",
    topics: [
      { id: "dbms-indexing", title: "Indexing", markdown: "## Indexing\n\nIndexes improve reads but add write/storage overhead." },
    ],
  },
  {
    id: "cn",
    name: "CN",
    topics: [{ id: "cn-tcp-udp", title: "TCP vs UDP", markdown: "## TCP vs UDP\n\nTCP reliable, UDP low-overhead best-effort." }],
  },
  {
    id: "oops",
    name: "OOPS",
    topics: [{ id: "oops-pillars", title: "4 Pillars", markdown: "## OOPS Pillars\n\nEncapsulation, Inheritance, Polymorphism, Abstraction." }],
  },
];

const practiceQuestions = [
  { id: "mq1", text: "Explain deadlock and one prevention strategy.", difficulty: "medium", tags: ["os"] },
  { id: "mq2", text: "How does indexing improve DB performance?", difficulty: "easy", tags: ["dbms"] },
  { id: "mq3", text: "Design a scalable URL shortener at high level.", difficulty: "hard", tags: ["system-design"] },
];

const codingProblems = [
  { id: "cp1", title: "Two Sum", difficulty: "easy", tags: ["arrays", "hashmap"] },
  { id: "cp2", title: "Longest Substring Without Repeating Characters", difficulty: "medium", tags: ["strings", "sliding-window"] },
  { id: "cp3", title: "Minimum Window Substring", difficulty: "hard", tags: ["strings", "sliding-window"] },
];

const quizQuestions = [
  { id: 1, topic: "DSA", question: "Time complexity of binary search?", options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"], answer: 1 },
  { id: 2, topic: "DSA", question: "Best structure for FIFO?", options: ["Stack", "Queue", "Heap", "Trie"], answer: 1 },
  { id: 3, topic: "OS", question: "Which is not a deadlock condition?", options: ["Hold and wait", "Circular wait", "No preemption", "Preemptive scheduling"], answer: 3 },
  { id: 4, topic: "DBMS", question: "Primary purpose of index?", options: ["Reduce storage", "Speed reads", "Increase normalization", "Encrypt rows"], answer: 1 },
  { id: 5, topic: "HR", question: "STAR stands for?", options: ["Situation Task Action Result", "Skill Test Ability Report", "Story Task Answer Review", "None"], answer: 0 },
  { id: 6, topic: "Aptitude", question: "25% of 200 is?", options: ["25", "40", "50", "75"], answer: 2 },
];

const userState = {};
const recruiterShortlists = {};
const recruiterInvites = [];
const recruiterJobs = [];
let nextJobId = 1;

function getState(userId) {
  if (!userState[userId]) {
    userState[userId] = {
      studiedTopicIds: [],
      practiceCount: 0,
      mockScores: [],
      quizAttempts: [],
      codingHistory: [],
      mockHistory: [],
      studySessions: [],
      xp: users.find((u) => u.id === userId)?.xp || 0,
      bookmarks: [],
    };
  }
  return userState[userId];
}

function todayStartMs() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function levelFromXp(xp) {
  return Math.floor((xp || 0) / XP_PER_LEVEL);
}

function auth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.auth = decoded;
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
}

function adminOnly(req, res, next) {
  if (req.auth.role !== "admin") return res.status(403).json({ message: "Forbidden" });
  next();
}
function recruiterOnly(req, res, next) {
  if (req.auth.role !== "recruiter") return res.status(403).json({ message: "Forbidden" });
  next();
}

app.post("/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  const user = users.find((u) => u.email === email && u.password === password && u.enabled);
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  getState(user.id);
  const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
  return res.json({
    token,
    role: user.role,
    user: { id: user.id, email: user.email, role: user.role, xp: getState(user.id).xp },
  });
});

app.get("/auth/me", auth, (req, res) => {
  const user = users.find((u) => u.id === req.auth.userId);
  if (!user) return res.status(404).json({ message: "User not found" });
  const state = getState(user.id);
  return res.json({ id: user.id, email: user.email, role: user.role, name: user.email.split("@")[0], xp: state.xp, level: levelFromXp(state.xp) });
});

app.get("/subjects", auth, (req, res) => {
  res.json({ subjects: subjects.map((s) => ({ id: s.id, name: s.name, topics: s.topics.map((t) => ({ id: t.id, title: t.title })) })) });
});

app.get("/topics/:id", auth, (req, res) => {
  const topic = subjects.flatMap((s) => s.topics).find((t) => t.id === req.params.id);
  if (!topic) return res.status(404).json({ message: "Topic not found" });
  res.json({ topic });
});

app.get("/quiz/:topic", auth, (req, res) => {
  const topic = String(req.params.topic || "").toUpperCase();
  const questions = quizQuestions.filter((q) => q.topic.toUpperCase() === topic);
  if (!questions.length) return res.status(404).json({ message: "Quiz topic not found" });
  res.json({
    topic,
    questions: questions.map((q) => ({ id: q.id, topic: q.topic, question: q.question, options: q.options })),
  });
});

app.post("/quiz/submit", auth, (req, res) => {
  const { topic, answers } = req.body || {};
  const state = getState(req.auth.userId);
  const questionSet = quizQuestions.filter((q) => q.topic.toUpperCase() === String(topic || "").toUpperCase());
  if (!questionSet.length) return res.status(400).json({ message: "Invalid quiz topic" });
  const answerMap = new Map(Array.isArray(answers) ? answers.map((a) => [Number(a.questionId), Number(a.selected)]) : []);
  let correct = 0;
  const breakdown = [];
  for (const q of questionSet) if (answerMap.get(q.id) === q.answer) correct += 1;
  for (const q of questionSet) {
    breakdown.push({
      questionId: q.id,
      selected: answerMap.get(q.id),
      correct: answerMap.get(q.id) === q.answer,
    });
  }
  const total = questionSet.length;
  const score = Math.round((correct / total) * 100);
  const xpGain = 20 + correct * 10;
  state.xp += xpGain;
  state.quizAttempts.push({ topic: String(topic), score, correct, total, breakdown, at: Date.now() });
  res.json({ topic, score, correct, total, xpGain, level: levelFromXp(state.xp) });
});

app.get("/practice/questions", auth, (req, res) => {
  const difficulty = String(req.query.difficulty || "").toLowerCase();
  let pool = practiceQuestions;
  if (difficulty) pool = pool.filter((q) => q.difficulty === difficulty);
  if (!pool.length) pool = practiceQuestions;
  const question = pool[Math.floor(Math.random() * pool.length)];
  res.json({ question, timerSeconds: question.difficulty === "hard" ? 120 : 90 });
});

app.get("/practice/problems", auth, (req, res) => {
  res.json({ problems: codingProblems });
});

app.post("/practice/submit", auth, (req, res) => {
  const state = getState(req.auth.userId);
  const { mode = "mock", questionId, answer, problemId, code } = req.body || {};
  if (mode === "coding") {
    const problem = codingProblems.find((p) => p.id === problemId);
    if (!problem) return res.status(404).json({ message: "Problem not found" });
    const passed = Math.random() > 0.35 || String(code || "").length > 80;
    const xpGain = passed ? 25 : 8;
    state.xp += xpGain;
    state.practiceCount += 1;
    state.codingHistory.push({ problemId, passed, at: Date.now() });
    return res.json({ mode: "coding", passed, result: passed ? "Accepted" : "Failed", feedback: passed ? "Good solution" : "Edge case failed", xpGain, level: levelFromXp(state.xp) });
  }

  const question = practiceQuestions.find((q) => q.id === questionId);
  if (!question) return res.status(404).json({ message: "Question not found" });
  const words = String(answer || "").trim().split(/\s+/).filter(Boolean).length;
  const score = Math.max(20, Math.min(95, 45 + Math.floor(Math.random() * 35) + (words > 25 ? 10 : 0)));
  const xpGain = Math.floor(score / 4);
  state.xp += xpGain;
  state.practiceCount += 1;
  state.mockScores.push(score);
  state.mockHistory.push({ questionId, score, at: Date.now() });
  return res.json({ mode: "mock", score, feedback: score > 70 ? "Strong answer structure." : "Add clearer structure and trade-offs.", xpGain, level: levelFromXp(state.xp) });
});

app.get("/dashboard", auth, (req, res) => {
  const state = getState(req.auth.userId);
  const quizScores = state.quizAttempts.map((q) => q.score);
  res.json({
    xp: state.xp,
    level: levelFromXp(state.xp),
    studyProgress: {
      topicsCompleted: state.studiedTopicIds.length,
      totalTopics: subjects.reduce((a, s) => a + s.topics.length, 0),
    },
    practiceStats: {
      attempts: state.practiceCount,
      mockCount: state.mockScores.length,
    },
    quizPerformance: {
      attempts: state.quizAttempts.length,
      averageScore: quizScores.length ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length) : 0,
      scores: quizScores,
    },
    mockInterviewScores: state.mockScores,
  });
});
app.get("/dashboard/stats", auth, (req, res) => {
  const state = getState(req.auth.userId);
  const quizScores = state.quizAttempts.map((q) => q.score);
  res.json({
    xp: state.xp,
    level: levelFromXp(state.xp),
    studyProgress: { topicsCompleted: state.studiedTopicIds.length, totalTopics: subjects.reduce((a, s) => a + s.topics.length, 0) },
    practiceStats: { attempts: state.practiceCount, codingSubmissions: state.practiceCount },
    mockInterviewScores: state.mockScores,
    quizPerformance: { attempts: state.quizAttempts.length, averageScore: quizScores.length ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length) : 0, scores: quizScores },
  });
});

app.get("/leaderboard", auth, (req, res) => {
  const board = users
    .map((u) => ({ id: u.id, name: u.email.split("@")[0], email: u.email, role: u.role, xp: getState(u.id).xp, level: levelFromXp(getState(u.id).xp) }))
    .sort((a, b) => b.xp - a.xp);
  res.json({ leaderboard: board });
});

function buildStudentProfile(u) {
  const st = getState(u.id);
  const topicToSubject = {};
  for (const s of subjects) {
    for (const t of s.topics) topicToSubject[t.id] = s.name;
  }
  const subjectStudyCounts = {};
  for (const tId of st.studiedTopicIds) {
    const subj = topicToSubject[tId];
    if (!subj) continue;
    subjectStudyCounts[subj] = (subjectStudyCounts[subj] || 0) + 1;
  }
  const skillScores = [
    { skill: "DSA", score: 55 + Math.min(40, st.mockScores.length * 5) },
    { skill: "OS", score: 50 + Math.min(35, st.studiedTopicIds.filter((id) => id.startsWith("os")).length * 12) },
    { skill: "DBMS", score: 50 + Math.min(35, st.studiedTopicIds.filter((id) => id.startsWith("dbms")).length * 14) },
    { skill: "Communication", score: 45 + Math.min(35, st.quizAttempts.length * 6) },
  ];
  const strengths = skillScores.filter((s) => s.score >= 70).map((s) => s.skill);
  const weaknesses = skillScores.filter((s) => s.score < 60).map((s) => s.skill);
  const quizAvg = st.quizAttempts.length
    ? Math.round(st.quizAttempts.reduce((a, b) => a + b.score, 0) / st.quizAttempts.length)
    : 0;
  const mockAvg = st.mockScores.length
    ? Math.round(st.mockScores.reduce((a, b) => a + b, 0) / st.mockScores.length)
    : 0;
  return {
    id: u.id,
    email: u.email,
    role: u.role,
    xp: st.xp,
    level: levelFromXp(st.xp),
    studyProgress: {
      topicsCompleted: st.studiedTopicIds.length,
      subjectBreakdown: subjectStudyCounts,
    },
    quizPerformance: {
      attempts: st.quizAttempts.length,
      averageScore: quizAvg,
      history: st.quizAttempts,
    },
    mockInterview: {
      attempts: st.mockHistory.length,
      averageScore: mockAvg,
      history: st.mockHistory,
    },
    codingPractice: {
      submissions: st.codingHistory.length,
      successRate: st.codingHistory.length
        ? Math.round((st.codingHistory.filter((x) => x.passed).length / st.codingHistory.length) * 100)
        : 0,
      history: st.codingHistory,
    },
    strengths,
    weaknesses,
    skillRadar: skillScores,
    readinessScore: Math.round((quizAvg * 0.35) + (mockAvg * 0.35) + (Math.min(100, st.xp / 4) * 0.30)),
  };
}

app.get("/recruiter/dashboard", auth, recruiterOnly, (req, res) => {
  const students = users.filter((u) => u.role === "student").map(buildStudentProfile);
  const topPerforming = [...students].sort((a, b) => b.readinessScore - a.readinessScore).slice(0, 5);
  const recentlyActive = students
    .filter((s) => {
      const latestQuiz = s.quizPerformance.history.at(-1)?.at || 0;
      const latestMock = s.mockInterview.history.at(-1)?.at || 0;
      const latestCoding = s.codingPractice.history.at(-1)?.at || 0;
      return Math.max(latestQuiz, latestMock, latestCoding) > 0;
    })
    .slice(0, 5);
  const avgInterviewScore = students.length
    ? Math.round(students.reduce((a, s) => a + s.mockInterview.averageScore, 0) / students.length)
    : 0;
  const skillTotals = {};
  for (const s of students) {
    for (const sk of s.skillRadar) skillTotals[sk.skill] = (skillTotals[sk.skill] || 0) + sk.score;
  }
  const skillDistribution = Object.keys(skillTotals).map((k) => ({
    skill: k,
    value: Math.round(skillTotals[k] / Math.max(1, students.length)),
  }));
  const pipeline = { applied: 0, shortlisted: 0, interviewed: 0, selected: 0 };
  for (const job of recruiterJobs) {
    for (const app of job.applicants || []) {
      pipeline[app.stage] = (pipeline[app.stage] || 0) + 1;
    }
  }
  const leaderboardSnapshot = students
    .map((s) => ({ name: s.email.split("@")[0], xp: s.xp, readinessScore: s.readinessScore }))
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 5);

  return res.json({
    totalCandidates: students.length,
    topPerforming,
    recentlyActive,
    skillDistribution,
    averageInterviewScore: avgInterviewScore,
    leaderboardSnapshot,
    hiringPipelineStatus: pipeline,
  });
});

app.get("/recruiter/students", auth, recruiterOnly, (req, res) => {
  const q = String(req.query.q || "").toLowerCase();
  const skill = String(req.query.skill || "");
  const minXp = Number(req.query.minXp || 0);
  const minQuiz = Number(req.query.minQuiz || 0);
  const minMock = Number(req.query.minMock || 0);
  const minStudy = Number(req.query.minStudy || 0);

  let students = users.filter((u) => u.role === "student").map(buildStudentProfile);
  students = students.filter((s) => {
    const matchesQ = !q || s.email.toLowerCase().includes(q);
    const matchesSkill = !skill || s.skillRadar.some((r) => r.skill === skill && r.score >= 60);
    return (
      matchesQ &&
      matchesSkill &&
      s.xp >= minXp &&
      s.quizPerformance.averageScore >= minQuiz &&
      s.mockInterview.averageScore >= minMock &&
      s.studyProgress.topicsCompleted >= minStudy
    );
  });
  return res.json({ students });
});

app.get("/recruiter/student/:id", auth, recruiterOnly, (req, res) => {
  const id = Number(req.params.id);
  const student = users.find((u) => u.id === id && u.role === "student");
  if (!student) return res.status(404).json({ message: "Student not found" });
  return res.json({ student: buildStudentProfile(student) });
});

app.post("/recruiter/shortlist", auth, recruiterOnly, (req, res) => {
  const recruiterId = req.auth.userId;
  const studentId = Number(req.body?.studentId);
  if (!recruiterShortlists[recruiterId]) recruiterShortlists[recruiterId] = new Set();
  recruiterShortlists[recruiterId].add(studentId);
  return res.json({ ok: true });
});

app.delete("/recruiter/shortlist", auth, recruiterOnly, (req, res) => {
  const recruiterId = req.auth.userId;
  const studentId = Number(req.query.studentId || req.body?.studentId);
  if (!recruiterShortlists[recruiterId]) recruiterShortlists[recruiterId] = new Set();
  recruiterShortlists[recruiterId].delete(studentId);
  return res.json({ ok: true });
});

app.get("/recruiter/shortlisted", auth, recruiterOnly, (req, res) => {
  const recruiterId = req.auth.userId;
  const ids = [...(recruiterShortlists[recruiterId] || new Set())];
  const students = users.filter((u) => ids.includes(u.id)).map(buildStudentProfile);
  return res.json({ students });
});

app.post("/recruiter/insight/:studentId", auth, recruiterOnly, (req, res) => {
  const studentId = Number(req.params.studentId);
  const st = users.find((u) => u.id === studentId && u.role === "student");
  if (!st) return res.status(404).json({ message: "Student not found" });
  const profile = buildStudentProfile(st);
  const text = profile.readinessScore >= 70
    ? "Strong analytical thinking and interview readiness. Focus on communication polish for final rounds."
    : "Shows learning potential but needs improvement in structure and interview consistency.";
  return res.json({ insight: text });
});

app.post("/recruiter/invite", auth, recruiterOnly, (req, res) => {
  const recruiterId = req.auth.userId;
  const studentId = Number(req.body?.studentId);
  const dateTime = String(req.body?.dateTime || "");
  const interviewType = String(req.body?.interviewType || "Technical");
  const student = users.find((u) => u.id === studentId && u.role === "student");
  if (!student) return res.status(404).json({ message: "Student not found" });
  recruiterInvites.push({
    id: recruiterInvites.length + 1,
    recruiterId,
    studentId,
    dateTime,
    interviewType,
    status: "scheduled",
    createdAt: Date.now(),
  });
  return res.json({ ok: true });
});

app.get("/student/invites", auth, (req, res) => {
  if (req.auth.role !== "student") return res.status(403).json({ message: "Forbidden" });
  const invites = recruiterInvites.filter((i) => i.studentId === req.auth.userId);
  return res.json({ invites });
});

app.post("/recruiter/job", auth, recruiterOnly, (req, res) => {
  const recruiterId = req.auth.userId;
  const { title, description, skills, deadline } = req.body || {};
  const job = {
    id: nextJobId++,
    recruiterId,
    title: title || "Untitled role",
    description: description || "",
    skills: Array.isArray(skills) ? skills : [],
    deadline: deadline || null,
    applicants: [],
    createdAt: Date.now(),
  };
  recruiterJobs.push(job);
  return res.json({ ok: true, job });
});

app.put("/recruiter/job", auth, recruiterOnly, (req, res) => {
  const recruiterId = req.auth.userId;
  const { id, title, description, skills, deadline } = req.body || {};
  const job = recruiterJobs.find((j) => j.id === Number(id) && j.recruiterId === recruiterId);
  if (!job) return res.status(404).json({ message: "Job not found" });
  if (title !== undefined) job.title = title;
  if (description !== undefined) job.description = description;
  if (skills !== undefined) job.skills = skills;
  if (deadline !== undefined) job.deadline = deadline;
  return res.json({ ok: true, job });
});

app.delete("/recruiter/job", auth, recruiterOnly, (req, res) => {
  const recruiterId = req.auth.userId;
  const id = Number(req.query.id || req.body?.id);
  const idx = recruiterJobs.findIndex((j) => j.id === id && j.recruiterId === recruiterId);
  if (idx === -1) return res.status(404).json({ message: "Job not found" });
  recruiterJobs.splice(idx, 1);
  return res.json({ ok: true });
});

app.get("/recruiter/jobs", auth, recruiterOnly, (req, res) => {
  const recruiterId = req.auth.userId;
  const jobs = recruiterJobs
    .filter((j) => j.recruiterId === recruiterId)
    .map((j) => ({ ...j, applicantsCount: (j.applicants || []).length }));
  return res.json({ jobs });
});

app.get("/recruiter/job/:id/applicants", auth, recruiterOnly, (req, res) => {
  const recruiterId = req.auth.userId;
  const job = recruiterJobs.find((j) => j.id === Number(req.params.id) && j.recruiterId === recruiterId);
  if (!job) return res.status(404).json({ message: "Job not found" });
  const applicants = (job.applicants || []).map((a) => ({
    ...a,
    student: buildStudentProfile(users.find((u) => u.id === a.studentId)),
  }));
  return res.json({ applicants });
});

app.post("/student/apply", auth, (req, res) => {
  if (req.auth.role !== "student") return res.status(403).json({ message: "Forbidden" });
  const jobId = Number(req.body?.jobId);
  const job = recruiterJobs.find((j) => j.id === jobId);
  if (!job) return res.status(404).json({ message: "Job not found" });
  if (!job.applicants) job.applicants = [];
  if (job.applicants.some((a) => a.studentId === req.auth.userId)) return res.status(409).json({ message: "Already applied" });
  job.applicants.push({ studentId: req.auth.userId, stage: "applied", appliedAt: Date.now() });
  return res.json({ ok: true });
});

app.put("/recruiter/pipeline", auth, recruiterOnly, (req, res) => {
  const recruiterId = req.auth.userId;
  const { jobId, studentId, stage } = req.body || {};
  const allowed = ["applied", "shortlisted", "interviewed", "selected"];
  if (!allowed.includes(stage)) return res.status(400).json({ message: "Invalid stage" });
  const job = recruiterJobs.find((j) => j.id === Number(jobId) && j.recruiterId === recruiterId);
  if (!job) return res.status(404).json({ message: "Job not found" });
  const applicant = (job.applicants || []).find((a) => a.studentId === Number(studentId));
  if (!applicant) return res.status(404).json({ message: "Applicant not found" });
  applicant.stage = stage;
  return res.json({ ok: true });
});

app.get("/recruiter/pipeline", auth, recruiterOnly, (req, res) => {
  const recruiterId = req.auth.userId;
  const status = { applied: 0, shortlisted: 0, interviewed: 0, selected: 0 };
  for (const job of recruiterJobs.filter((j) => j.recruiterId === recruiterId)) {
    for (const app of job.applicants || []) status[app.stage] = (status[app.stage] || 0) + 1;
  }
  return res.json({ pipeline: status });
});

app.get("/recruiter/analytics", auth, recruiterOnly, (req, res) => {
  const students = users.filter((u) => u.role === "student").map(buildStudentProfile);
  const skills = {};
  for (const s of students) {
    for (const r of s.skillRadar) skills[r.skill] = (skills[r.skill] || 0) + r.score;
  }
  const topSkills = Object.keys(skills).map((k) => ({
    skill: k,
    value: Math.round(skills[k] / Math.max(1, students.length)),
  }));
  const skillGap = topSkills.map((s) => ({ skill: s.skill, gap: Math.max(0, 80 - s.value) }));
  const readiness = students.map((s) => ({ name: s.email.split("@")[0], score: s.readinessScore }));
  const heatmap = students.map((s) => ({
    candidate: s.email.split("@")[0],
    dsa: s.skillRadar.find((x) => x.skill === "DSA")?.score || 0,
    communication: s.skillRadar.find((x) => x.skill === "Communication")?.score || 0,
    interview: s.mockInterview.averageScore,
  }));
  return res.json({ topSkills, skillGap, readiness, heatmap });
});

app.get("/admin/users", auth, adminOnly, (req, res) => {
  const q = String(req.query.q || "").toLowerCase();
  const role = String(req.query.role || "").toLowerCase();
  res.json({
    users: users
      .filter((u) => {
        const matchesQ = !q || u.email.toLowerCase().includes(q);
        const matchesRole = !role || u.role.toLowerCase() === role;
        return matchesQ && matchesRole;
      })
      .map((u) => {
      const st = getState(u.id);
      return { id: u.id, email: u.email, role: u.role, enabled: u.enabled, badges: u.badges || [], xp: st.xp, level: levelFromXp(st.xp), practiceAttempts: st.practiceCount };
    }),
  });
});

app.get("/admin/user/:id", auth, adminOnly, (req, res) => {
  const id = Number(req.params.id);
  const user = users.find((u) => u.id === id);
  if (!user) return res.status(404).json({ message: "User not found" });
  const st = getState(id);
  return res.json({
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      enabled: user.enabled,
      badges: user.badges || [],
      xp: st.xp,
      level: levelFromXp(st.xp),
      progress: {
        studiedTopicCount: st.studiedTopicIds.length,
        practiceCount: st.practiceCount,
      },
      quizHistory: st.quizAttempts,
      mockInterviewHistory: st.mockHistory,
      codingSubmissions: st.codingHistory,
    },
  });
});

app.put("/admin/user/status", auth, adminOnly, (req, res) => {
  const id = Number(req.body?.id);
  const enabled = Boolean(req.body?.enabled);
  const user = users.find((u) => u.id === id);
  if (!user) return res.status(404).json({ message: "User not found" });
  user.enabled = enabled;
  return res.json({ ok: true, user: { id: user.id, enabled: user.enabled } });
});

app.delete("/admin/user", auth, adminOnly, (req, res) => {
  const id = Number(req.query.id || req.body?.id);
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return res.status(404).json({ message: "User not found" });
  users.splice(idx, 1);
  delete userState[id];
  return res.json({ ok: true });
});

app.get("/admin/stats", auth, adminOnly, (req, res) => {
  const all = users.map((u) => getState(u.id));
  const quizAttempts = all.reduce((a, s) => a + s.quizAttempts.length, 0);
  const practiceAttempts = all.reduce((a, s) => a + s.practiceCount, 0);
  const mockScores = all.flatMap((s) => s.mockScores);
  const avgMockScore = mockScores.length ? Math.round(mockScores.reduce((a, b) => a + b, 0) / mockScores.length) : 0;
  res.json({ totalUsers: users.length, totalPractice: practiceAttempts, totalQuizAttempts: quizAttempts, avgMockScore });
});

app.get("/admin/practice-analytics", auth, adminOnly, (req, res) => {
  const allCoding = users.flatMap((u) => getState(u.id).codingHistory);
  const totalCodingSubmissions = allCoding.length;
  const successRate = totalCodingSubmissions
    ? Math.round((allCoding.filter((x) => x.passed).length / totalCodingSubmissions) * 100)
    : 0;

  const attemptByProblem = {};
  for (const item of allCoding) {
    attemptByProblem[item.problemId] = (attemptByProblem[item.problemId] || 0) + 1;
  }
  const mostAttemptedProblemId = Object.keys(attemptByProblem).sort((a, b) => attemptByProblem[b] - attemptByProblem[a])[0] || null;
  const mostAttemptedProblem = codingProblems.find((p) => p.id === mostAttemptedProblemId)?.title || null;

  const difficultyPerf = ["easy", "medium", "hard"].map((difficulty) => {
    const ids = codingProblems.filter((p) => p.difficulty === difficulty).map((p) => p.id);
    const subset = allCoding.filter((c) => ids.includes(c.problemId));
    const rate = subset.length ? Math.round((subset.filter((s) => s.passed).length / subset.length) * 100) : 0;
    return { difficulty, attempts: subset.length, successRate: rate };
  });

  res.json({
    analytics: users.map((u) => {
      const st = getState(u.id);
      return { user: u.email, attempts: st.practiceCount, mockCount: st.mockScores.length, latestMock: st.mockScores.at(-1) || 0 };
    }),
    totalCodingSubmissions,
    successRate,
    mostAttemptedProblem,
    difficultyPerformance: difficultyPerf,
  });
});

app.get("/admin/quiz-stats", auth, adminOnly, (req, res) => {
  const perTopic = {};
  for (const u of users) {
    for (const attempt of getState(u.id).quizAttempts) {
      const key = attempt.topic.toUpperCase();
      if (!perTopic[key]) perTopic[key] = [];
      perTopic[key].push(attempt.score);
    }
  }
  const stats = Object.keys(perTopic).map((topic) => ({
    topic,
    attempts: perTopic[topic].length,
    avgScore: Math.round(perTopic[topic].reduce((a, b) => a + b, 0) / perTopic[topic].length),
  }));
  const allAttempts = users.flatMap((u) => getState(u.id).quizAttempts);
  const trend = allAttempts.slice(-12).map((a, idx) => ({ idx: idx + 1, score: a.score, topic: a.topic }));
  const questionMisses = {};
  for (const a of allAttempts) {
    if (!a.breakdown) continue;
    for (const b of a.breakdown) {
      if (!b.correct) questionMisses[b.questionId] = (questionMisses[b.questionId] || 0) + 1;
    }
  }
  const hardestQuestionId = Number(Object.keys(questionMisses).sort((x, y) => questionMisses[y] - questionMisses[x])[0] || 0);
  const hardestQuestion = quizQuestions.find((q) => q.id === hardestQuestionId)?.question || null;
  res.json({ stats, trend, hardestQuestion });
});

app.get("/admin/platform-analytics", auth, adminOnly, (req, res) => {
  const start = todayStartMs();
  const allStates = users.map((u) => ({ user: u, state: getState(u.id) }));
  const totalUsers = users.length;
  const activeUsersToday = allStates.filter(({ state }) => {
    const hasQuiz = state.quizAttempts.some((q) => q.at >= start);
    const hasMock = state.mockHistory.some((m) => m.at >= start);
    const hasCoding = state.codingHistory.some((c) => c.at >= start);
    const hasStudy = state.studySessions.some((s) => s.at >= start);
    return hasQuiz || hasMock || hasCoding || hasStudy;
  }).length;
  const studySessionsToday = allStates.reduce((a, x) => a + x.state.studySessions.filter((s) => s.at >= start).length, 0);
  const quizzesTakenToday = allStates.reduce((a, x) => a + x.state.quizAttempts.filter((q) => q.at >= start).length, 0);
  const mockInterviewsToday = allStates.reduce((a, x) => a + x.state.mockHistory.filter((m) => m.at >= start).length, 0);
  const avgPerformanceScoreArr = allStates.flatMap((x) => [...x.state.mockScores, ...x.state.quizAttempts.map((q) => q.score)]);
  const averagePerformanceScore = avgPerformanceScoreArr.length
    ? Math.round(avgPerformanceScoreArr.reduce((a, b) => a + b, 0) / avgPerformanceScoreArr.length)
    : 0;

  const topicCounts = {};
  for (const { state } of allStates) {
    for (const sid of state.studiedTopicIds) {
      const topic = subjects.flatMap((s) => s.topics).find((t) => t.id === sid);
      if (!topic) continue;
      const subject = subjects.find((s) => s.topics.some((t) => t.id === sid))?.name;
      if (!subject) continue;
      topicCounts[subject] = (topicCounts[subject] || 0) + 1;
    }
  }
  const mostStudiedSubject = Object.keys(topicCounts).sort((a, b) => topicCounts[b] - topicCounts[a])[0] || null;

  const quizByTopic = {};
  for (const { state } of allStates) {
    for (const q of state.quizAttempts) {
      quizByTopic[q.topic] = quizByTopic[q.topic] || [];
      quizByTopic[q.topic].push(q.score);
    }
  }
  const weakestSubject = Object.keys(quizByTopic)
    .sort((a, b) => {
      const avgA = quizByTopic[a].reduce((x, y) => x + y, 0) / quizByTopic[a].length;
      const avgB = quizByTopic[b].reduce((x, y) => x + y, 0) / quizByTopic[b].length;
      return avgA - avgB;
    })[0] || null;

  const xpDistribution = users.map((u) => ({ user: u.email, xp: getState(u.id).xp }));
  const leaderboardPreview = users
    .map((u) => ({ id: u.id, name: u.email.split("@")[0], xp: getState(u.id).xp }))
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 5);

  res.json({
    totalUsers,
    activeUsersToday,
    studySessionsToday,
    quizzesTakenToday,
    mockInterviewsToday,
    averagePerformanceScore,
    mostStudiedSubject,
    weakestSubject,
    xpDistribution,
    leaderboardPreview,
  });
});

app.post("/admin/subject", auth, adminOnly, (req, res) => {
  const { id, name } = req.body || {};
  if (!id || !name) return res.status(400).json({ message: "id and name required" });
  if (subjects.some((s) => s.id === id)) return res.status(409).json({ message: "Subject id exists" });
  subjects.push({ id, name, topics: [] });
  res.json({ ok: true });
});

app.put("/admin/subject", auth, adminOnly, (req, res) => {
  const { id, name } = req.body || {};
  const subject = subjects.find((s) => s.id === id);
  if (!subject) return res.status(404).json({ message: "Subject not found" });
  if (name) subject.name = name;
  res.json({ ok: true });
});

app.delete("/admin/subject", auth, adminOnly, (req, res) => {
  const id = String(req.query.id || req.body?.id || "");
  const idx = subjects.findIndex((s) => s.id === id);
  if (idx === -1) return res.status(404).json({ message: "Subject not found" });
  subjects.splice(idx, 1);
  res.json({ ok: true });
});

app.post("/admin/topic", auth, adminOnly, (req, res) => {
  const { subjectId, id, title, markdown } = req.body || {};
  const subject = subjects.find((s) => s.id === subjectId);
  if (!subject) return res.status(404).json({ message: "Subject not found" });
  if (!id || !title) return res.status(400).json({ message: "id and title required" });
  subject.topics.push({ id, title, markdown: markdown || "" });
  res.json({ ok: true });
});

app.put("/admin/topic", auth, adminOnly, (req, res) => {
  const { id, title, markdown } = req.body || {};
  const topic = subjects.flatMap((s) => s.topics).find((t) => t.id === id);
  if (!topic) return res.status(404).json({ message: "Topic not found" });
  if (title !== undefined) topic.title = title;
  if (markdown !== undefined) topic.markdown = markdown;
  res.json({ ok: true });
});

app.delete("/admin/topic", auth, adminOnly, (req, res) => {
  const id = String(req.query.id || req.body?.id || "");
  for (const s of subjects) {
    const idx = s.topics.findIndex((t) => t.id === id);
    if (idx !== -1) {
      s.topics.splice(idx, 1);
      return res.json({ ok: true });
    }
  }
  res.status(404).json({ message: "Topic not found" });
});

app.post("/admin/quiz", auth, adminOnly, (req, res) => {
  const { topic, question, options, answer } = req.body || {};
  if (!topic || !question || !Array.isArray(options) || typeof answer !== "number") {
    return res.status(400).json({ message: "Invalid payload" });
  }
  const nextId = (Math.max(0, ...quizQuestions.map((q) => q.id)) || 0) + 1;
  quizQuestions.push({ id: nextId, topic, question, options, answer });
  res.json({ ok: true, id: nextId });
});

app.put("/admin/quiz", auth, adminOnly, (req, res) => {
  const { id, topic, question, options, answer } = req.body || {};
  const q = quizQuestions.find((x) => x.id === Number(id));
  if (!q) return res.status(404).json({ message: "Question not found" });
  if (topic !== undefined) q.topic = topic;
  if (question !== undefined) q.question = question;
  if (options !== undefined) q.options = options;
  if (answer !== undefined) q.answer = Number(answer);
  res.json({ ok: true });
});

app.delete("/admin/quiz", auth, adminOnly, (req, res) => {
  const id = Number(req.query.id || req.body?.id);
  const idx = quizQuestions.findIndex((q) => q.id === id);
  if (idx === -1) return res.status(404).json({ message: "Question not found" });
  quizQuestions.splice(idx, 1);
  res.json({ ok: true });
});

app.post("/admin/problem", auth, adminOnly, (req, res) => {
  const { id, title, difficulty, tags } = req.body || {};
  if (!id || !title || !difficulty) return res.status(400).json({ message: "id, title, difficulty required" });
  codingProblems.push({ id, title, difficulty, tags: Array.isArray(tags) ? tags : [] });
  res.json({ ok: true });
});

app.put("/admin/problem", auth, adminOnly, (req, res) => {
  const { id, title, difficulty, tags } = req.body || {};
  const p = codingProblems.find((x) => x.id === id);
  if (!p) return res.status(404).json({ message: "Problem not found" });
  if (title !== undefined) p.title = title;
  if (difficulty !== undefined) p.difficulty = difficulty;
  if (tags !== undefined) p.tags = tags;
  res.json({ ok: true });
});

app.delete("/admin/problem", auth, adminOnly, (req, res) => {
  const id = String(req.query.id || req.body?.id || "");
  const idx = codingProblems.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ message: "Problem not found" });
  codingProblems.splice(idx, 1);
  res.json({ ok: true });
});

app.post("/admin/leaderboard/reset", auth, adminOnly, (req, res) => {
  for (const u of users) getState(u.id).xp = u.xp;
  res.json({ ok: true });
});

app.put("/admin/user/xp", auth, adminOnly, (req, res) => {
  const id = Number(req.body?.id);
  const xp = Number(req.body?.xp);
  const u = users.find((x) => x.id === id);
  if (!u) return res.status(404).json({ message: "User not found" });
  getState(id).xp = Number.isFinite(xp) ? xp : getState(id).xp;
  res.json({ ok: true });
});

app.post("/admin/user/badge", auth, adminOnly, (req, res) => {
  const id = Number(req.body?.id);
  const badge = String(req.body?.badge || "");
  const u = users.find((x) => x.id === id);
  if (!u) return res.status(404).json({ message: "User not found" });
  if (badge && !(u.badges || []).includes(badge)) u.badges.push(badge);
  res.json({ ok: true, badges: u.badges });
});

app.delete("/admin/user/badge", auth, adminOnly, (req, res) => {
  const id = Number(req.query.id || req.body?.id);
  const badge = String(req.query.badge || req.body?.badge || "");
  const u = users.find((x) => x.id === id);
  if (!u) return res.status(404).json({ message: "User not found" });
  u.badges = (u.badges || []).filter((b) => b !== badge);
  res.json({ ok: true, badges: u.badges });
});

// Compatibility for existing UI endpoints
app.get("/api/health", (req, res) => res.json({ ok: true }));
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
  return res.json({ token, role: user.role, user: { id: user.id, email: user.email, role: user.role, xp: getState(user.id).xp } });
});
app.get("/api/auth/me", auth, (req, res) => {
  const user = users.find((u) => u.id === req.auth.userId);
  if (!user) return res.status(404).json({ message: "User not found" });
  const state = getState(user.id);
  return res.json({ id: user.id, email: user.email, role: user.role, name: user.email.split("@")[0], xp: state.xp, level: levelFromXp(state.xp) });
});
app.get("/api/study/subjects", auth, (req, res) => res.json({ subjects: subjects.map((s) => ({ id: s.id, name: s.name })) }));
app.get("/api/study/subjects/:subjectId", auth, (req, res) => {
  const subject = subjects.find((s) => s.id === req.params.subjectId);
  if (!subject) return res.status(404).json({ message: "Not found" });
  res.json({ subject: { id: subject.id, name: subject.name, topics: subject.topics.map((t) => ({ id: t.id, title: t.title })) } });
});
app.get("/api/study/subjects/:subjectId/topics/:topicId", auth, (req, res) => {
  const subject = subjects.find((s) => s.id === req.params.subjectId);
  const topic = subject?.topics.find((t) => t.id === req.params.topicId);
  if (!topic) return res.status(404).json({ message: "Not found" });
  res.json({ topic });
});
app.get("/api/practice/problems", auth, (req, res) => res.json({ problems: codingProblems }));
app.post("/api/practice/mock-question", auth, (req, res) => {
  const difficulty = String(req.body?.difficulty || "").toLowerCase();
  let pool = practiceQuestions;
  if (difficulty) pool = pool.filter((q) => q.difficulty === difficulty);
  if (!pool.length) pool = practiceQuestions;
  const question = pool[Math.floor(Math.random() * pool.length)];
  return res.json({ question, estimatedSeconds: question.difficulty === "hard" ? 120 : 90 });
});
app.post("/api/practice/submit-answer", auth, (req, res) => {
  const state = getState(req.auth.userId);
  const question = practiceQuestions.find((q) => q.id === req.body?.questionId);
  if (!question) return res.status(404).json({ message: "Question not found" });
  const words = String(req.body?.answer || "").trim().split(/\s+/).filter(Boolean).length;
  const score = Math.max(20, Math.min(95, 45 + Math.floor(Math.random() * 35) + (words > 25 ? 10 : 0)));
  const xpGain = Math.floor(score / 4);
  state.xp += xpGain;
  state.practiceCount += 1;
  state.mockScores.push(score);
  return res.json({ ok: true, score, feedback: score > 70 ? "Strong answer structure." : "Add clearer structure and trade-offs.", confidenceHistory: [Math.max(20, score - 20), Math.max(30, score - 10), score], suggestions: ["Use STAR structure", "Include trade-offs"], xpGain });
});
app.get("/api/analytics", auth, (req, res) => {
  const state = getState(req.auth.userId);
  const quizScores = state.quizAttempts.map((q) => q.score);
  res.json({
    xp: state.xp,
    level: levelFromXp(state.xp),
    studyProgress: { topicsCompleted: state.studiedTopicIds.length, totalTopics: subjects.reduce((a, s) => a + s.topics.length, 0) },
    practiceStats: { attempts: state.practiceCount, codingSubmissions: state.practiceCount },
    mockInterviewScores: state.mockScores,
    quizPerformance: { attempts: state.quizAttempts.length, averageScore: quizScores.length ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length) : 0, scores: quizScores },
  });
});
app.get("/api/gamification", auth, (req, res) => {
  const state = getState(req.auth.userId);
  const leaderboard = users.map((u) => ({ name: u.email.split("@")[0], role: u.role, xp: getState(u.id).xp })).sort((a, b) => b.xp - a.xp);
  res.json({ xp: state.xp, level: levelFromXp(state.xp), xpToNext: XP_PER_LEVEL - (state.xp % XP_PER_LEVEL), streak: 0, leaderboard, dailyChallenge: { id: "dc1", title: "Take one quiz", xp: 40 }, completedDailyChallenge: false, achievements: [] });
});
app.post("/api/gamification/complete-daily", auth, (req, res) => {
  const state = getState(req.auth.userId);
  state.xp += 40;
  res.json({ ok: true, xpGain: 40 });
});
app.get("/api/revision/deck", auth, (req, res) => res.json({ deck: { formulas: [{ title: "Binary Search", body: "O(log n)" }], facts: [{ title: "TCP", body: "Reliable transport protocol." }] } }));
app.get("/api/companies", (req, res) => res.json({ companies: [{ id: "amazon", name: "Amazon" }, { id: "google", name: "Google" }] }));
app.get("/api/companies/:companyId", (req, res) => res.json({ company: { id: req.params.companyId, name: req.params.companyId.toUpperCase(), pattern: "General pattern", questionTypes: ["DSA", "HR"], timeline: [{ week: 1, focus: "DSA" }], tips: [{ title: "Stay structured", body: "Use clear communication." }], stories: [{ title: "Sample story", body: "Solved a production issue with logs and metrics." }] } }));
app.get("/api/progress/bookmarks", auth, (req, res) => res.json({ bookmarks: getState(req.auth.userId).bookmarks }));
app.post("/api/progress/toggle-bookmark", auth, (req, res) => {
  const st = getState(req.auth.userId);
  const topicId = String(req.body?.topicId || "");
  if (st.bookmarks.includes(topicId)) st.bookmarks = st.bookmarks.filter((x) => x !== topicId);
  else st.bookmarks.push(topicId);
  res.json({ bookmarked: st.bookmarks.includes(topicId), bookmarksCount: st.bookmarks.length });
});
app.post("/api/progress/track-study", auth, (req, res) => {
  const st = getState(req.auth.userId);
  const topicId = String(req.body?.topicId || "");
  if (topicId && !st.studiedTopicIds.includes(topicId)) st.studiedTopicIds.push(topicId);
  st.studySessions.push({ topicId, at: Date.now() });
  st.xp += 5;
  res.json({ ok: true });
});
app.post("/api/ai/explain", (req, res) => res.json({ text: `Explanation: ${req.body?.prompt || "concept"}` }));
app.post("/api/ai/chat", (req, res) => res.json({ text: `InterviewAce AI: ${req.body?.message || ""}` }));

export { app };

