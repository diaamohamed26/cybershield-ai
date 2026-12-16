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
import incidentService from "../../services/incidentService";

const severityStyles = {
  critical: "bg-red-500/10 text-red-400 border-red-500/20",
  high: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  medium: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  low: "bg-blue-500/10 text-blue-400 border-blue-500/20",
};

const statusStyles = {
  open: "bg-blue-500/10 text-blue-400",
  investigating: "bg-yellow-500/10 text-yellow-400",
  resolved: "bg-emerald-500/10 text-emerald-400",
  closed: "bg-slate-500/10 text-slate-400",
};

const emptyForm = {
  title: "",
  severity: "medium",
};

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

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : "—";
}

export default function Incidents() {
  const location = useLocation();
  const basePath = location.pathname.startsWith("/admin") ? "/admin" : "/user";

  const [incidents, setIncidents] = useState([]);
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

  const loadIncidents = useCallback(async () => {
    setLoading(true);

    try {
      const data = await incidentService.getIncidents({
        page,
        page_size: 10,
        search: search || undefined,
        severity: severity || undefined,
        status: status || undefined,
      });

      setIncidents(data.items || []);
      setTotal(data.total || 0);
      setTotalPages(Math.max(data.total_pages || 1, 1));
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to load incidents"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, severity, status]);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  const counts = {
    open: incidents.filter((item) => item.status === "open").length,
    investigating: incidents.filter(
      (item) => item.status === "investigating"
    ).length,
    resolved: incidents.filter((item) => item.status === "resolved").length,
    critical: incidents.filter(
      (item) => item.severity === "critical"
    ).length,
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleCreate = async (event) => {
    event.preventDefault();

    if (form.title.trim().length < 3) {
      toast.error("Incident title must contain at least 3 characters");
      return;
    }

    setSaving(true);

    try {
      await incidentService.createIncident({
        title: form.title.trim(),
        severity: form.severity,
      });

      toast.success("Incident created successfully");
      setModalOpen(false);
      setForm(emptyForm);
      setPage(1);
      setSearch("");
      setSearchInput("");
      await loadIncidents();
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Could not create incident"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this incident?")) {
      return;
    }

    try {
      await incidentService.deleteIncident(id);
      toast.success("Incident deleted successfully");
      await loadIncidents();
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Could not delete incident"
      );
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
            <h1 className="text-2xl font-bold text-white">
              Incident Management
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Track, investigate, and resolve security incidents.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadIncidents}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
          >
            <RefreshCw size={16} /> Refresh
          </button>

          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
          >
            <Plus size={17} /> Create Incident
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Open on this page"
          value={counts.open}
          icon={AlertTriangle}
          color="bg-blue-500/10 text-blue-400"
        />
        <SummaryCard
          title="Investigating on this page"
          value={counts.investigating}
          icon={Activity}
          color="bg-yellow-500/10 text-yellow-400"
        />
        <SummaryCard
          title="Resolved on this page"
          value={counts.resolved}
          icon={CheckCircle2}
          color="bg-emerald-500/10 text-emerald-400"
        />
        <SummaryCard
          title="Critical on this page"
          value={counts.critical}
          icon={Clock3}
          color="bg-red-500/10 text-red-400"
        />
      </div>

      <div className="dashboard-card p-4">
        <form onSubmit={handleSearch} className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search incident title..."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={severity}
            onChange={(event) =>
              changeFilter(setSeverity, event.target.value)
            }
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
            onChange={(event) =>
              changeFilter(setStatus, event.target.value)
            }
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-300 outline-none"
          >
            <option value="">All statuses</option>
            <option value="open">Open</option>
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
            <h2 className="font-semibold text-white">Incident Records</h2>
            <p className="mt-1 text-xs text-slate-500">
              {total} total incidents
            </p>
          </div>

          <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
            Live API data
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-900/70 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4 font-medium">Incident</th>
                <th className="px-5 py-4 font-medium">Severity</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Created</th>
                <th className="px-5 py-4 font-medium">Resolved</th>
                <th className="px-5 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center text-slate-400">
                    Loading incidents...
                  </td>
                </tr>
              ) : incidents.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-14 text-center">
                    <AlertTriangle
                      className="mx-auto mb-3 text-slate-600"
                      size={30}
                    />
                    <p className="font-medium text-slate-300">
                      No incidents found
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Change your filters or create a new incident.
                    </p>
                  </td>
                </tr>
              ) : (
                incidents.map((incident) => (
                  <tr
                    key={incident.id}
                    className="transition hover:bg-slate-800/30"
                  >
                    <td className="px-5 py-4">
                      <div className="font-medium text-white">
                        {incident.title}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        ID: {incident.id.slice(0, 8)}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs capitalize ${
                          severityStyles[incident.severity] ||
                          severityStyles.medium
                        }`}
                      >
                        {incident.severity}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs capitalize ${
                          statusStyles[incident.status] ||
                          statusStyles.open
                        }`}
                      >
                        {incident.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-400">
                      {formatDate(incident.created_at)}
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-400">
                      {formatDate(incident.resolved_at)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`${basePath}/incidents/${incident.id}`}
                          title="View incident"
                          className="rounded-lg border border-slate-700 p-2 text-blue-400 hover:bg-blue-500/10"
                        >
                          <Eye size={16} />
                        </Link>

                        <button
                          onClick={() => handleDelete(incident.id)}
                          title="Delete incident"
                          className="rounded-lg border border-slate-700 p-2 text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-800 px-5 py-4">
          <p className="text-xs text-slate-500">
            Page {page} of {totalPages}
          </p>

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
                <h2 className="text-lg font-bold text-white">
                  Create Security Incident
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Add a new incident to your security records.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Incident title *
                </label>
                <input
                  required
                  minLength={3}
                  maxLength={200}
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  placeholder="e.g. Unauthorized access detected"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Severity
                </label>
                <select
                  value={form.severity}
                  onChange={(event) =>
                    setForm({ ...form, severity: event.target.value })
                  }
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
                  {saving ? "Creating..." : "Create Incident"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
