import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuthStore } from "./stores/auth";
import Layout from "./layouts/Layout";

const LandingPage = lazy(() => import("./pages/LandingPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("./pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const PublicReportPage = lazy(() => import("./pages/PublicReportPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const IntakePage = lazy(() => import("./pages/IntakePage"));
const SubmissionsPage = lazy(() => import("./pages/SubmissionsPage"));
const TwinsPage = lazy(() => import("./pages/TwinsPage"));
const TwinDetailPage = lazy(() => import("./pages/TwinDetailPage"));
const ActionsPage = lazy(() => import("./pages/ActionsPage"));
const MapPage = lazy(() => import("./pages/MapPage"));
const AuditPage = lazy(() => import("./pages/AuditPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));

function Protected({ children }: { children: React.ReactNode }) {
  const token = useAuthStore(s => s.token);
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function PageLoader() {
  return (
    <div role="status" aria-live="polite" className="min-h-[40vh] flex items-center justify-center">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#111318]/15 border-t-[#1d6bff]" />
      <span className="sr-only">Loading</span>
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/report" element={<PublicReportPage />} />
        <Route path="/app" element={<Protected><Layout /></Protected>}>
          <Route index element={<DashboardPage />} />
          <Route path="intake" element={<IntakePage />} />
          <Route path="submissions" element={<SubmissionsPage />} />
          <Route path="twins" element={<TwinsPage />} />
          <Route path="twins/:id" element={<TwinDetailPage />} />
          <Route path="actions" element={<ActionsPage />} />
          <Route path="map" element={<MapPage />} />
          <Route path="audit" element={<AuditPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
