import { TrendingUp, TrendingDown } from "lucide-react";

export default function StatCard({
  title,
  value,
  change,
  trend = "up",
  icon: Icon,
  color = "blue",
  description,
}) {
  const colors = {
    blue: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    red: "bg-red-500/10 text-red-400 border-red-500/20",
    amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    green: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    cyan: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  };

  return (
    <div className="dashboard-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-slate-600">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-400">{title}</p>
          <h3 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {Number(value || 0).toLocaleString()}
          </h3>
        </div>

        <div className={`rounded-xl border p-3 ${colors[color] || colors.blue}`}>
          {Icon && <Icon size={21} />}
        </div>
      </div>

      <div className="mt-4">
        {change ? (
          <span
            className={`flex items-center gap-1 text-xs font-semibold ${
              trend === "up" ? "text-red-400" : "text-emerald-400"
            }`}
          >
            {trend === "up" ? (
              <TrendingUp size={14} />
            ) : (
              <TrendingDown size={14} />
            )}
            {change}
          </span>
        ) : (
          <p className="text-[11px] text-slate-500">
            {description || "Current database total"}
          </p>
        )}
      </div>
    </div>
  );
}
