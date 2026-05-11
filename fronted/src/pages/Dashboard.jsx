// src/pages/Dashboard.jsx
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import api from "../api/client"

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, accent, icon }) {
  return (
    <div className={`
      relative bg-gray-900 rounded-2xl p-5 border overflow-hidden
      ${accent ? "border-emerald-500/20" : "border-gray-800"}
    `}>
      {accent && (
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-emerald-500/60 via-emerald-400/30 to-transparent" />
      )}
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-semibold text-gray-600 tracking-[0.1em] uppercase">{label}</span>
        {icon && (
          <span className={`text-lg ${accent ? "text-emerald-400" : "text-gray-600"}`}>{icon}</span>
        )}
      </div>
      <div className={`text-2xl font-black tracking-tight font-mono ${accent ? "text-emerald-400" : "text-white"}`}>
        {value}
      </div>
      {sub && <div className="text-xs text-gray-600 mt-1">{sub}</div>}
    </div>
  )
}

// ─── Transaction Row ──────────────────────────────────────────────────────────
function TxnRow({ txn, myUpiIds }) {
  const isDebit  = myUpiIds.includes(txn.senderUpiId)
  const amount   = parseFloat(txn.amount)
  const otherEnd = isDebit ? txn.receiverUpiId : txn.senderUpiId
  const otherName = isDebit ? txn.receiverName : txn.senderName

  const statusStyle = {
    SUCCESS: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    FAILED:  "bg-red-500/10 text-red-400 border-red-500/20",
    PENDING: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  }

  return (
    <div className="flex items-center gap-4 py-3.5 border-b border-gray-800/60 last:border-0 hover:bg-gray-800/20 rounded-xl px-3 -mx-3 transition-colors">

      {/* Icon */}
      <div className={`
        w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
        ${isDebit ? "bg-red-500/10" : "bg-emerald-500/10"}
      `}>
        {isDebit ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-red-400">
            <line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400">
            <line x1="17" y1="7" x2="7" y2="17"/><polyline points="17 17 7 17 7 7"/>
          </svg>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-gray-200 truncate">
          {otherName || otherEnd}
        </div>
        <div className="text-xs text-gray-600 truncate mt-0.5">
          {otherEnd}
          {txn.remarks ? ` · ${txn.remarks}` : ""}
        </div>
      </div>

      {/* Right side */}
      <div className="text-right flex-shrink-0">
        <div className={`text-sm font-bold font-mono ${isDebit ? "text-red-400" : "text-emerald-400"}`}>
          {isDebit ? "-" : "+"}₹{amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
        </div>
        <div className="flex items-center justify-end gap-1.5 mt-1">
          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${statusStyle[txn.status] || statusStyle.PENDING}`}>
            {txn.status}
          </span>
          <span className="text-[10px] text-gray-600">
            {new Date(txn.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
          </span>
        </div>
      </div>
    </div>
  )
}

// ─── Account Card ─────────────────────────────────────────────────────────────
function AccountCard({ acc }) {
  const bankColors = {
    BANK_A: "from-blue-500/10 to-blue-600/5 border-blue-500/20",
    BANK_B: "from-purple-500/10 to-purple-600/5 border-purple-500/20",
    BANK_C: "from-orange-500/10 to-orange-600/5 border-orange-500/20",
  }
  const bankAccent = {
    BANK_A: "text-blue-400",
    BANK_B: "text-purple-400",
    BANK_C: "text-orange-400",
  }

  return (
    <div className={`relative bg-gradient-to-br ${bankColors[acc.bankId] || "from-gray-800/50 to-gray-900 border-gray-700"} border rounded-2xl p-5 overflow-hidden`}>

      {/* Bank name + ID */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-sm font-semibold text-gray-200">{acc.bankName}</div>
          <div className="text-xs text-gray-600 mt-0.5 font-mono">
            ···· ···· {acc.accountNumber?.slice(-4)}
          </div>
        </div>
        <span className={`text-xs font-bold tracking-wider ${bankAccent[acc.bankId] || "text-gray-400"}`}>
          {acc.bankId?.replace("BANK_", "")}
        </span>
      </div>

      {/* Balance */}
      <div>
        <div className="text-xs text-gray-600 mb-1 uppercase tracking-wider">Available Balance</div>
        <div className="text-2xl font-black font-mono text-white tracking-tight">
          ₹{parseFloat(acc.balance).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
        </div>
      </div>

      {/* UPI IDs */}
      {acc.upiIds?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {acc.upiIds.map((u) => (
            <span key={u.id} className={`
              text-[11px] px-2.5 py-1 rounded-lg font-mono
              ${u.isPrimary
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
                : "bg-gray-800/80 text-gray-500 border border-gray-700/50"
              }
            `}>
              {u.upiId} {u.isPrimary && "★"}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Skeleton loader ──────────────────────────────────────────────────────────
function Skeleton({ className }) {
  return (
    <div className={`bg-gray-800/60 rounded-xl animate-pulse ${className}`} />
  )
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}")

  const [accounts, setAccounts]         = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading]           = useState(true)

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return "Good morning"
    if (h < 17) return "Good afternoon"
    return "Good evening"
  }

  useEffect(() => {
    const load = async () => {
      try {
        const [accRes, txnRes] = await Promise.all([
          api.get("/account/getAllBankAccount"),
          api.get("/transaction?limit=6"),
        ])
        // const accRes = await api.get("/account/getAllBankAccount");
        // const txnRes = {};
        console.log(accRes.data);
        
        setAccounts(accRes.data.allAccount || [])
        setTransactions(txnRes.data.transactions || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const totalBalance = accounts.reduce((sum, a) => sum + parseFloat(a.balance || 0), 0)
  const myUpiIds     = accounts.flatMap((a) => a.upiIds?.map((u) => u.upiId) || [])
  const totalSent    = transactions
    .filter((t) => myUpiIds.includes(t.senderUpiId) && t.status === "SUCCESS")
    .reduce((s, t) => s + parseFloat(t.amount), 0)
  const totalReceived = transactions
    .filter((t) => myUpiIds.includes(t.receiverUpiId) && t.status === "SUCCESS")
    .reduce((s, t) => s + parseFloat(t.amount), 0)

  return (
    <div className="space-y-8">

      {/* ── Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-600 uppercase tracking-[0.12em] mb-1">{greeting()}</p>
          <h1 className="text-3xl font-black text-white tracking-tight">
            {user.name?.split(" ")[0] || "User"} 👋
          </h1>
        </div>
        <Link
          to="/send"
          className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-semibold px-4 py-2.5 rounded-xl text-sm transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/25"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
          Send
        </Link>
      </div>

      {/* ── Stat cards ── */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Balance"
            value={`₹${totalBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`}
            sub={`${accounts.length} account${accounts.length !== 1 ? "s" : ""}`}
            accent
            icon="◈"
          />
          <StatCard
            label="UPI IDs"
            value={myUpiIds.length}
            sub="active identities"
            icon="⊕"
          />
          <StatCard
            label="Sent"
            value={`₹${totalSent.toLocaleString("en-IN")}`}
            sub="recent activity"
            icon="↑"
          />
          <StatCard
            label="Received"
            value={`₹${totalReceived.toLocaleString("en-IN")}`}
            sub="recent activity"
            icon="↓"
          />
        </div>
      )}

      {/* ── Accounts ── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-[0.12em]">
            Linked Accounts
          </h2>
          <Link to="/link" className="text-xs text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
            + Add account
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-40" />)}
          </div>
        ) : accounts.length === 0 ? (
          <div className="bg-gray-900 border border-dashed border-gray-700 rounded-2xl p-10 text-center">
            <div className="w-12 h-12 bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600">
                <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>
              </svg>
            </div>
            <p className="text-sm font-semibold text-gray-400 mb-1">No accounts linked</p>
            <p className="text-xs text-gray-600 mb-5">Link a bank account to get started</p>
            <Link
              to="/link"
              className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-semibold px-5 py-2.5 rounded-xl text-sm transition-all"
            >
              Link Bank Account
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {accounts.map((acc) => (
              <AccountCard key={acc.id} acc={acc} />
            ))}
          </div>
        )}
      </div>

      {/* ── Recent transactions ── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-[0.12em]">
            Recent Transactions
          </h2>
          <Link to="/history" className="text-xs text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
            View all →
          </Link>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl px-5 py-2">
          {loading ? (
            <div className="space-y-4 py-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-1/3" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-10 h-10 bg-gray-800 rounded-xl flex items-center justify-center mx-auto mb-3">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600">
                  <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                </svg>
              </div>
              <p className="text-sm text-gray-500 font-medium">No transactions yet</p>
              <p className="text-xs text-gray-600 mt-1">Send money to get started</p>
            </div>
          ) : (
            transactions.map((txn) => (
              <TxnRow key={txn.id} txn={txn} myUpiIds={myUpiIds} />
            ))
          )}
        </div>
      </div>

      {/* ── Quick actions ── */}
      <div>
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-[0.12em] mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { to: "/send",    label: "Send Money",    icon: "↗", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/15" },
            { to: "/history", label: "View History",  icon: "≡", color: "text-blue-400 bg-blue-500/10 border-blue-500/20 hover:bg-blue-500/15" },
            { to: "/link",    label: "Link Bank",     icon: "⊕", color: "text-purple-400 bg-purple-500/10 border-purple-500/20 hover:bg-purple-500/15" },
            { to: "/upiId",    label: "Add UPI ID",    icon: "⊞", color: "text-orange-400 bg-orange-500/10 border-orange-500/20 hover:bg-orange-500/15" },
          ].map(({ to, label, icon, color }) => (
            <Link
              key={label}
              to={to}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border text-center transition-all hover:-translate-y-0.5 ${color}`}
            >
              <span className="text-xl">{icon}</span>
              <span className="text-xs font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}