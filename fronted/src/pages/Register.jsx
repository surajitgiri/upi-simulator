// src/pages/Register.jsx
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import api from "../api/client"

const STEPS = ["Account", "Security", "Done"]

export default function Register() {
  const navigate        = useNavigate()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ name: "", phone: "", password: "", confirm: "" })
  const [error, setError]   = useState("")
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setError("")
  }

  const nextStep = (e) => {
    e.preventDefault()
    setError("")
    if (step === 0) {
      if (!form.name.trim()) return setError("Name is required")
      if (!/^\d{10}$/.test(form.phone)) return setError("Enter a valid 10-digit phone number")
      setStep(1)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    if (form.password.length < 6)        return setError("Password must be at least 6 characters")
    if (form.password !== form.confirm)   return setError("Passwords do not match")
    setLoading(true)
    try {
      await api.post("/user/register", {
        name:     form.name,
        phone:    form.phone,
        password: form.password,
      })
      const { data } = await api.post("/user/login", {
        phone: form.phone, password: form.password,
      })
      localStorage.setItem("token", data.token)
      localStorage.setItem("user",  JSON.stringify(data.user))
      setStep(2)
      setTimeout(() => navigate("/link"), 1800)
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4 relative overflow-hidden">

      {/* Background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,229,160,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,229,160,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-emerald-500/5 blur-3xl rounded-full pointer-events-none" />

      <div className="w-full max-w-md relative z-10">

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

        {/* Step indicators */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`
                w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all
                ${i < step  ? "bg-emerald-500 text-gray-950"
                : i === step ? "bg-emerald-500/15 border-2 border-emerald-500 text-emerald-400"
                :              "bg-gray-800 text-gray-600 border-2 border-gray-700"}
              `}>
                {i < step ? "✓" : i + 1}
              </div>
              <span className={`text-xs font-medium transition-colors ${i === step ? "text-gray-300" : "text-gray-600"}`}>
                {s}
              </span>
              {i < STEPS.length - 1 && (
                <div className={`w-8 h-px mx-1 transition-colors ${i < step ? "bg-emerald-500/50" : "bg-gray-800"}`} />
              )}
            </div>
          ))}
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl">

          {/* Step 0 — Account info */}
          {step === 0 && (
            <>
              <div className="mb-7">
                <h1 className="text-2xl font-bold text-white tracking-tight">Create account</h1>
                <p className="text-gray-500 text-sm mt-1">Start with your basic details</p>
              </div>

              <form onSubmit={nextStep} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-400 tracking-wide uppercase">Full Name</label>
                  <input
                    placeholder="Alice Kumar"
                    value={form.name}
                    onChange={set("name")}
                    required
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-400 tracking-wide uppercase">Phone Number</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm select-none">+91</span>
                    <input
                      type="tel"
                      placeholder="9876543210"
                      value={form.phone}
                      onChange={set("phone")}
                      maxLength={10}
                      required
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                    />
                  </div>
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm flex items-center gap-2">
                    <span>⚠</span>{error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-semibold py-3 rounded-xl text-sm transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/25 mt-2"
                >
                  Continue →
                </button>
              </form>
            </>
          )}

          {/* Step 1 — Password */}
          {step === 1 && (
            <>
              <div className="mb-7">
                <h1 className="text-2xl font-bold text-white tracking-tight">Set password</h1>
                <p className="text-gray-500 text-sm mt-1">
                  Creating account for{" "}
                  <span className="text-emerald-400 font-medium">{form.name}</span>
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-400 tracking-wide uppercase">Password</label>
                  <div className="relative">
                    <input
                      type={showPass ? "text" : "password"}
                      placeholder="Min. 6 characters"
                      value={form.password}
                      onChange={set("password")}
                      required
                      minLength={6}
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 pr-14 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                    />
                    <button type="button" onClick={() => setShowPass(v => !v)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 text-xs transition-colors">
                      {showPass ? "HIDE" : "SHOW"}
                    </button>
                  </div>
                  {/* Strength bar */}
                  {form.password && (
                    <div className="flex gap-1 mt-2">
                      {[1,2,3,4].map((i) => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-all ${
                          form.password.length >= i * 3
                            ? i <= 2 ? "bg-red-500" : i === 3 ? "bg-yellow-500" : "bg-emerald-500"
                            : "bg-gray-700"
                        }`} />
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-400 tracking-wide uppercase">Confirm Password</label>
                  <div className="relative">
                    <input
                      type={showPass ? "text" : "password"}
                      placeholder="Repeat password"
                      value={form.confirm}
                      onChange={set("confirm")}
                      required
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                    />
                    {form.confirm && (
                      <span className={`absolute right-4 top-1/2 -translate-y-1/2 text-sm ${form.password === form.confirm ? "text-emerald-400" : "text-red-400"}`}>
                        {form.password === form.confirm ? "✓" : "✗"}
                      </span>
                    )}
                  </div>
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm flex items-center gap-2">
                    <span>⚠</span>{error}
                  </div>
                )}

                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={() => { setStep(0); setError("") }}
                    className="flex-1 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 font-medium py-3 rounded-xl text-sm transition-all">
                    ← Back
                  </button>
                  <button type="submit" disabled={loading}
                    className="flex-[2] bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-gray-950 font-semibold py-3 rounded-xl text-sm transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/25 flex items-center justify-center gap-2">
                    {loading ? (
                      <>
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                        </svg>
                        Creating...
                      </>
                    ) : "Create Account"}
                  </button>
                </div>
              </form>
            </>
          )}

          {/* Step 2 — Success */}
          {step === 2 && (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 border-2 border-emerald-500 flex items-center justify-center text-2xl mx-auto mb-5">
                ✓
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Account created!</h2>
              <p className="text-gray-500 text-sm mb-1">Welcome, <span className="text-emerald-400">{form.name}</span></p>
              <p className="text-gray-600 text-xs">Redirecting to bank setup...</p>
              <div className="flex justify-center gap-1 mt-5">
                {[0,1,2].map((i) => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}
        </div>

        {step < 2 && (
          <p className="text-center mt-6 text-gray-500 text-sm">
            Already have an account?{" "}
            <Link to="/login" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}