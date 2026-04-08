"use client"

import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface Deposit {
  id: string
  file_id: string | null
  bank_name: string
  account_name: string
  account_number: string
  amount: number
  currency: string
  deposit_date: string
  maturity_date: string
  interest_rate: number
  confidence: number
  created_at: string
  uploaded_by: string // ← added
}

const formatCurrency = (amount: number, currency: string) => {
  if (currency === "IDR") return `Rp ${amount.toLocaleString("id-ID")}`
  return `${currency} ${amount.toLocaleString()}`
}

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })

export const columns: ColumnDef<Deposit>[] = [
  {
    accessorKey: "bank_name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        className="-ml-3 h-8 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Bank
        <ArrowUpDown className="ml-1.5 w-3 h-3" />
      </Button>
    ),
    cell: ({ row }) => (
      <span className="font-medium text-foreground">{row.getValue("bank_name")}</span>
    ),
  },
  {
    accessorKey: "account_name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        className="-ml-3 h-8 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Account
        <ArrowUpDown className="ml-1.5 w-3 h-3" />
      </Button>
    ),
    cell: ({ row }) => (
      <div>
        <p className="text-sm text-foreground">{row.getValue("account_name")}</p>
        <p className="text-xs text-muted-foreground">{row.original.account_number}</p>
      </div>
    ),
  },
  {
    accessorKey: "amount",
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        className="-ml-3 h-8 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Amount
        <ArrowUpDown className="ml-1.5 w-3 h-3" />
      </Button>
    ),
    cell: ({ row }) => (
      <span className="font-medium text-foreground tabular-nums">
        {formatCurrency(row.getValue("amount"), row.original.currency)}
      </span>
    ),
  },
  {
    accessorKey: "interest_rate",
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        className="-ml-3 h-8 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Interest Rate
        <ArrowUpDown className="ml-1.5 w-3 h-3" />
      </Button>
    ),
    cell: ({ row }) => (
      <span className="tabular-nums text-foreground">
        {(row.getValue("interest_rate") as number ?? 0).toFixed(2)}%
      </span>
    ),
  },
  {
    accessorKey: "maturity_date",
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        className="-ml-3 h-8 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Maturity Date
        <ArrowUpDown className="ml-1.5 w-3 h-3" />
      </Button>
    ),
    cell: ({ row }) => (
      <span className="text-muted-foreground tabular-nums">
        {formatDate(row.getValue("maturity_date"))}
      </span>
    ),
  },
  {
    accessorKey: "uploaded_by",
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        className="-ml-3 h-8 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Uploaded By
        <ArrowUpDown className="ml-1.5 w-3 h-3" />
      </Button>
    ),
    cell: ({ row }) => {
      const name = row.getValue("uploaded_by") as string
      const initials = name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
      return (
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0">
            <span className="text-[0.6rem] font-bold text-indigo-400">{initials}</span>
          </div>
          <span className="text-sm text-muted-foreground truncate max-w-[140px]">{name}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "confidence",
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        className="-ml-3 h-8 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Confidence
        <ArrowUpDown className="ml-1.5 w-3 h-3" />
      </Button>
    ),
    cell: ({ row }) => {
      const confidence = row.getValue("confidence") as number
      return (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
            confidence > 0.8
              ? "bg-success/15 text-success"
              : confidence > 0.5
              ? "bg-warning/15 text-warning"
              : "bg-destructive/15 text-destructive"
          }`}
        >
          {(confidence * 100 || 0).toFixed(0)}%
        </span>
      )
    },
  },
]