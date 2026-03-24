import React, { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { useAuth } from "./context/AuthContext";
import { ToastHost } from "./components/ToastHost";
import { AiChatWidget } from "./components/AiChatWidget";
import { getToken } from "./services/api";

const LoginPage = lazy(() => import("./pages/LoginPage").then((m) => ({ default: m.LoginPage })));
const StudyModePage = lazy(() => import("./pages/StudyModePage").then((m) => ({ default: m.StudyModePage })));
const StudyTopicsPage = lazy(() => import("./pages/StudyTopicsPage").then((m) => ({ default: m.StudyTopicsPage })));
const TopicNotesPage = lazy(() => import("./pages/TopicNotesPage").then((m) => ({ default: m.TopicNotesPage })));
const QuickRevisionPage = lazy(() => import("./pages/QuickRevisionPage").then((m) => ({ default: m.QuickRevisionPage })));
const CompaniesPage = lazy(() => import("./pages/CompaniesPage").then((m) => ({ default: m.CompaniesPage })));
const CompanyDetailPage = lazy(() => import("./pages/CompanyDetailPage").then((m) => ({ default: m.CompanyDetailPage })));
const PracticeModePage = lazy(() => import("./pages/PracticeModePage").then((m) => ({ default: m.PracticeModePage })));
const QuizPage = lazy(() => import("./pages/QuizPage").then((m) => ({ default: m.QuizPage })));
const AnalyticsPage = lazy(() => import("./pages/AnalyticsPage").then((m) => ({ default: m.AnalyticsPage })));
const GamificationPage = lazy(() => import("./pages/GamificationPage").then((m) => ({ default: m.GamificationPage })));
const AdminPanelPage = lazy(() => import("./pages/AdminPanelPage").then((m) => ({ default: m.AdminPanelPage })));
const RecruiterDashboardPage = lazy(() => import("./pages/RecruiterDashboardPage").then((m) => ({ default: m.RecruiterDashboardPage })));

function Protected({ children }: { children: React.ReactNode }) {
  const { loading } = useAuth();
  const token = getToken();
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
function RecruiterOnly({ children }: { children: React.ReactNode }) {
  const { loading } = useAuth();
  const token = getToken();
  const role = localStorage.getItem("userRole");
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!token) return <Navigate to="/login" replace />;
  if (role !== "recruiter") return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export function App() {
  const { user, logout } = useAuth();

  const role = user?.role || "student";

  if (!user) {
    return (
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <>
      <ToastHost />
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<Navigate to="/app/analytics" replace />} />
          <Route
            path="/recruiter/dashboard"
            element={
              <RecruiterOnly>
                <AppShell
                  role={role}
                  userName={user.name}
                  xp={user.xp || 0}
                  streak={user.streak || 0}
                  logout={logout}
                >
                  <RecruiterDashboardPage />
                </AppShell>
              </RecruiterOnly>
            }
          />

        <Route
          path="/app/*"
          element={
            <Protected>
              <AppShell
                role={role}
                userName={user.name}
                xp={user.xp || 0}
                streak={user.streak || 0}
                logout={logout}
              >
                <AiChatWidget />
                <Routes>
                  <Route path="study" element={<StudyModePage />} />
                  <Route path="study/:subjectId" element={<StudyTopicsPage />} />
                  <Route path="study/:subjectId/:topicId" element={<TopicNotesPage />} />

                  <Route path="revision" element={<QuickRevisionPage />} />

                  <Route path="company" element={<CompaniesPage />} />
                  <Route path="company/:companyId" element={<CompanyDetailPage />} />

                  <Route path="practice" element={<PracticeModePage />} />
                  <Route path="quiz" element={<QuizPage />} />
                  <Route path="analytics" element={<AnalyticsPage />} />
                  <Route path="gamification" element={<GamificationPage />} />
                  {role === "admin" ? <Route path="admin" element={<AdminPanelPage />} /> : null}

                  <Route path="*" element={<Navigate to={role === "recruiter" ? "/recruiter/dashboard" : "/app/study"} replace />} />
                </Routes>
              </AppShell>
            </Protected>
          }
        />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}

