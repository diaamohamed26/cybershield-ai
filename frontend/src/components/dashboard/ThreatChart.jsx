import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function ThreatChart({ data = [] }) {
  const hasActivity = data.some(
    (item) => item.events > 0 || item.threats > 0
  );

  return (
    <div className="dashboard-card p-5">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Threat Activity
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Security activity over the last 24 hours
          </p>
        </div>

        <span className="rounded-lg border border-[#253449] bg-[#0d1422] px-3 py-1.5 text-[11px] text-slate-300">
          Last 24 hours
        </span>
      </div>

      {!hasActivity ? (
        <div className="flex h-[270px] items-center justify-center text-center">
          <div>
            <p className="text-sm text-slate-300">
              No security activity recorded yet.
            </p>
            <p className="mt-2 text-xs text-slate-500">
              New events and alerts will appear here.
            </p>
          </div>
        </div>
      ) : (
        <div className="h-[270px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient
                  id="threatGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="#243247"
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="time"
                interval={3}
                stroke="#64748b"
                tick={{ fill: "#8493a8", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                allowDecimals={false}
                stroke="#64748b"
                tick={{ fill: "#8493a8", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                contentStyle={{
                  background: "#111c2d",
                  border: "1px solid #334155",
                  borderRadius: "10px",
                  color: "#fff",
                  fontSize: "12px",
                }}
              />

              <Area
                type="monotone"
                dataKey="threats"
                name="Threats"
                stroke="#3b82f6"
                strokeWidth={2}
                fill="url(#threatGradient)"
              />

              <Area
                type="monotone"
                dataKey="events"
                name="Events"
                stroke="#06b6d4"
                strokeWidth={2}
                fill="transparent"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="mt-3 flex gap-5">
        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <span className="h-2 w-2 rounded-full bg-blue-500" />
          Threats
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <span className="h-2 w-2 rounded-full bg-cyan-500" />
          Events
        </div>
      </div>
    </div>
  );
}
