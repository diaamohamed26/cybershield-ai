import { ArrowUpRight, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";

const severityStyles = {
  critical: "bg-red-500/10 text-red-400 border-red-500/20",
  high: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  low: "bg-blue-500/10 text-blue-400 border-blue-500/20",
};

const statusStyles = {
  new: "text-blue-400",
  investigating: "text-amber-400",
  resolved: "text-emerald-400",
  closed: "text-slate-400",
};

function formatRelativeTime(value) {
  if (!value) return "Unknown";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - date.getTime()) / 1000)
  );

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`;

  return `${Math.floor(seconds / 86400)} days ago`;
}

function formatLabel(value) {
  if (!value) return "Unknown";

  return value
    .toString()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function RecentAlerts({
  alerts = [],
  basePath = "/user",
}) {
  return (
    <div className="dashboard-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#1e2c40] p-5">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Recent Security Alerts
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Latest alerts from your security database
          </p>
        </div>

        <Link
          to={`${basePath}/alerts`}
          className="flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
        >
          View all <ArrowUpRight size={14} />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-left">
          <thead>
            <tr className="border-b border-[#1e2c40] text-[10px] uppercase tracking-wider text-slate-500">
              <th className="px-5 py-4 font-semibold">Alert</th>
              <th className="px-5 py-4 font-semibold">Source IP</th>
              <th className="px-5 py-4 font-semibold">Severity</th>
              <th className="px-5 py-4 font-semibold">Status</th>
              <th className="px-5 py-4 font-semibold">Time</th>
            </tr>
          </thead>

          <tbody>
            {alerts.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-12 text-center text-sm text-slate-500"
                >
                  No security alerts found.
                </td>
              </tr>
            ) : (
              alerts.map((alert) => {
                const severity = (alert.severity || "low").toLowerCase();
                const status = (alert.status || "new").toLowerCase();

                return (
                  <tr
                    key={alert.id}
                    className="border-b border-[#1e2c40]/70 transition hover:bg-slate-800/30"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-slate-800 p-2">
                          <ShieldAlert size={15} className="text-slate-400" />
                        </div>

                        <div>
                          <p className="text-xs font-medium text-slate-200">
                            {alert.title}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-500">
                            ID: {String(alert.id).slice(0, 8)}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 font-mono text-xs text-slate-400">
                      {alert.source_ip || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-md border px-2 py-1 text-[10px] font-semibold ${
                          severityStyles[severity] || severityStyles.low
                        }`}
                      >
                        {formatLabel(severity)}
                      </span>
                    </td>

                    <td
                      className={`px-5 py-4 text-xs ${
                        statusStyles[status] || "text-slate-400"
                      }`}
                    >
                      {formatLabel(status)}
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-500">
                      {formatRelativeTime(alert.created_at)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
