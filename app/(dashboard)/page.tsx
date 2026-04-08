"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Wallet, TrendingUp, Banknote, Clock, Plus } from "lucide-react"

interface DashboardData {
  totalDeposits: number
  totalAmount: number
  averageInterestRate: number
  totalBanks: number
  expiringCount: number
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch("/api/deposits/dashboard")
        const result = await response.json()

        if (!response.ok) {
          setError(result.error || "Failed to fetch dashboard data")
          return
        }

        setData(result.data)
      } catch (err) {
        setError("An error occurred while fetching data")
        console.error("Dashboard error:", err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-pulse text-muted-foreground">Loading your dashboard...</div>
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  const stats = [
    {
      title: "Total Deposits",
      value: data?.totalDeposits || 0,
      description: "Active deposit records",
      icon: Wallet,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Total Amount",
      value: `Rp ${(data?.totalAmount || 0).toLocaleString("id-ID")}`,
      description: "Combined deposit value",
      icon: Banknote,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      title: "Avg Interest Rate",
      value: `${(data?.averageInterestRate || 0).toFixed(2)}%`,
      description: "Portfolio average",
      icon: TrendingUp,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    {
      title: "Expiring Soon",
      value: data?.expiringCount || 0,
      description: "Within 30 days",
      icon: Clock,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
    },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back to your deposit management center</p>
        </div>
        <Button size="lg" asChild className="gap-2">
          <Link href="/dashboard/upload">
            <Plus className="w-4 h-4" />
            New Upload
          </Link>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="border-border/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <div className={`${stat.bgColor} p-3 rounded-lg`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-2">{stat.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Quick Actions */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Manage your deposits efficiently</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-3 flex-wrap">
          <Button asChild>
            <Link href="/dashboard/upload">
              📤 Upload New Document
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/reports">
              📋 View All Reports
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-border/50 bg-gradient-to-br from-accent/5 to-background">
          <CardHeader>
            <CardTitle className="text-lg">Getting Started</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>👋 New here? Upload your first deposit advice document to get started.</p>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/upload">Upload Now</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-gradient-to-br from-amber-500/5 to-background">
          <CardHeader>
            <CardTitle className="text-lg">Expiring Deposits</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>⏰ You have {data?.expiringCount || 0} deposits expiring within the next 30 days.</p>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/reports">View Details</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
