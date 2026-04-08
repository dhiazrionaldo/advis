"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  SortingState,
  ColumnFiltersState,
} from "@tanstack/react-table"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  Upload,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  FileText,
  AlertCircle,
} from "lucide-react"
import { columns, type Deposit } from "./columns"

export default function ReportsPage() {
  const [deposits, setDeposits] = useState<Deposit[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  // Table state
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState("")
  const [selectedBanks, setSelectedBanks] = useState<string[]>([])

  useEffect(() => {
    fetchDeposits()
  }, [])

  const fetchDeposits = async () => {
    setIsLoading(true)
    setError("")
    try {
      const token = localStorage.getItem("auth_token")
      if (!token) {
        setError("Not authenticated. Please login again.")
        setIsLoading(false)
        return
      }
      // Fetch all records at once — filtering/pagination handled client-side
      const response = await fetch(`/api/deposits/list?page=1&limit=1000`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error || "Failed to fetch deposits")
        return
      }
      setDeposits(result.data || [])
    } catch (err) {
      setError("An error occurred while fetching reports")
      console.error("Reports error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  // Unique bank names for filter dropdown
  const uniqueBanks = useMemo(
    () => Array.from(new Set(deposits.map((d) => d.bank_name))).sort(),
    [deposits]
  )

  // Apply bank filter on top of tanstack filters
  const filteredData = useMemo(() => {
    if (selectedBanks.length === 0) return deposits
    return deposits.filter((d) => selectedBanks.includes(d.bank_name))
  }, [deposits, selectedBanks])

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting, columnFilters, globalFilter },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 20 } },
  })

  const toggleBank = (bank: string) => {
    setSelectedBanks((prev) =>
      prev.includes(bank) ? prev.filter((b) => b !== bank) : [...prev, bank]
    )
  }

  if (isLoading) {
    return (
      <div className="w-full min-w-0 px-3 sm:px-6 py-6">
        <div className="flex items-center justify-center py-24 text-muted-foreground text-sm gap-2">
          <span className="w-4 h-4 border-2 border-muted border-t-foreground rounded-full animate-spin" />
          Loading reports…
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-w-0 px-3 sm:px-6 py-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-100 mb-1 leading-tight">
            Reports
          </h1>
          <p className="text-sm text-slate-500">
            View and manage your uploaded deposit documents
          </p>
        </div>
        <Link href="/upload">
          <Button className="gap-2 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white border-0">
            <Upload className="w-4 h-4" />
            Upload New
          </Button>
        </Link>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/5 border border-red-500/20 rounded-xl px-4 py-3 flex items-center gap-3 text-red-400 text-sm mb-5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {deposits.length === 0 && !error ? (
        /* Empty state */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center">
          <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FileText className="w-7 h-7 text-indigo-400" />
          </div>
          <h2 className="text-lg font-semibold text-slate-200 mb-2">No reports yet</h2>
          <p className="text-sm text-slate-500 mb-6">
            Upload your first deposit advice document to get started
          </p>
          <Link href="/upload">
            <Button className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white border-0">
              Upload Document
            </Button>
          </Link>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 px-5 py-4 border-b border-slate-800">

            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
              <Input
                placeholder="Search by bank, account, amount…"
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
                className="pl-9 h-9 bg-slate-950 border-slate-800 text-slate-200 placeholder:text-slate-600 focus-visible:ring-indigo-500/50 text-sm"
              />
            </div>

            {/* Bank filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 gap-2 border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200 hover:bg-slate-800 text-sm shrink-0"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Filter by Bank
                  {selectedBanks.length > 0 && (
                    <span className="ml-1 bg-indigo-500/20 text-indigo-400 text-xs px-1.5 py-0.5 rounded-full">
                      {selectedBanks.length}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-52 bg-slate-900 border-slate-800 text-slate-200"
              >
                <DropdownMenuLabel className="text-xs text-slate-500 uppercase tracking-wide">
                  Banks
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-800" />
                {uniqueBanks.map((bank) => (
                  <DropdownMenuCheckboxItem
                    key={bank}
                    checked={selectedBanks.includes(bank)}
                    onCheckedChange={() => toggleBank(bank)}
                    className="text-sm cursor-pointer focus:bg-slate-800 focus:text-slate-100"
                  >
                    {bank}
                  </DropdownMenuCheckboxItem>
                ))}
                {selectedBanks.length > 0 && (
                  <>
                    <DropdownMenuSeparator className="bg-slate-800" />
                    <button
                      onClick={() => setSelectedBanks([])}
                      className="w-full text-left text-xs text-indigo-400 hover:text-indigo-300 px-2 py-1.5 transition-colors"
                    >
                      Clear filters
                    </button>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="border-slate-800 hover:bg-transparent"
                  >
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        className="px-5 py-3 bg-slate-950/50"
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="text-center py-16 text-slate-500 text-sm"
                    >
                      No results match your search or filter.
                    </TableCell>
                  </TableRow>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      className="border-slate-800 hover:bg-slate-800/40 transition-colors"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="px-5 py-3.5">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 border-t border-slate-800">
            <p className="text-xs text-slate-500 order-2 sm:order-1">
              Showing{" "}
              <span className="text-slate-300 font-medium">
                {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}
              </span>
              {" – "}
              <span className="text-slate-300 font-medium">
                {Math.min(
                  (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                  table.getFilteredRowModel().rows.length
                )}
              </span>
              {" of "}
              <span className="text-slate-300 font-medium">
                {table.getFilteredRowModel().rows.length}
              </span>
              {" records"}
            </p>

            <div className="flex items-center gap-2 order-1 sm:order-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="h-8 w-8 p-0 border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200 hover:bg-slate-800 disabled:opacity-30"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>

              {Array.from({ length: table.getPageCount() }, (_, i) => i).map((pageIdx) => {
                const current = table.getState().pagination.pageIndex
                // Show first, last, current ±1, and ellipsis
                const show =
                  pageIdx === 0 ||
                  pageIdx === table.getPageCount() - 1 ||
                  Math.abs(pageIdx - current) <= 1
                if (!show) {
                  if (pageIdx === 1 || pageIdx === table.getPageCount() - 2) {
                    return (
                      <span key={pageIdx} className="text-slate-600 text-sm px-1">
                        …
                      </span>
                    )
                  }
                  return null
                }
                return (
                  <Button
                    key={pageIdx}
                    variant="outline"
                    size="sm"
                    onClick={() => table.setPageIndex(pageIdx)}
                    className={`h-8 w-8 p-0 text-sm transition-all ${
                      current === pageIdx
                        ? "bg-indigo-500/20 border-indigo-500/40 text-indigo-300"
                        : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                    }`}
                  >
                    {pageIdx + 1}
                  </Button>
                )
              })}

              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="h-8 w-8 p-0 border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200 hover:bg-slate-800 disabled:opacity-30"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

        </div>
      )}
    </div>
  )
}
// "use client"

// import { useState, useEffect } from "react"
// import Link from "next/link"

// interface Deposit {
//   id: string
//   file_id: string | null
//   bank_name: string
//   account_name: string
//   account_number: string
//   amount: number
//   currency: string
//   deposit_date: string
//   maturity_date: string
//   interest_rate: number
//   confidence: number
//   created_at: string
// }

// interface PaginationInfo {
//   page: number
//   limit: number
//   total: number
//   totalPages: number
// }

// export default function ReportsPage() {
//   const [deposits, setDeposits] = useState<Deposit[]>([])
//   const [pagination, setPagination] = useState<PaginationInfo>({
//     page: 1,
//     limit: 20,
//     total: 0,
//     totalPages: 0,
//   })
//   const [isLoading, setIsLoading] = useState(true)
//   const [error, setError] = useState("")

//   useEffect(() => {
//     fetchDeposits()
//   }, [pagination.page])

//   const fetchDeposits = async () => {
//     setIsLoading(true)
//     setError("")

//     try {
//       const token = localStorage.getItem("auth_token")
//       if (!token) {
//         setError("Not authenticated. Please login again.")
//         setIsLoading(false)
//         return
//       }

//       const response = await fetch(
//         `/api/deposits/list?page=${pagination.page}&limit=${pagination.limit}`,
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       )
//       const result = await response.json()

//       if (!response.ok) {
//         setError(result.error || "Failed to fetch deposits")
//         return
//       }

//       setDeposits(result.data || [])
//       setPagination(result.pagination)
//     } catch (err) {
//       setError("An error occurred while fetching reports")
//       console.error("Reports error:", err)
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   const formatCurrency = (amount: number, currency: string) => {
//     if (currency === "IDR") {
//       return `Rp ${amount.toLocaleString("id-ID")}`
//     }
//     return `${currency} ${amount.toLocaleString()}`
//   }

//   const formatDate = (dateString: string) => {
//     return new Date(dateString).toLocaleDateString("en-US", {
//       year: "numeric",
//       month: "short",
//       day: "numeric",
//     })
//   }

//   if (isLoading) {
//     return <div className="text-center py-12">Loading reports...</div>
//   }

//   return (
//     <div>
//       <div className="flex justify-between items-center mb-8">
//         <div>
//           <h1 className="text-4xl font-bold text-foreground mb-2">Reports</h1>
//           <p className="text-muted-foreground">View and manage your uploaded deposit documents</p>
//         </div>
//         <Link
//           href="/upload"
//           className="px-6 py-3 bg-accent hover:bg-accent/90 text-accent-foreground rounded-lg font-medium transition flex items-center gap-2"
//         >
//           📤 Upload New
//         </Link>
//       </div>

//       {error && (
//         <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive mb-6 text-sm">
//           {error}
//         </div>
//       )}

//       {deposits.length === 0 ? (
//         <div className="bg-card border border-border rounded-lg p-12 text-center">
//           <div className="text-6xl mb-4">📋</div>
//           <h2 className="text-xl font-semibold text-foreground mb-2">
//             No reports yet
//           </h2>
//           <p className="text-muted-foreground mb-8">
//             Upload your first deposit advice document to get started
//           </p>
//           <Link
//             href="/dashboard/upload"
//             className="inline-block px-6 py-3 bg-accent hover:bg-accent/90 text-accent-foreground rounded-lg font-medium transition"
//           >
//             Upload Document
//           </Link>
//         </div>
//       ) : (
//         <>
//           {/* Table */}
//           <div className="bg-card border border-border rounded-lg overflow-hidden">
//             <div className="overflow-x-auto">
//               <table className="w-full">
//                 <thead className="bg-background/50 border-b border-border">
//                   <tr>
//                     <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">
//                       Bank
//                     </th>
//                     <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">
//                       Account
//                     </th>
//                     <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">
//                       Amount
//                     </th>
//                     <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">
//                       Interest Rate
//                     </th>
//                     <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">
//                       Maturity Date
//                     </th>
//                     <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">
//                       Confidence
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-border">
//                   {deposits.map((deposit) => (
//                     <tr
//                       key={deposit.id}
//                       className="hover:bg-background/50 transition"
//                     >
//                       <td className="px-6 py-4 text-sm font-medium text-foreground">
//                         {deposit.bank_name}
//                       </td>
//                       <td className="px-6 py-4 text-sm text-muted-foreground">
//                         {deposit.account_name}
//                       </td>
//                       <td className="px-6 py-4 text-sm font-medium text-foreground">
//                         {formatCurrency(deposit.amount, deposit.currency)}
//                       </td>
//                       <td className="px-6 py-4 text-sm text-foreground">
//                         {deposit.interest_rate.toFixed(2)}%
//                       </td>
//                       <td className="px-6 py-4 text-sm text-muted-foreground">
//                         {formatDate(deposit.maturity_date)}
//                       </td>
//                       <td className="px-6 py-4 text-sm">
//                         <span
//                           className={`px-3 py-1 rounded-full text-xs font-semibold ${
//                             deposit.confidence > 0.8
//                               ? "bg-success/20 text-success"
//                               : deposit.confidence > 0.5
//                               ? "bg-warning/20 text-warning"
//                               : "bg-destructive/20 text-destructive"
//                           }`}
//                         >
//                           {(deposit.confidence * 100).toFixed(0)}%
//                         </span>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>

//           {/* Pagination */}
//           {pagination.totalPages > 1 && (
//             <div className="mt-8 flex justify-center gap-2">
//               <button
//                 onClick={() =>
//                   setPagination({ ...pagination, page: Math.max(1, pagination.page - 1) })
//                 }
//                 disabled={pagination.page === 1}
//                 className="px-4 py-2 border border-border rounded-lg hover:bg-background/50 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm font-medium"
//               >
//                 Previous
//               </button>

//               {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
//                 (page) => (
//                   <button
//                     key={page}
//                     onClick={() => setPagination({ ...pagination, page })}
//                     className={`px-4 py-2 rounded-lg transition text-sm font-medium ${
//                       pagination.page === page
//                         ? "bg-accent text-accent-foreground"
//                         : "border border-border hover:bg-background/50"
//                     }`}
//                   >
//                     {page}
//                   </button>
//                 )
//               )}

//               <button
//                 onClick={() =>
//                   setPagination({
//                     ...pagination,
//                     page: Math.min(pagination.totalPages, pagination.page + 1),
//                   })
//                 }
//                 disabled={pagination.page === pagination.totalPages}
//                 className="px-4 py-2 border border-border rounded-lg hover:bg-background/50 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm font-medium"
//               >
//                 Next
//               </button>
//             </div>
//           )}
//         </>
//       )}
//     </div>
//   )
// }
