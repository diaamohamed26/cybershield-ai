import { useCallback, useEffect, useState } from "react";
import {
  ShieldAlert,
  Activity,
  AlertTriangle,
  Server,
  Clock,
  RefreshCw,
  BrainCircuit,
  ShieldCheck,
} from "lucide-react";

import StatCard from "../../components/dashboard/StatCard";
import ThreatChart from "../../components/dashboard/ThreatChart";
import SeverityChart from "../../components/dashboard/SeverityChart";
import RecentAlerts from "../../components/dashboard/RecentAlerts";
import dashboardService from "../../services/dashboardService";

const EMPTY_SUMMARY = {
  total_events: 0,
  active_threats: 0,
  open_incidents: 0,
  protected_assets: 0,
};

export default function Dashboard({ variant = "user" }) {
  const isAdmin = variant === "admin";
  const basePath = isAdmin ? "/admin" : "/user";

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadDashboard = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);

    try {
      const [summary, activity, severity, alerts] = await Promise.all([
        dashboardService.getSummary(),
        dashboardService.getThreatActivity(),
        dashboardService.getSeverity(),
        dashboardService.getRecentAlerts(),
      ]);

      setDashboardData({
        summary,
        activity,
        severity,
        alerts,
      });

      setLastUpdated(new Date());
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to load dashboard data."
      );
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(true);

    const interval = setInterval(() => {
      loadDashboard(false);
    }, 30000);

    return () => clearInterval(interval);
  }, [loadDashboard]);

  const summary = dashboardData?.summary || EMPTY_SUMMARY;

  const formattedUpdated = lastUpdated
    ? lastUpdated.toLocaleTimeString()
    : "Not available";

  if (loading && !dashboardData) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto animate-spin text-blue-400" size={28} />
          <p className="mt-4 text-sm text-slate-400">
            Loading security dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error && !dashboardData) {
    return (
      <div className="dashboard-card p-8 text-center">
        <AlertTriangle className="mx-auto text-red-400" size={32} />
        <h2 className="mt-4 text-lg font-semibold text-white">
          Unable to load dashboard
        </h2>
        <p className="mt-2 text-sm text-slate-400">{error}</p>

        <button
          onClick={() => loadDashboard(true)}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {isAdmin ? "Platform Security Overview" : "My Security Overview"}
            </h1>

            <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[9px] font-semibold text-emerald-400">
              CONNECTED
            </span>
          </div>

          <p className="mt-2 text-sm text-slate-500">
            {isAdmin
              ? "Monitor security activity across the entire platform."
              : "Monitor your security events, threats and protected assets."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock size={14} />
            Updated: {formattedUpdated}
          </div>

          <button
            onClick={() => loadDashboard(true)}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-[#253449] bg-[#0d1422] px-3 py-2 text-xs text-slate-300 transition hover:border-blue-500/40 hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Data source status */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-500/10 p-2">
            <BrainCircuit size={19} className="text-blue-400" />
          </div>

          <div>
            <p className="text-xs font-semibold text-white">
              CyberShield AI Security Platform
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              {isAdmin
                ? "Platform-wide database statistics"
                : "Your personal security database statistics"}
            </p>
          </div>
        </div>

        <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[10px] font-medium text-emerald-400">
          API Connected
        </span>
      </div>

      {/* Background refresh error */}
      {error && (
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-300">
          Refresh failed: {error}. Showing the last successfully loaded data.
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Security Events"
          value={summary.total_events}
          icon={Activity}
          color="blue"
        />

        <StatCard
          title="Active Threats"
          value={summary.active_threats}
          icon={ShieldAlert}
          color="red"
        />

        <StatCard
          title="Open Incidents"
          value={summary.open_incidents}
          icon={AlertTriangle}
          color="amber"
        />

        <StatCard
          title="Protected Assets"
          value={summary.protected_assets}
          icon={Server}
          color="green"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ThreatChart data={dashboardData?.activity || []} />
        </div>

        <SeverityChart data={dashboardData?.severity || []} />
      </div>

      {/* Recent alerts */}
      <RecentAlerts
        alerts={dashboardData?.alerts || []}
        basePath={basePath}
      />

      {/* Platform status */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="dashboard-card flex items-center justify-between p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/10 p-3">
              <ShieldCheck size={22} className="text-emerald-400" />
            </div>

            <div>
              <p className="text-sm font-semibold text-white">
                Security Data
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Connected to the authenticated backend API
              </p>
            </div>
          </div>

          <span className="text-xs font-medium text-emerald-400">
            Connected
          </span>
        </div>

        <div className="dashboard-card flex items-center justify-between p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/10 p-3">
              <BrainCircuit size={22} className="text-blue-400" />
            </div>

            <div>
              <p className="text-sm font-semibold text-white">
                AI Investigation Engine
              </p>
              <p className="mt-1 text-xs text-slate-500">
                AI service integration is a separate stage
              </p>
            </div>
          </div>

          <span className="text-xs font-medium text-slate-400">
            Pending
          </span>
        </div>
      </div>

      <p className="text-center text-[10px] text-slate-600">
        Dashboard automatically refreshes every 30 seconds.
      </p>
    </div>
  );
}
