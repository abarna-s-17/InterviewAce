import React, { useMemo, useState } from "react";
import { apiFetch } from "../services/api";
import { GlassCard } from "../components/ui/GlassCard";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { useToasts } from "../context/ToastContext";

type QuizQuestion = {
  id: number;
  topic: string;
  question: string;
  options: string[];
};

const QUIZ_TOPICS = ["DSA", "OS", "DBMS", "HR", "Aptitude"];

export function QuizPage() {
  const { pushToast } = useToasts();
  const [topic, setTopic] = useState("DSA");
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  const loadQuiz = async () => {
    setLoading(true);
    setResult(null);
    setAnswers({});
    try {
      const res = await apiFetch<{ topic: string; questions: QuizQuestion[] }>(`/quiz/${topic}`);
      setQuestions(res.questions);
    } catch (e: any) {
      pushToast({ title: "Quiz load failed", description: e?.message || "Try another topic.", variant: "error" });
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  const submitQuiz = async () => {
    setSubmitting(true);
    try {
      const payload = Object.entries(answers).map(([questionId, selected]) => ({
        questionId: Number(questionId),
        selected,
      }));
      const res = await apiFetch<any>("/quiz/submit", {
        method: "POST",
        body: { topic, answers: payload },
      });
      setResult(res);
      pushToast({ title: "Quiz submitted", description: `Score: ${res.score}% • +${res.xpGain} XP`, variant: "success" });
    } catch (e: any) {
      pushToast({ title: "Quiz submit failed", description: e?.message || "Try again.", variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const chartData = useMemo(
    () => (result ? [{ name: "Correct", value: result.correct }, { name: "Wrong", value: result.total - result.correct }] : []),
    [result],
  );

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm text-white/70">Module</div>
        <h2 className="text-2xl font-bold">Quiz System</h2>
      </div>

      <GlassCard className="p-6">
        <div className="flex items-center gap-3 flex-wrap">
          {QUIZ_TOPICS.map((t) => (
            <button
              key={t}
              onClick={() => setTopic(t)}
              className={`px-3 py-1 rounded-full text-xs border ${topic === t ? "bg-white/20 border-white/30" : "bg-white/5 border-white/10"}`}
            >
              {t}
            </button>
          ))}
          <Button onClick={loadQuiz}>Load Quiz</Button>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        ) : questions.length ? (
          <div className="space-y-6">
            {questions.map((q) => (
              <div key={q.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="font-semibold">{q.question}</div>
                <div className="mt-3 space-y-2">
                  {q.options.map((opt, idx) => (
                    <label key={idx} className="flex items-center gap-2 text-sm">
                      <input
                        type="radio"
                        name={`q_${q.id}`}
                        checked={answers[q.id] === idx}
                        onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <Button disabled={submitting} onClick={submitQuiz}>
              {submitting ? "Submitting..." : "Submit Quiz"}
            </Button>
          </div>
        ) : (
          <div className="text-sm text-white/70">Select a topic and click "Load Quiz".</div>
        )}
      </GlassCard>

      {result ? (
        <GlassCard className="p-6">
          <div className="font-semibold">Quiz Result</div>
          <div className="text-sm text-white/70 mt-1">
            Score: {result.score}% ({result.correct}/{result.total}) • XP +{result.xpGain}
          </div>
          <div className="mt-4 h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                <YAxis tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 10 }} />
                <Bar dataKey="value" fill="rgba(99,102,241,0.75)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      ) : null}
    </div>
  );
}

