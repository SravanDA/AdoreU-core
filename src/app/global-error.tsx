"use client"
import { Inter } from "next/font/google"

const inter = Inter({ subsets: ["latin"] })

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-black text-white flex flex-col items-center justify-center min-h-screen p-8`}>
        <div className="max-w-md w-full bg-[#111] border border-white/10 rounded-2xl p-8 text-center flex flex-col items-center gap-4 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center mb-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-rose-500 w-8 h-8"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-white">Critical System Error</h2>
          <p className="text-white/60 text-sm mb-4 leading-relaxed">
            {error.message || "A fatal error occurred that crashed the root layout."}
          </p>
          <button
            className="bg-white text-black px-6 py-2.5 rounded-full font-medium hover:bg-white/90 transition-colors w-full"
            onClick={() => reset()}
          >
            Attempt Recovery
          </button>
        </div>
      </body>
    </html>
  )
}
