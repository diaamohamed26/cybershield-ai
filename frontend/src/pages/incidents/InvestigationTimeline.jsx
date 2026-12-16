import {
  CircleDot,
  Search,
  CheckCircle2,
  Lock,
} from "lucide-react";

const stages = [
  {
    status: "open",
    title: "Incident Opened",
    description: "The incident was created and registered.",
    icon: CircleDot,
  },
  {
    status: "investigating",
    title: "Investigation",
    description: "The incident is being investigated.",
    icon: Search,
  },
  {
    status: "resolved",
    title: "Resolution",
    description: "The incident was marked as resolved.",
    icon: CheckCircle2,
  },
  {
    status: "closed",
    title: "Closed",
    description: "The incident lifecycle was closed.",
    icon: Lock,
  },
];

const statusOrder = {
  open: 0,
  investigating: 1,
  resolved: 2,
  closed: 3,
};

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : null;
}

export default function InvestigationTimeline({ incident }) {
  const currentIndex = statusOrder[incident.status] ?? 0;

  return (
    <div className="dashboard-card p-5">
      <div className="mb-6">
        <h2 className="font-semibold text-white">
          Incident Lifecycle
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Current lifecycle state based on recorded incident data.
        </p>
      </div>

      <div className="space-y-6">
        {stages.map((stage, index) => {
          const Icon = stage.icon;
          const completed = index <= currentIndex;
          const isCurrent = index === currentIndex;

          let date = null;

          if (index === 0) date = incident.created_at;
          if (index === 2 && incident.resolved_at) {
            date = incident.resolved_at;
          }

          return (
            <div key={stage.status} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${
                    completed
                      ? "border-blue-500/30 bg-blue-500/10 text-blue-400"
                      : "border-slate-700 bg-slate-900 text-slate-600"
                  }`}
                >
                  <Icon size={18} />
                </div>

                {index !== stages.length - 1 && (
                  <div
                    className={`mt-2 min-h-8 w-px ${
                      index < currentIndex
                        ? "bg-blue-500/50"
                        : "bg-slate-700"
                    }`}
                  />
                )}
              </div>

              <div className="flex-1 pb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3
                    className={`text-sm font-semibold ${
                      completed ? "text-white" : "text-slate-500"
                    }`}
                  >
                    {stage.title}
                  </h3>

                  {isCurrent && (
                    <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] text-blue-400">
                      Current
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  {stage.description}
                </p>

                {date && (
                  <p className="mt-2 text-xs text-slate-400">
                    {formatDate(date)}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
