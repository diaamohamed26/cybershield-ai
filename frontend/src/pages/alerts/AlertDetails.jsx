import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  AlertTriangle,
  Clock,
  Globe,
  ShieldAlert,
  Trash2,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import alertService from "../../services/alertService";

const severityStyles = {
  critical: "border-red-500/20 bg-red-500/10 text-red-400",
  high: "border-orange-500/20 bg-orange-500/10 text-orange-400",
  medium: "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
  low: "border-blue-500/20 bg-blue-500/10 text-blue-400",
};

const statusStyles = {
  new: "bg-blue-500/10 text-blue-400",
  investigating: "bg-yellow-500/10 text-yellow-400",
  resolved: "bg-emerald-500/10 text-emerald-400",
  closed: "bg-slate-500/10 text-slate-400",
};

export default function AlertDetails() {
  const { alertId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const basePath = location.pathname.startsWith("/admin") ? "/admin" : "/user";

  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadAlert = useCallback(async () => {
    setLoading(true);
    try {
      const data = await alertService.getAlert(alertId);
      setAlert(data);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Unable to load alert");
      setAlert(null);
    } finally {
      setLoading(false);
    }
  }, [alertId]);

  useEffect(() => {
    loadAlert();
  }, [loadAlert]);

  const handleStatusChange = async (event) => {
    const nextStatus = event.target.value;
    setSaving(true);
    try {
      const updated = await alertService.updateStatus(alertId, nextStatus);
      setAlert(updated);
      toast.success("Alert status updated");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Could not update alert");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this alert?")) return;

    try {
      await alertService.deleteAlert(alertId);
      toast.success("Alert deleted");
      navigate(`${basePath}/alerts`);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Could not delete alert");
    }
  };

  if (loading) {
    return (
      <div className="dashboard-card flex min-h-[300px] items-center justify-center text-slate-400">
        <RefreshCw className="mr-2 animate-spin" size={18} /> Loading alert...
      </div>
    );
  }

  if (!alert) {
    return (
      <div className="dashboard-card flex min-h-[300px] flex-col items-center justify-center p-8 text-center">
        <AlertTriangle className="mb-3 text-red-400" size={34} />
        <h2 className="text-lg font-semibold text-white">Alert not found</h2>
        <p className="mt-2 text-sm text-slate-400">
          This alert may have been deleted or you may not have permission to view it.
        </p>
        <Link to={`${basePath}/alerts`} className="mt-5 text-sm text-blue-400 hover:text-blue-300">
          Back to alerts
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to={`${basePath}/alerts`}
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft size={17} /> Back to Alerts
      </Link>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <ShieldAlert className="text-blue-400" size={24} />
            <span className="text-sm text-slate-400">Security Alert Details</span>
          </div>
          <h1 className="text-2xl font-bold text-white">{alert.title}</h1>
          <p className="mt-2 text-xs text-slate-500">Alert ID: {alert.id}</p>
        </div>

        <button
          onClick={handleDelete}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/30 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10"
        >
          <Trash2 size={16} /> Delete Alert
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="dashboard-card p-5">
          <div className="mb-3 flex items-center gap-2 text-slate-400">
            <AlertTriangle size={18} />
            <span className="text-sm">Severity</span>
          </div>
          <span className={`inline-flex rounded-full border px-3 py-1.5 text-sm capitalize ${severityStyles[alert.severity] || severityStyles.low}`}>
            {alert.severity}
          </span>
        </div>

        <div className="dashboard-card p-5">
          <div className="mb-3 flex items-center gap-2 text-slate-400">
            <Clock size={18} />
            <span className="text-sm">Created At</span>
          </div>
          <p className="text-sm font-medium text-white">
            {alert.created_at ? new Date(alert.created_at).toLocaleString() : "—"}
          </p>
        </div>

        <div className="dashboard-card p-5">
          <div className="mb-3 flex items-center gap-2 text-slate-400">
            <Globe size={18} />
            <span className="text-sm">Source IP Address</span>
          </div>
          <p className="font-mono text-sm text-white">{alert.source_ip || "Not provided"}</p>
        </div>

        <div className="dashboard-card p-5">
          <div className="mb-3 flex items-center gap-2 text-slate-400">
            <ShieldAlert size={18} />
            <span className="text-sm">Current Status</span>
          </div>
          <span className={`inline-flex rounded-full px-3 py-1.5 text-sm capitalize ${statusStyles[alert.status] || statusStyles.new}`}>
            {alert.status}
          </span>
        </div>
      </div>

      <div className="dashboard-card p-5">
        <h2 className="mb-4 font-semibold text-white">Manage Alert Status</h2>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            value={alert.status}
            disabled={saving}
            onChange={handleStatusChange}
            className="max-w-sm rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-50"
          >
            <option value="new">New</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
          {saving && <span className="text-xs text-slate-400">Saving status...</span>}
        </div>
      </div>
    </div>
  );
}
