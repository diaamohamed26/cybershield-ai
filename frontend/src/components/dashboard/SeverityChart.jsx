import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const severityColors = {
  Critical: "#ef4444",
  High: "#f97316",
  Medium: "#f59e0b",
  Low: "#3b82f6",
};

export default function SeverityChart({ data = [] }) {
  const chartData = data.map((item) => ({
    ...item,
    color: severityColors[item.name] || "#64748b",
  }));

  const total = chartData.reduce(
    (sum, item) => sum + Number(item.value || 0),
    0
  );

  return (
    <div className="dashboard-card p-5">
      <h3 className="text-sm font-semibold text-white">
        Threat Severity
      </h3>
      <p className="mt-1 text-xs text-slate-500">
        Distribution of detected threats
      </p>

      <div className="relative mt-4 h-[190px]">
        {total > 0 ? (
          <>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={78}
                  paddingAngle={4}
                  stroke="none"
                >
                  {chartData.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    background: "#111c2d",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-white">
                {total.toLocaleString()}
              </span>
              <span className="text-[10px] text-slate-500">
                Total alerts
              </span>
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="flex h-32 w-32 items-center justify-center rounded-full border-[14px] border-slate-800">
              <span className="text-2xl font-bold text-white">0</span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        {chartData.map((item) => (
          <div key={item.name} className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-[11px] text-slate-400">
              {item.name}
            </span>
            <span className="ml-auto text-xs font-semibold text-white">
              {Number(item.value || 0).toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
