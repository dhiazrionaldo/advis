"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  TrendingUp,
  Upload,
  FileText,
  Building2,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Clock,
  Wallet,
  Activity,
  Percent,
} from "lucide-react"

interface DashboardData {
  totalDeposits: number
  totalAmount: number
  averageInterestRate: number
  totalBanks: number
  expiringCount: number
}

interface BankBreakdown {
  bank_name: string
  count: number
  totalAmount: number
  percentage: number
  averageInterestRate: number
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [banks, setBanks] = useState<BankBreakdown[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const token = localStorage.getItem("auth_token")
        if (!token) {
          setError("Not authenticated. Please login again.")
          setIsLoading(false)
          return
        }

        const headers = { Authorization: `Bearer ${token}` }

        const [dashRes] = await Promise.all([
          fetch("/api/deposits/dashboard", { headers }),
        ])

        const [dashResult] = await Promise.all([
          dashRes.json(),
        ])

        if (!dashRes.ok) {
          setError(dashResult.error || "Failed to fetch dashboard data")
          return
        }

        setData(dashResult.data)
        console.log(dashResult.data)
        setBanks(dashResult.bankTotal || [])
      } catch (err) {
        setError("An error occurred while fetching data")
        console.error("Dashboard error:", err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchAll()
  }, [])

  const formatAmount = (amount: number) => {
    if (amount >= 1_000_000_000) return `Rp ${(amount / 1_000_000_000).toFixed(1)}B`
    if (amount >= 1_000_000) return `Rp ${(amount / 1_000_000).toFixed(1)}M`
    return `Rp ${amount.toLocaleString("id-ID")}`
  }

  if (isLoading) {
    return (
      <div className="w-full min-w-0 px-3 sm:px-6 py-6">
        <div className="flex items-center justify-center py-24 text-muted-foreground text-sm gap-2">
          <span className="w-4 h-4 border-2 border-muted border-t-foreground rounded-full animate-spin" />
          Loading dashboard…
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="w-full min-w-0 px-3 sm:px-6 py-6">
        <div className="bg-red-500/5 border border-red-500/20 rounded-xl px-4 py-3 flex items-center gap-3 text-red-400 text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      </div>
    )
  }

  const stats = [
    {
      label: "Total Deposits",
      value: String(data?.totalDeposits ?? 0),
      icon: <BarChart3 className="w-4 h-4 text-blue-400" />,
      iconBg: "bg-blue-500/10",
      sub: "documents processed",
    },
    {
      label: "Total Amount",
      value: formatAmount(data?.totalAmount ?? 0),
      icon: <Wallet className="w-4 h-4 text-emerald-400" />,
      iconBg: "bg-emerald-500/10",
      sub: "across all deposits",
    },
    {
      label: "Avg Interest Rate",
      value: `${(data?.averageInterestRate ?? 0).toFixed(2)}%`,
      icon: <TrendingUp className="w-4 h-4 text-indigo-400" />,
      iconBg: "bg-indigo-500/10",
      sub: "portfolio average",
    },
    {
      label: "Banks",
      value: String(data?.totalBanks ?? 0),
      icon: <Building2 className="w-4 h-4 text-violet-400" />,
      iconBg: "bg-violet-500/10",
      sub: "institutions tracked",
    },
  ]

  // Bar color cycle for banks
  const barColors = [
    "bg-indigo-500",
    "bg-emerald-500",
    "bg-violet-500",
    "bg-blue-500",
    "bg-amber-500",
    "bg-rose-500",
  ]

  return (
    <div className="w-full min-w-0 px-3 sm:px-6 py-6 space-y-6">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">
            Overview
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-100 leading-tight">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Upload and analyze your deposit advice documents with AI
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <Link href="/upload">
            <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(99,102,241,0.3)]">
              <Upload className="w-4 h-4" />
              Upload Document
            </button>
          </Link>
          <Link href="/reports">
            <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-900 hover:border-slate-700 hover:bg-slate-800 text-slate-300 text-sm font-medium transition-all">
              <FileText className="w-4 h-4" />
              View Reports
            </button>
          </Link>
        </div>
      </div>

      {/* ── Stats grid ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 hover:border-slate-700 transition-colors group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`${s.iconBg} w-9 h-9 rounded-xl flex items-center justify-center shrink-0`}>
                {s.icon}
              </div>
              <Activity className="w-3.5 h-3.5 text-slate-700 group-hover:text-slate-600 transition-colors" />
            </div>
            <p className="text-[0.65rem] font-semibold uppercase tracking-widest text-slate-500 mb-1">
              {s.label}
            </p>
            <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-100 leading-none mb-1">
              {s.value}
            </p>
            <p className="text-xs text-slate-600">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* ── Middle row: Bank breakdown + Expiring ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Bank breakdown — spans 2 cols */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-violet-500/10 rounded-lg flex items-center justify-center">
                <Building2 className="w-3.5 h-3.5 text-violet-400" />
              </div>
              <p className="text-sm font-semibold text-slate-200">Bank Breakdown</p>
            </div>
            <p className="text-xs text-slate-500">{banks.length} banks</p>
          </div>

          {banks.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-slate-600 text-sm">
              No data available
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {banks.map((bank, i) => (
                <div key={bank.bank_name} className="px-5 py-3.5 hover:bg-slate-800/40 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    {/* Bank name + count */}
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${barColors[i % barColors.length]}`} />
                      <p className="text-sm font-semibold text-slate-200 truncate">
                        {bank.bank_name}
                      </p>
                      <span className="text-xs text-slate-600 shrink-0">
                        {bank.count} {bank.count === 1 ? "deposit" : "deposits"}
                      </span>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-4 shrink-0 ml-4">
                      <div className="text-right hidden sm:block">
                        <p className="text-xs text-slate-500 flex items-center gap-1 justify-end">
                          <Percent className="w-3 h-3" /> Avg Rate
                        </p>
                        <p className="text-sm font-semibold text-indigo-400">
                          {(bank.averageInterestRate ?? 0).toFixed(2)}%
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">Total Amount</p>
                        <p className="text-sm font-semibold text-slate-100 tabular-nums">
                          {formatAmount(bank.totalAmount)}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-slate-500 w-8 text-right tabular-nums">
                        {bank.percentage}%
                      </span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColors[i % barColors.length]}`}
                      style={{ width: `${bank.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Expiring soon + Quick actions stacked */}
        <div className="flex flex-col gap-4">

          {/* Expiring soon */}
          <div className={`rounded-2xl border p-5 flex flex-col gap-4 transition-colors ${
            (data?.expiringCount ?? 0) > 0
              ? "bg-amber-500/5 border-amber-500/20 hover:border-amber-500/30"
              : "bg-slate-900 border-slate-800 hover:border-slate-700"
          }`}>
            <div className="flex items-center justify-between">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                (data?.expiringCount ?? 0) > 0 ? "bg-amber-500/15" : "bg-slate-800"
              }`}>
                <Clock className={`w-4 h-4 ${
                  (data?.expiringCount ?? 0) > 0 ? "text-amber-400" : "text-slate-500"
                }`} />
              </div>
              {(data?.expiringCount ?? 0) > 0 && (
                <span className="text-xs font-semibold bg-amber-500/15 text-amber-400 px-2 py-0.5 rounded-full">
                  Action needed
                </span>
              )}
            </div>
            <div>
              <p className="text-[0.65rem] font-semibold uppercase tracking-widest text-slate-500 mb-1">
                Expiring Soon
              </p>
              <p className={`text-3xl font-extrabold tracking-tight leading-none mb-1 ${
                (data?.expiringCount ?? 0) > 0 ? "text-amber-400" : "text-slate-100"
              }`}>
                {data?.expiringCount ?? 0}
              </p>
              <p className="text-xs text-slate-600">deposits within 30 days</p>
            </div>
            {(data?.expiringCount ?? 0) > 0 && (
              <Link
                href="/reports"
                className="flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors mt-auto"
              >
                Review deposits
                <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>

          {/* Quick actions */}
          <div className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors">
            <p className="text-[0.65rem] font-semibold uppercase tracking-widest text-slate-500 mb-3">
              Quick Actions
            </p>
            <div className="flex flex-col gap-2.5">
              <Link href="/upload" className="group">
                <div className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-800 bg-slate-950 hover:border-indigo-500/40 hover:bg-indigo-500/5 transition-all">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center shrink-0 group-hover:bg-indigo-500/20 transition-colors">
                    <Upload className="w-3.5 h-3.5 text-indigo-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors">
                      Upload Document
                    </p>
                    <p className="text-xs text-slate-500">PDF, PNG or JPG</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 shrink-0 transition-colors" />
                </div>
              </Link>

              <Link href="/reports" className="group">
                <div className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-800 bg-slate-950 hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-all">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0 group-hover:bg-emerald-500/20 transition-colors">
                    <FileText className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors">
                      View Reports
                    </p>
                    <p className="text-xs text-slate-500">
                      {data?.totalDeposits ?? 0} records
                    </p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-emerald-400 shrink-0 transition-colors" />
                </div>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

// "use client"

// import { useState, useEffect } from "react"
// import Link from "next/link"
// import {
//   TrendingUp,
//   Upload,
//   FileText,
//   Building2,
//   AlertTriangle,
//   ArrowRight,
//   BarChart3,
//   Clock,
//   Wallet,
//   Activity,
// } from "lucide-react"

// interface DashboardData {
//   totalDeposits: number
//   totalAmount: number
//   averageInterestRate: number
//   totalBanks: number
//   expiringCount: number
// }

// export default function DashboardPage() {
//   const [data, setData] = useState<DashboardData | null>(null)
//   const [isLoading, setIsLoading] = useState(true)
//   const [error, setError] = useState("")

//   useEffect(() => {
//     const fetchDashboardData = async () => {
//       try {
//         const token = localStorage.getItem("auth_token")
//         if (!token) {
//           setError("Not authenticated. Please login again.")
//           setIsLoading(false)
//           return
//         }
//         const response = await fetch("/api/deposits/dashboard", {
//           headers: { Authorization: `Bearer ${token}` },
//         })
//         const result = await response.json()
//         if (!response.ok) {
//           setError(result.error || "Failed to fetch dashboard data")
//           return
//         }
//         setData(result.data)
//       } catch (err) {
//         setError("An error occurred while fetching data")
//         console.error("Dashboard error:", err)
//       } finally {
//         setIsLoading(false)
//       }
//     }
//     fetchDashboardData()
//   }, [])

//   const formatAmount = (amount: number) => {
//     if (amount >= 1_000_000_000) return `Rp ${(amount / 1_000_000_000).toFixed(1)}B`
//     if (amount >= 1_000_000) return `Rp ${(amount / 1_000_000).toFixed(1)}M`
//     return `Rp ${amount.toLocaleString("id-ID")}`
//   }

//   if (isLoading) {
//     return (
//       <div className="w-full min-w-0 px-3 sm:px-6 py-6">
//         <div className="flex items-center justify-center py-24 text-muted-foreground text-sm gap-2">
//           <span className="w-4 h-4 border-2 border-muted border-t-foreground rounded-full animate-spin" />
//           Loading dashboard…
//         </div>
//       </div>
//     )
//   }

//   if (error) {
//     return (
//       <div className="w-full min-w-0 px-3 sm:px-6 py-6">
//         <div className="bg-red-500/5 border border-red-500/20 rounded-xl px-4 py-3 flex items-center gap-3 text-red-400 text-sm">
//           <AlertTriangle className="w-4 h-4 shrink-0" />
//           {error}
//         </div>
//       </div>
//     )
//   }

//   const stats = [
//     {
//       label: "Total Deposits",
//       value: String(data?.totalDeposits ?? 0),
//       icon: <BarChart3 className="w-4 h-4 text-blue-400" />,
//       iconBg: "bg-blue-500/10",
//       trend: null,
//       sub: "documents processed",
//     },
//     {
//       label: "Total Amount",
//       value: formatAmount(data?.totalAmount ?? 0),
//       icon: <Wallet className="w-4 h-4 text-emerald-400" />,
//       iconBg: "bg-emerald-500/10",
//       trend: null,
//       sub: "across all deposits",
//     },
//     {
//       label: "Avg Interest Rate",
//       value: `${(data?.averageInterestRate ?? 0).toFixed(2)}%`,
//       icon: <TrendingUp className="w-4 h-4 text-indigo-400" />,
//       iconBg: "bg-indigo-500/10",
//       trend: null,
//       sub: "portfolio average",
//     },
//     {
//       label: "Banks",
//       value: String(data?.totalBanks ?? 0),
//       icon: <Building2 className="w-4 h-4 text-violet-400" />,
//       iconBg: "bg-violet-500/10",
//       trend: null,
//       sub: "institutions tracked",
//     },
//   ]

//   return (
//     <div className="w-full min-w-0 px-3 sm:px-6 py-6 space-y-6">

//       {/* ── Header ── */}
//       <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
//         <div>
//           <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">
//             Overview
//           </p>
//           <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-100 leading-tight">
//             Dashboard
//           </h1>
//           <p className="text-sm text-slate-500 mt-1">
//             Upload and analyze your deposit advice documents with AI
//           </p>
//         </div>
//         <div className="flex gap-2 shrink-0">
//           <Link href="/upload">
//             <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(99,102,241,0.3)]">
//               <Upload className="w-4 h-4" />
//               Upload Document
//             </button>
//           </Link>
//           <Link href="/reports">
//             <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-900 hover:border-slate-700 hover:bg-slate-800 text-slate-300 text-sm font-medium transition-all">
//               <FileText className="w-4 h-4" />
//               View Reports
//             </button>
//           </Link>
//         </div>
//       </div>

//       {/* ── Stats grid ── */}
//       <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
//         {stats.map((s) => (
//           <div
//             key={s.label}
//             className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 hover:border-slate-700 transition-colors group"
//           >
//             <div className="flex items-start justify-between mb-4">
//               <div className={`${s.iconBg} w-9 h-9 rounded-xl flex items-center justify-center shrink-0`}>
//                 {s.icon}
//               </div>
//               <Activity className="w-3.5 h-3.5 text-slate-700 group-hover:text-slate-600 transition-colors" />
//             </div>
//             <p className="text-[0.65rem] font-semibold uppercase tracking-widest text-slate-500 mb-1">
//               {s.label}
//             </p>
//             <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-100 leading-none mb-1">
//               {s.value}
//             </p>
//             <p className="text-xs text-slate-600">{s.sub}</p>
//           </div>
//         ))}
//       </div>

//       {/* ── Bottom row ── */}
//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

//         {/* Expiring soon alert */}
//         <div className={`rounded-2xl border p-5 flex flex-col gap-4 transition-colors ${
//           (data?.expiringCount ?? 0) > 0
//             ? "bg-amber-500/5 border-amber-500/20 hover:border-amber-500/30"
//             : "bg-slate-900 border-slate-800 hover:border-slate-700"
//         }`}>
//           <div className="flex items-center justify-between">
//             <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
//               (data?.expiringCount ?? 0) > 0 ? "bg-amber-500/15" : "bg-slate-800"
//             }`}>
//               <Clock className={`w-4 h-4 ${
//                 (data?.expiringCount ?? 0) > 0 ? "text-amber-400" : "text-slate-500"
//               }`} />
//             </div>
//             {(data?.expiringCount ?? 0) > 0 && (
//               <span className="text-xs font-semibold bg-amber-500/15 text-amber-400 px-2 py-0.5 rounded-full">
//                 Action needed
//               </span>
//             )}
//           </div>
//           <div>
//             <p className="text-[0.65rem] font-semibold uppercase tracking-widest text-slate-500 mb-1">
//               Expiring Soon
//             </p>
//             <p className={`text-3xl font-extrabold tracking-tight leading-none mb-1 ${
//               (data?.expiringCount ?? 0) > 0 ? "text-amber-400" : "text-slate-100"
//             }`}>
//               {data?.expiringCount ?? 0}
//             </p>
//             <p className="text-xs text-slate-600">deposits within 30 days</p>
//           </div>
//           {(data?.expiringCount ?? 0) > 0 && (
//             <Link
//               href="/reports"
//               className="flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors mt-auto"
//             >
//               Review deposits
//               <ArrowRight className="w-3 h-3" />
//             </Link>
//           )}
//         </div>

//         {/* Quick actions */}
//         <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors">
//           <p className="text-[0.65rem] font-semibold uppercase tracking-widest text-slate-500 mb-4">
//             Quick Actions
//           </p>
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

//             <Link href="/upload" className="group">
//               <div className="flex items-center gap-3 p-4 rounded-xl border border-slate-800 bg-slate-950 hover:border-indigo-500/40 hover:bg-indigo-500/5 transition-all">
//                 <div className="w-9 h-9 rounded-lg bg-indigo-500/10 flex items-center justify-center shrink-0 group-hover:bg-indigo-500/20 transition-colors">
//                   <Upload className="w-4 h-4 text-indigo-400" />
//                 </div>
//                 <div className="min-w-0">
//                   <p className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors">
//                     Upload Document
//                   </p>
//                   <p className="text-xs text-slate-500 truncate">PDF, PNG or JPG</p>
//                 </div>
//                 <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 ml-auto shrink-0 transition-colors" />
//               </div>
//             </Link>

//             <Link href="/reports" className="group">
//               <div className="flex items-center gap-3 p-4 rounded-xl border border-slate-800 bg-slate-950 hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-all">
//                 <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0 group-hover:bg-emerald-500/20 transition-colors">
//                   <FileText className="w-4 h-4 text-emerald-400" />
//                 </div>
//                 <div className="min-w-0">
//                   <p className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors">
//                     View Reports
//                   </p>
//                   <p className="text-xs text-slate-500 truncate">
//                     {data?.totalDeposits ?? 0} records
//                   </p>
//                 </div>
//                 <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-emerald-400 ml-auto shrink-0 transition-colors" />
//               </div>
//             </Link>

//           </div>
//         </div>

//       </div>
//     </div>
//   )
// }