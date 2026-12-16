import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  AlertTriangle,
  Search,
  Plus,
  RefreshCw,
  Eye,
  Trash2,
  X,
  ShieldAlert,
  CheckCircle2,
  Clock3,
  Activity,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";
import alertService from "../../services/alertService";

const severityStyles = {
  critical: "bg-red-500/10 text-red-400 border-red-500/20",
  high: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  medium: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  low: "bg-blue-500/10 text-blue-400 border-blue-500/20",
};

const statusStyles = {
  new: "bg-blue-500/10 text-blue-400",
  investigating: "bg-yellow-500/10 text-yellow-400",
  resolved: "bg-emerald-500/10 text-emerald-400",
  closed: "bg-slate-500/10 text-slate-400",
};

const emptyForm = {
  title: "",
  source_ip: "",
  severity: "medium",
};

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString();
}

function SummaryCard({ title, value, icon: Icon, color }) {
  return (
    <div className="dashboard-card p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <p className="mt-2 text-2xl font-bold text-white">{value}</p>
        </div>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

export default function Alerts() {
  const location = useLocation();
  const basePath = location.pathname.startsWith("/admin") ? "/admin" : "/user";

  const [alerts, setAlerts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const loadAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await alertService.getAlerts({
        page,
        page_size: 10,
        search: search || undefined,
        severity: severity || undefined,
        status: status || undefined,
      });

      setAlerts(data.items || []);
      setTotal(data.total || 0);
      setTotalPages(Math.max(data.total_pages || 1, 1));
    } catch (error) {
      toast.error(error.response?.data?.detail || "Unable to load alerts");
    } finally {
      setLoading(false);
    }
  }, [page, search, severity, status]);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const counts = {
    critical: alerts.filter((item) => item.severity === "critical").length,
    high: alerts.filter((item) => item.severity === "high").length,
    investigating: alerts.filter((item) => item.status === "investigating").length,
    resolved: alerts.filter((item) => item.status === "resolved").length,
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleCreate = async (event) => {
    event.preventDefault();

    if (form.title.trim().length < 3) {
      toast.error("Alert title must contain at least 3 characters");
      return;
    }

    setSaving(true);
    try {
      await alertService.createAlert({
        title: form.title.trim(),
        source_ip: form.source_ip.trim() || null,
        severity: form.severity,
      });

      toast.success("Alert created successfully");
      setModalOpen(false);
      setForm(emptyForm);
      setPage(1);
      setSearch("");
      setSearchInput("");
      await loadAlerts();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Could not create alert");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this alert?")) return;

    try {
      await alertService.deleteAlert(id);
      toast.success("Alert deleted");
      await loadAlerts();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Could not delete alert");
    }
  };

  const changeFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="text-blue-400" size={25} />
            <h1 className="text-2xl font-bold text-white">Security Alerts</h1>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Monitor, investigate, and manage your security alerts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadAlerts}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
          >
            <RefreshCw size={16} /> Refresh
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
          >
            <Plus size={17} /> Create Alert
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard title="Critical on this page" value={counts.critical} icon={AlertTriangle} color="bg-red-500/10 text-red-400" />
        <SummaryCard title="High on this page" value={counts.high} icon={ShieldAlert} color="bg-orange-500/10 text-orange-400" />
        <SummaryCard title="Investigating on this page" value={counts.investigating} icon={Activity} color="bg-yellow-500/10 text-yellow-400" />
        <SummaryCard title="Resolved on this page" value={counts.resolved} icon={CheckCircle2} color="bg-emerald-500/10 text-emerald-400" />
      </div>

      <div className="dashboard-card p-4">
        <form onSubmit={handleSearch} className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search alert title or source IP..."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={severity}
            onChange={(event) => changeFilter(setSeverity, event.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-300 outline-none"
          >
            <option value="">All severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={status}
            onChange={(event) => changeFilter(setStatus, event.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-300 outline-none"
          >
            <option value="">All statuses</option>
            <option value="new">New</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
          >
            Search
          </button>
        </form>
      </div>

      <div className="dashboard-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800 p-5">
          <div>
            <h2 className="font-semibold text-white">Alert Records</h2>
            <p className="mt-1 text-xs text-slate-500">{total} total alerts</p>
          </div>
          <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
            Live API data
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-900/70 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4 font-medium">Alert</th>
                <th className="px-5 py-4 font-medium">Source IP</th>
                <th className="px-5 py-4 font-medium">Severity</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Created</th>
                <th className="px-5 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr><td colSpan="6" className="px-5 py-12 text-center text-slate-400">Loading alerts...</td></tr>
              ) : alerts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-14 text-center">
                    <AlertTriangle className="mx-auto mb-3 text-slate-600" size={30} />
                    <p className="font-medium text-slate-300">No alerts found</p>
                    <p className="mt-1 text-xs text-slate-500">Try changing your filters or create a new alert.</p>
                  </td>
                </tr>
              ) : alerts.map((alert) => (
                <tr key={alert.id} className="transition hover:bg-slate-800/30">
                  <td className="px-5 py-4">
                    <div className="font-medium text-white">{alert.title}</div>
                    <div className="mt-1 text-xs text-slate-500">ID: {alert.id.slice(0, 8)}</div>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-slate-400">{alert.source_ip || "—"}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full border px-2.5 py-1 text-xs capitalize ${severityStyles[alert.severity] || severityStyles.low}`}>
                      {alert.severity}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs capitalize ${statusStyles[alert.status] || statusStyles.new}`}>
                      {alert.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-400">{formatDate(alert.created_at)}</td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`${basePath}/alerts/${alert.id}`}
                        title="View alert"
                        className="rounded-lg border border-slate-700 p-2 text-blue-400 hover:bg-blue-500/10"
                      >
                        <Eye size={16} />
                      </Link>
                      <button
                        onClick={() => handleDelete(alert.id)}
                        title="Delete alert"
                        className="rounded-lg border border-slate-700 p-2 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-800 px-5 py-4">
          <p className="text-xs text-slate-500">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-slate-700 p-2 text-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} />
            </button>
            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-slate-700 p-2 text-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">Create Security Alert</h2>
                <p className="mt-1 text-xs text-slate-400">Add a new alert to your security records.</p>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-slate-300">Alert title *</label>
                <input
                  required
                  minLength={3}
                  maxLength={200}
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  placeholder="e.g. Suspicious login attempt"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">Source IP address</label>
                <input
                  maxLength={45}
                  value={form.source_ip}
                  onChange={(event) => setForm({ ...form, source_ip: event.target.value })}
                  placeholder="e.g. 192.168.1.10"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">Severity</label>
                <select
                  value={form.severity}
                  onChange={(event) => setForm({ ...form, severity: event.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                >
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  {saving ? "Creating..." : "Create Alert"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
