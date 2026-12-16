
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  LockKeyhole,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";

import AuthLayout from "../../components/auth/AuthLayout";
import AuthInput from "../../components/auth/AuthInput";
import useAuth from "../../hooks/useAuth";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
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
    setError("");

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();

    if (!name || !email || !form.password) {
      setError("Please complete all required fields.");
      return;
    }

    if (name.length > 120) {
      setError("Name must not exceed 120 characters.");
      return;
    }

    if (form.password.length < 12) {
      setError("Password must contain at least 12 characters.");
      return;
    }

    if (form.password.length > 128) {
      setError("Password must not exceed 128 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await register({
        name,
        email,
        password: form.password,
      });

      toast.success("Account created successfully. Please sign in.");

      navigate("/login", { replace: true });
    } catch (err) {
      const detail = err.response?.data?.detail;

      let message = "Registration failed. Please try again.";

      if (typeof detail === "string") {
        message = detail;
      } else if (Array.isArray(detail)) {
        message = detail
          .map((item) => item.msg)
          .filter(Boolean)
          .join(", ");
      }

      setError(message);
      toast.error("Could not create account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout subtitle="Create your account">
      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Full Name */}
        <AuthInput
          label="Full Name"
          name="name"
          type="text"
          icon={User}
          placeholder="Your full name"
          value={form.name}
          onChange={handleChange}
          autoComplete="name"
          required
        />

        {/* Email */}
        <AuthInput
          label="Email Address"
          name="email"
          type="email"
          icon={Mail}
          placeholder="you@company.com"
          value={form.email}
          onChange={handleChange}
          autoComplete="email"
          required
        />

        {/* Password */}
        <AuthInput
          label="Password"
          name="password"
          type="password"
          icon={LockKeyhole}
          placeholder="Minimum 12 characters"
          value={form.password}
          onChange={handleChange}
          autoComplete="new-password"
          required
        />

        {/* Confirm Password */}
        <AuthInput
          label="Confirm Password"
          name="confirmPassword"
          type="password"
          icon={LockKeyhole}
          placeholder="Confirm your password"
          value={form.confirmPassword}
          onChange={handleChange}
          autoComplete="new-password"
          required
        />

        <p className="text-[11px] leading-5 text-slate-500">
          Use a strong password with uppercase and lowercase letters,
          numbers, and symbols.
        </p>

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
          disabled={loading}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              <ShieldCheck size={17} />
              Create Secure Account
            </>
          )}
        </button>

        {/* Login Link */}
        <p className="pt-2 text-center text-xs text-slate-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-blue-400 hover:text-blue-300"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
