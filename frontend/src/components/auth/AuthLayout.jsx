
import { Shield, ShieldCheck, Activity, LockKeyhole } from "lucide-react";

export default function AuthLayout({ children, subtitle }) {
  return (
    <div className="min-h-screen bg-[#080d18] text-white lg:grid lg:grid-cols-2">

      {/* Left Branding */}
      <div className="relative hidden overflow-hidden border-r border-[#1e2c40] bg-[#0d1422] p-12 lg:flex lg:flex-col lg:justify-between">

        <div className="absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-blue-600/10 blur-[100px]" />
        <div className="absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-[100px]" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-3">
            <Shield size={25} />
          </div>
          <div>
            <h1 className="text-xl font-bold">CyberShield AI</h1>
            <p className="text-[10px] tracking-[3px] text-blue-400">
              SECURITY OPERATIONS
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg">
          <div className="mb-7 flex h-20 w-20 items-center justify-center rounded-3xl border border-blue-500/20 bg-blue-500/10">
            <ShieldCheck size={42} className="text-blue-400" />
          </div>

          <h2 className="text-4xl font-bold leading-tight">
            Intelligent Security.
            <span className="block text-blue-400">
              Powered by AI.
            </span>
          </h2>

          <p className="mt-5 max-w-md leading-7 text-slate-400">
            Detect threats, investigate incidents and protect your
            infrastructure with an intelligent security operations platform.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#253449] bg-[#111c2d]/80 p-4">
              <Activity className="mb-3 text-blue-400" size={21} />
              <p className="text-sm font-semibold">Threat Detection</p>
              <p className="mt-1 text-xs text-slate-500">
                Intelligent monitoring
              </p>
            </div>

            <div className="rounded-xl border border-[#253449] bg-[#111c2d]/80 p-4">
              <LockKeyhole className="mb-3 text-cyan-400" size={21} />
              <p className="text-sm font-semibold">Secure Access</p>
              <p className="mt-1 text-xs text-slate-500">
                Protected environment
              </p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-600">
          © 2026 CyberShield AI. All rights reserved.
        </p>
      </div>

      {/* Right Authentication Form */}
      <div className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">

          <div className="mb-9 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-blue-600 p-2.5">
              <Shield size={23} />
            </div>
            <span className="text-lg font-bold">CyberShield AI</span>
          </div>

          <div className="mb-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[2px] text-blue-400">
              Secure Authentication
            </p>

            <h2 className="text-3xl font-bold tracking-tight">
              {subtitle}
            </h2>

            <p className="mt-3 text-sm text-slate-500">
              Access your security operations workspace.
            </p>
          </div>

          {children}

          <p className="mt-8 text-center text-[11px] text-slate-600">
            Protected by CyberShield AI security infrastructure.
          </p>
        </div>
      </div>
    </div>
  );
}
