import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Activity,
  Clock,
  Globe,
  ShieldAlert,
  RefreshCw,
  Trash2,
  Save,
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

function label(value) {
  return (value || "unknown")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function EventDetails() {
  const { eventId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const basePath = location.pathname.startsWith("/admin")
    ? "/admin"
    : "/user";

  const [event, setEvent] = useState(null);
  const [eventStatus, setEventStatus] = useState("new");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadEvent = useCallback(async () => {
    setLoading(true);
    try {
      const result = await eventService.getEvent(eventId);
      setEvent(result);
      setEventStatus(result.status);
      setError("");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load this event.");
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  const saveStatus = async () => {
    setSaving(true);
    try {
      const updated = await eventService.updateStatus(eventId, eventStatus);
      setEvent(updated);
      setEventStatus(updated.status);
      toast.success("Event status updated.");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Could not update status.");
    } finally {
      setSaving(false);
    }
  };

  const deleteEvent = async () => {
    if (!window.confirm("Are you sure you want to permanently delete this event?")) {
      return;
    }

    try {
      await eventService.deleteEvent(eventId);
      toast.success("Event deleted.");
      navigate(`${basePath}/events`, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.detail || "Could not delete event.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <RefreshCw className="animate-spin text-blue-400" size={26} />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="dashboard-card p-8 text-center">
        <AlertTriangle className="mx-auto text-red-400" size={30} />
        <h2 className="mt-4 font-semibold text-white">Event unavailable</h2>
        <p className="mt-2 text-sm text-slate-400">
          {error || "This event could not be found."}
        </p>
        <Link
          to={`${basePath}/events`}
          className="mt-5 inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
        >
          <ArrowLeft size={15} /> Back to events
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to={`${basePath}/events`}
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft size={16} />
        Back to Security Events
      </Link>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="text-blue-400" size={22} />
            <h1 className="text-2xl font-bold text-white">Event Details</h1>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Event ID: {event.id}
          </p>
        </div>

        <span
          className={`w-fit rounded-md border px-3 py-1.5 text-xs font-semibold ${
            severityStyles[event.severity] || severityStyles.low
          }`}
        >
          {label(event.severity)} Severity
        </span>
      </div>

      <div className="dashboard-card p-5 sm:p-7">
        <h2 className="text-xl font-semibold text-white">{event.title}</h2>
        <p className="mt-2 text-sm text-slate-400">
          {event.description || "No additional description was provided."}
        </p>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-blue-500/10 p-2">
              <Activity size={18} className="text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Event Type</p>
              <p className="mt-1 text-sm text-white">{label(event.event_type)}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-cyan-500/10 p-2">
              <Globe size={18} className="text-cyan-400" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Source IP</p>
              <p className="mt-1 font-mono text-sm text-white">
                {event.source_ip || "Not provided"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-amber-500/10 p-2">
              <ShieldAlert size={18} className="text-amber-400" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Severity</p>
              <p className="mt-1 text-sm text-white">{label(event.severity)}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-emerald-500/10 p-2">
              <Clock size={18} className="text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Created At</p>
              <p className="mt-1 text-sm text-white">
                {event.created_at
                  ? new Date(event.created_at).toLocaleString()
                  : "Unknown"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-card p-5">
        <h2 className="text-sm font-semibold text-white">Event Status</h2>
        <p className="mt-1 text-xs text-slate-500">
          Update the current investigation status.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <select
            value={eventStatus}
            onChange={(e) => setEventStatus(e.target.value)}
            className="flex-1 rounded-lg border border-[#253449] bg-[#0b1220] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
          >
            <option value="new">New</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>

          <button
            onClick={saveStatus}
            disabled={saving || eventStatus === event.status}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40"
          >
            <Save size={15} />
            {saving ? "Saving..." : "Save Status"}
          </button>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={deleteEvent}
          className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 px-4 py-2.5 text-xs font-medium text-red-400 hover:bg-red-500/10"
        >
          <Trash2 size={15} />
          Delete Event
        </button>
      </div>
    </div>
  );
}
