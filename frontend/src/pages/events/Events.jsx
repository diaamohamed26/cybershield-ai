import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Activity,
  Search,
  Plus,
  RefreshCw,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
  ShieldAlert,
  AlertTriangle,
} from "lucide-react";
import toast from "react-hot-toast";
import eventService from "../../services/eventService";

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

const initialForm = {
  title: "",
  event_type: "Suspicious Login",
  source_ip: "",
  severity: "medium",
  description: "",
};

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

function label(value) {
  return (value || "unknown")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function Events() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");
  const basePath = isAdmin ? "/admin" : "/user";

  const [data, setData] = useState({
    items: [],
    total: 0,
    page: 1,
    page_size: 10,
    total_pages: 0,
  });
  const [searchInput, setSearchInput] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    severity: "",
    status: "",
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [deletingId, setDeletingId] = useState(null);

  const loadEvents = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true);
    else setLoading(true);

    try {
      const result = await eventService.getEvents({
        page,
        page_size: 10,
        search: filters.search || undefined,
        severity: filters.severity || undefined,
        status: filters.status || undefined,
      });

      setData(result);
      setError("");
    } catch (err) {
      const message =
        err.response?.data?.detail || "Unable to load security events.";
      setError(message);
      if (quiet) toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, filters]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const applySearch = (event) => {
    event.preventDefault();
    setPage(1);
    setFilters((current) => ({ ...current, search: searchInput.trim() }));
  };

  const changeFilter = (key, value) => {
    setPage(1);
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const createEvent = async (event) => {
    event.preventDefault();

    if (!form.title.trim() || !form.event_type.trim()) {
      toast.error("Title and event type are required.");
      return;
    }

    setSaving(true);
    try {
      await eventService.createEvent({
        ...form,
        title: form.title.trim(),
        event_type: form.event_type.trim(),
        source_ip: form.source_ip.trim() || null,
        description: form.description.trim() || null,
      });

      toast.success("Security event created.");
      setForm(initialForm);
      setShowCreate(false);
      setPage(1);
      setFilters({ search: "", severity: "", status: "" });
      setSearchInput("");
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Could not create security event."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteEvent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;

    setDeletingId(id);
    try {
      await eventService.deleteEvent(id);
      toast.success("Event deleted.");
      await loadEvents(true);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Could not delete event.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="text-blue-400" size={23} />
            <h1 className="text-2xl font-bold text-white">
              {isAdmin ? "Security Events" : "My Security Events"}
            </h1>
          </div>
          <p className="mt-2 text-sm text-slate-500">
            {isAdmin
              ? "Monitor and manage security events across the platform."
              : "Monitor and manage your security events."}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => loadEvents(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-[#253449] bg-[#0d1422] px-3 py-2 text-xs text-slate-300 hover:text-white"
          >
            <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <Plus size={15} />
            Create Event
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="dashboard-card p-5">
          <p className="text-xs text-slate-400">Matching Events</p>
          <p className="mt-2 text-2xl font-bold text-white">
            {data.total.toLocaleString()}
          </p>
        </div>
        <div className="dashboard-card p-5">
          <p className="text-xs text-slate-400">Current Page</p>
          <p className="mt-2 text-2xl font-bold text-white">
            {data.total_pages ? `${data.page} / ${data.total_pages}` : "0"}
          </p>
        </div>
        <div className="dashboard-card p-5">
          <p className="text-xs text-slate-400">Page Size</p>
          <p className="mt-2 text-2xl font-bold text-white">
            {data.page_size}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="dashboard-card p-4">
        <form
          onSubmit={applySearch}
          className="grid grid-cols-1 gap-3 md:grid-cols-4"
        >
          <div className="relative md:col-span-2">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title, event type or source IP..."
              className="w-full rounded-lg border border-[#253449] bg-[#0b1220] py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          <select
            value={filters.severity}
            onChange={(e) => changeFilter("severity", e.target.value)}
            className="rounded-lg border border-[#253449] bg-[#0b1220] px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-blue-500"
          >
            <option value="">All severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={filters.status}
            onChange={(e) => changeFilter("status", e.target.value)}
            className="rounded-lg border border-[#253449] bg-[#0b1220] px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-blue-500"
          >
            <option value="">All statuses</option>
            <option value="new">New</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>

          <div className="flex gap-2 md:col-span-4">
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setFilters({ search: "", severity: "", status: "" });
                setPage(1);
              }}
              className="rounded-lg border border-[#253449] px-4 py-2 text-xs text-slate-300 hover:text-white"
            >
              Clear filters
            </button>
          </div>
        </form>
      </div>

      {/* Events table */}
      <div className="dashboard-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#1e2c40] p-5">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Security Event Records
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Records retrieved from the security database
            </p>
          </div>
          <ShieldAlert size={20} className="text-slate-500" />
        </div>

        {error && (
          <div className="m-4 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-300">
            <AlertTriangle size={16} />
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-b border-[#1e2c40] text-[10px] uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Event</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4">Source IP</th>
                <th className="px-5 py-4">Severity</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center text-sm text-slate-400">
                    Loading security events...
                  </td>
                </tr>
              ) : data.items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center">
                    <Activity className="mx-auto text-slate-600" size={28} />
                    <p className="mt-3 text-sm text-slate-300">
                      No security events found.
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Create an event or change your filters.
                    </p>
                  </td>
                </tr>
              ) : (
                data.items.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#1e2c40]/70 hover:bg-slate-800/30"
                  >
                    <td className="px-5 py-4">
                      <p className="max-w-[220px] truncate text-xs font-medium text-slate-200">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        {item.id.slice(0, 8)}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-400">
                      {label(item.event_type)}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-400">
                      {item.source_ip || "—"}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-md border px-2 py-1 text-[10px] font-semibold ${severityStyles[item.severity] || severityStyles.low}`}>
                        {label(item.severity)}
                      </span>
                    </td>
                    <td className={`px-5 py-4 text-xs ${statusStyles[item.status] || "text-slate-400"}`}>
                      {label(item.status)}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {formatDate(item.created_at)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`${basePath}/events/${item.id}`}
                          title="View details"
                          className="rounded-lg border border-[#253449] p-2 text-slate-400 hover:border-blue-500/40 hover:text-blue-400"
                        >
                          <Eye size={14} />
                        </Link>
                        <button
                          onClick={() => deleteEvent(item.id)}
                          disabled={deletingId === item.id}
                          title="Delete event"
                          className="rounded-lg border border-[#253449] p-2 text-slate-400 hover:border-red-500/40 hover:text-red-400 disabled:opacity-50"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1e2c40] px-5 py-4">
          <p className="text-xs text-slate-500">
            Showing {data.items.length} of {data.total} events
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-[#253449] p-2 text-slate-300 hover:text-white disabled:opacity-30"
            >
              <ChevronLeft size={15} />
            </button>
            <span className="min-w-16 text-center text-xs text-slate-400">
              Page {data.total_pages ? page : 0} / {data.total_pages}
            </span>
            <button
              disabled={page >= data.total_pages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-[#253449] p-2 text-slate-300 hover:text-white disabled:opacity-30"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Create event modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl border border-[#253449] bg-[#111c2d] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#253449] p-5">
              <div>
                <h2 className="font-semibold text-white">Create Security Event</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Add a new event to your security database.
                </p>
              </div>
              <button
                onClick={() => setShowCreate(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={createEvent} className="space-y-4 p-5">
              <div>
                <label className="mb-2 block text-xs text-slate-300">Event title *</label>
                <input
                  required
                  maxLength={200}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Suspicious login detected"
                  className="w-full rounded-lg border border-[#253449] bg-[#0b1220] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs text-slate-300">Event type *</label>
                  <input
                    required
                    maxLength={100}
                    value={form.event_type}
                    onChange={(e) => setForm({ ...form, event_type: e.target.value })}
                    className="w-full rounded-lg border border-[#253449] bg-[#0b1220] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-xs text-slate-300">Source IP</label>
                  <input
                    value={form.source_ip}
                    onChange={(e) => setForm({ ...form, source_ip: e.target.value })}
                    placeholder="192.168.1.10"
                    className="w-full rounded-lg border border-[#253449] bg-[#0b1220] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-xs text-slate-300">Severity</label>
                  <select
                    value={form.severity}
                    onChange={(e) => setForm({ ...form, severity: e.target.value })}
                    className="w-full rounded-lg border border-[#253449] bg-[#0b1220] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                  >
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs text-slate-300">Description</label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe what happened..."
                  className="w-full resize-y rounded-lg border border-[#253449] bg-[#0b1220] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-[#253449] pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="rounded-lg border border-[#253449] px-4 py-2 text-xs text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  {saving ? "Creating..." : "Create Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
