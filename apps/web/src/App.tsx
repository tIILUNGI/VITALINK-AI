import { Navigate, Route, Routes } from "react-router-dom";
import { useAuthStore } from "./stores/auth";
import Layout from "./layouts/Layout";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import PublicReportPage from "./pages/PublicReportPage";
import DashboardPage from "./pages/DashboardPage";
import IntakePage from "./pages/IntakePage";
import SubmissionsPage from "./pages/SubmissionsPage";
import TwinsPage from "./pages/TwinsPage";
import TwinDetailPage from "./pages/TwinDetailPage";
import ActionsPage from "./pages/ActionsPage";
import MapPage from "./pages/MapPage";
import AuditPage from "./pages/AuditPage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";

function Protected({ children }: { children: React.ReactNode }) {
  const token = useAuthStore(s => s.token);
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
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
  );
}
