import { Sidebar } from "@/components/sidebar"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />

      {/*
        Sidebar is fixed at w-56 on desktop → ml-56 offsets content.
        On mobile: sidebar hidden behind drawer, top bar is h-14 → pt-14.
      */}
      <main className="flex-1 min-w-0 min-h-screen md:ml-56 pt-14 md:pt-0">
        <div className="w-full mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}