// AdoreU — Root Layout
// Source: Sprint 0 Plan — Task 4.1
// Dark-first. Inter font. All providers wrapped.

import type { Metadata } from "next"
import { Inter, Caveat } from "next/font/google"
import { Toaster } from "sonner"

import { QueryProvider } from "@/components/providers/query-provider"
import { TooltipProvider } from "@/components/ui/tooltip"

import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
})

const caveat = Caveat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-logo",
})

export const metadata: Metadata = {
  title: {
    default: "AdoreU — Wellness Business OS",
    template: "%s | AdoreU",
  },
  description:
    "The AI-native operating system for wellness businesses. Combine operations, relationships, and business intelligence into one calm, premium experience.",
  keywords: [
    "salon software",
    "spa management",
    "wellness business",
    "appointment booking",
    "customer relationships",
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${caveat.variable} antialiased`}>
        <QueryProvider>
          <TooltipProvider>
            {children}
          </TooltipProvider>
        </QueryProvider>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "var(--color-adu-surface)",
              border: "1px solid var(--color-adu-border)",
              color: "var(--color-adu-text)",
            },
          }}
        />
      </body>
    </html>
  )
}
