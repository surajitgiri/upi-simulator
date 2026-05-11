import { useState } from "react";
import {Link , useNavigate} from "react-router-dom"
import api from "../api/client.js"

export default function Login(){
    const navigate = useNavigate();
    const [form , setForm] = useState({phone:"" , password: ""});
    const [error , setError] = useState("");
    const [loading , setLoading] = useState(false);
    const [showPass , setShowPass] = useState(false);

    const set = (k) => (e) => setForm((f) => ({...f , [k]: e.target.value}));

    const handleSubmit = async(e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const {data} = await api.post("/user/login" , form);
            localStorage.setItem("token" , data.token);
            localStorage.setItem("user", JSON.stringify(data.user));
            navigate("/")
        } catch (error) {
            setError(error.response?.data?.error  || "Login failed. Please try again.")
        } finally {
            setLoading(false);
        }
    }

    return(
         <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4 relative overflow-hidden">

      {/* Background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,229,160,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,229,160,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      {/* Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-emerald-500/5 blur-3xl rounded-full pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-fade-up">

        {/* Logo */}
        <div className="text-center mb-10">
          <div className="text-4xl font-black tracking-tight font-mono">
            <span className="text-emerald-400">UPI</span>
            <span className="text-white font-light">sim</span>
          </div>
          <p className="text-xs text-gray-600 mt-1 tracking-[0.15em] uppercase">
            Payment Simulator
          </p>
        </div>

        {/* Card */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl">

          <div className="mb-7">
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Welcome back
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Sign in to your account
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Phone */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-400 tracking-wide uppercase">
                Phone Number
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm select-none">
                  +91
                </span>
                <input
                  type="tel"
                  placeholder="9876543210"
                  value={form.phone}
                  onChange={set("phone")}
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-400 tracking-wide uppercase">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={set("password")}
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-all pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 text-xs transition-colors"
                >
                  {showPass ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm flex items-center gap-2">
                <span className="text-base">⚠</span>
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-gray-950 font-semibold py-3 rounded-xl text-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/25 flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gray-800" />
            <span className="text-xs text-gray-600">OR</span>
            <div className="flex-1 h-px bg-gray-800" />
          </div>

          {/* Demo credentials */}
          <button
            type="button"
            onClick={() => setForm({ phone: "9000000001", password: "alice123" })}
            className="w-full bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-gray-600 text-gray-300 text-sm py-3 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <span className="text-emerald-400">⚡</span>
            Use demo account (Alice)
          </button>
        </div>

        <p className="text-center mt-6 text-gray-500 text-sm">
          Don't have an account?{" "}
          <Link to="/register" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
            Register
          </Link>
        </p>
      </div>
    </div>
    )
}