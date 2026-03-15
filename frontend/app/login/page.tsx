// app/login/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers";
import { Car, Loader2 } from "lucide-react";

const DEMO_CREDENTIALS = [
  { label: "Admin", email: "admin@taxiflow.com", password: "admin123" },
  { label: "Company", email: "owner@cityrides.com", password: "company123" },
  { label: "Driver", email: "driver@taxiflow.com", password: "driver123" },
];

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e?: React.FormEvent, prefillEmail?: string, prefillPass?: string) => {
    e?.preventDefault();
    const loginEmail = prefillEmail ?? email;
    const loginPass  = prefillPass  ?? password;
    setError("");
    setLoading(true);
    try {
      await login(loginEmail, loginPass);
      // Redirect based on role (fetched inside login → user.role)
      const storedUser = JSON.parse(
        atob((localStorage.getItem("taxiflow_token") ?? "").split(".")[1] || btoa("{}"))
      );
      const role = storedUser?.role;
      if (role === "ADMIN")   router.push("/admin");
      else if (role === "COMPANY") router.push("/company");
      else router.push("/driver");
    } catch {
      setError("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 bg-yellow-400 rounded-xl flex items-center justify-center">
            <Car className="w-6 h-6 text-slate-900" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">TaxiFlow</span>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl p-8 shadow-2xl">
          <h1 className="text-xl font-semibold text-slate-800 mb-1">Welcome back</h1>
          <p className="text-sm text-slate-500 mb-6">Sign in to your account</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Sign in
            </button>
          </form>

          {/* Demo logins */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-xs text-slate-400 mb-3 text-center">Demo accounts</p>
            <div className="flex gap-2">
              {DEMO_CREDENTIALS.map((cred) => (
                <button
                  key={cred.label}
                  onClick={() => handleLogin(undefined, cred.email, cred.password)}
                  className="flex-1 text-xs py-1.5 px-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600 transition-colors"
                >
                  {cred.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
