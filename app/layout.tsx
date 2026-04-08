import type { Metadata } from "next";
import { Geist, Geist_Mono, Syne, DM_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["400", "500", "600", "700", "800"],
})

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["300", "400", "500"],
})


export const metadata: Metadata = {
  title: "ADVIS - Deposit Advice OCR & Analysis System",
  description: "Extract, analyze, and manage deposit advice documents",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${syne.variable} ${dmSans.variable} antialiased`}
      >
        <Toaster 
          position="top-center" 
          richColors
          theme="dark"
          toastOptions={{
            classNames: {
              toast:       "!bg-slate-900 border-slate-800 text-slate-100",
              description: "!text-slate-400",
              loading:     "!border-l-4 border-l-indigo-500",
              success:     "!border-l-4 border-l-emerald-500",
              error:       "!border-l-4 border-l-red-500",
            },
          }}
        />
        {children}
      </body>
    </html>
  );
}
