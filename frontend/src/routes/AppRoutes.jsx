
import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "../components/layout/MainLayout";
import AdminDashboard from "../pages/dashboard/AdminDashboard";
import UserDashboard from "../pages/dashboard/UserDashboard";
import Events from "../pages/events/Events";
import EventDetails from "../pages/events/EventDetails";
import Alerts from "../pages/alerts/Alerts";
import AlertDetails from "../pages/alerts/AlertDetails";
import Incidents from "../pages/incidents/Incidents";
import Assets from "../pages/assets/Assets";
import IncidentDetails from "../pages/incidents/IncidentDetails";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Unauthorized from "../pages/Unauthorized";
import ThreatIntelligence from "../pages/intelligence/ThreatIntelligence";

import ProtectedRoute from "./ProtectedRoute";
import useAuth from "../hooks/useAuth";

// Admin modules
const adminPages = [
  { path: "events", title: "Security Events" },
  { path: "alerts", title: "Security Alerts" },
  { path: "incidents", title: "Incident Management" },
  { path: "assets", title: "Protected Assets" },
  { path: "intelligence", title: "Threat Intelligence" },
  { path: "ai", title: "AI Security Assistant" },
  { path: "ai-agents", title: "AI Agent Monitoring" },
  { path: "response", title: "Response Center" },
  { path: "reports", title: "Security Reports" },
  { path: "users", title: "User Management" },
  { path: "settings", title: "Settings" },
];

// Regular user modules
const userPages = [
  { path: "events", title: "My Security Events" },
  { path: "alerts", title: "My Security Alerts" },
  { path: "incidents", title: "My Incidents" },
  { path: "assets", title: "My Protected Assets" },
  { path: "intelligence", title: "Threat Intelligence" },
  { path: "ai", title: "AI Security Assistant" },
  { path: "response", title: "Response Center" },
  { path: "reports", title: "My Reports" },
  { path: "settings", title: "My Settings" },
];

function ComingSoon({ title }) {
  return (
    <div className="dashboard-card flex min-h-[350px] flex-col items-center justify-center p-8 text-center">
      <h2 className="text-xl font-bold text-white">{title}</h2>

      <p className="mt-3 text-sm text-slate-500">
        This module is under development.
      </p>

      <span className="mt-5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
        Coming Soon
      </span>
    </div>
  );
}

// Redirect authenticated users to their dashboard.
function RoleHome() {
  const { user } = useAuth();

  if (user?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  if (user?.role === "user") {
    return <Navigate to="/user" replace />;
  }

  return <Navigate to="/unauthorized" replace />;
}

// Prevent authenticated users from opening login/register.
function PublicOnly({ children }) {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) return null;

  if (isAuthenticated) {
    const destination =
      user?.role === "admin" ? "/admin" : "/user";

    return <Navigate to={destination} replace />;
  }

  return children;
}

// Separate admin dashboard.
function AdminDashboardPage() {
  return (
    <MainLayout>
      <AdminDashboard />
    </MainLayout>
  );
}

// Separate regular user dashboard.
function UserDashboardPage() {
  return (
    <MainLayout>
      <UserDashboard />
    </MainLayout>
  );
}

// Security Events module.
function EventsPage() {
  return (
    <MainLayout>
      <Events />
    </MainLayout>
  );
}

function EventDetailsPage() {
  return (
    <MainLayout>
      <EventDetails />
    </MainLayout>
  );
}

// Security Alerts module.
function AlertsPage() {
  return (
    <MainLayout>
      <Alerts />
    </MainLayout>
  );
}

function AlertDetailsPage() {
  return (
    <MainLayout>
      <AlertDetails />
    </MainLayout>
  );
}

// Incident Management module.
function IncidentsPage() {
  return (
    <MainLayout>
      <Incidents />
    </MainLayout>
  );
}

function IncidentDetailsPage() {
  return (
    <MainLayout>
      <IncidentDetails />
    </MainLayout>
  );
}

// Protected Assets module.
function AssetsPage() {
  return (
    <MainLayout>
      <Assets />
    </MainLayout>
  );
}

// Threat Intelligence module.
function IntelligencePage() {
  return (
    <MainLayout>
      <ThreatIntelligence />
    </MainLayout>
  );
}

// Reusable module route.
function ModulePage({ title }) {
  return (
    <MainLayout>
      <ComingSoon title={title} />
    </MainLayout>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route
        path="/login"
        element={
          <PublicOnly>
            <Login />
          </PublicOnly>
        }
      />

      <Route
        path="/register"
        element={
          <PublicOnly>
            <Register />
          </PublicOnly>
        }
      />

      <Route
        path="/unauthorized"
        element={<Unauthorized />}
      />

      {/* Root redirect */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<RoleHome />} />
      </Route>

      {/* Admin routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["admin"]} />
        }
      >
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/events/:eventId" element={<EventDetailsPage />} />
        <Route path="/admin/alerts/:alertId" element={<AlertDetailsPage />} />
        <Route path="/admin/incidents/:incidentId" element={<IncidentDetailsPage />} />

        {adminPages.map((page) => (
          <Route
            key={page.path}
            path={`/admin/${page.path}`}
            element={page.path === "events" ? <EventsPage /> : page.path === "alerts" ? <AlertsPage /> : page.path === "incidents" ? <IncidentsPage /> : page.path === "assets" ? <AssetsPage /> : page.path === "intelligence" ? <IntelligencePage /> : <ModulePage title={page.title} />}
          />
        ))}
      </Route>

      {/* Regular user routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["user"]} />
        }
      >
        <Route path="/user" element={<UserDashboardPage />} />
        <Route path="/user/events/:eventId" element={<EventDetailsPage />} />
        <Route path="/user/alerts/:alertId" element={<AlertDetailsPage />} />
        <Route path="/user/incidents/:incidentId" element={<IncidentDetailsPage />} />

        {userPages.map((page) => (
          <Route
            key={page.path}
            path={`/user/${page.path}`}
            element={page.path === "events" ? <EventsPage /> : page.path === "alerts" ? <AlertsPage /> : page.path === "incidents" ? <IncidentsPage /> : page.path === "assets" ? <AssetsPage /> : page.path === "intelligence" ? <IntelligencePage /> : <ModulePage title={page.title} />}
          />
        ))}
      </Route>

      {/* Not found */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}
