// AdoreU — Root Layout
// Source: Sprint 0 Plan — Task 4.1
// Dark-first. Three-font system: Caveat (logo) + Instrument Serif (display) + Inter (UI/body).

import type { Metadata } from "next"
import { Caveat, Inter, Instrument_Serif } from "next/font/google"
import { Toaster } from "sonner"

import { QueryProvider } from "@/components/providers/query-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { SmoothScrollProvider } from "@/components/providers/smooth-scroll-provider"
import { SuccessProvider } from "@/components/providers/success-provider"
import { HeroUIProviderWrapper } from "@/components/providers/heroui-provider"
import { ThemeProvider } from "@/components/providers/theme-provider"
import dynamic from "next/dynamic"

const CommandPalette = dynamic(() => import("@/components/CommandPalette").then(mod => mod.CommandPalette))

import "./globals.css"
import { PrintStyles } from "@/lib/print/thermal-templates"


const caveat = Caveat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-logo",
})

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
})

const instrumentSerif = Instrument_Serif({
  weight: ["400"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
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
    <html lang="en" suppressHydrationWarning>
      <body className={`${caveat.variable} ${inter.variable} ${instrumentSerif.variable} font-sans antialiased`} suppressHydrationWarning>
        <ThemeProvider>
          <HeroUIProviderWrapper>
            <SmoothScrollProvider>
            <QueryProvider>
              <TooltipProvider>
                <SuccessProvider>
                  {children}
                </SuccessProvider>
              </TooltipProvider>
            </QueryProvider>
          </SmoothScrollProvider>
        </HeroUIProviderWrapper>
        </ThemeProvider>
        <Toaster
          position="bottom-center"
          duration={2500}
          icons={{
            success: <span className="hidden" />,
            error: <span className="hidden" />,
            warning: <span className="hidden" />,
            info: <span className="hidden" />,
          }}
          toastOptions={{
            className: "border border-adu-border bg-adu-background text-adu-text flex justify-center items-center rounded-none  text-sm font-light",
            style: {
              background: "#0A0A0A",
              border: "1px solid color-mix(in srgb, var(--foreground) 8%, transparent)",
              color: "white",
              boxShadow: "none",
            },
          }}
        />
        <CommandPalette />
        {/* Global ARIA Live Region for non-visual announcements */}
        <div id="aria-live-region" aria-live="polite" aria-atomic="true" className="sr-only"></div>
        <PrintStyles />
      </body>
    </html>
  )
}
