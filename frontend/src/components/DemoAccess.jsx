import { useState } from "react";

import {
  Building2,
  LockKeyhole,
  ShieldCheck,
  ArrowRight,
  Loader2,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react";

import {
  verifyDemoAccess,
  saveDemoPassword,
  getErrorMessage,
} from "../services/api";

export default function DemoAccess({ onAuthenticated }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!password.trim() || loading) return;

    setLoading(true);
    setError("");

    try {
      const result = await verifyDemoAccess(password);

      if (!result.authenticated) {
        throw new Error("Access verification failed.");
      }

      saveDemoPassword(password);
      onAuthenticated();

    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">

      <div className="w-full max-w-md">

        <div className="text-center mb-8">

          <div className="mx-auto w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center shadow-lg mb-5">

            <Building2 className="w-8 h-8 text-white" />

          </div>

          <h1 className="text-3xl font-bold text-slate-900">
            CivilAssist AI
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Engineering Intelligence & Proposal Automation
          </p>

        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-8">

          <div className="flex items-center gap-2 mb-5">

            <ShieldCheck className="w-5 h-5 text-emerald-600" />

            <span className="text-sm font-medium text-emerald-700">
              Protected Demo Environment
            </span>

          </div>

          <h2 className="text-xl font-semibold text-slate-900">
            Welcome to CivilAssist AI
          </h2>

          <p className="text-sm text-slate-500 mt-2 mb-6">
            Enter your demo access password to explore the
            engineering intelligence platform.
          </p>

          <form onSubmit={handleSubmit}>

            <label
              htmlFor="demo-password"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Demo access password
            </label>

            <div className="relative">

              <LockKeyhole className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />

              <input
                id="demo-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                placeholder="Enter your password"
                className="w-full border border-slate-300 rounded-lg pl-11 pr-11 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                required
              />

              <button
                type="button"
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-slate-400"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>

            </div>

            {error && (
              <div className="mt-4 flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">

                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />

                <span>{error}</span>

              </div>
            )}

            <button
              type="submit"
              disabled={loading || !password.trim()}
              className="w-full mt-6 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-lg py-3 font-medium flex items-center justify-center gap-2 transition-colors"
            >

              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Verifying access...
                </>
              ) : (
                <>
                  Access Workspace
                  <ArrowRight className="w-4 h-4" />
                </>
              )}

            </button>

          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center">

            <p className="text-xs text-slate-400">
              Authorized demonstration access only
            </p>

          </div>

        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          CivilAssist AI · Engineering Intelligence Platform
        </p>

      </div>

    </div>
  );
}