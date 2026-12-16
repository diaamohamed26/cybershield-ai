
import {
  Shield,
  LayoutDashboard,
  Activity,
  Bell,
  AlertTriangle,
  BrainCircuit,
  Globe,
  Server,
  ShieldCheck,
  FileBarChart,
  Settings,
  Users,
  ChevronLeft,
  ChevronRight,
  X,
  Radio,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

const adminNavigation = [
  { name: "Dashboard", path: "/admin", icon: LayoutDashboard, end: true },
  { name: "Events", path: "/admin/events", icon: Activity },
  { name: "Alerts", path: "/admin/alerts", icon: Bell },
  { name: "Incidents", path: "/admin/incidents", icon: AlertTriangle },
  { name: "Assets", path: "/admin/assets", icon: Server },
  { name: "Intelligence", path: "/admin/intelligence", icon: Globe },
  { name: "AI Analysis", path: "/admin/ai", icon: BrainCircuit },
  { name: "AI Agents", path: "/admin/ai-agents", icon: Radio },
  { name: "Response", path: "/admin/response", icon: ShieldCheck },
  { name: "Reports", path: "/admin/reports", icon: FileBarChart },
  { name: "Users", path: "/admin/users", icon: Users },
  { name: "Settings", path: "/admin/settings", icon: Settings },
];

const userNavigation = [
  { name: "Dashboard", path: "/user", icon: LayoutDashboard, end: true },
  { name: "Events", path: "/user/events", icon: Activity },
  { name: "Alerts", path: "/user/alerts", icon: Bell },
  { name: "Incidents", path: "/user/incidents", icon: AlertTriangle },
  { name: "Assets", path: "/user/assets", icon: Server },
  { name: "Intelligence", path: "/user/intelligence", icon: Globe },
  { name: "AI Analysis", path: "/user/ai", icon: BrainCircuit },
  { name: "Response", path: "/user/response", icon: ShieldCheck },
  { name: "Reports", path: "/user/reports", icon: FileBarChart },
  { name: "Settings", path: "/user/settings", icon: Settings },
];

export default function Sidebar({
  mobileOpen,
  onClose,
  collapsed,
  setCollapsed,
}) {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";
  const navigation = isAdmin ? adminNavigation : userNavigation;

  const displayName = user?.name || user?.email || "User";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#1e2b40] bg-[#0b1321] transition-all duration-300
          ${collapsed ? "w-[76px]" : "w-[260px]"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Logo */}
        <div className="flex h-[76px] items-center justify-between border-b border-[#1e2b40] px-5">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/15 text-blue-400">
              <Shield size={23} />
            </div>

            {!collapsed && (
              <div className="min-w-0">
                <h1 className="text-sm font-bold tracking-wide text-white">
                  CyberShield AI
                </h1>
                <p className="text-[10px] text-slate-500">
                  Security Intelligence
                </p>
              </div>
            )}
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-5">
          {!collapsed && (
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Main Menu
            </p>
          )}

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end || false}
                  onClick={onClose}
                  title={collapsed ? item.name : undefined}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all ${
                      isActive
                        ? "bg-blue-600/15 font-medium text-blue-400"
                        : "text-slate-400 hover:bg-[#152238] hover:text-white"
                    }`
                  }
                >
                  <Icon size={19} className="shrink-0" />

                  {!collapsed && (
                    <span className="truncate">{item.name}</span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* System status */}
        {!collapsed && (
          <div className="mx-3 mb-4 rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-xs font-medium text-emerald-400">
                System Operational
              </span>
            </div>
            <p className="mt-1 text-[10px] text-slate-500">
              Security monitoring active
            </p>
          </div>
        )}

        {/* User profile */}
        <div className="border-t border-[#1e2b40] p-3">
          <div className="flex items-center gap-3 rounded-xl bg-[#111d30] p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/20 text-xs font-bold text-blue-400">
              {initials}
            </div>

            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">
                  {displayName}
                </p>
                <p className="text-[10px] capitalize text-slate-500">
                  {user?.role || "user"}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Collapse button */}
        <button
          onClick={() => setCollapsed((previous) => !previous)}
          className="hidden h-12 items-center justify-center border-t border-[#1e2b40] text-slate-500 transition hover:bg-[#152238] hover:text-white lg:flex"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </aside>
    </>
  );
}
