// AdoreU — Root Layout
// Linear Design System — precision-instrument dark UI
// Font system: Caveat (logo mark only) + Inter Variable (all UI, 300–590) + JetBrains Mono (IDs, shortcuts, code)

import type { Metadata } from "next"
import { Caveat, Inter, JetBrains_Mono } from "next/font/google"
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
  // Variable font — enables weights 300, 400, 510, 590 via font-variation-settings
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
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
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${caveat.variable} ${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`} suppressHydrationWarning>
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
            className: "border border-border bg-card text-foreground flex justify-center items-center rounded-md text-sm",
            style: {
              background: 'var(--adu-surface)',       /* carbon */
              border: "1px solid var(--border)", /* graphite hairline */
              color: 'var(--foreground)',            /* mist */
              boxShadow: "var(--surface) 0px 0px 0px 1px inset",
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
