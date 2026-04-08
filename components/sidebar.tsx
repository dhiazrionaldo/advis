"use client"

import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { useState } from "react"
import { LayoutDashboard, Upload, FileText, LogOut, Zap, Menu, X } from "lucide-react"
import { Button } from "./ui/button"

export function Sidebar() {
  const router = useRouter()
  const pathname = usePathname()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const isActive = (path: string) => pathname === path

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" })
      if (response.ok) router.push("/login")
    } catch (error) {
      console.error("Logout failed:", error)
    } finally {
      setIsLoggingOut(false)
    }
  }

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/upload",    label: "Upload",    icon: Upload },
    { href: "/reports",   label: "Reports",   icon: FileText },
  ]

  const NavContent = () => (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 rounded-lg bg-accent/10 border border-accent/20">
          <Zap className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">ADVIS</h1>
          <p className="text-xs text-muted-foreground">Deposit Advisor</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block"
            >
              <button
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  active
                    ? "bg-accent/10 text-accent border border-accent/20 shadow-lg shadow-accent/5"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
                {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-accent" />}
              </button>
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <Button
        onClick={handleLogout}
        disabled={isLoggingOut}
        variant="outline"
        className="w-full justify-start gap-3 border-destructive/20 hover:bg-destructive/10 hover:text-destructive"
      >
        <LogOut className="w-5 h-5" />
        {isLoggingOut ? "Logging out..." : "Logout"}
      </Button>
    </>
  )

  return (
    <>
      {/* ── Desktop sidebar (hidden on mobile) ── */}
      <aside className="hidden md:flex fixed left-0 top-0 w-56 h-screen bg-gradient-to-b from-background via-background to-background border-r border-border flex-col p-5 z-30">
        <NavContent />
      </aside>

      {/* ── Mobile top bar ── */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 h-14 bg-background border-b border-border">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-accent/10 border border-accent/20">
            <Zap className="w-4 h-4 text-accent" />
          </div>
          <span className="font-bold tracking-tight text-sm">ADVIS</span>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* ── Mobile drawer overlay ── */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Mobile drawer panel ── */}
      <div className={`md:hidden fixed top-0 left-0 h-screen w-64 z-50 bg-background border-r border-border flex flex-col p-5 transition-transform duration-300 ease-in-out ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        <button
          onClick={() => setMobileOpen(false)}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
        <NavContent />
      </div>
    </>
  )
}