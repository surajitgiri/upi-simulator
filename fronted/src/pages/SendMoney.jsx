// src/pages/SendMoney.jsx
import { useState, useEffect } from "react"
import api from "../api/client"

const STEPS = ["Details", "Confirm", "Done"]

export default function SendMoney() {
  const [step, setStep]     = useState(0)
  const [upiIds, setUpiIds] = useState([])

  const [form, setForm] = useState({
    senderUpiId:  "",
    receiverUpiId: "",
    amount:       "",
    mpin:         "",
    remarks:      "",
  })

  const [receiverName,  setReceiverName]  = useState("")
  const [verifyLoading, setVerifyLoading] = useState(false)
  const [payLoading,    setPayLoading]    = useState(false)
  const [error,         setError]         = useState("")
  const [result,        setResult]        = useState(null)

  // Load user's UPI IDs for sender dropdown
  useEffect(() => {
    api.get("/account/getAllUpiId")
      .then((r) => {
        console.log(r.data);
        
        const ids = r.data.allUpiIds || []
        console.log(ids);
        
        setUpiIds(ids)
        const primary = ids.find((u) => u.isPrimary)
        if (primary) setForm((f) => ({ ...f, senderUpiId: primary.upiId }))
      })
      .catch(() => {})
  }, [])

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  // ── Step 0: Verify receiver ──────────────────────────────────────────────
  const handleVerify = async () => {
    if (!form.receiverUpiId.includes("@")) {
      return setError("Enter a valid UPI ID (e.g. bob@mockbankB)")
    }
    setError("")
    setReceiverName("")
    setVerifyLoading(true)
    try {
      const { data } = await api.get(`/payment/check/${form.receiverUpiId}`)
      setReceiverName(data.name)
    } catch (err) {
      setError(err.response?.data?.error || "UPI ID not found")
    } finally {
      setVerifyLoading(false)
    }
  }

  const handleGoConfirm = (e) => {
    e.preventDefault()
    setError("")
    if (!form.senderUpiId)               return setError("Select your UPI ID")
    if (!receiverName)                   return setError("Please verify receiver UPI ID first")
    if (!form.amount || parseFloat(form.amount) <= 0)
                                         return setError("Enter a valid amount")
    if (parseFloat(form.amount) > 100000) return setError("Amount cannot exceed ₹1,00,000")
    if (form.senderUpiId === form.receiverUpiId)
                                         return setError("Cannot send to your own UPI ID")
    setStep(1)
  }

  // ── Step 1: Pay ───────────────────────────────────────────────────────────
  const handlePay = async (e) => {
    e.preventDefault()
    setError("")
    setPayLoading(true)
    try {
      const { data } = await api.post("/payment/sendMoney", {
        senderUpiId:   form.senderUpiId,
        receiverUpiId: form.receiverUpiId,
        amount:        parseFloat(form.amount),
        mpin:          form.mpin,
        remarks:       form.remarks,
      })
      setResult(data.transaction)
      setStep(2)
    } catch (err) {
      setError(err.response?.data?.error || "Payment failed. Please try again.")
    } finally {
      setPayLoading(false)
    }
  }

  const reset = () => {
    setStep(0)
    setForm((f) => ({ ...f, receiverUpiId: "", amount: "", mpin: "", remarks: "" }))
    setReceiverName("")
    setResult(null)
    setError("")
  }

  // ── Step indicator ────────────────────────────────────────────────────────
  const StepBar = () => (
    <div className="flex items-center gap-2 mb-8">
      {STEPS.map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all
            ${i < step  ? "bg-emerald-500 text-white"
            : i === step ? "border-2 border-emerald-500 text-emerald-500 bg-emerald-500/10"
            :              "border-2 border-gray-700 text-gray-600 bg-gray-800"}`}>
            {i < step ? "✓" : i + 1}
          </div>
          <span className={`text-xs font-medium ${i === step ? "text-gray-200" : "text-gray-600"}`}>
            {s}
          </span>
          {i < STEPS.length - 1 && (
            <div className={`w-8 h-px ${i < step ? "bg-emerald-500/50" : "bg-gray-700"}`} />
          )}
        </div>
      ))}
    </div>
  )

  // ── Error box ─────────────────────────────────────────────────────────────
  const ErrorBox = () => error ? (
    <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      {error}
    </div>
  ) : null

  return (
    <div className="max-w-md mx-auto">

      {/* Header */}
      <div className="mb-8">
        <p className="text-xs text-gray-600 uppercase tracking-widest mb-1">Payments</p>
        <h1 className="text-3xl font-black text-white tracking-tight">Send Money</h1>
      </div>

      <StepBar />

      {/* ── STEP 0: Enter Details ── */}
      {step === 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-7">

          {/* Sender UPI ID */}
          <div className="mb-5">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2">
              Your UPI ID
            </label>
            <select
              name="senderUpiId"
              value={form.senderUpiId}
              onChange={onChange}
              className="w-full bg-gray-800 border border-gray-700 text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/40 transition-all"
            >
              <option value="">Select your UPI ID</option>
              {upiIds.map((u) => (
                <option key={u.id} value={u.upiId}>
                  {u.upiId}{u.isPrimary ? " ★" : ""}
                </option>
              ))}
            </select>
            {upiIds.length === 0 && (
              <p className="text-xs text-red-400 mt-1.5">
                No UPI IDs found — link a bank first
              </p>
            )}
          </div>

          {/* Receiver UPI ID + Verify */}
          <div className="mb-5">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2">
              Receiver UPI ID
            </label>
            <div className="flex gap-2">
              <input
                name="receiverUpiId"
                value={form.receiverUpiId}
                onChange={(e) => {
                  onChange(e)
                  setReceiverName("")
                  setError("")
                }}
                onBlur={handleVerify}
                placeholder="e.g. bob@mockbankB"
                className="flex-1 bg-gray-800 border border-gray-700 text-white text-sm rounded-xl px-4 py-3 outline-none placeholder-gray-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/40 transition-all"
              />
              <button
                type="button"
                onClick={handleVerify}
                disabled={verifyLoading || !form.receiverUpiId}
                className="flex items-center gap-1.5 px-4 py-3 rounded-xl text-sm font-medium bg-gray-800 border border-gray-700 text-gray-300 hover:border-emerald-500/50 hover:text-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                {verifyLoading ? (
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                ) : "Verify"}
              </button>
            </div>

            {/* Verified badge */}
            {receiverName && (
              <div className="flex items-center gap-2 mt-2.5 px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                </div>
                <span className="text-sm text-emerald-400 font-medium">{receiverName}</span>
              </div>
            )}
          </div>

          {/* Amount */}
          <div className="mb-5">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2">
              Amount (₹)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-lg font-semibold select-none">₹</span>
              <input
                name="amount"
                type="number"
                value={form.amount}
                onChange={onChange}
                placeholder="0.00"
                min="1"
                max="100000"
                step="0.01"
                className="w-full bg-gray-800 border border-gray-700 text-white text-2xl font-bold rounded-xl pl-9 pr-4 py-3 outline-none placeholder-gray-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/40 transition-all font-mono"
              />
            </div>
            {form.amount && (
              <p className="text-xs text-gray-600 mt-1.5">
                ₹{parseFloat(form.amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </p>
            )}
          </div>

          {/* Remarks */}
          <div className="mb-6">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2">
              Remarks <span className="text-gray-700 normal-case tracking-normal">(optional)</span>
            </label>
            <input
              name="remarks"
              value={form.remarks}
              onChange={onChange}
              placeholder="Dinner, rent, coffee..."
              className="w-full bg-gray-800 border border-gray-700 text-white text-sm rounded-xl px-4 py-3 outline-none placeholder-gray-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/40 transition-all"
            />
          </div>

          <ErrorBox />

          <button
            type="button"
            onClick={handleGoConfirm}
            className="w-full mt-4 bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold py-3.5 rounded-xl text-sm transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/25"
          >
            Continue →
          </button>
        </div>
      )}

      {/* ── STEP 1: Confirm + MPIN ── */}
      {step === 1 && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-7">

          {/* Summary card */}
          <div className="bg-gray-800/60 border border-gray-700/50 rounded-xl p-6 text-center mb-6">
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">You are sending</p>
            <p className="text-5xl font-black text-emerald-400 font-mono tracking-tight mb-3">
              ₹{parseFloat(form.amount).toLocaleString("en-IN")}
            </p>
            <p className="text-sm text-gray-400">
              to{" "}
              <span className="font-semibold text-white">{receiverName}</span>
            </p>
            <p className="text-xs text-gray-600 mt-1 font-mono">{form.receiverUpiId}</p>
            {form.remarks && (
              <p className="text-xs text-gray-500 mt-2 italic">"{form.remarks}"</p>
            )}
          </div>

          {/* Route info */}
          <div className="flex items-center justify-between text-xs text-gray-600 mb-6 px-1">
            <div className="text-center">
              <p className="text-gray-500 font-medium mb-0.5">From</p>
              <p className="font-mono text-gray-400">{form.senderUpiId}</p>
            </div>
            <div className="flex-1 mx-3 h-px bg-gradient-to-r from-gray-700 via-emerald-500/40 to-gray-700" />
            <div className="text-center">
              <p className="text-gray-500 font-medium mb-0.5">To</p>
              <p className="font-mono text-gray-400">{form.receiverUpiId}</p>
            </div>
          </div>

          {/* MPIN */}
          <form onSubmit={handlePay}>
            <div className="mb-5">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2">
                Enter MPIN to authorize
              </label>
              <input
                name="mpin"
                type="password"
                value={form.mpin}
                onChange={onChange}
                placeholder="••••"
                maxLength={6}
                autoFocus
                required
                className="w-full bg-gray-800 border border-gray-700 text-white text-3xl text-center tracking-[0.5em] rounded-xl px-4 py-3 outline-none placeholder-gray-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/40 transition-all font-mono"
              />
              <p className="text-xs text-gray-600 mt-1.5 text-center">
                Max 3 wrong attempts before 5-minute lockout
              </p>
            </div>

            <ErrorBox />

            <div className="flex gap-3 mt-5">
              <button
                type="button"
                onClick={() => { setStep(0); setError(""); setForm((f) => ({ ...f, mpin: "" })) }}
                className="flex-1 py-3 rounded-xl text-sm font-medium bg-gray-800 border border-gray-700 text-gray-400 hover:text-gray-200 hover:bg-gray-700 transition-all"
              >
                ← Back
              </button>
              <button
                type="submit"
                disabled={payLoading || !form.mpin}
                className="flex-[2] py-3 rounded-xl text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-gray-950 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/25 flex items-center justify-center gap-2"
              >
                {payLoading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                    Processing...
                  </>
                ) : "Pay Now 🔒"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── STEP 2: Success ── */}
      {step === 2 && result && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center">

          {/* Success icon */}
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 border-2 border-emerald-500 flex items-center justify-center mx-auto mb-5">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>

          <h2 className="text-2xl font-black text-white mb-1">Payment Sent!</h2>
          <p className="text-gray-500 text-sm mb-7">
            ₹{parseFloat(result.amount).toLocaleString("en-IN")} sent to{" "}
            <span className="text-emerald-400 font-semibold">{result.receiverName}</span>
          </p>

          {/* Receipt */}
          <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-5 text-left space-y-3 mb-7">
            {[
              ["Ref ID",   result.refId],
              ["Status",   result.status],
              ["From",     result.senderUpiId],
              ["To",       result.receiverUpiId],
              ["Amount",   `₹${parseFloat(result.amount).toLocaleString("en-IN")}`],
              ["Remarks",  result.remarks || "—"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between items-center text-sm">
                <span className="text-gray-500">{k}</span>
                <span className={`font-mono font-medium ${k === "Status" ? "text-emerald-400" : "text-gray-200"}`}>
                  {v}
                </span>
              </div>
            ))}
          </div>

          <button
            onClick={reset}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold py-3.5 rounded-xl text-sm transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/25"
          >
            Send Another Payment
          </button>
        </div>
      )}
    </div>
  )
}