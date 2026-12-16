
import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";

export default function Unauthorized() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080d18] px-5">
      <div className="text-center">
        <ShieldAlert size={55} className="mx-auto text-red-400" />
        <h1 className="mt-5 text-3xl font-bold text-white">
          Access Denied
        </h1>
        <p className="mt-3 text-sm text-slate-400">
          You don't have permission to access this resource.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
