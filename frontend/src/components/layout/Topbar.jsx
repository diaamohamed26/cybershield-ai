
import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  ShieldCheck,
  Command,
  User,
  Settings,
  LogOut,
} from "lucide-react";

import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";

export default function Topbar({ onMenuClick }) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = user?.role === "admin";
  const basePath = isAdmin ? "/admin" : "/user";

  const userName = user?.name || user?.email || "Security User";
  const userRole = user?.role || "user";

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  const currentPage = location.pathname
    .split("/")
    .filter(Boolean)
    .pop();

  const pageTitle =
    !currentPage || currentPage === "admin" || currentPage === "user"
      ? "Dashboard"
      : currentPage
          .split("-")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ");

  const closeMenus = () => {
    setProfileOpen(false);
    setNotificationsOpen(false);
  };

  const handleLogout = async () => {
    closeMenus();

    try {
      await logout();
      toast.success("Logged out successfully.");
    } catch {
      toast.error("Logout request failed. Your local session was cleared.");
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const handleProfile = () => {
    closeMenus();
    navigate(`${basePath}/settings`);
  };

  const handleSettings = () => {
    closeMenus();
    navigate(`${basePath}/settings`);
  };

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#1e2c40] bg-[#0d1422]/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

      {/* Left Section */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          aria-label="Open navigation"
        >
          <Menu size={21} />
        </button>

        <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">
          <ShieldCheck size={15} className="text-blue-400" />
          <span>Security Operations Center</span>
          <span>/</span>
          <span className="text-slate-300">{pageTitle}</span>
        </div>

        <span className="text-sm font-semibold text-white sm:hidden">
          CyberShield AI
        </span>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2 sm:gap-4">

        {/* Search */}
        <div className="hidden h-9 w-64 items-center gap-2 rounded-lg border border-[#253449] bg-[#111c2d] px-3 md:flex">
          <Search size={16} className="text-slate-500" />

          <input
            type="text"
            placeholder="Search anything..."
            className="w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
          />

          <div className="flex items-center gap-1 rounded border border-[#334155] px-1.5 py-0.5 text-[10px] text-slate-500">
            <Command size={10} /> K
          </div>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setNotificationsOpen((previous) => !previous);
              setProfileOpen(false);
            }}
            className="relative rounded-lg border border-[#253449] p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
          >
            <Bell size={18} />

            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border border-[#0d1422] bg-red-500" />
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 top-12 z-50 w-72 rounded-xl border border-[#253449] bg-[#111c2d] p-4 shadow-2xl">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-white">
                  Notifications
                </p>

                <span className="rounded bg-red-500/10 px-2 py-1 text-[10px] text-red-400">
                  2 New
                </span>
              </div>

              <div className="space-y-3">
                <p className="text-xs text-slate-300">
                  <span className="text-red-400">●</span> Critical security
                  alert detected.
                </p>

                <p className="text-xs text-slate-300">
                  <span className="text-amber-400">●</span> AI investigation
                  completed.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="h-8 w-px bg-[#253449]" />

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => {
              setProfileOpen((previous) => !previous);
              setNotificationsOpen(false);
            }}
            className="flex items-center gap-2 rounded-lg p-1.5 transition hover:bg-slate-800"
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/20 text-xs font-bold text-blue-400">
              {initials || "U"}
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-[130px] truncate text-xs font-semibold text-white">
                {userName}
              </p>

              <p className="text-[10px] capitalize text-slate-500">
                {userRole}
              </p>
            </div>

            <ChevronDown size={14} className="text-slate-500" />
          </button>

          {/* Profile Dropdown */}
          {profileOpen && (
            <div className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-[#253449] bg-[#111c2d] p-2 shadow-2xl">

              <div className="border-b border-[#253449] px-3 py-3">
                <p className="text-xs font-semibold text-white">
                  {userName}
                </p>

                <p className="mt-1 break-all text-[10px] text-slate-500">
                  {user?.email || "No email available"}
                </p>

                <span className="mt-2 inline-block rounded bg-blue-500/10 px-2 py-1 text-[10px] capitalize text-blue-400">
                  {userRole}
                </span>
              </div>

              <button
                onClick={handleProfile}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-300 transition hover:bg-slate-800"
              >
                <User size={14} />
                My Profile
              </button>

              <button
                onClick={handleSettings}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-300 transition hover:bg-slate-800"
              >
                <Settings size={14} />
                Account Settings
              </button>

              <div className="my-1 border-t border-[#253449]" />

              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-red-400 transition hover:bg-red-500/10"
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
