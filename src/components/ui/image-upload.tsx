"use client"

// AdoreU — Image Upload Component
// Design: Minimal. Click-to-upload. Subtle hover state.
// Usage: Customer avatars, staff avatars.
// Rule: No borders on photos. No colored rings. Professional, not social media.

import { useState, useRef, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { Loader2, Camera } from "lucide-react"
import { cn } from "@/lib/utils"

interface ImageUploadProps {
  /** Current image URL */
  currentUrl?: string | null
  /** Initials fallback text */
  fallbackText?: string
  /** Called with new public URL after upload */
  onUploaded: (url: string) => void
  /** Storage path (e.g., "customer-avatars/workspace-id/customer-id") */
  storagePath: string
  /** Storage bucket name */
  bucket?: string
  /** Size class */
  size?: "sm" | "md" | "lg" | "xl"
  /** Whether upload is allowed */
  editable?: boolean
  className?: string
}

const SIZE_MAP = {
  sm: "w-8 h-8 text-[10px]",
  md: "w-10 h-10 text-[12px]",
  lg: "w-16 h-16 text-[16px]",
  xl: "w-24 h-24 text-[20px]",
}

const CAMERA_SIZE_MAP = {
  sm: "w-3 h-3",
  md: "w-3.5 h-3.5",
  lg: "w-4 h-4",
  xl: "w-5 h-5",
}

export function ImageUpload({
  currentUrl,
  fallbackText = "?",
  onUploaded,
  storagePath,
  bucket = "avatars",
  size = "md",
  editable = true,
  className,
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const displayUrl = previewUrl || currentUrl
  const initials = fallbackText
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      // Validate
      const validTypes = ["image/jpeg", "image/png", "image/webp"]
      if (!validTypes.includes(file.type)) return
      if (file.size > 5 * 1024 * 1024) return // 5MB max

      // Preview immediately
      const reader = new FileReader()
      reader.onload = (ev) => setPreviewUrl(ev.target?.result as string)
      reader.readAsDataURL(file)

      // Upload
      setUploading(true)
      try {
        const supabase = createClient()
        const ext = file.name.split(".").pop() || "webp"
        const filePath = `${storagePath}.${ext}`

        const { error } = await supabase.storage
          .from(bucket)
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: true,
          })

        if (error) {
          console.error("Upload failed:", error)
          setPreviewUrl(null)
          return
        }

        const { data: urlData } = supabase.storage
          .from(bucket)
          .getPublicUrl(filePath)

        if (urlData?.publicUrl) {
          onUploaded(urlData.publicUrl)
        }
      } catch (err) {
        console.error("Upload error:", err)
        setPreviewUrl(null)
      } finally {
        setUploading(false)
      }
    },
    [bucket, storagePath, onUploaded]
  )

  return (
    <div className={cn("relative group", className)}>
      <button
        type="button"
        onClick={() => editable && inputRef.current?.click()}
        disabled={!editable || uploading}
        className={cn(
          "rounded-full flex items-center justify-center overflow-hidden transition-all",
          "ring-1 ring-white/[0.04]",
          SIZE_MAP[size],
          editable && "cursor-pointer hover:ring-white/[0.12]",
          !displayUrl && "bg-adu-surface",
          className
        )}
      >
        {uploading ? (
          <Loader2 className="w-4 h-4 text-adu-text-muted animate-spin" />
        ) : displayUrl ? (
          <img
            src={displayUrl}
            alt={fallbackText}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="font-medium text-adu-text-secondary">{initials}</span>
        )}
      </button>

      {/* Camera indicator on hover — only for editable, larger sizes */}
      {editable && !uploading && (size === "lg" || size === "xl") && (
        <div className="absolute inset-0 rounded-full flex items-center justify-center bg-adu-background/40 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <Camera className={cn("text-adu-text", CAMERA_SIZE_MAP[size])} />
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  )
}
