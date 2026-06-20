// AdoreU — Command Palette
// Design: Clean, minimal. Uses approved muted accents only.

"use client"

import { useEffect, useState } from "react"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { useRouter } from "next/navigation"

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((prev) => !prev)
      }
    }

    const handleCustomOpen = () => setOpen(true)

    document.addEventListener("keydown", handleKeyDown)
    document.addEventListener("open-command-palette", handleCustomOpen)
    
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.removeEventListener("open-command-palette", handleCustomOpen)
    }
  }, [])

  const navigate = (href: string) => {
    setOpen(false)
    router.push(href)
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Where would you like to go?" />
      <CommandList>
        <CommandEmpty>
          <p className="text-[13px] font-medium tracking-wide text-adu-text-secondary py-6 text-center">
            Nothing found.
          </p>
        </CommandEmpty>

        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => navigate("/today")}>
            Today
          </CommandItem>
          <CommandItem onSelect={() => navigate("/schedule")}>
            Schedule
          </CommandItem>
          <CommandItem onSelect={() => navigate("/relationships")}>
            Relationships
          </CommandItem>
          <CommandItem onSelect={() => navigate("/business")}>
            Business
          </CommandItem>
          <CommandItem onSelect={() => navigate("/workspace")}>
            Workspace
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
