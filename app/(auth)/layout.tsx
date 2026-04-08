import { Zap, ShieldCheck, BarChart3, ScanLine } from "lucide-react"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const features = [
    { icon: <ScanLine className="w-4 h-4 text-indigo-400" />,   text: "OCR-powered document extraction" },
    { icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />, text: "Secure & encrypted data storage"    },
    { icon: <BarChart3 className="w-4 h-4 text-violet-400" />,  text: "AI-driven deposit analytics"        },
  ]

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">

      {/* ── Left panel (branding) — hidden on mobile ── */}
      <div className="hidden md:flex md:w-1/2 lg:w-[55%] relative flex-col justify-between p-10 lg:p-14 overflow-hidden bg-slate-950 border-r border-slate-800">

        {/* Background glow blobs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/3 right-1/4 w-72 h-72 bg-violet-500/8 rounded-full blur-3xl" />
        </div>

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-500/15 border border-indigo-500/20 rounded-xl flex items-center justify-center">
            <Zap className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <p className="text-base font-extrabold tracking-tight text-slate-100">ADVIS</p>
            <p className="text-[0.65rem] text-slate-500 leading-none">Deposit Advisor</p>
          </div>
        </div>

        {/* Center copy */}
        <div className="relative z-10 space-y-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-3">
              Enterprise Grade
            </p>
            <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-100 leading-tight mb-4">
              Deposit Advice<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">
                Made Intelligent
              </span>
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed max-w-sm">
              Upload, extract, and analyze deposit advice documents automatically.
              Powered by AI for accurate, fast financial insights.
            </p>
          </div>

          {/* Feature list */}
          <div className="space-y-3">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                  {f.icon}
                </div>
                <p className="text-sm text-slate-400">{f.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom tagline */}
        <div className="relative z-10">
          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} ADVIS · Built for enterprise finance teams
          </p>
        </div>
      </div>

      {/* ── Right panel (form) ── */}
      <div className="flex-1 flex flex-col min-h-screen md:min-h-0">

        {/* Mobile-only top bar */}
        <div className="md:hidden flex items-center gap-2.5 px-5 py-4 border-b border-slate-800">
          <div className="w-7 h-7 bg-indigo-500/15 border border-indigo-500/20 rounded-lg flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <span className="text-sm font-extrabold tracking-tight text-slate-100">ADVIS</span>
        </div>

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center px-5 py-10 sm:px-10">
          <div className="w-full max-w-sm">
            {children}
          </div>
        </div>

      </div>
    </div>
  )
}