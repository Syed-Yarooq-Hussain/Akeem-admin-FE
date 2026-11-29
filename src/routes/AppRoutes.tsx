import { Navigate, Route, Routes } from "react-router-dom";
import { lazy, Suspense } from "react";
import { useAuth } from "../context/AuthContext";
import { AppLayout } from "../layouts/AppLayout";
import { Login } from "../pages/Login";
const Dashboard = lazy(() =>
  import("../pages/Dashboard").then((m) => ({ default: m.Dashboard })),
);
import { Websites } from "../pages/Websites";
import { Contacts } from "../pages/Contacts";
const Jobs = lazy(() =>
  import("../pages/Jobs").then((m) => ({ default: m.Jobs })),
);
const Applications = lazy(() =>
  import("../pages/Applications").then((m) => ({ default: m.Applications })),
);
import { Settings } from "../pages/Settings";
function ProtectedLayout() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <AppLayout /> : <Navigate to="/login" replace />;
}
export function AppRoutes() {
  return (
    <Suspense
      fallback={
        <p role="status" className="p-8">
          Loading workspace…
        </p>
      }
    >
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<ProtectedLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="websites" element={<Websites />} />
          <Route path="websites/:id" element={<Dashboard />} />
          <Route path="contacts" element={<Contacts />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="applications" element={<Applications />} />
          <Route path="analytics" element={<Dashboard analytics />} />
          <Route path="settings" element={<Settings />} />
          <Route
            path="*"
            element={
              <div>
                <h1 className="text-2xl font-semibold">Page not found</h1>
                <a className="text-brand" href="/dashboard">
                  Return to dashboard
                </a>
              </div>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}
