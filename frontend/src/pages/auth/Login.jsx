
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Mail,
  LockKeyhole,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

import AuthLayout from "../../components/auth/AuthLayout";
import AuthInput from "../../components/auth/AuthInput";
import useAuth from "../../hooks/useAuth";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const user = await login(form);

      toast.success("Welcome back!");

      // Role-based destination.
      const defaultDestination =
        user.role === "admin" ? "/admin" : "/user";

      // Preserve protected destination if available.
      const requestedPath = location.state?.from?.pathname;

      const destination =
        requestedPath &&
        (user.role === "admin"
          ? requestedPath.startsWith("/admin")
          : requestedPath.startsWith("/user"))
          ? requestedPath
          : defaultDestination;

      navigate(destination, { replace: true });
    } catch (err) {
      const detail = err.response?.data?.detail;

      const message =
        typeof detail === "string"
          ? detail
          : "Invalid email or password.";

      setError(message);
      toast.error("Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout subtitle="Welcome back">
      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Email */}
        <AuthInput
          label="Email Address"
          type="email"
          icon={Mail}
          placeholder="you@company.com"
          name="email"
          value={form.email}
          onChange={handleChange}
          autoComplete="username"
          required
        />

        {/* Password */}
        <div>
          <AuthInput
            label="Password"
            type="password"
            icon={LockKeyhole}
            placeholder="Enter your password"
            name="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />

          <div className="mt-2 flex justify-end">
            <span className="text-xs text-slate-500">
              Contact your administrator if you need a password reset.
            </span>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-400"
          >
            {error}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || !form.email || !form.password}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              <ShieldCheck size={17} />
              Sign In Securely
            </>
          )}
        </button>

        {/* Divider */}
        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#253449]" />
          </div>

          <div className="relative flex justify-center">
            <span className="bg-[#080d18] px-3 text-[10px] text-slate-600">
              CYBERSHIELD AI SECURITY
            </span>
          </div>
        </div>

        {/* Register */}
        <p className="text-center text-xs text-slate-500">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-blue-400 hover:text-blue-300"
          >
            Create account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
